import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layers } from 'lucide-react';
import type { WorkDto, WorkKind, WorkListQuery, WorkStatus } from '@shared/api.interface';
import { isWorkKind, isWorkStatus } from '@shared/api.interface';
import PageHeader from '@client/src/components/prism/PageHeader';
import WorkPreviewDialog from '@client/src/components/prism/WorkPreviewDialog';
import { Skeleton } from '@client/src/components/ui/skeleton';
import { useOverview, useProjects, useWorks } from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import LibraryFilters from './LibraryFilters';
import LibraryGrid from './LibraryGrid';

const ALL = 'all';

const LibraryPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const kindValue = searchParams.get('kind') ?? '';
  const statusValue = searchParams.get('status') ?? '';
  const projectValue = searchParams.get('projectId') ?? ALL;
  const keyword = searchParams.get('q') ?? '';
  const favorite = searchParams.get('fav') === '1';

  const kind: WorkKind | null = isWorkKind(kindValue) ? kindValue : null;
  const status: WorkStatus | null = isWorkStatus(statusValue) ? statusValue : null;

  const [keywordInput, setKeywordInput] = useState(keyword);
  const [activeWork, setActiveWork] = useState<WorkDto | null>(null);

  const updateParams = useCallback(
    (patch: Record<string, string>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([key, value]) => {
            if (value === '') next.delete(key);
            else next.set(key, value);
          });
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    setKeywordInput(keyword);
  }, [keyword]);

  useEffect(() => {
    const next = keywordInput.trim();
    if (next === keyword.trim()) return;
    const timer = window.setTimeout(() => updateParams({ q: next }), 300);
    return () => window.clearTimeout(timer);
  }, [keywordInput, keyword, updateParams]);

  const query = useMemo<WorkListQuery>(() => {
    const next: WorkListQuery = { limit: 200 };
    if (kind) next.kind = kind;
    if (projectValue !== ALL) next.projectId = projectValue;
    if (keyword.trim()) next.keyword = keyword.trim();
    if (favorite) next.favorite = true;
    return next;
  }, [kind, projectValue, keyword, favorite]);

  const worksQuery = useWorks(query);
  const projectsQuery = useProjects();
  const overviewQuery = useOverview();

  const works = useMemo<WorkDto[]>(() => {
    const list: WorkDto[] = worksQuery.data ?? [];
    return status ? list.filter((work) => work.status === status) : list;
  }, [worksQuery.data, status]);

  const counts = useMemo<Record<WorkKind | 'all', number> | null>(() => {
    const stats = overviewQuery.data?.stats;
    if (!stats) return null;
    return {
      all: stats.works,
      image: stats.images,
      video: stats.videos,
      comic: stats.comics,
      music: stats.music,
      voiceover: stats.voiceover,
      novel: stats.novel,
    };
  }, [overviewQuery.data]);

  const projects = projectsQuery.data ?? [];
  const activeProject = projects.find((project) => project.id === projectValue) ?? null;

  const filtersActive = Boolean(
    kind || status || favorite || keyword.trim() || projectValue !== ALL,
  );
  // 类型数量来自全局统计，叠加其他筛选后不再展示，避免给出错误数字
  const kindCounts = filtersActive ? null : counts;

  const handleKindChange = (next: WorkKind | null) => updateParams({ kind: next ?? '' });
  const handleStatusChange = (next: WorkStatus | null) => updateParams({ status: next ?? '' });
  const handleFavoriteChange = (value: boolean) => updateParams({ fav: value ? '1' : '' });
  const handleProjectChange = (value: string) =>
    updateParams({ projectId: value === ALL ? '' : value });
  const handleClearFilters = () => {
    setKeywordInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const description = activeProject
    ? `仅显示项目「${activeProject.name}」下的资产，切换顶部项目筛选可查看全部。`
    : '按类型、状态与项目检索全部创作资产，打开后可回溯参数并回到编辑器继续创作。';

  return (
    <div>
      <PageHeader
        title="资产库"
        description={description}
        actions={
          worksQuery.isError ? null : worksQuery.data ? (
            <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1.5">
              <Layers className="h-3.5 w-3.5 text-prism-cyan" strokeWidth={1.6} />
              <span className="font-mono text-[15px] leading-none text-foreground">
                {works.length}
              </span>
              <span className="text-[12px] text-muted-foreground">件资产</span>
            </div>
          ) : (
            <Skeleton className="h-7 w-24 rounded-full" />
          )
        }
      />

      <LibraryFilters
        kind={kind}
        onKindChange={handleKindChange}
        status={status}
        onStatusChange={handleStatusChange}
        favorite={favorite}
        onFavoriteChange={handleFavoriteChange}
        keyword={keywordInput}
        onKeywordChange={setKeywordInput}
        projectId={projectValue}
        onProjectChange={handleProjectChange}
        projects={projects}
        counts={kindCounts}
      />

      <div className="mt-4">
        <LibraryGrid
          works={works}
          isLoading={worksQuery.isLoading}
          isError={worksQuery.isError}
          errorMessage={getErrorMessage(worksQuery.error, '资产加载失败，请稍后重试')}
          onRetry={() => worksQuery.refetch()}
          hasFilters={filtersActive}
          onClearFilters={handleClearFilters}
          onOpen={setActiveWork}
        />
      </div>

      <WorkPreviewDialog work={activeWork} onClose={() => setActiveWork(null)} />
    </div>
  );
};

export default LibraryPage;
