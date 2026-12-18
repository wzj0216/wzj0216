import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE_DATABASE, type PostgresJsDatabase } from '@lark-apaas/fullstack-nestjs-core';
import { desc, eq, inArray } from 'drizzle-orm';
import { prismUpload } from '@server/database/schema';
import type { UploadDto } from '@shared/api.interface';
import type { CreateUploadDto } from './prism.dto';

@Injectable()
export class UploadService {
  constructor(@Inject(DRIZZLE_DATABASE) private readonly db: PostgresJsDatabase) {}

  async list(limit = 60): Promise<UploadDto[]> {
    const rows = await this.db
      .select()
      .from(prismUpload)
      .orderBy(desc(prismUpload.createdAt))
      .limit(Math.min(Math.max(limit, 1), 200));
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      mime: row.mime,
      size: row.size,
      url: row.url,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async create(dto: CreateUploadDto): Promise<UploadDto> {
    const [row] = await this.db
      .insert(prismUpload)
      .values({
        name: dto.name,
        mime: dto.mime ?? null,
        size: dto.size ?? null,
        url: dto.url,
        filePath: dto.filePath ?? null,
        bucketId: dto.bucketId ?? null,
      })
      .returning();
    return {
      id: row.id,
      name: row.name,
      mime: row.mime,
      size: row.size,
      url: row.url,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async remove(id: string): Promise<{ id: string }> {
    const [row] = await this.db
      .select({ id: prismUpload.id })
      .from(prismUpload)
      .where(eq(prismUpload.id, id));
    if (!row) throw new NotFoundException('素材不存在');
    await this.db.delete(prismUpload).where(eq(prismUpload.id, id));
    return { id };
  }

  async findStored(ids: string[]): Promise<
    Array<{ id: string; url: string; filePath: string | null; bucketId: string | null }>
  > {
    if (!ids.length) return [];
    const rows = await this.db
      .select()
      .from(prismUpload)
      .where(inArray(prismUpload.id, ids));
    return rows.map((row) => ({
        id: row.id,
        url: row.url,
        filePath: row.filePath,
      bucketId: row.bucketId,
    }));
  }
}
