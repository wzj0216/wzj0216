import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Clapperboard, RefreshCw } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import PageHeader from '@client/src/components/prism/PageHeader';
import EmptyState from '@client/src/components/prism/EmptyState';
import WorkPreviewDialog from '@client/src/components/prism/WorkPreviewDialog';
import { WorkGridSkeleton } from '@client/src/components/prism/Skeletons';
import { Button } from '@client/src/components/ui/button';
import { useProjects, useWorks } from '@client/src/hooks/prism/usePrismData';
import ComicComposer from './ComicComposer';
import ComicWorkCard from './ComicWorkCard';

const ComicListPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const templateId = searchParams.get('template');
  const [preview, setPreview] = useState<WorkDto | null>(null);
  const { data: projects } = useProjects();
  const worksQuery = useWorks({ kind: 'comic', limit: 24 });
  const works: WorkDto[] = worksQuery.data ?? [];

  const handleOpen = (work: WorkDto) => {
    navigate(`/studio/comic/${work.id}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI 漫剧"
        description="从剧本解析出角色、场景与分镜，逐镜生成画面后合成为片。"
      />

      <ComicComposer projects={projects ?? []} initialTemplateId={templateId} />

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-[18px] font-semibold text-foreground">漫剧作品</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">
              点击卡片进入分镜工作台，右上角可改名、收藏或删除
            </p>
          </div>
          {works.length > 0 ? (
            <span className="tnum text-[12px] text-muted-foreground">{works.length} 部作品</span>
          ) : null}
        </div>

        {worksQuery.isLoading ? <WorkGridSkeleton count={6} /> : null}

        {!worksQuery.isLoading && worksQuery.isError ? (
          <EmptyState
            icon={AlertTriangle}
            title="作品列表加载失败"
            description="可能是网络波动导致，重试一次通常可以恢复。"
            action={
              <Button variant="outline" className="gap-2" onClick={() => worksQuery.refetch()}>
                <RefreshCw className="h-4 w-4" strokeWidth={1.6} />
                重新加载
              </Button>
            }
          />
        ) : null}

        {!worksQuery.isLoading && !worksQuery.isError && works.length === 0 ? (
          <EmptyState
            icon={Clapperboard}
            title="还没有漫剧作品"
            description="在上面的故事设定里写一段情节，解析后会生成角色、场景与分镜表。"
          />
        ) : null}

        {!worksQuery.isLoading && !worksQuery.isError && works.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {works.map((work: WorkDto) => (
              <ComicWorkCard key={work.id} work={work} onMenu={setPreview} />
            ))}
          </div>
        ) : null}

        {!worksQuery.isLoading && !worksQuery.isError && works.length > 0 ? (
          <div className="flex justify-center">
            <Button variant="ghost" className="gap-2 text-[12px]" onClick={() => worksQuery.refetch()}>
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
              刷新列表
            </Button>
          </div>
        ) : null}
      </section>

      <WorkPreviewDialog work={preview} onClose={() => setPreview(null)} />
    </div>
  );
};

export default ComicListPage;
