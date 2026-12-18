import { BookOpen, Heart, MoreHorizontal } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import StatusBadge from '@client/src/components/prism/StatusBadge';
import { formatRelative } from '@client/src/lib/format';

interface NovelCardProps {
  work: WorkDto;
  onOpen: (work: WorkDto) => void;
  onMore: (work: WorkDto) => void;
}

const NovelCard = ({ work, onOpen, onMore }: NovelCardProps) => {
  return (
    <div className="group relative">
      <button
        type="button"
        onClick={() => onOpen(work)}
        aria-label={`打开小说 ${work.title}`}
        className="prism-glass block w-full rounded-xl p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-prism-cyan/40"
      >
        <h3 className="pr-8 text-[15px] font-medium leading-snug text-foreground truncate">
          {work.title}
        </h3>
        <p className="mt-2 line-clamp-2 min-h-[38px] break-words text-[12px] leading-relaxed text-muted-foreground">
          {work.prompt?.trim() || '还没有写简介，打开编辑器补一段设定。'}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3 w-3" strokeWidth={1.6} />
            打开编辑
            {work.favorite ? <Heart className="h-3 w-3 fill-current text-prism-magenta" /> : null}
          </span>
          <span className="flex items-center gap-2">
            <StatusBadge status={work.status} />
            <span>{formatRelative(work.updatedAt)}</span>
          </span>
        </div>
      </button>
      <button
        type="button"
        aria-label={`更多操作 ${work.title}`}
        onClick={() => onMore(work)}
        className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-muted-foreground opacity-0 transition hover:border-border/70 hover:bg-muted/50 hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
      >
        <MoreHorizontal className="h-4 w-4" strokeWidth={1.6} />
      </button>
    </div>
  );
};

export default NovelCard;
