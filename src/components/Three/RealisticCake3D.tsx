import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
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

function createSoftTierGeometry(radius: number, height: number): THREE.LatheGeometry {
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

  const geo = new THREE.LatheGeometry(pts, 72);
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted multi-petal buttercream rose for couture finishing */
function ButtercreamRose3D({
  position,
  rotation = [0, 0, 0],
  color,
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Inner tight bud */}
      <mesh position={[0, 0.055, 0]} castShadow>
        <coneGeometry args={[0.045, 0.09, 10]} />
        <meshPhysicalMaterial color={color} roughness={0.42} sheen={0.6} sheenColor="#ffffff" />
      </mesh>
      {/* Inner petal ring */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh
            key={`in-${i}`}
            position={[Math.cos(a) * 0.045, 0.05, Math.sin(a) * 0.045]}
            rotation={[0.38, -a + Math.PI / 2, 0.22]}
            scale={[0.058, 0.072, 0.018]}
            castShadow
          >
            <sphereGeometry args={[1, 10, 8]} />
            <meshPhysicalMaterial color={color} roughness={0.44} sheen={0.65} sheenColor="#fff7f0" />
          </mesh>
        );
      })}
      {/* Outer blooming petals */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = (i / 7) * Math.PI * 2 + 0.35;
        return (
          <mesh
            key={`out-${i}`}
            position={[Math.cos(a) * 0.088, 0.04, Math.sin(a) * 0.088]}
            rotation={[0.58, -a + Math.PI / 2, 0.16]}
            scale={[0.075, 0.085, 0.018]}
            castShadow
          >
            <sphereGeometry args={[1, 10, 8]} />
            <meshPhysicalMaterial color={color} roughness={0.46} sheen={0.65} sheenColor="#fff7f0" />
          </mesh>
        );
      })}
    </group>
  );
}

/** Fresh mint leaf sprigs tucking into the berry crown */
function MintLeaf3D({
  position,
  rotation,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh scale={[0.075, 0.012, 0.16]} castShadow>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhysicalMaterial
          color="#265c29"
          roughness={0.48}
          sheen={0.5}
          sheenColor="#6da665"
          clearcoat={0.25}
        />
      </mesh>
      <mesh position={[0.055, 0.005, -0.04]} rotation={[0, 0.55, 0.12]} scale={[0.055, 0.01, 0.12]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshPhysicalMaterial color="#2f6b32" roughness={0.5} clearcoat={0.22} />
      </mesh>
    </group>
  );
}

/** Sculpted tempered chocolate wave sail rising behind the berry crown */
function ChocolateSail3D({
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
  const geo = useMemo(() => {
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
      curveSegments: 16,
    });
    // Subtle graceful curl across sail width
    const pos = extruded.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      pos.setZ(i, z + Math.sin(y * 3.1) * 0.07 + x * x * 0.45);
    }
    extruded.computeVertexNormals();
    return extruded;
  }, []);

  useEffect(() => {
    return () => geo.dispose();
  }, [geo]);

  return (
    <mesh geometry={geo} position={position} rotation={rotation} scale={scale} castShadow>
      <meshPhysicalMaterial
        color={color}
        roughness={0.14}
        metalness={0.08}
        clearcoat={0.95}
        clearcoatRoughness={0.09}
      />
    </mesh>
  );
}

/** Signature burgundy satin ribbon wrapped around base tier with sculpted bow (Tiệm Bánh CACAO hallmark) */
function SignatureWaistRibbon3D({
  radius,
  y,
  color = '#7c0f22',
}: {
  radius: number;
  y: number;
  color?: string;
}) {
  const bowGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.22, 0.11, 0.12),
      new THREE.Vector3(0.32, 0.0, 0.08),
      new THREE.Vector3(0.18, -0.09, 0.05),
      new THREE.Vector3(0, 0, 0),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.036, 8, false);
  }, []);

  useEffect(() => {
    return () => bowGeo.dispose();
  }, [bowGeo]);

  return (
    <group position={[0, y, 0]}>
      {/* Satin band hugging lower tier */}
      <mesh>
        <cylinderGeometry args={[radius + 0.022, radius + 0.024, 0.13, 64, 1, true]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.26}
          metalness={0.12}
          sheen={1.0}
          sheenRoughness={0.25}
          sheenColor="#ff6580"
          clearcoat={0.45}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Thin gold trim borders along ribbon band */}
      <mesh position={[0, 0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.025, 0.005, 8, 72]} />
        <meshStandardMaterial color="#e0bc72" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh position={[0, -0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.025, 0.005, 8, 72]} />
        <meshStandardMaterial color="#e0bc72" metalness={0.95} roughness={0.18} />
      </mesh>

      {/* Sculpted front bow */}
      <group position={[0, 0, radius + 0.025]}>
        <mesh castShadow>
          <sphereGeometry args={[0.058, 12, 10]} />
          <meshPhysicalMaterial color={color} roughness={0.25} sheen={1} sheenColor="#ff6580" />
        </mesh>
        <mesh geometry={bowGeo} scale={[1, 0.85, 0.7]} castShadow>
          <meshPhysicalMaterial color={color} roughness={0.24} sheen={1} sheenColor="#ff6580" clearcoat={0.4} />
        </mesh>
        <mesh geometry={bowGeo} scale={[-1, 0.85, 0.7]} castShadow>
          <meshPhysicalMaterial color={color} roughness={0.24} sheen={1} sheenColor="#ff6580" clearcoat={0.4} />
        </mesh>
        {/* Two flowing ribbon tails */}
        <mesh position={[-0.08, -0.17, 0.04]} rotation={[0.15, 0, -0.26]} castShadow>
          <boxGeometry args={[0.065, 0.3, 0.01]} />
          <meshPhysicalMaterial color={color} roughness={0.26} sheen={1} sheenColor="#ff6580" />
        </mesh>
        <mesh position={[0.08, -0.19, 0.04]} rotation={[0.18, 0, 0.24]} castShadow>
          <boxGeometry args={[0.065, 0.34, 0.01]} />
          <meshPhysicalMaterial color={color} roughness={0.26} sheen={1} sheenColor="#ff6580" />
        </mesh>
      </group>
    </group>
  );
}

/** Small brushed-gold shop plaque reading "TIỆM BÁNH CACAO · 0975 756 413" */
function GoldShopPlaque3D({ position }: { position: [number, number, number] }) {
  const tex = useMemo(() => createGoldPlaqueTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh position={position} rotation={[-0.22, -0.28, 0]} castShadow>
      <boxGeometry args={[0.38, 0.19, 0.016]} />
      <meshStandardMaterial
        map={tex}
        metalness={0.85}
        roughness={0.22}
      />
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
      <mesh position={[0, -0.055, 0]} scale={[1, 0.44, 1]} castShadow>
        <sphereGeometry args={[0.17, 20, 12]} />
        <meshPhysicalMaterial color={color} roughness={0.3} clearcoat={0.35} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.155, 0.155, 0.048, 20]} />
        <meshStandardMaterial color="#f5ebd9" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.055, 0]} scale={[1, 0.44, 1]} castShadow>
        <sphereGeometry args={[0.17, 20, 12]} />
        <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.38} />
      </mesh>
    </group>
  );
}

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
  const drips = useMemo(() => {
    const count = Math.round(radius * 28);
    const items: { angle: number; length: number; thickness: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const hash = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
      const len = 0.1 + hash * 0.44;
      const thick = 0.02 + hash * 0.015;
      items.push({ angle: a, length: len, thickness: thick });
    }
    return items;
  }, [radius, seed]);

  return (
    <group>
      <mesh position={[0, topY + 0.008, 0]} receiveShadow>
        <cylinderGeometry args={[radius - 0.025, radius + 0.012, 0.036, 64]} />
        <meshPhysicalMaterial
          color={color}
          roughness={roughness}
          metalness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.06}
        />
      </mesh>
      <mesh position={[0, topY - 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.005, 0.028, 12, 64]} />
        <meshPhysicalMaterial
          color={color}
          roughness={roughness}
          clearcoat={1}
          clearcoatRoughness={0.06}
        />
      </mesh>
      {drips.map((d, idx) => {
        const x = Math.cos(d.angle) * (radius + 0.016);
        const z = Math.sin(d.angle) * (radius + 0.016);
        return (
          <group key={idx} position={[x, topY - d.length * 0.5, z]}>
            <mesh>
              <cylinderGeometry args={[d.thickness * 0.85, d.thickness, d.length, 8]} />
              <meshPhysicalMaterial
                color={color}
                roughness={roughness}
                clearcoat={1}
                clearcoatRoughness={0.06}
              />
            </mesh>
            <mesh position={[0, -d.length * 0.5, 0]}>
              <sphereGeometry args={[d.thickness * 1.25, 10, 8]} />
              <meshPhysicalMaterial
                color={color}
                roughness={roughness}
                clearcoat={1}
                clearcoatRoughness={0.06}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function PedestalStand({ style }: { style: 'marble' | 'obsidian' | 'brass' }) {
  const marbleTex = useMemo(() => createMarbleTexture(), []);

  const standGeo = useMemo(() => {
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
    const geo = new THREE.LatheGeometry(pts, 72);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      marbleTex.dispose();
      standGeo.dispose();
    };
  }, [marbleTex, standGeo]);

  return (
    <group position={[0, -1.16, 0]}>
      <mesh geometry={standGeo} receiveShadow castShadow>
        {style === 'marble' ? (
          <meshPhysicalMaterial
            map={marbleTex}
            roughness={0.2}
            metalness={0.04}
            clearcoat={0.65}
            clearcoatRoughness={0.15}
          />
        ) : style === 'brass' ? (
          <meshPhysicalMaterial
            color="#b68f4c"
            roughness={0.22}
            metalness={0.9}
            clearcoat={0.4}
          />
        ) : (
          <meshPhysicalMaterial
            color="#11131b"
            roughness={0.18}
            metalness={0.28}
            clearcoat={0.72}
            clearcoatRoughness={0.14}
          />
        )}
      </mesh>
      {/* Brushed champagne-gold trim rings */}
      <mesh position={[0, -0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.63, 0.018, 12, 80]} />
        <meshStandardMaterial color="#dfb96e" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh position={[0, -0.53, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.76, 0.012, 10, 64]} />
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
}: {
  config: Cake3DConfig;
  autoRotate?: boolean;
  reducedMotion?: boolean;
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

  const { map: sideMap, bumpMap: sideBump, roughnessMap: sideRough } = useMemo(
    () =>
      createCakeSideTextures(
        config.frostingColor,
        config.spongeColor,
        config.fillingColor,
        config.semiNaked
      ),
    [config.frostingColor, config.spongeColor, config.fillingColor, config.semiNaked]
  );

  const topBump = useMemo(() => createFrostingTopBump(), []);

  const tierGeos = useMemo(
    () => tiers.map((t) => createSoftTierGeometry(t.radius, t.height)),
    [tiers]
  );

  useEffect(() => {
    return () => {
      sideMap.dispose();
      sideBump.dispose();
      sideRough.dispose();
    };
  }, [sideMap, sideBump, sideRough]);

  useEffect(() => {
    return () => topBump.dispose();
  }, [topBump]);

  useEffect(() => {
    return () => tierGeos.forEach((g) => g.dispose());
  }, [tierGeos]);

  const topTier = tiers[tiers.length - 1];
  const baseTier = tiers[0];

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

    const outerCount = 12;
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
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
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

    tiers.slice(0, -1).forEach((tier, ti) => {
      const ledgeR = tier.radius - 0.13;
      const baseAngle = 0.55 + ti * 0.32;
      for (let j = 0; j < 6; j++) {
        const a = baseAngle + (j - 2.5) * 0.24;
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
  }, [tiers, topTier, config.berryStyle]);

  // Iridescent sugar pearls scattered tastefully across tier walls
  const sugarPearls = useMemo(() => {
    const arr: { pos: [number, number, number]; r: number }[] = [];
    tiers.forEach((tier, ti) => {
      const count = 14 - ti * 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ti * 0.55;
        const yOff = ((i % 3) - 1) * (tier.height * 0.22);
        arr.push({
          pos: [
            Math.cos(a) * (tier.radius + 0.015),
            tier.centerY + yOff,
            Math.sin(a) * (tier.radius + 0.015),
          ],
          r: i % 2 === 0 ? 0.026 : 0.018,
        });
      }
    });
    return arr;
  }, [tiers]);

  // Gold leaf accents
  const goldShards = useMemo(() => {
    return tiers.flatMap((tier, ti) =>
      [0, 1, 2, 3, 4].map((k) => {
        const a = 0.2 + k * 1.25 + ti * 0.65;
        return {
          pos: [
            Math.cos(a) * (tier.radius + 0.019),
            tier.centerY + (k % 2 === 0 ? 0.13 : -0.09),
            Math.sin(a) * (tier.radius + 0.019),
          ] as [number, number, number],
          rot: [0, -a + Math.PI / 2, (k - 2) * 0.35] as [number, number, number],
          scale: 0.08 + (k % 2) * 0.045,
        };
      })
    );
  }, [tiers]);

  useFrame((_, delta) => {
    if (!rootRef.current || reducedMotion) return;
    if (autoRotate) {
      rootRef.current.rotation.y += delta * 0.22;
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
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              map={sideMap}
              bumpMap={sideBump}
              bumpScale={config.semiNaked ? 0.036 : 0.022}
              roughnessMap={sideRough}
              roughness={config.semiNaked ? 0.72 : 0.42}
              metalness={0.02}
              sheen={0.5}
              sheenColor="#fff7eb"
              sheenRoughness={0.55}
              clearcoat={config.semiNaked ? 0.08 : 0.28}
              clearcoatRoughness={0.3}
            />
          </mesh>

          <mesh position={[0, tier.topY + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[tier.radius - 0.05, 56]} />
            <meshStandardMaterial
              color={config.frostingColor}
              bumpMap={topBump}
              bumpScale={0.02}
              roughness={0.46}
            />
          </mesh>

          {/* Piped pearl border along tier seam */}
          {Array.from({ length: Math.round(tier.radius * 24) }).map((_, bi, arr) => {
            const a = (bi / arr.length) * Math.PI * 2;
            return (
              <mesh
                key={bi}
                position={[
                  Math.cos(a) * (tier.radius + 0.012),
                  tier.bottomY + 0.042,
                  Math.sin(a) * (tier.radius + 0.012),
                ]}
                scale={[1, 0.85, 1]}
              >
                <sphereGeometry args={[0.045, 10, 8]} />
                <meshStandardMaterial color={config.frostingColor} roughness={0.44} />
              </mesh>
            );
          })}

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

      {/* Iridescent Sugar Pearls */}
      {sugarPearls.map((p, i) => (
        <mesh key={`pearl-${i}`} position={p.pos}>
          <sphereGeometry args={[p.r, 10, 8]} />
          <meshPhysicalMaterial
            color="#fff9f0"
            roughness={0.12}
            metalness={0.15}
            clearcoat={1}
            iridescence={0.85}
            iridescenceIOR={1.35}
          />
        </mesh>
      ))}

      {/* Sculpted Buttercream Roses framing the crown & tier ledges */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.45;
        return (
          <ButtercreamRose3D
            key={`rose-top-${i}`}
            position={[
              Math.cos(a) * (topTier.radius - 0.13),
              topTier.topY + 0.025,
              Math.sin(a) * (topTier.radius - 0.13),
            ]}
            rotation={[0.2 * Math.sin(a), -a, -0.2 * Math.cos(a)]}
            color={roseColor}
            scale={1.08}
          />
        );
      })}
      {tiers.length >= 2 && (
        <ButtercreamRose3D
          position={[tiers[0].radius - 0.16, tiers[0].topY + 0.03, 0.56]}
          rotation={[0.25, 0.6, -0.15]}
          color={roseColor}
          scale={1.2}
        />
      )}

      {/* Sculpted Tempered Chocolate Sails rising elegantly behind the crown */}
      <ChocolateSail3D
        position={[-0.12, topTier.topY + 0.02, -0.18]}
        rotation={[0.08, 0.32, -0.12]}
        color={sailColor}
        scale={0.78}
      />
      <ChocolateSail3D
        position={[0.16, topTier.topY + 0.02, -0.22]}
        rotation={[0.12, -0.55, 0.18]}
        color={sailColor}
        scale={0.62}
      />

      {/* Fresh Mint Leaves tucked around the fruit crown */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 + 0.18;
        return (
          <MintLeaf3D
            key={`mint-${i}`}
            position={[
              Math.cos(a) * (topTier.radius * 0.72),
              topTier.topY + 0.1,
              Math.sin(a) * (topTier.radius * 0.72),
            ]}
            rotation={[0.25, -a, 0.2]}
            scale={1.05}
          />
        );
      })}

      {/* Sculpted Fresh Berries */}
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

      {/* 24k Edible Gold Leaf Shards */}
      {config.goldLeaf &&
        goldShards.map((shard, idx) => (
          <mesh
            key={`gold-${idx}`}
            position={shard.pos}
            rotation={shard.rot}
            scale={[shard.scale, shard.scale * 1.4, 0.005]}
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#f2c861"
              metalness={0.98}
              roughness={0.12}
              emissive="#543807"
              emissiveIntensity={0.3}
            />
          </mesh>
        ))}

      {/* Crushed Pistachio Garnish */}
      {config.berryStyle === 'pistachio-gold' &&
        Array.from({ length: 30 }).map((_, i) => {
          const a = (i / 30) * Math.PI * 2;
          const r = topTier.radius * (0.72 + (i % 3) * 0.08);
          return (
            <mesh
              key={`pist-${i}`}
              position={[Math.cos(a) * r, topTier.topY + 0.03, Math.sin(a) * r]}
              rotation={[i * 0.7, i * 1.1, 0.3]}
            >
              <dodecahedronGeometry args={[0.028, 0]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#6e8c45' : '#8cab59'} roughness={0.6} />
            </mesh>
          );
        })}
    </group>
  );
}

export function CakeStudioLighting({
  mood = 'noir',
}: {
  mood?: 'noir' | 'candlelight' | 'gallery';
}) {
  const palette = {
    noir: {
      ambient: 0.45,
      keyColor: '#fff4e3',
      keyIntensity: 2.5,
      rimColor: '#ffb7c5',
      rimIntensity: 2.0,
      fillColor: '#9ab4ff',
      fillIntensity: 0.9,
      ringGlow: '#c8a464',
    },
    candlelight: {
      ambient: 0.4,
      keyColor: '#ffd296',
      keyIntensity: 2.8,
      rimColor: '#ff7d6b',
      rimIntensity: 2.1,
      fillColor: '#c98842',
      fillIntensity: 0.95,
      ringGlow: '#e89d54',
    },
    gallery: {
      ambient: 0.72,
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
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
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
      <pointLight position={[0, -1.2, 2.2]} intensity={0.85} color="#ffdba1" distance={6} />

      <Environment resolution={128} frames={1}>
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

      <ContactShadows
        position={[0, -1.75, 0]}
        opacity={0.65}
        scale={7.8}
        blur={2.4}
        far={4}
        color="#030408"
      />

      {/* Bục triển lãm đa tầng bằng obsidian bóng gương & vòng sáng vàng đồng */}
      <group position={[0, -1.78, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.65, 80]} />
          <meshPhysicalMaterial
            color="#0b0e18"
            roughness={0.18}
            metalness={0.38}
            clearcoat={0.85}
            clearcoatRoughness={0.14}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <torusGeometry args={[2.65, 0.016, 12, 96]} />
          <meshStandardMaterial
            color={palette.ringGlow}
            metalness={0.96}
            roughness={0.16}
            emissive={palette.ringGlow}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <torusGeometry args={[1.98, 0.008, 8, 96]} />
          <meshStandardMaterial color="#d4af6a" metalness={0.92} roughness={0.22} />
        </mesh>
      </group>

      <Sparkles
        count={36}
        scale={[5.0, 3.8, 5.0]}
        position={[0, 0.3, 0]}
        size={2.2}
        speed={0.26}
        opacity={0.55}
        color="#f2d492"
      />
    </>
  );
}
