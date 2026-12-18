import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { OverviewDto, WorkDto } from '@shared/api.interface';
import { CreateWorkDto, UpdateWorkDto, WorkListQueryDto } from './prism.dto';
import { WorkService } from './work.service';

@Controller('api/prism')
@NeedLogin()
export class PrismWorkController {
  constructor(private readonly workService: WorkService) {}

  @Get('overview')
  async overview(): Promise<OverviewDto> {
    return this.workService.overview();
  }

  @Get('works')
  async list(@Query() query: WorkListQueryDto): Promise<{ items: WorkDto[] }> {
    const items = await this.workService.list(query);
    return { items };
  }

  @Get('works/:id')
  async detail(@Param('id') id: string): Promise<WorkDto> {
    return this.workService.getById(id);
  }

  @Post('works')
  async create(@Body() dto: CreateWorkDto): Promise<WorkDto> {
    return this.workService.create(dto);
  }

  @Patch('works/:id')
  async update(@Param('id') id: string, @Body() dto: UpdateWorkDto): Promise<WorkDto> {
    return this.workService.update(id, dto);
  }

  @Delete('works/:id')
  async remove(@Param('id') id: string): Promise<{ id: string }> {
    return this.workService.remove(id);
  }
}
