import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import PageHeader from '@client/src/components/prism/PageHeader';
import EmptyState from '@client/src/components/prism/EmptyState';
import WorkPreviewDialog from '@client/src/components/prism/WorkPreviewDialog';
import { WorkGridSkeleton } from '@client/src/components/prism/Skeletons';
import { Button } from '@client/src/components/ui/button';
import { useWorks } from '@client/src/hooks/prism/usePrismData';
import NovelCard from './NovelCard';
import NovelCreateDialog from './NovelCreateDialog';

const NovelListPage = () => {
  const navigate = useNavigate();
  const { data: works, isLoading } = useWorks({ kind: 'novel', limit: 60 });
  const [createOpen, setCreateOpen] = useState(false);
  const [previewWork, setPreviewWork] = useState<WorkDto | null>(null);

  const items: WorkDto[] = works ?? [];

  return (
    <div>
      <PageHeader
        title="小说创作"
        description="章节管理与 AI 续写、改写、大纲，长文编辑在一处完成。"
        actions={
          <Button className="gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" strokeWidth={1.6} />
            新建小说
          </Button>
        }
      />

      {isLoading ? (
        <WorkGridSkeleton count={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="还没有小说作品"
          description="新建一部小说，写好简介与设定，进入编辑器逐章推进，需要时让 AI 续写、改写与润色。"
          action={
            <Button className="gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" strokeWidth={1.6} />
              新建小说
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((work: WorkDto, index: number) => (
            <div key={work.id} className="rise" style={{ animationDelay: `${index * 40}ms` }}>
              <NovelCard
                work={work}
                onOpen={(item: WorkDto) => navigate(`/studio/novel/${item.id}`)}
                onMore={setPreviewWork}
              />
            </div>
          ))}
        </div>
      )}

      <NovelCreateDialog open={createOpen} onOpenChange={setCreateOpen} />
      <WorkPreviewDialog work={previewWork} onClose={() => setPreviewWork(null)} />
    </div>
  );
};

export default NovelListPage;
