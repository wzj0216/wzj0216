import { Search } from 'lucide-react';
import type { ProjectDto, WorkKind, WorkStatus } from '@shared/api.interface';
import {
  WORK_KINDS,
  WORK_KIND_LABELS,
  WORK_STATUSES,
  WORK_STATUS_LABELS,
  isWorkKind,
  isWorkStatus,
} from '@shared/api.interface';
import { Tabs, TabsList, TabsTrigger } from '@client/src/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@client/src/components/ui/toggle-group';
import { Switch } from '@client/src/components/ui/switch';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';

const ALL = 'all';

const TAB_CLASS =
  'flex-none gap-1.5 px-3 text-[12px] data-[state=active]:border-prism-cyan/40 data-[state=active]:bg-prism-cyan/15 data-[state=active]:text-prism-cyan';
const TOGGLE_CLASS =
  'h-7 min-w-0 px-2.5 text-[12px] data-[state=on]:bg-prism-cyan/15 data-[state=on]:text-prism-cyan';

export interface LibraryFiltersProps {
  kind: WorkKind | null;
  onKindChange: (kind: WorkKind | null) => void;
  status: WorkStatus | null;
  onStatusChange: (status: WorkStatus | null) => void;
  favorite: boolean;
  onFavoriteChange: (favorite: boolean) => void;
  keyword: string;
  onKeywordChange: (keyword: string) => void;
  projectId: string;
  onProjectChange: (projectId: string) => void;
  projects: ProjectDto[];
  counts: Record<WorkKind | 'all', number> | null;
}

const LibraryFilters = ({
  kind,
  onKindChange,
  status,
  onStatusChange,
  favorite,
  onFavoriteChange,
  keyword,
  onKeywordChange,
  projectId,
  onProjectChange,
  projects,
  counts,
}: LibraryFiltersProps) => {
  return (
    <section className="prism-glass space-y-3 rounded-xl p-4">
      <Tabs
        value={kind ?? ALL}
        onValueChange={(value) => onKindChange(isWorkKind(value) ? value : null)}
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-lg border border-border/60 bg-card/40 p-1">
          <TabsTrigger value={ALL} className={TAB_CLASS}>
            全部
            {counts ? (
              <span className="font-mono text-[11px] text-muted-foreground">{counts.all}</span>
            ) : null}
          </TabsTrigger>
          {WORK_KINDS.map((item) => (
            <TabsTrigger key={item} value={item} className={TAB_CLASS}>
              {WORK_KIND_LABELS[item]}
              {counts ? (
                <span className="font-mono text-[11px] text-muted-foreground">{counts[item]}</span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[12px] text-muted-foreground">状态</span>
          <ToggleGroup
            type="single"
            value={status ?? ALL}
            onValueChange={(value) => onStatusChange(isWorkStatus(value) ? value : null)}
            className="rounded-lg border border-border/60 bg-card/40 p-0.5"
          >
            <ToggleGroupItem value={ALL} className={TOGGLE_CLASS}>
              全部
            </ToggleGroupItem>
            {WORK_STATUSES.map((item) => (
              <ToggleGroupItem key={item} value={item} className={TOGGLE_CLASS}>
                {WORK_STATUS_LABELS[item]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-[12px] text-muted-foreground">
          <Switch checked={favorite} onCheckedChange={onFavoriteChange} aria-label="只看收藏" />
          只看收藏
        </label>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.6}
            />
            <Input
              value={keyword}
              onChange={(event) => onKeywordChange(event.target.value)}
              placeholder="搜索标题或提示词"
              aria-label="按标题或提示词搜索作品"
              className="h-9 w-[220px] pl-8 text-[13px]"
            />
          </div>
          <Select value={projectId} onValueChange={onProjectChange}>
            <SelectTrigger className="h-9 w-[170px] text-[13px]" aria-label="按项目筛选资产">
              <SelectValue placeholder="全部项目" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>全部项目</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  );
};

export default LibraryFilters;
