import * as THREE from 'three';
import type { DecalType } from '../types/car';

export interface DecalTextureSet {
  topTexture: THREE.CanvasTexture | null;
  sideLeftTexture: THREE.CanvasTexture | null;
  sideRightTexture: THREE.CanvasTexture | null;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, w, h);
  return [canvas, ctx];
}

function makeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function contrastStroke(hex: string): string {
  const c = hex.replace('#', '');
  if (c.length !== 6) return '#111216';
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.55 ? '#0f1014' : '#f4f4f5';
}

function drawFlames(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  color: string,
): void {
  const accent = color.toLowerCase() === '#ff6a14' ? '#ffd21f' : '#ff6a14';
  const drawPass = (fill: string, scale: number, yShift: number) => {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    // Base edge on LEFT (front wheel arch) sweeping RIGHT (toward rear wheel arch)
    ctx.moveTo(0, h * 0.96);
    ctx.lineTo(0, h * 0.08);
    ctx.bezierCurveTo(w * 0.28, h * 0.02, w * 0.44, h * 0.24, w * (0.88 * scale), h * (0.19 + yShift));
    ctx.bezierCurveTo(w * 0.56, h * 0.3, w * 0.35, h * 0.32, w * 0.42, h * 0.42);
    ctx.bezierCurveTo(w * 0.64, h * 0.36, w * 0.78, h * 0.52, w * (0.96 * scale), h * (0.5 + yShift));
    ctx.bezierCurveTo(w * 0.66, h * 0.6, w * 0.38, h * 0.58, w * 0.46, h * 0.68);
    ctx.bezierCurveTo(w * 0.65, h * 0.66, w * 0.74, h * 0.84, w * (0.82 * scale), h * (0.86 + yShift));
    ctx.bezierCurveTo(w * 0.54, h * 0.92, w * 0.26, h * 0.96, 0, h * 0.96);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawPass('#b9111f', 1.0, 0);
  drawPass(accent, 0.84, 0.01);
  drawPass(color, 0.66, 0.02);
}

function drawSideCanvas(
  type: DecalType,
  color: string,
  numberText: string,
  customText: string,
  facingRight: boolean,
): HTMLCanvasElement | null {
  const hasGraphic = type !== 'none';
  const trimmedText = customText.trim().slice(0, 14);
  if (!hasGraphic && !trimmedText) return null;

  const w = 1024;
  const h = 384;
  const created = makeCanvas(w, h);
  if (!created) return null;
  const [canvas, ctx] = created;
  const stroke = contrastStroke(color);

  if (hasGraphic) {
    ctx.save();
    if (!facingRight) {
      // Mirror graphic direction so flames/chevrons always sweep toward the rear
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }

    if (type === 'stripes') {
      ctx.fillStyle = color;
      ctx.fillRect(0, h * 0.62, w, h * 0.14);
      ctx.fillRect(0, h * 0.8, w, h * 0.045);
      ctx.fillStyle = stroke;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(0, h * 0.59, w, h * 0.02);
      ctx.globalAlpha = 1;
    } else if (type === 'flames') {
      drawFlames(ctx, w, h, color);
    } else if (type === 'racing-livery') {
      // Swept angular motorsport bands
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h * 0.92);
      ctx.lineTo(w * 0.64, h * 0.1);
      ctx.lineTo(w * 0.86, h * 0.1);
      ctx.lineTo(w * 0.4, h * 0.92);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e6192e';
      ctx.beginPath();
      ctx.moveTo(w * 0.04, h * 0.92);
      ctx.lineTo(w * 0.5, h * 0.1);
      ctx.lineTo(w * 0.6, h * 0.1);
      ctx.lineTo(w * 0.14, h * 0.92);
      ctx.closePath();
      ctx.fill();

      // Checkered accent strip at lower edge
      const sq = 22;
      for (let i = 0; i < 16; i++) {
        for (let r = 0; r < 2; r++) {
          ctx.fillStyle = (i + r) % 2 === 0 ? color : '#111216';
          ctx.fillRect(w * 0.52 + i * sq, h * 0.72 + r * sq, sq, sq);
        }
      }
    } else if (type === 'number') {
      // Classic roundel circle on door
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rad = h * 0.37;
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = stroke;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, rad - 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Draw crisp upright readable text & numbers (never mirrored!)
  const num = (numberText || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 3);
  if (type === 'number' && num) {
    ctx.save();
    ctx.fillStyle = stroke;
    ctx.font = '700 176px Rajdhani, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(num, w * 0.5, h * 0.52);
    ctx.restore();
  } else if (type === 'racing-livery' && num) {
    ctx.save();
    const bx = facingRight ? w * 0.28 : w * 0.72;
    ctx.fillStyle = '#0e1015';
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.fillRect(bx - 76, h * 0.16, 152, 130);
    ctx.strokeRect(bx - 76, h * 0.16, 152, 130);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 96px Rajdhani, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(num, bx, h * 0.34);
    ctx.restore();
  }

  if (trimmedText) {
    ctx.save();
    const ty = type === 'number' ? h * 0.91 : type === 'stripes' ? h * 0.42 : h * 0.84;
    const tx = type === 'number' ? w * 0.5 : w * 0.5;
    ctx.font = 'italic 700 74px Rajdhani, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(10, 11, 15, 0.88)';
    ctx.strokeText(trimmedText.toUpperCase(), tx, ty);
    ctx.fillStyle = type === 'number' ? '#f4f4f5' : color;
    ctx.fillText(trimmedText.toUpperCase(), tx, ty);
    ctx.restore();
  }

  return canvas;
}

function drawTopCanvas(
  type: DecalType,
  color: string,
  numberText: string,
): HTMLCanvasElement | null {
  if (type === 'none') return null;

  const w = 512;
  const h = 512;
  const created = makeCanvas(w, h);
  if (!created) return null;
  const [canvas, ctx] = created;
  const stroke = contrastStroke(color);

  if (type === 'stripes') {
    ctx.fillStyle = color;
    // Center dual racing stripes + thin flanking pinstripes
    ctx.fillRect(w * 0.24, 0, w * 0.22, h);
    ctx.fillRect(w * 0.54, 0, w * 0.22, h);
    ctx.fillRect(w * 0.17, 0, w * 0.032, h);
    ctx.fillRect(w * 0.798, 0, w * 0.032, h);
  } else if (type === 'flames') {
    // Symmetrical hood flames sweeping up from bottom edge (front)
    const accent = color.toLowerCase() === '#ff6a14' ? '#ffd21f' : '#ff6a14';
    const drawHoodTongue = (fill: string, len: number, widthScale: number) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h);
      ctx.lineTo(w * (0.5 - 0.42 * widthScale), h);
      ctx.bezierCurveTo(
        w * (0.12),
        h * 0.72,
        w * (0.28),
        h * (1 - 0.65 * len),
        w * (0.25),
        h * (1 - 0.9 * len),
      );
      ctx.bezierCurveTo(w * 0.36, h * 0.44, w * 0.42, h * 0.58, w * 0.5, h * (1 - 0.96 * len));
      ctx.bezierCurveTo(w * 0.58, h * 0.58, w * 0.64, h * 0.44, w * 0.75, h * (1 - 0.9 * len));
      ctx.bezierCurveTo(
        w * 0.72,
        h * (1 - 0.65 * len),
        w * 0.88,
        h * 0.72,
        w * (0.5 + 0.42 * widthScale),
        h,
      );
      ctx.closePath();
      ctx.fill();
    };
    drawHoodTongue('#b9111f', 1.0, 1.0);
    drawHoodTongue(accent, 0.82, 0.8);
    drawHoodTongue(color, 0.62, 0.58);
  } else if (type === 'racing-livery') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, 0);
    ctx.lineTo(w * 0.8, 0);
    ctx.lineTo(w * 0.64, h);
    ctx.lineTo(w * 0.36, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e6192e';
    ctx.fillRect(w * 0.46, 0, w * 0.08, h);
  } else if (type === 'number') {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const rad = w * 0.34;
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    const num = (numberText || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 3);
    if (num) {
      ctx.fillStyle = stroke;
      ctx.font = '700 184px Rajdhani, Segoe UI, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(num, cx, cy + 8);
    }
  }

  return canvas;
}

export function buildDecalTextures(
  type: DecalType,
  color: string,
  numberText: string,
  customText: string,
): DecalTextureSet {
  if (typeof document === 'undefined') {
    return { topTexture: null, sideLeftTexture: null, sideRightTexture: null };
  }
  const topCanvas = drawTopCanvas(type, color, numberText);
  const sideRightCanvas = drawSideCanvas(type, color, numberText, customText, true);
  const sideLeftCanvas = drawSideCanvas(type, color, numberText, customText, false);

  return {
    topTexture: topCanvas ? makeTexture(topCanvas) : null,
    sideRightTexture: sideRightCanvas ? makeTexture(sideRightCanvas) : null,
    sideLeftTexture: sideLeftCanvas ? makeTexture(sideLeftCanvas) : null,
  };
}

export function disposeDecalTextures(set: DecalTextureSet): void {
  set.topTexture?.dispose();
  set.sideLeftTexture?.dispose();
  set.sideRightTexture?.dispose();
}
