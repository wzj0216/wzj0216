export interface RenderVideoOptions {
  frames: string[];
  duration: number;
  motion: string;
  width?: number;
  height?: number;
  fps?: number;
}

function pickMimeType(): string {
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  for (const candidate of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(candidate)) {
      return candidate;
    }
  }
  return 'video/webm';
}

async function loadFrameImage(src: string): Promise<HTMLImageElement | null> {
  try {
    const response = await fetch(src);
    if (!response.ok) return null;
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const image = await new Promise<HTMLImageElement | null>((resolve) => {
      const element = new window.Image();
      element.onload = () => resolve(element);
      element.onerror = () => resolve(null);
      element.src = objectUrl;
    });
    if (image) {
      image.dataset.objectUrl = objectUrl;
    } else {
      URL.revokeObjectURL(objectUrl);
    }
    return image;
  } catch {
    return null;
  }
}

function easeInOut(value: number): number {
  return value < 0.5 ? 2 * value * value : -1 + (4 - 2 * value) * value;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  scale: number,
  offsetX: number,
  offsetY: number,
): void {
  const baseScale = Math.max(width / image.width, height / image.height);
  const finalScale = baseScale * scale;
  const drawWidth = image.width * finalScale;
  const drawHeight = image.height * finalScale;
  const x = (width - drawWidth) / 2 + offsetX * width;
  const y = (height - drawHeight) / 2 + offsetY * height;
  ctx.drawImage(image, x, y, drawWidth, drawHeight);
}

function drawFallback(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  label: number,
): void {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, 'hsl(246 88% 22%)');
  gradient.addColorStop(0.5, 'hsl(242 36% 10%)');
  gradient.addColorStop(1, 'hsl(300 82% 24%)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(220, 232, 255, 0.72)';
  ctx.font = `${Math.round(width / 26)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(`FRAME ${label}`, width / 2, height / 2);
}

function drawProgressFrame(
  ctx: CanvasRenderingContext2D,
  images: Array<HTMLImageElement | null>,
  progress: number,
  width: number,
  height: number,
  motion: string,
): void {
  const count = Math.max(images.length, 1);
  const scaled = progress * count;
  const index = Math.min(Math.floor(scaled), count - 1);
  const localProgress = Math.min(scaled - index, 1);
  const eased = easeInOut(localProgress);
  const image = images[index] ?? images[0] ?? null;

  ctx.fillStyle = 'hsl(242 36% 5%)';
  ctx.fillRect(0, 0, width, height);
  if (!image) {
    drawFallback(ctx, width, height, index + 1);
    return;
  }

  const direction = index % 2 === 0 ? 1 : -1;
  let scale = 1.02;
  let offsetX = 0;
  let offsetY = 0;

  switch (motion) {
    case 'zoom-out':
      scale = 1.18 - 0.16 * eased;
      break;
    case 'pan-left':
      scale = 1.12;
      offsetX = 0.04 * (1 - 2 * eased) * direction;
      break;
    case 'pan-right':
      scale = 1.12;
      offsetX = -0.04 * (1 - 2 * eased) * direction;
      break;
    case 'tilt-up':
      scale = 1.12;
      offsetY = 0.03 * (1 - 2 * eased);
      break;
    case 'tilt-down':
      scale = 1.12;
      offsetY = -0.03 * (1 - 2 * eased);
      break;
    case 'static':
      scale = 1.02;
      break;
    default:
      scale = 1.02 + 0.13 * eased;
      offsetY = -0.01 * eased;
  }

  drawCover(ctx, image, width, height, scale, offsetX, offsetY);

  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    height * 0.2,
    width / 2,
    height / 2,
    height * 0.85,
  );
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  if (index < count - 1 && localProgress > 0.86) {
    const flash = (localProgress - 0.86) / 0.14;
    ctx.fillStyle = `rgba(4, 6, 14, ${0.55 * flash})`;
    ctx.fillRect(0, 0, width, height);
  }
}

export async function renderVideo(options: RenderVideoOptions): Promise<Blob> {
  const frames = options.frames.filter((frame) => Boolean(frame));
  if (!frames.length) throw new Error('缺少关键帧，无法合成视频');
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('当前浏览器不支持视频合成，请改用最新版 Chrome 或 Edge');
  }

  const width = options.width ?? 1280;
  const height = options.height ?? 720;
  const fps = options.fps ?? 30;
  const duration = Math.max(options.duration, 2);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('画布初始化失败');

  const images = await Promise.all(frames.map(loadFrameImage));

  try {
    const stream = canvas.captureStream(fps);
    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 6_000_000,
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    const stopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    recorder.start();
    const startedAt = performance.now();

    await new Promise<void>((resolve) => {
      const tick = () => {
        const elapsed = (performance.now() - startedAt) / 1000;
        const progress = Math.min(elapsed / duration, 1);
        drawProgressFrame(ctx, images, progress, width, height, options.motion);
        if (progress < 1) {
          window.requestAnimationFrame(tick);
        } else {
          resolve();
        }
      };
      tick();
    });

    recorder.stop();
    await stopped;

    if (!chunks.length) throw new Error('视频合成失败，未得到画面数据');
    return new Blob(chunks, { type: mimeType.split(';')[0] });
  } finally {
    images.forEach((image) => {
      if (image?.dataset.objectUrl) URL.revokeObjectURL(image.dataset.objectUrl);
    });
  }
}
