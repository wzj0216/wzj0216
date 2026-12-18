import { useMemo, useState } from 'react';
import { AlertTriangle, FolderKanban, Plus, SearchX } from 'lucide-react';
import { toast } from 'sonner';
import type { ProjectDto, ProjectKind, ProjectStatus } from '@shared/api.interface';
import {
  PROJECT_KINDS,
  PROJECT_KIND_LABELS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  isProjectKind,
  isProjectStatus,
} from '@shared/api.interface';
import PageHeader from '@client/src/components/prism/PageHeader';
import EmptyState from '@client/src/components/prism/EmptyState';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';
import { useDeleteProject, useProjects } from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import { ProjectCard, ProjectCardSkeleton } from './ProjectCard';
import ProjectFormDialog from './ProjectFormDialog';

const ALL = 'all';

const ProjectsPage = () => {
  const projectsQuery = useProjects();
  const deleteProject = useDeleteProject();

  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>(ALL);
  const [kindFilter, setKindFilter] = useState<ProjectKind | 'all'>(ALL);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectDto | null>(null);
  const [deleting, setDeleting] = useState<ProjectDto | null>(null);

  const projects = useMemo<ProjectDto[]>(() => {
    const list: ProjectDto[] = projectsQuery.data ?? [];
    return list.filter(
      (project) =>
        (statusFilter === ALL || project.status === statusFilter) &&
        (kindFilter === ALL || project.kind === kindFilter),
    );
  }, [projectsQuery.data, statusFilter, kindFilter]);

  const total = projectsQuery.data?.length ?? 0;
  const filtersActive = statusFilter !== ALL || kindFilter !== ALL;

  const handleStatusFilter = (value: string) =>
    setStatusFilter(isProjectStatus(value) ? value : ALL);
  const handleKindFilter = (value: string) => setKindFilter(isProjectKind(value) ? value : ALL);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteProject.mutateAsync(deleting.id);
      toast.success('项目已删除，其中的作品已解除归属');
      setDeleting(null);
    } catch (error) {
      toast.error(getErrorMessage(error, '删除项目失败'));
    }
  };

  return (
    <div>
      <PageHeader
        title="项目管理"
        description="用项目把图片、视频、漫剧等资产组织在一起，管理创作阶段与归档状态。"
        actions={
          <>
            <span className="rounded-full border border-border/60 bg-card/50 px-3 py-1.5 text-[12px] text-muted-foreground">
              共 <span className="font-mono text-[14px] text-foreground">{total}</span> 个项目
            </span>
            <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
              新建项目
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Select value={statusFilter} onValueChange={handleStatusFilter}>
          <SelectTrigger className="h-9 w-[150px] text-[13px]" aria-label="按状态筛选项目">
            <SelectValue placeholder="全部状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>全部状态</SelectItem>
            {PROJECT_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {PROJECT_STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={kindFilter} onValueChange={handleKindFilter}>
          <SelectTrigger className="h-9 w-[150px] text-[13px]" aria-label="按类型筛选项目">
            <SelectValue placeholder="全部类型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>全部类型</SelectItem>
            {PROJECT_KINDS.map((kind) => (
              <SelectItem key={kind} value={kind}>
                {PROJECT_KIND_LABELS[kind]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filtersActive ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setStatusFilter(ALL);
              setKindFilter(ALL);
            }}
          >
            清除筛选
          </Button>
        ) : null}
      </div>

      {projectsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      ) : projectsQuery.isError ? (
        <div className="prism-glass flex flex-col items-center gap-3 rounded-xl px-6 py-12 text-center">
          <AlertTriangle className="h-6 w-6 text-status-failed" strokeWidth={1.6} />
          <p className="max-w-md text-[13px] leading-relaxed text-muted-foreground">
            {getErrorMessage(projectsQuery.error, '项目加载失败，请稍后重试')}
          </p>
          <Button size="sm" variant="outline" onClick={() => projectsQuery.refetch()}>
            重试
          </Button>
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={filtersActive ? SearchX : FolderKanban}
          title={filtersActive ? '没有匹配的项目' : '还没有项目'}
          description={
            filtersActive
              ? '当前状态或类型筛选下没有项目，换个条件再看看。'
              : '新建项目后，可以把图片、视频与漫剧归入同一个项目统一检索。'
          }
          action={
            filtersActive ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setStatusFilter(ALL);
                  setKindFilter(ALL);
                }}
              >
                清除筛选
              </Button>
            ) : (
              <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
                <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                新建项目
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <ProjectFormDialog open={createOpen} project={null} onClose={() => setCreateOpen(false)} />
      <ProjectFormDialog
        open={Boolean(editing)}
        project={editing}
        onClose={() => setEditing(null)}
      />

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(next) => {
          if (!next) setDeleting(null);
        }}
      >
        <AlertDialogContent className="border-border/70 bg-card/95">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-[18px]">
              删除项目「{deleting?.name ?? ''}」？
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] leading-relaxed text-muted-foreground">
              项目中的作品不会被删除，只会解除归属，之后仍可在资产库中找到并重新归档。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteProject.isPending}>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleteProject.isPending}>
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProjectsPage;
