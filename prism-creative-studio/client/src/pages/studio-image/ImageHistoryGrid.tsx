import { Link } from 'react-router-dom';
import { Image as ImageIcon } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import WorkCard from '@client/src/components/prism/WorkCard';
import EmptyState from '@client/src/components/prism/EmptyState';
import { WorkGridSkeleton } from '@client/src/components/prism/Skeletons';

interface ImageHistoryGridProps {
  works: WorkDto[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onOpen: (work: WorkDto) => void;
}

const ImageHistoryGrid = ({
  works,
  isLoading,
  isError,
  onRetry,
  onOpen,
}: ImageHistoryGridProps) => {
  const count = works?.length ?? 0;

  return (
    <section className="mt-8 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[18px] font-medium leading-tight text-foreground">
            最近生成
          </h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {count > 0 ? `最近 ${count} 张图片作品，点击可预览并调整归属` : '生成过的图片会按时间倒序留在这里'}
          </p>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link to="/library">查看全部</Link>
        </Button>
      </div>

      {isLoading ? (
        <WorkGridSkeleton count={6} />
      ) : isError ? (
        <div className="prism-glass flex flex-col items-center gap-3 rounded-xl px-6 py-12 text-center">
          <p className="text-[13px] text-muted-foreground">历史记录加载失败</p>
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            重新加载
          </Button>
        </div>
      ) : count === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="还没有图片作品"
          description="填好提示词生成第一张图，之后每次生成都会在这里留下可回溯的记录。"
          action={
            <Button asChild size="sm" variant="outline">
              <Link to="/templates">从模板开始</Link>
            </Button>
          }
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

export default ImageHistoryGrid;
