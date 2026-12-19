import { useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { X, Sparkles, ShoppingBag, Check, Wrench, Phone } from 'lucide-react';
import { SHOWCASE_3D_VARIANTS, SHOP_INFO, formatVND, type Cake3DConfig } from '../data/cakes';
import { RealisticCake3D, CakeStudioLighting } from './Three/RealisticCake3D';
import { WebGLErrorBoundary } from './Three/WebGLErrorBoundary';
import { useAtelier } from '../context/AtelierContext';
import { useOperations } from '../context/OperationsContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useIsMobile } from '../hooks/useDevicePerformance';

function ResponsiveModalCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    const isShortMobile = size.height < 280 || size.width < 520;
    const dist = isShortMobile ? 6.4 : 5.4;
    camera.position.set(0, 0.9, dist);
    camera.lookAt(0, -0.05, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

const SPONGE_OPTIONS = [
  { label: 'Vani Bông Lan Mềm', spongeColor: '#DFAF69', fillingColor: '#8E172E' },
  { label: 'Cacao Đậm 70%', spongeColor: '#3C231D', fillingColor: '#691224' },
  { label: 'Red Velvet Phô Mai', spongeColor: '#8B1E2E', fillingColor: '#F3ECE1' },
  { label: 'Matcha Trà Xanh', spongeColor: '#9AA874', fillingColor: '#C78A3B' },
];

const FROSTING_OPTIONS = [
  { label: 'Kem Tươi Trắng', color: '#F6F0E4' },
  { label: 'Hồng Pastel', color: '#F1D4D7' },
  { label: 'Ganache Cacao', color: '#241816' },
  { label: 'Xanh Matcha', color: '#CBD4B8' },
];

const DRIP_OPTIONS = [
  { label: 'Không viền sốt', enabled: false, color: '#8B142B', gloss: 0.14 },
  { label: 'Sốt Dâu Rừng Đỏ', enabled: true, color: '#8B142B', gloss: 0.12 },
  { label: 'Sốt Socola Gương', enabled: true, color: '#140B0A', gloss: 0.06 },
  { label: 'Caramel Muối Biển', enabled: true, color: '#B56B24', gloss: 0.11 },
];

const BERRY_OPTIONS: { label: string; style: Cake3DConfig['berryStyle'] }[] = [
  { label: 'Dâu Tây & Việt Quất Hỗn Hợp', style: 'mixed-wild' },
  { label: 'Mâm Xôi Đen & Cacao', style: 'dark-noir' },
  { label: 'Hồng Mâm Xôi & Dâu Tươi', style: 'rose-raspberry' },
  { label: 'Trái Cây & Hạt Dẻ Cười', style: 'pistachio-gold' },
];

const PEDESTAL_LABELS: Record<Cake3DConfig['pedestalStyle'], string> = {
  obsidian: 'Đế Đen',
  marble: 'Đá Cẩm Thạch',
  brass: 'Vàng Đồng',
};

export function CustomCakeModal() {
  const { isCustomizerOpen, customizerPreset, closeCustomizer, addToCart, setCartOpen } =
    useAtelier();
  const { maintenance } = useOperations();
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const studioMaint = maintenance.modules.customizer3d;

  const [config, setConfig] = useState<Cake3DConfig>(SHOWCASE_3D_VARIANTS[0]);
  const [spongeLabel, setSpongeLabel] = useState('Vani Bông Lan Mềm');
  const [frostingLabel, setFrostingLabel] = useState('Kem Tươi Trắng');
  const [inscription, setInscription] = useState('');

  useEffect(() => {
    if (isCustomizerOpen) {
      setConfig(customizerPreset ?? SHOWCASE_3D_VARIANTS[0]);
      setInscription('');
    }
  }, [isCustomizerOpen, customizerPreset]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCustomizer();
    };
    if (isCustomizerOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCustomizerOpen, closeCustomizer]);

  if (!isCustomizerOpen) return null;

  if (studioMaint.enabled) {
    return (
      <div
        className="fixed inset-0 z-[88] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Studio Thiết Kế Bánh 3D Đang Bảo Trì"
      >
        <div
          className="absolute inset-0 bg-black/84 backdrop-blur-md"
          onClick={closeCustomizer}
        />
        <div className="relative z-10 w-full max-w-lg border border-amber-400/40 bg-[#0A0D18] p-7 text-center text-[#F7F3EC] shadow-2xl sm:p-10">
          <button
            type="button"
            onClick={closeCustomizer}
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 hover:border-[#C8A464] hover:text-white cursor-pointer"
            aria-label="Đóng cửa sổ"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/45 bg-amber-500/15 text-amber-200">
            <Wrench className="h-6 w-6" />
          </div>
          <p className="mt-5 text-[10px] font-semibold tracking-[0.22em] text-amber-300 uppercase">
            Bảo Trì Phân Hệ · Studio 3D
          </p>
          <h3 className="mt-2 font-serif text-2xl font-normal sm:text-3xl">
            Studio Thiết Kế Bánh 3D Đang Tạm Bảo Trì
          </h3>
          <p className="mt-3 text-xs leading-relaxed text-white/75">{studioMaint.note}</p>
          {studioMaint.expectedResume && (
            <p className="mt-3 inline-block border border-white/12 bg-white/[0.03] px-3 py-1.5 text-[11px] text-[#E6CFA3]">
              Dự kiến mở lại: <strong>{studioMaint.expectedResume}</strong>
            </p>
          )}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <a
              href={SHOP_INFO.hotlineHref}
              className="inline-flex items-center justify-center gap-2 bg-[#9E1B32] px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#b5223c]"
            >
              <Phone className="h-3.5 w-3.5" />
              Gọi Đặt Bánh Riêng: {SHOP_INFO.hotline}
            </a>
            <button
              type="button"
              onClick={closeCustomizer}
              className="border border-white/15 px-5 py-3 text-[11px] tracking-[0.16em] text-white/80 uppercase hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
            >
              Xem Bánh Mẫu Có Sẵn
            </button>
          </div>
        </div>
      </div>
    );
  }

  const baseByTiers = config.tiers === 1 ? 390000 : config.tiers === 2 ? 780000 : 1150000;
  const computedPrice =
    baseByTiers +
    (config.hasDrip ? 50000 : 0) +
    (config.goldLeaf ? 80000 : 0) +
    (config.macarons ? 70000 : 0);

  const handleCommission = () => {
    addToCart({
      productId: `bespoke-${Date.now()}`,
      name: `Bánh Thiết Kế Riêng ${config.tiers} Tầng`,
      subtitle: `${spongeLabel} · ${frostingLabel}`,
      image: '/images/cacao/cake-hoa-hong.jpg',
      sizeLabel: `${config.tiers} Tầng · ${config.semiNaked ? 'Trét Mộc Lộ Cốt' : 'Kem Lụa Mịn'}`,
      price: computedPrice,
      inscription: inscription.trim() || undefined,
      isCustom: true,
    });
    closeCustomizer();
    setCartOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-[88] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Studio Thiết Kế Bánh 3D Tiệm Bánh CACAO"
    >
      <div
        className="absolute inset-0 bg-black/84 backdrop-blur-md"
        onClick={closeCustomizer}
      />

      <div
        data-lenis-prevent
        className="relative flex h-[96dvh] w-full max-w-6xl flex-col overflow-hidden border-t border-[#C8A464]/35 bg-[#080A12] text-[#F7F3EC] shadow-2xl sm:h-auto sm:max-h-[94vh] sm:border lg:grid lg:grid-cols-12"
      >
        <button
          type="button"
          onClick={closeCustomizer}
          className="absolute top-3 right-3 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#060811]/85 text-white hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer sm:top-4 sm:right-4 sm:h-10 sm:w-10"
          aria-label="Đóng studio thiết kế"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Trái (Mobile ghim cố định trên cùng 34dvh): Khung Xem 3D Trực Tiếp */}
        <div className="relative flex h-[34dvh] min-h-[225px] min-w-0 shrink-0 flex-col justify-between bg-gradient-to-b from-[#131726] via-[#0A0C16] to-[#060811] lg:col-span-6 lg:h-auto lg:min-h-[640px]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 sm:px-6 sm:py-4">
            <div className="flex items-center gap-2 text-[9px] tracking-[0.16em] text-[#E6CFA3] uppercase sm:text-[10px] sm:tracking-[0.2em]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Studio 3D · Kéo Xoay Bánh</span>
            </div>
          </div>

          <div className="relative w-full flex-1 overflow-hidden cursor-grab active:cursor-grabbing">
            <div className="absolute inset-0">
              <WebGLErrorBoundary>
                <Canvas
                  shadows={!isMobile}
                  dpr={isMobile ? [1, 1.25] : [1, 1.75]}
                  camera={{ position: [0, 0.9, 5.4], fov: 36 }}
                  gl={{
                    antialias: true,
                    powerPreference: isMobile ? 'default' : 'high-performance',
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.1,
                  }}
                >
                  <ResponsiveModalCamera />
                  <CakeStudioLighting mood="noir" isMobile={isMobile} />
                  <RealisticCake3D
                    config={config}
                    autoRotate={!reducedMotion}
                    reducedMotion={reducedMotion}
                    isMobile={isMobile}
                  />
                  <OrbitControls
                    enablePan={false}
                    enableZoom
                    minDistance={3.2}
                    maxDistance={8.5}
                    minPolarAngle={Math.PI * 0.16}
                    maxPolarAngle={Math.PI * 0.56}
                    enableDamping
                  />
                </Canvas>
              </WebGLErrorBoundary>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 bg-[#060811]/90 px-4 py-2.5 sm:px-6 sm:py-4">
            <div className="min-w-0 pr-3">
              <p className="hidden text-[10px] tracking-[0.18em] text-white/45 uppercase sm:block">
                Cấu Hình Đang Chọn
              </p>
              <p className="truncate text-[11px] text-white/85 sm:mt-0.5 sm:text-xs">
                {config.tiers} Tầng · {spongeLabel} · {frostingLabel}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <span className="hidden text-[9px] tracking-[0.18em] text-white/45 uppercase sm:block">
                Giá Ước Tính
              </span>
              <span className="font-serif text-xl text-[#E6CFA3] sm:text-3xl">
                {formatVND(computedPrice)}
              </span>
            </div>
          </div>
        </div>

        {/* Phải (Mobile cuộn mượt phần giữa + nút đặt ghim cứng dưới đáy): Bảng Tùy Chỉnh */}
        <div className="flex min-h-0 flex-1 flex-col lg:col-span-6 lg:max-h-[92vh]">
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:space-y-6 sm:p-8">
            <div>
              <span className="text-[10px] tracking-[0.22em] text-[#C8A464] uppercase">
                Thiết Kế Bánh Theo Yêu Cầu
              </span>
              <h3 className="mt-1 font-serif text-3xl font-normal">
                Tạo Chiếc Bánh Mang Dấu Ấn Riêng
              </h3>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.2em] text-white/55 uppercase">
                01 · Số Tầng Bánh
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                {([1, 2, 3] as const).map((tierNum) => {
                  const active = config.tiers === tierNum;
                  return (
                    <button
                      key={tierNum}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, tiers: tierNum }))}
                      className={`border py-2.5 text-center transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C8A464] bg-[#C8A464]/15 text-[#E6CFA3]'
                          : 'border-white/12 text-white/65 hover:border-white/30'
                      }`}
                    >
                      <span className="block text-xs font-medium">{tierNum} Tầng</span>
                      <span className="text-[10px] text-white/45">
                        {tierNum === 1 ? '6–10 khách' : tierNum === 2 ? '20–30 khách' : '45–60 khách'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.2em] text-white/55 uppercase">
                02 · Cốt Bánh & Nhân Mứt
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {SPONGE_OPTIONS.map((opt) => {
                  const active = spongeLabel === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setSpongeLabel(opt.label);
                        setConfig((c) => ({
                          ...c,
                          spongeColor: opt.spongeColor,
                          fillingColor: opt.fillingColor,
                        }));
                      }}
                      className={`flex items-center gap-2.5 border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C8A464] bg-[#C8A464]/12 text-white'
                          : 'border-white/12 text-white/65 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-white/30"
                        style={{ backgroundColor: opt.spongeColor }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] tracking-[0.2em] text-white/55 uppercase">
                  03 · Màu Kem & Bề Mặt
                </p>
                <div className="flex gap-1.5 text-[9px] tracking-[0.14em] uppercase">
                  <button
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, semiNaked: true }))}
                    className={`px-2.5 py-1 cursor-pointer ${
                      config.semiNaked
                        ? 'bg-[#C8A464] text-[#060811] font-semibold'
                        : 'border border-white/15 text-white/60'
                    }`}
                  >
                    Trét Mộc Lộ Cốt
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, semiNaked: false }))}
                    className={`px-2.5 py-1 cursor-pointer ${
                      !config.semiNaked
                        ? 'bg-[#C8A464] text-[#060811] font-semibold'
                        : 'border border-white/15 text-white/60'
                    }`}
                  >
                    Kem Lụa Mịn
                  </button>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FROSTING_OPTIONS.map((opt) => {
                  const active = config.frostingColor === opt.color;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setFrostingLabel(opt.label);
                        setConfig((c) => ({ ...c, frostingColor: opt.color }));
                      }}
                      className={`flex flex-col items-center gap-1.5 border p-2.5 text-center text-[10px] transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C8A464] bg-[#C8A464]/12 text-[#E6CFA3]'
                          : 'border-white/12 text-white/65 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full ring-1 ring-white/35"
                        style={{ backgroundColor: opt.color }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.2em] text-white/55 uppercase">
                04 · Viền Sốt Chảy (+50.000đ)
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {DRIP_OPTIONS.map((opt) => {
                  const active =
                    (!opt.enabled && !config.hasDrip) ||
                    (opt.enabled && config.hasDrip && config.dripColor === opt.color);
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        setConfig((c) => ({
                          ...c,
                          hasDrip: opt.enabled,
                          dripColor: opt.color,
                          dripGloss: opt.gloss,
                        }))
                      }
                      className={`flex items-center justify-between border px-3 py-2 text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C8A464] bg-[#C8A464]/12 text-white'
                          : 'border-white/12 text-white/65 hover:border-white/30'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check className="h-3.5 w-3.5 text-[#E6CFA3]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[10px] tracking-[0.2em] text-white/55 uppercase">
                  05 · Trái Cây Trang Trí
                </p>
                <div className="mt-2 space-y-1.5">
                  {BERRY_OPTIONS.map((opt) => (
                    <button
                      key={opt.style}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, berryStyle: opt.style }))}
                      className={`block w-full border px-3 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                        config.berryStyle === opt.style
                          ? 'border-[#C8A464] bg-[#C8A464]/12 text-[#E6CFA3]'
                          : 'border-white/10 text-white/65 hover:border-white/25'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] tracking-[0.2em] text-white/55 uppercase">
                  06 · Điểm Nhấn Cao Cấp
                </p>
                <div className="mt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, goldLeaf: !c.goldLeaf }))}
                    className={`flex w-full items-center justify-between border px-3 py-2 text-xs cursor-pointer ${
                      config.goldLeaf
                        ? 'border-[#C8A464] bg-[#C8A464]/12 text-[#E6CFA3]'
                        : 'border-white/10 text-white/60'
                    }`}
                  >
                    <span>Vàng Lá 24K (+80.000đ)</span>
                    {config.goldLeaf && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, macarons: !c.macarons }))}
                    className={`flex w-full items-center justify-between border px-3 py-2 text-xs cursor-pointer ${
                      config.macarons
                        ? 'border-[#C8A464] bg-[#C8A464]/12 text-[#E6CFA3]'
                        : 'border-white/10 text-white/60'
                    }`}
                  >
                    <span>Bánh Macaron (+70.000đ)</span>
                    {config.macarons && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="flex gap-1.5 pt-1">
                    {(['obsidian', 'marble', 'brass'] as const).map((ped) => (
                      <button
                        key={ped}
                        type="button"
                        onClick={() => setConfig((c) => ({ ...c, pedestalStyle: ped }))}
                        className={`flex-1 border py-1.5 text-[9px] tracking-[0.12em] uppercase cursor-pointer ${
                          config.pedestalStyle === ped
                            ? 'border-[#C8A464] bg-[#C8A464]/15 text-[#E6CFA3]'
                            : 'border-white/10 text-white/55'
                        }`}
                      >
                        {PEDESTAL_LABELS[ped]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] text-white/55 uppercase">
                07 · Lời Chúc Viết Trên Bánh (Miễn Phí)
              </label>
              <input
                type="text"
                maxLength={40}
                value={inscription}
                onChange={(e) => setInscription(e.target.value)}
                placeholder="VD: Chúc Mừng Sinh Nhật Bé Việt Hoàng"
                className="mt-2 w-full border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
              />
            </div>
          </div>

          <div
            className="shrink-0 border-t border-white/10 bg-[#060811]/95 px-5 py-3.5 backdrop-blur-md sm:px-8 sm:py-5"
            style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={handleCommission}
              className="btn-sheen flex w-full items-center justify-center gap-2.5 bg-[#9E1B32] py-3.5 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#b5223c] cursor-pointer sm:py-4 sm:tracking-[0.2em]"
            >
              <ShoppingBag className="h-4 w-4" />
              Đặt Chiếc Bánh Này · {formatVND(computedPrice)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
