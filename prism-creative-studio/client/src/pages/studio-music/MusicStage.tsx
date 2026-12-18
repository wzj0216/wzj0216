import {
  Download,
  FolderPlus,
  Loader2,
  Music2,
  RotateCcw,
  Sparkles,
  Waves,
} from 'lucide-react';
import { MUSIC_MOOD_LABELS, MUSIC_STYLE_LABELS, type WorkDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import AudioWaveform from '@client/src/components/prism/AudioWaveform';
import type { MusicResult } from './types';

interface MusicStageProps {
  result: MusicResult | null;
  busy: boolean;
  progressText: string | null;
  error: string | null;
  saving: boolean;
  savedWork: WorkDto | null;
  onGenerate: () => void;
  onDownload: () => void;
  onSave: () => void;
  onOpenWork: () => void;
}

const MusicStage = ({
  result,
  busy,
  progressText,
  error,
  saving,
  savedWork,
  onGenerate,
  onDownload,
  onSave,
  onOpenWork,
}: MusicStageProps) => {
  if (busy) {
    return (
      <div className="prism-glass flex flex-col items-center justify-center rounded-xl px-6 py-16 text-center">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-prism-cyan/10 text-prism-cyan">
          <div className="prism-edge absolute inset-0 rounded-2xl opacity-60" />
          <Loader2 className="relative h-6 w-6 animate-spin" strokeWidth={1.6} />
        </div>
        <h3 className="mt-5 text-[14px] font-medium text-foreground">正在合成配乐</h3>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {progressText ?? '准备音源与音阶…'}
        </p>
        <div className="mt-6 flex h-16 w-full max-w-md items-end gap-1.5">
          {Array.from({ length: 40 }).map((_, index) => (
            <span
              key={index}
              className="flex-1 animate-pulse rounded-full bg-gradient-to-t from-prism-cyan/25 to-prism-magenta/45"
              style={{
                height: `${24 + Math.abs(Math.sin((index + 1) * 0.6)) * 68}%`,
                animationDelay: `${(index % 10) * 90}ms`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="prism-glass flex flex-col items-center justify-center rounded-xl px-6 py-16 text-center">
        <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-prism-indigo/12 text-prism-indigo">
          <div className="prism-edge absolute inset-0 rounded-2xl opacity-60" />
          <Music2 className="relative h-6 w-6" strokeWidth={1.6} />
        </div>
        <h3 className="text-[14px] font-medium text-foreground">先定风格，再动作曲</h3>
        <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
          左侧选择风格与情绪决定音色和明暗，速度与时长决定结构。填一句主题会让旋律走向更有指向。
        </p>
        {error ? (
          <p
            role="alert"
            className="mt-5 w-full max-w-md rounded-lg border border-status-failed/40 bg-status-failed/10 px-3 py-2 text-[12px] leading-relaxed text-status-failed"
          >
            {error}
          </p>
        ) : null}
        <Button type="button" className="mt-6 gap-2" onClick={onGenerate}>
          <Sparkles className="h-4 w-4" />
          生成示例配乐
        </Button>
      </div>
    );
  }

  const { spec } = result;

  return (
    <div className="prism-glass rounded-xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[18px] font-medium leading-tight text-foreground">
            生成结果
          </h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {MUSIC_STYLE_LABELS[spec.style]} · {MUSIC_MOOD_LABELS[spec.mood]} · {spec.tempo} BPM ·{' '}
            {spec.duration} 秒
          </p>
        </div>
        <span className="tnum rounded-full border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground">
          种子 {spec.seed.toString().padStart(6, '0')}
        </span>
      </div>

      <div className="mt-5 rounded-lg border border-border/60 bg-muted/20 p-4">
        <div className="mb-3 flex items-center gap-2 text-[12px] text-muted-foreground">
          <Waves className="h-3.5 w-3.5" strokeWidth={1.6} />
          波形预览
        </div>
        <AudioWaveform url={result.url} seed={spec.seed} />
      </div>

      <audio src={result.url} controls className="mt-4 w-full" aria-label="生成的配乐试听" />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button type="button" className="gap-2" onClick={onDownload}>
          <Download className="h-4 w-4" />
          下载 WAV
        </Button>
        {savedWork ? (
          <Button type="button" variant="outline" className="gap-2" onClick={onOpenWork}>
            <Music2 className="h-4 w-4" />
            已在作品库
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            aria-busy={saving}
            disabled={saving}
            onClick={onSave}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FolderPlus className="h-4 w-4" />
            )}
            {saving ? '正在保存…' : '保存到作品库'}
          </Button>
        )}
        <Button type="button" variant="ghost" className="gap-2" onClick={onGenerate}>
          <RotateCcw className="h-4 w-4" />
          重新生成
        </Button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-status-failed/40 bg-status-failed/10 px-3 py-2 text-[12px] leading-relaxed text-status-failed"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
};

export default MusicStage;
