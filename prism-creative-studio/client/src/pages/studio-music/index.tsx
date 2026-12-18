import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Library } from 'lucide-react';
import { toast } from 'sonner';
import type { MusicMood, MusicSpec, MusicStyle, WorkDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import PageHeader from '@client/src/components/prism/PageHeader';
import WorkPreviewDialog from '@client/src/components/prism/WorkPreviewDialog';
import { useCreateWork, useWorks } from '@client/src/hooks/prism/usePrismData';
import { composeMusic } from '@client/src/lib/synth-music';
import { uploadToStorage } from '@client/src/lib/storage';
import { downloadBlob, safeFileName } from '@client/src/lib/download';
import { getErrorMessage } from '@client/src/lib/errors';
import MusicParamPanel from './MusicParamPanel';
import MusicStage from './MusicStage';
import MusicHistoryGrid from './MusicHistoryGrid';
import type { MusicResult } from './types';

const HISTORY_QUERY = { kind: 'music' as const, limit: 12 };

function randomSeed(): number {
  return Math.floor(Math.random() * 900000) + 100000;
}

const MusicStudioPage = () => {
  const [style, setStyle] = useState<MusicStyle>('synthwave');
  const [mood, setMood] = useState<MusicMood>('dreamy');
  const [tempo, setTempo] = useState<number>(110);
  const [duration, setDuration] = useState<number>(30);
  const [lyrics, setLyrics] = useState('');
  const [seed, setSeed] = useState<number>(randomSeed);

  const [result, setResult] = useState<MusicResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedWork, setSavedWork] = useState<WorkDto | null>(null);
  const [previewWork, setPreviewWork] = useState<WorkDto | null>(null);

  const resultUrlRef = useRef<string | null>(null);
  const createWork = useCreateWork();
  const history = useWorks(HISTORY_QUERY);

  const releaseResult = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  }, []);

  useEffect(() => releaseResult, [releaseResult]);

  const spec = useMemo<MusicSpec>(
    () => ({ style, mood, tempo, duration, lyrics: lyrics.trim(), seed }),
    [style, mood, tempo, duration, lyrics, seed],
  );

  const handleGenerate = async (): Promise<void> => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setProgressText(null);
    setSavedWork(null);
    try {
      const blob = await composeMusic(spec, (progress) => setProgressText(progress.message));
      releaseResult();
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResult({ blob, url, spec });
      toast.success('配乐生成完成，可试听与下载');
    } catch (caught) {
      setError(getErrorMessage(caught, '配乐生成失败，请调整参数后重试'));
      toast.error('配乐生成失败');
    } finally {
      setBusy(false);
      setProgressText(null);
    }
  };

  const handleSave = async (): Promise<void> => {
    if (!result || saving || savedWork) return;
    setSaving(true);
    try {
      const title = lyrics.trim() ? lyrics.trim().slice(0, 24) : `${result.spec.style} 配乐`;
      const file = new File(
        [result.blob],
        `prism-music-${safeFileName(title, 'score')}-${result.spec.seed}.wav`,
        { type: 'audio/wav' },
      );
      const stored = await uploadToStorage(file);
      const created = await createWork.mutateAsync({
        kind: 'music',
        title,
        prompt: lyrics.trim() || null,
        mediaUrl: stored.url,
        status: 'succeeded',
        payload: { music: result.spec, duration: result.spec.duration },
      });
      setSavedWork(created);
      toast.success('配乐已保存到作品库');
    } catch (caught) {
      toast.error(getErrorMessage(caught, '保存到作品库失败，请重试'));
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = (): void => {
    if (!result) {
      toast.error('还没有可下载的配乐');
      return;
    }
    const base = safeFileName(lyrics.trim().slice(0, 20), 'score');
    downloadBlob(result.blob, `prism-music-${base}-${result.spec.duration}s.wav`);
    toast.success('配乐已开始下载');
  };

  return (
    <div>
      <PageHeader
        title="音乐生成"
        description="按风格、情绪与歌词离线合成配乐：情绪定音阶、风格定音色，结果可试听、导出 WAV 并保存到作品库。"
        actions={
          <Button asChild size="sm" variant="outline" className="gap-2">
            <Link to="/library?kind=music">
              <Library className="h-4 w-4" />
              作品库
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <MusicParamPanel
          style={style}
          mood={mood}
          tempo={tempo}
          duration={duration}
          lyrics={lyrics}
          seed={seed}
          busy={busy}
          error={null}
          onStyleChange={setStyle}
          onMoodChange={setMood}
          onTempoChange={setTempo}
          onDurationChange={setDuration}
          onLyricsChange={setLyrics}
          onRandomSeed={() => setSeed(randomSeed())}
          onGenerate={() => void handleGenerate()}
        />

        <div className="min-w-0">
          <MusicStage
            result={result}
            busy={busy}
            progressText={progressText}
            error={error}
            saving={saving}
            savedWork={savedWork}
            onGenerate={() => void handleGenerate()}
            onDownload={handleDownload}
            onSave={() => void handleSave()}
            onOpenWork={() => savedWork && setPreviewWork(savedWork)}
          />
        </div>
      </div>

      <MusicHistoryGrid
        works={history.data}
        isLoading={history.isLoading}
        isError={history.isError}
        onRetry={() => void history.refetch()}
        onOpen={setPreviewWork}
      />

      <WorkPreviewDialog work={previewWork} onClose={() => setPreviewWork(null)} />
    </div>
  );
};

export default MusicStudioPage;
