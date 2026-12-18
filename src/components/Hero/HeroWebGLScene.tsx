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

interface SatinRibbonProps {
  points: [number, number, number][];
  width: number;
  twistTurns: number;
  color: string;
  sheenColor: string;
  phase: number;
  parallaxStrength: number;
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
}

function SatinRibbon({
  points,
  width,
  twistTurns,
  color,
  sheenColor,
  phase,
  parallaxStrength,
  motionRef,
  reducedMotion,
}: SatinRibbonProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const { geometry, basePositions, uCoords } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p)),
      false,
      'catmullrom',
      0.55
    );
    const segsU = 110;
    const segsV = 10;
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

      const twist = u * Math.PI * 2 * twistTurns + Math.sin(u * Math.PI * 3.2) * 0.62;
      const taper = Math.sin(Math.pow(u, 0.85) * Math.PI);
      const halfW = width * 0.5 * (0.34 + 0.66 * taper);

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
        const camber = Math.sin(v * Math.PI) * 0.095 * Math.sin(u * Math.PI * 5 + phase);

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
  }, [points, width, twistTurns, phase]);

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

    const posAttr = mesh.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < uCoords.length; i++) {
      const u = uCoords[i];
      const i3 = i * 3;
      const env = Math.sin(u * Math.PI);
      const wave = Math.sin(u * 7.2 - t * 1.05 + phase) * 0.08 * env;
      const wave2 = Math.cos(u * 4.0 - t * 0.72 + phase * 1.3) * 0.055 * env;
      arr[i3] = basePositions[i3] + wave2;
      arr[i3 + 1] = basePositions[i3 + 1] + wave * 0.6;
      arr[i3 + 2] = basePositions[i3 + 2] + wave * 1.15;
    }
    posAttr.needsUpdate = true;
    mesh.geometry.computeVertexNormals();

    const targetX = m.mouseX * parallaxStrength;
    const targetY =
      -m.mouseY * parallaxStrength * 0.6 + m.scrollProgress * 1.1 * parallaxStrength;
    mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, 0.045);
    mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, 0.045);
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshPhysicalMaterial
        color={color}
        roughness={0.22}
        metalness={0.14}
        sheen={1.0}
        sheenRoughness={0.26}
        sheenColor={sheenColor}
        clearcoat={0.55}
        clearcoatRoughness={0.18}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

interface FloatingFruitSpec {
  kind: 'strawberry' | 'blueberry' | 'raspberry' | 'blackberry';
  nx: number; // fraction of half-viewport width (-1..+1)
  ny: number; // fraction of half-viewport height (-1..+1)
  z: number;
  rot: [number, number, number];
  scale: number;
  speed: number;
  amp: number;
  parallax: number;
  scrollFactor: number;
}

const BACK_FRUITS: FloatingFruitSpec[] = [
  { kind: 'strawberry', nx: -0.58, ny: 0.54, z: -1.4, rot: [0.3, 0.5, -0.45], scale: 0.44, speed: 0.75, amp: 0.13, parallax: 0.24, scrollFactor: 0.75 },
  { kind: 'blueberry', nx: -0.42, ny: 0.72, z: -1.7, rot: [0.6, 0.2, 0.3], scale: 0.34, speed: 0.9, amp: 0.11, parallax: 0.2, scrollFactor: 0.55 },
  { kind: 'blackberry', nx: 0.54, ny: 0.6, z: -1.5, rot: [-0.2, 0.7, 0.35], scale: 0.42, speed: 0.7, amp: 0.14, parallax: 0.24, scrollFactor: 0.85 },
  { kind: 'raspberry', nx: 0.68, ny: -0.1, z: -1.5, rot: [0.5, -0.3, 0.4], scale: 0.42, speed: 0.85, amp: 0.13, parallax: 0.22, scrollFactor: 0.65 },
  { kind: 'blueberry', nx: -0.66, ny: -0.22, z: -1.35, rot: [0.2, 0.8, -0.2], scale: 0.35, speed: 0.8, amp: 0.1, parallax: 0.24, scrollFactor: 0.7 },
  { kind: 'strawberry', nx: 0.45, ny: -0.32, z: -1.45, rot: [-0.4, -0.6, 0.55], scale: 0.38, speed: 0.68, amp: 0.12, parallax: 0.2, scrollFactor: 0.6 },
];

const FRONT_FRUITS: FloatingFruitSpec[] = [
  { kind: 'strawberry', nx: -0.64, ny: 0.24, z: 0.55, rot: [0.25, 0.4, -0.52], scale: 0.48, speed: 0.9, amp: 0.15, parallax: 0.56, scrollFactor: 1.45 },
  { kind: 'raspberry', nx: -0.48, ny: -0.26, z: 0.75, rot: [-0.3, 0.6, 0.28], scale: 0.42, speed: 1.05, amp: 0.13, parallax: 0.64, scrollFactor: 1.65 },
  { kind: 'blueberry', nx: -0.52, ny: 0.62, z: 0.4, rot: [0.4, 0.1, 0.7], scale: 0.36, speed: 1.15, amp: 0.12, parallax: 0.5, scrollFactor: 1.3 },
  { kind: 'blackberry', nx: 0.62, ny: 0.32, z: 0.6, rot: [0.35, -0.45, 0.3], scale: 0.46, speed: 0.85, amp: 0.15, parallax: 0.6, scrollFactor: 1.55 },
  { kind: 'strawberry', nx: 0.5, ny: -0.2, z: 0.78, rot: [-0.25, -0.5, 0.65], scale: 0.45, speed: 0.95, amp: 0.14, parallax: 0.66, scrollFactor: 1.7 },
  { kind: 'blueberry', nx: 0.54, ny: 0.58, z: 0.35, rot: [0.7, -0.2, 0.4], scale: 0.34, speed: 1.1, amp: 0.11, parallax: 0.48, scrollFactor: 1.25 },
  { kind: 'raspberry', nx: -0.76, ny: -0.04, z: 0.25, rot: [0.15, 0.5, -0.35], scale: 0.38, speed: 0.88, amp: 0.12, parallax: 0.52, scrollFactor: 1.35 },
  { kind: 'blackberry', nx: 0.76, ny: 0.04, z: 0.22, rot: [-0.4, 0.3, -0.25], scale: 0.4, speed: 0.92, amp: 0.13, parallax: 0.52, scrollFactor: 1.4 },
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
    const cGold = new THREE.Color('#E6CFA3');
    const cIvory = new THREE.Color('#F7F3EC');
    const cCrimson = new THREE.Color('#D6455D');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4.5;

      const pick = Math.random();
      const c = pick < 0.55 ? cGold : pick < 0.85 ? cIvory : cCrimson;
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
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(255,240,210,0.65)');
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
        size={0.13}
        vertexColors
        transparent
        opacity={0.72}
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
}: {
  layer: 'back' | 'front';
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
}) {
  const { viewport } = useThree();
  const halfW = viewport.width * 0.5;
  const halfH = viewport.height * 0.5;
  const ribbonW = Math.min(0.95, Math.max(0.55, halfW * 0.21));

  // Frustum-calibrated ribbon control points so ribbons ALWAYS frame left & right cleanly
  const backLeftPts = useMemo<[number, number, number][]>(
    () => [
      [-halfW * 1.25, halfH * 1.15, -1.65],
      [-halfW * 0.78, halfH * 0.55, -1.2],
      [-halfW * 0.54, halfH * 0.04, -1.45],
      [-halfW * 0.72, -halfH * 0.48, -1.15],
      [-halfW * 1.2, -halfH * 1.1, -1.6],
    ],
    [halfW, halfH]
  );

  const backRightPts = useMemo<[number, number, number][]>(
    () => [
      [halfW * 1.25, halfH * 1.12, -1.7],
      [halfW * 0.76, halfH * 0.52, -1.15],
      [halfW * 0.55, -halfH * 0.05, -1.45],
      [halfW * 0.74, -halfH * 0.52, -1.2],
      [halfW * 1.22, -halfH * 1.12, -1.65],
    ],
    [halfW, halfH]
  );

  const frontLeftPts = useMemo<[number, number, number][]>(
    () => [
      [-halfW * 1.18, halfH * 0.92, 0.25],
      [-halfW * 0.88, halfH * 0.42, 0.85],
      [-halfW * 0.72, -halfH * 0.04, 0.5],
      [-halfW * 0.84, -halfH * 0.48, 0.9],
      [-halfW * 1.16, -halfH * 0.96, 0.3],
    ],
    [halfW, halfH]
  );

  const frontRightPts = useMemo<[number, number, number][]>(
    () => [
      [halfW * 1.18, halfH * 0.94, 0.28],
      [halfW * 0.86, halfH * 0.4, 0.82],
      [halfW * 0.73, -halfH * 0.08, 0.48],
      [halfW * 0.86, -halfH * 0.52, 0.92],
      [halfW * 1.16, -halfH * 0.98, 0.32],
    ],
    [halfW, halfH]
  );

  return (
    <>
      <ambientLight intensity={0.48} color="#fff6ec" />
      <directionalLight position={[-5, 6, 6]} intensity={2.5} color="#fff2de" />
      <directionalLight position={[6, 3, 4]} intensity={2.0} color="#ffd0d9" />
      <pointLight position={[0, 1, 3]} intensity={1.8} color="#ffbe86" distance={10} />
      <pointLight position={[-3.5, -1.5, 2.5]} intensity={1.6} color="#d92644" distance={9} />
      <pointLight position={[3.5, -1.5, 2.5]} intensity={1.6} color="#d92644" distance={9} />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#fff5e6"
          position={[-6, 4, 4]}
          scale={[5, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.3}
          color="#ffc9d2"
          position={[6, 2, 4]}
          scale={[4, 7, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#f3c882"
          position={[0, 5, -3]}
          scale={6}
          target={[0, 0, 0]}
        />
      </Environment>

      {layer === 'back' ? (
        <>
          <SatinRibbon
            points={backLeftPts}
            width={ribbonW * 1.18}
            twistTurns={0.42}
            color="#720c1e"
            sheenColor="#e53d5c"
            phase={0.3}
            parallaxStrength={0.26}
            motionRef={motionRef}
            reducedMotion={reducedMotion}
          />
          <SatinRibbon
            points={backRightPts}
            width={ribbonW * 1.2}
            twistTurns={-0.44}
            color="#750d1f"
            sheenColor="#e8405f"
            phase={2.1}
            parallaxStrength={0.26}
            motionRef={motionRef}
            reducedMotion={reducedMotion}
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
          <AtmosphericDust count={55} motionRef={motionRef} reducedMotion={reducedMotion} />
        </>
      ) : (
        <>
          <SatinRibbon
            points={frontLeftPts}
            width={ribbonW * 0.92}
            twistTurns={0.55}
            color="#9e142c"
            sheenColor="#ff6c85"
            phase={1.1}
            parallaxStrength={0.52}
            motionRef={motionRef}
            reducedMotion={reducedMotion}
          />
          <SatinRibbon
            points={frontRightPts}
            width={ribbonW * 0.94}
            twistTurns={-0.58}
            color="#9e142c"
            sheenColor="#ff6c85"
            phase={3.4}
            parallaxStrength={0.52}
            motionRef={motionRef}
            reducedMotion={reducedMotion}
          />
          {FRONT_FRUITS.map((item, idx) => (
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
          <AtmosphericDust count={45} motionRef={motionRef} reducedMotion={reducedMotion} />
        </>
      )}
    </>
  );
}

export function HeroWebGLScene({
  layer,
  motionRef,
  reducedMotion,
}: {
  layer: 'back' | 'front';
  motionRef: React.MutableRefObject<HeroMotionState>;
  reducedMotion: boolean;
}) {
  return (
    <WebGLErrorBoundary fallback={<div />}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.8], fov: 44 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
        }}
        style={{ pointerEvents: 'none' }}
      >
        <HeroLayerContent
          layer={layer}
          motionRef={motionRef}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
