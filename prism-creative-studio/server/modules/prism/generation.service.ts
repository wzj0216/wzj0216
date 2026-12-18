import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import {
  CapabilityService,
  FileService,
} from '@lark-apaas/fullstack-nestjs-core';
import {
  IMAGE_STYLE_PROMPTS,
  type ImageStyle,
  type TextAssistResponse,
  type WorkDto,
} from '@shared/api.interface';
import type {
  GenerateFrameDto,
  GenerateImageDto,
  GenerateVoiceDto,
  TextAssistDto,
} from './prism.dto';
import {
  errorMessage,
  readStringField,
  readStringListField,
} from './prism.payload';
import { UploadService } from './upload.service';
import { WorkService } from './work.service';

const TEXT_TO_IMAGE_INSTANCE = 'prism_text_to_image_1';
const IMAGE_TO_IMAGE_INSTANCE = 'prism_image_to_image_1';
const VOICE_INSTANCE = 'prism_voiceover_1';
const TEXT_INSTANCE = 'prism_text_generation_1';

const STORAGE_DOWNLOAD_URL_RE =
  /^\/(?:spark\/)?app\/app_[\w]+\/runtime\/api\/v1\/storage\/object\/([^/]+)\/(.+)$/;

function isImageStyle(value: string): value is ImageStyle {
  return Object.prototype.hasOwnProperty.call(IMAGE_STYLE_PROMPTS, value);
}

function styleHint(style?: string): string {
  if (!style) return IMAGE_STYLE_PROMPTS.cinematic;
  return isImageStyle(style) ? IMAGE_STYLE_PROMPTS[style] : style;
}

function fallbackTitle(prompt: string): string {
  const cleaned = prompt.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '未命名作品';
  return cleaned.length > 24 ? `${cleaned.slice(0, 24)}…` : cleaned;
}

@Injectable()
export class GenerationService {
  private readonly logger = new Logger(GenerationService.name);

  constructor(
    private readonly workService: WorkService,
    private readonly uploadService: UploadService,
    @Inject(CapabilityService) private readonly capabilityService: CapabilityService,
    @Inject(FileService) private readonly fileService: FileService,
  ) {}

  async generateImage(dto: GenerateImageDto): Promise<WorkDto> {
    const title = dto.title?.trim() || fallbackTitle(dto.prompt);
    const payload = {
      ratio: dto.ratio,
      style: dto.style ?? '',
      mode: dto.mode,
      uploadIds: dto.referenceUploadIds ?? [],
      templateId: dto.templateId ?? '',
    };
    try {
      const imageUrl = await this.generateOneImage({
        prompt: dto.prompt,
        ratio: dto.ratio,
        style: dto.style,
        mode: dto.mode,
        referenceUploadIds: dto.referenceUploadIds,
      });
      return await this.workService.create({
        kind: 'image',
        title,
        prompt: dto.prompt,
        mediaUrl: imageUrl,
        thumbUrl: imageUrl,
        projectId: dto.projectId ?? null,
        status: 'succeeded',
        payload,
      });
    } catch (error) {
      this.logger.error('图片生成失败', error);
      return this.workService.create({
        kind: 'image',
        title,
        prompt: dto.prompt,
        projectId: dto.projectId ?? null,
        status: 'failed',
        payload: { ...payload, error: errorMessage(error) },
      });
    }
  }

  async generateFrame(dto: GenerateFrameDto): Promise<{ imageUrl: string }> {
    const imageUrl = await this.generateOneImage({
      prompt: dto.prompt,
      ratio: dto.ratio,
      style: dto.style,
      mode: dto.referenceUploadIds?.length ? 'image' : 'text',
      referenceUploadIds: dto.referenceUploadIds,
    });
    return { imageUrl };
  }

  async generateOneImage(input: {
    prompt: string;
    ratio: string;
    style?: string;
    mode: 'text' | 'image';
    referenceUploadIds?: string[];
  }): Promise<string> {
    const prompt = `${input.prompt.trim()}\n视觉风格：${styleHint(input.style)}。画面比例 ${input.ratio}。`;

    if (input.mode === 'image') {
      const ids = input.referenceUploadIds ?? [];
      if (!ids.length) throw new BadRequestException('图生图需要至少选择一张参考图');
      if (ids.length > 5) throw new BadRequestException('参考图最多 5 张');
      const stored = await this.uploadService.findStored(ids);
      if (stored.length !== ids.length) throw new BadRequestException('部分参考图不存在，请重新上传');
      const signedUrls: string[] = [];
      for (const file of stored) {
        const url = await this.createTemporaryFileUrl(file);
        if (!url) throw new BadRequestException('参考图地址解析失败，请重新上传素材');
        signedUrls.push(url);
      }
      const output: unknown = await this.withTimeout(
        this.capabilityService.load(IMAGE_TO_IMAGE_INSTANCE).call('imageToImage', {
          prompt,
          ratio: input.ratio,
          reference_images: signedUrls,
        }),
        180000,
        '图片生成',
      );
      return this.pickFirstImage(output);
    }

    const output: unknown = await this.withTimeout(
      this.capabilityService.load(TEXT_TO_IMAGE_INSTANCE).call('textToImage', {
        prompt,
        ratio: input.ratio,
      }),
      180000,
      '图片生成',
    );
    return this.pickFirstImage(output);
  }

  async generateVoice(dto: GenerateVoiceDto): Promise<WorkDto> {
    const payload = {
      voice: {
        voiceType: dto.voiceType,
        speedRatio: dto.speedRatio,
        text: dto.text,
      },
    };
    try {
      const output: unknown = await this.withTimeout(
        this.capabilityService.load(VOICE_INSTANCE).call('speechSynthesis', {
          text: dto.text,
          voiceType: dto.voiceType,
          speedRatio: dto.speedRatio,
          volumeRatio: '1.0',
        }),
        120000,
        '语音合成',
      );
      const audioUrl = readStringField(output, 'audioUrl');
      if (!audioUrl) throw new BadRequestException('语音合成未返回音频');
      return await this.workService.create({
        kind: 'voiceover',
        title: dto.title.trim(),
        prompt: dto.text.slice(0, 500),
        mediaUrl: audioUrl,
        projectId: dto.projectId ?? null,
        status: 'succeeded',
        payload,
      });
    } catch (error) {
      this.logger.error('语音合成失败', error);
      return this.workService.create({
        kind: 'voiceover',
        title: dto.title.trim(),
        prompt: dto.text.slice(0, 500),
        projectId: dto.projectId ?? null,
        status: 'failed',
        payload: { ...payload, error: errorMessage(error) },
      });
    }
  }

  async assistText(dto: TextAssistDto): Promise<TextAssistResponse> {
    const collect = async (): Promise<string> => {
      let content = '';
      const stream = this.capabilityService
        .load(TEXT_INSTANCE)
        .callStream('textGenerate', { prompt: dto.prompt });
      for await (const chunk of stream) {
        const piece = readStringField(chunk, 'content');
        if (piece) content += piece;
      }
      return content.trim();
    };
    try {
      const content = await this.withTimeout(collect(), 240000, '文本生成');
      if (!content) throw new BadRequestException('文本生成未返回内容');
      return { content };
    } catch (error) {
      this.logger.error('文本生成失败', error);
      throw new BadRequestException(errorMessage(error));
    }
  }

  private pickFirstImage(output: unknown): string {
    const images = readStringListField(output, 'images');
    if (!images || !images.length) throw new BadRequestException('图片生成未返回结果');
    return images[0];
  }

  private async createTemporaryFileUrl(file: {
    url: string;
    filePath: string | null;
    bucketId: string | null;
  }): Promise<string | null> {
    try {
      if (file.filePath) {
        const signed = file.bucketId
          ? await this.fileService.from(file.bucketId).createSignedUrl(file.filePath, 3600)
          : await this.fileService.createSignedUrl(file.filePath, 3600);
        return signed || null;
      }
      const match = file.url ? STORAGE_DOWNLOAD_URL_RE.exec(file.url) : null;
      if (!match) return null;
      const bucketId = decodeURIComponent(match[1]);
      const filePath = decodeURIComponent(match[2]);
      if (!bucketId || bucketId.includes('/') || !filePath) return null;
      const signed = await this.fileService
        .from(bucketId)
        .createSignedUrl(filePath, 3600);
      return signed || null;
    } catch (error) {
      this.logger.warn(`参考图签名失败：${errorMessage(error)}`);
      return null;
    }
  }

  private async withTimeout<T>(task: Promise<T>, ms: number, label: string): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const guard = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new BadRequestException(`${label}超时，请稍后重试`)), ms);
    });
    try {
      return await Promise.race([task, guard]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}
