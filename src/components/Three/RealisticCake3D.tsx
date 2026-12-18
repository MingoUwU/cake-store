import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Cake3DConfig } from '../../data/cakes';
import {
  createCakeSideTextures,
  createFrostingTopBump,
  createMarbleTexture,
  createGoldPlaqueTexture,
} from './ProceduralCakeTextures';
import {
  Strawberry3D,
  Blueberry3D,
  Raspberry3D,
  Blackberry3D,
} from './RealisticBerries';

function mergeSafe(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized = parts.map((g) => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(normalized, false);
  normalized.forEach((g, idx) => {
    if (g !== parts[idx]) g.dispose();
  });
  parts.forEach((g) => g.dispose());
  return merged;
}

function createSoftTierGeometry(
  radius: number,
  height: number,
  segments = 56
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const bevel = 0.068;
  const halfH = height / 2;

  pts.push(new THREE.Vector2(0.001, -halfH));
  pts.push(new THREE.Vector2(radius - bevel * 0.6, -halfH));
  pts.push(new THREE.Vector2(radius, -halfH + bevel * 0.5));
  pts.push(new THREE.Vector2(radius + 0.013, 0));
  pts.push(new THREE.Vector2(radius, halfH - bevel));
  pts.push(new THREE.Vector2(radius - bevel * 0.35, halfH - bevel * 0.25));
  pts.push(new THREE.Vector2(radius - bevel, halfH));
  pts.push(new THREE.Vector2(0.001, halfH));

  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return geo;
}

/** Single merged multi-petal buttercream rose geometry (13 meshes -> 1 draw call!) */
let cachedRoseGeo: THREE.BufferGeometry | null = null;
function getButtercreamRoseGeo(): THREE.BufferGeometry {
  if (cachedRoseGeo) return cachedRoseGeo;
  const parts: THREE.BufferGeometry[] = [];
  const mat = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();

  const bud = new THREE.ConeGeometry(0.045, 0.09, 8);
  bud.translate(0, 0.055, 0);
  parts.push(bud);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const g = new THREE.SphereGeometry(1, 7, 6);
    pos.set(Math.cos(a) * 0.045, 0.05, Math.sin(a) * 0.045);
    euler.set(0.38, -a + Math.PI / 2, 0.22);
    quat.setFromEuler(euler);
    scl.set(0.058, 0.072, 0.018);
    mat.compose(pos, quat, scl);
    g.applyMatrix4(mat);
    parts.push(g);
  }

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.35;
    const g = new THREE.SphereGeometry(1, 7, 6);
    pos.set(Math.cos(a) * 0.088, 0.04, Math.sin(a) * 0.088);
    euler.set(0.58, -a + Math.PI / 2, 0.16);
    quat.setFromEuler(euler);
    scl.set(0.075, 0.085, 0.018);
    mat.compose(pos, quat, scl);
    g.applyMatrix4(mat);
    parts.push(g);
  }

  cachedRoseGeo = mergeSafe(parts);
  return cachedRoseGeo;
}

/** Single merged mint leaf sprig geometry (2 meshes -> 1 draw call) */
let cachedMintGeo: THREE.BufferGeometry | null = null;
function getMintLeafGeo(): THREE.BufferGeometry {
  if (cachedMintGeo) return cachedMintGeo;
  const g1 = new THREE.SphereGeometry(1, 8, 6);
  g1.scale(0.075, 0.012, 0.16);

  const g2 = new THREE.SphereGeometry(1, 7, 5);
  const mat = new THREE.Matrix4().compose(
    new THREE.Vector3(0.055, 0.005, -0.04),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.55, 0.12)),
    new THREE.Vector3(0.055, 0.01, 0.12)
  );
  g2.applyMatrix4(mat);

  cachedMintGeo = mergeSafe([g1, g2]);
  return cachedMintGeo;
}

/** Single cached tempered chocolate wave sail geometry */
let cachedSailGeo: THREE.BufferGeometry | null = null;
function getChocolateSailGeo(): THREE.BufferGeometry {
  if (cachedSailGeo) return cachedSailGeo;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.24, 0.12, 0.34, 0.52, 0.12, 0.92);
  shape.bezierCurveTo(-0.04, 0.78, -0.18, 0.42, -0.14, 0);
  shape.closePath();

  const extruded = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 12,
  });
  const pos = extruded.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    pos.setZ(i, z + Math.sin(y * 3.1) * 0.07 + x * x * 0.45);
  }
  extruded.computeVertexNormals();
  cachedSailGeo = extruded;
  return cachedSailGeo;
}

/** Cached bow loop geometry for waist ribbon */
let cachedBowLoopGeo: THREE.BufferGeometry | null = null;
function getBowLoopGeo(): THREE.BufferGeometry {
  if (cachedBowLoopGeo) return cachedBowLoopGeo;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.22, 0.11, 0.12),
    new THREE.Vector3(0.32, 0.0, 0.08),
    new THREE.Vector3(0.18, -0.09, 0.05),
    new THREE.Vector3(0, 0, 0),
  ]);
  cachedBowLoopGeo = new THREE.TubeGeometry(curve, 18, 0.036, 7, false);
  return cachedBowLoopGeo;
}

/** Cached pedestal lathe geometry */
let cachedPedestalGeo: THREE.BufferGeometry | null = null;
function getPedestalGeo(): THREE.BufferGeometry {
  if (cachedPedestalGeo) return cachedPedestalGeo;
  const pts = [
    new THREE.Vector2(0.001, -0.58),
    new THREE.Vector2(0.78, -0.58),
    new THREE.Vector2(0.74, -0.49),
    new THREE.Vector2(0.36, -0.4),
    new THREE.Vector2(0.24, -0.22),
    new THREE.Vector2(0.32, -0.09),
    new THREE.Vector2(1.6, -0.06),
    new THREE.Vector2(1.65, 0.0),
    new THREE.Vector2(1.58, 0.02),
    new THREE.Vector2(0.001, 0.02),
  ];
  const geo = new THREE.LatheGeometry(pts, 48);
  geo.computeVertexNormals();
  cachedPedestalGeo = geo;
  return cachedPedestalGeo;
}

/** Soft radial floor shadow canvas texture for zero-pass mobile shadows */
let cachedSoftShadowTex: THREE.CanvasTexture | null = null;
function getSoftShadowTexture(): THREE.CanvasTexture {
  if (cachedSoftShadowTex) return cachedSoftShadowTex;
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.72)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.34)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  cachedSoftShadowTex = new THREE.CanvasTexture(c);
  return cachedSoftShadowTex;
}

/** Signature burgundy satin ribbon wrapped around base tier with sculpted bow */
function SignatureWaistRibbon3D({
  radius,
  y,
  color = '#7c0f22',
}: {
  radius: number;
  y: number;
  color?: string;
}) {
  const { ribbonGeo, goldTrimGeo } = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const band = new THREE.CylinderGeometry(radius + 0.022, radius + 0.024, 0.13, 48, 1, true);
    parts.push(band);

    const knot = new THREE.SphereGeometry(0.058, 10, 8);
    knot.translate(0, 0, radius + 0.025);
    parts.push(knot);

    const bowTemplate = getBowLoopGeo();
    const bowR = bowTemplate.clone();
    bowR.scale(1, 0.85, 0.7);
    bowR.translate(0, 0, radius + 0.025);
    parts.push(bowR);

    const bowL = bowTemplate.clone();
    bowL.scale(-1, 0.85, 0.7);
    bowL.translate(0, 0, radius + 0.025);
    parts.push(bowL);

    const tailL = new THREE.BoxGeometry(0.065, 0.3, 0.01);
    tailL.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(-0.08, -0.17, radius + 0.065),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, 0, -0.26)),
        new THREE.Vector3(1, 1, 1)
      )
    );
    parts.push(tailL);

    const tailR = new THREE.BoxGeometry(0.065, 0.34, 0.01);
    tailR.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(0.08, -0.19, radius + 0.065),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0.18, 0, 0.24)),
        new THREE.Vector3(1, 1, 1)
      )
    );
    parts.push(tailR);

    const topTrim = new THREE.TorusGeometry(radius + 0.025, 0.005, 6, 48);
    topTrim.rotateX(Math.PI / 2);
    topTrim.translate(0, 0.062, 0);
    const botTrim = new THREE.TorusGeometry(radius + 0.025, 0.005, 6, 48);
    botTrim.rotateX(Math.PI / 2);
    botTrim.translate(0, -0.062, 0);

    return {
      ribbonGeo: mergeSafe(parts),
      goldTrimGeo: mergeSafe([topTrim, botTrim]),
    };
  }, [radius]);

  useEffect(() => {
    return () => {
      ribbonGeo.dispose();
      goldTrimGeo.dispose();
    };
  }, [ribbonGeo, goldTrimGeo]);

  return (
    <group position={[0, y, 0]}>
      <mesh geometry={ribbonGeo}>
        <meshPhysicalMaterial
          color={color}
          roughness={0.26}
          metalness={0.12}
          sheen={0.95}
          sheenRoughness={0.25}
          sheenColor="#ff6580"
          clearcoat={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={goldTrimGeo}>
        <meshStandardMaterial color="#e0bc72" metalness={0.95} roughness={0.18} />
      </mesh>
    </group>
  );
}

/** Small brushed-gold shop plaque reading "TIỆM BÁNH CACAO · 0975 756 413" */
function GoldShopPlaque3D({ position }: { position: [number, number, number] }) {
  const tex = useMemo(() => createGoldPlaqueTexture(), []);

  return (
    <mesh position={position} rotation={[-0.22, -0.28, 0]}>
      <boxGeometry args={[0.38, 0.19, 0.016]} />
      <meshStandardMaterial map={tex} metalness={0.85} roughness={0.22} />
    </mesh>
  );
}

function Macaron3D({
  position,
  rotation,
  color,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, -0.055, 0]} scale={[1, 0.44, 1]}>
        <sphereGeometry args={[0.17, 14, 10]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.155, 0.155, 0.048, 14]} />
        <meshStandardMaterial color="#f5ebd9" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.055, 0]} scale={[1, 0.44, 1]}>
        <sphereGeometry args={[0.17, 14, 10]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
    </group>
  );
}

/**
 * Fully batched drip glaze ring: merges top pool + rim torus + ALL hanging drips + droplets
 * into ONE single BufferGeometry per tier (replaces ~60 separate draw calls per tier!).
 */
function DripRing({
  radius,
  topY,
  color,
  roughness,
  seed,
}: {
  radius: number;
  topY: number;
  color: string;
  roughness: number;
  seed: number;
}) {
  const mergedDripGeo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];

    const topDisc = new THREE.CylinderGeometry(radius - 0.025, radius + 0.012, 0.036, 44);
    topDisc.translate(0, topY + 0.008, 0);
    parts.push(topDisc);

    const rim = new THREE.TorusGeometry(radius + 0.005, 0.028, 8, 44);
    rim.rotateX(Math.PI / 2);
    rim.translate(0, topY - 0.004, 0);
    parts.push(rim);

    const count = Math.round(radius * 24);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const hash = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
      const len = 0.1 + hash * 0.44;
      const thick = 0.02 + hash * 0.015;
      const x = Math.cos(a) * (radius + 0.016);
      const z = Math.sin(a) * (radius + 0.016);

      const cyl = new THREE.CylinderGeometry(thick * 0.85, thick, len, 6);
      cyl.translate(x, topY - len * 0.5, z);
      parts.push(cyl);

      const drop = new THREE.SphereGeometry(thick * 1.25, 7, 6);
      drop.translate(x, topY - len, z);
      parts.push(drop);
    }

    return mergeSafe(parts);
  }, [radius, topY, seed]);

  useEffect(() => {
    return () => mergedDripGeo.dispose();
  }, [mergedDripGeo]);

  return (
    <mesh geometry={mergedDripGeo}>
      <meshPhysicalMaterial
        color={color}
        roughness={roughness}
        metalness={0.04}
        clearcoat={1}
        clearcoatRoughness={0.06}
      />
    </mesh>
  );
}

function PedestalStand({ style }: { style: 'marble' | 'obsidian' | 'brass' }) {
  const marbleTex = useMemo(() => createMarbleTexture(), []);
  const standGeo = useMemo(() => getPedestalGeo(), []);

  return (
    <group position={[0, -1.16, 0]}>
      <mesh geometry={standGeo} receiveShadow>
        {style === 'marble' ? (
          <meshPhysicalMaterial
            map={marbleTex}
            roughness={0.22}
            metalness={0.04}
            clearcoat={0.55}
            clearcoatRoughness={0.16}
          />
        ) : style === 'brass' ? (
          <meshStandardMaterial color="#b68f4c" roughness={0.22} metalness={0.9} />
        ) : (
          <meshPhysicalMaterial
            color="#11131b"
            roughness={0.18}
            metalness={0.28}
            clearcoat={0.68}
            clearcoatRoughness={0.15}
          />
        )}
      </mesh>
      <mesh position={[0, -0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.63, 0.018, 8, 52]} />
        <meshStandardMaterial color="#dfb96e" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh position={[0, -0.53, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.76, 0.012, 8, 44]} />
        <meshStandardMaterial color="#d4af6a" metalness={0.94} roughness={0.22} />
      </mesh>
    </group>
  );
}

interface TierSpec {
  radius: number;
  height: number;
  centerY: number;
  topY: number;
  bottomY: number;
}

export function RealisticCake3D({
  config,
  autoRotate = true,
  reducedMotion = false,
  isMobile = false,
}: {
  config: Cake3DConfig;
  autoRotate?: boolean;
  reducedMotion?: boolean;
  isMobile?: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);

  const tiers = useMemo<TierSpec[]>(() => {
    const baseY = -1.14;
    if (config.tiers === 1) {
      const h = 1.05;
      return [{ radius: 1.25, height: h, centerY: baseY + h / 2, topY: baseY + h, bottomY: baseY }];
    }
    if (config.tiers === 2) {
      const h1 = 0.88;
      const h2 = 0.78;
      return [
        { radius: 1.32, height: h1, centerY: baseY + h1 / 2, topY: baseY + h1, bottomY: baseY },
        {
          radius: 0.92,
          height: h2,
          centerY: baseY + h1 + h2 / 2,
          topY: baseY + h1 + h2,
          bottomY: baseY + h1,
        },
      ];
    }
    const h1 = 0.82;
    const h2 = 0.72;
    const h3 = 0.64;
    return [
      { radius: 1.35, height: h1, centerY: baseY + h1 / 2, topY: baseY + h1, bottomY: baseY },
      {
        radius: 0.98,
        height: h2,
        centerY: baseY + h1 + h2 / 2,
        topY: baseY + h1 + h2,
        bottomY: baseY + h1,
      },
      {
        radius: 0.66,
        height: h3,
        centerY: baseY + h1 + h2 + h3 / 2,
        topY: baseY + h1 + h2 + h3,
        bottomY: baseY + h1 + h2,
      },
    ];
  }, [config.tiers]);

  // Cached globally in ProceduralCakeTextures.ts — never dispose on unmount
  const { map: sideMap, bumpMap: sideBump, roughnessMap: sideRough } = useMemo(
    () =>
      createCakeSideTextures(
        config.frostingColor,
        config.spongeColor,
        config.fillingColor,
        config.semiNaked,
        isMobile
      ),
    [config.frostingColor, config.spongeColor, config.fillingColor, config.semiNaked, isMobile]
  );

  const topBump = useMemo(() => createFrostingTopBump(), []);
  const roseGeo = useMemo(() => getButtercreamRoseGeo(), []);
  const mintGeo = useMemo(() => getMintLeafGeo(), []);
  const sailGeo = useMemo(() => getChocolateSailGeo(), []);

  const tierGeos = useMemo(
    () => tiers.map((t) => createSoftTierGeometry(t.radius, t.height, isMobile ? 42 : 60)),
    [tiers, isMobile]
  );

  useEffect(() => {
    return () => tierGeos.forEach((g) => g.dispose());
  }, [tierGeos]);

  // Batch ALL piped pearl border spheres across all tiers into ONE single BufferGeometry (72 -> 1 draw call)
  const pipedBorderGeo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    tiers.forEach((tier) => {
      const count = Math.round(tier.radius * 22);
      for (let bi = 0; bi < count; bi++) {
        const a = (bi / count) * Math.PI * 2;
        const g = new THREE.SphereGeometry(0.045, 7, 6);
        g.scale(1, 0.85, 1);
        g.translate(
          Math.cos(a) * (tier.radius + 0.012),
          tier.bottomY + 0.042,
          Math.sin(a) * (tier.radius + 0.012)
        );
        parts.push(g);
      }
    });
    return mergeSafe(parts);
  }, [tiers]);

  // Batch ALL iridescent sugar pearls into ONE single BufferGeometry (36 -> 1 draw call)
  const sugarPearlsGeo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    tiers.forEach((tier, ti) => {
      const count = 14 - ti * 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ti * 0.55;
        const yOff = ((i % 3) - 1) * (tier.height * 0.22);
        const r = i % 2 === 0 ? 0.026 : 0.018;
        const g = new THREE.SphereGeometry(r, 7, 6);
        g.translate(
          Math.cos(a) * (tier.radius + 0.015),
          tier.centerY + yOff,
          Math.sin(a) * (tier.radius + 0.015)
        );
        parts.push(g);
      }
    });
    return mergeSafe(parts);
  }, [tiers]);

  // Batch ALL 24k gold leaf shards into ONE single BufferGeometry (15 -> 1 draw call)
  const goldShardsGeo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const mat = new THREE.Matrix4();
    const quat = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();

    tiers.forEach((tier, ti) => {
      for (let k = 0; k < 5; k++) {
        const a = 0.2 + k * 1.25 + ti * 0.65;
        const s = 0.08 + (k % 2) * 0.045;
        const g = new THREE.DodecahedronGeometry(1, 0);
        pos.set(
          Math.cos(a) * (tier.radius + 0.019),
          tier.centerY + (k % 2 === 0 ? 0.13 : -0.09),
          Math.sin(a) * (tier.radius + 0.019)
        );
        euler.set(0, -a + Math.PI / 2, (k - 2) * 0.35);
        quat.setFromEuler(euler);
        scl.set(s, s * 1.4, 0.005);
        mat.compose(pos, quat, scl);
        g.applyMatrix4(mat);
        parts.push(g);
      }
    });
    return mergeSafe(parts);
  }, [tiers]);

  // Batch crushed pistachio garnish into ONE single BufferGeometry (30 -> 1 draw call)
  const topTier = tiers[tiers.length - 1];
  const baseTier = tiers[0];

  const pistachioGeo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const mat = new THREE.Matrix4();
    const quat = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3(1, 1, 1);

    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = topTier.radius * (0.72 + (i % 3) * 0.08);
      const g = new THREE.DodecahedronGeometry(0.028, 0);
      pos.set(Math.cos(a) * r, topTier.topY + 0.03, Math.sin(a) * r);
      euler.set(i * 0.7, i * 1.1, 0.3);
      quat.setFromEuler(euler);
      mat.compose(pos, quat, scl);
      g.applyMatrix4(mat);
      parts.push(g);
    }
    return mergeSafe(parts);
  }, [topTier]);

  useEffect(() => {
    return () => {
      pipedBorderGeo.dispose();
      sugarPearlsGeo.dispose();
      goldShardsGeo.dispose();
      pistachioGeo.dispose();
    };
  }, [pipedBorderGeo, sugarPearlsGeo, goldShardsGeo, pistachioGeo]);

  // Top berry crown + cascading fruit arrangement
  const crownItems = useMemo(() => {
    const r = topTier.radius * 0.68;
    const y = topTier.topY + 0.08;
    const list: {
      kind: 'strawberry' | 'blueberry' | 'raspberry' | 'blackberry';
      pos: [number, number, number];
      rot: [number, number, number];
      scale: number;
    }[] = [];

    const paletteByStyle: Record<
      Cake3DConfig['berryStyle'],
      ('strawberry' | 'blueberry' | 'raspberry' | 'blackberry')[]
    > = {
      'mixed-wild': ['strawberry', 'blueberry', 'raspberry', 'blackberry'],
      'dark-noir': ['blackberry', 'blackberry', 'blueberry', 'raspberry'],
      'rose-raspberry': ['raspberry', 'strawberry', 'raspberry', 'blueberry'],
      'pistachio-gold': ['strawberry', 'blueberry', 'blackberry', 'raspberry'],
    };
    const pool = paletteByStyle[config.berryStyle];

    const outerCount = isMobile ? 10 : 12;
    for (let i = 0; i < outerCount; i++) {
      const a = (i / outerCount) * Math.PI * 2;
      const kind = pool[i % pool.length];
      const rad = r * (0.76 + (i % 3) * 0.11);
      list.push({
        kind,
        pos: [Math.cos(a) * rad, y + (kind === 'strawberry' ? 0.09 : 0.04), Math.sin(a) * rad],
        rot: [0.35 * Math.sin(a), -a, -0.35 * Math.cos(a)],
        scale: kind === 'blueberry' ? 0.34 : kind === 'strawberry' ? 0.36 : 0.32,
      });
    }
    const innerCount = isMobile ? 5 : 6;
    for (let i = 0; i < innerCount; i++) {
      const a = (i / innerCount) * Math.PI * 2 + 0.3;
      const kind = pool[(i + 1) % pool.length];
      list.push({
        kind,
        pos: [Math.cos(a) * (r * 0.35), y + 0.17, Math.sin(a) * (r * 0.35)],
        rot: [0.22, a, -0.18],
        scale: kind === 'strawberry' ? 0.38 : 0.31,
      });
    }
    list.push({
      kind: pool[0],
      pos: [0, y + 0.25, 0],
      rot: [0.15, 0.4, -0.12],
      scale: 0.42,
    });

    const ledgePerTier = isMobile ? 4 : 6;
    tiers.slice(0, -1).forEach((tier, ti) => {
      const ledgeR = tier.radius - 0.13;
      const baseAngle = 0.55 + ti * 0.32;
      for (let j = 0; j < ledgePerTier; j++) {
        const a = baseAngle + (j - (ledgePerTier - 1) / 2) * 0.26;
        const kind = pool[(j + ti) % pool.length];
        list.push({
          kind,
          pos: [Math.cos(a) * ledgeR, tier.topY + 0.075, Math.sin(a) * ledgeR],
          rot: [0.3, -a, 0.25],
          scale: kind === 'blueberry' ? 0.32 : 0.33,
        });
      }
    });

    return list;
  }, [tiers, topTier, config.berryStyle, isMobile]);

  useFrame((_, delta) => {
    if (!rootRef.current || reducedMotion) return;
    if (autoRotate) {
      rootRef.current.rotation.y += Math.min(delta, 0.05) * 0.22;
    }
  });

  const verticalCenterOffset = config.tiers === 1 ? 0.42 : config.tiers === 2 ? 0.18 : 0.0;
  const roseColor =
    config.berryStyle === 'rose-raspberry'
      ? '#f3c3cc'
      : config.berryStyle === 'dark-noir'
      ? '#4a2b25'
      : config.frostingColor;
  const sailColor =
    config.berryStyle === 'dark-noir'
      ? '#1d100d'
      : config.berryStyle === 'rose-raspberry'
      ? '#e8a8b5'
      : config.berryStyle === 'pistachio-gold'
      ? '#3d281a'
      : '#2c1712';

  return (
    <group ref={rootRef} position={[0, verticalCenterOffset, 0]}>
      <PedestalStand style={config.pedestalStyle} />

      {/* Signature Tiệm Bánh CACAO burgundy satin waist ribbon with front bow */}
      <SignatureWaistRibbon3D
        radius={baseTier.radius}
        y={baseTier.bottomY + 0.14}
        color={config.berryStyle === 'pistachio-gold' ? '#6d1627' : '#851025'}
      />

      {/* Signature brushed gold shop tag on pedestal ledge */}
      <GoldShopPlaque3D position={[-0.78, baseTier.bottomY + 0.09, baseTier.radius + 0.06]} />

      {/* Cake Tiers */}
      {tiers.map((tier, idx) => (
        <group key={`tier-${idx}`}>
          <mesh
            geometry={tierGeos[idx]}
            position={[0, tier.centerY, 0]}
            castShadow={!isMobile}
            receiveShadow={!isMobile}
          >
            <meshPhysicalMaterial
              map={sideMap}
              bumpMap={sideBump}
              bumpScale={config.semiNaked ? 0.036 : 0.022}
              roughnessMap={sideRough}
              roughness={config.semiNaked ? 0.72 : 0.42}
              metalness={0.02}
              sheen={isMobile ? 0 : 0.5}
              sheenColor="#fff7eb"
              sheenRoughness={0.55}
              clearcoat={config.semiNaked ? 0.08 : 0.25}
              clearcoatRoughness={0.3}
            />
          </mesh>

          <mesh position={[0, tier.topY + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[tier.radius - 0.05, 40]} />
            <meshStandardMaterial
              color={config.frostingColor}
              bumpMap={topBump}
              bumpScale={0.02}
              roughness={0.46}
            />
          </mesh>

          {config.hasDrip && (
            <DripRing
              radius={tier.radius}
              topY={tier.topY}
              color={config.dripColor}
              roughness={config.dripGloss}
              seed={idx + 1}
            />
          )}
        </group>
      ))}

      {/* Batched Piped Pearl Borders (1 draw call) */}
      <mesh geometry={pipedBorderGeo}>
        <meshStandardMaterial color={config.frostingColor} roughness={0.44} />
      </mesh>

      {/* Batched Iridescent Sugar Pearls (1 draw call) */}
      <mesh geometry={sugarPearlsGeo}>
        <meshPhysicalMaterial
          color="#fff9f0"
          roughness={0.14}
          metalness={0.18}
          clearcoat={0.95}
        />
      </mesh>

      {/* Sculpted Buttercream Roses (1 merged draw call per rose) */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.45;
        return (
          <mesh
            key={`rose-top-${i}`}
            geometry={roseGeo}
            position={[
              Math.cos(a) * (topTier.radius - 0.13),
              topTier.topY + 0.025,
              Math.sin(a) * (topTier.radius - 0.13),
            ]}
            rotation={[0.2 * Math.sin(a), -a, -0.2 * Math.cos(a)]}
            scale={1.08}
          >
            <meshStandardMaterial color={roseColor} roughness={0.44} />
          </mesh>
        );
      })}
      {tiers.length >= 2 && (
        <mesh
          geometry={roseGeo}
          position={[tiers[0].radius - 0.16, tiers[0].topY + 0.03, 0.56]}
          rotation={[0.25, 0.6, -0.15]}
          scale={1.2}
        >
          <meshStandardMaterial color={roseColor} roughness={0.44} />
        </mesh>
      )}

      {/* Sculpted Tempered Chocolate Sails */}
      <mesh
        geometry={sailGeo}
        position={[-0.12, topTier.topY + 0.02, -0.18]}
        rotation={[0.08, 0.32, -0.12]}
        scale={0.78}
      >
        <meshPhysicalMaterial
          color={sailColor}
          roughness={0.14}
          metalness={0.08}
          clearcoat={0.92}
          clearcoatRoughness={0.09}
        />
      </mesh>
      <mesh
        geometry={sailGeo}
        position={[0.16, topTier.topY + 0.02, -0.22]}
        rotation={[0.12, -0.55, 0.18]}
        scale={0.62}
      >
        <meshPhysicalMaterial
          color={sailColor}
          roughness={0.14}
          metalness={0.08}
          clearcoat={0.92}
          clearcoatRoughness={0.09}
        />
      </mesh>

      {/* Fresh Mint Leaves (1 merged draw call each) */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 + 0.18;
        return (
          <mesh
            key={`mint-${i}`}
            geometry={mintGeo}
            position={[
              Math.cos(a) * (topTier.radius * 0.72),
              topTier.topY + 0.1,
              Math.sin(a) * (topTier.radius * 0.72),
            ]}
            rotation={[0.25, -a, 0.2]}
            scale={1.05}
          >
            <meshStandardMaterial color="#265c29" roughness={0.48} />
          </mesh>
        );
      })}

      {/* Sculpted Fresh Berries (1-2 draw calls each!) */}
      {crownItems.map((berry, idx) => (
        <group key={`berry-${idx}`}>
          {berry.kind === 'strawberry' && (
            <Strawberry3D position={berry.pos} rotation={berry.rot} scale={berry.scale} />
          )}
          {berry.kind === 'blueberry' && (
            <Blueberry3D position={berry.pos} rotation={berry.rot} scale={berry.scale} />
          )}
          {berry.kind === 'raspberry' && (
            <Raspberry3D position={berry.pos} rotation={berry.rot} scale={berry.scale} />
          )}
          {berry.kind === 'blackberry' && (
            <Blackberry3D position={berry.pos} rotation={berry.rot} scale={berry.scale} />
          )}
        </group>
      ))}

      {/* Couture French Macarons */}
      {config.macarons && (
        <group>
          <Macaron3D
            position={[topTier.radius * 0.45, topTier.topY + 0.22, -topTier.radius * 0.32]}
            rotation={[0.4, 0.8, 0.55]}
            color={config.macaronColor}
            scale={0.95}
          />
          <Macaron3D
            position={[-topTier.radius * 0.42, topTier.topY + 0.2, topTier.radius * 0.35]}
            rotation={[-0.35, -0.5, -0.45]}
            color={config.macaronColor}
            scale={0.9}
          />
          {tiers.length >= 2 && (
            <Macaron3D
              position={[tiers[0].radius - 0.18, tiers[0].topY + 0.12, -0.42]}
              rotation={[0.3, 1.1, 0.4]}
              color={config.macaronColor}
              scale={0.95}
            />
          )}
        </group>
      )}

      {/* Batched 24k Edible Gold Leaf Shards (1 draw call) */}
      {config.goldLeaf && (
        <mesh geometry={goldShardsGeo}>
          <meshStandardMaterial
            color="#f2c861"
            metalness={0.96}
            roughness={0.14}
            emissive="#543807"
            emissiveIntensity={0.3}
          />
        </mesh>
      )}

      {/* Batched Crushed Pistachio Garnish (1 draw call) */}
      {config.berryStyle === 'pistachio-gold' && (
        <mesh geometry={pistachioGeo}>
          <meshStandardMaterial color="#7d9c4f" roughness={0.6} />
        </mesh>
      )}
    </group>
  );
}

export function CakeStudioLighting({
  mood = 'noir',
  isMobile = false,
}: {
  mood?: 'noir' | 'candlelight' | 'gallery';
  isMobile?: boolean;
}) {
  const softShadowTex = useMemo(() => (isMobile ? getSoftShadowTexture() : null), [isMobile]);

  const palette = {
    noir: {
      ambient: 0.48,
      keyColor: '#fff4e3',
      keyIntensity: 2.5,
      rimColor: '#ffb7c5',
      rimIntensity: 2.0,
      fillColor: '#9ab4ff',
      fillIntensity: 0.9,
      ringGlow: '#c8a464',
    },
    candlelight: {
      ambient: 0.44,
      keyColor: '#ffd296',
      keyIntensity: 2.8,
      rimColor: '#ff7d6b',
      rimIntensity: 2.1,
      fillColor: '#c98842',
      fillIntensity: 0.95,
      ringGlow: '#e89d54',
    },
    gallery: {
      ambient: 0.74,
      keyColor: '#ffffff',
      keyIntensity: 2.5,
      rimColor: '#f5e7cf',
      rimIntensity: 1.6,
      fillColor: '#dce6ff',
      fillIntensity: 1.15,
      ringGlow: '#e6cfa3',
    },
  }[mood];

  return (
    <>
      <ambientLight intensity={palette.ambient} />
      <directionalLight
        position={[4.5, 6.8, 5.5]}
        intensity={palette.keyIntensity}
        color={palette.keyColor}
        castShadow={!isMobile}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <directionalLight
        position={[-5.5, 3.8, -4.5]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />
      <pointLight
        position={[-4, 1.5, 4]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />

      <Environment resolution={isMobile ? 64 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.7}
          color={palette.keyColor}
          position={[5, 5, 5]}
          scale={[6, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color={palette.rimColor}
          position={[-6, 3, -3]}
          scale={[5, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#f7dca8"
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={7}
        />
      </Environment>

      {/* Baked single-frame shadow on desktop; zero-pass radial shadow disc on mobile! */}
      {isMobile && softShadowTex ? (
        <mesh position={[0, -1.765, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.4, 4.4]} />
          <meshBasicMaterial map={softShadowTex} transparent opacity={0.85} depthWrite={false} />
        </mesh>
      ) : (
        <ContactShadows
          position={[0, -1.75, 0]}
          opacity={0.62}
          scale={7.6}
          blur={2.4}
          far={4}
          frames={1}
          resolution={256}
          color="#030408"
        />
      )}

      {/* Bục triển lãm bằng obsidian bóng gương & vòng sáng vàng đồng */}
      <group position={[0, -1.78, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow={!isMobile}>
          <circleGeometry args={[2.65, 56]} />
          <meshPhysicalMaterial
            color="#0b0e18"
            roughness={0.2}
            metalness={0.38}
            clearcoat={0.78}
            clearcoatRoughness={0.16}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <torusGeometry args={[2.65, 0.016, 8, 64]} />
          <meshStandardMaterial
            color={palette.ringGlow}
            metalness={0.96}
            roughness={0.16}
            emissive={palette.ringGlow}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <torusGeometry args={[1.98, 0.008, 6, 56]} />
          <meshStandardMaterial color="#d4af6a" metalness={0.92} roughness={0.22} />
        </mesh>
      </group>

      <Sparkles
        count={isMobile ? 12 : 28}
        scale={[5.0, 3.8, 5.0]}
        position={[0, 0.3, 0]}
        size={2.2}
        speed={0.24}
        opacity={0.5}
        color="#f2d492"
      />
    </>
  );
}
