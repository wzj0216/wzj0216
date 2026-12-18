import {
  AlertTriangle,
  Check,
  Download,
  ExternalLink,
  Loader2,
  Play,
  RefreshCw,
  Save,
  Video,
  Wand2,
} from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Progress } from '@client/src/components/ui/progress';
import { CAMERA_MOVE_LABELS, IMAGE_STYLE_LABELS } from '@shared/api.interface';
import type { CSSProperties } from 'react';
import StoryboardStrip from './StoryboardStrip';
import type { FrameState, VideoParams, VideoPhase } from './types';

interface VideoStageProps {
  params: VideoParams;
  frames: FrameState[];
  isGeneratingFrames: boolean;
  phase: VideoPhase;
  composeProgress: number;
  composeElapsed: number;
  composeError: string | null;
  videoUrl: string | null;
  canCompose: boolean;
  onCompose: () => void;
  onSave: () => void;
  onDownload: () => void;
  onOpenWork: () => void;
  onRetryFrame: (index: number) => void;
}

type StepState = 'done' | 'active' | 'todo';

interface StepDescriptor {
  label: string;
  detail: string;
  state: StepState;
}

const STEP_MARKER_STYLES: Record<StepState, string> = {
  done: 'border-status-done/50 bg-status-done/10 text-status-done',
  active: 'border-prism-cyan/60 bg-prism-cyan/10 text-prism-cyan',
  todo: 'border-border/70 bg-muted/20 text-muted-foreground',
};

const StepMarker = ({ index, step }: { index: number; step: StepDescriptor }) => {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] ${STEP_MARKER_STYLES[step.state]}`}
      >
        {step.state === 'done' ? (
          <Check className="h-3 w-3" strokeWidth={2} />
        ) : step.state === 'active' ? (
          <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.6} />
        ) : (
          index + 1
        )}
      </span>
      <span className="min-w-0">
        <span
          className={`block text-[12px] ${
            step.state === 'todo' ? 'text-muted-foreground' : 'text-foreground'
          }`}
        >
          {step.label}
        </span>
        <span className="block text-[11px] text-muted-foreground">{step.detail}</span>
      </span>
    </div>
  );
};

const VideoStage = ({
  params,
  frames,
  isGeneratingFrames,
  phase,
  composeProgress,
  composeElapsed,
  composeError,
  videoUrl,
  canCompose,
  onCompose,
  onSave,
  onDownload,
  onOpenWork,
  onRetryFrame,
}: VideoStageProps) => {
  const doneCount = frames.filter((frame) => frame.status === 'done' && frame.url).length;
  const allFramesReady = frames.length === params.frameCount && doneCount === params.frameCount;
  const busy = isGeneratingFrames || phase === 'composing' || phase === 'saving';
  const saved = phase === 'saved';

  const steps: StepDescriptor[] = [
    {
      label: '生成关键帧',
      detail: `${doneCount}/${params.frameCount} 帧`,
      state: allFramesReady ? 'done' : isGeneratingFrames ? 'active' : 'todo',
    },
    {
      label: '合成视频',
      detail: `${params.duration}s · ${CAMERA_MOVE_LABELS[params.cameraMove]}`,
      state: videoUrl ? 'done' : phase === 'composing' ? 'active' : 'todo',
    },
    {
      label: '保存成片',
      detail: saved ? '已入作品库' : '上传并入库',
      state: saved ? 'done' : phase === 'saving' ? 'active' : 'todo',
    },
  ];

  const ratioStyle: CSSProperties = { aspectRatio: params.ratio.replace(':', ' / ') };
  const showGuide = doneCount === 0 && !isGeneratingFrames && !videoUrl;

  return (
    <section className="prism-glass flex min-w-0 flex-col gap-4 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-medium text-foreground">创作舞台</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">关键帧 → 运镜合成 → 保存成片</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {steps.map((step, index) => (
            <StepMarker key={step.label} index={index} step={step} />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {[
          params.ratio,
          IMAGE_STYLE_LABELS[params.style],
          CAMERA_MOVE_LABELS[params.cameraMove],
          `${params.duration}s`,
          `${params.frameCount} 帧`,
        ].map((item) => (
          <span
            key={item}
            className="rounded-full border border-border/60 bg-muted/20 px-2 py-0.5 text-[11px] text-muted-foreground"
          >
            {item}
          </span>
        ))}
      </div>

      {phase === 'composing' ? (
        <div
          style={ratioStyle}
          className="relative mx-auto flex h-[260px] w-auto max-w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-lg border border-prism-cyan/30 bg-gradient-to-br from-prism-indigo/20 via-background to-prism-magenta/15 p-6 sm:h-[320px]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-prism-cyan/40 bg-prism-cyan/10">
            <Loader2 className="h-5 w-5 animate-spin text-prism-cyan" strokeWidth={1.6} />
          </div>
          <div className="text-center">
            <p className="text-[13px] text-foreground">正在合成视频</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {composeElapsed.toFixed(1)}s / {params.duration}s · 浏览器内实时渲染
            </p>
          </div>
          <Progress value={Math.round(composeProgress)} className="w-full max-w-[240px]" />
        </div>
      ) : videoUrl ? (
        <div
          style={ratioStyle}
          className="relative mx-auto h-[260px] w-auto max-w-full overflow-hidden rounded-lg border border-border/60 bg-black sm:h-[320px]"
        >
          <video
            src={videoUrl}
            controls
            playsInline
            poster={frames[0]?.url ?? undefined}
            className="absolute inset-0 h-full w-full object-contain"
          />
          {phase === 'saving' ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 backdrop-blur-sm">
              <Loader2 className="h-5 w-5 animate-spin text-prism-cyan" strokeWidth={1.6} />
              <p className="text-[12px] text-foreground">正在上传并保存作品</p>
            </div>
          ) : null}
        </div>
      ) : (
        <div
          style={ratioStyle}
          className="mx-auto flex h-[260px] w-auto max-w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border/60 bg-muted/10 p-6 text-center sm:h-[320px]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-prism-indigo/10 text-prism-indigo">
            <Video className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <p className="text-[13px] text-foreground">成片预览区</p>
          <p className="max-w-[260px] text-[12px] leading-relaxed text-muted-foreground">
            完成 {params.frameCount} 帧关键帧后合成，视频会在这里直接播放。
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {videoUrl ? (
          <>
            <Button size="sm" className="gap-1.5" onClick={onSave} disabled={busy || saved}>
              {phase === 'saving' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.6} />
              ) : saved ? (
                <Check className="h-3.5 w-3.5" strokeWidth={1.6} />
              ) : (
                <Save className="h-3.5 w-3.5" strokeWidth={1.6} />
              )}
              {saved ? '已保存为作品' : phase === 'saving' ? '保存中…' : '保存为作品'}
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={onDownload}>
              <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
              下载成片
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={onOpenWork}
              disabled={!saved}
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
              打开作品
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="gap-1.5"
              onClick={onCompose}
              disabled={!canCompose}
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.6} />
              重新合成
            </Button>
          </>
        ) : (
          <>
            <Button size="sm" className="gap-1.5" onClick={onCompose} disabled={!canCompose}>
              {phase === 'composing' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.6} />
              ) : (
                <Play className="h-3.5 w-3.5" strokeWidth={1.6} />
              )}
              {phase === 'composing' ? '合成中…' : `合成视频 · ${params.duration}s`}
            </Button>
            <span className="text-[11px] text-muted-foreground">
              {allFramesReady
                ? '关键帧已就绪，点击开始浏览器内渲染'
                : `还需完成 ${Math.max(params.frameCount - doneCount, 0)} 帧关键帧`}
            </span>
          </>
        )}
      </div>

      {composeError ? (
        <div className="flex items-start gap-2 rounded-lg border border-status-failed/40 bg-status-failed/5 p-3">
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-failed"
            strokeWidth={1.6}
          />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-status-failed">合成失败</p>
            <p className="mt-0.5 break-words text-[11px] leading-relaxed text-muted-foreground">
              {composeError}
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={onCompose} disabled={!canCompose}>
            重试
          </Button>
        </div>
      ) : null}

      {showGuide ? (
        <div className="flex items-start gap-3 rounded-lg border border-dashed border-border/70 bg-muted/15 p-4">
          <Wand2 className="mt-0.5 h-4 w-4 shrink-0 text-prism-cyan" strokeWidth={1.6} />
          <div className="min-w-0">
            <p className="text-[13px] text-foreground">还没有关键帧</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              在左侧填写场景描述并点击「生成关键帧」，AI 会按镜头顺序逐帧生成画面，再合成为可播放的 WebM。
            </p>
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[12px] text-muted-foreground">分镜条 · 关键帧</h3>
          <span className="text-[11px] text-muted-foreground">
            {doneCount}/{params.frameCount} 帧完成
          </span>
        </div>
        <StoryboardStrip
          frames={frames}
          frameCount={params.frameCount}
          disabled={busy}
          onRetry={onRetryFrame}
        />
      </div>
    </section>
  );
};

export default VideoStage;
