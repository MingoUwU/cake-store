import * as THREE from 'three';

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface CakeSideTextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const sideTextureCache = new Map<string, CakeSideTextureBundle>();
let cachedTopBump: THREE.CanvasTexture | null = null;
let cachedMarbleTex: THREE.CanvasTexture | null = null;
let cachedGoldPlaqueTex: THREE.CanvasTexture | null = null;

export function createCakeSideTextures(
  frostingColor: string,
  spongeColor: string,
  fillingColor: string,
  semiNaked: boolean,
  lowDetail = false
): CakeSideTextureBundle {
  const key = `${frostingColor}|${spongeColor}|${fillingColor}|${semiNaked ? 1 : 0}|${lowDetail ? 'm' : 'd'}`;
  const existing = sideTextureCache.get(key);
  if (existing) return existing;

  const w = lowDetail ? 512 : 1024;
  const h = lowDetail ? 256 : 512;
  const scale = lowDetail ? 0.5 : 1;
  const rand = seededRandom(42);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base fill
  ctx.fillStyle = semiNaked ? spongeColor : frostingColor;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Sponge is matte (~0.88), cream is satin-soft (~0.45), jam filling is wet-glossy (~0.18)
  rCtx.fillStyle = semiNaked ? '#e2e2e2' : '#707070';
  rCtx.fillRect(0, 0, w, h);

  if (semiNaked) {
    // Rich airy sponge pores & baked golden crumb texture (scaled for fast generation)
    const poreCount = lowDetail ? 1600 : 4800;
    for (let i = 0; i < poreCount; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = (0.8 + rand() * 2.5) * scale;
      ctx.fillStyle =
        rand() > 0.45 ? 'rgba(92, 50, 18, 0.24)' : 'rgba(255, 242, 210, 0.24)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = rand() > 0.5 ? '#484848' : '#b2b2b2';
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Two delicate horizontal berry compote & Chantilly cream seams inside each tier
    [h * 0.34, h * 0.67].forEach((seamY) => {
      const pad = 26 * scale;
      const seamGrad = ctx.createLinearGradient(0, seamY - pad, 0, seamY + pad);
      seamGrad.addColorStop(0, 'rgba(0,0,0,0)');
      seamGrad.addColorStop(0.28, frostingColor);
      seamGrad.addColorStop(0.46, fillingColor);
      seamGrad.addColorStop(0.56, fillingColor);
      seamGrad.addColorStop(0.75, frostingColor);
      seamGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = seamGrad;
      ctx.fillRect(0, seamY - pad, w, pad * 2);

      // Wet glossy specular seam in roughness map
      rCtx.fillStyle = '#2d2d2d';
      rCtx.fillRect(0, seamY - 9 * scale, w, 18 * scale);
    });

    // Translucent offset-spatula Chantilly veil over sponge
    for (let band = 0; band < 18; band++) {
      const yBase = (band / 18) * h;
      const opacity = band === 0 || band === 17 ? 0.94 : 0.44 + rand() * 0.46;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = frostingColor;
      const bandH = (22 + rand() * 26) * scale;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      const stepX = lowDetail ? 24 : 32;
      for (let x = 0; x <= w; x += stepX) {
        const wave = Math.sin((x / w) * Math.PI * 6 + band * 1.1) * 7 * scale;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.lineTo(w, yBase + bandH);
      ctx.lineTo(0, yBase + bandH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Sculpted thick Chantilly buttercream palette-knife swooshes
    const swooshCount = lowDetail ? 60 : 100;
    for (let i = 0; i < swooshCount; i++) {
      const x = rand() * w;
      const y = 16 * scale + rand() * (h - 32 * scale);
      const sw = (54 + rand() * 110) * scale;
      const sh = (16 + rand() * 24) * scale;
      const rot = (rand() - 0.5) * 0.16;

      ctx.save();
      ctx.globalAlpha = 0.78 + rand() * 0.2;
      ctx.fillStyle = frostingColor;
      ctx.beginPath();
      ctx.ellipse(x, y, sw * 0.5, sh * 0.5, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const bGrad = bCtx.createRadialGradient(x, y - sh * 0.18, 1, x, y, sw * 0.55);
      bGrad.addColorStop(0, '#f4f4f4');
      bGrad.addColorStop(0.62, '#b8b8b8');
      bGrad.addColorStop(1, 'rgba(128,128,128,0)');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.ellipse(x, y, sw * 0.55, sh * 0.55, rot, 0, Math.PI * 2);
      bCtx.fill();

      rCtx.fillStyle = '#6e6e6e';
      rCtx.beginPath();
      rCtx.ellipse(x, y, sw * 0.48, sh * 0.48, rot, 0, Math.PI * 2);
      rCtx.fill();
    }

    // Real Madagascar vanilla bean specks
    const speckCount = lowDetail ? 360 : 800;
    for (let i = 0; i < speckCount; i++) {
      ctx.fillStyle = 'rgba(38, 24, 14, 0.36)';
      ctx.fillRect(rand() * w, rand() * h, 1.5 * scale, 1.5 * scale);
    }
  } else {
    // Architectural luxury couture vertical fluted buttercream ribbing
    const flutes = lowDetail ? 64 : 96;
    const fluteW = w / flutes;
    for (let i = 0; i < flutes; i++) {
      const x = i * fluteW;
      const grad = bCtx.createLinearGradient(x, 0, x + fluteW, 0);
      grad.addColorStop(0, '#5a5a5a');
      grad.addColorStop(0.5, '#eaeaea');
      grad.addColorStop(1, '#5a5a5a');
      bCtx.fillStyle = grad;
      bCtx.fillRect(x, 0, fluteW, h);

      const cGrad = ctx.createLinearGradient(x, 0, x + fluteW, 0);
      cGrad.addColorStop(0, 'rgba(0,0,0,0.06)');
      cGrad.addColorStop(0.5, 'rgba(255,255,255,0.05)');
      cGrad.addColorStop(1, 'rgba(0,0,0,0.06)');
      ctx.fillStyle = cGrad;
      ctx.fillRect(x, 0, fluteW, h);
    }

    // Fine silky buttercream micro-grain
    const grainCount = lowDetail ? 180 : 380;
    for (let i = 0; i < grainCount; i++) {
      const x = rand() * w;
      const y = rand() * h;
      rCtx.fillStyle = rand() > 0.5 ? '#5c5c5c' : '#808080';
      rCtx.fillRect(x, y, (16 + rand() * 32) * scale, Math.max(1, 2 * scale));
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.repeat.set(2, 1);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.repeat.set(2, 1);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.repeat.set(2, 1);

  const bundle = { map, bumpMap, roughnessMap };
  // Keep cache bounded cleanly
  if (sideTextureCache.size > 18) {
    const oldestKey = sideTextureCache.keys().next().value;
    if (oldestKey) {
      const old = sideTextureCache.get(oldestKey);
      old?.map.dispose();
      old?.bumpMap.dispose();
      old?.roughnessMap.dispose();
      sideTextureCache.delete(oldestKey);
    }
  }
  sideTextureCache.set(key, bundle);
  return bundle;
}

export function createFrostingTopBump(): THREE.CanvasTexture {
  if (cachedTopBump) return cachedTopBump;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  ctx.strokeStyle = '#cfcfcf';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let t = 0; t < Math.PI * 16; t += 0.1) {
    const r = (t / (Math.PI * 16)) * (size * 0.48);
    const x = cx + Math.cos(t) * r;
    const y = cy + Math.sin(t) * r;
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  cachedTopBump = new THREE.CanvasTexture(canvas);
  return cachedTopBump;
}

export function createMarbleTexture(): THREE.CanvasTexture {
  if (cachedMarbleTex) return cachedMarbleTex;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(99);

  ctx.fillStyle = '#ece6dc';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle =
      i % 3 === 0 ? 'rgba(186, 152, 96, 0.3)' : 'rgba(128, 122, 118, 0.22)';
    ctx.lineWidth = 0.6 + rand() * 2.2;
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    for (let step = 0; step < 14; step++) {
      x += (rand() - 0.48) * 30;
      y += size / 14;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  cachedMarbleTex = tex;
  return tex;
}

export function createGoldPlaqueTexture(): THREE.CanvasTexture {
  if (cachedGoldPlaqueTex) return cachedGoldPlaqueTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 128);
  grad.addColorStop(0, '#c89e4e');
  grad.addColorStop(0.5, '#f0d28b');
  grad.addColorStop(1, '#b5873a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = 'rgba(42, 26, 8, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 108);

  ctx.fillStyle = '#241508';
  ctx.font = '600 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIỆM BÁNH CACAO', 128, 66);
  ctx.font = '500 16px sans-serif';
  ctx.fillText('0975 756 413', 128, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedGoldPlaqueTex = tex;
  return tex;
}
