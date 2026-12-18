import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { OverviewStats, WorkKind } from '@shared/api.interface';
import { KIND_META } from '@client/src/lib/palette';
import { workKindRoute } from '@client/src/lib/work-media';
import { Skeleton } from '@client/src/components/ui/skeleton';

interface DomainGridProps {
  stats?: OverviewStats;
  isLoading: boolean;
}

const DOMAIN_ORDER: WorkKind[] = ['image', 'video', 'comic', 'music', 'voiceover', 'novel'];

const DOMAIN_HINTS: Record<WorkKind, string> = {
  image: '文生图 · 图生图',
  video: '关键帧 + 运镜合成',
  comic: '剧本到分镜成片',
  music: '算法作曲导出 WAV',
  voiceover: '文本转语音旁白',
  novel: '章节化长文创作',
};

const countOf = (stats: OverviewStats | undefined, kind: WorkKind): number => {
  if (!stats) return 0;
  switch (kind) {
    case 'image':
      return stats.images;
    case 'video':
      return stats.videos;
    case 'comic':
      return stats.comics;
    case 'music':
      return stats.music;
    case 'voiceover':
      return stats.voiceover;
    case 'novel':
      return stats.novel;
    default:
      return 0;
  }
};

const DomainGrid = ({ stats, isLoading }: DomainGridProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {DOMAIN_ORDER.map((kind, index) => {
        const meta = KIND_META[kind];
        const Icon = meta.icon;
        return (
          <Link
            key={kind}
            to={workKindRoute(kind)}
            style={{ animationDelay: `${index * 40}ms` }}
            className="prism-glass rise group flex flex-col gap-4 rounded-xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-prism-cyan/40"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${meta.gradient} ${meta.tint}`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-muted-foreground transition group-hover:text-prism-cyan"
                strokeWidth={1.6}
              />
            </div>
            <div className="min-w-0">
              <span className="block text-[14px] font-medium text-foreground">{meta.label}创作</span>
              <span className="mt-1 block text-[12px] text-muted-foreground">{DOMAIN_HINTS[kind]}</span>
            </div>
            <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-3">
              {isLoading ? (
                <Skeleton className="h-3 w-14" />
              ) : (
                <span className="tnum text-[11px] text-muted-foreground">
                  {countOf(stats, kind)} 件作品
                </span>
              )}
              <span className="text-[11px] text-prism-cyan opacity-0 transition group-hover:opacity-100">
                进入工作台
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default DomainGrid;
