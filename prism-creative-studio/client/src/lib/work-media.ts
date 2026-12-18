import type { WorkDto } from '@shared/api.interface';

export function workCoverUrl(work: WorkDto): string | null {
  if (work.thumbUrl) return work.thumbUrl;
  if (work.mediaUrl) return work.mediaUrl;
  const frames = work.payload.frames;
  if (frames && frames.length) return frames[0];
  const shots = work.payload.shots;
  if (shots) {
    const withImage = shots.find((shot) => shot.imageUrl);
    if (withImage?.imageUrl) return withImage.imageUrl;
  }
  return null;
}

export function workFrames(work: WorkDto): string[] {
  return work.payload.frames ?? [];
}

export function workEditorRoute(work: WorkDto): string | null {
  if (work.kind === 'comic') return `/studio/comic/${work.id}`;
  if (work.kind === 'novel') return `/studio/novel/${work.id}`;
  return null;
}

export function workKindRoute(kind: string): string {
  switch (kind) {
    case 'image':
      return '/studio/image';
    case 'video':
      return '/studio/video';
    case 'comic':
      return '/studio/comic';
    case 'music':
      return '/studio/music';
    case 'voiceover':
      return '/studio/voiceover';
    case 'novel':
      return '/studio/novel';
    default:
      return '/library';
  }
}
