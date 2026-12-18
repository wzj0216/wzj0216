import { Body, Controller, Param, Post } from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { WorkDto } from '@shared/api.interface';
import { GenerateComicDto, GenerateShotImageDto } from './prism.dto';
import { ComicService } from './comic.service';

@Controller('api/prism/comic')
@NeedLogin()
export class PrismComicController {
  constructor(private readonly comicService: ComicService) {}

  @Post('structure')
  async structure(@Body() dto: GenerateComicDto): Promise<WorkDto> {
    return this.comicService.generateStructure(dto);
  }

  @Post(':workId/shots/:shotIndex/image')
  async shotImage(
    @Param('workId') workId: string,
    @Param('shotIndex') shotIndex: string,
    @Body() body: { extraPrompt?: string },
  ): Promise<WorkDto> {
    return this.comicService.generateShotImage({
      workId,
      shotIndex: Number(shotIndex),
      extraPrompt: body.extraPrompt,
    });
  }
}
