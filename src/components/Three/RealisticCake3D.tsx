import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { Cake3DConfig } from '../../data/cakes';
import {
  createCakeSideTextures,
  createFrostingTopBump,
  createMarbleTexture,
} from './ProceduralCakeTextures';
import {
  Strawberry3D,
  Blueberry3D,
  Raspberry3D,
  Blackberry3D,
} from './RealisticBerries';

function createSoftTierGeometry(radius: number, height: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const bevel = 0.065;
  const halfH = height / 2;

  pts.push(new THREE.Vector2(0.001, -halfH));
  pts.push(new THREE.Vector2(radius - bevel * 0.6, -halfH));
  pts.push(new THREE.Vector2(radius, -halfH + bevel * 0.5));
  // Subtle organic hand-frosted waist curve
  pts.push(new THREE.Vector2(radius + 0.012, 0));
  pts.push(new THREE.Vector2(radius, halfH - bevel));
  pts.push(new THREE.Vector2(radius - bevel * 0.35, halfH - bevel * 0.25));
  pts.push(new THREE.Vector2(radius - bevel, halfH));
  pts.push(new THREE.Vector2(0.001, halfH));

  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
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
      {/* Bottom shell */}
      <mesh position={[0, -0.055, 0]} scale={[1, 0.44, 1]} castShadow>
        <sphereGeometry args={[0.17, 20, 12]} />
        <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.25} />
      </mesh>
      {/* Cream ganache filling */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.155, 0.155, 0.048, 20]} />
        <meshStandardMaterial color="#f5ebd9" roughness={0.55} />
      </mesh>
      {/* Top shell */}
      <mesh position={[0, 0.055, 0]} scale={[1, 0.44, 1]} castShadow>
        <sphereGeometry args={[0.17, 20, 12]} />
        <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.3} />
      </mesh>
    </group>
  );
}

function PipedRosette({
  position,
  color,
  scale = 1,
}: {
  position: [number, number, number];
  color: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <torusGeometry args={[0.055, 0.026, 8, 14]} />
        <meshStandardMaterial color={color} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.052, 0]} castShadow>
        <coneGeometry args={[0.048, 0.075, 8]} />
        <meshStandardMaterial color={color} roughness={0.45} />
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
    const count = Math.round(radius * 26);
    const items: { angle: number; length: number; thickness: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const hash = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
      const len = 0.12 + hash * 0.42;
      const thick = 0.022 + (hash * 0.015);
      items.push({ angle: a, length: len, thickness: thick });
    }
    return items;
  }, [radius, seed]);

  return (
    <group>
      {/* Top glossy glaze cap */}
      <mesh position={[0, topY + 0.008, 0]} receiveShadow>
        <cylinderGeometry args={[radius - 0.025, radius + 0.012, 0.036, 56]} />
        <meshPhysicalMaterial
          color={color}
          roughness={roughness}
          metalness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.07}
        />
      </mesh>
      {/* Smooth rim lip */}
      <mesh position={[0, topY - 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.005, 0.028, 12, 56]} />
        <meshPhysicalMaterial
          color={color}
          roughness={roughness}
          clearcoat={1}
          clearcoatRoughness={0.07}
        />
      </mesh>
      {/* Organic teardrops */}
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
                clearcoatRoughness={0.07}
              />
            </mesh>
            <mesh position={[0, -d.length * 0.5, 0]}>
              <sphereGeometry args={[d.thickness * 1.25, 10, 8]} />
              <meshPhysicalMaterial
                color={color}
                roughness={roughness}
                clearcoat={1}
                clearcoatRoughness={0.07}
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
      new THREE.Vector2(0.76, -0.58),
      new THREE.Vector2(0.72, -0.5),
      new THREE.Vector2(0.36, -0.4),
      new THREE.Vector2(0.24, -0.22),
      new THREE.Vector2(0.3, -0.09),
      new THREE.Vector2(1.58, -0.06),
      new THREE.Vector2(1.62, 0.0),
      new THREE.Vector2(1.56, 0.02),
      new THREE.Vector2(0.001, 0.02),
    ];
    const geo = new THREE.LatheGeometry(pts, 64);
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
            roughness={0.22}
            metalness={0.04}
            clearcoat={0.55}
            clearcoatRoughness={0.18}
          />
        ) : style === 'brass' ? (
          <meshPhysicalMaterial
            color="#b68f4c"
            roughness={0.24}
            metalness={0.88}
            clearcoat={0.35}
          />
        ) : (
          <meshPhysicalMaterial
            color="#12141c"
            roughness={0.22}
            metalness={0.25}
            clearcoat={0.6}
            clearcoatRoughness={0.18}
          />
        )}
      </mesh>
      {/* Champagne-gold rim collar around platter edge */}
      <mesh position={[0, -0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.6, 0.018, 12, 72]} />
        <meshStandardMaterial color="#d4af6a" metalness={0.92} roughness={0.2} />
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

  const { map: sideMap, bumpMap: sideBump } = useMemo(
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
    };
  }, [sideMap, sideBump]);

  useEffect(() => {
    return () => {
      topBump.dispose();
    };
  }, [topBump]);

  useEffect(() => {
    return () => {
      tierGeos.forEach((g) => g.dispose());
    };
  }, [tierGeos]);

  const topTier = tiers[tiers.length - 1];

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

    // Outer crown ring
    const outerCount = 11;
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
    // Inner elevated peak
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const kind = pool[(i + 1) % pool.length];
      list.push({
        kind,
        pos: [Math.cos(a) * (r * 0.35), y + 0.16, Math.sin(a) * (r * 0.35)],
        rot: [0.22, a, -0.18],
        scale: kind === 'strawberry' ? 0.38 : 0.31,
      });
    }
    // Center hero berry
    list.push({
      kind: pool[0],
      pos: [0, y + 0.24, 0],
      rot: [0.15, 0.4, -0.12],
      scale: 0.42,
    });

    // Asymmetric couture cascade down the front-right face across tiers
    tiers.slice(0, -1).forEach((tier, ti) => {
      const ledgeR = tier.radius - 0.14;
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

  // Gold leaf accents
  const goldShards = useMemo(() => {
    return tiers.flatMap((tier, ti) =>
      [0, 1, 2, 3].map((k) => {
        const a = 0.25 + k * 1.48 + ti * 0.65;
        return {
          pos: [
            Math.cos(a) * (tier.radius + 0.018),
            tier.centerY + (k % 2 === 0 ? 0.12 : -0.09),
            Math.sin(a) * (tier.radius + 0.018),
          ] as [number, number, number],
          rot: [0, -a + Math.PI / 2, (k - 1.5) * 0.35] as [number, number, number],
          scale: 0.08 + (k % 2) * 0.045,
        };
      })
    );
  }, [tiers]);

  // Gentle studio turntable motion
  useFrame((_, delta) => {
    if (!rootRef.current || reducedMotion) return;
    if (autoRotate) {
      rootRef.current.rotation.y += delta * 0.24;
    }
  });

  // Shift whole cake vertically so it stays centered regardless of 1, 2, or 3 tiers
  const verticalCenterOffset = config.tiers === 1 ? 0.42 : config.tiers === 2 ? 0.18 : 0.0;

  return (
    <group ref={rootRef} position={[0, verticalCenterOffset, 0]}>
      <PedestalStand style={config.pedestalStyle} />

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
              bumpScale={config.semiNaked ? 0.032 : 0.016}
              roughness={config.semiNaked ? 0.56 : 0.38}
              metalness={0.02}
              sheen={0.45}
              sheenColor="#fff7eb"
              sheenRoughness={0.6}
              clearcoat={config.semiNaked ? 0.08 : 0.26}
              clearcoatRoughness={0.35}
            />
          </mesh>

          {/* Top cream spiral cap */}
          <mesh position={[0, tier.topY + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[tier.radius - 0.05, 48]} />
            <meshStandardMaterial
              color={config.frostingColor}
              bumpMap={topBump}
              bumpScale={0.018}
              roughness={0.48}
            />
          </mesh>

          {/* Piped buttercream pearl trim at tier base */}
          {Array.from({ length: Math.round(tier.radius * 22) }).map((_, bi, arr) => {
            const a = (bi / arr.length) * Math.PI * 2;
            return (
              <mesh
                key={bi}
                position={[
                  Math.cos(a) * (tier.radius + 0.01),
                  tier.bottomY + 0.042,
                  Math.sin(a) * (tier.radius + 0.01),
                ]}
                scale={[1, 0.85, 1]}
              >
                <sphereGeometry args={[0.048, 10, 8]} />
                <meshStandardMaterial color={config.frostingColor} roughness={0.46} />
              </mesh>
            );
          })}

          {/* Glossy Drip Glaze */}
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

      {/* Sculpted Piped Rosettes on top & tier ledges */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        return (
          <PipedRosette
            key={`ros-${i}`}
            position={[
              Math.cos(a) * (topTier.radius - 0.14),
              topTier.topY + 0.025,
              Math.sin(a) * (topTier.radius - 0.14),
            ]}
            color={config.frostingColor}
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
              color="#ebc25d"
              metalness={0.98}
              roughness={0.14}
              emissive="#4a3106"
              emissiveIntensity={0.25}
            />
          </mesh>
        ))}

      {/* Pistachio crushed crown garnish */}
      {config.berryStyle === 'pistachio-gold' &&
        Array.from({ length: 28 }).map((_, i) => {
          const a = (i / 28) * Math.PI * 2;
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
      ambient: 0.42,
      keyColor: '#fff4e3',
      keyIntensity: 2.3,
      rimColor: '#ffb7c5',
      rimIntensity: 1.85,
      fillColor: '#9ab4ff',
      fillIntensity: 0.85,
    },
    candlelight: {
      ambient: 0.38,
      keyColor: '#ffd296',
      keyIntensity: 2.6,
      rimColor: '#ff7d6b',
      rimIntensity: 2.0,
      fillColor: '#c98842',
      fillIntensity: 0.9,
    },
    gallery: {
      ambient: 0.68,
      keyColor: '#ffffff',
      keyIntensity: 2.4,
      rimColor: '#f5e7cf',
      rimIntensity: 1.5,
      fillColor: '#dce6ff',
      fillIntensity: 1.1,
    },
  }[mood];

  return (
    <>
      <ambientLight intensity={palette.ambient} />
      <directionalLight
        position={[4.5, 6.5, 5.5]}
        intensity={palette.keyIntensity}
        color={palette.keyColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight
        position={[-5.5, 3.5, -4.5]}
        intensity={palette.rimIntensity}
        color={palette.rimColor}
      />
      <pointLight
        position={[-4, 1.5, 4]}
        intensity={palette.fillIntensity}
        color={palette.fillColor}
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color={palette.keyColor}
          position={[5, 5, 5]}
          scale={[6, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.7}
          color={palette.rimColor}
          position={[-6, 3, -3]}
          scale={[5, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.3}
          color="#f7dca8"
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={7}
        />
      </Environment>

      <ContactShadows
        position={[0, -1.75, 0]}
        opacity={0.62}
        scale={7.8}
        blur={2.4}
        far={4}
        color="#030408"
      />

      {/* Bục triển lãm tròn viền vàng đồng & hạt ánh sáng vàng nhẹ */}
      <group position={[0, -1.78, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.55, 72]} />
          <meshPhysicalMaterial
            color="#0b0e18"
            roughness={0.22}
            metalness={0.35}
            clearcoat={0.75}
            clearcoatRoughness={0.16}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <torusGeometry args={[2.55, 0.014, 12, 96]} />
          <meshStandardMaterial
            color="#d8b26e"
            metalness={0.95}
            roughness={0.18}
            emissive="#573d11"
            emissiveIntensity={0.35}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <torusGeometry args={[1.92, 0.008, 8, 96]} />
          <meshStandardMaterial color="#c8a464" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>

      <Sparkles
        count={34}
        scale={[4.8, 3.6, 4.8]}
        position={[0, 0.25, 0]}
        size={2.1}
        speed={0.28}
        opacity={0.55}
        color="#f2d492"
      />
    </>
  );
}
