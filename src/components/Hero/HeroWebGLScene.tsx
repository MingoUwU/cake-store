import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import {
  Strawberry3D,
  Blueberry3D,
  Raspberry3D,
  Blackberry3D,
} from '../Three/RealisticBerries';
import { WebGLErrorBoundary } from '../Three/WebGLErrorBoundary';

export interface HeroMotionState {
  mouseX: number;
  mouseY: number;
  scrollProgress: number;
  entered: boolean;
}

let cachedSatinTextures: {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} | null = null;

function getSatinSilkTextures() {
  if (cachedSatinTextures) return cachedSatinTextures;

  const w = 512;
  const h = 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  // Rich haute-couture burgundy-crimson silk gradient across width with center highlight
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0.0, '#6a0918');
  vGrad.addColorStop(0.05, '#c99b4e'); // subtle woven champagne-gold selvedge hem
  vGrad.addColorStop(0.085, '#7e0c1e');
  vGrad.addColorStop(0.28, '#9f132a');
  vGrad.addColorStop(0.5, '#ba1c37');
  vGrad.addColorStop(0.72, '#991128');
  vGrad.addColorStop(0.915, '#7e0c1e');
  vGrad.addColorStop(0.95, '#c99b4e'); // matching gold selvedge hem
  vGrad.addColorStop(1.0, '#6a0918');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle diagonal silk sheen streaks
  for (let i = 0; i < 180; i++) {
    const y = (i / 180) * h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 210, 220, 0.035)' : 'rgba(40, 2, 10, 0.045)';
    ctx.fillRect(0, y, w, 1.2);
  }

  // Fine woven silk bump + roughness variation
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#383838'; // glossy satin
  rCtx.fillRect(0, 0, w, h);

  // Metallic lower roughness on the two thin gold selvedge threads
  rCtx.fillStyle = '#181818';
  rCtx.fillRect(0, Math.floor(h * 0.04), w, Math.floor(h * 0.028));
  rCtx.fillRect(0, Math.floor(h * 0.932), w, Math.floor(h * 0.028));

  for (let y = 0; y < h; y += 2) {
    const lum = 122 + Math.round(Math.sin(y * 1.4) * 14);
    bCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
    bCtx.fillRect(0, y, w, 1);
  }
  for (let x = 0; x < w; x += 6) {
    bCtx.fillStyle = 'rgba(255,255,255,0.06)';
    bCtx.fillRect(x, 0, 2, h);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.repeat.set(3, 1);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.repeat.set(6, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.repeat.set(3, 1);

  cachedSatinTextures = { map, bumpMap, roughnessMap };
  return cachedSatinTextures;
}

interface SatinRibbonProps {
  points: [number, number, number][];
  width: number;
  twistTurns: number;
  tint: string;
  sheenColor: string;
  phase: number;
  parallaxStrength: number;
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
  isMobile: boolean;
}

function SatinRibbon({
  points,
  width,
  twistTurns,
  tint,
  sheenColor,
  phase,
  parallaxStrength,
  motionRef,
  reducedMotion,
  isMobile,
}: SatinRibbonProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const frameCounterRef = useRef(0);
  const { map, bumpMap, roughnessMap } = useMemo(() => getSatinSilkTextures(), []);

  const { geometry, basePositions, uCoords } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p)),
      false,
      'catmullrom',
      0.55
    );
    const segsU = isMobile ? 42 : 76;
    const segsV = isMobile ? 5 : 8;
    const frames = curve.computeFrenetFrames(segsU, false);

    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const uArr: number[] = [];

    for (let i = 0; i <= segsU; i++) {
      const u = i / segsU;
      const center = curve.getPointAt(u);
      const N = frames.normals[i];
      const B = frames.binormals[i];

      const twist =
        u * Math.PI * 2 * twistTurns +
        Math.sin(u * Math.PI * 2.8 + phase) * 0.68;
      const taper = Math.sin(Math.pow(u, 0.88) * Math.PI);
      const halfW = width * 0.5 * (0.28 + 0.72 * taper);

      const cosT = Math.cos(twist);
      const sinT = Math.sin(twist);
      const dirX = N.x * cosT + B.x * sinT;
      const dirY = N.y * cosT + B.y * sinT;
      const dirZ = N.z * cosT + B.z * sinT;

      const perpX = -N.x * sinT + B.x * cosT;
      const perpY = -N.y * sinT + B.y * cosT;
      const perpZ = -N.z * sinT + B.z * cosT;

      for (let j = 0; j <= segsV; j++) {
        const v = j / segsV;
        const offset = (v - 0.5) * 2 * halfW;
        // Organic billowing silk S-fold camber across the ribbon width
        const camber =
          Math.sin(v * Math.PI) * 0.115 * Math.sin(u * Math.PI * 4.5 + phase) +
          Math.sin(v * Math.PI * 2) * 0.032 * Math.cos(u * Math.PI * 6);

        positions.push(
          center.x + dirX * offset + perpX * camber,
          center.y + dirY * offset + perpY * camber,
          center.z + dirZ * offset + perpZ * camber
        );
        uvs.push(u * 4, v);
        uArr.push(u);
      }
    }

    const row = segsV + 1;
    for (let i = 0; i < segsU; i++) {
      for (let j = 0; j < segsV; j++) {
        const a = i * row + j;
        const b = (i + 1) * row + j;
        const c = (i + 1) * row + (j + 1);
        const d = i * row + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    return {
      geometry: geo,
      basePositions: new Float32Array(positions),
      uCoords: new Float32Array(uArr),
    };
  }, [points, width, twistTurns, phase, isMobile]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const m = motionRef.current;

    if (isMobile) {
      // Ultra-light GPU-only ribbon breeze on phones (zero per-frame CPU vertex/normal rebuilds!)
      mesh.position.x = Math.sin(t * 0.65 + phase) * 0.08;
      mesh.position.y = Math.cos(t * 0.52 + phase) * 0.07 + m.scrollProgress * 0.7 * parallaxStrength;
      mesh.rotation.z = Math.sin(t * 0.45 + phase) * 0.025;
      return;
    }

    frameCounterRef.current += 1;
    if (frameCounterRef.current % 2 === 0) {
      const posAttr = mesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < uCoords.length; i++) {
        const u = uCoords[i];
        const i3 = i * 3;
        const env = Math.sin(u * Math.PI);
        const wave = Math.sin(u * 6.8 - t * 0.95 + phase) * 0.09 * env;
        const wave2 = Math.cos(u * 3.8 - t * 0.65 + phase * 1.4) * 0.06 * env;
        arr[i3] = basePositions[i3] + wave2;
        arr[i3 + 1] = basePositions[i3 + 1] + wave * 0.62;
        arr[i3 + 2] = basePositions[i3 + 2] + wave * 1.25;
      }
      posAttr.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    }

    const targetX = m.mouseX * parallaxStrength;
    const targetY =
      -m.mouseY * parallaxStrength * 0.55 + m.scrollProgress * 1.2 * parallaxStrength;
    mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, 0.042);
    mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, 0.042);
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      {isMobile ? (
        <meshStandardMaterial
          color={tint}
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.015}
          roughnessMap={roughnessMap}
          roughness={0.3}
          metalness={0.22}
          side={THREE.DoubleSide}
        />
      ) : (
        <meshPhysicalMaterial
          color={tint}
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.015}
          roughnessMap={roughnessMap}
          roughness={0.28}
          metalness={0.18}
          sheen={1.0}
          sheenRoughness={0.22}
          sheenColor={sheenColor}
          clearcoat={0.62}
          clearcoatRoughness={0.18}
          side={THREE.DoubleSide}
        />
      )}
    </mesh>
  );
}

interface FloatingFruitSpec {
  kind: 'strawberry' | 'blueberry' | 'raspberry' | 'blackberry';
  nx: number;
  ny: number;
  z: number;
  rot: [number, number, number];
  scale: number;
  speed: number;
  amp: number;
  parallax: number;
  scrollFactor: number;
}

const BACK_FRUITS: FloatingFruitSpec[] = [
  { kind: 'strawberry', nx: -0.52, ny: 0.52, z: -1.4, rot: [0.3, 0.5, -0.45], scale: 0.44, speed: 0.72, amp: 0.13, parallax: 0.24, scrollFactor: 0.75 },
  { kind: 'blueberry', nx: -0.38, ny: 0.72, z: -1.7, rot: [0.6, 0.2, 0.3], scale: 0.34, speed: 0.88, amp: 0.11, parallax: 0.2, scrollFactor: 0.55 },
  { kind: 'blackberry', nx: 0.5, ny: 0.58, z: -1.5, rot: [-0.2, 0.7, 0.35], scale: 0.42, speed: 0.68, amp: 0.14, parallax: 0.24, scrollFactor: 0.85 },
  { kind: 'raspberry', nx: 0.64, ny: -0.06, z: -1.5, rot: [0.5, -0.3, 0.4], scale: 0.42, speed: 0.84, amp: 0.13, parallax: 0.22, scrollFactor: 0.65 },
  { kind: 'blueberry', nx: -0.62, ny: -0.18, z: -1.35, rot: [0.2, 0.8, -0.2], scale: 0.35, speed: 0.78, amp: 0.1, parallax: 0.24, scrollFactor: 0.7 },
  { kind: 'strawberry', nx: 0.42, ny: -0.28, z: -1.45, rot: [-0.4, -0.6, 0.55], scale: 0.38, speed: 0.66, amp: 0.12, parallax: 0.2, scrollFactor: 0.6 },
];

const FRONT_FRUITS: FloatingFruitSpec[] = [
  { kind: 'strawberry', nx: -0.58, ny: 0.24, z: 0.55, rot: [0.25, 0.4, -0.52], scale: 0.48, speed: 0.88, amp: 0.15, parallax: 0.56, scrollFactor: 1.45 },
  { kind: 'raspberry', nx: -0.44, ny: -0.22, z: 0.75, rot: [-0.3, 0.6, 0.28], scale: 0.42, speed: 1.02, amp: 0.13, parallax: 0.64, scrollFactor: 1.65 },
  { kind: 'blueberry', nx: -0.48, ny: 0.62, z: 0.4, rot: [0.4, 0.1, 0.7], scale: 0.36, speed: 1.12, amp: 0.12, parallax: 0.5, scrollFactor: 1.3 },
  { kind: 'blackberry', nx: 0.56, ny: 0.3, z: 0.6, rot: [0.35, -0.45, 0.3], scale: 0.46, speed: 0.84, amp: 0.15, parallax: 0.6, scrollFactor: 1.55 },
  { kind: 'strawberry', nx: 0.46, ny: -0.18, z: 0.78, rot: [-0.25, -0.5, 0.65], scale: 0.45, speed: 0.92, amp: 0.14, parallax: 0.66, scrollFactor: 1.7 },
  { kind: 'blueberry', nx: 0.5, ny: 0.58, z: 0.35, rot: [0.7, -0.2, 0.4], scale: 0.34, speed: 1.08, amp: 0.11, parallax: 0.48, scrollFactor: 1.25 },
  { kind: 'raspberry', nx: -0.72, ny: -0.02, z: 0.25, rot: [0.15, 0.5, -0.35], scale: 0.38, speed: 0.86, amp: 0.12, parallax: 0.52, scrollFactor: 1.35 },
  { kind: 'blackberry', nx: 0.72, ny: 0.06, z: 0.22, rot: [-0.4, 0.3, -0.25], scale: 0.4, speed: 0.9, amp: 0.13, parallax: 0.52, scrollFactor: 1.4 },
];

function FloatingFruit({
  item,
  index,
  halfW,
  halfH,
  motionRef,
  reducedMotion,
}: {
  item: FloatingFruitSpec;
  index: number;
  halfW: number;
  halfH: number;
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const baseX = item.nx * halfW;
  const baseY = item.ny * halfH;
  const responsiveScale = item.scale * Math.min(1, Math.max(0.68, halfW / 4.2));

  useFrame((state) => {
    const g = groupRef.current;
    if (!g || reducedMotion) return;

    const t = state.clock.elapsedTime;
    const m = motionRef.current;
    const floatY = Math.sin(t * item.speed + index * 1.7) * item.amp;
    const floatX = Math.cos(t * item.speed * 0.65 + index * 2.1) * item.amp * 0.45;

    const targetX = baseX + floatX + m.mouseX * item.parallax;
    const targetY =
      baseY + floatY - m.mouseY * item.parallax * 0.55 + m.scrollProgress * item.scrollFactor * 1.35;

    g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, 0.06);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, 0.06);
    g.rotation.x = item.rot[0] + Math.sin(t * 0.45 + index) * 0.14;
    g.rotation.y = item.rot[1] + t * 0.18 * (index % 2 === 0 ? 1 : -1);
    g.rotation.z = item.rot[2] + Math.cos(t * 0.35 + index) * 0.1;
  });

  return (
    <group
      ref={groupRef}
      position={[baseX, baseY, item.z]}
      rotation={item.rot}
      scale={responsiveScale}
    >
      {item.kind === 'strawberry' && <Strawberry3D />}
      {item.kind === 'blueberry' && <Blueberry3D />}
      {item.kind === 'raspberry' && <Raspberry3D />}
      {item.kind === 'blackberry' && <Blackberry3D />}
    </group>
  );
}

/** Delicate floating 24k edible gold leaf flakes catching studio rim lights */
function FloatingGoldFlakes({
  halfW,
  halfH,
  motionRef,
  reducedMotion,
}: {
  halfW: number;
  halfH: number;
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const flakes = useMemo(() => {
    const arr: {
      x: number;
      y: number;
      z: number;
      rx: number;
      ry: number;
      rz: number;
      s: number;
      speed: number;
    }[] = [];
    const seeds = [
      [-0.45, 0.48, 0.8],
      [-0.62, 0.12, 0.4],
      [-0.36, -0.14, 0.9],
      [-0.78, 0.44, 0.2],
      [0.44, 0.52, 0.7],
      [0.64, 0.15, 0.5],
      [0.38, -0.08, 0.95],
      [0.76, -0.26, 0.3],
      [-0.28, 0.68, 0.5],
      [0.3, 0.66, 0.6],
      [-0.54, -0.34, 0.4],
      [0.54, -0.32, 0.45],
    ];
    seeds.forEach(([nx, ny, z], idx) => {
      arr.push({
        x: nx * halfW,
        y: ny * halfH,
        z,
        rx: idx * 0.9,
        ry: idx * 1.3,
        rz: idx * 0.5,
        s: 0.042 + (idx % 3) * 0.018,
        speed: 0.5 + (idx % 4) * 0.18,
      });
    });
    return arr;
  }, [halfW, halfH]);

  useFrame((state) => {
    const g = groupRef.current;
    if (!g || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const m = motionRef.current;
    g.position.x = THREE.MathUtils.lerp(g.position.x, m.mouseX * 0.35, 0.04);
    g.position.y = THREE.MathUtils.lerp(
      g.position.y,
      -m.mouseY * 0.25 + m.scrollProgress * 0.9,
      0.04
    );

    g.children.forEach((child, idx) => {
      const f = flakes[idx];
      if (!f) return;
      child.rotation.x = f.rx + t * f.speed * 0.45;
      child.rotation.y = f.ry + t * f.speed * 0.6;
      child.position.y = f.y + Math.sin(t * f.speed + idx) * 0.09;
    });
  });

  return (
    <group ref={groupRef}>
      {flakes.map((f, idx) => (
        <mesh
          key={idx}
          position={[f.x, f.y, f.z]}
          rotation={[f.rx, f.ry, f.rz]}
          scale={[f.s, f.s * 1.45, 0.004]}
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#f0c96e"
            metalness={0.98}
            roughness={0.14}
            emissive="#5c3d08"
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

function AtmosphericDust({
  count,
  motionRef,
  reducedMotion,
}: {
  count: number;
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cGold = new THREE.Color('#F2D492');
    const cIvory = new THREE.Color('#FFF8EE');
    const cCrimson = new THREE.Color('#E85A73');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12.5;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7.6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4.8;

      const pick = Math.random();
      const c = pick < 0.62 ? cGold : pick < 0.88 ? cIvory : cCrimson;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  const spriteTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,252,240,1)');
    grad.addColorStop(0.26, 'rgba(242,212,146,0.75)');
    grad.addColorStop(0.6, 'rgba(200,164,100,0.18)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useEffect(() => {
    return () => {
      spriteTex.dispose();
    };
  }, [spriteTex]);

  useFrame((state) => {
    const p = pointsRef.current;
    if (!p || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const m = motionRef.current;
    p.rotation.y = THREE.MathUtils.lerp(p.rotation.y, m.mouseX * 0.08 + t * 0.015, 0.04);
    p.position.y = THREE.MathUtils.lerp(
      p.position.y,
      Math.sin(t * 0.35) * 0.16 + m.scrollProgress * 0.65,
      0.04
    );
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={spriteTex}
        size={0.14}
        vertexColors
        transparent
        opacity={0.76}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function HeroLayerContent({
  layer,
  motionRef,
  reducedMotion,
  isMobile,
}: {
  layer: 'back' | 'front';
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
  isMobile: boolean;
}) {
  const { viewport } = useThree();
  const halfW = viewport.width * 0.5;
  const halfH = viewport.height * 0.5;
  const isMobileViewport = isMobile || viewport.width < 4.8;
  const ribbonW = isMobileViewport
    ? Math.max(0.38, halfW * 0.25)
    : Math.min(0.92, Math.max(0.54, halfW * 0.2));

  // Sweeping asymmetrical haute-couture S-curves framing the hero cake with genuine depth
  const backLeftPts = useMemo<[number, number, number][]>(
    () =>
      isMobileViewport
        ? [
            [-halfW * 1.18, halfH * 1.08, -1.7],
            [-halfW * 0.88, halfH * 0.45, -1.2],
            [-halfW * 0.76, halfH * 0.02, -1.5],
            [-halfW * 0.92, -halfH * 0.45, -1.2],
            [-halfW * 1.2, -halfH * 0.98, -1.6],
          ]
        : [
            [-halfW * 1.24, halfH * 1.18, -1.75],
            [-halfW * 0.72, halfH * 0.58, -1.2],
            [-halfW * 0.44, halfH * 0.08, -1.55],
            [-halfW * 0.66, -halfH * 0.44, -1.15],
            [-halfW * 1.18, -halfH * 1.08, -1.65],
          ],
    [halfW, halfH, isMobileViewport]
  );

  const backRightPts = useMemo<[number, number, number][]>(
    () =>
      isMobileViewport
        ? [
            [halfW * 1.18, halfH * 1.05, -1.7],
            [halfW * 0.86, halfH * 0.4, -1.15],
            [halfW * 0.76, -halfH * 0.05, -1.5],
            [halfW * 0.92, -halfH * 0.5, -1.2],
            [halfW * 1.2, -halfH * 1.0, -1.65],
          ]
        : [
            [halfW * 1.22, halfH * 1.12, -1.7],
            [halfW * 0.68, halfH * 0.46, -1.15],
            [halfW * 0.46, -halfH * 0.06, -1.55],
            [halfW * 0.72, -halfH * 0.54, -1.2],
            [halfW * 1.22, -halfH * 1.12, -1.65],
          ],
    [halfW, halfH, isMobileViewport]
  );

  const frontLeftPts = useMemo<[number, number, number][]>(
    () =>
      isMobileViewport
        ? [
            [-halfW * 1.14, halfH * 0.86, 0.2],
            [-halfW * 0.96, halfH * 0.34, 0.7],
            [-halfW * 0.88, -halfH * 0.06, 0.35],
            [-halfW * 0.98, -halfH * 0.48, 0.72],
            [-halfW * 1.16, -halfH * 0.9, 0.25],
          ]
        : [
            [-halfW * 1.16, halfH * 0.88, 0.25],
            [-halfW * 0.84, halfH * 0.36, 0.92],
            [-halfW * 0.68, -halfH * 0.08, 0.46],
            [-halfW * 0.82, -halfH * 0.52, 0.92],
            [-halfW * 1.14, -halfH * 0.96, 0.3],
          ],
    [halfW, halfH, isMobileViewport]
  );

  const frontRightPts = useMemo<[number, number, number][]>(
    () =>
      isMobileViewport
        ? [
            [halfW * 1.14, halfH * 0.88, 0.22],
            [halfW * 0.96, halfH * 0.36, 0.68],
            [halfW * 0.88, -halfH * 0.08, 0.35],
            [halfW * 0.98, -halfH * 0.5, 0.74],
            [halfW * 1.16, -halfH * 0.92, 0.25],
          ]
        : [
            [halfW * 1.16, halfH * 0.92, 0.28],
            [halfW * 0.84, halfH * 0.38, 0.88],
            [halfW * 0.68, -halfH * 0.1, 0.44],
            [halfW * 0.84, -halfH * 0.54, 0.94],
            [halfW * 1.16, -halfH * 0.98, 0.32],
          ],
    [halfW, halfH, isMobileViewport]
  );

  const dustBackCount = isMobileViewport ? 18 : 55;
  const dustFrontCount = isMobileViewport ? 18 : 48;
  const activeFrontFruits = isMobileViewport ? FRONT_FRUITS.slice(0, 4) : FRONT_FRUITS;

  return (
    <>
      <ambientLight intensity={0.55} color="#fff6ec" />
      <directionalLight position={[-5, 6, 6]} intensity={2.7} color="#fff2de" />
      <directionalLight position={[6, 3, 4]} intensity={2.1} color="#ffd0d9" />
      {!isMobileViewport && (
        <>
          <pointLight position={[0, 1.5, 3.2]} intensity={2.0} color="#ffc98a" distance={11} />
          <pointLight position={[-3.5, -1.5, 2.5]} intensity={1.7} color="#e02948" distance={10} />
          <pointLight position={[3.5, -1.5, 2.5]} intensity={1.7} color="#e02948" distance={10} />
        </>
      )}

      <Environment resolution={isMobileViewport ? 64 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#fff4e3"
          position={[-6, 4, 4]}
          scale={[5, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffc5d0"
          position={[6, 2, 4]}
          scale={[4, 7, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#f7d08a"
          position={[0, 5.5, -3]}
          scale={6.5}
          target={[0, 0, 0]}
        />
      </Environment>

      {layer === 'back' ? (
        <>
          <SatinRibbon
            points={backLeftPts}
            width={ribbonW * 1.16}
            twistTurns={0.44}
            tint="#c6b2b6"
            sheenColor="#ff5d78"
            phase={0.3}
            parallaxStrength={0.26}
            motionRef={motionRef}
            reducedMotion={reducedMotion}
            isMobile={isMobileViewport}
          />
          <SatinRibbon
            points={backRightPts}
            width={ribbonW * 1.18}
            twistTurns={-0.46}
            tint="#c6b2b6"
            sheenColor="#ff5d78"
            phase={2.1}
            parallaxStrength={0.26}
            motionRef={motionRef}
            reducedMotion={reducedMotion}
            isMobile={isMobileViewport}
          />
          {BACK_FRUITS.map((item, idx) => (
            <FloatingFruit
              key={`back-${idx}`}
              item={item}
              index={idx}
              halfW={halfW}
              halfH={halfH}
              motionRef={motionRef}
              reducedMotion={reducedMotion}
            />
          ))}
          <AtmosphericDust count={dustBackCount} motionRef={motionRef} reducedMotion={reducedMotion} />
        </>
      ) : (
        <>
          <SatinRibbon
            points={frontLeftPts}
            width={ribbonW * 0.88}
            twistTurns={0.58}
            tint="#ffffff"
            sheenColor="#ff7c94"
            phase={1.1}
            parallaxStrength={0.52}
            motionRef={motionRef}
            reducedMotion={reducedMotion}
            isMobile={isMobileViewport}
          />
          <SatinRibbon
            points={frontRightPts}
            width={ribbonW * 0.9}
            twistTurns={-0.6}
            tint="#ffffff"
            sheenColor="#ff7c94"
            phase={3.4}
            parallaxStrength={0.52}
            motionRef={motionRef}
            reducedMotion={reducedMotion}
            isMobile={isMobileViewport}
          />
          {activeFrontFruits.map((item, idx) => (
            <FloatingFruit
              key={`front-${idx}`}
              item={item}
              index={idx + 10}
              halfW={halfW}
              halfH={halfH}
              motionRef={motionRef}
              reducedMotion={reducedMotion}
            />
          ))}
          {!isMobileViewport && (
            <FloatingGoldFlakes
              halfW={halfW}
              halfH={halfH}
              motionRef={motionRef}
              reducedMotion={reducedMotion}
            />
          )}
          <AtmosphericDust count={dustFrontCount} motionRef={motionRef} reducedMotion={reducedMotion} />
        </>
      )}
    </>
  );
}

export function HeroWebGLScene({
  layer,
  motionRef,
  reducedMotion,
  active = true,
  isMobile = false,
}: {
  layer: 'back' | 'front';
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
  active?: boolean;
  isMobile?: boolean;
}) {
  return (
    <WebGLErrorBoundary fallback={<div />}>
      <Canvas
        dpr={isMobile ? 1 : [1, 1.5]}
        frameloop={active && !reducedMotion ? 'always' : 'demand'}
        camera={{ position: [0, 0, 6.8], fov: 44 }}
        gl={{
          alpha: true,
          antialias: !isMobile,
          powerPreference: isMobile ? 'default' : 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.16,
        }}
        style={{ pointerEvents: 'none' }}
      >
        <HeroLayerContent
          layer={layer}
          motionRef={motionRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
