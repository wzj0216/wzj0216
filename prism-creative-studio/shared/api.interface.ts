/* PRISM 棱镜 — 前后端共享类型 */

export const PROJECT_KINDS = [
  'image',
  'video',
  'comic',
  'music',
  'voiceover',
  'novel',
  'mixed',
] as const;
export type ProjectKind = (typeof PROJECT_KINDS)[number];
export const isProjectKind = (v: string): v is ProjectKind =>
  (PROJECT_KINDS as readonly string[]).includes(v);

export const WORK_KINDS = [
  'image',
  'video',
  'comic',
  'music',
  'voiceover',
  'novel',
] as const;
export type WorkKind = (typeof WORK_KINDS)[number];
export const isWorkKind = (v: string): v is WorkKind =>
  (WORK_KINDS as readonly string[]).includes(v);

export const WORK_KIND_LABELS: Record<WorkKind, string> = {
  image: '图片',
  video: '视频',
  comic: '漫剧',
  music: '音乐',
  voiceover: '有声书',
  novel: '小说',
};

export const PROJECT_KIND_LABELS: Record<ProjectKind, string> = {
  ...WORK_KIND_LABELS,
  mixed: '综合',
};

export const PROJECT_STATUSES = ['draft', 'in_progress', 'completed', 'archived'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export const isProjectStatus = (v: string): v is ProjectStatus =>
  (PROJECT_STATUSES as readonly string[]).includes(v);
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  draft: '草稿',
  in_progress: '进行中',
  completed: '已完成',
  archived: '已归档',
};

export const WORK_STATUSES = ['generating', 'succeeded', 'failed'] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];
export const isWorkStatus = (v: string): v is WorkStatus =>
  (WORK_STATUSES as readonly string[]).includes(v);
export const WORK_STATUS_LABELS: Record<WorkStatus, string> = {
  generating: '生成中',
  succeeded: '已完成',
  failed: '失败',
};

export const RATIOS = ['1:1', '4:3', '3:4', '16:9', '9:16', '3:2', '2:3'] as const;
export type Ratio = (typeof RATIOS)[number];
export const isRatio = (v: string): v is Ratio => (RATIOS as readonly string[]).includes(v);

export const IMAGE_STYLES = [
  'cinematic',
  'illustration',
  'anime',
  '3d',
  'watercolor',
  'cyberpunk',
  'poster',
  'photography',
] as const;
export type ImageStyle = (typeof IMAGE_STYLES)[number];
export const IMAGE_STYLE_LABELS: Record<ImageStyle, string> = {
  cinematic: '电影感',
  illustration: '插画',
  anime: '日漫',
  '3d': '3D 渲染',
  watercolor: '水彩',
  cyberpunk: '赛博朋克',
  poster: '海报',
  photography: '写实摄影',
};
export const IMAGE_STYLE_PROMPTS: Record<ImageStyle, string> = {
  cinematic: '电影级布光，浅景深，35mm 镜头质感，高动态范围',
  illustration: '精致插画风格，干净线条，层次分明的高级配色',
  anime: '日式动画赛璐璐上色，清晰的阴影分层，富有表现力的构图',
  '3d': '3D 渲染质感，柔和全局光照，细腻材质，OCIO 级色彩',
  watercolor: '水彩晕染质感，留白透气，纸张纹理',
  cyberpunk: '赛博朋克霓虹氛围，青蓝与品红光源，湿润地面反射',
  poster: '平面海报设计，强对比构图，留足版式空间，视觉焦点集中',
  photography: '写实摄影，自然光，真实材质细节，浅景深人像质感',
};

export const CAMERA_MOVES = [
  'zoom-in',
  'zoom-out',
  'pan-left',
  'pan-right',
  'tilt-up',
  'tilt-down',
  'static',
] as const;
export type CameraMove = (typeof CAMERA_MOVES)[number];
export const CAMERA_MOVE_LABELS: Record<CameraMove, string> = {
  'zoom-in': '推近',
  'zoom-out': '拉远',
  'pan-left': '左移',
  'pan-right': '右移',
  'tilt-up': '上摇',
  'tilt-down': '下摇',
  static: '固定',
};

export const MUSIC_STYLES = ['synthwave', 'cinematic', 'lofi', 'ambient', 'chiptune', 'orchestral'] as const;
export type MusicStyle = (typeof MUSIC_STYLES)[number];
export const MUSIC_STYLE_LABELS: Record<MusicStyle, string> = {
  synthwave: '合成器浪潮',
  cinematic: '电影配乐',
  lofi: 'Lo-Fi 低保真',
  ambient: '氛围音乐',
  chiptune: '8-bit 芯片',
  orchestral: '管弦乐',
};

export const MUSIC_MOODS = ['uplifting', 'melancholic', 'dreamy', 'energetic', 'mysterious', 'calm'] as const;
export type MusicMood = (typeof MUSIC_MOODS)[number];
export const MUSIC_MOOD_LABELS: Record<MusicMood, string> = {
  uplifting: '昂扬',
  melancholic: '忧伤',
  dreamy: '梦幻',
  energetic: '激昂',
  mysterious: '神秘',
  calm: '宁静',
};

export const VOICE_OPTIONS = [
  { id: 'zh_female_qingxinnvsheng_mars_bigtts', label: '清新女声', gender: '女' },
  { id: 'zh_male_qingshuangnanda_mars_bigtts', label: '清朗男声', gender: '男' },
] as const;
export type VoiceOption = (typeof VOICE_OPTIONS)[number];
export const DEFAULT_VOICE_ID: string = VOICE_OPTIONS[0].id;

export const SPEED_OPTIONS = ['0.8', '1.0', '1.2', '1.5'] as const;

export const TEXT_ASSIST_MODES = ['continue', 'rewrite', 'outline', 'polish'] as const;
export type TextAssistMode = (typeof TEXT_ASSIST_MODES)[number];
export const TEXT_ASSIST_MODE_LABELS: Record<TextAssistMode, string> = {
  continue: 'AI 续写',
  rewrite: 'AI 改写',
  outline: '生成大纲',
  polish: '润色文字',
};

/* ---------- 数据结构 ---------- */

export interface ComicCharacter {
  name: string;
  description: string;
  appearance: string;
}

export interface ComicScene {
  name: string;
  description: string;
}

export interface ComicShot {
  index: number;
  shotSize: string;
  cameraMove: string;
  description: string;
  dialogue: string;
  duration: number;
  imageUrl?: string;
  videoUrl?: string;
}

export interface MusicSpec {
  style: MusicStyle;
  mood: MusicMood;
  tempo: number;
  duration: number;
  lyrics: string;
  seed: number;
}

export interface VoiceSpec {
  voiceType: string;
  speedRatio: string;
  text: string;
}

export interface WorkPayload {
  ratio?: string;
  style?: string;
  mode?: string;
  frames?: string[];
  shots?: ComicShot[];
  characters?: ComicCharacter[];
  scenes?: ComicScene[];
  script?: string;
  logline?: string;
  music?: MusicSpec;
  voice?: VoiceSpec;
  uploadIds?: string[];
  templateId?: string;
  duration?: number;
  cameraMove?: string;
  error?: string;
  sourceWorkId?: string;
}

export interface ProjectDto {
  id: string;
  name: string;
  description: string | null;
  kind: ProjectKind;
  status: ProjectStatus;
  coverUrl: string | null;
  workCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkDto {
  id: string;
  projectId: string | null;
  kind: WorkKind;
  title: string;
  prompt: string | null;
  status: WorkStatus;
  mediaUrl: string | null;
  thumbUrl: string | null;
  favorite: boolean;
  payload: WorkPayload;
  createdAt: string;
  updatedAt: string;
}

export interface UploadDto {
  id: string;
  name: string;
  mime: string | null;
  size: number | null;
  url: string;
  createdAt: string;
}

export interface ChapterDto {
  id: string;
  workId: string;
  position: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface OverviewStats {
  works: number;
  projects: number;
  images: number;
  videos: number;
  comics: number;
  music: number;
  voiceover: number;
  novel: number;
}

export interface OverviewDto {
  stats: OverviewStats;
  recent: WorkDto[];
  projects: ProjectDto[];
}

/* ---------- 请求 / 响应 ---------- */

export interface WorkListQuery {
  kind?: WorkKind;
  projectId?: string;
  keyword?: string;
  favorite?: boolean;
  limit?: number;
}

export interface WorkListResponse {
  items: WorkDto[];
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  kind?: ProjectKind;
  status?: ProjectStatus;
  coverUrl?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string | null;
  kind?: ProjectKind;
  status?: ProjectStatus;
  coverUrl?: string | null;
}

export interface CreateWorkRequest {
  kind: WorkKind;
  title: string;
  prompt?: string;
  mediaUrl?: string;
  thumbUrl?: string;
  projectId?: string | null;
  status?: WorkStatus;
  payload?: WorkPayload;
}

export interface UpdateWorkRequest {
  title?: string;
  projectId?: string | null;
  favorite?: boolean;
  mediaUrl?: string | null;
  thumbUrl?: string | null;
  status?: WorkStatus;
  payload?: WorkPayload;
}

export interface GenerateImageRequest {
  prompt: string;
  ratio: string;
  style?: string;
  mode: 'text' | 'image';
  referenceUploadIds?: string[];
  title?: string;
  projectId?: string | null;
  templateId?: string;
}

export interface GenerateFrameRequest {
  prompt: string;
  ratio: string;
  style?: string;
  referenceUploadIds?: string[];
}

export interface GenerateFrameResponse {
  imageUrl: string;
}

export interface GenerateVoiceRequest {
  text: string;
  voiceType: string;
  speedRatio: string;
  title: string;
  projectId?: string | null;
}

export interface TextAssistRequest {
  prompt: string;
}

export interface TextAssistResponse {
  content: string;
}

export interface GenerateComicRequest {
  story: string;
  title?: string;
  projectId?: string | null;
}

export interface GenerateShotImageRequest {
  workId: string;
  shotIndex: number;
  extraPrompt?: string;
}

export interface CreateUploadRequest {
  name: string;
  mime?: string;
  size?: number;
  url: string;
  filePath?: string;
  bucketId?: string;
}

export interface CreateChapterRequest {
  title?: string;
  content?: string;
}

export interface UpdateChapterRequest {
  title?: string;
  content?: string;
  position?: number;
}
