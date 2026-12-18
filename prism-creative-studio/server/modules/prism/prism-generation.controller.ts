import { Body, Controller, Post } from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { TextAssistResponse, WorkDto } from '@shared/api.interface';
import {
  GenerateFrameDto,
  GenerateImageDto,
  GenerateVoiceDto,
  TextAssistDto,
} from './prism.dto';
import { GenerationService } from './generation.service';

@Controller('api/prism/generate')
@NeedLogin()
export class PrismGenerationController {
  constructor(private readonly generationService: GenerationService) {}

  @Post('image')
  async image(@Body() dto: GenerateImageDto): Promise<WorkDto> {
    return this.generationService.generateImage(dto);
  }

  @Post('frame')
  async frame(@Body() dto: GenerateFrameDto): Promise<{ imageUrl: string }> {
    return this.generationService.generateFrame(dto);
  }

  @Post('voice')
  async voice(@Body() dto: GenerateVoiceDto): Promise<WorkDto> {
    return this.generationService.generateVoice(dto);
  }

  @Post('text')
  async text(@Body() dto: TextAssistDto): Promise<TextAssistResponse> {
    return this.generationService.assistText(dto);
  }
}
