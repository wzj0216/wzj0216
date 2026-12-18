import type { CameraMove, ImageStyle, Ratio } from '@shared/api.interface';

export type VideoMode = 'text' | 'image';

export const VIDEO_DURATIONS = [4, 6, 8] as const;
export type VideoDuration = (typeof VIDEO_DURATIONS)[number];

export const VIDEO_FRAME_COUNTS = [2, 3, 4] as const;
export type VideoFrameCount = (typeof VIDEO_FRAME_COUNTS)[number];

export type FrameStatus = 'idle' | 'pending' | 'done' | 'error';

export interface FrameState {
  url: string | null;
  status: FrameStatus;
  error?: string;
}

export type VideoPhase = 'idle' | 'composing' | 'saving' | 'saved';

export interface VideoParams {
  mode: VideoMode;
  title: string;
  prompt: string;
  ratio: Ratio;
  style: ImageStyle;
  cameraMove: CameraMove;
  duration: VideoDuration;
  frameCount: VideoFrameCount;
}

export const DEFAULT_VIDEO_PARAMS: VideoParams = {
  mode: 'text',
  title: '',
  prompt: '',
  ratio: '16:9',
  style: 'cinematic',
  cameraMove: 'zoom-in',
  duration: 6,
  frameCount: 3,
};

export function createIdleFrames(count: number): FrameState[] {
  return Array.from({ length: count }, () => ({ url: null, status: 'idle' as const }));
}

export function toVideoDuration(value?: number): VideoDuration | undefined {
  return value === 4 || value === 6 || value === 8 ? value : undefined;
}

export function toVideoFrameCount(value?: number): VideoFrameCount | undefined {
  return value === 2 || value === 3 || value === 4 ? value : undefined;
}
