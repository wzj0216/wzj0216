import { useEffect, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { BookOpen, Loader2, MapPin, Save, Users } from 'lucide-react';
import type { ComicCharacter, ComicScene, WorkDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Textarea } from '@client/src/components/ui/textarea';
import { useUpdateWork } from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';

interface ComicSetupPanelProps {
  work: WorkDto;
}

const ComicSetupPanel = ({ work }: ComicSetupPanelProps) => {
  const updateWork = useUpdateWork();
  const savedScript = work.payload.script ?? work.prompt ?? '';
  const [draft, setDraft] = useState(savedScript);
  const characters: ComicCharacter[] = work.payload.characters ?? [];
  const scenes: ComicScene[] = work.payload.scenes ?? [];

  useEffect(() => {
    setDraft(savedScript);
  }, [savedScript]);

  const dirty = draft !== savedScript;

  const handleSave = async () => {
    try {
      await updateWork.mutateAsync({
        id: work.id,
        body: { payload: { ...work.payload, script: draft } },
      });
      toast.success('剧本已保存');
    } catch (error) {
      toast.error(getErrorMessage(error, '剧本保存失败'));
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section className="prism-glass space-y-4 rounded-xl p-5 lg:col-span-2">
        <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <BookOpen className="h-4 w-4 text-prism-cyan" strokeWidth={1.6} />
          <span>故事梗概与剧本</span>
        </div>

        <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
          <p className="text-[11px] text-muted-foreground">故事梗概</p>
          <p className="mt-1.5 whitespace-pre-wrap break-words text-[13px] leading-relaxed text-foreground/90">
            {work.payload.logline || '还没有故事梗概'}
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="comic-script" className="text-[12px] text-muted-foreground">
              剧本
            </label>
            <span className="tnum text-[11px] text-muted-foreground">{draft.length} 字</span>
          </div>
          <Textarea
            id="comic-script"
            value={draft}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setDraft(event.target.value)}
            rows={8}
            placeholder="剧本内容"
            className="min-h-[180px] resize-y text-[13px] leading-relaxed"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground">
              修改剧本不会自动重排分镜，可继续逐镜生成画面
            </p>
            <Button
              size="sm"
              className="gap-1.5"
              disabled={!dirty || updateWork.isPending}
              onClick={handleSave}
            >
              {updateWork.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.6} />
              ) : (
                <Save className="h-3.5 w-3.5" strokeWidth={1.6} />
              )}
              保存剧本
            </Button>
          </div>
        </div>
      </section>

      <div className="space-y-4">
        <section className="prism-glass rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] text-muted-foreground">
              <Users className="h-4 w-4 text-prism-indigo" strokeWidth={1.6} />
              角色
            </span>
            <span className="tnum text-[11px] text-muted-foreground">{characters.length}</span>
          </div>
          <div className="mt-3 space-y-3">
            {characters.length === 0 ? (
              <p className="text-[12px] text-muted-foreground">解析剧本后会出现角色设定。</p>
            ) : (
              characters.map((character: ComicCharacter, index: number) => (
                <div key={`${character.name}-${index}`} className="flex gap-3">
                  <span
                    aria-hidden
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/60 bg-gradient-to-br from-prism-cyan/30 to-prism-magenta/30 font-display text-[13px] text-foreground"
                  >
                    {character.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[13px] text-foreground">{character.name}</p>
                    {character.description ? (
                      <p className="break-words text-[12px] leading-relaxed text-muted-foreground">
                        {character.description}
                      </p>
                    ) : null}
                    {character.appearance ? (
                      <p className="break-words text-[11px] leading-relaxed text-muted-foreground/80">
                        外观 · {character.appearance}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="prism-glass rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] text-muted-foreground">
              <MapPin className="h-4 w-4 text-prism-magenta" strokeWidth={1.6} />
              场景
            </span>
            <span className="tnum text-[11px] text-muted-foreground">{scenes.length}</span>
          </div>
          <div className="mt-3 space-y-3">
            {scenes.length === 0 ? (
              <p className="text-[12px] text-muted-foreground">解析剧本后会出现场景列表。</p>
            ) : (
              scenes.map((scene: ComicScene, index: number) => (
                <div key={`${scene.name}-${index}`} className="space-y-0.5">
                  <p className="text-[13px] text-foreground">
                    {scene.name || `场景 ${index + 1}`}
                  </p>
                  {scene.description ? (
                    <p className="break-words text-[12px] leading-relaxed text-muted-foreground">
                      {scene.description}
                    </p>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ComicSetupPanel;
