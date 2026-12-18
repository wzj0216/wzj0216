import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Film,
  FileText,
  Loader2,
  Pencil,
  Trash2,
  Wand2,
} from 'lucide-react';
import type { ComicCharacter, ComicScene, ComicShot } from '@shared/api.interface';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Skeleton } from '@client/src/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@client/src/components/ui/alert-dialog';
import StatusBadge from '@client/src/components/prism/StatusBadge';
import EmptyState from '@client/src/components/prism/EmptyState';
import {
  useDeleteWork,
  useGenerateShotImage,
  useUpdateWork,
  useWork,
} from '@client/src/hooks/prism/usePrismData';
import { downloadBlob, downloadText, safeFileName } from '@client/src/lib/download';
import { getErrorMessage } from '@client/src/lib/errors';
import { renderVideo } from '@client/src/lib/render-video';
import { uploadToStorage } from '@client/src/lib/storage';
import ComicStage from './ComicStage';
import ComicSetupPanel from './ComicSetupPanel';
import ShotTable from './ShotTable';
import { buildComicScript } from './export-script';

interface BatchProgress {
  current: number;
  total: number;
}

const ComicDetailSkeleton = () => (
  <div className="space-y-6">
    <div className="space-y-3">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-80" />
    </div>
    <Skeleton className="h-64 w-full rounded-xl" />
    <div className="grid gap-4 lg:grid-cols-3">
      <Skeleton className="h-72 rounded-xl lg:col-span-2" />
      <Skeleton className="h-72 rounded-xl" />
    </div>
    <Skeleton className="h-80 w-full rounded-xl" />
  </div>
);

const ComicDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const query = useWork(id ?? null);
  const work = query.data;

  const generateShot = useGenerateShotImage();
  const updateWork = useUpdateWork();
  const deleteWork = useDeleteWork();

  const [singleIndex, setSingleIndex] = useState<number | null>(null);
  const [batch, setBatch] = useState<BatchProgress | null>(null);
  const [batchIndex, setBatchIndex] = useState<number | null>(null);
  const [composing, setComposing] = useState(false);
  const [composeProgress, setComposeProgress] = useState(0);
  const [composeStage, setComposeStage] = useState('');
  const [composedUrl, setComposedUrl] = useState<string | null>(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');

  const shots: ComicShot[] = useMemo(() => work?.payload.shots ?? [], [work]);
  const characters: ComicCharacter[] = useMemo(() => work?.payload.characters ?? [], [work]);
  const scenes: ComicScene[] = useMemo(() => work?.payload.scenes ?? [], [work]);
  const shotsWithImage = useMemo(
    () => shots.filter((shot: ComicShot) => Boolean(shot.imageUrl)),
    [shots],
  );

  const generatedCount = shotsWithImage.length;
  const remaining = shots.length - generatedCount;
  const mediaUrl = composedUrl ?? work?.mediaUrl ?? null;

  const clipDuration = useMemo(() => {
    if (!shotsWithImage.length) return 0;
    const total = shotsWithImage.reduce(
      (sum: number, shot: ComicShot) =>
        sum + (Number.isFinite(shot.duration) && shot.duration > 0 ? shot.duration : 4),
      0,
    );
    return Math.min(60, Math.max(6, Math.round(total)));
  }, [shotsWithImage]);

  useEffect(() => {
    if (!composing) return;
    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = (performance.now() - startedAt) / 1000;
      const planned = Math.max(clipDuration, 1);
      setComposeProgress(Math.min(92, Math.round((elapsed / planned) * 92)));
    }, 250);
    return () => window.clearInterval(timer);
  }, [composing, clipDuration]);

  const handleGenerateShot = async (index: number) => {
    if (!work || batch || composing) return;
    setSingleIndex(index);
    try {
      await generateShot.mutateAsync({ workId: work.id, shotIndex: index });
      toast.success(`第 ${shots[index]?.index ?? index + 1} 镜画面已生成`);
    } catch (error) {
      toast.error(getErrorMessage(error, '分镜画面生成失败'));
    } finally {
      setSingleIndex(null);
    }
  };

  const handleGenerateAll = async () => {
    if (!work || batch || composing) return;
    const pending = shots
      .map((shot: ComicShot, index: number) => ({ shot, index }))
      .filter((item: { shot: ComicShot; index: number }) => !item.shot.imageUrl);
    if (!pending.length) {
      toast.info('所有镜头都已有画面');
      return;
    }
    setBatch({ current: 0, total: pending.length });
    for (let position = 0; position < pending.length; position += 1) {
      const target = pending[position];
      setBatch({ current: position + 1, total: pending.length });
      setBatchIndex(target.index);
      try {
        await generateShot.mutateAsync({ workId: work.id, shotIndex: target.index });
      } catch (error) {
        toast.error(
          getErrorMessage(error, `第 ${target.shot.index} 镜生成失败，已中断逐镜生成`),
        );
        setBatch(null);
        setBatchIndex(null);
        return;
      }
    }
    setBatch(null);
    setBatchIndex(null);
    toast.success(`已补全 ${pending.length} 个镜头的画面`);
  };

  const handleCompose = async () => {
    if (!work || composing) return;
    if (!shotsWithImage.length) {
      toast.error('还没有已生成的分镜画面，至少生成 1 张再合成');
      return;
    }
    setComposing(true);
    setComposeProgress(0);
    setComposeStage('正在渲染分镜动画…');
    try {
      const frames: string[] = shotsWithImage.flatMap((shot: ComicShot) =>
        shot.imageUrl ? [shot.imageUrl] : [],
      );
      const blob = await renderVideo({
        frames,
        duration: clipDuration,
        motion: 'zoom-in',
      });
      setComposeStage('正在上传成片…');
      const file = new File([blob], `${safeFileName(work.title, 'comic')}-成片.webm`, {
        type: blob.type || 'video/webm',
      });
      const stored = await uploadToStorage(file);
      setComposeStage('正在保存到作品…');
      const updated = await updateWork.mutateAsync({
        id: work.id,
        body: {
          mediaUrl: stored.url,
          thumbUrl: shotsWithImage[0]?.imageUrl ?? work.thumbUrl ?? null,
          status: 'succeeded',
          payload: {
            ...work.payload,
            shots,
            duration: clipDuration,
            cameraMove: 'zoom-in',
          },
        },
      });
      setComposedUrl(updated.mediaUrl);
      setComposeProgress(100);
      toast.success('成片已合成并保存到作品');
    } catch (error) {
      toast.error(getErrorMessage(error, '成片合成失败'));
    } finally {
      setComposing(false);
      setComposeStage('');
    }
  };

  const handleDownload = async () => {
    if (!mediaUrl) return;
    try {
      const response = await fetch(mediaUrl);
      if (!response.ok) throw new Error('成片下载失败，请稍后重试');
      const blob = await response.blob();
      downloadBlob(
        blob,
        `${safeFileName(work?.title ?? '漫剧', 'comic')}-成片.webm`,
      );
      toast.success('成片已开始下载');
    } catch (error) {
      toast.error(getErrorMessage(error, '成片下载失败'));
    }
  };

  const handleExport = () => {
    if (!work) return;
    downloadText(
      buildComicScript(work),
      `${safeFileName(work.title, 'comic')}-分镜表.md`,
      'text/markdown',
    );
    toast.success('分镜表已导出');
  };

  const handleRename = async () => {
    if (!work) return;
    const next = titleDraft.trim();
    if (!next || next === work.title) {
      setRenameOpen(false);
      return;
    }
    try {
      await updateWork.mutateAsync({ id: work.id, body: { title: next } });
      toast.success('标题已更新');
      setRenameOpen(false);
    } catch (error) {
      toast.error(getErrorMessage(error, '重命名失败'));
    }
  };

  const handleDelete = async () => {
    if (!work) return;
    try {
      await deleteWork.mutateAsync(work.id);
      toast.success('作品已删除');
      navigate('/studio/comic');
    } catch (error) {
      toast.error(getErrorMessage(error, '删除失败'));
    }
  };

  if (query.isLoading) {
    return <ComicDetailSkeleton />;
  }

  if (query.isError || !work) {
    return (
      <EmptyState
        icon={Film}
        title="作品不存在或已删除"
        description="这部漫剧可能已被删除，或链接已失效。返回列表重新选择一部作品。"
        action={
          <Button asChild variant="outline" className="gap-2">
            <Link to="/studio/comic">
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              返回漫剧列表
            </Link>
          </Button>
        }
      />
    );
  }

  const batchRunning = batch !== null;
  const composeDisabled = composing || batchRunning || singleIndex !== null || generatedCount < 1;
  const batchDisabled =
    batchRunning || composing || singleIndex !== null || shots.length === 0 || remaining === 0;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link
          to="/studio/comic"
          className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          返回漫剧列表
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[24px] font-semibold leading-tight tracking-tight text-foreground">
                <span className="block max-w-full truncate">{work.title}</span>
              </h1>
              <button
                type="button"
                aria-label="修改作品标题"
                onClick={() => {
                  setTitleDraft(work.title);
                  setRenameOpen(true);
                }}
                className="rounded-md p-1 text-muted-foreground transition hover:bg-muted/40 hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
              <StatusBadge status={work.status} />
            </div>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              {shots.length} 个分镜 · 已生成 {generatedCount} 镜 · {characters.length} 个角色 ·{' '}
              {scenes.length} 个场景
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              className="gap-2"
              disabled={batchDisabled}
              onClick={handleGenerateAll}
              title={remaining === 0 ? '全部镜头都已有画面' : '串行生成所有未生成画面的镜头'}
            >
              {batchRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
              ) : (
                <Wand2 className="h-4 w-4" strokeWidth={1.6} />
              )}
              {batch ? `逐镜生成 ${batch.current}/${batch.total}` : '逐镜生成'}
            </Button>
            <Button
              variant="secondary"
              className="gap-2"
              disabled={composeDisabled}
              onClick={handleCompose}
            >
              {composing ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
              ) : (
                <Film className="h-4 w-4" strokeWidth={1.6} />
              )}
              {composing ? '合成中…' : '合成成片'}
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              disabled={shots.length === 0}
              onClick={handleExport}
            >
              <FileText className="h-4 w-4" strokeWidth={1.6} />
              导出分镜表
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="gap-2 text-status-failed hover:text-status-failed">
                  <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                  删除作品
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>删除这部漫剧？</AlertDialogTitle>
                  <AlertDialogDescription>
                    角色、分镜与成片记录会一并从资产库移除，此操作不可撤销。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    {deleteWork.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
                    ) : (
                      '确认删除'
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      <ComicStage
        work={work}
        mediaUrl={mediaUrl}
        generatedCount={generatedCount}
        totalShots={shots.length}
        clipDuration={clipDuration}
        composing={composing}
        progress={composeProgress}
        stage={composeStage}
        disabled={composeDisabled}
        onCompose={handleCompose}
        onDownload={handleDownload}
      />

      <ComicSetupPanel work={work} />

      <ShotTable
        shots={shots}
        generatingIndex={singleIndex}
        batchIndex={batchIndex}
        batchProgress={batch}
        disabled={batchRunning || composing}
        onGenerate={handleGenerateShot}
      />

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="max-w-md border-border/70 bg-card/95">
          <DialogHeader>
            <DialogTitle className="font-display text-[18px]">修改作品标题</DialogTitle>
            <DialogDescription>标题会同步到作品卡片与资产库。</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <label htmlFor="comic-title-input" className="text-[12px] text-muted-foreground">
              标题
            </label>
            <Input
              id="comic-title-input"
              value={titleDraft}
              maxLength={80}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setTitleDraft(event.target.value)}
              className="h-9"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleRename}
              disabled={!titleDraft.trim() || updateWork.isPending}
              className="gap-2"
            >
              {updateWork.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
              ) : null}
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ComicDetailPage;
