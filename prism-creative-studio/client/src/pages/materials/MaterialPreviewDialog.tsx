import { Copy, Download, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { UploadDto } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { Button } from '@client/src/components/ui/button';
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
import { formatBytes, formatDateTime, formatRelative } from '@client/src/lib/format';
import { getErrorMessage } from '@client/src/lib/errors';
import { useDeleteUpload } from '@client/src/hooks/prism/usePrismData';
import { copyLink } from './copy-link';
import { UniversalLink } from '@lark-apaas/client-toolkit/components/UniversalLink';

interface MaterialPreviewDialogProps {
  material: UploadDto | null;
  onClose: () => void;
}

const MaterialPreviewDialog = ({ material, onClose }: MaterialPreviewDialogProps) => {
  const deleteUpload = useDeleteUpload();

  if (!material) {
    return (
      <Dialog open={false} onOpenChange={onClose}>
        <DialogContent className="hidden" />
      </Dialog>
    );
  }

  const handleDelete = async () => {
    try {
      await deleteUpload.mutateAsync(material.id);
      toast.success('素材已删除');
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, '删除失败'));
    }
  };

  return (
    <Dialog open={Boolean(material)} onOpenChange={(open) => (!open ? onClose() : null)}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-border/70 bg-card/95">
        <DialogHeader>
          <DialogTitle className="font-display text-[18px] leading-snug">{material.name}</DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            {formatBytes(material.size)} · {formatDateTime(material.createdAt)} ·{' '}
            {formatRelative(material.createdAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-hidden rounded-lg border border-border/60 bg-black/40">
          <Image
            src={material.url}
            alt={material.name}
            className="mx-auto max-h-[58vh] w-auto max-w-full object-contain"
          />
        </div>

        <DialogFooter className="flex-wrap items-center gap-2 sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <UniversalLink to={material.url} download={material.name} target="_blank" rel="noreferrer">
                <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                下载
              </UniversalLink>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => void copyLink(material.url)}
            >
              <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
              复制链接
            </Button>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-status-failed hover:text-status-failed"
                disabled={deleteUpload.isPending}
              >
                {deleteUpload.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.6} />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                )}
                删除
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>删除这张素材？</AlertDialogTitle>
                <AlertDialogDescription>
                  删除后「{material.name}」将从素材库移除，已经引用它的作品不会被修改，但无法再次选用。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction onClick={() => void handleDelete()}>确认删除</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MaterialPreviewDialog;
