import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Check, ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import type { UploadDto } from '@shared/api.interface';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Skeleton } from '@client/src/components/ui/skeleton';
import {
  useDeleteUpload,
  useUploadAssets,
  useUploads,
} from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';
import { Image } from '@client/src/components/ui/image';

interface UploadPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selected: string[];
  max?: number;
  onConfirm: (ids: string[]) => void;
}

const UploadPicker = ({ open, onOpenChange, selected, max = 5, onConfirm }: UploadPickerProps) => {
  const { data: uploads, isLoading, isError, refetch } = useUploads();
  const uploadAssets = useUploadAssets();
  const deleteUpload = useDeleteUpload();
  const inputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string[]>(selected);

  useEffect(() => {
    if (open) setPicked(selected);
  }, [open, selected]);

  const toggle = (upload: UploadDto) => {
    setPicked((prev) => {
      if (prev.includes(upload.id)) return prev.filter((id) => id !== upload.id);
      if (prev.length >= max) {
        toast.error(`最多选择 ${max} 张素材`);
        return prev;
      }
      return [...prev, upload.id];
    });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    const list = Array.from(files).filter((file) => file.type.startsWith('image/'));
    if (!list.length) {
      toast.error('请选择图片文件');
      return;
    }
    try {
      const created = await uploadAssets.mutateAsync(list);
      setPicked((prev) => {
        const merged = [...prev, ...created.map((item) => item.id)];
        return merged.slice(0, max);
      });
      toast.success(`已上传 ${created.length} 张素材`);
    } catch (error) {
      toast.error(getErrorMessage(error, '上传失败，请重试'));
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDelete = async (upload: UploadDto) => {
    try {
      await deleteUpload.mutateAsync(upload.id);
      setPicked((prev) => prev.filter((id) => id !== upload.id));
      toast.success('素材已删除');
    } catch (error) {
      toast.error(getErrorMessage(error, '删除失败'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl border-border/70 bg-card/95">
        <DialogHeader>
          <DialogTitle className="font-display text-[18px]">选择参考素材</DialogTitle>
          <DialogDescription className="text-[13px]">
            上传自己的图片，或从素材库挑选用作图生图、图生视频与分镜参考，最多 {max} 张。
          </DialogDescription>
        </DialogHeader>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => void handleFiles(event.target.files)}
        />

        <div className="flex items-center justify-between gap-3">
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => inputRef.current?.click()}
            disabled={uploadAssets.isPending}
          >
            {uploadAssets.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {uploadAssets.isPending ? '上传中' : '上传图片'}
          </Button>
          <span className="text-[12px] text-muted-foreground">已选 {picked.length} 张</span>
        </div>

        <div className="max-h-[46vh] overflow-y-auto pr-1">
          {isLoading ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="aspect-square w-full rounded-lg" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-[13px] text-muted-foreground">素材加载失败</p>
              <Button size="sm" variant="outline" onClick={() => void refetch()}>
                重试
              </Button>
            </div>
          ) : !uploads || uploads.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <ImagePlus className="h-7 w-7 text-muted-foreground" strokeWidth={1.6} />
              <p className="text-[13px] text-muted-foreground">还没有上传过图片，先上传一张开始创作</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {uploads.map((upload) => {
                const active = picked.includes(upload.id);
                return (
                  <div key={upload.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => toggle(upload)}
                      aria-pressed={active}
                      aria-label={`选择素材 ${upload.name}`}
                      className={`block w-full overflow-hidden rounded-lg border transition ${
                        active
                          ? 'border-prism-cyan ring-1 ring-prism-cyan/60'
                          : 'border-border/60 hover:border-prism-cyan/40'
                      }`}
                    >
                      <Image src={upload.url} alt={upload.name} className="aspect-square w-full object-cover" />
                      {active ? (
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-prism-cyan text-background">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      ) : null}
                    </button>
                    <button
                      type="button"
                      aria-label={`删除素材 ${upload.name}`}
                      onClick={() => void handleDelete(upload)}
                      className="absolute bottom-1.5 right-1.5 rounded-md bg-black/60 p-1 text-muted-foreground opacity-0 transition hover:text-status-failed group-hover:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            size="sm"
            onClick={() => {
              onConfirm(picked);
              onOpenChange(false);
            }}
          >
            使用这 {picked.length} 张
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadPicker;
