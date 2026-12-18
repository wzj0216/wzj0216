import type { Ref } from 'react';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { countWords } from './text';
import type { DraftSaveState } from './useChapterDraft';

interface NovelEditorProps {
  title: string;
  content: string;
  status: DraftSaveState;
  textareaRef: Ref<HTMLTextAreaElement>;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onSelectionChange: () => void;
}

const STATUS_TEXT: Record<DraftSaveState, string> = {
  idle: '自动保存已开启',
  pending: '保存中…',
  saved: '已保存',
  error: '保存失败，稍后会自动重试',
};

const NovelEditor = ({
  title,
  content,
  status,
  textareaRef,
  onTitleChange,
  onContentChange,
  onSelectionChange,
}: NovelEditorProps) => {
  return (
    <section className="prism-glass flex min-h-[70vh] flex-col rounded-xl p-5">
      <Input
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        placeholder="章节标题"
        aria-label="章节标题"
        className="h-10 rounded-none border-transparent bg-transparent px-0 font-display text-[18px] font-medium text-foreground shadow-none focus-visible:border-transparent focus-visible:ring-0 md:text-[18px]"
      />

      <div className="mt-3 flex items-center gap-2 border-b border-border/60 pb-3 text-[11px] text-muted-foreground">
        <span className="tnum">{countWords(content)} 字</span>
        <span className="opacity-50">·</span>
        <span
          className={
            status === 'error' ? 'text-status-failed' : status === 'saved' ? 'text-status-done' : ''
          }
        >
          {STATUS_TEXT[status]}
        </span>
        <span className="ml-auto hidden text-[11px] sm:block">
          选中一段文字后，可用右侧 AI 改写或润色
        </span>
      </div>

      <Textarea
        ref={textareaRef}
        value={content}
        onChange={(event) => onContentChange(event.target.value)}
        onSelect={onSelectionChange}
        onClick={onSelectionChange}
        onKeyUp={onSelectionChange}
        placeholder="从这里开始写……"
        aria-label="章节正文"
        spellCheck={false}
        className="mt-4 min-h-[60vh] flex-1 resize-none border-transparent bg-transparent px-0 text-[15px] leading-[1.8] tracking-[0.01em] text-foreground/95 shadow-none placeholder:text-muted-foreground/70 focus-visible:border-transparent focus-visible:ring-0 md:text-[15px]"
      />
    </section>
  );
};

export default NovelEditor;
