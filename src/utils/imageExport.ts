export function sanitizeFileName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'diecast-car';
}

export function triggerDataUrlDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function composeContactSheet(
  frames: { label: string; dataUrl: string }[],
  meta: { title: string; subtitle: string; details: string[] },
  transparent = false,
): Promise<string> {
  const cols = frames.length <= 4 ? 2 : 4;
  const rows = Math.ceil(frames.length / cols);
  const cellW = 560;
  const cellH = 340;
  const pad = 28;
  const headerH = 128;
  const width = cols * cellW + (cols + 1) * pad;
  const height = headerH + rows * cellH + (rows + 1) * pad + 24;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for contact sheet.');
  }

  if (!transparent) {
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#090a0e');
    bg.addColorStop(1, '#12151f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  }

  // Header strip
  ctx.fillStyle = '#e6192e';
  ctx.fillRect(pad, 36, 6, 64);

  ctx.fillStyle = transparent ? '#f4f4f5' : '#ffffff';
  ctx.font = '700 40px Rajdhani, Segoe UI, sans-serif';
  ctx.fillText(meta.title.toUpperCase(), pad + 24, 70);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 20px Inter, Segoe UI, sans-serif';
  ctx.fillText(meta.subtitle, pad + 24, 100);

  const rightText = meta.details.join('  •  ');
  ctx.font = '500 18px Inter, Segoe UI, sans-serif';
  const tw = ctx.measureText(rightText).width;
  ctx.fillStyle = '#d4d4d8';
  ctx.fillText(rightText, Math.max(pad + 24, width - pad - tw), 96);

  const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load captured frame'));
      img.src = src;
    });

  for (let i = 0; i < frames.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * (cellW + pad);
    const y = headerH + pad + row * (cellH + pad);

    if (!transparent) {
      ctx.fillStyle = '#0e1017';
      ctx.fillRect(x, y, cellW, cellH);
    }

    ctx.strokeStyle = transparent ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cellW, cellH);

    const img = await loadImage(frames[i].dataUrl);
    const scale = Math.min(cellW / img.width, cellH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = x + (cellW - drawW) / 2;
    const drawY = y + (cellH - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    // Label chip
    ctx.fillStyle = 'rgba(10, 11, 16, 0.78)';
    ctx.fillRect(x + 12, y + 12, 92, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 16px Inter, Segoe UI, sans-serif';
    ctx.fillText(frames[i].label, x + 24, y + 34);
  }

  return canvas.toDataURL('image/png');
}
