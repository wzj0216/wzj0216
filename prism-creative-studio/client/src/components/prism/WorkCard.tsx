import { Heart, Play } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import { KIND_META } from '@client/src/lib/palette';
import { formatRelative } from '@client/src/lib/format';
import { workCoverUrl } from '@client/src/lib/work-media';
import StatusBadge from './StatusBadge';
import { Image } from '@client/src/components/ui/image';

interface WorkCardProps {
  work: WorkDto;
  onOpen: (work: WorkDto) => void;
}

const WorkCard = ({ work, onOpen }: WorkCardProps) => {
  const meta = KIND_META[work.kind];
  const cover = workCoverUrl(work);
  const Icon = meta.icon;

  return (
    <button
      type="button"
      onClick={() => onOpen(work)}
      aria-label={`查看作品 ${work.title}`}
      className="prism-glass group block w-full overflow-hidden rounded-xl text-left transition duration-200 hover:-translate-y-0.5 hover:border-prism-cyan/40"
    >
      <div className={`relative aspect-video w-full overflow-hidden bg-gradient-to-br ${meta.gradient}`}>
        {cover ? (
          <Image
            src={cover}
            alt={work.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Icon className={`h-8 w-8 ${meta.tint}`} strokeWidth={1.6} />
          </div>
        )}
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 px-2 py-0.5 text-[11px] text-foreground/90 backdrop-blur-sm">
            <Icon className="h-3 w-3" strokeWidth={1.6} />
            {meta.label}
          </span>
        </div>
        {work.favorite ? (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-black/45 p-1 text-prism-magenta backdrop-blur-sm">
            <Heart className="h-3.5 w-3.5 fill-current" />
          </span>
        ) : null}
        {work.kind === 'video' || work.kind === 'comic' ? (
          <span className="absolute inset-0 flex items-center justify-center opacity-0 transition duration-200 group-hover:opacity-100">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-foreground backdrop-blur-sm">
              <Play className="h-4 w-4 fill-current" />
            </span>
          </span>
        ) : null}
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-[14px] font-medium text-foreground">{work.title}</h3>
          <StatusBadge status={work.status} />
        </div>
        <p className="truncate text-[12px] text-muted-foreground">
          {work.prompt || meta.label} · {formatRelative(work.createdAt)}
        </p>
      </div>
    </button>
  );
};

export default WorkCard;
