import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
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
  Layers,
  Crosshair,
} from 'lucide-react';
import { SHOWCASE_3D_VARIANTS, formatVND, type Cake3DConfig } from '../../data/cakes';
import { RealisticCake3D, CakeStudioLighting } from '../Three/RealisticCake3D';
import { WebGLErrorBoundary } from '../Three/WebGLErrorBoundary';
import { useAtelier } from '../../context/AtelierContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { useIsMobile, useViewportActive } from '../../hooks/useDevicePerformance';

interface CameraPreset {
  id: string;
  code: string;
  label: string;
  detail: string;
  position: [number, number, number];
  target: [number, number, number];
  hotspotPos?: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'full',
    code: '00',
    label: 'Toàn Cảnh 3 Tầng',
    detail: 'Dáng bánh 3 tầng cân đối đặt trên bục triển lãm obsidian viền vàng đồng.',
    position: [0, 0.95, 5.7],
    target: [0, -0.02, 0],
  },
  {
    id: 'crown',
    code: '01',
    label: 'Vương Miện & Cánh Socola',
    detail: 'Cận cảnh dâu tây, việt quất, mâm xôi, lá bạc hà tươi, hoa kem và cánh socola uốn.',
    position: [1.55, 2.35, 2.7],
    target: [0, 1.08, 0],
    hotspotPos: [0.22, 1.42, 0.42],
  },
  {
    id: 'frosting',
    code: '02',
    label: 'Kết Cấu Kem & Ngọc Trai',
    detail: 'Bề mặt kem thủ công mịn mượt điểm ngọc trai đường xà cừ và vàng lá 24K.',
    position: [-2.25, 0.35, 2.65],
    target: [0, 0.12, 0],
    hotspotPos: [-0.95, 0.28, 0.45],
  },
  {
    id: 'ribbon',
    code: '03',
    label: 'Nơ Lụa Đỏ & Tag CACAO',
    detail: 'Dải ruy băng lụa đỏ viền chỉ vàng thắt nơ điêu khắc cùng bảng tên vàng đồng đặc trưng.',
    position: [0.7, -0.55, 3.15],
    target: [0, -0.82, 0.65],
    hotspotPos: [0.15, -0.95, 1.38],
  },
];

const MOOD_LABELS: Record<'noir' | 'candlelight' | 'gallery', string> = {
  noir: 'Studio Đêm',
  candlelight: 'Ánh Nến',
  gallery: 'Sáng Tự Nhiên',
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
  const { camera, size } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...preset.position));
  const desiredTarget = useRef(new THREE.Vector3(...preset.target));
  const animating = useRef(false);
  const initialized = useRef(false);

  const aspect = size.width / Math.max(1, size.height);
  const narrowBoost = size.width < 640 ? 1.28 : 1;
  const aspectBoost = aspect < 1.35 ? 1.35 / Math.max(0.68, aspect) : 1;
  const mobileZoomMultiplier = Math.min(1.58, Math.max(narrowBoost, aspectBoost));

  useEffect(() => {
    const base = new THREE.Vector3(...preset.position);
    const tgt = new THREE.Vector3(...preset.target);
    const dir = base.clone().sub(tgt).normalize();
    const scaledBaseDist = base.distanceTo(tgt) * mobileZoomMultiplier;
    const dist = Math.max(2.6, Math.min(9.5, scaledBaseDist + zoomOffset));
    desiredPos.current.copy(tgt).addScaledVector(dir, dist);
    desiredTarget.current.copy(tgt);

    if (!initialized.current) {
      initialized.current = true;
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      animating.current = false;
    } else {
      animating.current = true;
    }
  }, [preset, zoomOffset, resetTick, mobileZoomMultiplier, camera, controlsRef]);

  useFrame(() => {
    if (!animating.current) return;
    camera.position.lerp(desiredPos.current, 0.1);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, 0.1);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.025) {
      animating.current = false;
    }
  });

  return null;
}

function InteractiveHotspots({
  activeIdx,
  onSelect,
}: {
  activeIdx: number;
  onSelect: (idx: number) => void;
}) {
  return (
    <group>
      {CAMERA_PRESETS.map((preset, idx) => {
        if (!preset.hotspotPos) return null;
        const isSelected = activeIdx === idx;
        return (
          <Html
            key={preset.id}
            position={preset.hotspotPos}
            center
            zIndexRange={[15, 0]}
          >
            <button
              type="button"
              onClick={() => onSelect(idx)}
              className={`group flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-medium tracking-[0.12em] whitespace-nowrap backdrop-blur-md transition-all duration-300 cursor-pointer sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[10px] ${
                isSelected
                  ? 'border-[#E6CFA3] bg-[#9E1B32]/92 text-[#FFF8EE] shadow-[0_0_20px_rgba(200,164,100,0.6)] scale-105'
                  : 'border-[#E6CFA3]/60 bg-[#060811]/82 text-[#E6CFA3] hover:border-[#E6CFA3] hover:bg-[#060811]/95'
              }`}
            >
              <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E6CFA3] opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E6CFA3] sm:h-2 sm:w-2" />
              </span>
              <span>{preset.code}</span>
              <span className="hidden sm:inline">{preset.label}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}

export function Interactive3DShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const { addToCart, setCartOpen, openCustomizer, setCursorLabel, isCustomizerOpen } = useAtelier();
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const { isNear, isVisible } = useViewportActive(sectionRef, isMobile ? '100px 0px' : '280px 0px');
  useScrollChoreography(sectionRef);

  const [variantIdx, setVariantIdx] = useState(0);
  const [presetIdx, setPresetIdx] = useState(0);
  const [zoomOffset, setZoomOffset] = useState(0);
  const [resetTick, setResetTick] = useState(0);
  const [autoRotate, setAutoRotate] = useState(!reducedMotion);
  const [lightingMood, setLightingMood] = useState<'noir' | 'candlelight' | 'gallery'>('noir');
  const [wheelZoomEnabled, setWheelZoomEnabled] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const activeVariant: Cake3DConfig = SHOWCASE_3D_VARIANTS[variantIdx];
  const activePreset = CAMERA_PRESETS[presetIdx];

  const handleSelectPreset = (index: number) => {
    setPresetIdx(index);
    setZoomOffset(0);
    setResetTick((n) => n + 1);
    if (index !== 0) setAutoRotate(false);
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
      className="relative overflow-hidden bg-[#060811] py-14 text-[#F7F3EC] sm:py-24 md:py-32 lg:py-36"
    >
      {/* Nền ánh sáng triển lãm đa tầng */}
      <div
        data-scroll-parallax="bg"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_62%_48%,rgba(200,164,100,0.16)_0%,rgba(158,27,50,0.1)_38%,transparent_70%)] will-change-transform"
      />
      <div className="atelier-grain pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/45 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-14">
        {/* Tiêu đề biên tập */}
        <div className="grid gap-4 sm:gap-8 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-7">
            <div data-scroll-text className="flex items-center gap-3 sm:gap-4">
              <span data-scroll-rule className="h-[1px] w-7 shrink-0 bg-[#C8A464] sm:w-10" />
              <span className="text-[9px] font-medium tracking-[0.2em] text-[#E6CFA3] uppercase sm:text-[10px] sm:tracking-[0.28em]">
                Phòng Triển Lãm 3D · Tiệm Bánh CACAO
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-3.5 font-serif text-[clamp(1.75rem,7vw,4.5rem)] leading-[1.02] font-normal uppercase sm:mt-5 sm:leading-[0.98]"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  CHIÊM NGƯỠNG TỪNG <span className="italic text-[#E6CFA3]">CHI TIẾT</span> 360°
                </span>
              </span>
            </h2>
          </div>

          <div data-scroll-text data-scroll-delay="0.1" className="min-w-0 lg:col-span-5 lg:text-right">
            <p className="text-xs leading-relaxed text-white/65 sm:text-sm">
              Chạm vào các điểm sáng 3D ngay trên thân bánh hoặc kéo xoay 360° để soi rõ từng cánh hoa kem, ruy băng lụa đỏ thắt nơ, cánh socola và lớp sốt chảy.
            </p>
          </div>
        </div>

        {/* Khung Triển Lãm Chính */}
        <div className="mt-7 grid gap-5 sm:mt-12 sm:gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Cột Trái (Mobile xếp dưới Sân khấu 3D): Hồ Sơ Tác Phẩm & Swatch Hộp Trang Sức */}
          <div className="order-2 flex min-w-0 flex-col justify-between gap-5 sm:gap-6 lg:order-1 lg:col-span-4">
            <div
              data-scroll-text
              className="relative overflow-hidden border border-[#C8A464]/25 bg-gradient-to-b from-white/[0.045] to-white/[0.015] p-4 shadow-[0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-7"
            >
              {/* Viền góc vàng kiến trúc */}
              <span className="pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 border-t border-l border-[#C8A464]/70 sm:h-4 sm:w-4" />
              <span className="pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5 border-r border-b border-[#C8A464]/70 sm:h-4 sm:w-4" />

              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[9px] font-medium tracking-[0.18em] text-[#C8A464] uppercase sm:text-[10px] sm:tracking-[0.22em]">
                  {activeVariant.edition}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#C8A464]/30 bg-[#C8A464]/10 px-2 py-0.5 text-[9px] tracking-[0.12em] text-[#E6CFA3] uppercase sm:gap-1.5 sm:px-2.5">
                  <Layers className="h-3 w-3" />
                  {activeVariant.tiers} Tầng
                </span>
              </div>

              <h3 className="mt-2.5 font-serif text-2xl leading-tight font-normal text-[#F7F3EC] sm:mt-3 sm:text-3xl">
                {activeVariant.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/70 sm:mt-3">
                {activeVariant.tagline}
              </p>

              {/* Cấu trúc tầng bánh */}
              <div className="mt-4 space-y-1.5 border-y border-white/10 py-3 text-[11px] sm:mt-5 sm:space-y-2 sm:py-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/45">Bề mặt kem</span>
                  <span className="text-right font-medium text-[#F7F3EC]">
                    {activeVariant.semiNaked ? 'Trét mộc Chantilly lộ cốt' : 'Sọc đứng couture mịn lụa'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/45">Điểm nhấn</span>
                  <span className="text-right font-medium text-[#E6CFA3]">
                    Ruy băng lụa đỏ · Vàng lá 24K
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/45">Quy mô phục vụ</span>
                  <span className="text-right font-medium text-[#F7F3EC]">45 – 60 khách tiệc</span>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-1.5 sm:mt-4">
                {activeVariant.notes.map((note) => (
                  <span
                    key={note}
                    className="border border-white/12 bg-[#060811]/60 px-2 py-0.5 text-[9px] tracking-wide text-[#E6CFA3] sm:px-2.5 sm:py-1 sm:text-[10px]"
                  >
                    {note}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-3 pt-1 sm:mt-6 sm:flex-row sm:items-baseline sm:justify-between sm:pt-2">
                <div className="flex items-baseline justify-between sm:block">
                  <span className="text-[9px] tracking-[0.18em] text-white/45 uppercase sm:block">
                    Giá Tham Khảo
                  </span>
                  <span className="font-serif text-2xl text-[#E6CFA3] sm:text-3xl">
                    {formatVND(activeVariant.price)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={() => openCustomizer(activeVariant)}
                    className="inline-flex items-center justify-center gap-1.5 border border-[#E6CFA3]/35 bg-white/[0.03] px-3 py-2.5 text-[10px] tracking-[0.12em] text-white/90 uppercase transition-colors hover:border-[#E6CFA3] hover:text-[#E6CFA3] cursor-pointer sm:px-3.5 sm:tracking-[0.14em]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Tùy Chỉnh
                  </button>
                  <button
                    type="button"
                    onClick={handleOrderVariant}
                    className="btn-sheen inline-flex items-center justify-center gap-1.5 bg-[#9E1B32] px-3 py-2.5 text-[10px] font-medium tracking-[0.12em] text-white uppercase shadow-[0_10px_28px_rgba(158,27,50,0.45)] transition-colors hover:bg-[#b5223c] cursor-pointer sm:px-4 sm:tracking-[0.14em]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Đặt Bánh
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Phiên Bản Dạng Jewel Swatches */}
            <div>
              <div className="mb-2.5 flex items-center justify-between text-[10px] tracking-[0.18em] text-white/50 uppercase sm:mb-3 sm:tracking-[0.2em]">
                <span>Chọn Phiên Bản Trưng Bày</span>
                <span className="font-mono text-[#E6CFA3]">0{variantIdx + 1} / 04</span>
              </div>
              <div data-scroll-stagger-group className="grid grid-cols-2 gap-2 sm:gap-2.5">
                {SHOWCASE_3D_VARIANTS.map((variant, idx) => {
                  const active = idx === variantIdx;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      data-scroll-stagger-item
                      onClick={() => setVariantIdx(idx)}
                      className={`group relative overflow-hidden border p-2.5 text-left transition-all duration-300 cursor-pointer sm:p-3.5 ${
                        active
                          ? 'border-[#C8A464] bg-gradient-to-br from-[#C8A464]/18 to-[#9E1B32]/12 shadow-[0_12px_30px_rgba(0,0,0,0.35)]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.04]'
                      }`}
                    >
                      {active && (
                        <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#9E1B32] via-[#E6CFA3] to-[#C8A464]" />
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center -space-x-1">
                          <span
                            className="h-3.5 w-3.5 rounded-full ring-2 ring-[#060811] sm:h-4 sm:w-4"
                            style={{ backgroundColor: variant.frostingColor }}
                          />
                          <span
                            className="h-3.5 w-3.5 rounded-full ring-2 ring-[#060811] sm:h-4 sm:w-4"
                            style={{ backgroundColor: variant.dripColor }}
                          />
                        </div>
                        <span className="font-mono text-[9px] text-white/45 sm:text-[10px]">
                          0{idx + 1}
                        </span>
                      </div>
                      <span className="mt-2 block truncate font-serif text-sm leading-tight text-[#F7F3EC] sm:mt-2.5 sm:text-base">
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

          {/* Cột Phải (Mobile hiển thị ĐẦU TIÊN): Sân Khấu 3D Đẳng Cấp Phòng Triển Lãm */}
          <div
            data-scroll-text
            className="order-1 relative flex min-w-0 flex-col overflow-hidden border border-[#C8A464]/22 bg-[radial-gradient(ellipse_at_top,#171B2E_0%,#0B0E1A_48%,#05070E_100%)] shadow-[0_32px_100px_rgba(0,0,0,0.65)] lg:order-2 lg:col-span-8"
          >
            {/* 4 Góc Ống Ngắm Vàng Kiến Trúc */}
            <span className="pointer-events-none absolute top-2.5 left-2.5 z-20 h-3.5 w-3.5 border-t border-l border-[#C8A464]/50 sm:top-3 sm:left-3 sm:h-4 sm:w-4" />
            <span className="pointer-events-none absolute top-2.5 right-2.5 z-20 h-3.5 w-3.5 border-t border-r border-[#C8A464]/50 sm:top-3 sm:right-3 sm:h-4 sm:w-4" />

            {/* Chữ nền kiến trúc khổng lồ trôi theo cuộn */}
            <div className="pointer-events-none absolute inset-x-0 top-12 flex justify-center overflow-hidden select-none sm:top-14">
              <span
                data-scroll-drift="8"
                className="font-serif text-[clamp(2.2rem,9.5vw,7.8rem)] leading-none font-normal tracking-[0.14em] text-stroke-gold uppercase whitespace-nowrap will-change-transform"
              >
                TIỆM BÁNH CACAO
              </span>
            </div>

            {/* HUD Thanh Trên */}
            <div className="relative z-10 flex flex-col gap-2 border-b border-white/10 bg-[#060811]/55 px-3.5 py-2.5 backdrop-blur-md sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-3.5">
              <div className="flex items-center gap-2 text-[9px] tracking-[0.16em] text-[#E6CFA3] uppercase sm:gap-2.5 sm:text-[10px] sm:tracking-[0.2em]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E6CFA3] shadow-[0_0_8px_#E6CFA3]" />
                <Eye className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Trưng Bày 3D · Kéo Xoay 360°</span>
              </div>

              <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                <button
                  type="button"
                  onClick={() => setShowHotspots((v) => !v)}
                  className={`inline-flex shrink-0 items-center gap-1 px-2 py-1 text-[9px] tracking-[0.1em] uppercase transition-colors cursor-pointer sm:px-2.5 sm:tracking-[0.12em] ${
                    showHotspots
                      ? 'border border-[#C8A464]/60 bg-[#C8A464]/18 text-[#E6CFA3]'
                      : 'border border-white/12 text-white/55 hover:text-white'
                  }`}
                >
                  <Crosshair className="h-2.5 w-2.5" />
                  Điểm Soi
                </button>
                {(['noir', 'candlelight', 'gallery'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLightingMood(m)}
                    className={`inline-flex shrink-0 items-center gap-1 px-2 py-1 text-[9px] tracking-[0.1em] uppercase transition-colors cursor-pointer sm:px-2.5 sm:tracking-[0.12em] ${
                      lightingMood === m
                        ? 'bg-[#C8A464] font-semibold text-[#060811]'
                        : 'border border-white/12 text-white/65 hover:text-white'
                    }`}
                  >
                    <Sun className="h-2.5 w-2.5" />
                    {MOOD_LABELS[m]}
                  </button>
                ))}
              </div>
            </div>

            {/* Vùng Canvas 3D Rộng Thoáng (Absolute inset-0 để không bao giờ phình CSS Grid trên mobile) */}
            <div
              data-lenis-prevent={wheelZoomEnabled ? '' : undefined}
              onMouseEnter={() => setCursorLabel('XOAY 360°')}
              onMouseLeave={() => setCursorLabel(null)}
              className="relative h-[305px] w-full flex-1 overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing sm:h-[500px] lg:h-[600px]"
            >
              <div className="absolute inset-0">
                {isNear && !isCustomizerOpen ? (
                  <WebGLErrorBoundary>
                    <Canvas
                      shadows={!isMobile}
                      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
                      frameloop={isVisible ? 'always' : 'demand'}
                      camera={{ position: [0, 0.95, 5.7], fov: 36 }}
                      gl={{
                        antialias: true,
                        powerPreference: isMobile ? 'default' : 'high-performance',
                        toneMapping: THREE.ACESFilmicToneMapping,
                        toneMappingExposure: 1.12,
                      }}
                    >
                      <CakeStudioLighting mood={lightingMood} isMobile={isMobile} />
                      <RealisticCake3D
                        config={activeVariant}
                        autoRotate={autoRotate && isVisible}
                        reducedMotion={reducedMotion}
                        isMobile={isMobile}
                      />
                      {showHotspots && (
                        <InteractiveHotspots
                          activeIdx={presetIdx}
                          onSelect={handleSelectPreset}
                        />
                      )}
                      <OrbitControls
                        ref={controlsRef}
                        enablePan={false}
                        enableZoom={wheelZoomEnabled}
                        minDistance={2.5}
                        maxDistance={9.8}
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
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-center">
                    <span className="h-14 w-14 rounded-full border border-[#C8A464]/35 bg-[#C8A464]/10" />
                    <span className="text-[10px] tracking-[0.22em] text-[#E6CFA3]/65 uppercase">
                      Sân Khấu 3D Đang Sẵn Sàng
                    </span>
                  </div>
                )}
              </div>

              {/* Thanh Điều Khiển Nổi Kính Mờ */}
              <div className="absolute right-2.5 bottom-2.5 z-10 flex flex-row gap-0.5 border border-white/12 bg-[#060811]/82 p-1 backdrop-blur-xl sm:right-4 sm:bottom-4 sm:gap-1.5 sm:p-1.5">
                <button
                  type="button"
                  onClick={() => handleZoom(-0.85)}
                  className="flex h-7 w-7 items-center justify-center text-white/85 transition-colors hover:bg-white/10 hover:text-[#E6CFA3] cursor-pointer sm:h-8 sm:w-8"
                  aria-label="Phóng to"
                  title="Phóng to"
                >
                  <ZoomIn className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(0.85)}
                  className="flex h-7 w-7 items-center justify-center text-white/85 transition-colors hover:bg-white/10 hover:text-[#E6CFA3] cursor-pointer sm:h-8 sm:w-8"
                  aria-label="Thu nhỏ"
                  title="Thu nhỏ"
                >
                  <ZoomOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <span className="hidden w-[1px] bg-white/12 sm:block" />
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`flex h-7 items-center gap-1.5 px-2 text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer sm:h-8 sm:px-2.5 ${
                    autoRotate
                      ? 'bg-[#C8A464]/20 text-[#E6CFA3]'
                      : 'text-white/70 hover:text-white'
                  }`}
                  title="Bật/tắt tự xoay"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Tự Xoay</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWheelZoomEnabled((v) => !v)}
                  className={`hidden h-8 items-center px-2.5 text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer sm:flex ${
                    wheelZoomEnabled
                      ? 'bg-[#C8A464]/20 text-[#E6CFA3]'
                      : 'text-white/65 hover:text-white'
                  }`}
                  title="Bật cuộn chuột để phóng to thu nhỏ"
                >
                  Zoom Chuột
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex h-7 w-7 items-center justify-center text-white/85 transition-colors hover:bg-white/10 hover:text-[#E6CFA3] cursor-pointer sm:h-8 sm:w-8"
                  aria-label="Đặt lại góc nhìn"
                  title="Đặt lại góc nhìn"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Thanh Chọn Góc Soi Chi Tiết */}
            <div className="border-t border-white/10 bg-[#05070E]/92 px-3.5 py-3 backdrop-blur-md sm:px-5 sm:py-4">
              <div className="flex flex-col justify-between gap-2.5 md:flex-row md:items-center md:gap-4">
                <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0">
                  {CAMERA_PRESETS.map((preset, idx) => {
                    const active = idx === presetIdx;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(idx)}
                        className={`inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-[9px] tracking-[0.1em] uppercase transition-all cursor-pointer sm:gap-2 sm:px-3.5 sm:text-[10px] sm:tracking-[0.14em] ${
                          active
                            ? 'bg-[#9E1B32] text-[#F7F3EC] shadow-[0_6px_18px_rgba(158,27,50,0.45)]'
                            : 'border border-white/12 text-white/65 hover:border-[#C8A464]/60 hover:text-white'
                        }`}
                      >
                        <span className="font-mono text-[9px] opacity-70">{preset.code}</span>
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] leading-relaxed text-white/65 sm:text-xs md:max-w-sm md:text-right">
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
