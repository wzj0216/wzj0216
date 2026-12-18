import {
  AudioLines,
  BookOpen,
  Clapperboard,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LayoutTemplate,
  Library,
  Music2,
  Sparkles,
  Video,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: '工作台',
    items: [{ to: '/', label: '概览', icon: LayoutDashboard, end: true }],
  },
  {
    label: '创作',
    items: [
      { to: '/studio/image', label: '图片创作', icon: ImageIcon },
      { to: '/studio/video', label: '视频创作', icon: Video },
      { to: '/studio/comic', label: 'AI 漫剧', icon: Clapperboard },
      { to: '/studio/music', label: '音乐生成', icon: Music2 },
      { to: '/studio/voiceover', label: '有声书配音', icon: AudioLines },
      { to: '/studio/novel', label: '小说创作', icon: BookOpen },
    ],
  },
  {
    label: '资源',
    items: [
      { to: '/templates', label: '创作模板', icon: LayoutTemplate },
      { to: '/materials', label: '素材库', icon: Layers },
      { to: '/library', label: '资产库', icon: Library },
      { to: '/projects', label: '项目管理', icon: FolderKanban },
    ],
  },
];

export const MODEL_READY_HINT = '5 项模型能力已接入';

export const BRAND_FALLBACK_ICON = Sparkles;
