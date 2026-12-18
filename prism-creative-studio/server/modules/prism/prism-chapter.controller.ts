import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { ChapterDto } from '@shared/api.interface';
import { CreateChapterDto, UpdateChapterDto } from './prism.dto';
import { ChapterService } from './chapter.service';

@Controller('api/prism')
@NeedLogin()
export class PrismChapterController {
  constructor(private readonly chapterService: ChapterService) {}

  @Get('works/:workId/chapters')
  async list(@Param('workId') workId: string): Promise<{ items: ChapterDto[] }> {
    const items = await this.chapterService.list(workId);
    return { items };
  }

  @Post('works/:workId/chapters')
  async create(
    @Param('workId') workId: string,
    @Body() dto: CreateChapterDto,
  ): Promise<ChapterDto> {
    return this.chapterService.create(workId, dto);
  }

  @Patch('chapters/:id')
  async update(@Param('id') id: string, @Body() dto: UpdateChapterDto): Promise<ChapterDto> {
    return this.chapterService.update(id, dto);
  }

  @Delete('chapters/:id')
  async remove(@Param('id') id: string): Promise<{ id: string }> {
    return this.chapterService.remove(id);
  }
}
