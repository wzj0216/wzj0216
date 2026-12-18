import { useMemo, useState } from 'react';
import { Image as ImageIcon, Loader2, Maximize2, Wand2 } from 'lucide-react';
import type { ComicShot } from '@shared/api.interface';
import { Image } from '@client/src/components/ui/image';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@client/src/components/ui/table';

interface BatchProgress {
  current: number;
  total: number;
}

function shotActionLabel(busy: boolean, hasImage: boolean): string {
  if (busy) return '生成中';
  return hasImage ? '重新生成' : '生成画面';
}

interface ShotTableProps {
  shots: ComicShot[];
  generatingIndex: number | null;
  batchIndex: number | null;
  batchProgress: BatchProgress | null;
  disabled: boolean;
  onGenerate: (index: number) => void;
}

const ShotTable = ({
  shots,
  generatingIndex,
  batchIndex,
  batchProgress,
  disabled,
  onGenerate,
}: ShotTableProps) => {
  const [preview, setPreview] = useState<ComicShot | null>(null);
  const generatedCount = useMemo(
    () => shots.filter((shot: ComicShot) => Boolean(shot.imageUrl)).length,
    [shots],
  );

  return (
    <section className="prism-glass rounded-xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-medium text-foreground">分镜表</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            共 {shots.length} 镜 · 已生成 {generatedCount} 镜 · 窄屏可横向滚动查看
          </p>
        </div>
        {batchProgress ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-status-progress/40 bg-status-progress/10 px-2.5 py-1 text-[12px] text-status-progress">
            <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.6} />
            第 {batchProgress.current}/{batchProgress.total} 镜
          </span>
        ) : null}
      </div>

      {shots.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border/70 px-4 py-8 text-center text-[12px] text-muted-foreground">
          还没有分镜数据，返回列表重新解析剧本。
        </p>
      ) : (
        <Table className="min-w-[900px]">
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="w-[64px] text-[11px] text-muted-foreground">镜号</TableHead>
              <TableHead className="w-[84px] text-[11px] text-muted-foreground">景别</TableHead>
              <TableHead className="w-[84px] text-[11px] text-muted-foreground">运镜</TableHead>
              <TableHead className="min-w-[220px] text-[11px] text-muted-foreground">
                画面描述
              </TableHead>
              <TableHead className="min-w-[160px] text-[11px] text-muted-foreground">台词</TableHead>
              <TableHead className="w-[56px] text-[11px] text-muted-foreground">时长</TableHead>
              <TableHead className="w-[132px] text-[11px] text-muted-foreground">画面</TableHead>
              <TableHead className="w-[116px] text-[11px] text-muted-foreground">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shots.map((shot: ComicShot, index: number) => {
              const busy = generatingIndex === index || batchIndex === index;
              const rowLocked =
                disabled || (generatingIndex !== null && generatingIndex !== index);
              return (
                <TableRow key={`${shot.index}-${index}`} className="border-border/50">
                  <TableCell className="tnum align-top text-[12px] text-foreground">
                    {shot.index}
                  </TableCell>
                  <TableCell className="align-top text-[12px] text-muted-foreground">
                    {shot.shotSize || '—'}
                  </TableCell>
                  <TableCell className="align-top text-[12px] text-muted-foreground">
                    {shot.cameraMove || '—'}
                  </TableCell>
                  <TableCell className="align-top">
                    <p className="max-w-[320px] whitespace-pre-wrap break-words text-[12px] leading-relaxed text-foreground/90">
                      {shot.description || '—'}
                    </p>
                  </TableCell>
                  <TableCell className="align-top">
                    <p className="max-w-[220px] whitespace-pre-wrap break-words text-[12px] leading-relaxed text-muted-foreground">
                      {shot.dialogue || '—'}
                    </p>
                  </TableCell>
                  <TableCell className="tnum align-top text-[12px] text-muted-foreground">
                    {shot.duration}s
                  </TableCell>
                  <TableCell className="align-top">
                    {shot.imageUrl ? (
                      <button
                        type="button"
                        onClick={() => setPreview(shot)}
                        aria-label={`放大第 ${shot.index} 镜画面`}
                        className="group/thumb relative block h-16 w-28 overflow-hidden rounded-md border border-border/60"
                      >
                        <Image
                          src={shot.imageUrl}
                          alt={`第 ${shot.index} 镜画面`}
                          className="h-full w-full object-cover transition duration-200 group-hover/thumb:scale-105"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover/thumb:bg-black/35 group-hover/thumb:opacity-100">
                          <Maximize2 className="h-4 w-4 text-white" strokeWidth={1.6} />
                        </span>
                      </button>
                    ) : busy ? (
                      <div
                        aria-label="画面生成中"
                        className="prism-shimmer h-16 w-28 rounded-md"
                      />
                    ) : (
                      <div className="flex h-16 w-28 items-center justify-center rounded-md border border-dashed border-border/70 text-muted-foreground">
                        <ImageIcon className="h-4 w-4" strokeWidth={1.6} />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="align-top">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      disabled={rowLocked}
                      onClick={() => onGenerate(index)}
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.6} />
                      ) : (
                        <Wand2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      )}
                      {shotActionLabel(busy, Boolean(shot.imageUrl))}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open: boolean) => {
          if (!open) setPreview(null);
        }}
      >
        <DialogContent className="max-w-4xl border-border/70 bg-card/95">
          <DialogTitle className="font-display text-[16px]">
            第 {preview?.index ?? ''} 镜 · {preview?.shotSize ?? ''}
          </DialogTitle>
          <DialogDescription className="sr-only">分镜画面大图</DialogDescription>
          {preview?.imageUrl ? (
            <Image
              src={preview.imageUrl}
              alt={`第 ${preview.index} 镜画面`}
              className="max-h-[70vh] w-full rounded-lg object-contain"
            />
          ) : null}
          {preview?.description ? (
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              {preview.description}
            </p>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default ShotTable;
