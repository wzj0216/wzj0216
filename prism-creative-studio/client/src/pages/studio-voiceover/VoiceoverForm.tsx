import { AudioLines, Loader2, Sparkles } from 'lucide-react';
import {
  SPEED_OPTIONS,
  VOICE_OPTIONS,
  type VoiceSpec,
} from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';

const MAX_LENGTH = 3000;
const SPEED_LABELS: Record<string, string> = {
  '0.8': '慢速',
  '1.0': '正常',
  '1.2': '稍快',
  '1.5': '快速',
};

interface VoiceoverFormProps {
  text: string;
  onTextChange: (value: string) => void;
  voiceType: VoiceSpec['voiceType'];
  onVoiceTypeChange: (value: string) => void;
  speedRatio: VoiceSpec['speedRatio'];
  onSpeedRatioChange: (value: string) => void;
  title: string;
  onTitleChange: (value: string) => void;
  busy: boolean;
  fieldError: string | null;
  onGenerate: () => void;
}

const FieldLabel = ({ children }: { children: string }) => (
  <span className="mb-2 block text-[12px] font-medium text-muted-foreground">{children}</span>
);

const VoiceoverForm = ({
  text,
  onTextChange,
  voiceType,
  onVoiceTypeChange,
  speedRatio,
  onSpeedRatioChange,
  title,
  onTitleChange,
  busy,
  fieldError,
  onGenerate,
}: VoiceoverFormProps) => {
  return (
    <div className="prism-glass h-fit rounded-xl p-5 lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[14px] font-medium text-foreground">配音文稿</h2>
        <span className="tnum rounded-full border border-border/70 px-2 py-0.5 text-[11px] text-muted-foreground">
          {text.length} / {MAX_LENGTH}
        </span>
      </div>

      <div className="mt-5 space-y-5">
        <section>
          <FieldLabel>文稿内容</FieldLabel>
          <Textarea
            value={text}
            onChange={(event) => onTextChange(event.target.value.slice(0, MAX_LENGTH))}
            placeholder="粘贴旁白、章节或对白文本，标点会被用来断句与停顿。"
            className="min-h-[200px] resize-y text-[13px] leading-relaxed"
            maxLength={MAX_LENGTH}
            aria-label="配音文稿"
          />
          {fieldError ? (
            <p role="alert" className="mt-2 text-[12px] text-status-failed">
              {fieldError}
            </p>
          ) : null}
        </section>

        <section>
          <FieldLabel>音色</FieldLabel>
          <div role="radiogroup" aria-label="音色" className="grid grid-cols-2 gap-2">
            {VOICE_OPTIONS.map((voice) => {
              const selected = voiceType === voice.id;
              return (
                <button
                  key={voice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onVoiceTypeChange(voice.id)}
                  className={`rounded-lg border px-3 py-2.5 text-left transition duration-150 ${
                    selected
                      ? 'border-prism-cyan/60 bg-prism-cyan/12 text-foreground shadow-[0_0_0_1px_hsl(188_94%_62%_/_0.12)]'
                      : 'border-border/70 bg-muted/20 text-muted-foreground hover:-translate-y-0.5 hover:border-prism-cyan/35 hover:text-foreground'
                  }`}
                >
                  <span className="block text-[12px] font-medium">{voice.label}</span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {voice.gender}声
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <FieldLabel>语速</FieldLabel>
          <div role="radiogroup" aria-label="语速" className="grid grid-cols-4 gap-2">
            {SPEED_OPTIONS.map((speed) => {
              const selected = speedRatio === speed;
              return (
                <button
                  key={speed}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSpeedRatioChange(speed)}
                  className={`rounded-lg border px-2 py-2 text-center transition duration-150 ${
                    selected
                      ? 'border-prism-cyan/60 bg-prism-cyan/12 text-foreground'
                      : 'border-border/70 bg-muted/20 text-muted-foreground hover:-translate-y-0.5 hover:border-prism-cyan/35 hover:text-foreground'
                  }`}
                >
                  <span className="tnum block text-[12px]">{speed}x</span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {SPEED_LABELS[speed]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <FieldLabel>作品标题</FieldLabel>
          <Input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="留空则取文稿开头作为标题"
            maxLength={60}
            className="text-[13px]"
            aria-label="作品标题"
          />
        </section>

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
          {busy ? '正在合成语音…' : '生成配音'}
        </Button>
        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
          <AudioLines className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={1.6} />
          生成会直接保存为有声书作品，可在作品库回听与下载。
        </p>
      </div>
    </div>
  );
};

export default VoiceoverForm;
