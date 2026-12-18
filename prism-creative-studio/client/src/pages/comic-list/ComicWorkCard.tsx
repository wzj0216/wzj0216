import { Clapperboard, Heart, Layers, MoreHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WorkDto } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { Button } from '@client/src/components/ui/button';
import StatusBadge from '@client/src/components/prism/StatusBadge';
import { formatRelative } from '@client/src/lib/format';
import { workCoverUrl } from '@client/src/lib/work-media';

interface ComicWorkCardProps {
  work: WorkDto;
  onMenu: (work: WorkDto) => void;
}

const ComicWorkCard = ({ work, onMenu }: ComicWorkCardProps) => {
  const cover = workCoverUrl(work);
  const shotCount = work.payload.shots?.length ?? 0;
  const route = `/studio/comic/${work.id}`;

  return (
    <article className="prism-glass group relative overflow-hidden rounded-xl transition duration-200 hover:-translate-y-0.5 hover:border-prism-cyan/40">
      <Link to={route} aria-label={`打开漫剧 ${work.title}`} className="block">
        <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-prism-magenta/30 via-prism-indigo/15 to-prism-cyan/10">
          {cover ? (
            <Image
              src={cover}
              alt={work.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Clapperboard className="h-8 w-8 text-prism-magenta" strokeWidth={1.6} />
            </div>
          )}
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 px-2 py-0.5 text-[11px] text-foreground/90 backdrop-blur-sm">
            <Clapperboard className="h-3 w-3" strokeWidth={1.6} />
            漫剧
          </span>
          {work.favorite ? (
            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/45 p-1 text-prism-magenta backdrop-blur-sm">
              <Heart className="h-3 w-3 fill-current" />
            </span>
          ) : null}
        </div>
      </Link>

      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={route} className="min-w-0 flex-1">
            <h3 className="truncate text-[14px] font-medium text-foreground transition group-hover:text-prism-cyan">
              {work.title}
            </h3>
          </Link>
          <StatusBadge status={work.status} />
        </div>
        <div className="flex items-center justify-between gap-2 text-[12px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" strokeWidth={1.6} />
            {shotCount} 个分镜
          </span>
          <span>{formatRelative(work.createdAt)}</span>
        </div>
      </div>

      <Button
        size="icon"
        variant="ghost"
        aria-label={`更多操作 ${work.title}`}
        onClick={() => onMenu(work)}
        className="absolute right-1.5 top-1.5 h-7 w-7 bg-black/40 text-foreground/80 backdrop-blur-sm hover:text-foreground"
      >
        <MoreHorizontal className="h-4 w-4" strokeWidth={1.6} />
      </Button>
    </article>
  );
};

export default ComicWorkCard;
