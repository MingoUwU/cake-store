import { useMemo } from 'react';
import * as THREE from 'three';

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
      // Dimple shadow
      ctx.fillStyle = 'rgba(72, 4, 12, 0.55)';
      ctx.beginPath();
      ctx.ellipse(x, y, 2.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Golden seed speck
      ctx.fillStyle = '#e5be67';
      ctx.beginPath();
      ctx.ellipse(x, y + 0.5, 1.1, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dimple in bump map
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

let cachedStrawberryGeo: THREE.LatheGeometry | null = null;
function getStrawberryGeometry() {
  if (cachedStrawberryGeo) return cachedStrawberryGeo;
  const pts: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = bottom tip, 1 = top shoulder
    const y = (t - 0.5) * 1.15;
    // Organic tapered heart silhouette
    const r =
      Math.sin(Math.pow(t, 0.65) * Math.PI) *
      (0.46 + 0.14 * Math.sin(t * Math.PI * 0.9));
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  cachedStrawberryGeo = new THREE.LatheGeometry(pts, 24);
  cachedStrawberryGeo.computeVertexNormals();
  return cachedStrawberryGeo;
}

const DRUPELET_OFFSETS: [number, number, number, number][] = (() => {
  const arr: [number, number, number, number][] = [];
  const rings = [
    { y: -0.34, r: 0.14, n: 5, s: 0.16 },
    { y: -0.14, r: 0.25, n: 8, s: 0.17 },
    { y: 0.08, r: 0.27, n: 9, s: 0.17 },
    { y: 0.28, r: 0.2, n: 7, s: 0.155 },
    { y: 0.43, r: 0.09, n: 4, s: 0.13 },
  ];
  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.n; i++) {
      const a = (i / ring.n) * Math.PI * 2 + ri * 0.45;
      arr.push([Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r, ring.s]);
    }
  });
  return arr;
})();

export function Strawberry3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const { map, bumpMap } = useMemo(() => getStrawberryTextures(), []);
  const bodyGeo = useMemo(() => getStrawberryGeometry(), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.04}
          roughness={0.22}
          metalness={0.02}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
        />
      </mesh>
      {/* Green calyx sepals */}
      <group position={[0, 0.48, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.18, 0.02, Math.sin(angle) * 0.18]}
              rotation={[0.35, -angle, 0.65]}
              scale={[0.14, 0.03, 0.34]}
            >
              <coneGeometry args={[1, 1.4, 5]} />
              <meshStandardMaterial color="#2a5722" roughness={0.62} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.025, 0.038, 0.18, 6]} />
          <meshStandardMaterial color="#2f5f24" roughness={0.7} />
        </mesh>
      </group>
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
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh scale={[1, 0.88, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.36, 20, 16]} />
        <meshPhysicalMaterial
          color="#232c52"
          roughness={0.42}
          metalness={0.05}
          sheen={0.95}
          sheenRoughness={0.55}
          sheenColor="#7e94c8"
          clearcoat={0.22}
          clearcoatRoughness={0.4}
        />
      </mesh>
      {/* Star crown at top */}
      <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.085, 0.028, 6, 5]} />
        <meshStandardMaterial color="#171b33" roughness={0.75} />
      </mesh>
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
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {DRUPELET_OFFSETS.map(([x, y, z, s], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow>
          <sphereGeometry args={[s, 10, 8]} />
          <meshPhysicalMaterial
            color="#b81437"
            roughness={0.28}
            metalness={0.02}
            sheen={0.7}
            sheenColor="#ff6b8b"
            sheenRoughness={0.5}
            clearcoat={0.55}
            clearcoatRoughness={0.22}
          />
        </mesh>
      ))}
    </group>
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
  return (
    <group position={position} rotation={rotation} scale={[scale, scale * 1.12, scale]}>
      {DRUPELET_OFFSETS.map(([x, y, z, s], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow>
          <sphereGeometry args={[s * 1.04, 10, 8]} />
          <meshPhysicalMaterial
            color="#150b1c"
            roughness={0.14}
            metalness={0.06}
            clearcoat={0.95}
            clearcoatRoughness={0.1}
            sheen={0.55}
            sheenColor="#4b1c54"
          />
        </mesh>
      ))}
    </group>
  );
}
