import { Module } from '@nestjs/common';
import { ChapterService } from './chapter.service';
import { ComicService } from './comic.service';
import { GenerationService } from './generation.service';
import { PrismChapterController } from './prism-chapter.controller';
import { PrismComicController } from './prism-comic.controller';
import { PrismGenerationController } from './prism-generation.controller';
import { PrismProjectController } from './prism-project.controller';
import { PrismUploadController } from './prism-upload.controller';
import { PrismWorkController } from './prism-work.controller';
import { ProjectService } from './project.service';
import { UploadService } from './upload.service';
import { WorkService } from './work.service';

@Module({
  controllers: [
    PrismProjectController,
    PrismWorkController,
    PrismUploadController,
    PrismGenerationController,
    PrismComicController,
    PrismChapterController,
  ],
  providers: [
    ProjectService,
    WorkService,
    UploadService,
    GenerationService,
    ComicService,
    ChapterService,
  ],
})
export class PrismModule {}
