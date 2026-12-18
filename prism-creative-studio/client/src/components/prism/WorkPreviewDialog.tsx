import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Copy,
  Download,
  ExternalLink,
  Heart,
  Loader2,
  Trash2,
} from 'lucide-react';
import type { WorkDto } from '@shared/api.interface';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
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
import { KIND_META } from '@client/src/lib/palette';
import { formatDateTime } from '@client/src/lib/format';
import { workCoverUrl, workEditorRoute, workFrames } from '@client/src/lib/work-media';
import { getErrorMessage } from '@client/src/lib/errors';
import {
  useDeleteWork,
  useProjects,
  useUpdateWork,
} from '@client/src/hooks/prism/usePrismData';
import StatusBadge from './StatusBadge';
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';
import { Image } from '@client/src/components/ui/image';

interface WorkPreviewDialogProps {
  work: WorkDto | null;
  onClose: () => void;
}

const NO_PROJECT = 'none';

const WorkPreviewDialog = ({ work, onClose }: WorkPreviewDialogProps) => {
  const navigate = useNavigate();
  const { data: projects } = useProjects();
  const updateWork = useUpdateWork();
  const deleteWork = useDeleteWork();
  const [title, setTitle] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTitle(work?.title ?? '');
    setCopied(false);
  }, [work]);

  const meta = work ? KIND_META[work.kind] : null;
  const cover = work ? workCoverUrl(work) : null;
  const frames = useMemo(() => (work ? workFrames(work) : []), [work]);
  const shots = useMemo(() => work?.payload.shots ?? [], [work]);
  const editorRoute = work ? workEditorRoute(work) : null;

  if (!work || !meta) {
    return (
      <Dialog open={false} onOpenChange={onClose}>
        <DialogContent className="hidden" />
      </Dialog>
    );
  }

  const handleCopyPrompt = async () => {
    if (!work.prompt) return;
    try {
      await navigator.clipboard.writeText(work.prompt);
      setCopied(true);
      toast.success('提示词已复制');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error('复制失败，请手动选择文本');
    }
  };

  const handleRename = async () => {
    const next = title.trim();
    if (!next || next === work.title) return;
    try {
      await updateWork.mutateAsync({ id: work.id, body: { title: next } });
      toast.success('标题已更新');
    } catch (error) {
      toast.error(getErrorMessage(error, '重命名失败'));
    }
  };

  const handleFavorite = async () => {
    try {
      await updateWork.mutateAsync({ id: work.id, body: { favorite: !work.favorite } });
      toast.success(work.favorite ? '已取消收藏' : '已加入收藏');
    } catch (error) {
      toast.error(getErrorMessage(error, '操作失败'));
    }
  };

  const handleMove = async (projectId: string) => {
    try {
      await updateWork.mutateAsync({
        id: work.id,
        body: { projectId: projectId === NO_PROJECT ? null : projectId },
      });
      toast.success('作品归属已更新');
    } catch (error) {
      toast.error(getErrorMessage(error, '移动失败'));
    }
  };

  const handleDelete = async () => {
    try {
      await deleteWork.mutateAsync(work.id);
      toast.success('作品已删除');
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, '删除失败'));
    }
  };

  const downloadUrl = work.mediaUrl ?? cover;
  const isAudio = work.kind === 'music' || work.kind === 'voiceover';

  return (
    <Dialog open={Boolean(work)} onOpenChange={(open) => (!open ? onClose() : null)}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto border-border/70 bg-card/95">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-full border border-border/70 px-2 py-0.5 text-[11px] ${meta.tint}`}>
              <meta.icon className="h-3 w-3" strokeWidth={1.6} />
              {meta.label}
            </span>
            <StatusBadge status={work.status} />
            {work.favorite ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-prism-magenta">
                <Heart className="h-3 w-3 fill-current" /> 已收藏
              </span>
            ) : null}
            <span className="text-[11px] text-muted-foreground">{formatDateTime(work.createdAt)}</span>
          </div>
          <DialogTitle className="font-display text-[18px] leading-snug">{work.title}</DialogTitle>
          <DialogDescription className="sr-only">作品详情与操作</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-border/60 bg-black/40">
            {work.kind === 'image' && cover ? (
              <Image src={cover} alt={work.title} className="mx-auto max-h-[52vh] w-auto max-w-full object-contain" />
            ) : null}

            {work.kind === 'video' && work.mediaUrl ? (
              <video src={work.mediaUrl} controls poster={cover ?? undefined} className="mx-auto max-h-[52vh] w-full" />
            ) : null}

            {work.kind === 'video' && !work.mediaUrl && frames.length > 0 ? (
              <div className="grid grid-cols-3 gap-0.5">
                {frames.map((frame, index) => (
                  <Image key={index} src={frame} alt={`关键帧 ${index + 1}`} className="aspect-video w-full object-cover" />
                ))}
              </div>
            ) : null}

            {work.kind === 'comic' && work.mediaUrl ? (
              <video src={work.mediaUrl} controls poster={cover ?? undefined} className="mx-auto max-h-[52vh] w-full" />
            ) : null}

            {work.kind === 'comic' && !work.mediaUrl && shots.length > 0 ? (
              <div className="grid max-h-[52vh] grid-cols-2 gap-0.5 overflow-y-auto sm:grid-cols-3">
                {shots.map((shot) => (
                  <div key={shot.index} className="relative aspect-video bg-muted/30">
                    {shot.imageUrl ? (
                      <Image src={shot.imageUrl} alt={`分镜 ${shot.index}`} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center px-2 text-center text-[11px] text-muted-foreground">
                        {shot.shotSize} · 未生成
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : null}

            {isAudio && work.mediaUrl ? (
              <div className={`flex flex-col items-center gap-4 bg-gradient-to-br ${meta.gradient} px-6 py-10`}>
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-black/30">
                  <meta.icon className={`h-7 w-7 ${meta.tint}`} strokeWidth={1.6} />
                </div>
                <audio src={work.mediaUrl} controls className="w-full max-w-md" />
              </div>
            ) : null}

            {work.kind === 'novel' ? (
              <div className={`bg-gradient-to-br ${meta.gradient} px-6 py-10 text-center`}>
                <meta.icon className={`mx-auto h-8 w-8 ${meta.tint}`} strokeWidth={1.6} />
                <p className="mt-3 text-[13px] text-muted-foreground">
                  {work.prompt ? work.prompt.slice(0, 120) : '长篇小说作品'}
                </p>
              </div>
            ) : null}

            {work.status === 'failed' ? (
              <p className="px-4 py-3 text-[12px] text-status-failed">
                {work.payload.error || '生成失败，可调整提示词后重新生成'}
              </p>
            ) : null}
          </div>

          {work.prompt ? (
            <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] text-muted-foreground">提示词</span>
                <Button size="sm" variant="ghost" className="h-7 gap-1 px-2 text-[12px]" onClick={handleCopyPrompt}>
                  <Copy className="h-3 w-3" />
                  {copied ? '已复制' : '复制'}
                </Button>
              </div>
              <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-foreground/90">
                {work.prompt}
              </p>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="work-title" className="text-[12px] text-muted-foreground">
                作品标题
              </label>
              <div className="flex gap-2">
                <Input
                  id="work-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="h-9"
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 shrink-0"
                  disabled={updateWork.isPending || !title.trim() || title.trim() === work.title}
                  onClick={handleRename}
                >
                  保存
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-[12px] text-muted-foreground">归属项目</span>
              <Select value={work.projectId ?? NO_PROJECT} onValueChange={handleMove}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="未归入项目" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_PROJECT}>未归入项目</SelectItem>
                  {(projects ?? []).map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-wrap items-center gap-2 sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" className="gap-1.5" onClick={handleFavorite} disabled={updateWork.isPending}>
              <Heart className={`h-3.5 w-3.5 ${work.favorite ? 'fill-current text-prism-magenta' : ''}`} />
              {work.favorite ? '取消收藏' : '收藏'}
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1.5 text-status-failed hover:text-status-failed">
                  <Trash2 className="h-3.5 w-3.5" />
                  删除
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>删除这个作品？</AlertDialogTitle>
                  <AlertDialogDescription>
                    删除后作品记录与参数将从资产库移除，此操作不可撤销。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    {deleteWork.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : '确认删除'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {editorRoute ? (
              <Button size="sm" className="gap-1.5" onClick={() => navigate(editorRoute)}>
                <ExternalLink className="h-3.5 w-3.5" />
                {work.kind === 'comic' ? '打开漫剧工作台' : '打开编辑器'}
              </Button>
            ) : null}
            {downloadUrl ? (
              <Button size="sm" variant="outline" className="gap-1.5" asChild>
                <UniversalLink to={downloadUrl} download target="_blank" rel="noreferrer">
                  <Download className="h-3.5 w-3.5" />
                  下载
                </UniversalLink>
              </Button>
            ) : null}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default WorkPreviewDialog;
