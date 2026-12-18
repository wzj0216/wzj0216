import {
  AudioLines,
  BookOpen,
  Clapperboard,
  Image as ImageIcon,
  Music2,
  Video,
  type LucideIcon,
} from 'lucide-react';
import type { ProjectStatus, WorkKind, WorkStatus } from '@shared/api.interface';

export interface KindMeta {
  label: string;
  icon: LucideIcon;
  gradient: string;
  tint: string;
}

export const KIND_META: Record<WorkKind, KindMeta> = {
  image: {
    label: '图片',
    icon: ImageIcon,
    gradient: 'from-prism-cyan/30 via-prism-indigo/15 to-prism-cyan/10',
    tint: 'text-prism-cyan',
  },
  video: {
    label: '视频',
    icon: Video,
    gradient: 'from-prism-indigo/30 via-prism-magenta/15 to-prism-indigo/10',
    tint: 'text-prism-indigo',
  },
  comic: {
    label: '漫剧',
    icon: Clapperboard,
    gradient: 'from-prism-magenta/30 via-prism-indigo/15 to-prism-cyan/10',
    tint: 'text-prism-magenta',
  },
  music: {
    label: '音乐',
    icon: Music2,
    gradient: 'from-prism-cyan/25 via-prism-magenta/20 to-prism-indigo/15',
    tint: 'text-prism-cyan',
  },
  voiceover: {
    label: '有声书',
    icon: AudioLines,
    gradient: 'from-prism-indigo/25 via-prism-cyan/20 to-prism-magenta/10',
    tint: 'text-prism-indigo',
  },
  novel: {
    label: '小说',
    icon: BookOpen,
    gradient: 'from-prism-magenta/20 via-prism-indigo/20 to-prism-cyan/10',
    tint: 'text-prism-magenta',
  },
};

export const WORK_STATUS_STYLES: Record<WorkStatus, string> = {
  generating: 'border-status-progress/40 bg-status-progress/10 text-status-progress',
  succeeded: 'border-status-done/40 bg-status-done/10 text-status-done',
  failed: 'border-status-failed/40 bg-status-failed/10 text-status-failed',
};

export const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  draft: 'border-status-draft/40 bg-status-draft/10 text-status-draft',
  in_progress: 'border-status-progress/40 bg-status-progress/10 text-status-progress',
  completed: 'border-status-done/40 bg-status-done/10 text-status-done',
  archived: 'border-status-archived/40 bg-status-archived/10 text-status-archived',
};

export const RATIO_ASPECT: Record<string, string> = {
  '1:1': 'aspect-square',
  '4:3': 'aspect-[4/3]',
  '3:4': 'aspect-[3/4]',
  '16:9': 'aspect-video',
  '9:16': 'aspect-[9/16]',
  '3:2': 'aspect-[3/2]',
  '2:3': 'aspect-[2/3]',
};

export function aspectOf(ratio?: string): string {
  return ratio ? RATIO_ASPECT[ratio] ?? 'aspect-square' : 'aspect-square';
}
