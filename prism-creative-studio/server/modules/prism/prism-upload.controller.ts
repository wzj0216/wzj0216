import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { UploadDto } from '@shared/api.interface';
import { CreateUploadDto } from './prism.dto';
import { UploadService } from './upload.service';

@Controller('api/prism/uploads')
@NeedLogin()
export class PrismUploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Get()
  async list(@Query('limit') limit?: string): Promise<{ items: UploadDto[] }> {
    const parsed = limit ? Number(limit) : 60;
    const items = await this.uploadService.list(Number.isFinite(parsed) ? parsed : 60);
    return { items };
  }

  @Post()
  async create(@Body() dto: CreateUploadDto): Promise<UploadDto> {
    return this.uploadService.create(dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ id: string }> {
    return this.uploadService.remove(id);
  }
}
