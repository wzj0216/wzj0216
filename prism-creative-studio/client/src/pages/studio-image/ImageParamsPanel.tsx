import { useMemo, useState } from 'react';
import { ImagePlus, Images, Loader2, Sparkles, Type, X } from 'lucide-react';
import {
  IMAGE_STYLES,
  IMAGE_STYLE_LABELS,
  RATIOS,
  type ImageStyle,
  type ProjectDto,
  type Ratio,
} from '@shared/api.interface';
import { Textarea } from '@client/src/components/ui/textarea';
import { Input } from '@client/src/components/ui/input';
import { Button } from '@client/src/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@client/src/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Image } from '@client/src/components/ui/image';
import UploadPicker from '@client/src/components/prism/UploadPicker';
import { useUploads } from '@client/src/hooks/prism/usePrismData';

export type ImageMode = 'text' | 'image';

export const NO_PROJECT = 'none';
export const MAX_REFERENCE = 5;
const MAX_PROMPT = 800;

const PROMPT_IDEAS: Array<{ label: string; prompt: string }> = [
  {
    label: '赛博雨夜人像',
    prompt: '一位穿机能风外套的创作者站在雨后的未来都市街头，青蓝主光与品红轮廓光对撞，'
      + '湿润地面反射霓虹，50mm 浅景深人像，胶片颗粒轻微，无文字无水印。',
  },
  {
    label: '电影感产品静物',
    prompt: '极简香水瓶置于深色石台上，单侧硬光塑形，背后一道斜向光斑切开近黑背景，'
      + '85mm 微距，上方留足版式空间，商业静物摄影质感，画面无任何文字。',
  },
  {
    label: '东方水墨山水',
    prompt: '层叠远山与一叶小舟，山间薄雾流动，大面积宣纸留白，近景一枝枯枝斜入画面，'
      + '水彩晕染笔触可见，清晨侧逆光，纸纹细腻，无题字无印章。',
  },
  {
    label: '3D 潮玩角色',
    prompt: '一个戴透明护目镜的小型探索者角色，圆润比例，背着小背包，站在纯色雾面展台上，'
      + '三点柔光箱布光，磨砂与亚克力材质细节，潮玩手办级渲染，无文字无包装。',
  },
];

function ratioBox(ratio: Ratio): { width: number; height: number } {
  const parts = ratio.split(':');
  const w = Number(parts[0] ?? '1') || 1;
  const h = Number(parts[1] ?? '1') || 1;
  const scale = 20 / Math.max(w, h);
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

interface ImageParamsPanelProps {
  mode: ImageMode;
  onModeChange: (mode: ImageMode) => void;
  prompt: string;
  onPromptChange: (value: string) => void;
  promptError: string | null;
  referenceIds: string[];
  onReferenceIdsChange: (ids: string[]) => void;
  referenceError: string | null;
  ratio: Ratio;
  onRatioChange: (ratio: Ratio) => void;
  style: ImageStyle | '';
  onStyleChange: (style: ImageStyle) => void;
  projectId: string;
  onProjectIdChange: (projectId: string) => void;
  projects: ProjectDto[];
  title: string;
  onTitleChange: (value: string) => void;
  isGenerating: boolean;
  onGenerate: () => void;
}

const ImageParamsPanel = ({
  mode,
  onModeChange,
  prompt,
  onPromptChange,
  promptError,
  referenceIds,
  onReferenceIdsChange,
  referenceError,
  ratio,
  onRatioChange,
  style,
  onStyleChange,
  projectId,
  onProjectIdChange,
  projects,
  title,
  onTitleChange,
  isGenerating,
  onGenerate,
}: ImageParamsPanelProps) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const { data: uploads } = useUploads();

  const uploadUrlMap = useMemo(() => {
    const map = new Map<string, string>();
    (uploads ?? []).forEach((item) => map.set(item.id, item.url));
    return map;
  }, [uploads]);

  const handlePickReferences = (ids: string[]) => {
    onReferenceIdsChange(ids.slice(0, MAX_REFERENCE));
  };

  return (
    <section className="prism-glass space-y-5 rounded-xl p-5">
      <Tabs value={mode} onValueChange={(value) => onModeChange(value as ImageMode)}>
        <TabsList className="grid w-full grid-cols-2 border border-border/60 bg-muted/40">
          <TabsTrigger value="text" className="gap-1.5 text-[13px]">
            <Type className="h-3.5 w-3.5" />
            文生图
          </TabsTrigger>
          <TabsTrigger value="image" className="gap-1.5 text-[13px]">
            <Images className="h-3.5 w-3.5" />
            图生图
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="image-prompt" className="text-[12px] text-muted-foreground">
            画面描述
          </label>
          <span className="tnum text-[11px] text-muted-foreground">
            {prompt.length} / {MAX_PROMPT}
          </span>
        </div>
        <Textarea
          id="image-prompt"
          value={prompt}
          maxLength={MAX_PROMPT}
          aria-invalid={Boolean(promptError)}
          onChange={(event) => onPromptChange(event.target.value)}
          placeholder="描述主体、环境、光线与镜头，例如：雨后的未来都市街头，青蓝霓虹映在湿润地面……"
          className="min-h-[132px] resize-y text-[13px] leading-relaxed"
        />
        {promptError ? <p className="text-[12px] text-status-failed">{promptError}</p> : null}
      </div>

      <div className="space-y-2">
        <span className="text-[12px] text-muted-foreground">灵感示例</span>
        <div className="flex flex-wrap gap-2">
          {PROMPT_IDEAS.map((idea) => (
            <Button
              key={idea.label}
              type="button"
              size="sm"
              variant="outline"
              className="h-7 gap-1 rounded-full px-3 text-[12px] text-muted-foreground hover:text-foreground"
              onClick={() => onPromptChange(idea.prompt)}
            >
              <Sparkles className="h-3 w-3" />
              {idea.label}
            </Button>
          ))}
        </div>
      </div>

      {mode === 'image' ? (
        <div className="space-y-3 rounded-lg border border-border/60 bg-muted/20 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] text-muted-foreground">
              参考图 · 至多 {MAX_REFERENCE} 张
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 gap-1 px-2.5 text-[12px]"
              onClick={() => setPickerOpen(true)}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              选择素材
            </Button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: MAX_REFERENCE }).map((_, index) => {
              const id = referenceIds[index];
              const url = id ? uploadUrlMap.get(id) : undefined;
              return (
                <div
                  key={index}
                  className={`relative aspect-square overflow-hidden rounded-md border ${
                    id ? 'border-prism-cyan/60 bg-black/30' : 'border-dashed border-border/60'
                  }`}
                >
                  {id && url ? (
                    <Image src={url} alt={`参考图 ${index + 1}`} className="h-full w-full object-cover" />
                  ) : null}
                  {id ? (
                    <button
                      type="button"
                      aria-label={`移除第 ${index + 1} 张参考图`}
                      onClick={() => onReferenceIdsChange(referenceIds.filter((item) => item !== id))}
                      className="absolute right-1 top-1 rounded-md bg-black/60 p-0.5 text-muted-foreground transition hover:text-status-failed"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className={`text-[11px] leading-relaxed ${referenceError ? 'text-status-failed' : 'text-muted-foreground'}`}>
            {referenceError ?? '图生图需要先选择参考图，生成时会连同提示词一起提交。'}
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <span className="text-[12px] text-muted-foreground">画面比例</span>
        <div className="grid grid-cols-4 gap-2">
          {RATIOS.map((item) => {
            const active = item === ratio;
            const box = ratioBox(item);
            return (
              <Button
                key={item}
                type="button"
                variant="outline"
                aria-pressed={active}
                onClick={() => onRatioChange(item)}
                className={`h-auto flex-col gap-1 rounded-lg px-1 py-2 ${
                  active
                    ? 'border-prism-cyan bg-prism-cyan/10 text-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center">
                  <span
                    className={`rounded-[2px] ${active ? 'bg-prism-cyan/70' : 'bg-muted-foreground/40'}`}
                    style={{ width: box.width, height: box.height }}
                  />
                </span>
                <span className="tnum text-[11px]">{item}</span>
              </Button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-[12px] text-muted-foreground">画面风格</span>
        <div className="flex flex-wrap gap-2">
          {IMAGE_STYLES.map((item) => {
            const active = item === style;
            return (
              <Button
                key={item}
                type="button"
                size="sm"
                variant={active ? 'default' : 'outline'}
                aria-pressed={active}
                onClick={() => onStyleChange(item)}
                className="h-7 rounded-full px-3 text-[12px]"
              >
                {IMAGE_STYLE_LABELS[item]}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3">
        <div className="space-y-1.5">
          <span className="text-[12px] text-muted-foreground">归属项目</span>
          <Select value={projectId} onValueChange={onProjectIdChange}>
            <SelectTrigger className="h-9 w-full">
              <SelectValue placeholder="不归入项目" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_PROJECT}>不归入项目</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="image-work-title" className="text-[12px] text-muted-foreground">
            作品标题
          </label>
          <Input
            id="image-work-title"
            value={title}
            maxLength={60}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="留空则取提示词前 18 个字"
            className="h-9"
          />
        </div>
      </div>

      <Button type="button" size="lg" className="w-full gap-2" disabled={isGenerating} onClick={onGenerate}>
        {isGenerating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {isGenerating ? '正在生成' : '生成图片'}
      </Button>

      <UploadPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        selected={referenceIds}
        max={MAX_REFERENCE}
        onConfirm={handlePickReferences}
      />
    </section>
  );
};

export default ImageParamsPanel;
