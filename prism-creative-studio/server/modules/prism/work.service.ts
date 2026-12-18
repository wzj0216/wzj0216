import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { and, desc, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import { prismChapter, prismProject, prismWork } from '@server/database/schema';
import type { OverviewDto, WorkDto, WorkListQuery } from '@shared/api.interface';
import type { CreateWorkDto, UpdateWorkDto, WorkListQueryDto } from './prism.dto';
import { toProjectDto, toWorkDto } from './prism.mapper';

@Injectable()
export class WorkService {
  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async list(query: WorkListQueryDto): Promise<WorkDto[]> {
    const conditions: SQL<unknown>[] = [];
    const filter: WorkListQuery = query;
    if (filter.kind) conditions.push(eq(prismWork.kind, filter.kind));
    if (filter.projectId) conditions.push(eq(prismWork.projectId, filter.projectId));
    if (filter.favorite) conditions.push(eq(prismWork.favorite, true));
    if (filter.keyword) {
      const pattern = `%${filter.keyword.trim()}%`;
      const matched = or(ilike(prismWork.title, pattern), ilike(prismWork.prompt, pattern));
      if (matched) conditions.push(matched);
    }
    const rows = await this.db
      .select()
      .from(prismWork)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(prismWork.createdAt))
      .limit(filter.limit ?? 60);
    return rows.map(toWorkDto);
  }

  async getById(id: string): Promise<WorkDto> {
    const [row] = await this.db.select().from(prismWork).where(eq(prismWork.id, id));
    if (!row) throw new NotFoundException('作品不存在');
    return toWorkDto(row);
  }

  async create(dto: CreateWorkDto): Promise<WorkDto> {
    const [row] = await this.db
      .insert(prismWork)
      .values({
        kind: dto.kind,
        title: dto.title.trim(),
        prompt: dto.prompt ?? null,
        mediaUrl: dto.mediaUrl ?? null,
        thumbUrl: dto.thumbUrl ?? null,
        projectId: dto.projectId ?? null,
        status: dto.status ?? 'succeeded',
        payload: dto.payload ?? {},
      })
      .returning();
    return toWorkDto(row);
  }

  async update(id: string, dto: UpdateWorkDto): Promise<WorkDto> {
    const [row] = await this.db
      .update(prismWork)
      .set({
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.projectId !== undefined ? { projectId: dto.projectId } : {}),
        ...(dto.favorite !== undefined ? { favorite: dto.favorite } : {}),
        ...(dto.mediaUrl !== undefined ? { mediaUrl: dto.mediaUrl } : {}),
        ...(dto.thumbUrl !== undefined ? { thumbUrl: dto.thumbUrl } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.payload !== undefined ? { payload: dto.payload } : {}),
        updatedAt: new Date(),
      })
      .where(eq(prismWork.id, id))
      .returning();
    if (!row) throw new NotFoundException('作品不存在');
    return toWorkDto(row);
  }

  async remove(id: string): Promise<{ id: string }> {
    const [row] = await this.db
      .select({ id: prismWork.id })
      .from(prismWork)
      .where(eq(prismWork.id, id));
    if (!row) throw new NotFoundException('作品不存在');
    await this.db.delete(prismChapter).where(eq(prismChapter.workId, id));
    await this.db.delete(prismWork).where(eq(prismWork.id, id));
    return { id };
  }

  async overview(): Promise<OverviewDto> {
    const [kindRows, projectRows, recentRows] = await Promise.all([
      this.db
        .select({ kind: prismWork.kind, count: sql<number>`count(*)::int` })
        .from(prismWork)
        .groupBy(prismWork.kind),
      this.db
        .select({
          project: prismProject,
          workCount: sql<number>`count(${prismWork.id})::int`,
        })
        .from(prismProject)
        .leftJoin(prismWork, eq(prismWork.projectId, prismProject.id))
        .groupBy(prismProject.id)
        .orderBy(desc(prismProject.updatedAt))
        .limit(4),
      this.db.select().from(prismWork).orderBy(desc(prismWork.createdAt)).limit(8),
    ]);

    const countOf = (kind: string): number => {
      const found = kindRows.find((item) => item.kind === kind);
      return Number(found?.count ?? 0);
    };
    const total = kindRows.reduce((sum, item) => sum + Number(item.count), 0);

    return {
      stats: {
        works: total,
        projects: projectRows.length,
        images: countOf('image'),
        videos: countOf('video'),
        comics: countOf('comic'),
        music: countOf('music'),
        voiceover: countOf('voiceover'),
        novel: countOf('novel'),
      },
      recent: recentRows.map(toWorkDto),
      projects: projectRows.map((row) => toProjectDto(row.project, Number(row.workCount ?? 0))),
    };
  }
}
