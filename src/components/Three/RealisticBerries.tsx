import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

let cachedStrawberryTextures: {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} | null = null;

function getStrawberryTextures() {
  if (cachedStrawberryTextures) return cachedStrawberryTextures;
  const size = 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#c81c2c');
  grad.addColorStop(0.55, '#a80f20');
  grad.addColorStop(1, '#780814');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  // Achenes (tiny golden seeds in staggered rows)
  const rows = 14;
  const cols = 18;
  for (let r = 1; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = ((c + (r % 2) * 0.5) / cols) * size;
      const y = (r / rows) * size;
      ctx.fillStyle = 'rgba(72, 4, 12, 0.55)';
      ctx.beginPath();
      ctx.ellipse(x, y, 2.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e5be67';
      ctx.beginPath();
      ctx.ellipse(x, y + 0.5, 1.1, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = '#383838';
      bCtx.beginPath();
      bCtx.ellipse(x, y, 2.6, 3.8, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.fillStyle = '#d4d4d4';
      bCtx.beginPath();
      bCtx.ellipse(x, y + 0.4, 1.0, 1.8, 0, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  cachedStrawberryTextures = { map, bumpMap };
  return cachedStrawberryTextures;
}

let cachedStrawberryGeo: THREE.BufferGeometry | null = null;
function getStrawberryGeometry() {
  if (cachedStrawberryGeo) return cachedStrawberryGeo;
  const pts: THREE.Vector2[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = (t - 0.5) * 1.15;
    const r =
      Math.sin(Math.pow(t, 0.65) * Math.PI) *
      (0.46 + 0.14 * Math.sin(t * Math.PI * 0.9));
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.computeVertexNormals();
  cachedStrawberryGeo = geo;
  return cachedStrawberryGeo;
}

/** Single merged calyx + stem geometry (replaces 7 separate draw calls per strawberry) */
let cachedCalyxGeo: THREE.BufferGeometry | null = null;
function getStrawberryCalyxGeometry() {
  if (cachedCalyxGeo) return cachedCalyxGeo;
  const parts: THREE.BufferGeometry[] = [];
  const mat = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const g = new THREE.ConeGeometry(1, 1.4, 5);
    pos.set(Math.cos(angle) * 0.18, 0.5, Math.sin(angle) * 0.18);
    euler.set(0.35, -angle, 0.65);
    quat.setFromEuler(euler);
    scl.set(0.14, 0.03, 0.34);
    mat.compose(pos, quat, scl);
    g.applyMatrix4(mat);
    parts.push(g);
  }
  const stem = new THREE.CylinderGeometry(0.025, 0.038, 0.18, 6);
  stem.translate(0, 0.59, 0);
  parts.push(stem);

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  cachedCalyxGeo = merged;
  return cachedCalyxGeo;
}

const DRUPELET_OFFSETS: [number, number, number, number][] = (() => {
  const arr: [number, number, number, number][] = [];
  const rings = [
    { y: -0.34, r: 0.14, n: 5, s: 0.165 },
    { y: -0.14, r: 0.25, n: 7, s: 0.175 },
    { y: 0.08, r: 0.27, n: 8, s: 0.175 },
    { y: 0.28, r: 0.2, n: 6, s: 0.16 },
    { y: 0.43, r: 0.09, n: 4, s: 0.135 },
  ];
  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.n; i++) {
      const a = (i / ring.n) * Math.PI * 2 + ri * 0.45;
      arr.push([Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r, ring.s]);
    }
  });
  return arr;
})();

/** Single merged drupelet geometry (30 spheres -> 1 single draw call!) */
let cachedDrupeletGeo: THREE.BufferGeometry | null = null;
function getMergedDrupeletGeometry() {
  if (cachedDrupeletGeo) return cachedDrupeletGeo;
  const parts: THREE.BufferGeometry[] = [];
  for (const [x, y, z, s] of DRUPELET_OFFSETS) {
    const g = new THREE.SphereGeometry(s, 7, 6);
    g.translate(x, y, z);
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  cachedDrupeletGeo = merged;
  return cachedDrupeletGeo;
}

let cachedBlueberryBodyGeo: THREE.BufferGeometry | null = null;
let cachedBlueberryCrownGeo: THREE.BufferGeometry | null = null;
function getBlueberryGeometries() {
  if (!cachedBlueberryBodyGeo) {
    const g = new THREE.SphereGeometry(0.36, 14, 12);
    g.scale(1, 0.88, 1);
    cachedBlueberryBodyGeo = g;
  }
  if (!cachedBlueberryCrownGeo) {
    const t = new THREE.TorusGeometry(0.085, 0.028, 5, 5);
    t.rotateX(Math.PI / 2);
    t.translate(0, 0.31, 0);
    cachedBlueberryCrownGeo = t;
  }
  return { bodyGeo: cachedBlueberryBodyGeo, crownGeo: cachedBlueberryCrownGeo };
}

// Shared cached materials across all berry instances (zero redundant shader compilations!)
let cachedMaterials: {
  strawberryBody: THREE.MeshPhysicalMaterial;
  strawberryCalyx: THREE.MeshStandardMaterial;
  blueberryBody: THREE.MeshStandardMaterial;
  blueberryCrown: THREE.MeshStandardMaterial;
  raspberry: THREE.MeshStandardMaterial;
  blackberry: THREE.MeshPhysicalMaterial;
} | null = null;

function getSharedBerryMaterials() {
  if (cachedMaterials) return cachedMaterials;
  const { map, bumpMap } = getStrawberryTextures();

  cachedMaterials = {
    strawberryBody: new THREE.MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 0.038,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
    }),
    strawberryCalyx: new THREE.MeshStandardMaterial({
      color: '#2a5722',
      roughness: 0.64,
    }),
    blueberryBody: new THREE.MeshStandardMaterial({
      color: '#25315c',
      roughness: 0.42,
      metalness: 0.08,
    }),
    blueberryCrown: new THREE.MeshStandardMaterial({
      color: '#171b33',
      roughness: 0.75,
    }),
    raspberry: new THREE.MeshStandardMaterial({
      color: '#bd163a',
      roughness: 0.32,
      metalness: 0.04,
    }),
    blackberry: new THREE.MeshPhysicalMaterial({
      color: '#150b1c',
      roughness: 0.15,
      metalness: 0.08,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
    }),
  };
  return cachedMaterials;
}

export function Strawberry3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const bodyGeo = useMemo(() => getStrawberryGeometry(), []);
  const calyxGeo = useMemo(() => getStrawberryCalyxGeometry(), []);
  const mats = useMemo(() => getSharedBerryMaterials(), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={bodyGeo} material={mats.strawberryBody} />
      <mesh geometry={calyxGeo} material={mats.strawberryCalyx} />
    </group>
  );
}

export function Blueberry3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const { bodyGeo, crownGeo } = useMemo(() => getBlueberryGeometries(), []);
  const mats = useMemo(() => getSharedBerryMaterials(), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={bodyGeo} material={mats.blueberryBody} />
      <mesh geometry={crownGeo} material={mats.blueberryCrown} />
    </group>
  );
}

export function Raspberry3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const geo = useMemo(() => getMergedDrupeletGeometry(), []);
  const mats = useMemo(() => getSharedBerryMaterials(), []);

  return (
    <mesh
      geometry={geo}
      material={mats.raspberry}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
}

export function Blackberry3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const geo = useMemo(() => getMergedDrupeletGeometry(), []);
  const mats = useMemo(() => getSharedBerryMaterials(), []);

  return (
    <mesh
      geometry={geo}
      material={mats.blackberry}
      position={position}
      rotation={rotation}
      scale={[scale, scale * 1.12, scale]}
    />
  );
}
