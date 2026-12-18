import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Pencil, Trash2 } from 'lucide-react';
import type { ProjectDto } from '@shared/api.interface';
import { PROJECT_KIND_LABELS, isWorkKind } from '@shared/api.interface';
import { KIND_META } from '@client/src/lib/palette';
import { formatRelative } from '@client/src/lib/format';
import StatusBadge from '@client/src/components/prism/StatusBadge';
import { Button } from '@client/src/components/ui/button';
import { Skeleton } from '@client/src/components/ui/skeleton';
import { Image } from '@client/src/components/ui/image';

const FALLBACK_GRADIENT =
  'from-prism-cyan/25 via-prism-indigo/20 to-prism-magenta/20';
const FALLBACK_TINT = 'text-prism-cyan';

export interface ProjectCardProps {
  project: ProjectDto;
  onEdit: (project: ProjectDto) => void;
  onDelete: (project: ProjectDto) => void;
}

export const ProjectCard = ({ project, onEdit, onDelete }: ProjectCardProps) => {
  const meta = isWorkKind(project.kind) ? KIND_META[project.kind] : null;
  const gradient = meta?.gradient ?? FALLBACK_GRADIENT;
  const tint = meta?.tint ?? FALLBACK_TINT;
  const KindIcon = meta?.icon ?? Layers;
  const initial = project.name.trim().slice(0, 1) || '项';

  return (
    <article className="prism-glass flex flex-col gap-4 rounded-xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-prism-cyan/40">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${gradient}`}
        >
          {project.coverUrl ? (
            <Image
              src={project.coverUrl}
              alt={`${project.name} 封面`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-display text-[18px] font-semibold text-foreground/85">
              {initial}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[14px] font-medium text-foreground">{project.name}</h3>
            <StatusBadge status={project.status} variant="project" />
          </div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <KindIcon className={`h-3 w-3 ${tint}`} strokeWidth={1.6} />
              {PROJECT_KIND_LABELS[project.kind]}
            </span>
            <span aria-hidden>·</span>
            <span>
              <span className="font-mono text-foreground/90">{project.workCount}</span> 件作品
            </span>
            <span aria-hidden>·</span>
            <span>{formatRelative(project.updatedAt)}</span>
          </p>
        </div>
      </div>

      <p className="line-clamp-2 min-h-[2.5rem] break-words text-[12px] leading-relaxed text-muted-foreground">
        {project.description || '还没有项目描述'}
      </p>

      <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-3">
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link to={`/library?projectId=${project.id}`}>
            查看作品
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="gap-1.5"
          onClick={() => onEdit(project)}
          aria-label={`编辑项目 ${project.name}`}
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
          编辑
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto gap-1.5 text-status-failed hover:text-status-failed"
          onClick={() => onDelete(project)}
          aria-label={`删除项目 ${project.name}`}
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
          删除
        </Button>
      </div>
    </article>
  );
};

export const ProjectCardSkeleton = () => {
  return (
    <div className="prism-glass space-y-4 rounded-xl p-5">
      <div className="flex items-start gap-3">
        <Skeleton className="h-12 w-12 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-8 w-40" />
    </div>
  );
};

export default ProjectCard;
