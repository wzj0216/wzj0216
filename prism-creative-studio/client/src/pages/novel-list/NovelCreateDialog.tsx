import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { BookPlus, Loader2 } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import {
  useCreateChapter,
  useCreateWork,
  useProjects,
} from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface NovelCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NO_PROJECT = 'none';

const NovelCreateDialog = ({ open, onOpenChange }: NovelCreateDialogProps) => {
  const navigate = useNavigate();
  const { data: projects } = useProjects();
  const createWork = useCreateWork();
  const createChapter = useCreateChapter();

  const [title, setTitle] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [outline, setOutline] = useState('');
  const [projectId, setProjectId] = useState(NO_PROJECT);
  const [titleError, setTitleError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setSynopsis('');
    setOutline('');
    setProjectId(NO_PROJECT);
    setTitleError('');
    setSubmitting(false);
  }, [open]);

  const handleSubmit = async (): Promise<void> => {
    const nextTitle = title.trim();
    if (!nextTitle) {
      setTitleError('请先给这部小说起个书名');
      return;
    }
    setTitleError('');
    setSubmitting(true);
    try {
      const work = await createWork.mutateAsync({
        kind: 'novel',
        title: nextTitle,
        prompt: synopsis.trim() || undefined,
        status: 'succeeded',
        payload: { script: outline.trim() },
        projectId: projectId === NO_PROJECT ? null : projectId,
      });
      try {
        await createChapter.mutateAsync({
          workId: work.id,
          title: '第一章',
          content: '',
        });
      } catch (error) {
        logger.error('创建第一章失败', error);
        toast.error(getErrorMessage(error, '第一章创建失败，可进入编辑器手动添加'));
      }
      toast.success('小说已创建，开始写第一章吧');
      onOpenChange(false);
      navigate(`/studio/novel/${work.id}`);
    } catch (error) {
      toast.error(getErrorMessage(error, '创建小说失败'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl border-border/70 bg-card/95">
        <DialogHeader>
          <DialogTitle className="font-display text-[18px]">新建小说</DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            先定下书名与一段设定，创建后会自动生成第一章，并进入编辑器。
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="novel-title" className="text-[12px] text-muted-foreground">
              书名 <span className="text-status-failed">*</span>
            </Label>
            <Input
              id="novel-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (titleError) setTitleError('');
              }}
              placeholder="例如：雾港来信"
              aria-invalid={Boolean(titleError)}
              className="h-9"
            />
            {titleError ? (
              <p className="text-[11px] text-status-failed">{titleError}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="novel-synopsis" className="text-[12px] text-muted-foreground">
              简介 / 设定
            </Label>
            <Textarea
              id="novel-synopsis"
              value={synopsis}
              onChange={(event) => setSynopsis(event.target.value)}
              placeholder="一句话故事、主角与世界观、想要的叙事视角与基调……"
              className="min-h-[88px] text-[13px] leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="novel-outline" className="text-[12px] text-muted-foreground">
              大纲 / 设定正文（可选）
            </Label>
            <Textarea
              id="novel-outline"
              value={outline}
              onChange={(event) => setOutline(event.target.value)}
              placeholder="分章大纲、人物小传或关键线索，AI 生成大纲时会参考这段内容。"
              className="min-h-[88px] text-[13px] leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] text-muted-foreground">归属项目</Label>
            <Select value={projectId} onValueChange={setProjectId}>
              <SelectTrigger className="h-9" aria-label="归属项目">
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

        <DialogFooter>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            取消
          </Button>
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => void handleSubmit()}
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <BookPlus className="h-3.5 w-3.5" />
            )}
            {submitting ? '创建中…' : '创建并开始写作'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NovelCreateDialog;
