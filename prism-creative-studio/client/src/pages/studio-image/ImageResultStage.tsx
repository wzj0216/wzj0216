import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Download,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  IMAGE_STYLE_LABELS,
  type ImageStyle,
  type Ratio,
  type WorkDto,
} from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Image } from '@client/src/components/ui/image';
import StatusBadge from '@client/src/components/prism/StatusBadge';
import { formatRelative } from '@client/src/lib/format';
import { downloadBlob, safeFileName } from '@client/src/lib/download';
import { workCoverUrl } from '@client/src/lib/work-media';

function stageBox(ratio: string): CSSProperties {
  const parts = ratio.split(':');
  const w = Number(parts[0]) || 1;
  const h = Number(parts[1]) || 1;
  return {
    aspectRatio: `${w} / ${h}`,
    maxWidth: `calc(56vh * ${w} / ${h})`,
  };
}

function styleLabelOf(style?: string): string {
  if (!style) return '';
  return style in IMAGE_STYLE_LABELS ? IMAGE_STYLE_LABELS[style as ImageStyle] : style;
}

interface ImageResultStageProps {
  work: WorkDto | null;
  ratio: Ratio;
  isGenerating: boolean;
  error: string | null;
  favoritePending: boolean;
  onFavorite: () => void;
  onOpenDetail: () => void;
  onRegenerate: () => void;
}

const ImageResultStage = ({
  work,
  ratio,
  isGenerating,
  error,
  favoritePending,
  onFavorite,
  onOpenDetail,
  onRegenerate,
}: ImageResultStageProps) => {
  const [downloading, setDownloading] = useState(false);

  const displayRatio = work?.payload.ratio ?? ratio;
  const displayUrl = work ? workCoverUrl(work) : null;
  const succeeded = Boolean(work && work.status === 'succeeded' && displayUrl);
  const metaText = work
    ? [styleLabelOf(work.payload.style), `${displayRatio}`, formatRelative(work.createdAt)]
        .filter(Boolean)
        .join(' · ')
    : '';

  const handleDownload = async () => {
    if (!work || !displayUrl) return;
    setDownloading(true);
    try {
      const response = await fetch(displayUrl);
      if (!response.ok) throw new Error('download failed');
      const blob = await response.blob();
      downloadBlob(blob, `${safeFileName(work.title, 'prism-image')}.png`);
      toast.success('图片已开始下载');
    } catch {
      toast.error('下载失败，请稍后重试');
    } finally {
      setDownloading(false);
    }
  };

  const renderBody = () => {
    if (error) {
      return (
        <div className="flex min-h-[320px] w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-status-failed/10 text-status-failed">
            <ImageIcon className="h-5 w-5" strokeWidth={1.6} />
          </span>
          <p className="max-w-md text-[13px] leading-relaxed text-status-failed">{error}</p>
          <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={onRegenerate}>
            <RefreshCw className="h-3.5 w-3.5" />
            重试生成
          </Button>
        </div>
      );
    }

    if (isGenerating) {
      return (
        <div
          className="relative mx-auto w-full overflow-hidden rounded-lg border border-border/60"
          style={stageBox(displayRatio)}
        >
          <div className="prism-shimmer absolute inset-0" />
          <div className="relative flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center">
            <Loader2 className="h-5 w-5 animate-spin text-prism-cyan" />
            <p className="text-[13px] text-foreground/90">正在渲染画面</p>
            <p className="text-[11px] text-muted-foreground">{displayRatio} · 生成完成后自动展示</p>
          </div>
        </div>
      );
    }

    if (work && work.status === 'failed') {
      return (
        <div className="flex min-h-[320px] w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-status-failed/10 text-status-failed">
            <ImageIcon className="h-5 w-5" strokeWidth={1.6} />
          </span>
          <p className="max-w-md break-words text-[13px] leading-relaxed text-status-failed">
            {work.payload.error || '生成失败，可调整提示词后重新生成'}
          </p>
          <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={onRegenerate}>
            <RefreshCw className="h-3.5 w-3.5" />
            重新生成
          </Button>
        </div>
      );
    }

    if (succeeded && displayUrl) {
      return (
        <div
          className="relative mx-auto w-full overflow-hidden rounded-lg border border-border/60 bg-black/40"
          style={stageBox(displayRatio)}
        >
          <Image
            src={displayUrl}
            alt={work?.title ?? '生成结果'}
            className="h-full w-full object-contain"
          />
        </div>
      );
    }

    return (
      <div className="flex min-h-[320px] w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-prism-cyan/10 text-prism-cyan">
          <Sparkles className="h-5 w-5" strokeWidth={1.6} />
        </span>
        <p className="text-[14px] text-foreground">还没有生成结果</p>
        <p className="max-w-sm text-[13px] leading-relaxed text-muted-foreground">
          在左侧填写画面描述，选好比例与风格，生成后的大图会实时出现在这里。
        </p>
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link to="/templates">从模板开始</Link>
        </Button>
      </div>
    );
  };

  return (
    <section className="prism-glass flex h-full flex-col rounded-xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            结果舞台
          </span>
          {work ? <StatusBadge status={work.status} /> : null}
        </div>
        {metaText ? <span className="tnum text-[11px] text-muted-foreground">{metaText}</span> : null}
      </div>

      <div className="flex flex-1 items-center justify-center rounded-lg bg-black/20 p-3">
        {renderBody()}
      </div>

      {succeeded && work ? (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="min-w-0 truncate text-[14px] font-medium text-foreground">{work.title}</h3>
            <Link
              to="/library"
              className="shrink-0 text-[11px] text-muted-foreground transition hover:text-prism-cyan"
            >
              在资产库查看
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1.5"
              disabled={downloading}
              onClick={() => void handleDownload()}
            >
              {downloading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              下载
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1.5"
              disabled={favoritePending}
              onClick={onFavorite}
            >
              <Heart className={`h-3.5 w-3.5 ${work.favorite ? 'fill-current text-prism-magenta' : ''}`} />
              {work.favorite ? '已收藏' : '收藏'}
            </Button>
            <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={onOpenDetail}>
              <ExternalLink className="h-3.5 w-3.5" />
              打开详情
            </Button>
            <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={onRegenerate}>
              <RefreshCw className="h-3.5 w-3.5" />
              再次生成
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default ImageResultStage;
