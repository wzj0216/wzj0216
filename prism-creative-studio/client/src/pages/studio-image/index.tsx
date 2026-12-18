import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Layers, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  IMAGE_STYLES,
  isRatio,
  type ImageStyle,
  type Ratio,
  type WorkDto,
} from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import PageHeader from '@client/src/components/prism/PageHeader';
import WorkPreviewDialog from '@client/src/components/prism/WorkPreviewDialog';
import {
  useGenerateImage,
  useProjects,
  useUpdateWork,
  useWorks,
} from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import { templateById } from '@client/src/data/templates';
import ImageParamsPanel, { NO_PROJECT, type ImageMode } from './ImageParamsPanel';
import ImageResultStage from './ImageResultStage';
import ImageHistoryGrid from './ImageHistoryGrid';

const ImageStudioPage = () => {
  const [searchParams] = useSearchParams();
  const template = templateById(searchParams.get('template'));

  const [mode, setMode] = useState<ImageMode>('text');
  const [prompt, setPrompt] = useState('');
  const [promptError, setPromptError] = useState<string | null>(null);
  const [referenceIds, setReferenceIds] = useState<string[]>([]);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [ratio, setRatio] = useState<Ratio>('1:1');
  const [style, setStyle] = useState<ImageStyle | ''>('');
  const [projectId, setProjectId] = useState<string>(NO_PROJECT);
  const [title, setTitle] = useState('');
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(null);
  const [templateNotice, setTemplateNotice] = useState<string | null>(null);
  const [result, setResult] = useState<WorkDto | null>(null);
  const [previewWork, setPreviewWork] = useState<WorkDto | null>(null);

  const { data: projects } = useProjects();
  const generate = useGenerateImage();
  const updateWork = useUpdateWork();
  const history = useWorks({ kind: 'image', limit: 12 });

  useEffect(() => {
    if (!template || template.category !== 'image') return;
    setMode('text');
    setPrompt(template.prompt);
    setPromptError(null);
    if (isRatio(template.params.ratio)) setRatio(template.params.ratio);
    const presetStyle = IMAGE_STYLES.find((item) => item === template.params.style);
    if (presetStyle) setStyle(presetStyle);
    setAppliedTemplateId(template.id);
    setTemplateNotice(template.title);
  }, [template]);

  const handlePromptChange = (value: string) => {
    setPrompt(value);
    if (promptError) setPromptError(null);
  };

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    let invalid = false;

    if (!trimmed) {
      setPromptError('请先填写画面描述，再开始生成');
      invalid = true;
    } else {
      setPromptError(null);
    }

    if (mode === 'image' && referenceIds.length === 0) {
      setReferenceError('图生图需要先选择至少 1 张参考图');
      invalid = true;
    } else {
      setReferenceError(null);
    }

    if (invalid) return;

    try {
      const work = await generate.mutateAsync({
        prompt: trimmed,
        ratio,
        style: style || undefined,
        mode,
        referenceUploadIds: mode === 'image' ? referenceIds : undefined,
        title: title.trim() || trimmed.slice(0, 18),
        projectId: projectId === NO_PROJECT ? null : projectId,
        templateId: appliedTemplateId ?? undefined,
      });
      setResult(work);
      if (work.status === 'failed') {
        toast.error(work.payload.error || '生成失败，请调整提示词后重试');
      } else {
        toast.success('图片已生成');
      }
    } catch (error) {
      toast.error(getErrorMessage(error, '生成失败，请稍后重试'));
    }
  };

  const handleFavorite = async () => {
    if (!result) return;
    try {
      const updated = await updateWork.mutateAsync({
        id: result.id,
        body: { favorite: !result.favorite },
      });
      setResult(updated);
      toast.success(updated.favorite ? '已加入收藏' : '已取消收藏');
    } catch (error) {
      toast.error(getErrorMessage(error, '操作失败'));
    }
  };

  const generateError = generate.isError
    ? getErrorMessage(generate.error, '生成失败，请稍后重试')
    : null;

  return (
    <div>
      <PageHeader
        title="图片创作"
        description="文生图与图生图，参数、结果与历史版本都在同一个工作台里完成。"
        actions={
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link to="/materials">
              <Layers className="h-3.5 w-3.5" />
              素材库
            </Link>
          </Button>
        }
      />

      {templateNotice ? (
        <div className="prism-glass-soft mb-4 flex items-start justify-between gap-3 rounded-xl px-4 py-3">
          <div className="flex items-start gap-2">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-prism-cyan" />
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              已载入模板：<span className="text-foreground">{templateNotice}</span>
              <span className="ml-1">提示词、比例与风格已填好，确认后点「生成图片」。</span>
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭模板提示"
            onClick={() => setTemplateNotice(null)}
            className="rounded-md p-1 text-muted-foreground transition hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start">
        <ImageParamsPanel
          mode={mode}
          onModeChange={setMode}
          prompt={prompt}
          onPromptChange={handlePromptChange}
          promptError={promptError}
          referenceIds={referenceIds}
          onReferenceIdsChange={setReferenceIds}
          referenceError={referenceError}
          ratio={ratio}
          onRatioChange={setRatio}
          style={style}
          onStyleChange={setStyle}
          projectId={projectId}
          onProjectIdChange={setProjectId}
          projects={projects ?? []}
          title={title}
          onTitleChange={setTitle}
          isGenerating={generate.isPending}
          onGenerate={() => void handleGenerate()}
        />
        <ImageResultStage
          work={result}
          ratio={ratio}
          isGenerating={generate.isPending}
          error={generateError}
          favoritePending={updateWork.isPending}
          onFavorite={() => void handleFavorite()}
          onOpenDetail={() => setPreviewWork(result)}
          onRegenerate={() => void handleGenerate()}
        />
      </div>

      <ImageHistoryGrid
        works={history.data}
        isLoading={history.isLoading}
        isError={history.isError}
        onRetry={() => void history.refetch()}
        onOpen={(work) => setPreviewWork(work)}
      />

      <WorkPreviewDialog work={previewWork} onClose={() => setPreviewWork(null)} />
    </div>
  );
};

export default ImageStudioPage;
