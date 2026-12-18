import { Link } from 'react-router-dom';
import { AlertTriangle, Library, SearchX } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import WorkCard from '@client/src/components/prism/WorkCard';
import EmptyState from '@client/src/components/prism/EmptyState';
import { WorkGridSkeleton } from '@client/src/components/prism/Skeletons';
import { Button } from '@client/src/components/ui/button';

export interface LibraryGridProps {
  works: WorkDto[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  onRetry: () => void;
  hasFilters: boolean;
  onClearFilters: () => void;
  onOpen: (work: WorkDto) => void;
}

const LibraryGrid = ({
  works,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  hasFilters,
  onClearFilters,
  onOpen,
}: LibraryGridProps) => {
  if (isLoading) {
    return <WorkGridSkeleton count={6} />;
  }

  if (isError) {
    return (
      <div className="prism-glass flex flex-col items-center gap-3 rounded-xl px-6 py-12 text-center">
        <AlertTriangle className="h-6 w-6 text-status-failed" strokeWidth={1.6} />
        <p className="max-w-md text-[13px] leading-relaxed text-muted-foreground">{errorMessage}</p>
        <Button size="sm" variant="outline" onClick={onRetry}>
          重试
        </Button>
      </div>
    );
  }

  if (works.length === 0) {
    return hasFilters ? (
      <EmptyState
        icon={SearchX}
        title="没有匹配的资产"
        description="当前类型、状态、收藏或关键字条件下没有作品，放宽条件后再看看。"
        action={
          <Button size="sm" variant="outline" onClick={onClearFilters}>
            清除筛选
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={Library}
        title="资产库还是空的"
        description="在任意创作台完成一次生成，作品会自动归档到这里，可随时回溯参数继续编辑。"
        action={
          <>
            <Button asChild size="sm" variant="outline">
              <Link to="/studio/image">去图片创作</Link>
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link to="/projects">查看项目</Link>
            </Button>
          </>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {works.map((work) => (
        <WorkCard key={work.id} work={work} onOpen={onOpen} />
      ))}
    </div>
  );
};

export default LibraryGrid;
