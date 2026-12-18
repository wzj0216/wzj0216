import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { and, desc, eq, sql } from 'drizzle-orm';
import { prismProject, prismWork } from '@server/database/schema';
import type { ProjectDto } from '@shared/api.interface';
import type { CreateProjectDto, UpdateProjectDto } from './prism.dto';
import { toProjectDto } from './prism.mapper';

@Injectable()
export class ProjectService {
  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async list(): Promise<ProjectDto[]> {
    const rows = await this.db
      .select({
        project: prismProject,
        workCount: sql<number>`count(${prismWork.id})::int`,
      })
      .from(prismProject)
      .leftJoin(prismWork, eq(prismWork.projectId, prismProject.id))
      .groupBy(prismProject.id)
      .orderBy(desc(prismProject.updatedAt));
    return rows.map((row) => toProjectDto(row.project, Number(row.workCount ?? 0)));
  }

  async create(dto: CreateProjectDto): Promise<ProjectDto> {
    const [row] = await this.db
      .insert(prismProject)
      .values({
        name: dto.name.trim(),
        description: dto.description?.trim() ?? null,
        kind: dto.kind ?? 'mixed',
        status: dto.status ?? 'draft',
        coverUrl: dto.coverUrl ?? null,
      })
      .returning();
    return toProjectDto(row, 0);
  }

  async update(id: string, dto: UpdateProjectDto): Promise<ProjectDto> {
    const [row] = await this.db
      .update(prismProject)
      .set({
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.kind !== undefined ? { kind: dto.kind } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.coverUrl !== undefined ? { coverUrl: dto.coverUrl } : {}),
        updatedAt: new Date(),
      })
      .where(eq(prismProject.id, id))
      .returning();
    if (!row) throw new NotFoundException('项目不存在');
    const [countRow] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(prismWork)
      .where(eq(prismWork.projectId, id));
    return toProjectDto(row, Number(countRow?.count ?? 0));
  }

  async remove(id: string): Promise<{ id: string }> {
    const [row] = await this.db
      .select({ id: prismProject.id })
      .from(prismProject)
      .where(eq(prismProject.id, id));
    if (!row) throw new NotFoundException('项目不存在');
    await this.db
      .update(prismWork)
      .set({ projectId: null, updatedAt: new Date() })
      .where(and(eq(prismWork.projectId, id)));
    await this.db.delete(prismProject).where(eq(prismProject.id, id));
    return { id };
  }
}
