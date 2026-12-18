import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowDownToLine,
  Check,
  Copy,
  CornerDownLeft,
  ListTree,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Sparkles,
  Wand2,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  TEXT_ASSIST_MODE_LABELS,
  type TextAssistMode,
} from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { useTextAssist } from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import { lastParagraph } from './text';

interface AiAssistPanelProps {
  workTitle: string;
  synopsis: string;
  outline: string;
  content: string;
  selectionText: string;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onInsert: (text: string) => void;
  onAppend: (text: string) => void;
  onReplace: (text: string) => void;
}

interface PromptContext {
  workTitle: string;
  synopsis: string;
  outline: string;
  content: string;
  selectionText: string;
}

const ACTIONS: { mode: TextAssistMode; icon: LucideIcon }[] = [
  { mode: 'continue', icon: Sparkles },
  { mode: 'rewrite', icon: RefreshCw },
  { mode: 'outline', icon: ListTree },
  { mode: 'polish', icon: Wand2 },
];

function buildPrompt(mode: TextAssistMode, ctx: PromptContext): string {
  const tail = ctx.content.slice(-1200);
  const target = ctx.selectionText.trim() || lastParagraph(ctx.content) || tail;
  const head: string[] = [`【小说】${ctx.workTitle.trim() || '未命名小说'}`];
  if (ctx.synopsis.trim()) head.push(`【简介】${ctx.synopsis.trim()}`);
  if (ctx.outline.trim()) head.push(`【设定/大纲】${ctx.outline.trim().slice(0, 800)}`);

  switch (mode) {
    case 'continue':
      return [
        '你是中文小说写作助手。请接着下面的正文继续往下写，保持相同的人称、语感与叙事节奏，只输出新增的正文，不要解释，也不要重复已有内容。',
        '',
        ...head,
        '',
        '【已有正文（结尾节选）】',
        tail.trim() || '（暂无正文，请依据简介写出开篇段落）',
      ].join('\n');
    case 'rewrite':
      return [
        '请改写下面的段落：保留原意与人物设定，增强画面感与节奏，只输出改写后的段落，不要任何说明。',
        '',
        ...head,
        '',
        '【原文】',
        target,
      ].join('\n');
    case 'outline':
      return [
        '请为下面这部小说生成分章大纲，每章一行，格式「第 N 章 标题：一句话梗概」，共 8-12 章，只输出大纲。',
        '',
        ...head,
        '',
        '【已有正文（节选）】',
        tail.trim() || '（暂无正文）',
      ].join('\n');
    case 'polish':
      return [
        '请润色下面的段落：修正语病与重复表达、让句子更顺，保留原有风格与信息，只输出润色后的段落。',
        '',
        ...head,
        '',
        '【原文】',
        target,
      ].join('\n');
    default:
      return '';
  }
}

const AiAssistPanel = ({
  workTitle,
  synopsis,
  outline,
  content,
  selectionText,
  collapsed,
  onToggleCollapsed,
  onInsert,
  onAppend,
  onReplace,
}: AiAssistPanelProps) => {
  const assist = useTextAssist();
  const [activeMode, setActiveMode] = useState<TextAssistMode>('continue');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const hasSelection = selectionText.trim().length > 0;
  const context = useMemo<PromptContext>(
    () => ({ workTitle, synopsis, outline, content, selectionText }),
    [workTitle, synopsis, outline, content, selectionText],
  );

  const run = async (mode: TextAssistMode): Promise<void> => {
    setActiveMode(mode);
    setError('');
    setResult('');
    setCopied(false);
    try {
      const response = await assist.mutateAsync({ prompt: buildPrompt(mode, context) });
      const text = (response?.content ?? '').trim();
      if (!text) {
        setError('模型没有返回内容，请调整设定后重试');
        return;
      }
      setResult(text);
    } catch (assistError) {
      setError(getErrorMessage(assistError, 'AI 生成失败，请稍后重试'));
    }
  };

  const busy = assist.isPending;

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      toast.success('已复制到剪贴板');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error('复制失败，请手动选择文本');
    }
  };

  if (collapsed) {
    return (
      <aside className="prism-glass flex w-full flex-col items-center gap-3 rounded-xl px-2 py-4">
        <Button
          size="icon"
          variant="ghost"
          aria-label="展开 AI 辅助面板"
          onClick={onToggleCollapsed}
        >
          <PanelRightOpen className="h-4 w-4" strokeWidth={1.6} />
        </Button>
        <span className="text-[11px] text-muted-foreground [writing-mode:vertical-rl]">
          AI 辅助
        </span>
      </aside>
    );
  }

  return (
    <aside className="prism-glass flex h-full flex-col overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-prism-cyan" strokeWidth={1.6} />
          <p className="text-[13px] font-medium text-foreground">AI 辅助</p>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7"
          aria-label="收起 AI 辅助面板"
          onClick={onToggleCollapsed}
        >
          <PanelRightClose className="h-4 w-4" strokeWidth={1.6} />
        </Button>
      </div>

      <div className="max-h-[calc(100vh-14rem)] flex-1 space-y-3 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-2">
          {ACTIONS.map((action) => {
            const Icon = action.icon;
            const active = activeMode === action.mode;
            return (
              <Button
                key={action.mode}
                size="sm"
                variant={active ? 'secondary' : 'outline'}
                className="h-9 justify-start gap-1.5 px-2.5 text-[12px]"
                disabled={busy}
                onClick={() => void run(action.mode)}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                {TEXT_ASSIST_MODE_LABELS[action.mode]}
              </Button>
            );
          })}
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          {hasSelection
            ? `已选中 ${selectionText.trim().length} 字，改写与润色会作用于选中段落。`
            : '未选中文字时，改写与润色作用于最后一段；续写会接在当前正文之后。'}
        </p>

        {busy ? (
          <div className="space-y-2 rounded-lg border border-border/60 p-3">
            <div className="prism-shimmer h-3 w-2/3 rounded" />
            <div className="prism-shimmer h-3 w-full rounded" />
            <div className="prism-shimmer h-3 w-5/6 rounded" />
            <div className="prism-shimmer h-3 w-3/4 rounded" />
            <p className="pt-1 text-[11px] text-muted-foreground">
              正在生成，通常需要几秒…
            </p>
          </div>
        ) : null}

        {!busy && error ? (
          <div className="rounded-lg border border-status-failed/40 bg-status-failed/5 p-3">
            <p className="text-[12px] leading-relaxed text-status-failed">{error}</p>
            <Button
              size="sm"
              variant="outline"
              className="mt-2 h-7 gap-1 px-2 text-[12px]"
              onClick={() => void run(activeMode)}
            >
              <RefreshCw className="h-3 w-3" strokeWidth={1.6} />
              重试
            </Button>
          </div>
        ) : null}

        {!busy && !error && result ? (
          <div className="space-y-2">
            <div className="max-h-[38vh] overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-border/60 bg-muted/20 p-3 text-[13px] leading-[1.8] text-foreground/90">
              {result}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeMode === 'outline' ? (
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  大纲可直接复制，或追加到正文末尾再逐章拆开。
                </p>
              ) : (
                <>
                  <Button
                    size="sm"
                    className="h-7 gap-1 px-2 text-[12px]"
                    onClick={() => onInsert(result)}
                  >
                    <CornerDownLeft className="h-3 w-3" strokeWidth={1.6} />
                    插入到光标处
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1 px-2 text-[12px]"
                    onClick={() => onAppend(result)}
                  >
                    <ArrowDownToLine className="h-3 w-3" strokeWidth={1.6} />
                    追加到末尾
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1 px-2 text-[12px]"
                    onClick={() => onReplace(result)}
                  >
                    <RefreshCw className="h-3 w-3" strokeWidth={1.6} />
                    替换选中段落
                  </Button>
                </>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="h-7 gap-1 px-2 text-[12px]"
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <Check className="h-3 w-3" strokeWidth={1.6} />
                ) : (
                  <Copy className="h-3 w-3" strokeWidth={1.6} />
                )}
                {copied ? '已复制' : '复制'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 gap-1 px-2 text-[12px] text-muted-foreground"
                onClick={() => {
                  setResult('');
                  setError('');
                }}
              >
                <X className="h-3 w-3" strokeWidth={1.6} />
                丢弃
              </Button>
            </div>
          </div>
        ) : null}

        {!busy && !error && !result ? (
          <div className="rounded-lg border border-dashed border-border/70 px-3 py-6 text-center">
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              选一个动作开始，生成结果会显示在这里，可插入正文、替换段落或复制带走。
            </p>
          </div>
        ) : null}
      </div>
    </aside>
  );
};

export default AiAssistPanel;
