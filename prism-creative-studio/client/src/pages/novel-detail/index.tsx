import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, BookOpen, Download, Plus, Trash2 } from 'lucide-react';
import type { ChapterDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Skeleton } from '@client/src/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@client/src/components/ui/alert-dialog';
import EmptyState from '@client/src/components/prism/EmptyState';
import {
  useChapters,
  useCreateChapter,
  useDeleteChapter,
  useDeleteWork,
  useUpdateChapter,
  useUpdateWork,
  useWork,
} from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import { downloadText, safeFileName } from '@client/src/lib/download';
import { cn } from '@client/src/lib/utils';
import ChapterList from './ChapterList';
import NovelEditor from './NovelEditor';
import AiAssistPanel from './AiAssistPanel';
import { countWords } from './text';
import { useChapterDraft, type DraftPatch } from './useChapterDraft';

const NovelDetailSkeleton = () => (
  <div className="grid gap-4 xl:grid-cols-[240px_minmax(0,1fr)_340px]">
    <div className="prism-glass space-y-2 rounded-xl p-3">
      <Skeleton className="h-4 w-16" />
      {Array.from({ length: 5 }).map((_, index) => (
        <Skeleton key={index} className="h-14 w-full rounded-lg" />
      ))}
    </div>
    <div className="prism-glass space-y-3 rounded-xl p-5">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-[46vh] w-full rounded-lg" />
    </div>
    <div className="prism-glass space-y-3 rounded-xl p-4">
      <Skeleton className="h-4 w-20" />
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-full rounded-md" />
        ))}
      </div>
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  </div>
);

const NovelDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const workId = id ?? '';

  const { data: work, isLoading: workLoading, isError: workError } = useWork(id ?? null);
  const { data: chapters, isLoading: chaptersLoading } = useChapters(id ?? null);
  const updateWork = useUpdateWork();
  const deleteWork = useDeleteWork();
  const createChapter = useCreateChapter();
  const updateChapter = useUpdateChapter();
  const deleteChapter = useDeleteChapter();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingChapter, setPendingChapter] = useState<ChapterDto | null>(null);
  const [assistCollapsed, setAssistCollapsed] = useState(false);
  const [addingChapter, setAddingChapter] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number }>({
    start: 0,
    end: 0,
  });
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const sortedChapters = useMemo<ChapterDto[]>(() => {
    const list: ChapterDto[] = chapters ?? [];
    return [...list].sort((a: ChapterDto, b: ChapterDto) => a.position - b.position);
  }, [chapters]);

  useEffect(() => {
    if (selectedId) {
      const inList = sortedChapters.some((item: ChapterDto) => item.id === selectedId);
      if (inList || pendingChapter?.id === selectedId) return;
    }
    if (sortedChapters.length === 0) return;
    setSelectedId(sortedChapters[0].id);
  }, [sortedChapters, selectedId, pendingChapter]);

  const activeChapter = useMemo<ChapterDto | null>(() => {
    if (!selectedId) return null;
    const found = sortedChapters.find((item: ChapterDto) => item.id === selectedId);
    if (found) return found;
    return pendingChapter?.id === selectedId ? pendingChapter : null;
  }, [sortedChapters, selectedId, pendingChapter]);

  const saveChapter = useCallback(
    async (patch: DraftPatch): Promise<void> => {
      if (!selectedId) return;
      await updateChapter.mutateAsync({ id: selectedId, ...patch });
    },
    [selectedId, updateChapter],
  );

  const draft = useChapterDraft(activeChapter, saveChapter);

  const totalWords = useMemo<number>(() => {
    return sortedChapters.reduce((sum: number, item: ChapterDto) => {
      const text = item.id === activeChapter?.id ? draft.content : item.content;
      return sum + countWords(text);
    }, 0);
  }, [sortedChapters, activeChapter, draft.content]);

  const appliedTitleRef = useRef<string>('');
  useEffect(() => {
    if (!work) return;
    if (appliedTitleRef.current === work.title) return;
    appliedTitleRef.current = work.title;
    setTitleDraft(work.title);
  }, [work]);

  const syncSelection = useCallback((): void => {
    const node = textareaRef.current;
    if (!node) return;
    setSelectionRange({ start: node.selectionStart ?? 0, end: node.selectionEnd ?? 0 });
  }, []);

  const selectionText = useMemo<string>(() => {
    if (selectionRange.end <= selectionRange.start) return '';
    return draft.content.slice(selectionRange.start, selectionRange.end);
  }, [draft.content, selectionRange]);

  const commitWorkTitle = async (): Promise<void> => {
    if (!work) return;
    const next = titleDraft.trim();
    if (!next) {
      setTitleDraft(work.title);
      return;
    }
    if (next === work.title) return;
    try {
      await updateWork.mutateAsync({ id: work.id, body: { title: next } });
      toast.success('书名已更新');
    } catch (error) {
      setTitleDraft(work.title);
      toast.error(getErrorMessage(error, '改名失败'));
    }
  };

  const handleSelectChapter = (chapterId: string): void => {
    if (chapterId === selectedId) return;
    draft.flush();
    setSelectedId(chapterId);
    setSelectionRange({ start: 0, end: 0 });
  };

  const handleAddChapter = async (): Promise<void> => {
    if (!work) return;
    draft.flush();
    setAddingChapter(true);
    try {
      const created = await createChapter.mutateAsync({
        workId: work.id,
        title: `第${sortedChapters.length + 1}章`,
        content: '',
      });
      setPendingChapter(created);
      setSelectedId(created.id);
      setSelectionRange({ start: 0, end: 0 });
      toast.success('已新增章节');
    } catch (error) {
      toast.error(getErrorMessage(error, '新增章节失败'));
    } finally {
      setAddingChapter(false);
    }
  };

  const handleDeleteChapter = async (chapter: ChapterDto): Promise<void> => {
    const remaining = sortedChapters.filter((item: ChapterDto) => item.id !== chapter.id);
    try {
      await deleteChapter.mutateAsync(chapter.id);
      if (pendingChapter?.id === chapter.id) setPendingChapter(null);
      if (selectedId === chapter.id) setSelectedId(remaining.length ? remaining[0].id : null);
      toast.success('章节已删除');
    } catch (error) {
      toast.error(getErrorMessage(error, '章节删除失败'));
    }
  };

  const handleInsert = (text: string): void => {
    const node = textareaRef.current;
    const caret = node?.selectionStart ?? draft.content.length;
    const before = draft.content.slice(0, caret);
    const after = draft.content.slice(caret);
    const separator = before && !/\n$/u.test(before) ? '\n\n' : '';
    const next = `${before}${separator}${text}${after}`;
    const nextCaret = before.length + separator.length + text.length;
    draft.setContent(next);
    window.requestAnimationFrame(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(nextCaret, nextCaret);
    });
    toast.success('已插入正文');
  };

  const handleAppend = (text: string): void => {
    const base = draft.content.replace(/\s+$/u, '');
    const next = base ? `${base}\n\n${text}` : text;
    draft.setContent(next);
    window.requestAnimationFrame(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(next.length, next.length);
    });
    toast.success('已追加到正文末尾');
  };

  const handleReplace = (text: string): void => {
    const { start, end } = selectionRange;
    if (end > start) {
      const next = draft.content.slice(0, start) + text + draft.content.slice(end);
      draft.setContent(next);
      window.requestAnimationFrame(() => {
        const target = textareaRef.current;
        if (!target) return;
        target.focus();
        target.setSelectionRange(start + text.length, start + text.length);
      });
      toast.success('已替换选中段落');
      return;
    }
    const trimmed = draft.content.replace(/\s+$/u, '');
    const paragraphStart = trimmed.lastIndexOf('\n') + 1;
    const next = `${trimmed.slice(0, paragraphStart)}${text}`;
    draft.setContent(next);
    toast.success('已替换最后一段');
  };

  const handleExport = (): void => {
    if (!work) return;
    draft.flush();
    const blocks = sortedChapters.map((item: ChapterDto) => {
      const body = item.id === activeChapter?.id ? draft.content : item.content;
      const heading = item.title.trim() || '未命名章节';
      return `【${heading}】\n\n${body.trim()}`;
    });
    const text = `${work.title}\n\n${blocks.join('\n\n\n')}\n`;
    downloadText(text, `${safeFileName(work.title, 'novel')}.txt`);
    toast.success('TXT 已导出');
  };

  const handleDeleteWork = async (): Promise<void> => {
    if (!work) return;
    try {
      await deleteWork.mutateAsync(work.id);
      toast.success('作品已删除');
      navigate('/studio/novel');
    } catch (error) {
      toast.error(getErrorMessage(error, '删除失败'));
    }
  };

  if (workLoading || chaptersLoading) {
    return (
      <div>
        <div className="mb-5 flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-md" />
          <Skeleton className="h-7 w-48" />
        </div>
        <NovelDetailSkeleton />
      </div>
    );
  }

  if (workError || !work) {
    return (
      <EmptyState
        icon={BookOpen}
        title="找不到这部小说"
        description="作品可能已被删除，或链接不完整。回到小说列表重新选择一部。"
        action={
          <Button asChild size="sm">
            <Link to="/studio/novel">返回小说列表</Link>
          </Button>
        }
      />
    );
  }

  const outline = work.payload?.script ?? '';

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Button asChild variant="ghost" size="icon" aria-label="返回小说列表">
          <Link to="/studio/novel">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          </Link>
        </Button>
        <Input
          value={titleDraft}
          onChange={(event) => setTitleDraft(event.target.value)}
          onBlur={() => void commitWorkTitle()}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
          aria-label="书名"
          className="h-10 w-full max-w-[320px] border-transparent bg-transparent px-2 font-display text-[20px] font-semibold tracking-tight shadow-none focus-visible:border-border/70 md:text-[20px]"
        />
        <span className="text-[11px] text-muted-foreground tnum">
          {sortedChapters.length} 章 · {totalWords} 字
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={handleExport}
            disabled={sortedChapters.length === 0}
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
            导出 TXT
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-status-failed hover:text-status-failed"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                删除作品
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>删除整部小说？</AlertDialogTitle>
                <AlertDialogDescription>
                  「{work.title}」及其全部章节正文会被删除，操作无法撤销。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground border-destructive-border"
                  onClick={() => void handleDeleteWork()}
                >
                  删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {work.prompt || outline ? (
        <div className="mb-4 rounded-lg border border-border/60 bg-muted/15 px-4 py-3">
          {work.prompt ? (
            <p className="line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
              {work.prompt}
            </p>
          ) : null}
          {outline ? (
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground/80">
              大纲：{outline}
            </p>
          ) : null}
        </div>
      ) : null}

      <div
        className={cn(
          'grid gap-4 xl:items-start',
          assistCollapsed
            ? 'xl:grid-cols-[240px_minmax(0,1fr)_56px]'
            : 'xl:grid-cols-[240px_minmax(0,1fr)_340px]',
        )}
      >
        <ChapterList
          chapters={sortedChapters}
          selectedId={selectedId}
          adding={addingChapter}
          onSelect={handleSelectChapter}
          onAdd={() => void handleAddChapter()}
          onConfirmDelete={(chapter: ChapterDto) => void handleDeleteChapter(chapter)}
        />

        {activeChapter ? (
          <NovelEditor
            title={draft.title}
            content={draft.content}
            status={draft.status}
            textareaRef={textareaRef}
            onTitleChange={draft.setTitle}
            onContentChange={draft.setContent}
            onSelectionChange={syncSelection}
          />
        ) : (
          <div className="prism-glass flex min-h-[60vh] flex-col items-center justify-center rounded-xl px-6 py-14 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-prism-cyan/10 text-prism-cyan">
              <BookOpen className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <p className="text-[14px] font-medium text-foreground">这一部还没有章节</p>
            <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
              新增一章，正文、字数统计与 AI 续写面板都会出现在这里。
            </p>
            <Button
              size="sm"
              className="mt-5 gap-1.5"
              onClick={() => void handleAddChapter()}
              disabled={addingChapter}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
              新增章节
            </Button>
          </div>
        )}

        <AiAssistPanel
          workTitle={work.title}
          synopsis={work.prompt ?? ''}
          outline={outline}
          content={draft.content}
          selectionText={selectionText}
          collapsed={assistCollapsed}
          onToggleCollapsed={() => setAssistCollapsed((prev: boolean) => !prev)}
          onInsert={handleInsert}
          onAppend={handleAppend}
          onReplace={handleReplace}
        />
      </div>

      <p className="mt-3 text-[11px] text-muted-foreground tnum">
        作品编号 {workId.slice(0, 8)} · 最后更新于 {work.updatedAt.slice(0, 10)}
      </p>
    </div>
  );
};

export default NovelDetailPage;
