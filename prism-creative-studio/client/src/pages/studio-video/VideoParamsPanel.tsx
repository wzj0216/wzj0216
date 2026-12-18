import {
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Sparkles,
  Type,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  CAMERA_MOVES,
  CAMERA_MOVE_LABELS,
  IMAGE_STYLES,
  IMAGE_STYLE_LABELS,
  RATIOS,
  type CameraMove,
  type ImageStyle,
  type Ratio,
} from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Image } from '@client/src/components/ui/image';
import {
  VIDEO_DURATIONS,
  VIDEO_FRAME_COUNTS,
  type VideoMode,
  type VideoParams,
} from './types';

interface PillOption {
  value: string;
  label: string;
}

interface PillGroupProps {
  label: string;
  options: readonly PillOption[];
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

const PillGroup = ({ label, options, value, disabled, onChange }: PillGroupProps) => {
  return (
    <div className="space-y-2">
      <span className="text-[12px] text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={`rounded-full border px-2.5 py-1 text-[12px] transition disabled:cursor-not-allowed disabled:opacity-50 ${
                active
                  ? 'border-prism-cyan/60 bg-prism-cyan/10 text-prism-cyan'
                  : 'border-border/60 text-muted-foreground hover:border-prism-cyan/40 hover:text-foreground'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface VideoParamsPanelProps {
  params: VideoParams;
  onChange: (patch: Partial<VideoParams>) => void;
  referenceIds: string[];
  referenceUrl: string | null;
  promptError?: string;
  referenceError?: string;
  disabled: boolean;
  isGeneratingFrames: boolean;
  frameDoneCount: number;
  onPickReference: () => void;
  onClearReference: () => void;
  onGenerate: () => void;
}

const MODES: Array<{ value: VideoMode; label: string; icon: LucideIcon }> = [
  { value: 'text', label: '文生视频', icon: Type },
  { value: 'image', label: '图生视频', icon: ImageIcon },
];

const RATIO_OPTIONS: PillOption[] = RATIOS.map((ratio: Ratio) => ({ value: ratio, label: ratio }));
const STYLE_OPTIONS: PillOption[] = IMAGE_STYLES.map((style: ImageStyle) => ({
  value: style,
  label: IMAGE_STYLE_LABELS[style],
}));
const MOVE_OPTIONS: PillOption[] = CAMERA_MOVES.map((move: CameraMove) => ({
  value: move,
  label: CAMERA_MOVE_LABELS[move],
}));
const DURATION_OPTIONS: PillOption[] = VIDEO_DURATIONS.map((value) => ({
  value: String(value),
  label: `${value} 秒`,
}));
const FRAME_OPTIONS: PillOption[] = VIDEO_FRAME_COUNTS.map((value) => ({
  value: String(value),
  label: `${value} 帧`,
}));

const VideoParamsPanel = ({
  params,
  onChange,
  referenceIds,
  referenceUrl,
  promptError,
  referenceError,
  disabled,
  isGeneratingFrames,
  frameDoneCount,
  onPickReference,
  onClearReference,
  onGenerate,
}: VideoParamsPanelProps) => {
  return (
    <section id="video-params" className="prism-glass h-fit rounded-xl p-5 lg:sticky lg:top-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-medium text-foreground">创作参数</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">参数决定关键帧与运镜，变更后需重新生成</p>
        </div>
        <Sparkles className="h-4 w-4 text-prism-cyan" strokeWidth={1.6} />
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-border/60 bg-muted/20 p-1">
          {MODES.map((mode) => {
            const active = params.mode === mode.value;
            const Icon = mode.icon;
            return (
              <button
                key={mode.value}
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onChange({ mode: mode.value })}
                className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  active
                    ? 'bg-prism-cyan/10 text-prism-cyan'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                {mode.label}
              </button>
            );
          })}
        </div>

        {params.mode === 'image' ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-muted-foreground">首帧参考图</span>
              <span className="text-[11px] text-muted-foreground">{referenceIds.length}/1</span>
            </div>
            {referenceUrl ? (
              <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-muted/15 p-2">
                <Image
                  src={referenceUrl}
                  alt="首帧参考图"
                  className="h-14 w-14 shrink-0 rounded-md object-cover"
                />
                <p className="min-w-0 flex-1 text-[12px] text-muted-foreground">
                  将以这张图作为视频首帧参考
                </p>
                <Button size="sm" variant="ghost" disabled={disabled} onClick={onPickReference}>
                  更换
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  aria-label="移除参考图"
                  disabled={disabled}
                  onClick={onClearReference}
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                </Button>
              </div>
            ) : (
              <button
                type="button"
                disabled={disabled}
                onClick={onPickReference}
                className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border/70 py-6 text-[12px] text-muted-foreground transition hover:border-prism-cyan/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImagePlus className="h-4 w-4" strokeWidth={1.6} />
                上传或选择一张图片作为首帧
              </button>
            )}
            {referenceIds.length > 0 && !referenceUrl ? (
              <p className="text-[11px] text-muted-foreground">已选择 {referenceIds.length} 张素材</p>
            ) : null}
            {referenceError ? <p className="text-[11px] text-status-failed">{referenceError}</p> : null}
          </div>
        ) : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="video-prompt" className="text-[12px] text-muted-foreground">
              场景描述
            </label>
            <span className="text-[11px] text-muted-foreground">{params.prompt.length} 字</span>
          </div>
          <Textarea
            id="video-prompt"
            value={params.prompt}
            rows={5}
            disabled={disabled}
            aria-invalid={Boolean(promptError)}
            placeholder="描述画面主体、环境、光线与情绪，例如：黄昏的城市天际线，玻璃幕墙反射夕阳，车流汇成光带…"
            className="min-h-[124px] resize-none text-[13px] leading-relaxed"
            onChange={(event) => onChange({ prompt: event.target.value })}
          />
          {promptError ? <p className="text-[11px] text-status-failed">{promptError}</p> : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="video-title" className="text-[12px] text-muted-foreground">
            作品标题（可选）
          </label>
          <Input
            id="video-title"
            value={params.title}
            disabled={disabled}
            placeholder="留空则使用场景描述前几个字"
            className="h-9 text-[13px]"
            onChange={(event) => onChange({ title: event.target.value })}
          />
        </div>

        <PillGroup
          label="画面比例"
          options={RATIO_OPTIONS}
          value={params.ratio}
          disabled={disabled}
          onChange={(value) => onChange({ ratio: value as Ratio })}
        />

        <PillGroup
          label="画面风格"
          options={STYLE_OPTIONS}
          value={params.style}
          disabled={disabled}
          onChange={(value) => onChange({ style: value as ImageStyle })}
        />

        <PillGroup
          label="运镜方式"
          options={MOVE_OPTIONS}
          value={params.cameraMove}
          disabled={disabled}
          onChange={(value) => onChange({ cameraMove: value as CameraMove })}
        />

        <div className="grid grid-cols-2 gap-4">
          <PillGroup
            label="时长"
            options={DURATION_OPTIONS}
            value={String(params.duration)}
            disabled={disabled}
            onChange={(value) =>
              onChange({ duration: Number(value) as VideoParams['duration'] })
            }
          />
          <PillGroup
            label="关键帧"
            options={FRAME_OPTIONS}
            value={String(params.frameCount)}
            disabled={disabled}
            onChange={(value) =>
              onChange({ frameCount: Number(value) as VideoParams['frameCount'] })
            }
          />
        </div>

        <Button className="w-full gap-2" disabled={disabled} onClick={onGenerate}>
          {isGeneratingFrames ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
          ) : (
            <Sparkles className="h-4 w-4" strokeWidth={1.6} />
          )}
          {isGeneratingFrames
            ? `正在生成关键帧 ${frameDoneCount}/${params.frameCount}`
            : '生成关键帧'}
        </Button>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          关键帧全部就绪后，在右侧点击合成，浏览器会用 Canvas 按运镜输出 WebM 成片。
        </p>
      </div>
    </section>
  );
};

export default VideoParamsPanel;
