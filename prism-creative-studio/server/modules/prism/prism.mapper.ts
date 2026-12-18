import {
  isProjectKind,
  isProjectStatus,
  isWorkKind,
  isWorkStatus,
  type ProjectDto,
  type WorkDto,
  type WorkKind,
  type WorkStatus,
} from '@shared/api.interface';
import { prismProject, prismWork } from '@server/database/schema';
import { toWorkPayload } from './prism.payload';

export type ProjectRow = typeof prismProject.$inferSelect;
export type WorkRow = typeof prismWork.$inferSelect;

export function toProjectDto(row: ProjectRow, workCount: number): ProjectDto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    kind: isProjectKind(row.kind) ? row.kind : 'mixed',
    status: isProjectStatus(row.status) ? row.status : 'draft',
    coverUrl: row.coverUrl,
    workCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function projectKindOf(value: string): ProjectDto['kind'] {
  return isProjectKind(value) ? value : 'mixed';
}

export function workKindOf(value: string): WorkKind {
  return isWorkKind(value) ? value : 'image';
}

export function workStatusOf(value: string): WorkStatus {
  return isWorkStatus(value) ? value : 'succeeded';
}

export function toWorkDto(row: WorkRow): WorkDto {
  return {
    id: row.id,
    projectId: row.projectId,
    kind: workKindOf(row.kind),
    title: row.title,
    prompt: row.prompt,
    status: workStatusOf(row.status),
    mediaUrl: row.mediaUrl,
    thumbUrl: row.thumbUrl,
    favorite: row.favorite,
    payload: toWorkPayload(row.payload),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
