import { useState } from 'react';
import { AudioLines, Download, Loader2, Sparkles, Waves } from 'lucide-react';
import { toast } from 'sonner';
import type { WorkDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { downloadUrl, safeFileName } from '@client/src/lib/download';
import { getErrorMessage } from '@client/src/lib/errors';
import { formatDateTime } from '@client/src/lib/format';
import AudioWaveform from '@client/src/components/prism/AudioWaveform';

interface VoiceoverStageProps {
  work: WorkDto | null;
  busy: boolean;
  error: string | null;
  onOpenWork: () => void;
}

const VoiceoverStage = ({ work, busy, error, onOpenWork }: VoiceoverStageProps) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (): Promise<void> => {
    if (!work?.mediaUrl || downloading) return;
    setDownloading(true);
    try {
      await downloadUrl(work.mediaUrl, `prism-voice-${safeFileName(work.title, 'voice')}.mp3`);
      toast.success('音频已开始下载');
    } catch (caught) {
      toast.error(getErrorMessage(caught, '音频下载失败，可在预览弹窗中打开原音频'));
    } finally {
      setDownloading(false);
    }
  };

  if (busy) {
    return (
      <div className="prism-glass flex flex-col items-center justify-center rounded-xl px-6 py-16 text-center">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-prism-cyan/10 text-prism-cyan">
          <div className="prism-edge absolute inset-0 rounded-2xl opacity-60" />
          <Loader2 className="relative h-6 w-6 animate-spin" strokeWidth={1.6} />
        </div>
        <h3 className="mt-5 text-[14px] font-medium text-foreground">正在合成语音</h3>
        <p className="mt-2 text-[13px] text-muted-foreground">按文稿长度逐句生成，请稍候</p>
        <div className="mt-6 flex h-14 w-full max-w-md items-end gap-1.5">
          {Array.from({ length: 36 }).map((_, index) => (
            <span
              key={index}
              className="flex-1 animate-pulse rounded-full bg-gradient-to-t from-prism-indigo/25 to-prism-cyan/50"
              style={{
                height: `${20 + Math.abs(Math.cos((index + 1) * 0.55)) * 70}%`,
                animationDelay: `${(index % 9) * 100}ms`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!work) {
    return (
      <div className="prism-glass flex flex-col items-center justify-center rounded-xl px-6 py-16 text-center">
        <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-prism-cyan/10 text-prism-cyan">
          <div className="prism-edge absolute inset-0 rounded-2xl opacity-60" />
          <AudioLines className="relative h-6 w-6" strokeWidth={1.6} />
        </div>
        <h3 className="text-[14px] font-medium text-foreground">左侧填入文稿后生成</h3>
        <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
          选择音色与语速，点「生成配音」即可得到一段可直接播放的旁白，并自动保存为有声书作品。
        </p>
        {error ? (
          <p
            role="alert"
            className="mt-5 w-full max-w-md rounded-lg border border-status-failed/40 bg-status-failed/10 px-3 py-2 text-[12px] leading-relaxed text-status-failed"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="prism-glass rounded-xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[18px] font-medium leading-tight text-foreground">
            {work.title}
          </h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            生成于 {formatDateTime(work.createdAt)} · 已保存到有声书作品
          </p>
        </div>
        <span className="rounded-full border border-status-done/40 bg-status-done/10 px-2 py-0.5 text-[11px] text-status-done">
          生成完成
        </span>
      </div>

      <div className="mt-5 rounded-lg border border-border/60 bg-muted/20 p-4">
        <div className="mb-3 flex items-center gap-2 text-[12px] text-muted-foreground">
          <Waves className="h-3.5 w-3.5" strokeWidth={1.6} />
          波形
        </div>
        <AudioWaveform url={work.mediaUrl ?? ''} />
      </div>

      {work.mediaUrl ? (
        <audio
          src={work.mediaUrl}
          controls
          className="mt-4 w-full"
          aria-label={`试听配音 ${work.title}`}
        />
      ) : (
        <p className="mt-4 text-[12px] text-status-failed">音频地址缺失，请重新生成。</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          className="gap-2"
          disabled={!work.mediaUrl || downloading}
          aria-busy={downloading}
          onClick={() => void handleDownload()}
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {downloading ? '正在下载…' : '下载音频'}
        </Button>
        <Button type="button" variant="outline" className="gap-2" onClick={onOpenWork}>
          <Sparkles className="h-4 w-4" />
          查看作品详情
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

export default VoiceoverStage;
