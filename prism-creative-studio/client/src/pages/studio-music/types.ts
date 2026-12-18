import type { MusicSpec } from '@shared/api.interface';

export interface MusicResult {
  blob: Blob;
  url: string;
  spec: MusicSpec;
}
