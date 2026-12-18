import * as THREE from 'three';

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createCakeSideTextures(
  frostingColor: string,
  spongeColor: string,
  fillingColor: string,
  semiNaked: boolean
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 512;
  const h = 512;
  const rand = seededRandom(42);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base fill
  ctx.fillStyle = semiNaked ? spongeColor : frostingColor;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  if (semiNaked) {
    // Realistic airy sponge pores & baked crumb grain
    for (let i = 0; i < 4200; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 0.8 + rand() * 2.4;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(92, 52, 20, 0.22)' : 'rgba(255, 240, 205, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = rand() > 0.5 ? '#545454' : '#a8a8a8';
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Center jam / compote & cream filling seam line horizontally across middle of each tier
    const seamY = h * 0.5;
    const seamGrad = ctx.createLinearGradient(0, seamY - 38, 0, seamY + 38);
    seamGrad.addColorStop(0, 'rgba(0,0,0,0)');
    seamGrad.addColorStop(0.28, frostingColor);
    seamGrad.addColorStop(0.45, fillingColor);
    seamGrad.addColorStop(0.58, fillingColor);
    seamGrad.addColorStop(0.75, frostingColor);
    seamGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = seamGrad;
    ctx.fillRect(0, seamY - 38, w, 76);

    // Semi-naked offset-spatula Chantilly cream swipes covering ~78% of sponge
    for (let band = 0; band < 18; band++) {
      const yBase = (band / 18) * h;
      const opacity = band === 0 || band === 17 ? 0.92 : 0.48 + rand() * 0.44;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = frostingColor;
      const bandH = 22 + rand() * 26;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= w; x += 32) {
        const wave = Math.sin((x / w) * Math.PI * 4 + band * 1.1) * 7;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.lineTo(w, yBase + bandH);
      ctx.lineTo(0, yBase + bandH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Thick hand-swirled cream spatula ridges for realistic bump depth
    for (let i = 0; i < 65; i++) {
      const x = rand() * w;
      const y = 18 + rand() * (h - 36);
      const sw = 44 + rand() * 88;
      const sh = 14 + rand() * 22;

      ctx.save();
      ctx.globalAlpha = 0.72 + rand() * 0.24;
      ctx.fillStyle = frostingColor;
      ctx.beginPath();
      ctx.ellipse(x, y, sw * 0.5, sh * 0.5, (rand() - 0.5) * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Raised cream ridge in bump map
      const bGrad = bCtx.createRadialGradient(x, y - sh * 0.15, 2, x, y, sw * 0.55);
      bGrad.addColorStop(0, '#ededed');
      bGrad.addColorStop(0.65, '#b6b6b6');
      bGrad.addColorStop(1, 'rgba(128,128,128,0)');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.ellipse(x, y, sw * 0.55, sh * 0.55, 0, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Tiny Madagascar vanilla bean specks
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = 'rgba(42, 28, 18, 0.35)';
      ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5);
    }
  } else {
    // Velvet Swiss meringue horizontal artisanal spatula ribbing
    for (let y = 0; y < h; y += 6) {
      const wave = Math.sin(y * 0.19) * 14;
      const lum = Math.round(128 + wave);
      bCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
      bCtx.fillRect(0, y, w, 6);

      ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
      ctx.fillRect(0, y, w, 6);
    }

    // Fine delicate buttercream sheen variation
    for (let i = 0; i < 320; i++) {
      const x = rand() * w;
      const y = rand() * h;
      bCtx.fillStyle = rand() > 0.5 ? 'rgba(220,220,220,0.16)' : 'rgba(90,90,90,0.14)';
      bCtx.fillRect(x, y, 28 + rand() * 64, 2 + rand() * 3);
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

  return { map, bumpMap };
}

export function createFrostingTopBump(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  // Concentric offset-spatula spiral swirls on top of cake
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let t = 0; t < Math.PI * 16; t += 0.08) {
    const r = (t / (Math.PI * 16)) * (size * 0.48);
    const x = cx + Math.cos(t) * r;
    const y = cy + Math.sin(t) * r;
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createMarbleTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(99);

  ctx.fillStyle = '#ece6dc';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(176, 152, 114, 0.25)' : 'rgba(128, 122, 118, 0.22)';
    ctx.lineWidth = 0.8 + rand() * 3.2;
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    for (let step = 0; step < 18; step++) {
      x += (rand() - 0.48) * 55;
      y += size / 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
