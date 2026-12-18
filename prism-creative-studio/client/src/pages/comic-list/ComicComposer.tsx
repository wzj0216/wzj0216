import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Clapperboard, Loader2, Sparkles, Wand2 } from 'lucide-react';
import type { ProjectDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { useGenerateComic } from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import { TEMPLATES } from '@client/src/data/templates';

const NO_PROJECT = 'none';
const STORY_LIMIT = 3000;
const STAGES = [
  '正在理解故事设定…',
  '正在拆解角色与场景…',
  '正在排布分镜节奏…',
  '正在写入作品…',
];

const COMIC_TEMPLATES = TEMPLATES.filter((template) => template.category === 'comic');

interface ComicComposerProps {
  projects: ProjectDto[];
  initialTemplateId?: string | null;
}

const ComicComposer = ({ projects, initialTemplateId }: ComicComposerProps) => {
  const navigate = useNavigate();
  const generateComic = useGenerateComic();
  const [story, setStory] = useState('');
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState<string>(NO_PROJECT);
  const [error, setError] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState(0);

  const pending = generateComic.isPending;

  useEffect(() => {
    if (!pending) {
      setStageIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setStageIndex((current: number) => (current + 1) % STAGES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [pending]);

  const charCount = story.length;
  const canSubmit = story.trim().length > 0 && !pending;

  const handleApplyTemplate = (prompt: string, templateTitle: string) => {
    setStory(prompt);
    setError(null);
    if (!title.trim()) setTitle(templateTitle);
  };

  const appliedTemplateRef = useRef<string | null>(null);

  useEffect(() => {
    if (!initialTemplateId || appliedTemplateRef.current === initialTemplateId) return;
    const template = COMIC_TEMPLATES.find((item) => item.id === initialTemplateId);
    if (!template) return;
    appliedTemplateRef.current = initialTemplateId;
    handleApplyTemplate(template.prompt, template.title);
    toast.success(`已套用模板「${template.title}」`);
  }, [initialTemplateId]);

  const handleSubmit = async () => {
    const trimmed = story.trim();
    if (!trimmed) {
      setError('请先写下故事设定，再解析剧本');
      return;
    }
    setError(null);
    try {
      const work = await generateComic.mutateAsync({
        story: trimmed,
        title: title.trim() || undefined,
        projectId: projectId === NO_PROJECT ? null : projectId,
      });
      toast.success('剧本已解析，分镜表已生成');
      navigate(`/studio/comic/${work.id}`);
    } catch (submitError) {
      const message = getErrorMessage(submitError, '剧本解析失败，请稍后重试');
      setError(message);
      toast.error(message);
    }
  };

  return (
    <section className="prism-glass space-y-4 rounded-xl p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-prism-cyan/10 text-prism-cyan">
          <Clapperboard className="h-4 w-4" strokeWidth={1.6} />
        </span>
        <div className="min-w-0">
          <h2 className="text-[14px] font-medium text-foreground">新建漫剧</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            写一段故事设定，自动拆解出角色、场景与分镜表
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-[12px] text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-prism-indigo" strokeWidth={1.6} />
          灵感模板
        </span>
        {COMIC_TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => handleApplyTemplate(template.prompt, template.title)}
            className="rounded-full border border-border/70 bg-muted/20 px-3 py-1 text-[12px] text-foreground/80 transition duration-200 hover:border-prism-cyan/40 hover:text-foreground"
          >
            {template.title}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="comic-story" className="text-[12px] text-muted-foreground">
            故事设定 <span className="text-status-failed">*</span>
          </label>
          <span className="tnum text-[11px] text-muted-foreground">
            {charCount} / {STORY_LIMIT}
          </span>
        </div>
        <Textarea
          id="comic-story"
          value={story}
          maxLength={STORY_LIMIT}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
            setStory(event.target.value);
            if (error) setError(null);
          }}
          placeholder="例如：深夜的便利店里，一个能看见他人情绪的店员，遇到了一位浑身缠绕黑色雾气的顾客……也可以直接点上面的模板。"
          className="min-h-[132px] resize-y text-[13px] leading-relaxed"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="comic-title" className="text-[12px] text-muted-foreground">
            作品标题（可选）
          </label>
          <Input
            id="comic-title"
            value={title}
            maxLength={80}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value)}
            placeholder="留空则由剧本自动命名"
            className="h-9"
          />
        </div>
        <div className="space-y-1.5">
          <span className="text-[12px] text-muted-foreground">归属项目</span>
          <Select value={projectId} onValueChange={(value: string) => setProjectId(value)}>
            <SelectTrigger id="comic-project" className="h-9 w-full">
              <SelectValue placeholder="不归入项目" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_PROJECT}>不归入项目</SelectItem>
              {projects.map((project: ProjectDto) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {pending ? (
          <p className="animate-pulse text-[12px] text-prism-cyan">
            {STAGES[stageIndex]}
          </p>
        ) : (
          <p className="text-[11px] text-muted-foreground">
            解析会调用真实模型，通常需要 10-30 秒
          </p>
        )}
        <Button onClick={handleSubmit} disabled={!canSubmit} className="gap-2">
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="h-4 w-4" strokeWidth={1.6} />
          )}
          {pending ? '解析中…' : '解析剧本并生成分镜'}
        </Button>
      </div>

      {error ? <p className="text-[12px] text-status-failed">{error}</p> : null}
    </section>
  );
};

export default ComicComposer;
