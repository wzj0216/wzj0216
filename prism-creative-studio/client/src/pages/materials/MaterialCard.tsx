import { Link2, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { UploadDto } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { Button } from '@client/src/components/ui/button';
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
import { formatBytes, formatRelative } from '@client/src/lib/format';
import { getErrorMessage } from '@client/src/lib/errors';
import { useDeleteUpload } from '@client/src/hooks/prism/usePrismData';
import { copyLink } from './copy-link';

interface MaterialCardProps {
  material: UploadDto;
  onOpen: (material: UploadDto) => void;
}

const MaterialCard = ({ material, onOpen }: MaterialCardProps) => {
  const deleteUpload = useDeleteUpload();

  const handleDelete = async () => {
    try {
      await deleteUpload.mutateAsync(material.id);
      toast.success('素材已删除');
    } catch (error) {
      toast.error(getErrorMessage(error, '删除失败'));
    }
  };

  return (
    <div className="prism-glass group overflow-hidden rounded-xl transition duration-200 hover:-translate-y-0.5 hover:border-prism-cyan/40">
      <div className="relative aspect-square w-full overflow-hidden bg-muted/30">
        <button
          type="button"
          onClick={() => onOpen(material)}
          aria-label={`预览素材 ${material.name}`}
          className="block h-full w-full focus-visible:outline-none"
        >
          <Image
            src={material.url}
            alt={material.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </button>
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-end gap-1.5 opacity-0 transition duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
          <Button
            size="icon"
            variant="outline"
            aria-label={`复制链接 ${material.name}`}
            onClick={() => void copyLink(material.url)}
            className="h-8 w-8 border-white/20 bg-black/50 text-foreground backdrop-blur-sm hover:bg-black/70"
          >
            <Link2 className="h-3.5 w-3.5" strokeWidth={1.6} />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                aria-label={`删除素材 ${material.name}`}
                disabled={deleteUpload.isPending}
                className="h-8 w-8 border-white/20 bg-black/50 text-status-failed backdrop-blur-sm hover:bg-black/70 hover:text-status-failed"
              >
                {deleteUpload.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.6} />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                )}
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
        </div>
      </div>
      <div className="space-y-1 p-4">
        <p className="truncate text-[13px] font-medium text-foreground">{material.name}</p>
        <p className="tnum text-[11px] text-muted-foreground">
          {formatBytes(material.size)} · {formatRelative(material.createdAt)}
        </p>
      </div>
    </div>
  );
};

export default MaterialCard;
