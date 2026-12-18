import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ImagePlus, Loader2, Search, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import type { UploadDto } from '@shared/api.interface';
import PageHeader from '@client/src/components/prism/PageHeader';
import EmptyState from '@client/src/components/prism/EmptyState';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Progress } from '@client/src/components/ui/progress';
import { Skeleton } from '@client/src/components/ui/skeleton';
import { getErrorMessage } from '@client/src/lib/errors';
import { useUploadAssets, useUploads } from '@client/src/hooks/prism/usePrismData';
import MaterialCard from './MaterialCard';
import MaterialPreviewDialog from './MaterialPreviewDialog';

interface UploadProgress {
  total: number;
  done: number;
}

const MaterialGridSkeleton = () => (
  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: 8 }).map((_, index) => (
      <div key={index} className="prism-glass overflow-hidden rounded-xl">
        <Skeleton className="aspect-square w-full rounded-none" />
        <div className="space-y-2 p-4">
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

const MaterialsPage = () => {
  const uploadsQuery = useUploads();
  const uploadAssets = useUploadAssets();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [keyword, setKeyword] = useState('');
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [active, setActive] = useState<UploadDto | null>(null);

  const materials = uploadsQuery.data ?? [];
  const uploading = Boolean(progress) || uploadAssets.isPending;

  const filtered = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    if (!text) return materials;
    return materials.filter((item) => item.name.toLowerCase().includes(text));
  }, [keyword, materials]);

  const percent = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  const openPicker = () => {
    inputRef.current?.click();
  };

  const handleFiles = async (files: File[]): Promise<void> => {
    const images = files.filter((file) => file.type.startsWith('image/'));
    if (!images.length) {
      toast.error('请选择图片文件', { description: '素材库只接受 PNG / JPG / WebP 等图片格式' });
      return;
    }
    setProgress({ total: images.length, done: 0 });
    for (let index = 0; index < images.length; index += 1) {
      const file = images[index];
      try {
        await uploadAssets.mutateAsync([file]);
        toast.success(`已上传 ${file.name}`);
      } catch (error) {
        toast.error(getErrorMessage(error, `${file.name} 上传失败`));
      }
      setProgress({ total: images.length, done: index + 1 });
    }
    setProgress(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length) void handleFiles(files);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    if (!dragging) setDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length) void handleFiles(files);
  };

  const uploadAction = (
    <>
      <Button size="sm" className="gap-1.5" onClick={openPicker} disabled={uploading}>
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.6} />
        ) : (
          <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
        )}
        上传图片
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        aria-hidden
        tabIndex={-1}
        className="hidden"
        onChange={handleFileChange}
      />
    </>
  );

  return (
    <div>
      <PageHeader
        title="素材库"
        description="上传自己的图片素材，用于图生图、视频关键帧与漫剧分镜参考；支持点击上传或直接把图片拖进页面。"
        actions={uploadAction}
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-2xl transition ${
          dragging ? 'ring-2 ring-prism-cyan/50' : 'ring-0'
        }`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.6}
            />
            <Input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="搜索素材文件名"
              aria-label="搜索素材文件名"
              className="h-9 pl-9"
            />
          </div>
          <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
            {keyword.trim() ? (
              <button
                type="button"
                onClick={() => setKeyword('')}
                className="inline-flex items-center gap-1 rounded-full border border-border/60 px-2 py-[2px] text-[11px] transition hover:text-foreground"
              >
                <X className="h-3 w-3" strokeWidth={1.6} />
                清除搜索
              </button>
            ) : null}
            <span className="tnum">共 {materials.length} 张素材</span>
          </div>
        </div>

        {progress ? (
          <div className="prism-glass mb-4 rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted-foreground">
              <span className="flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-prism-cyan" strokeWidth={1.6} />
                正在上传 {progress.done}/{progress.total}
              </span>
              <span className="tnum">{percent}%</span>
            </div>
            <Progress value={percent} className="mt-2 h-1.5" />
          </div>
        ) : null}

        {uploadsQuery.isLoading ? <MaterialGridSkeleton /> : null}

        {uploadsQuery.isError ? (
          <div className="prism-glass flex flex-wrap items-center justify-between gap-3 rounded-xl p-5">
            <p className="text-[13px] text-muted-foreground">
              {getErrorMessage(uploadsQuery.error, '素材列表读取失败')}
            </p>
            <Button variant="outline" size="sm" onClick={() => void uploadsQuery.refetch()}>
              重新加载
            </Button>
          </div>
        ) : null}

        {!uploadsQuery.isLoading && !uploadsQuery.isError && materials.length === 0 ? (
          <EmptyState
            icon={ImagePlus}
            title="素材库还是空的"
            description="上传的图片会作为参考图参与图生图、视频关键帧与漫剧分镜生成；同一张素材可以反复复用，不会损耗画质。"
            action={
              <Button size="sm" className="gap-1.5" onClick={openPicker}>
                <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                上传图片
              </Button>
            }
          />
        ) : null}

        {!uploadsQuery.isLoading && !uploadsQuery.isError && materials.length > 0 && filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="没有匹配的素材"
            description={`没有文件名包含「${keyword.trim()}」的素材，换个关键字或清除搜索。`}
            action={
              <Button variant="outline" size="sm" onClick={() => setKeyword('')}>
                清除搜索
              </Button>
            }
          />
        ) : null}

        {!uploadsQuery.isLoading && !uploadsQuery.isError && filtered.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((material) => (
              <MaterialCard key={material.id} material={material} onOpen={setActive} />
            ))}
          </div>
        ) : null}

        {dragging ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl border border-dashed border-prism-cyan/60 bg-background/70 backdrop-blur-sm">
            <p className="flex items-center gap-2 text-[13px] text-prism-cyan">
              <Upload className="h-4 w-4" strokeWidth={1.6} />
              松开即可上传图片素材
            </p>
          </div>
        ) : null}
      </div>

      <MaterialPreviewDialog material={active} onClose={() => setActive(null)} />
    </div>
  );
};

export default MaterialsPage;
