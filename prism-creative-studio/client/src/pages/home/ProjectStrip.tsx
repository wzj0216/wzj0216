import { Link } from 'react-router-dom';
import { FolderKanban } from 'lucide-react';
import { PROJECT_KIND_LABELS, type ProjectDto } from '@shared/api.interface';
import StatusBadge from '@client/src/components/prism/StatusBadge';
import { PanelSkeleton } from '@client/src/components/prism/Skeletons';
import { formatRelative } from '@client/src/lib/format';
import { Button } from '@client/src/components/ui/button';

interface ProjectStripProps {
  projects: ProjectDto[];
  isLoading: boolean;
}

const ProjectStrip = ({ projects, isLoading }: ProjectStripProps) => {
  if (isLoading) return <PanelSkeleton rows={4} />;

  if (!projects.length) {
    return (
      <div className="prism-glass flex flex-wrap items-center justify-between gap-4 rounded-xl p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-prism-indigo/10 text-prism-indigo">
            <FolderKanban className="h-5 w-5" strokeWidth={1.6} />
          </span>
          <div className="min-w-0">
            <p className="text-[14px] font-medium text-foreground">还没有进行中的项目</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              项目把同一个系列的作品收在一起，方便连续创作；创建入口在项目管理页。
            </p>
          </div>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/projects">去项目管理</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {projects.map((project) => (
        <Link
          key={project.id}
          to="/projects"
          className="prism-glass group flex flex-col gap-3 rounded-xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-prism-cyan/40"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[14px] font-medium text-foreground">{project.name}</h3>
            <StatusBadge status={project.status} variant="project" />
          </div>
          <p className="line-clamp-2 min-h-[32px] text-[12px] leading-relaxed text-muted-foreground">
            {project.description || `${PROJECT_KIND_LABELS[project.kind]}项目`}
          </p>
          <div className="mt-auto flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="tnum">{project.workCount} 件作品</span>
            <span>{formatRelative(project.updatedAt)}更新</span>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default ProjectStrip;
