import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { CapabilityService } from '@lark-apaas/fullstack-nestjs-core';
import type { ComicShot, WorkDto, WorkPayload } from '@shared/api.interface';
import type { GenerateComicDto, GenerateShotImageDto } from './prism.dto';
import { errorMessage, isRecord, toShots } from './prism.payload';
import { GenerationService } from './generation.service';
import { WorkService } from './work.service';

const STRUCTURE_INSTANCE = 'prism_script_structure_1';

@Injectable()
export class ComicService {
  private readonly logger = new Logger(ComicService.name);

  constructor(
    private readonly workService: WorkService,
    private readonly generationService: GenerationService,
    @Inject(CapabilityService) private readonly capabilityService: CapabilityService,
  ) {}

  async generateStructure(dto: GenerateComicDto): Promise<WorkDto> {
    const output: unknown = await this.capabilityService
      .load(STRUCTURE_INSTANCE)
      .call('textToJson', { story_text: dto.story });

    const structure = this.extractStructure(output);
    const shots = toShots(structure.shots);
    if (!shots.length) throw new BadRequestException('剧本解析失败，未得到分镜');

    const payload: WorkPayload = {
      script: dto.story,
      logline: structure.logline,
      characters: structure.characters,
      scenes: structure.scenes,
      shots,
      style: structure.style,
    };
    return this.workService.create({
      kind: 'comic',
      title: dto.title?.trim() || structure.title || '未命名漫剧',
      prompt: dto.story,
      projectId: dto.projectId ?? null,
      status: 'succeeded',
      payload,
    });
  }

  async generateShotImage(dto: GenerateShotImageDto): Promise<WorkDto> {
    const work = await this.workService.getById(dto.workId);
    if (work.kind !== 'comic') throw new BadRequestException('该作品不是漫剧');
    const shots: ComicShot[] = work.payload.shots ?? [];
    const shot = shots[dto.shotIndex];
    if (!shot) throw new BadRequestException('分镜不存在');

    const prompt = this.buildShotPrompt(work.payload, shot, dto.extraPrompt);
    try {
      const imageUrl = await this.generationService.generateOneImage({
        prompt,
        ratio: work.payload.ratio ?? '16:9',
        style: work.payload.style ?? 'cinematic',
        mode: 'text',
      });
      const nextShots = shots.map((item: ComicShot, index: number) =>
        index === dto.shotIndex ? { ...item, imageUrl } : item,
      );
      const firstImage = nextShots.find((item: ComicShot) => item.imageUrl)?.imageUrl ?? null;
      return this.workService.update(work.id, {
        payload: { ...work.payload, shots: nextShots },
        thumbUrl: firstImage,
      });
    } catch (error) {
      this.logger.error(`分镜 ${shot.index} 生成失败`, error);
      throw new BadRequestException(errorMessage(error));
    }
  }

  private buildShotPrompt(
    payload: WorkPayload,
    shot: ComicShot,
    extraPrompt?: string,
  ): string {
    const characters = payload.characters ?? [];
    const related = characters.filter((item) => shot.description.includes(item.name));
    const cast = (related.length ? related : characters.slice(0, 2))
      .map((item) => `${item.name}：${item.appearance}`)
      .join('；');
    const scenes = payload.scenes ?? [];
    const scene = scenes[0]?.description ?? '';
    const dialogue = shot.dialogue ? `台词情绪：${shot.dialogue}` : '';
    return [
      `漫剧分镜画面，${shot.shotSize}，${shot.cameraMove}`,
      cast ? `角色设定：${cast}` : '',
      scene ? `场景：${scene}` : '',
      `画面内容：${shot.description}`,
      dialogue,
      extraPrompt ? `补充要求：${extraPrompt}` : '',
      '保持角色形象与整体画风统一，电影感动画质感，构图干净，主体清晰',
    ]
      .filter((item) => item.length > 0)
      .join('；');
  }

  private extractStructure(value: unknown): {
    title: string;
    logline: string;
    characters: WorkPayload['characters'];
    scenes: WorkPayload['scenes'];
    shots: unknown;
    style: string;
  } {
    if (!isRecord(value)) {
      throw new BadRequestException('剧本解析未返回结构');
    }
    const record: Record<string, unknown> = value;
    const title = typeof record.title === 'string' ? record.title : '';
    const logline = typeof record.logline === 'string' ? record.logline : '';
    const characters = Array.isArray(record.characters)
      ? record.characters
          .filter((item: unknown) => isRecord(item) && typeof item.name === 'string')
          .map((item: unknown) => {
            const character = item as Record<string, unknown>;
            return {
              name: String(character.name),
              description: typeof character.description === 'string' ? character.description : '',
              appearance: typeof character.appearance === 'string' ? character.appearance : '',
            };
          })
      : [];
    const scenes = Array.isArray(record.scenes)
      ? record.scenes
          .filter((item: unknown) => isRecord(item))
          .map((item: unknown, index: number) => {
            const scene = item as Record<string, unknown>;
            return {
              name: typeof scene.name === 'string' ? scene.name : `场景 ${index + 1}`,
              description: typeof scene.description === 'string' ? scene.description : '',
            };
          })
      : [];
    return {
      title,
      logline,
      characters,
      scenes,
      shots: record.shots,
      style: 'cinematic',
    };
  }
}
