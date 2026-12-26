import * as THREE from 'three';

export interface ProceduralTexturePack {
  carbonMap: THREE.CanvasTexture;
  carbonBump: THREE.CanvasTexture;
  grilleMap: THREE.CanvasTexture;
  grilleAlpha: THREE.CanvasTexture;
  tireTreadBump: THREE.CanvasTexture;
  rotorMap: THREE.CanvasTexture;
  metallicFlakeBump: THREE.CanvasTexture;
  plateMap: THREE.CanvasTexture;
  dashScreenMap: THREE.CanvasTexture;
}

let cachedPack: ProceduralTexturePack | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function makeTex(
  canvas: HTMLCanvasElement,
  opts?: { repeat?: [number, number]; color?: boolean; anisotropy?: number },
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (opts?.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  if (opts?.color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = opts?.anisotropy ?? 4;
  tex.needsUpdate = true;
  return tex;
}

function buildCarbonTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const size = 128;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const cell = 16;

  aCtx.fillStyle = '#14161b';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const shift = ((x / cell) + (y / cell)) % 2 === 0;
      const gA = aCtx.createLinearGradient(
        x,
        y,
        shift ? x + cell : x,
        shift ? y : y + cell,
      );
      gA.addColorStop(0, '#101216');
      gA.addColorStop(0.5, shift ? '#2c303a' : '#20232b');
      gA.addColorStop(1, '#101216');
      aCtx.fillStyle = gA;
      aCtx.fillRect(x, y, cell, cell);

      const gB = bCtx.createLinearGradient(
        x,
        y,
        shift ? x + cell : x,
        shift ? y : y + cell,
      );
      gB.addColorStop(0, '#222222');
      gB.addColorStop(0.5, shift ? '#dedede' : '#a8a8a8');
      gB.addColorStop(1, '#222222');
      bCtx.fillStyle = gB;
      bCtx.fillRect(x, y, cell, cell);
    }
  }

  return [
    makeTex(albedoC, { repeat: [6, 6], color: true }),
    makeTex(bumpC, { repeat: [6, 6] }),
  ];
}

function buildGrilleTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const size = 128;
  const [mapC, mCtx] = makeCanvas(size, size);
  const [alphaC, aCtx] = makeCanvas(size, size);

  mCtx.fillStyle = '#07080a';
  mCtx.fillRect(0, 0, size, size);
  aCtx.fillStyle = '#222222';
  aCtx.fillRect(0, 0, size, size);

  const drawHex = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  };

  mCtx.strokeStyle = '#363b47';
  mCtx.lineWidth = 3.2;
  aCtx.strokeStyle = '#ffffff';
  aCtx.lineWidth = 3.6;

  const r = 12;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < size / dy + 2; row++) {
    for (let col = -1; col < size / dx + 2; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
      drawHex(mCtx, cx, cy, r - 1.5);
      drawHex(aCtx, cx, cy, r - 1.5);
    }
  }

  return [
    makeTex(mapC, { repeat: [4, 2], color: true }),
    makeTex(alphaC, { repeat: [4, 2] }),
  ];
}

function buildTireTreadBump(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#b0b0b0';
  ctx.fillRect(0, 0, w, h);

  // Circumferential drainage grooves
  ctx.fillStyle = '#1a1a1a';
  for (const gy of [28, 52, 76, 100]) {
    ctx.fillRect(0, gy - 4, w, 8);
  }

  // Angled shoulder tread sipes
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 4;
  for (let x = -16; x < w + 16; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 12, 24);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 10, h);
    ctx.lineTo(x - 2, h - 24);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 4, 34);
    ctx.lineTo(x + 14, 48);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 12, 80);
    ctx.lineTo(x + 2, 94);
    ctx.stroke();
  }

  return makeTex(c, { repeat: [4, 1] });
}

function buildRotorMap(): THREE.CanvasTexture {
  const s = 256;
  const [c, ctx] = makeCanvas(s, s);
  const cx = s / 2;
  const cy = s / 2;

  ctx.fillStyle = '#6e737e';
  ctx.fillRect(0, 0, s, s);

  // Fine radial brushed lathe marks
  for (let r = 20; r < 126; r += 2) {
    const shade = 105 + Math.round(Math.sin(r * 0.9) * 18);
    ctx.strokeStyle = `rgb(${shade}, ${shade + 3}, ${shade + 9})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dark hat center
  ctx.fillStyle = '#24272f';
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.fill();

  // Cross-drilled ventilation holes & cooling slots
  for (let i = 0; i < 10; i++) {
    const baseAngle = (i / 10) * Math.PI * 2;
    ctx.strokeStyle = '#181a20';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(baseAngle) * 62, cy + Math.sin(baseAngle) * 62);
    ctx.lineTo(cx + Math.cos(baseAngle + 0.25) * 116, cy + Math.sin(baseAngle + 0.25) * 116);
    ctx.stroke();

    for (const rr of [68, 86, 104]) {
      const a = baseAngle + 0.34;
      ctx.fillStyle = '#101216';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 3.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return makeTex(c, { color: true });
}

function buildMetallicFlakeBump(): THREE.CanvasTexture {
  const s = 256;
  const [c, ctx] = makeCanvas(s, s);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, s, s);
  // Deterministic micro-flake pattern
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 6500; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const v = 90 + Math.floor(rand() * 110);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return makeTex(c, { repeat: [8, 8] });
}

function buildLicensePlateMap(): THREE.CanvasTexture {
  const w = 256;
  const h = 84;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#111319';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#e6192e';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Small blue/red side badge
  ctx.fillStyle = '#e6192e';
  ctx.fillRect(10, 10, 26, h - 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('3D', 23, 47);

  ctx.fillStyle = '#f4f4f5';
  ctx.font = '700 38px Rajdhani, Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('APEX·3D', w / 2 + 10, h / 2 + 2);

  const tex = makeTex(c, { color: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function buildDashScreenMap(): THREE.CanvasTexture {
  const w = 256;
  const h = 80;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = '#070a12';
  ctx.fillRect(0, 0, w, h);

  // Digital tachometer arc bar
  const grad = ctx.createLinearGradient(20, 0, 190, 0);
  grad.addColorStop(0, '#0ea5e9');
  grad.addColorStop(0.65, '#f59e0b');
  grad.addColorStop(1, '#ef4444');
  ctx.fillStyle = grad;
  ctx.fillRect(24, 18, 150, 8);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 28px Rajdhani, monospace';
  ctx.fillText('248', 24, 58);
  ctx.fillStyle = '#64748b';
  ctx.font = '600 12px Inter, sans-serif';
  ctx.fillText('KM/H', 74, 56);

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(198, 22, 34, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px Rajdhani, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('M4', 215, 45);

  const tex = makeTex(c, { color: true });
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function getProceduralTextures(): ProceduralTexturePack | null {
  if (typeof document === 'undefined') return null;
  if (cachedPack) return cachedPack;

  // Guard for headless test environments (jsdom) without a 2D canvas backend
  const probe = document.createElement('canvas');
  try {
    if (!probe.getContext('2d')) return null;
  } catch {
    return null;
  }

  const [carbonMap, carbonBump] = buildCarbonTextures();
  const [grilleMap, grilleAlpha] = buildGrilleTextures();
  const tireTreadBump = buildTireTreadBump();
  const rotorMap = buildRotorMap();
  const metallicFlakeBump = buildMetallicFlakeBump();
  const plateMap = buildLicensePlateMap();
  const dashScreenMap = buildDashScreenMap();

  cachedPack = {
    carbonMap,
    carbonBump,
    grilleMap,
    grilleAlpha,
    tireTreadBump,
    rotorMap,
    metallicFlakeBump,
    plateMap,
    dashScreenMap,
  };
  return cachedPack;
}
