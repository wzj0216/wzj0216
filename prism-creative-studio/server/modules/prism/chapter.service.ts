import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { asc, eq, sql } from 'drizzle-orm';
import { prismChapter, prismWork } from '@server/database/schema';
import type { ChapterDto } from '@shared/api.interface';
import type { CreateChapterDto, UpdateChapterDto } from './prism.dto';

function toChapterDto(row: typeof prismChapter.$inferSelect): ChapterDto {
  return {
    id: row.id,
    workId: row.workId,
    position: row.position,
    title: row.title,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

@Injectable()
export class ChapterService {
  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async list(workId: string): Promise<ChapterDto[]> {
    await this.ensureWork(workId);
    const rows = await this.db
      .select()
      .from(prismChapter)
      .where(eq(prismChapter.workId, workId))
      .orderBy(asc(prismChapter.position));
    return rows.map(toChapterDto);
  }

  async create(workId: string, dto: CreateChapterDto): Promise<ChapterDto> {
    await this.ensureWork(workId);
    const [countRow] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(prismChapter)
      .where(eq(prismChapter.workId, workId));
    const position = Number(countRow?.count ?? 0) + 1;
    const [row] = await this.db
      .insert(prismChapter)
      .values({
        workId,
        position,
        title: dto.title?.trim() || `第 ${position} 章`,
        content: dto.content ?? '',
      })
      .returning();
    return toChapterDto(row);
  }

  async update(id: string, dto: UpdateChapterDto): Promise<ChapterDto> {
    const [row] = await this.db
      .update(prismChapter)
      .set({
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        ...(dto.position !== undefined ? { position: dto.position } : {}),
        updatedAt: new Date(),
      })
      .where(eq(prismChapter.id, id))
      .returning();
    if (!row) throw new NotFoundException('章节不存在');
    return toChapterDto(row);
  }

  async remove(id: string): Promise<{ id: string }> {
    const [row] = await this.db
      .select({ id: prismChapter.id })
      .from(prismChapter)
      .where(eq(prismChapter.id, id));
    if (!row) throw new NotFoundException('章节不存在');
    await this.db.delete(prismChapter).where(eq(prismChapter.id, id));
    return { id };
  }

  private async ensureWork(workId: string): Promise<void> {
    const [row] = await this.db
      .select({ id: prismWork.id, kind: prismWork.kind })
      .from(prismWork)
      .where(eq(prismWork.id, workId));
    if (!row) throw new NotFoundException('作品不存在');
    if (row.kind !== 'novel') throw new BadRequestException('该作品不是小说');
  }
}
