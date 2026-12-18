import { Link } from 'react-router-dom';
import { Music2 } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import WorkCard from '@client/src/components/prism/WorkCard';
import EmptyState from '@client/src/components/prism/EmptyState';
import { WorkGridSkeleton } from '@client/src/components/prism/Skeletons';

interface MusicHistoryGridProps {
  works: WorkDto[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onOpen: (work: WorkDto) => void;
}

const MusicHistoryGrid = ({ works, isLoading, isError, onRetry, onOpen }: MusicHistoryGridProps) => {
  const count = works?.length ?? 0;

  return (
    <section className="mt-8 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[18px] font-medium leading-tight text-foreground">
            配乐作品
          </h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {count > 0 ? `已保存 ${count} 支配乐，点击可试听与下载` : '保存后的配乐会按时间倒序留在这里'}
          </p>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link to="/library?kind=music">查看全部</Link>
        </Button>
      </div>

      {isLoading ? (
        <WorkGridSkeleton count={3} />
      ) : isError ? (
        <div className="prism-glass flex flex-col items-center gap-3 rounded-xl px-6 py-12 text-center">
          <p className="text-[13px] text-muted-foreground">配乐记录加载失败</p>
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            重新加载
          </Button>
        </div>
      ) : count === 0 ? (
        <EmptyState
          icon={Music2}
          title="还没有配乐作品"
          description="合成一段满意的配乐后点「保存到作品库」，之后就能在资产库里随时回听和下载。"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(works ?? []).map((work) => (
            <WorkCard key={work.id} work={work} onOpen={onOpen} />
          ))}
        </div>
      )}
    </section>
  );
};

export default MusicHistoryGrid;
