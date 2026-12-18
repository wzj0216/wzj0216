import { CheckCircle2, Download, Film, Loader2 } from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';

interface ComicStageProps {
  work: WorkDto;
  mediaUrl: string | null;
  generatedCount: number;
  totalShots: number;
  clipDuration: number;
  composing: boolean;
  progress: number;
  stage: string;
  disabled: boolean;
  onCompose: () => void;
  onDownload: () => void;
}

const ComicStage = ({
  work,
  mediaUrl,
  generatedCount,
  totalShots,
  clipDuration,
  composing,
  progress,
  stage,
  disabled,
  onCompose,
  onDownload,
}: ComicStageProps) => {
  const lackFrames = generatedCount < 1;

  return (
    <section className="prism-glass rounded-xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-prism-magenta/10 text-prism-magenta">
            <Film className="h-4 w-4" strokeWidth={1.6} />
          </span>
          <div>
            <h2 className="text-[14px] font-medium text-foreground">成片</h2>
            <p className="text-[12px] text-muted-foreground">
              已生成 {generatedCount}/{totalShots} 镜 · 预计片段{' '}
              {generatedCount > 0 ? `${clipDuration}s` : '待生成'}
            </p>
          </div>
        </div>
        {mediaUrl ? (
          <span className="inline-flex items-center gap-1 text-[11px] text-status-done">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            已保存到作品
          </span>
        ) : null}
      </div>

      {mediaUrl ? (
        <div className="overflow-hidden rounded-lg border border-border/60 bg-black/40">
          <video
            src={mediaUrl}
            controls
            poster={work.thumbUrl ?? undefined}
            className="aspect-video w-full bg-black"
          />
        </div>
      ) : (
        <div className="relative flex aspect-video w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border border-border/60 bg-gradient-to-br from-prism-indigo/20 via-card to-prism-magenta/15 px-6 text-center">
          <div className="prism-edge absolute inset-0 rounded-lg opacity-40" />
          <Film className="relative h-8 w-8 text-prism-cyan" strokeWidth={1.6} />
          <p className="relative text-[13px] text-foreground/90">还没有成片</p>
          <p className="relative max-w-md text-[12px] leading-relaxed text-muted-foreground">
            合成会把已生成的分镜按顺序做成带运镜的 WebM 视频，可以直接在页面播放与下载。
          </p>
        </div>
      )}

      {lackFrames ? (
        <p className="mt-3 text-[12px] text-status-failed">
          还没有已生成的分镜画面，先在下方分镜表逐镜生成画面，至少 1 张才能合成。
        </p>
      ) : null}

      {composing ? (
        <div className="mt-4 space-y-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-prism-cyan via-prism-indigo to-prism-magenta transition-all duration-300"
              style={{ width: `${Math.max(3, progress)}%` }}
            />
          </div>
          <p className="text-[12px] text-prism-cyan">
            {stage || '正在渲染成片…'} {progress}%
          </p>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          逐镜时长合计会限制在 6-60 秒，运镜统一为缓慢推近
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {mediaUrl ? (
            <Button variant="outline" className="gap-2" onClick={onDownload}>
              <Download className="h-4 w-4" strokeWidth={1.6} />
              下载成片
            </Button>
          ) : null}
          <Button className="gap-2" disabled={disabled || composing || lackFrames} onClick={onCompose}>
            {composing ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
            ) : (
              <Film className="h-4 w-4" strokeWidth={1.6} />
            )}
            {composing ? '合成中…' : mediaUrl ? '重新合成成片' : '合成成片'}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ComicStage;
