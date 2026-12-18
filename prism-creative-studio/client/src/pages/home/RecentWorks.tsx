import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import WorkCard from '@client/src/components/prism/WorkCard';
import WorkPreviewDialog from '@client/src/components/prism/WorkPreviewDialog';
import EmptyState from '@client/src/components/prism/EmptyState';
import { WorkGridSkeleton } from '@client/src/components/prism/Skeletons';
import { Button } from '@client/src/components/ui/button';

interface RecentWorksProps {
  works: WorkDto[];
  isLoading: boolean;
}

const RecentWorks = ({ works, isLoading }: RecentWorksProps) => {
  const [active, setActive] = useState<WorkDto | null>(null);

  if (isLoading) return <WorkGridSkeleton count={6} />;

  if (!works.length) {
    return (
      <EmptyState
        icon={Sparkles}
        title="还没有作品"
        description="从一句提示词开始：图片、视频、漫剧、音乐与小说生成后会立即出现在这里，随时可以回看参数与重新编辑。"
        action={
          <Button asChild size="sm" className="gap-1.5">
            <Link to="/studio/image">
              开始图片创作
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {works.map((work) => (
          <WorkCard key={work.id} work={work} onOpen={setActive} />
        ))}
      </div>
      <WorkPreviewDialog work={active} onClose={() => setActive(null)} />
    </>
  );
};

export default RecentWorks;
