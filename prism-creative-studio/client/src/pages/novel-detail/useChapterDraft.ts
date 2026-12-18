import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChapterDto } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

const SAVE_DELAY = 800;

export type DraftSaveState = 'idle' | 'pending' | 'saved' | 'error';

export interface DraftPatch {
  title?: string;
  content?: string;
}

export interface ChapterDraft {
  title: string;
  content: string;
  status: DraftSaveState;
  setTitle: (value: string) => void;
  setContent: (value: string) => void;
  flush: () => void;
}

interface CachedDraft {
  title: string;
  content: string;
}

/**
 * 章节正文/标题的本地草稿：输入只改本地 state，800ms 防抖后回写后端。
 * 只有切换到另一章（id 变化）时才用后端数据重置本地值，避免保存后的
 * 重新拉取把正在输入的内容覆盖掉（光标跳动 / 丢字）。
 */
export function useChapterDraft(
  chapter: ChapterDto | null,
  save: (patch: DraftPatch) => Promise<void>,
): ChapterDraft {
  const [title, setTitleState] = useState<string>(chapter?.title ?? '');
  const [content, setContentState] = useState<string>(chapter?.content ?? '');
  const [status, setStatus] = useState<DraftSaveState>('idle');

  const chapterIdRef = useRef<string | null>(chapter?.id ?? null);
  const titleRef = useRef<string>(chapter?.title ?? '');
  const contentRef = useRef<string>(chapter?.content ?? '');
  const savedTitleRef = useRef<string>(chapter?.title ?? '');
  const savedContentRef = useRef<string>(chapter?.content ?? '');
  const cacheRef = useRef<Map<string, CachedDraft>>(new Map());
  const timerRef = useRef<number | null>(null);
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const clearTimer = useCallback((): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const flush = useCallback((): void => {
    clearTimer();
    const patch: DraftPatch = {};
    if (titleRef.current !== savedTitleRef.current) patch.title = titleRef.current;
    if (contentRef.current !== savedContentRef.current) patch.content = contentRef.current;
    if (patch.title === undefined && patch.content === undefined) return;
    savedTitleRef.current = patch.title ?? savedTitleRef.current;
    savedContentRef.current = patch.content ?? savedContentRef.current;
    if (!chapterIdRef.current) return;
    setStatus('pending');
    void saveRef
      .current(patch)
      .then(() => {
        setStatus('saved');
      })
      .catch((error: unknown) => {
        setStatus('error');
        logger.error('章节自动保存失败', error);
      });
  }, [clearTimer]);

  const schedule = useCallback((): void => {
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      flush();
    }, SAVE_DELAY);
  }, [clearTimer, flush]);

  const setTitle = useCallback(
    (value: string): void => {
      titleRef.current = value;
      setTitleState(value);
      setStatus('pending');
      const id = chapterIdRef.current;
      if (id) cacheRef.current.set(id, { title: value, content: contentRef.current });
      schedule();
    },
    [schedule],
  );

  const setContent = useCallback(
    (value: string): void => {
      contentRef.current = value;
      setContentState(value);
      setStatus('pending');
      const id = chapterIdRef.current;
      if (id) cacheRef.current.set(id, { title: titleRef.current, content: value });
      schedule();
    },
    [schedule],
  );

  useEffect(() => {
    if (!chapter) return;
    if (chapterIdRef.current === chapter.id) return;
    clearTimer();
    chapterIdRef.current = chapter.id;
    const cached = cacheRef.current.get(chapter.id);
    const nextTitle = cached?.title ?? chapter.title;
    const nextContent = cached?.content ?? chapter.content;
    titleRef.current = nextTitle;
    contentRef.current = nextContent;
    savedTitleRef.current = nextTitle;
    savedContentRef.current = nextContent;
    setTitleState(nextTitle);
    setContentState(nextContent);
    setStatus('idle');
  }, [chapter, clearTimer]);

  useEffect(() => {
    return () => {
      flush();
    };
  }, [flush]);

  return { title, content, status, setTitle, setContent, flush };
}
