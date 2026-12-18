import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  PROJECT_KINDS,
  PROJECT_STATUSES,
  RATIOS,
  WORK_KINDS,
  WORK_STATUSES,
  type WorkPayload,
} from '@shared/api.interface';

const toOptionalString = ({ obj, key, value }: { obj: Record<string, unknown>; key: string; value: unknown }) =>
  obj[key] === '' ? undefined : value;

export class WorkListQueryDto {
  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  @IsIn(WORK_KINDS)
  kind?: 'image' | 'video' | 'comic' | 'music' | 'voiceover' | 'novel';

  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  projectId?: string;

  @IsOptional()
  @Transform(toOptionalString)
  @IsString()
  @MaxLength(80)
  keyword?: string;

  @IsOptional()
  @Transform(({ obj, key }: { obj: Record<string, unknown>; key: string }) => obj[key] === 'true')
  @IsBoolean()
  favorite?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;
}

export class CreateProjectDto {
  @IsString()
  @MaxLength(160)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsString()
  @IsIn(PROJECT_KINDS)
  kind?: 'image' | 'video' | 'comic' | 'music' | 'voiceover' | 'novel' | 'mixed';

  @IsOptional()
  @IsString()
  @IsIn(PROJECT_STATUSES)
  status?: 'draft' | 'in_progress' | 'completed' | 'archived';

  @IsOptional()
  @IsString()
  coverUrl?: string;
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @IsOptional()
  @IsString()
  @IsIn(PROJECT_KINDS)
  kind?: 'image' | 'video' | 'comic' | 'music' | 'voiceover' | 'novel' | 'mixed';

  @IsOptional()
  @IsString()
  @IsIn(PROJECT_STATUSES)
  status?: 'draft' | 'in_progress' | 'completed' | 'archived';

  @IsOptional()
  @IsString()
  coverUrl?: string | null;
}

export class CreateWorkDto {
  @IsString()
  @IsIn(WORK_KINDS)
  kind!: 'image' | 'video' | 'comic' | 'music' | 'voiceover' | 'novel';

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  prompt?: string;

  @IsOptional()
  @IsString()
  mediaUrl?: string;

  @IsOptional()
  @IsString()
  thumbUrl?: string;

  @IsOptional()
  @IsString()
  projectId?: string | null;

  @IsOptional()
  @IsString()
  @IsIn(WORK_STATUSES)
  status?: 'generating' | 'succeeded' | 'failed';

  @IsOptional()
  @IsObject()
  payload?: WorkPayload;
}

export class UpdateWorkDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  projectId?: string | null;

  @IsOptional()
  @IsBoolean()
  favorite?: boolean;

  @IsOptional()
  @IsString()
  mediaUrl?: string | null;

  @IsOptional()
  @IsString()
  thumbUrl?: string | null;

  @IsOptional()
  @IsString()
  @IsIn(WORK_STATUSES)
  status?: 'generating' | 'succeeded' | 'failed';

  @IsOptional()
  @IsObject()
  payload?: WorkPayload;
}

export class GenerateImageDto {
  @IsString()
  @MaxLength(4000)
  prompt!: string;

  @IsString()
  @IsIn(RATIOS)
  ratio!: string;

  @IsOptional()
  @IsString()
  style?: string;

  @IsString()
  @IsIn(['text', 'image'] as const)
  mode!: 'text' | 'image';

  @IsOptional()
  @IsString({ each: true })
  referenceUploadIds?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  projectId?: string | null;

  @IsOptional()
  @IsString()
  templateId?: string;
}

export class GenerateFrameDto {
  @IsString()
  @MaxLength(4000)
  prompt!: string;

  @IsString()
  @IsIn(RATIOS)
  ratio!: string;

  @IsOptional()
  @IsString()
  style?: string;

  @IsOptional()
  @IsString({ each: true })
  referenceUploadIds?: string[];
}

export class GenerateVoiceDto {
  @IsString()
  @MaxLength(3000)
  text!: string;

  @IsString()
  voiceType!: string;

  @IsString()
  speedRatio!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  projectId?: string | null;
}

export class TextAssistDto {
  @IsString()
  @MaxLength(8000)
  prompt!: string;
}

export class GenerateComicDto {
  @IsString()
  @MaxLength(6000)
  story!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  projectId?: string | null;
}

export class GenerateShotImageDto {
  @IsString()
  workId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  shotIndex!: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  extraPrompt?: string;
}

export class CreateUploadDto {
  @IsString()
  @MaxLength(255)
  name!: string;

  @IsOptional()
  @IsString()
  mime?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  size?: number;

  @IsString()
  url!: string;

  @IsOptional()
  @IsString()
  filePath?: string;

  @IsOptional()
  @IsString()
  bucketId?: string;
}

export class CreateChapterDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;
}

export class UpdateChapterDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  position?: number;
}

export class NestedShotDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  index?: number;

  @IsOptional()
  @IsString()
  shotSize?: string;

  @IsOptional()
  @IsString()
  cameraMove?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  dialogue?: string;

  @IsOptional()
  @Type(() => Number)
  duration?: number;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

export class NestedShotsPayloadDto {
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => NestedShotDto)
  shots?: NestedShotDto[];
}
