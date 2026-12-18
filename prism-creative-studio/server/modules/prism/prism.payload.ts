import {
  type ComicCharacter,
  type ComicScene,
  type ComicShot,
  type MusicSpec,
  type MusicMood,
  type MusicStyle,
  type VoiceSpec,
  type WorkPayload,
} from '@shared/api.interface';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

function readNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function toCharacters(value: unknown): ComicCharacter[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items: ComicCharacter[] = [];
  value.forEach((item: unknown) => {
    if (!isRecord(item)) return;
    const name = readString(item.name);
    if (!name) return;
    items.push({
      name,
      description: readString(item.description) ?? '',
      appearance: readString(item.appearance) ?? '',
    });
  });
  return items.length ? items : undefined;
}

function toScenes(value: unknown): ComicScene[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items: ComicScene[] = [];
  value.forEach((item: unknown, index: number) => {
    if (!isRecord(item)) return;
    items.push({
      name: readString(item.name) ?? `场景 ${index + 1}`,
      description: readString(item.description) ?? '',
    });
  });
  return items.length ? items : undefined;
}

export function toShots(value: unknown): ComicShot[] {
  if (!Array.isArray(value)) return [];
  const items: ComicShot[] = [];
  value.forEach((item: unknown, position: number) => {
    if (!isRecord(item)) return;
    items.push({
      index: readNumber(item.index) ?? position + 1,
      shotSize: readString(item.shotSize) ?? '中景',
      cameraMove: readString(item.cameraMove) ?? '固定',
      description: readString(item.description) ?? '',
      dialogue: typeof item.dialogue === 'string' ? item.dialogue : '',
      duration: readNumber(item.duration) ?? 3,
      imageUrl: readString(item.imageUrl),
      videoUrl: readString(item.videoUrl),
    });
  });
  return items;
}

function toMusic(value: unknown): MusicSpec | undefined {
  if (!isRecord(value)) return undefined;
  const style = readString(value.style);
  const mood = readString(value.mood);
  if (!style || !mood) return undefined;
  return {
    style: style as MusicStyle,
    mood: mood as MusicMood,
    tempo: readNumber(value.tempo) ?? 100,
    duration: readNumber(value.duration) ?? 30,
    lyrics: typeof value.lyrics === 'string' ? value.lyrics : '',
    seed: readNumber(value.seed) ?? 1,
  };
}

function toVoice(value: unknown): VoiceSpec | undefined {
  if (!isRecord(value)) return undefined;
  const voiceType = readString(value.voiceType);
  if (!voiceType) return undefined;
  return {
    voiceType,
    speedRatio: readString(value.speedRatio) ?? '1.0',
    text: typeof value.text === 'string' ? value.text : '',
  };
}

function toStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value.filter((item: unknown): item is string => typeof item === 'string');
  return items.length ? items : undefined;
}

export function toWorkPayload(value: unknown): WorkPayload {
  if (!isRecord(value)) return {};
  const payload: WorkPayload = {};
  const ratio = readString(value.ratio);
  if (ratio) payload.ratio = ratio;
  const style = readString(value.style);
  if (style) payload.style = style;
  const mode = readString(value.mode);
  if (mode) payload.mode = mode;
  const script = typeof value.script === 'string' ? value.script : undefined;
  if (script !== undefined) payload.script = script;
  const logline = readString(value.logline);
  if (logline) payload.logline = logline;
  const templateId = readString(value.templateId);
  if (templateId) payload.templateId = templateId;
  const error = readString(value.error);
  if (error) payload.error = error;
  const sourceWorkId = readString(value.sourceWorkId);
  if (sourceWorkId) payload.sourceWorkId = sourceWorkId;
  const cameraMove = readString(value.cameraMove);
  if (cameraMove) payload.cameraMove = cameraMove;
  const duration = readNumber(value.duration);
  if (duration !== undefined) payload.duration = duration;

  const frames = toStringArray(value.frames);
  if (frames) payload.frames = frames;
  const uploadIds = toStringArray(value.uploadIds);
  if (uploadIds) payload.uploadIds = uploadIds;
  const characters = toCharacters(value.characters);
  if (characters) payload.characters = characters;
  const scenes = toScenes(value.scenes);
  if (scenes) payload.scenes = scenes;
  const shots = toShots(value.shots);
  if (shots.length) payload.shots = shots;
  const music = toMusic(value.music);
  if (music) payload.music = music;
  const voice = toVoice(value.voice);
  if (voice) payload.voice = voice;
  return payload;
}

export function readStringField(value: unknown, key: string): string | null {
  if (!isRecord(value)) return null;
  const field = value[key];
  return typeof field === 'string' && field.length > 0 ? field : null;
}

export function readStringListField(value: unknown, key: string): string[] | null {
  if (!isRecord(value)) return null;
  const field = value[key];
  if (!Array.isArray(field)) return null;
  const items = field.filter((item: unknown): item is string => typeof item === 'string' && item.length > 0);
  return items.length ? items : null;
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (isRecord(error) && typeof error.message === 'string') return error.message;
  return '生成失败，请稍后重试';
}
