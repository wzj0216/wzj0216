import { Dices, Loader2, Sparkles } from 'lucide-react';
import {
  MUSIC_MOODS,
  MUSIC_MOOD_LABELS,
  MUSIC_STYLES,
  MUSIC_STYLE_LABELS,
  type MusicMood,
  type MusicStyle,
} from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';

const TEMPO_OPTIONS = [70, 90, 110, 130] as const;
const DURATION_OPTIONS = [15, 30, 45, 60] as const;

interface ChipProps {
  label: string;
  selected: boolean;
  onSelect: () => void;
}

const Chip = ({ label, selected, onSelect }: ChipProps) => {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`rounded-lg border px-3 py-2 text-left text-[12px] transition duration-150 ${
        selected
          ? 'border-prism-cyan/60 bg-prism-cyan/12 text-foreground shadow-[0_0_0_1px_hsl(188_94%_62%_/_0.12)]'
          : 'border-border/70 bg-muted/20 text-muted-foreground hover:-translate-y-0.5 hover:border-prism-cyan/35 hover:text-foreground'
      }`}
    >
      {label}
    </button>
  );
};

const FieldLabel = ({ children }: { children: string }) => (
  <span className="mb-2 block text-[12px] font-medium text-muted-foreground">{children}</span>
);

function formatSeed(seed: number): string {
  return seed.toString().padStart(6, '0');
}

interface MusicParamPanelProps {
  style: MusicStyle;
  mood: MusicMood;
  tempo: number;
  duration: number;
  lyrics: string;
  seed: number;
  busy: boolean;
  error: string | null;
  onStyleChange: (style: MusicStyle) => void;
  onMoodChange: (mood: MusicMood) => void;
  onTempoChange: (tempo: number) => void;
  onDurationChange: (duration: number) => void;
  onLyricsChange: (lyrics: string) => void;
  onRandomSeed: () => void;
  onGenerate: () => void;
}

const MusicParamPanel = ({
  style,
  mood,
  tempo,
  duration,
  lyrics,
  seed,
  busy,
  error,
  onStyleChange,
  onMoodChange,
  onTempoChange,
  onDurationChange,
  onLyricsChange,
  onRandomSeed,
  onGenerate,
}: MusicParamPanelProps) => {
  return (
    <div className="prism-glass h-fit rounded-xl p-5 lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[14px] font-medium text-foreground">生成参数</h2>
        <span className="rounded-full border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground">
          离线合成
        </span>
      </div>

      <div className="mt-5 space-y-5">
        <section>
          <FieldLabel>风格</FieldLabel>
          <div role="radiogroup" aria-label="音乐风格" className="grid grid-cols-2 gap-2">
            {MUSIC_STYLES.map((item) => (
              <Chip
                key={item}
                label={MUSIC_STYLE_LABELS[item]}
                selected={style === item}
                onSelect={() => onStyleChange(item)}
              />
            ))}
          </div>
        </section>

        <section>
          <FieldLabel>情绪</FieldLabel>
          <div role="radiogroup" aria-label="音乐情绪" className="grid grid-cols-3 gap-2">
            {MUSIC_MOODS.map((item) => (
              <Chip
                key={item}
                label={MUSIC_MOOD_LABELS[item]}
                selected={mood === item}
                onSelect={() => onMoodChange(item)}
              />
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            情绪决定音阶与明暗，风格决定音色与节奏型。
          </p>
        </section>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[12px] font-medium text-muted-foreground">速度</span>
            <span className="tnum text-[12px] text-foreground/80">{tempo} BPM</span>
          </div>
          <div role="radiogroup" aria-label="速度 BPM" className="grid grid-cols-4 gap-2">
            {TEMPO_OPTIONS.map((item) => (
              <Chip
                key={item}
                label={`${item}`}
                selected={tempo === item}
                onSelect={() => onTempoChange(item)}
              />
            ))}
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[12px] font-medium text-muted-foreground">时长</span>
            <span className="tnum text-[12px] text-foreground/80">{duration} 秒</span>
          </div>
          <div role="radiogroup" aria-label="配乐时长" className="grid grid-cols-4 gap-2">
            {DURATION_OPTIONS.map((item) => (
              <Chip
                key={item}
                label={`${item}s`}
                selected={duration === item}
                onSelect={() => onDurationChange(item)}
              />
            ))}
          </div>
        </section>

        <section>
          <FieldLabel>歌词 / 主题</FieldLabel>
          <Textarea
            value={lyrics}
            onChange={(event) => onLyricsChange(event.target.value)}
            placeholder="可选。写一句主题或几行歌词，会影响旋律走向与段落数量。"
            className="min-h-[84px] resize-y text-[13px]"
            maxLength={400}
          />
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            留空时使用默认两段式结构。
          </p>
        </section>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[12px] font-medium text-muted-foreground">随机种子</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 px-2 text-[12px]"
              onClick={onRandomSeed}
            >
              <Dices className="h-3.5 w-3.5" />
              重新随机
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
            <span className="tnum text-[13px] text-foreground/85">{formatSeed(seed)}</span>
            <span className="text-[11px] text-muted-foreground">相同参数与种子结果一致</span>
          </div>
        </section>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-status-failed/40 bg-status-failed/10 px-3 py-2 text-[12px] leading-relaxed text-status-failed"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="button"
          className="w-full gap-2"
          aria-busy={busy}
          disabled={busy}
          onClick={onGenerate}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {busy ? '正在作曲…' : '生成配乐'}
        </Button>
        <p className="text-center text-[11px] text-muted-foreground">
          浏览器内离线渲染，不需要等待远端模型。
        </p>
      </div>
    </div>
  );
};

export default MusicParamPanel;
