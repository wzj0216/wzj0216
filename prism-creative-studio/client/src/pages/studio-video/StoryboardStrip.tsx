import { AlertTriangle, ImagePlus, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Progress } from '@client/src/components/ui/progress';
import { Skeleton } from '@client/src/components/ui/skeleton';
import { Image } from '@client/src/components/ui/image';
import type { FrameState } from './types';

interface StoryboardStripProps {
  frames: FrameState[];
  frameCount: number;
  disabled: boolean;
  onRetry: (index: number) => void;
}

const GRID_BY_COUNT: Record<number, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
};

const StoryboardStrip = ({ frames, frameCount, disabled, onRetry }: StoryboardStripProps) => {
  const doneCount = frames.filter((frame) => frame.status === 'done' && frame.url).length;
  const firstError = frames.find((frame) => frame.status === 'error')?.error;
  const gridClass = GRID_BY_COUNT[frameCount] ?? 'grid-cols-2 sm:grid-cols-4';

  return (
    <div className="space-y-3">
      <div className={`grid gap-3 ${gridClass}`}>
        {Array.from({ length: frameCount }).map((_, index) => {
          const frame = frames[index];
          const status = frame?.status ?? 'idle';
          return (
            <div
              key={index}
              className="group relative overflow-hidden rounded-lg border border-border/60 bg-muted/15"
            >
              <div className="relative aspect-video w-full">
                {frame?.url ? (
                  <Image
                    src={frame.url}
                    alt={`第 ${index + 1} 帧关键帧`}
                    className="h-full w-full object-cover"
                  />
                ) : status === 'pending' ? (
                  <>
                    <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-prism-cyan">
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                      <span className="text-[11px]">
                        第 {index + 1}/{frameCount} 帧
                      </span>
                    </div>
                  </>
                ) : status === 'error' ? (
                  <div className="flex h-full flex-col items-center justify-center gap-1.5 px-2 text-center">
                    <AlertTriangle className="h-4 w-4 text-status-failed" strokeWidth={1.6} />
                    <span className="text-[11px] text-status-failed">第 {index + 1} 帧失败</span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 px-2 text-[11px]"
                      disabled={disabled}
                      onClick={() => onRetry(index)}
                    >
                      重试
                    </Button>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-muted-foreground">
                    <ImagePlus className="h-4 w-4" strokeWidth={1.6} />
                    <span className="text-[11px]">待生成</span>
                  </div>
                )}
                <span className="absolute left-1.5 top-1.5 rounded-full bg-black/55 px-1.5 py-0.5 text-[10px] text-foreground/90 backdrop-blur-sm">
                  {index + 1}
                </span>
                {frame?.url ? (
                  <button
                    type="button"
                    aria-label={`重新生成第 ${index + 1} 帧`}
                    disabled={disabled}
                    onClick={() => onRetry(index)}
                    className="absolute right-1.5 top-1.5 rounded-md bg-black/55 p-1 text-foreground/85 opacity-0 transition hover:text-prism-cyan focus-visible:opacity-100 disabled:opacity-0 group-hover:opacity-100"
                  >
                    <RefreshCw className="h-3 w-3" strokeWidth={1.6} />
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <Progress value={Math.round((doneCount / Math.max(frameCount, 1)) * 100)} className="h-1.5 flex-1" />
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {doneCount}/{frameCount} 帧
        </span>
      </div>

      {firstError ? <p className="break-words text-[11px] text-status-failed">{firstError}</p> : null}
    </div>
  );
};

export default StoryboardStrip;
