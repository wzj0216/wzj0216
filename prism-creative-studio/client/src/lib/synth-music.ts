import type { MusicMood, MusicSpec, MusicStyle } from '@shared/api.interface';

/**
 * PRISM 棱镜 — 离线算法作曲
 *
 * 平台没有音乐生成模型，这里用 Web Audio 的 OfflineAudioContext
 * 实时合成鼓组 / 低音 / 和声铺底 / 主旋律多轨，再手写 RIFF 头编码成
 * 16-bit PCM WAV。所有随机性来自 spec.seed（mulberry32），
 * 相同参数 + 相同种子可复现完全一致的音频。
 */

const SAMPLE_RATE = 44100;
const BEATS_PER_BAR = 4;

export interface ComposeOptions extends MusicSpec {
  /** 小节数，缺省时按 duration 与 BPM 推导 */
  bars?: number;
}

export type ComposePhase =
  | 'setup'
  | 'harmony'
  | 'rhythm'
  | 'melody'
  | 'render'
  | 'encode';

export interface ComposeProgress {
  phase: ComposePhase;
  message: string;
}

export type ComposeProgressHandler = (progress: ComposeProgress) => void;

type ScaleName =
  | 'major'
  | 'minor'
  | 'dorian'
  | 'pentatonic'
  | 'lydian'
  | 'harmonicMinor';

const SCALES: Record<ScaleName, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  pentatonic: [0, 2, 4, 7, 9],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
};

interface StyleProfile {
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  padWave: OscillatorType;
  padAttack: number;
  padRelease: number;
  padLevel: number;
  padDetune: number;
  leadLevel: number;
  leadGate: number;
  bassLevel: number;
  drumLevel: number;
  cutoff: number;
  useDelay: boolean;
  kickPattern: number[];
  snarePattern: number[];
  hatStep: number;
  bassSteps: number[];
  bassNoteBeats: number;
  leadNotesPerBar: number;
  swing: number;
}

/** 风格决定音色、节奏型与鼓组编排 */
const STYLE_PROFILES: Record<MusicStyle, StyleProfile> = {
  synthwave: {
    leadWave: 'sawtooth',
    bassWave: 'sawtooth',
    padWave: 'sawtooth',
    padAttack: 0.28,
    padRelease: 0.5,
    padLevel: 0.05,
    padDetune: 9,
    leadLevel: 0.15,
    leadGate: 0.85,
    bassLevel: 0.2,
    drumLevel: 0.9,
    cutoff: 2600,
    useDelay: true,
    kickPattern: [0, 1, 2, 3],
    snarePattern: [1, 3],
    hatStep: 0.5,
    bassSteps: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
    bassNoteBeats: 0.42,
    leadNotesPerBar: 6,
    swing: 0,
  },
  cinematic: {
    leadWave: 'sawtooth',
    bassWave: 'triangle',
    padWave: 'triangle',
    padAttack: 0.7,
    padRelease: 0.8,
    padLevel: 0.06,
    padDetune: 6,
    leadLevel: 0.15,
    leadGate: 0.92,
    bassLevel: 0.22,
    drumLevel: 0.85,
    cutoff: 3200,
    useDelay: false,
    kickPattern: [0, 2],
    snarePattern: [2],
    hatStep: 1,
    bassSteps: [0, 2],
    bassNoteBeats: 1.7,
    leadNotesPerBar: 4,
    swing: 0,
  },
  lofi: {
    leadWave: 'triangle',
    bassWave: 'sine',
    padWave: 'triangle',
    padAttack: 0.4,
    padRelease: 0.6,
    padLevel: 0.06,
    padDetune: 5,
    leadLevel: 0.13,
    leadGate: 0.8,
    bassLevel: 0.22,
    drumLevel: 0.7,
    cutoff: 1900,
    useDelay: true,
    kickPattern: [0, 2.5],
    snarePattern: [1, 3],
    hatStep: 0.5,
    bassSteps: [0, 1.5, 2.5],
    bassNoteBeats: 0.9,
    leadNotesPerBar: 5,
    swing: 0.09,
  },
  ambient: {
    leadWave: 'sine',
    bassWave: 'sine',
    padWave: 'sine',
    padAttack: 2.2,
    padRelease: 1.6,
    padLevel: 0.075,
    padDetune: 4,
    leadLevel: 0.11,
    leadGate: 0.95,
    bassLevel: 0.16,
    drumLevel: 0.3,
    cutoff: 1500,
    useDelay: true,
    kickPattern: [0],
    snarePattern: [],
    hatStep: 0,
    bassSteps: [0],
    bassNoteBeats: 3.6,
    leadNotesPerBar: 2,
    swing: 0,
  },
  chiptune: {
    leadWave: 'square',
    bassWave: 'square',
    padWave: 'square',
    padAttack: 0.01,
    padRelease: 0.05,
    padLevel: 0.028,
    padDetune: 0,
    leadLevel: 0.12,
    leadGate: 0.55,
    bassLevel: 0.17,
    drumLevel: 0.75,
    cutoff: 5200,
    useDelay: false,
    kickPattern: [0, 2],
    snarePattern: [1, 3],
    hatStep: 0.25,
    bassSteps: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
    bassNoteBeats: 0.4,
    leadNotesPerBar: 8,
    swing: 0,
  },
  orchestral: {
    leadWave: 'triangle',
    bassWave: 'triangle',
    padWave: 'triangle',
    padAttack: 0.9,
    padRelease: 1.1,
    padLevel: 0.065,
    padDetune: 7,
    leadLevel: 0.14,
    leadGate: 0.94,
    bassLevel: 0.22,
    drumLevel: 0.55,
    cutoff: 4200,
    useDelay: false,
    kickPattern: [0, 2],
    snarePattern: [],
    hatStep: 0,
    bassSteps: [0, 2],
    bassNoteBeats: 1.8,
    leadNotesPerBar: 4,
    swing: 0,
  },
};

interface MoodProfile {
  scale: ScaleName;
  energy: number;
  brightness: number;
  leadGain: number;
  padGain: number;
  drumGain: number;
  noteBias: number;
  restChance: number;
}

/** 情绪决定音阶、亮度与密度 */
const MOOD_PROFILES: Record<MusicMood, MoodProfile> = {
  uplifting: {
    scale: 'major',
    energy: 1.12,
    brightness: 1.25,
    leadGain: 1.05,
    padGain: 1,
    drumGain: 1.05,
    noteBias: 0,
    restChance: 0.08,
  },
  melancholic: {
    scale: 'minor',
    energy: 0.92,
    brightness: 0.8,
    leadGain: 0.95,
    padGain: 1.12,
    drumGain: 0.85,
    noteBias: -1,
    restChance: 0.16,
  },
  dreamy: {
    scale: 'lydian',
    energy: 0.86,
    brightness: 0.95,
    leadGain: 0.9,
    padGain: 1.25,
    drumGain: 0.6,
    noteBias: 1,
    restChance: 0.2,
  },
  energetic: {
    scale: 'pentatonic',
    energy: 1.28,
    brightness: 1.35,
    leadGain: 1.1,
    padGain: 0.9,
    drumGain: 1.25,
    noteBias: 0,
    restChance: 0.05,
  },
  mysterious: {
    scale: 'harmonicMinor',
    energy: 0.9,
    brightness: 0.72,
    leadGain: 0.95,
    padGain: 1.15,
    drumGain: 0.9,
    noteBias: -1,
    restChance: 0.18,
  },
  calm: {
    scale: 'pentatonic',
    energy: 0.8,
    brightness: 0.85,
    leadGain: 0.85,
    padGain: 1.2,
    drumGain: 0.55,
    noteBias: 0,
    restChance: 0.24,
  },
};

/** 每风格的和弦级数走向（按小节循环） */
const PROGRESSIONS: Record<MusicStyle, number[]> = {
  synthwave: [0, 5, 3, 4],
  cinematic: [0, 3, 5, 4],
  lofi: [0, 3, 4, 2],
  ambient: [0, 4, 2, 3],
  chiptune: [0, 4, 5, 3],
  orchestral: [0, 5, 3, 4],
};

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashText(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function scaleMidi(root: number, steps: number[], degree: number): number {
  const size = steps.length;
  const octaveOffset = Math.floor(degree / size);
  const index = ((degree % size) + size) % size;
  return root + octaveOffset * 12 + steps[index];
}

function normalizeSeed(seed: number): number {
  const safe = Number.isFinite(seed) ? Math.floor(seed) : 0;
  return (safe >>> 0) || 1;
}

function yieldFrame(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 16);
  });
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let index = 0; index < text.length; index += 1) {
    view.setUint8(offset + index, text.charCodeAt(index));
  }
}

/** 手写 16-bit PCM RIFF/WAVE 头 */
function encodeWav(channels: Float32Array[], sampleRate: number): ArrayBuffer {
  const channelCount = channels.length;
  const frameCount = channelCount > 0 ? channels[0].length : 0;
  const bytesPerSample = 2;
  const blockAlign = channelCount * bytesPerSample;
  const dataSize = frameCount * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channelCount, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let frame = 0; frame < frameCount; frame += 1) {
    for (let channel = 0; channel < channelCount; channel += 1) {
      const raw = clamp(channels[channel][frame], -1, 1);
      const scaled = raw < 0 ? raw * 0x8000 : raw * 0x7fff;
      view.setInt16(offset, Math.round(scaled), true);
      offset += bytesPerSample;
    }
  }
  return buffer;
}

function softLimit(channels: Float32Array[]): Float32Array[] {
  let peak = 0;
  channels.forEach((data) => {
    for (let index = 0; index < data.length; index += 1) {
      const value = Math.abs(data[index]);
      if (value > peak) peak = value;
    }
  });
  const gain = peak > 0.0001 ? Math.min(4, 0.92 / peak) : 1;
  return channels.map((data) => {
    const out = new Float32Array(data.length);
    for (let index = 0; index < data.length; index += 1) {
      out[index] = Math.tanh(data[index] * gain * 1.05) * 0.94;
    }
    return out;
  });
}

/**
 * 生成一段配乐并返回可播放的 WAV Blob。
 * 浏览器不支持 OfflineAudioContext 时抛错，交由 UI 展示失败原因。
 */
export async function composeMusic(
  spec: ComposeOptions,
  onProgress?: ComposeProgressHandler,
): Promise<Blob> {
  if (typeof OfflineAudioContext === 'undefined') {
    throw new Error('当前浏览器不支持离线音频渲染（OfflineAudioContext），请更换浏览器后重试。');
  }

  const tempo = clamp(Number(spec.tempo) || 100, 40, 200);
  const duration = clamp(Number(spec.duration) || 30, 4, 180);
  const seed = normalizeSeed(Number(spec.seed));
  const lyrics = typeof spec.lyrics === 'string' ? spec.lyrics.trim() : '';
  const style = STYLE_PROFILES[spec.style] ?? STYLE_PROFILES.cinematic;
  const mood = MOOD_PROFILES[spec.mood] ?? MOOD_PROFILES.dreamy;
  const steps = SCALES[mood.scale];
  const rootMidi = mood.scale === 'minor' || mood.scale === 'harmonicMinor' ? 57 : 60;

  const beat = 60 / tempo;
  const barDuration = beat * BEATS_PER_BAR;
  const maxBars = Math.max(1, Math.ceil(duration / barDuration));
  const requestedBars = Number(spec.bars);
  const totalBars =
    Number.isFinite(requestedBars) && requestedBars > 0
      ? Math.min(maxBars, Math.floor(requestedBars))
      : maxBars;

  const lyricHash = hashText(lyrics);
  const contour = (lyricHash % 5) - 2;
  const sectionCount = lyrics.length > 0 ? 2 + (lyricHash % 3) : 2;
  const progression = PROGRESSIONS[spec.style] ?? PROGRESSIONS.cinematic;
  const progressionForMood =
    spec.mood === 'uplifting' || spec.mood === 'energetic'
      ? [0, 4, 5, 3]
      : progression;

  onProgress?.({ phase: 'setup', message: '准备音源与音阶…' });

  const ctx = new OfflineAudioContext(2, Math.ceil(SAMPLE_RATE * duration), SAMPLE_RATE);
  const rng = mulberry32(seed);

  const master = ctx.createGain();
  master.gain.setValueAtTime(1, 0);
  master.connect(ctx.destination);

  const fadeLength = Math.min(0.6, duration * 0.25);
  const fadeStart = Math.max(0, duration - fadeLength);
  master.gain.setValueAtTime(1, fadeStart);
  master.gain.linearRampToValueAtTime(0.0001, duration);

  const leadBus = ctx.createGain();
  leadBus.gain.value = 1;
  leadBus.connect(master);

  if (style.useDelay) {
    const delay = ctx.createDelay(1);
    delay.delayTime.value = Math.min(0.6, beat * 0.5);
    const feedback = ctx.createGain();
    feedback.gain.value = 0.3;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    leadBus.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(master);
  }

  const noiseBuffer = ctx.createBuffer(1, Math.ceil(SAMPLE_RATE * 1.5), SAMPLE_RATE);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let index = 0; index < noiseData.length; index += 1) {
    noiseData[index] = rng() * 2 - 1;
  }

  const scheduleKick = (time: number, level: number): void => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.16);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, level), time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.3);
    osc.connect(gain);
    gain.connect(master);
    osc.start(time);
    osc.stop(time + 0.32);
  };

  const scheduleHat = (time: number, level: number, open: boolean): void => {
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 7000;
    const gain = ctx.createGain();
    const length = open ? 0.16 : 0.05;
    gain.gain.setValueAtTime(Math.max(0.0005, level), time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    source.connect(highpass);
    highpass.connect(gain);
    gain.connect(master);
    source.start(time);
    source.stop(time + length + 0.02);
  };

  const scheduleSnare = (time: number, level: number): void => {
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1800;
    bandpass.Q.value = 0.9;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.0005, level), time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
    source.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(master);
    source.start(time);
    source.stop(time + 0.2);

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(220, time);
    body.frequency.exponentialRampToValueAtTime(150, time + 0.12);
    bodyGain.gain.setValueAtTime(Math.max(0.0005, level * 0.5), time);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
    body.connect(bodyGain);
    bodyGain.connect(master);
    body.start(time);
    body.stop(time + 0.16);
  };

  const scheduleBass = (
    time: number,
    noteDuration: number,
    midi: number,
    level: number,
  ): void => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const frequency = midiToFreq(midi);
    osc.type = style.bassWave;
    osc.frequency.setValueAtTime(frequency, time);
    filter.type = 'lowpass';
    filter.frequency.value = clamp(900 * mood.brightness, 300, 4000);
    filter.Q.value = 0.8;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, level),
      time + 0.012,
    );
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, level * 0.7),
      time + Math.max(0.08, noteDuration * 0.7),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, time + noteDuration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(time);
    osc.stop(time + noteDuration + 0.03);
  };

  const schedulePad = (
    time: number,
    noteDuration: number,
    midis: number[],
    level: number,
  ): void => {
    const attack = Math.min(style.padAttack, Math.max(0.02, noteDuration * 0.5));
    const release = Math.min(style.padRelease, noteDuration * 0.6);
    midis.forEach((midi, index) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner();
      osc.type = style.padWave;
      osc.frequency.setValueAtTime(midiToFreq(midi), time);
      osc.detune.value = index % 2 === 0 ? -style.padDetune : style.padDetune;
      filter.type = 'lowpass';
      filter.frequency.value = clamp(
        1600 * mood.brightness,
        400,
        7000,
      );
      panner.pan.value = clamp((index - 1) * 0.3, -0.7, 0.7);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(Math.max(0.0005, level), time + attack);
      gain.gain.linearRampToValueAtTime(
        Math.max(0.0001, level * 0.72),
        time + Math.max(attack, noteDuration - release),
      );
      gain.gain.linearRampToValueAtTime(0.0001, time + noteDuration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(panner);
      panner.connect(master);
      osc.start(time);
      osc.stop(time + noteDuration + 0.05);
    });
  };

  const scheduleLead = (
    time: number,
    noteDuration: number,
    midi: number,
    level: number,
  ): void => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = style.leadWave;
    osc.frequency.setValueAtTime(midiToFreq(midi), time);
    filter.type = 'lowpass';
    filter.frequency.value = clamp(
      style.cutoff * mood.brightness,
      500,
      9000,
    );
    filter.Q.value = 0.7;
    const attack = Math.min(0.03, noteDuration * 0.2);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(
      Math.max(0.0005, level),
      time + attack,
    );
    gain.gain.linearRampToValueAtTime(
      Math.max(0.0001, level * 0.62),
      time + Math.max(attack, noteDuration * 0.75),
    );
    gain.gain.linearRampToValueAtTime(0.0001, time + noteDuration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(leadBus);
    osc.start(time);
    osc.stop(time + noteDuration + 0.04);
  };

  const stepTable = [-2, -1, -1, 0, 0, 1, 1, 2];
  const pickStep = (bias: number): number => {
    const base = stepTable[Math.floor(rng() * stepTable.length)];
    if (rng() < 0.35 && bias !== 0) return base + Math.sign(bias);
    return base;
  };

  onProgress?.({ phase: 'harmony', message: '编排和声与低音…' });
  await yieldFrame();

  const leadLow = 7 + mood.noteBias;
  const leadHigh = leadLow + steps.length;
  let leadDegree = leadLow + 3;

  for (let bar = 0; bar < totalBars; bar += 1) {
    const barStart = bar * barDuration;
    if (barStart >= duration - 0.08) break;

    const sectionIndex =
      sectionCount > 1
        ? Math.floor((bar * sectionCount) / totalBars)
        : 0;
    const lift =
      sectionCount > 1 ? sectionIndex / (sectionCount - 1) : 1;
    const density = mood.energy * (0.72 + lift * 0.45);
    const chordDegree =
      progressionForMood[bar % progressionForMood.length];
    const barLength = Math.min(barDuration, duration - barStart);

    const isMinorish =
      mood.scale === 'minor' || mood.scale === 'harmonicMinor';
    const seventh = bar % 4 === 3 && (isMinorish || spec.style === 'lofi');
    const chordDegrees = [
      chordDegree,
      chordDegree + 2,
      chordDegree + 4,
    ];
    if (seventh) chordDegrees.push(chordDegree + 6);
    const padMidis = chordDegrees.map((degree) =>
      scaleMidi(rootMidi, steps, degree),
    ) as number[];
    schedulePad(
      barStart,
      barLength,
      padMidis,
      style.padLevel * mood.padGain,
    );

    const bassMidi = scaleMidi(rootMidi, steps, chordDegree) - 24;
    style.bassSteps.forEach((offset) => {
      const time = barStart + offset * beat;
      if (time >= duration - 0.1) return;
      const stepGap = beat * (style.bassSteps[1] ?? 1);
      const noteLength = Math.min(
        style.bassNoteBeats * beat,
        Math.max(0.08, stepGap * 1.4),
      );
      const octaveLift =
        density > 1.05 && offset % 2 === 1 ? 12 : 0;
      scheduleBass(
        time,
        Math.max(0.06, noteLength),
        bassMidi + octaveLift,
        style.bassLevel *
          (offset === 0 ? 1.05 : 0.85) *
          clamp(density, 0.7, 1.2),
      );
    });

    onProgress?.({
      phase: 'rhythm',
      message: `铺设第 ${bar + 1} / ${totalBars} 小节鼓组…`,
    });

    const drumLevel = style.drumLevel * mood.drumGain;
    style.kickPattern.forEach((offset) => {
      const time = barStart + offset * beat;
      if (time >= duration - 0.08) return;
      scheduleKick(time, 0.5 * drumLevel);
    });
    if (style.snarePattern.length > 0 && (bar > 0 || sectionIndex > 0)) {
      style.snarePattern.forEach((offset) => {
        const time = barStart + offset * beat;
        if (time >= duration - 0.08) return;
        scheduleSnare(time, 0.24 * drumLevel);
      });
    }
    if (style.hatStep > 0) {
      const hatLevel = (0.08 + lift * 0.03) * drumLevel;
      for (let offset = 0; offset < BEATS_PER_BAR; offset += style.hatStep) {
        const swung =
          offset % 1 !== 0 ? offset + style.swing : offset;
        const time = barStart + swung * beat;
        if (time >= duration - 0.06) break;
        scheduleHat(
          time,
          offset % 1 === 0 ? hatLevel : hatLevel * 0.62,
          offset % 1 === 0 && style.hatStep >= 1,
        );
      }
    }

    if (bar === totalBars - 1 && duration - barStart > 0.8) {
      const crash = ctx.createBufferSource();
      const crashFilter = ctx.createBiquadFilter();
      const crashGain = ctx.createGain();
      crash.buffer = noiseBuffer;
      crashFilter.type = 'highpass';
      crashFilter.frequency.value = 5200;
      crashGain.gain.setValueAtTime(0.14 * drumLevel, barStart);
      crashGain.gain.exponentialRampToValueAtTime(
        0.0001,
        Math.min(duration, barStart + 0.9),
      );
      crash.connect(crashFilter);
      crashFilter.connect(crashGain);
      crashGain.connect(master);
      crash.start(barStart);
      crash.stop(Math.min(duration, barStart + 0.95));
    }

    onProgress?.({
      phase: 'melody',
      message: `书写第 ${bar + 1} / ${totalBars} 小节旋律…`,
    });

    const noteCount = Math.round(
      clamp(style.leadNotesPerBar * density, 2, 12),
    );
    const slot = BEATS_PER_BAR / noteCount;
    for (let note = 0; note < noteCount; note += 1) {
      const time = barStart + note * slot * beat;
      if (time >= duration - 0.12) break;
      if (note > 0 && rng() < mood.restChance) continue;
      leadDegree = clamp(
        leadDegree + pickStep(contour),
        leadLow,
        leadHigh,
      );
      const midi = scaleMidi(rootMidi, steps, leadDegree);
      const noteLength = Math.max(
        0.06,
        slot * beat * style.leadGate * (0.85 + lift * 0.15),
      );
      scheduleLead(
        time,
        noteLength,
        midi,
        style.leadLevel *
          mood.leadGain *
          (0.82 + lift * 0.22) *
          (density > 1.1 ? 1.05 : 1),
      );
    }
  }

  onProgress?.({ phase: 'render', message: '离线渲染音频…' });
  await yieldFrame();
  const rendered = await ctx.startRendering();

  onProgress?.({ phase: 'encode', message: '编码 WAV 文件…' });
  const channels: Float32Array[] = [];
  for (let channel = 0; channel < rendered.numberOfChannels; channel += 1) {
    channels.push(rendered.getChannelData(channel));
  }
  const normalized = softLimit(channels);
  const wav = encodeWav(normalized, SAMPLE_RATE);
  await yieldFrame();
  return new Blob([wav], { type: 'audio/wav' });
}
