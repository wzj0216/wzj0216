import { useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import type { ChapterDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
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
import { cn } from '@client/src/lib/utils';
import { formatRelative } from '@client/src/lib/format';
import { countWords } from './text';

interface ChapterListProps {
  chapters: ChapterDto[];
  selectedId: string | null;
  adding: boolean;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onConfirmDelete: (chapter: ChapterDto) => void;
}

const ChapterList = ({
  chapters,
  selectedId,
  adding,
  onSelect,
  onAdd,
  onConfirmDelete,
}: ChapterListProps) => {
  const [deleteTarget, setDeleteTarget] = useState<ChapterDto | null>(null);

  return (
    <aside className="prism-glass flex h-full flex-col overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-foreground">章节</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground tnum">
            共 {chapters.length} 章
          </p>
        </div>
      </div>

      <div className="max-h-[calc(100vh-16rem)] min-h-[120px] flex-1 space-y-1 overflow-y-auto p-2">
        {chapters.length === 0 ? (
          <p className="px-2 py-6 text-center text-[12px] leading-relaxed text-muted-foreground">
            还没有章节，点击上方「新增」写下第一章。
          </p>
        ) : null}

        {chapters.map((chapter: ChapterDto, index: number) => {
          const active = chapter.id === selectedId;
          return (
            <div
              key={chapter.id}
              className={cn(
                'group relative rounded-lg border border-transparent transition duration-150',
                active
                  ? 'border-prism-cyan/30 border-l-2 border-l-prism-cyan bg-prism-cyan/5'
                  : 'hover:bg-muted/40',
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(chapter.id)}
                className="w-full px-3 py-2.5 text-left"
                aria-current={active ? 'true' : undefined}
              >
                <div className="flex items-center gap-2 pr-6">
                  <span className="shrink-0 text-[11px] text-muted-foreground tnum">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate text-[13px] font-medium text-foreground">
                    {chapter.title.trim() || '未命名章节'}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 pl-6 text-[11px] text-muted-foreground">
                  <span className="tnum">{countWords(chapter.content)} 字</span>
                  <span className="opacity-50">·</span>
                  <span>{formatRelative(chapter.updatedAt)}</span>
                </div>
              </button>
              <button
                type="button"
                aria-label={`删除章节 ${chapter.title || '未命名章节'}`}
                onClick={() => setDeleteTarget(chapter)}
                className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition hover:bg-status-failed/10 hover:text-status-failed focus-visible:opacity-100 group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="border-t border-border/60 p-2">
        <Button
          size="sm"
          variant="outline"
          className="w-full gap-1.5 text-[12px]"
          onClick={onAdd}
          disabled={adding}
        >
          {adding ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
          )}
          新增章节
        </Button>
      </div>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除这一章？</AlertDialogTitle>
            <AlertDialogDescription>
              「{deleteTarget?.title || '未命名章节'}」的正文会一并删除，且无法恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) onConfirmDelete(deleteTarget);
                setDeleteTarget(null);
              }}
              className="bg-destructive text-destructive-foreground border-destructive-border"
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
};

export default ChapterList;
