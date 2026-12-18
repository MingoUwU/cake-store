import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  RotateCw,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  Sun,
  Eye,
} from 'lucide-react';
import { SHOWCASE_3D_VARIANTS, formatVND, type Cake3DConfig } from '../../data/cakes';
import { RealisticCake3D, CakeStudioLighting } from '../Three/RealisticCake3D';
import { WebGLErrorBoundary } from '../Three/WebGLErrorBoundary';
import { useAtelier } from '../../context/AtelierContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

interface CameraPreset {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'full',
    label: 'Toàn Cảnh 3 Tầng',
    detail: 'Dáng bánh 3 tầng cân đối đặt trên đế trưng bày viền vàng đồng sang trọng.',
    position: [0, 0.9, 5.5],
    target: [0, -0.05, 0],
  },
  {
    id: 'crown',
    label: 'Vương Miện Trái Cây',
    detail: 'Cận cảnh dâu tây tươi, việt quất, mâm xôi và vàng lá 24K xếp thủ công trên đỉnh bánh.',
    position: [1.55, 2.35, 2.65],
    target: [0, 1.05, 0],
  },
  {
    id: 'frosting',
    label: 'Lớp Kem & Cốt Bánh',
    detail: 'Bề mặt kem tươi Chantilly trét thủ công lộ nhẹ cốt bông lan vani và lớp nhân mứt quả.',
    position: [-2.25, 0.35, 2.7],
    target: [0, 0.05, 0],
  },
  {
    id: 'drip',
    label: 'Viền Sốt Chảy',
    detail: 'Dòng sốt trái cây và socola bóng mịn ôm lấy viền bắt sò kem quanh từng tầng bánh.',
    position: [2.45, 0.65, 2.35],
    target: [0.35, 0.2, 0.25],
  },
];

const MOOD_LABELS: Record<'noir' | 'candlelight' | 'gallery', string> = {
  noir: 'Studio Đêm',
  candlelight: 'Ánh Nến',
  gallery: 'Ánh Sáng Sáng',
};

function SmoothCameraRig({
  preset,
  zoomOffset,
  controlsRef,
  resetTick,
}: {
  preset: CameraPreset;
  zoomOffset: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  resetTick: number;
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...preset.position));
  const desiredTarget = useRef(new THREE.Vector3(...preset.target));
  const animating = useRef(false);

  useEffect(() => {
    const base = new THREE.Vector3(...preset.position);
    const tgt = new THREE.Vector3(...preset.target);
    const dir = base.clone().sub(tgt).normalize();
    const dist = Math.max(2.3, Math.min(7.4, base.distanceTo(tgt) + zoomOffset));
    desiredPos.current.copy(tgt).addScaledVector(dir, dist);
    desiredTarget.current.copy(tgt);
    animating.current = true;
  }, [preset, zoomOffset, resetTick]);

  useFrame(() => {
    if (!animating.current) return;
    camera.position.lerp(desiredPos.current, 0.08);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, 0.08);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.025) {
      animating.current = false;
    }
  });

  return null;
}

export function Interactive3DShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const { addToCart, setCartOpen, openCustomizer, setCursorLabel } = useAtelier();
  const reducedMotion = useReducedMotion();
  useScrollChoreography(sectionRef);

  const [variantIdx, setVariantIdx] = useState(0);
  const [presetIdx, setPresetIdx] = useState(0);
  const [zoomOffset, setZoomOffset] = useState(0);
  const [resetTick, setResetTick] = useState(0);
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);
  const [lightingMood, setLightingMood] = useState<'noir' | 'candlelight' | 'gallery'>('noir');
  const [wheelZoomEnabled, setWheelZoomEnabled] = useState(false);

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const activeVariant: Cake3DConfig = SHOWCASE_3D_VARIANTS[variantIdx];
  const activePreset = CAMERA_PRESETS[presetIdx];

  const handleSelectPreset = (index: number) => {
    setPresetIdx(index);
    setZoomOffset(0);
    setResetTick((n) => n + 1);
  };

  const handleZoom = (delta: number) => {
    setZoomOffset((prev) => Math.max(-1.8, Math.min(2.0, prev + delta)));
  };

  const handleReset = () => {
    setPresetIdx(0);
    setZoomOffset(0);
    setResetTick((n) => n + 1);
    setAutoRotate(!reducedMotion);
  };

  const handleOrderVariant = () => {
    addToCart({
      productId: activeVariant.id,
      name: activeVariant.name,
      subtitle: activeVariant.edition,
      image: '/images/cacao/cake-tiramisu-ruy-bang.jpg',
      sizeLabel: 'Bánh 3 Tầng Nghệ Thuật (45–60 khách)',
      price: activeVariant.price,
    });
    setCartOpen(true);
  };

  return (
    <section
      id="showcase-3d"
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#070911] py-24 text-[#F7F3EC] md:py-32"
    >
      <div
        data-scroll-parallax="bg"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_48%,rgba(200,164,100,0.12)_0%,rgba(158,27,50,0.08)_38%,transparent_70%)] will-change-transform"
      />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#C8A464]" />
              <span className="text-[10px] font-medium tracking-[0.26em] text-[#E6CFA3] uppercase">
                Trình Diễn Bánh 3D Tương Tác
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.35rem,4.8vw,4.3rem)] leading-[1] font-normal uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  CHIÊM NGƯỠNG TỪNG <span className="italic text-[#E6CFA3]">CHI TIẾT</span> 360°
                </span>
              </span>
            </h2>
          </div>

          <div data-scroll-text data-scroll-delay="0.1" className="lg:col-span-5 lg:text-right">
            <p className="text-sm leading-relaxed text-white/65">
              Kéo chuột để xoay tròn chiếc bánh, phóng to quan sát từng lớp kem tươi, vương miện trái cây và sốt chảy, hoặc chuyển đổi giữa 4 phiên bản màu vị đặc trưng.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Cột Trái: Thông tin & 4 Phiên Bản */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-4">
            <div data-scroll-text className="border border-white/10 bg-white/[0.025] p-6 backdrop-blur-sm">
              <span className="text-[10px] tracking-[0.22em] text-[#C8A464] uppercase">
                {activeVariant.edition}
              </span>
              <h3 className="mt-2 font-serif text-3xl font-normal text-[#F7F3EC]">
                {activeVariant.name}
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-white/70">
                {activeVariant.tagline}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {activeVariant.notes.map((note) => (
                  <span
                    key={note}
                    className="border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[10px] tracking-wide text-[#E6CFA3]"
                  >
                    {note}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex items-baseline justify-between gap-3 border-t border-white/10 pt-5">
                <div>
                  <span className="block text-[9px] tracking-[0.18em] text-white/50 uppercase">
                    Giá Tham Khảo
                  </span>
                  <span className="font-serif text-3xl text-[#E6CFA3]">
                    {formatVND(activeVariant.price)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openCustomizer(activeVariant)}
                    className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2.5 text-[10px] tracking-[0.14em] text-white/90 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Tùy Chỉnh
                  </button>
                  <button
                    type="button"
                    onClick={handleOrderVariant}
                    className="btn-sheen inline-flex items-center gap-1.5 bg-[#9E1B32] px-4 py-2.5 text-[10px] font-medium tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#b5223c] cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Đặt Bánh
                  </button>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-3 text-[10px] tracking-[0.22em] text-white/50 uppercase">
                Chuyển Đổi Phiên Bản Bánh
              </p>
              <div data-scroll-stagger-group className="grid grid-cols-2 gap-2.5">
                {SHOWCASE_3D_VARIANTS.map((variant, idx) => {
                  const active = idx === variantIdx;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      data-scroll-stagger-item
                      onClick={() => setVariantIdx(idx)}
                      className={`group border p-3.5 text-left transition-all duration-300 cursor-pointer ${
                        active
                          ? 'border-[#C8A464] bg-[#C8A464]/12'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="h-3.5 w-3.5 rounded-full ring-2 ring-white/25"
                          style={{ backgroundColor: variant.frostingColor }}
                        />
                        <span className="font-mono text-[10px] text-white/45">
                          0{idx + 1}
                        </span>
                      </div>
                      <span className="mt-2.5 block font-serif text-base leading-tight text-[#F7F3EC]">
                        {variant.name}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-[#E6CFA3]/85">
                        {formatVND(variant.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Cột Phải: Sân Khấu 3D Thực Tế */}
          <div data-scroll-text className="relative flex flex-col border border-white/12 bg-gradient-to-b from-[#0E111E] via-[#090B15] to-[#060811] lg:col-span-8">
            <div className="pointer-events-none absolute inset-x-0 top-10 flex justify-center overflow-hidden select-none">
              <span
                data-scroll-drift="8"
                className="font-serif text-[clamp(2.8rem,8.5vw,7rem)] leading-none font-normal tracking-[0.1em] text-white/[0.035] uppercase whitespace-nowrap will-change-transform"
              >
                TIỆM BÁNH CACAO
              </span>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-5 py-3.5">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-[#E6CFA3] uppercase">
                <Eye className="h-3.5 w-3.5" />
                <span>Sân Khấu 3D Trực Tiếp · Kéo Để Xoay 360°</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['noir', 'candlelight', 'gallery'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLightingMood(m)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[9px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      lightingMood === m
                        ? 'bg-[#C8A464] text-[#060811] font-semibold'
                        : 'border border-white/12 text-white/65 hover:text-white'
                    }`}
                  >
                    <Sun className="h-2.5 w-2.5" />
                    {MOOD_LABELS[m]}
                  </button>
                ))}
              </div>
            </div>

            <div
              data-lenis-prevent={wheelZoomEnabled ? '' : undefined}
              onMouseEnter={() => setCursorLabel('XOAY 360°')}
              onMouseLeave={() => setCursorLabel(null)}
              className="relative h-[440px] w-full cursor-grab active:cursor-grabbing sm:h-[520px] lg:h-[560px]"
            >
              <WebGLErrorBoundary>
                <Canvas
                  shadows
                  dpr={[1, 2]}
                  camera={{ position: [0, 0.9, 5.5], fov: 36 }}
                  gl={{
                    antialias: true,
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.08,
                  }}
                >
                  <CakeStudioLighting mood={lightingMood} />
                  <RealisticCake3D
                    config={activeVariant}
                    autoRotate={autoRotate}
                    reducedMotion={reducedMotion}
                  />
                  <OrbitControls
                    ref={controlsRef}
                    enablePan={false}
                    enableZoom={wheelZoomEnabled}
                    minDistance={2.4}
                    maxDistance={7.6}
                    minPolarAngle={Math.PI * 0.14}
                    maxPolarAngle={Math.PI * 0.56}
                    enableDamping
                    dampingFactor={0.07}
                  />
                  <SmoothCameraRig
                    preset={activePreset}
                    zoomOffset={zoomOffset}
                    controlsRef={controlsRef}
                    resetTick={resetTick}
                  />
                </Canvas>
              </WebGLErrorBoundary>

              <div className="absolute right-4 bottom-4 z-10 flex flex-col gap-1.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => handleZoom(-0.85)}
                  className="flex h-9 w-9 items-center justify-center border border-white/15 bg-[#060811]/85 text-white/85 backdrop-blur-md transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                  aria-label="Phóng to"
                  title="Phóng to"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(0.85)}
                  className="flex h-9 w-9 items-center justify-center border border-white/15 bg-[#060811]/85 text-white/85 backdrop-blur-md transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                  aria-label="Thu nhỏ"
                  title="Thu nhỏ"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`flex h-9 items-center gap-1.5 border px-3 text-[10px] tracking-[0.14em] uppercase backdrop-blur-md transition-colors cursor-pointer ${
                    autoRotate
                      ? 'border-[#C8A464] bg-[#C8A464]/20 text-[#E6CFA3]'
                      : 'border-white/15 bg-[#060811]/85 text-white/70 hover:text-white'
                  }`}
                  title="Bật/tắt tự xoay"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Tự Xoay</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWheelZoomEnabled((v) => !v)}
                  className={`flex h-9 items-center border px-3 text-[10px] tracking-[0.12em] uppercase backdrop-blur-md transition-colors cursor-pointer ${
                    wheelZoomEnabled
                      ? 'border-[#C8A464] bg-[#C8A464]/20 text-[#E6CFA3]'
                      : 'border-white/15 bg-[#060811]/85 text-white/65 hover:text-white'
                  }`}
                  title="Bật cuộn chuột để phóng to thu nhỏ"
                >
                  Zoom Chuột
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex h-9 w-9 items-center justify-center border border-white/15 bg-[#060811]/85 text-white/85 backdrop-blur-md transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                  aria-label="Đặt lại góc nhìn"
                  title="Đặt lại góc nhìn"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="border-t border-white/10 bg-[#060811]/80 px-5 py-4">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="flex flex-wrap gap-2">
                  {CAMERA_PRESETS.map((preset, idx) => {
                    const active = idx === presetIdx;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(idx)}
                        className={`px-3.5 py-1.5 text-[10px] tracking-[0.14em] uppercase transition-all cursor-pointer ${
                          active
                            ? 'bg-[#9E1B32] text-[#F7F3EC]'
                            : 'border border-white/12 text-white/65 hover:border-[#C8A464]/60 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-white/65 md:max-w-sm md:text-right">
                  {activePreset.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
