import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Library } from 'lucide-react';
import { toast } from 'sonner';
import { DEFAULT_VOICE_ID, type WorkDto } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import PageHeader from '@client/src/components/prism/PageHeader';
import WorkPreviewDialog from '@client/src/components/prism/WorkPreviewDialog';
import { useGenerateVoice, useWorks } from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import VoiceoverForm from './VoiceoverForm';
import VoiceoverStage from './VoiceoverStage';
import VoiceoverHistory from './VoiceoverHistory';

const HISTORY_QUERY = { kind: 'voiceover' as const, limit: 12 };

function fallbackTitle(text: string): string {
  const compact = text.replace(/\s+/g, '').trim();
  if (!compact) return '未命名配音';
  return compact.length > 20 ? `${compact.slice(0, 20)}…` : compact;
}

const VoiceoverStudioPage = () => {
  const [text, setText] = useState('');
  const [voiceType, setVoiceType] = useState<string>(DEFAULT_VOICE_ID);
  const [speedRatio, setSpeedRatio] = useState<string>('1.0');
  const [title, setTitle] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WorkDto | null>(null);
  const [previewWork, setPreviewWork] = useState<WorkDto | null>(null);

  const generate = useGenerateVoice();
  const history = useWorks(HISTORY_QUERY);

  const handleTextChange = (value: string): void => {
    setText(value);
    if (fieldError && value.trim()) setFieldError(null);
  };

  const handleGenerate = async (): Promise<void> => {
    const content = text.trim();
    if (!content) {
      setFieldError('请先粘贴要配音的文稿');
      return;
    }
    setFieldError(null);
    setError(null);
    try {
      const work = await generate.mutateAsync({
        text: content,
        voiceType,
        speedRatio,
        title: title.trim() || fallbackTitle(content),
      });
      setResult(work);
      toast.success('配音生成完成');
    } catch (caught) {
      const message = getErrorMessage(caught, '配音生成失败，请稍后重试');
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div>
      <PageHeader
        title="有声书与配音"
        description="把文稿转成旁白：选择音色与语速即可生成，可回听、下载，并作为有声书作品归档。"
        actions={
          <Button asChild size="sm" variant="outline" className="gap-2">
            <Link to="/library?kind=voiceover">
              <Library className="h-4 w-4" />
              作品库
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <VoiceoverForm
          text={text}
          onTextChange={handleTextChange}
          voiceType={voiceType}
          onVoiceTypeChange={setVoiceType}
          speedRatio={speedRatio}
          onSpeedRatioChange={setSpeedRatio}
          title={title}
          onTitleChange={setTitle}
          busy={generate.isPending}
          fieldError={fieldError}
          onGenerate={() => void handleGenerate()}
        />

        <div className="min-w-0">
          <VoiceoverStage
            work={result}
            busy={generate.isPending}
            error={error}
            onOpenWork={() => result && setPreviewWork(result)}
          />
        </div>
      </div>

      <VoiceoverHistory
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

export default VoiceoverStudioPage;
