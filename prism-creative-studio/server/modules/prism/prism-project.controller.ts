import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { NeedLogin } from '@lark-apaas/fullstack-nestjs-core';
import type { ProjectDto } from '@shared/api.interface';
import { CreateProjectDto, UpdateProjectDto } from './prism.dto';
import { ProjectService } from './project.service';

@Controller('api/prism/projects')
@NeedLogin()
export class PrismProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  async list(): Promise<ProjectDto[]> {
    return this.projectService.list();
  }

  @Post()
  async create(@Body() dto: CreateProjectDto): Promise<ProjectDto> {
    return this.projectService.create(dto);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateProjectDto): Promise<ProjectDto> {
    return this.projectService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ id: string }> {
    return this.projectService.remove(id);
  }
}
