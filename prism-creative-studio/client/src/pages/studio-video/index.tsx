import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { RefreshCw, Sparkles, Video, X } from 'lucide-react';
import {
  CAMERA_MOVES,
  CAMERA_MOVE_LABELS,
  IMAGE_STYLES,
  isRatio,
  type CameraMove,
  type ImageStyle,
  type WorkDto,
} from '@shared/api.interface';
import PageHeader from '@client/src/components/prism/PageHeader';
import EmptyState from '@client/src/components/prism/EmptyState';
import WorkCard from '@client/src/components/prism/WorkCard';
import WorkPreviewDialog from '@client/src/components/prism/WorkPreviewDialog';
import UploadPicker from '@client/src/components/prism/UploadPicker';
import { WorkGridSkeleton } from '@client/src/components/prism/Skeletons';
import { Button } from '@client/src/components/ui/button';
import {
  useCreateWork,
  useGenerateFrame,
  useUploads,
  useWorks,
} from '@client/src/hooks/prism/usePrismData';
import { renderVideo } from '@client/src/lib/render-video';
import { downloadBlob, safeFileName } from '@client/src/lib/download';
import { uploadToStorage } from '@client/src/lib/storage';
import { getErrorMessage } from '@client/src/lib/errors';
import { truncate } from '@client/src/lib/format';
import { templateById, type StudioTemplate } from '@client/src/data/templates';
import VideoParamsPanel from './VideoParamsPanel';
import VideoStage from './VideoStage';
import {
  DEFAULT_VIDEO_PARAMS,
  createIdleFrames,
  toVideoDuration,
  toVideoFrameCount,
  type FrameState,
  type VideoParams,
  type VideoPhase,
} from './types';

interface ParamErrors {
  prompt?: string;
  reference?: string;
}

const RECENT_QUERY = { kind: 'video', limit: 12 } as const;

function buildFramePrompt(
  base: string,
  index: number,
  total: number,
  cameraMove: CameraMove,
): string {
  return `${base.trim()}\n\n【第 ${index + 1}/${total} 帧】运镜：${CAMERA_MOVE_LABELS[cameraMove]}。与其余关键帧保持同一主体、光线与色调，画面连续，作为连续镜头的第 ${index + 1} 个瞬间。`;
}

function toStyle(value?: string): ImageStyle | undefined {
  return value && (IMAGE_STYLES as readonly string[]).includes(value)
    ? (value as ImageStyle)
    : undefined;
}

function toCameraMove(value?: string): CameraMove | undefined {
  return value && (CAMERA_MOVES as readonly string[]).includes(value)
    ? (value as CameraMove)
    : undefined;
}

function mapTemplateToParams(template: StudioTemplate): Partial<VideoParams> {
  const preset = template.params;
  return {
    prompt: template.prompt,
    ratio: isRatio(preset.ratio) ? preset.ratio : DEFAULT_VIDEO_PARAMS.ratio,
    style: toStyle(preset.style) ?? DEFAULT_VIDEO_PARAMS.style,
    cameraMove: toCameraMove(preset.cameraMove) ?? DEFAULT_VIDEO_PARAMS.cameraMove,
    duration: toVideoDuration(preset.duration) ?? DEFAULT_VIDEO_PARAMS.duration,
    frameCount: toVideoFrameCount(preset.frames) ?? DEFAULT_VIDEO_PARAMS.frameCount,
  };
}

const VideoStudioPage = () => {
  const [searchParams] = useSearchParams();
  const templateId = searchParams.get('template');
  const videoTemplate = useMemo(() => {
    const found = templateById(templateId);
    return found && found.category === 'video' ? found : undefined;
  }, [templateId]);

  const [params, setParams] = useState<VideoParams>(DEFAULT_VIDEO_PARAMS);
  const [referenceIds, setReferenceIds] = useState<string[]>([]);
  const [frames, setFrames] = useState<FrameState[]>(() =>
    createIdleFrames(DEFAULT_VIDEO_PARAMS.frameCount),
  );
  const [phase, setPhase] = useState<VideoPhase>('idle');
  const [isGeneratingFrames, setIsGeneratingFrames] = useState(false);
  const [composeProgress, setComposeProgress] = useState(0);
  const [composeElapsed, setComposeElapsed] = useState(0);
  const [composeError, setComposeError] = useState<string | null>(null);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [savedWork, setSavedWork] = useState<WorkDto | null>(null);
  const [previewWork, setPreviewWork] = useState<WorkDto | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [errors, setErrors] = useState<ParamErrors>({});
  const [loadedTemplate, setLoadedTemplate] = useState<StudioTemplate | null>(null);
  const [templateDismissed, setTemplateDismissed] = useState(false);

  const videoUrlRef = useRef<string | null>(null);
  const appliedTemplateRef = useRef<string | null>(null);

  const generateFrame = useGenerateFrame();
  const createWork = useCreateWork();
  const { data: uploads } = useUploads();
  const {
    data: recentWorks,
    isLoading: recentLoading,
    isError: recentError,
    isFetching: recentFetching,
    refetch: refetchRecent,
  } = useWorks(RECENT_QUERY);

  const clearVideo = useCallback(() => {
    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = null;
    }
    setVideoBlob(null);
    setVideoUrl(null);
  }, []);

  const applyVideo = useCallback((blob: Blob) => {
    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
    }
    const url = URL.createObjectURL(blob);
    videoUrlRef.current = url;
    setVideoBlob(blob);
    setVideoUrl(url);
  }, []);

  useEffect(() => {
    return () => {
      if (videoUrlRef.current) {
        URL.revokeObjectURL(videoUrlRef.current);
        videoUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!videoTemplate) {
      setLoadedTemplate(null);
      appliedTemplateRef.current = null;
      return;
    }
    if (appliedTemplateRef.current === videoTemplate.id) return;
    appliedTemplateRef.current = videoTemplate.id;
    const mapped = mapTemplateToParams(videoTemplate);
    setParams((prev) => ({ ...prev, ...mapped }));
    setFrames(createIdleFrames(mapped.frameCount ?? DEFAULT_VIDEO_PARAMS.frameCount));
    clearVideo();
    setPhase('idle');
    setSavedWork(null);
    setComposeError(null);
    setErrors({});
    setLoadedTemplate(videoTemplate);
    setTemplateDismissed(false);
  }, [videoTemplate, clearVideo]);

  useEffect(() => {
    if (phase !== 'composing') return;
    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = (performance.now() - startedAt) / 1000;
      setComposeElapsed(elapsed);
      setComposeProgress(Math.min(97, (elapsed / params.duration) * 100));
    }, 120);
    return () => window.clearInterval(timer);
  }, [phase, params.duration]);

  const doneCount = frames.filter((frame) => frame.status === 'done' && frame.url).length;
  const allFramesReady = frames.length === params.frameCount && doneCount === params.frameCount;
  const isBusy = isGeneratingFrames || phase === 'composing' || phase === 'saving';
  const canCompose = allFramesReady && !isBusy;
  const referenceUrl = useMemo(
    () => uploads?.find((upload) => upload.id === referenceIds[0])?.url ?? null,
    [uploads, referenceIds],
  );

  const runFrame = async (
    index: number,
    target: VideoParams,
    refs: string[],
  ): Promise<boolean> => {
    setFrames((prev) =>
      prev.map((frame, i) =>
        i === index ? { url: null, status: 'pending' as const } : frame,
      ),
    );
    try {
      const result = await generateFrame.mutateAsync({
        prompt: buildFramePrompt(target.prompt, index, target.frameCount, target.cameraMove),
        ratio: target.ratio,
        style: target.style,
        referenceUploadIds: target.mode === 'image' ? refs : undefined,
      });
      setFrames((prev) =>
        prev.map((frame, i) =>
          i === index ? { url: result.imageUrl, status: 'done' as const } : frame,
        ),
      );
      return true;
    } catch (error) {
      const message = getErrorMessage(error, '关键帧生成失败');
      setFrames((prev) =>
        prev.map((frame, i) =>
          i === index ? { url: null, status: 'error' as const, error: message } : frame,
        ),
      );
      toast.error(`第 ${index + 1} 帧生成失败：${message}`);
      return false;
    }
  };

  const handleParamsChange = (patch: Partial<VideoParams>) => {
    setParams((prev) => ({ ...prev, ...patch }));
    const keys = Object.keys(patch) as Array<keyof VideoParams>;
    if (keys.length === 0) return;
    if (keys.every((key) => key === 'title')) return;
    if (keys.every((key) => key === 'duration')) {
      clearVideo();
      setSavedWork(null);
      setPhase('idle');
      setComposeError(null);
      return;
    }
    setFrames(createIdleFrames(patch.frameCount ?? params.frameCount));
    clearVideo();
    setSavedWork(null);
    setPhase('idle');
    setComposeError(null);
    setErrors({});
  };

  const handleGenerate = async () => {
    if (isBusy) return;
    const nextErrors: ParamErrors = {};
    if (!params.prompt.trim()) nextErrors.prompt = '请先填写场景描述';
    if (params.mode === 'image' && referenceIds.length === 0) {
      nextErrors.reference = '图生视频需要先选择一张首帧参考图';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const snapshot: VideoParams = { ...params };
    clearVideo();
    setSavedWork(null);
    setComposeError(null);
    setPhase('idle');
    setIsGeneratingFrames(true);
    setFrames(createIdleFrames(snapshot.frameCount));

    let okCount = 0;
    for (let index = 0; index < snapshot.frameCount; index += 1) {
      const success = await runFrame(index, snapshot, referenceIds);
      if (success) okCount += 1;
    }
    setIsGeneratingFrames(false);

    if (okCount === snapshot.frameCount) {
      toast.success('关键帧已全部就绪，可以合成视频');
    }
  };

  const handleRetryFrame = async (index: number) => {
    if (isBusy) return;
    clearVideo();
    setSavedWork(null);
    setComposeError(null);
    setPhase('idle');
    setIsGeneratingFrames(true);
    await runFrame(index, params, referenceIds);
    setIsGeneratingFrames(false);
  };

  const handleCompose = async () => {
    if (!allFramesReady || isBusy) return;
    const urls = frames.flatMap((frame) => (frame.url ? [frame.url] : []));
    if (urls.length !== params.frameCount) {
      toast.error('关键帧尚未全部就绪');
      return;
    }
    clearVideo();
    setSavedWork(null);
    setComposeError(null);
    setComposeProgress(0);
    setComposeElapsed(0);
    setPhase('composing');
    try {
      const blob = await renderVideo({
        frames: urls,
        duration: params.duration,
        motion: params.cameraMove,
      });
      applyVideo(blob);
      setPhase('idle');
      toast.success('视频合成完成，可预览与保存');
    } catch (error) {
      const message = getErrorMessage(error, '视频合成失败，请重试');
      setComposeError(message);
      setPhase('idle');
      toast.error(message);
    }
  };

  const handleSave = async () => {
    if (!videoBlob || phase === 'saving' || phase === 'saved') return;
    setPhase('saving');
    try {
      const fileName = `prism-video-${Date.now()}.webm`;
      const file = new File([videoBlob], fileName, { type: 'video/webm' });
      const stored = await uploadToStorage(file);
      const created = await createWork.mutateAsync({
        kind: 'video',
        title: params.title.trim() || truncate(params.prompt, 24) || '未命名视频',
        prompt: params.prompt.trim(),
        mediaUrl: stored.url,
        thumbUrl: frames[0]?.url ?? undefined,
        status: 'succeeded',
        payload: {
          frames: frames.flatMap((frame) => (frame.url ? [frame.url] : [])),
          duration: params.duration,
          cameraMove: params.cameraMove,
          ratio: params.ratio,
          style: params.style,
          mode: params.mode,
        },
      });
      setSavedWork(created);
      setPhase('saved');
      toast.success('成片已保存到作品库');
    } catch (error) {
      setPhase('idle');
      toast.error(getErrorMessage(error, '保存失败，请重试'));
    }
  };

  const handleDownload = () => {
    if (!videoBlob) {
      toast.error('还没有可下载的成片');
      return;
    }
    const base = safeFileName(params.title.trim() || truncate(params.prompt, 20), 'clip');
    downloadBlob(videoBlob, `prism-video-${base}-${params.duration}s.webm`);
    toast.success('视频已开始下载');
  };

  const handleOpenWork = () => {
    if (!savedWork) {
      toast.error('请先保存成片');
      return;
    }
    setPreviewWork(savedWork);
  };

  const handlePickReference = (ids: string[]) => {
    setReferenceIds(ids);
    setErrors((prev) => ({ ...prev, reference: undefined }));
  };

  const handleClearReference = () => {
    setReferenceIds([]);
    setErrors((prev) => ({ ...prev, reference: undefined }));
  };

  const scrollToParams = () => {
    document.getElementById('video-params')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const recent = recentWorks ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="视频创作"
        description="AI 关键帧 + 运镜合成，在浏览器内渲染成可播放、可下载的 WebM 成片。"
        actions={
          <span className="rounded-full border border-border/60 bg-muted/20 px-3 py-1 text-[11px] text-muted-foreground">
            无需视频模型 · Canvas 实时合成
          </span>
        }
      />

      {loadedTemplate && !templateDismissed ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-prism-cyan/30 bg-prism-cyan/5 px-4 py-3">
          <Sparkles className="h-4 w-4 shrink-0 text-prism-cyan" strokeWidth={1.6} />
          <p className="min-w-0 flex-1 text-[12px] leading-relaxed text-muted-foreground">
            已载入模板 <span className="text-foreground">{loadedTemplate.title}</span> ·{' '}
            {loadedTemplate.summary}。参数已预填，确认后手动生成关键帧。
          </p>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            aria-label="关闭模板提示"
            onClick={() => setTemplateDismissed(true)}
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
          </Button>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        <VideoParamsPanel
          params={params}
          onChange={handleParamsChange}
          referenceIds={referenceIds}
          referenceUrl={referenceUrl}
          promptError={errors.prompt}
          referenceError={errors.reference}
          disabled={isBusy}
          isGeneratingFrames={isGeneratingFrames}
          frameDoneCount={doneCount}
          onPickReference={() => setPickerOpen(true)}
          onClearReference={handleClearReference}
          onGenerate={() => void handleGenerate()}
        />

        <VideoStage
          params={params}
          frames={frames}
          isGeneratingFrames={isGeneratingFrames}
          phase={phase}
          composeProgress={composeProgress}
          composeElapsed={composeElapsed}
          composeError={composeError}
          videoUrl={videoUrl}
          canCompose={canCompose}
          onCompose={() => void handleCompose()}
          onSave={() => void handleSave()}
          onDownload={handleDownload}
          onOpenWork={handleOpenWork}
          onRetryFrame={(index) => void handleRetryFrame(index)}
        />
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[18px] font-semibold text-foreground">最近视频</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">
              已保存的成片，可改名、收藏、下载或删除。
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={() => void refetchRecent()}
            disabled={recentFetching}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${recentFetching ? 'animate-spin' : ''}`}
              strokeWidth={1.6}
            />
            刷新
          </Button>
        </div>

        {recentLoading ? (
          <WorkGridSkeleton count={6} />
        ) : recentError ? (
          <div className="prism-glass flex flex-col items-center gap-3 rounded-xl px-6 py-10 text-center">
            <p className="text-[13px] text-muted-foreground">视频作品加载失败</p>
            <Button size="sm" variant="outline" onClick={() => void refetchRecent()}>
              重试
            </Button>
          </div>
        ) : recent.length === 0 ? (
          <EmptyState
            icon={Video}
            title="还没有视频作品"
            description="在左侧填写场景描述，生成关键帧并合成，保存后就会出现在这里。"
            action={
              <Button size="sm" variant="outline" onClick={scrollToParams}>
                去填写参数
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recent.map((work) => (
              <WorkCard key={work.id} work={work} onOpen={(item) => setPreviewWork(item)} />
            ))}
          </div>
        )}
      </section>

      <UploadPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        selected={referenceIds}
        max={1}
        onConfirm={handlePickReference}
      />

      <WorkPreviewDialog work={previewWork} onClose={() => setPreviewWork(null)} />
    </div>
  );
};

export default VideoStudioPage;
