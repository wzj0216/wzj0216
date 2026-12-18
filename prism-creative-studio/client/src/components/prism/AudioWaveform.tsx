import { useEffect, useRef, useState } from 'react';

const BUCKETS = 96;

interface AudioWaveformProps {
  url: string;
  seed?: number;
}

const AudioWaveform = ({ url, seed = 7 }: AudioWaveformProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [peaks, setPeaks] = useState<number[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    let closed = false;
    let audioCtx: AudioContext;
    try {
      audioCtx = new AudioContext();
    } catch {
      setPeaks(null);
      return;
    }
    const close = (): void => {
      if (closed) return;
      closed = true;
      void audioCtx.close();
    };
    setPeaks(null);
    fetch(url)
      .then((response) => response.arrayBuffer())
      .then((buffer) => audioCtx.decodeAudioData(buffer))
      .then((decoded) => {
        const data = decoded.getChannelData(0);
        const bucketSize = Math.max(1, Math.floor(data.length / BUCKETS));
        const next: number[] = [];
        for (let bucket = 0; bucket < BUCKETS; bucket += 1) {
          const start = bucket * bucketSize;
          const end = Math.min(data.length, start + bucketSize);
          let peak = 0;
          for (let index = start; index < end; index += 1) {
            const value = Math.abs(data[index]);
            if (value > peak) peak = value;
          }
          next.push(peak);
        }
        if (!cancelled) setPeaks(next);
      })
      .catch(() => {
        if (!cancelled) setPeaks(null);
      })
      .finally(close);
    return () => {
      cancelled = true;
      close();
    };
  }, [url]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !peaks || peaks.length === 0) return;
    const rootStyles = getComputedStyle(document.documentElement);
    const from = rootStyles.getPropertyValue('--prism-cyan').trim() || 'currentColor';
    const to = rootStyles.getPropertyValue('--prism-magenta').trim() || 'currentColor';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = canvas.clientWidth || 640;
    const height = canvas.clientHeight || 96;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, from);
    gradient.addColorStop(1, to);
    ctx.fillStyle = gradient;
    const gap = 2;
    const barWidth = Math.max(1, (width - gap * (peaks.length - 1)) / peaks.length);
    const maxPeak = peaks.reduce((max, value) => Math.max(max, value), 0.0001);
    peaks.forEach((value, index) => {
      const ratio = Math.max(0.06, value / maxPeak);
      const barHeight = ratio * (height - 8);
      ctx.fillRect(index * (barWidth + gap), (height - barHeight) / 2, barWidth, barHeight);
    });
  }, [peaks]);

  if (!peaks || peaks.length === 0) {
    return (
      <div aria-hidden className="flex h-24 items-center gap-1">
        {Array.from({ length: 48 }).map((_, index) => {
          const level =
            0.24 + Math.abs(Math.sin((index + 1) * ((seed % 17) + 3) * 0.37)) * 0.72;
          return (
            <span
              key={index}
              className="flex-1 rounded-full bg-prism-cyan/30"
              style={{ height: `${Math.round(level * 100)}%` }}
            />
          );
        })}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="生成音频的静态波形"
      className="h-24 w-full"
    />
  );
};

export default AudioWaveform;
