import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Copy, Maximize2, Wand2 } from 'lucide-react';
import {
  CAMERA_MOVE_LABELS,
  CAMERA_MOVES,
  IMAGE_STYLE_LABELS,
  IMAGE_STYLES,
} from '@shared/api.interface';
import type { StudioTemplate } from '@client/src/data/templates';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@client/src/components/ui/dialog';

interface TemplateCardProps {
  template: StudioTemplate;
}

const CATEGORY_META: Record<StudioTemplate['category'], { label: string; chip: string }> = {
  image: { label: '图片', chip: 'border-prism-cyan/40 bg-prism-cyan/10 text-prism-cyan' },
  video: { label: '视频', chip: 'border-prism-indigo/40 bg-prism-indigo/10 text-prism-indigo' },
  comic: { label: '漫剧', chip: 'border-prism-magenta/40 bg-prism-magenta/10 text-prism-magenta' },
};

const STUDIO_ROUTE: Record<StudioTemplate['category'], string> = {
  image: '/studio/image',
  video: '/studio/video',
  comic: '/studio/comic',
};

const STYLE_ENTRIES: Array<[string, string]> = IMAGE_STYLES.map(
  (style): [string, string] => [style, IMAGE_STYLE_LABELS[style]],
);

const CAMERA_ENTRIES: Array<[string, string]> = CAMERA_MOVES.map(
  (move): [string, string] => [move, CAMERA_MOVE_LABELS[move]],
);

function labelOf(entries: Array<[string, string]>, key?: string): string | undefined {
  if (!key) return undefined;
  const found = entries.find(([value]) => value === key);
  return found ? found[1] : undefined;
}

function buildParams(template: StudioTemplate): string[] {
  const params: StudioTemplate['params'] = template.params;
  const list: string[] = [`比例 ${params.ratio}`];
  const style = labelOf(STYLE_ENTRIES, params.style);
  if (style) list.push(`风格 ${style}`);
  const camera = labelOf(CAMERA_ENTRIES, params.cameraMove);
  if (camera) list.push(`运镜 ${camera}`);
  if (params.duration) list.push(`时长 ${params.duration}s`);
  if (params.frames) list.push(`关键帧 ${params.frames} 张`);
  if (params.shotCount) list.push(`分镜 ${params.shotCount} 镜`);
  return list;
}

const TemplateCard = ({ template }: TemplateCardProps) => {
  const navigate = useNavigate();
  const meta = CATEGORY_META[template.category];
  const params = buildParams(template);

  const handleUse = () => {
    navigate(`${STUDIO_ROUTE[template.category]}?template=${template.id}`);
    toast.success('已带入模板参数', {
      description: `${template.title}：提示词与参数已填好，可直接生成`,
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(template.prompt);
      toast.success('已复制', { description: '模板提示词已复制到剪贴板' });
    } catch {
      toast.error('复制失败，请在完整提示词中手动选择文本');
    }
  };

  return (
    <article className="prism-glass rise flex flex-col gap-3 rounded-xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-prism-cyan/40">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-[2px] text-[11px] ${meta.chip}`}
            >
              {meta.label}
            </span>
            <h3 className="truncate text-[14px] font-medium text-foreground">{template.title}</h3>
          </div>
          <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
            {template.summary}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {template.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-border/60 bg-muted/30 px-2 py-[2px] text-[11px] text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        {params.map((item) => (
          <span key={item} className="tnum">
            {item}
          </span>
        ))}
      </div>

      <div className="relative rounded-lg border border-border/60 bg-muted/20 p-3">
        <p className="line-clamp-3 whitespace-pre-wrap break-words text-[12px] leading-relaxed text-foreground/85">
          {template.prompt}
        </p>
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 h-7 gap-1 px-2 text-[11px] text-prism-cyan hover:text-prism-cyan"
            >
              <Maximize2 className="h-3 w-3" strokeWidth={1.6} />
              完整提示词
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto border-border/70 bg-card/95">
            <DialogHeader>
              <DialogTitle className="font-display text-[18px]">{template.title} · 完整提示词</DialogTitle>
              <DialogDescription className="text-[12px] text-muted-foreground">
                参数：{params.join(' · ')}
              </DialogDescription>
            </DialogHeader>
            <p className="whitespace-pre-wrap break-words rounded-lg border border-border/60 bg-muted/20 p-4 text-[13px] leading-relaxed text-foreground/90">
              {template.prompt}
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" size="sm" className="gap-1.5" onClick={handleCopy}>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                复制提示词
              </Button>
              <Button size="sm" className="gap-1.5" onClick={handleUse}>
                <Wand2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                使用模板
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <Button size="sm" className="gap-1.5" onClick={handleUse}>
          <Wand2 className="h-3.5 w-3.5" strokeWidth={1.6} />
          使用模板
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={handleCopy}>
          <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
          复制提示词
        </Button>
      </div>
    </article>
  );
};

export default TemplateCard;
