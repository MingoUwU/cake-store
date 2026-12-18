import { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles, ArrowUpRight, Layers, Play, Pause } from 'lucide-react';
import { CUSTOMIZATION_STAGES, formatVND } from '../../data/cakes';
import { RealisticCake3D, CakeStudioLighting } from '../Three/RealisticCake3D';
import { WebGLErrorBoundary } from '../Three/WebGLErrorBoundary';
import { useAtelier } from '../../context/AtelierContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { useIsMobile, useViewportActive } from '../../hooks/useDevicePerformance';

function ResponsivePromoCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const isNarrow = size.width < 520;
    const dist = isNarrow
      ? Math.min(7.2, Math.max(6.2, 6.9 / Math.max(0.85, Math.min(1.25, aspect))))
      : 5.5;
    const y = isNarrow ? 0.92 : 0.9;
    camera.position.set(0, y, dist);
    camera.lookAt(0, isNarrow ? 0.05 : -0.18, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

export function CustomizationPromo() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openCustomizer, isCustomizerOpen } = useAtelier();
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const { isNear, isVisible } = useViewportActive(sectionRef, isMobile ? '100px 0px' : '280px 0px');
  const [stageIdx, setStageIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useScrollChoreography(sectionRef);

  useEffect(() => {
    if (reducedMotion || paused || !isVisible || isCustomizerOpen) return;
    const id = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % CUSTOMIZATION_STAGES.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reducedMotion, paused, isVisible, isCustomizerOpen]);

  const activeStage = CUSTOMIZATION_STAGES[stageIdx];
  const cakeState = activeStage.cakeState;

  return (
    <section
      id="custom-cake"
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#13080D] py-14 text-[#F7F3EC] sm:py-24 md:py-32 lg:py-36"
    >
      {/* Nền nhung đỏ rượu vang & ánh vàng ấm */}
      <div
        data-scroll-parallax="bg"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,rgba(158,27,50,0.34)_0%,rgba(200,164,100,0.1)_40%,transparent_72%)] will-change-transform"
      />
      <div className="atelier-grain pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/45 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-14">
        <div className="grid gap-7 sm:gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Cột Trái (Mobile xếp dưới mô hình 3D): Dòng Thời Gian 4 Bước Tiến Hóa */}
          <div className="order-2 min-w-0 lg:order-1 lg:col-span-6">
            <div data-scroll-text className="flex items-center gap-3 sm:gap-4">
              <span data-scroll-rule className="h-[1px] w-7 shrink-0 bg-[#C8A464] sm:w-10" />
              <span className="text-[9px] font-medium tracking-[0.2em] text-[#E6CFA3] uppercase sm:text-[10px] sm:tracking-[0.26em]">
                Studio Thiết Kế Bánh 3D Theo Yêu Cầu
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-3.5 font-serif text-[clamp(1.75rem,7.2vw,4.5rem)] leading-[1] font-normal uppercase sm:mt-5 sm:leading-[0.96]"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  Ý TƯỞNG CỦA BẠN.
                </span>
              </span>
              <span className="mask-line">
                <span data-scroll-line className="inline-block bg-gradient-to-r from-[#FFF9EE] via-[#F2DFBE] to-[#C8A464] bg-clip-text italic text-transparent">
                  BÀN TAY CHÚNG TÔI.
                </span>
              </span>
            </h2>

            <p
              data-scroll-text
              data-scroll-delay="0.1"
              className="mt-3.5 max-w-xl text-xs leading-relaxed text-white/75 sm:mt-5 sm:text-[15px]"
            >
              Tự tay sáng tạo chiếc bánh sinh nhật, thôi nôi hay tiệc cưới mang đậm dấu ấn cá nhân. Theo dõi chiếc bánh chuyển mình qua từng công đoạn ngay trên mô hình 3D sống động.
            </p>

            {/* Timeline 4 bước có thanh tiến trình tự chạy */}
            <div
              data-scroll-stagger-group
              className="mt-6 space-y-2.5 sm:mt-9 sm:space-y-3"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              {CUSTOMIZATION_STAGES.map((stage, idx) => {
                const active = idx === stageIdx;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    data-scroll-stagger-item
                    onClick={() => {
                      setStageIdx(idx);
                      setPaused(true);
                    }}
                    className={`group relative flex w-full items-start gap-3 overflow-hidden border p-3.5 text-left transition-all duration-400 cursor-pointer sm:gap-4 sm:p-5 ${
                      active
                        ? 'border-[#C8A464]/75 bg-gradient-to-r from-white/[0.08] via-white/[0.04] to-transparent shadow-[0_18px_50px_rgba(0,0,0,0.4)]'
                        : 'border-white/10 bg-white/[0.015] hover:border-white/25 hover:bg-white/[0.035]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[9px] transition-colors sm:h-7 sm:w-7 sm:text-[10px] ${
                        active
                          ? 'border-[#E6CFA3] bg-[#9E1B32] text-[#FFF8EE]'
                          : 'border-white/20 text-white/45'
                      }`}
                    >
                      {stage.step}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                        <h3 className="font-serif text-lg font-medium text-[#F7F3EC] sm:text-2xl">
                          {stage.title}
                        </h3>
                        <span className="border border-[#C8A464]/30 bg-[#C8A464]/10 px-2 py-0.5 text-[8px] tracking-[0.12em] text-[#E6CFA3] uppercase sm:px-2.5 sm:text-[9px] sm:tracking-[0.14em]">
                          {stage.detailBadge}
                        </span>
                      </div>
                      {active && (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-white/75 sm:mt-2 sm:text-xs">
                          {stage.description}
                        </p>
                      )}
                    </div>

                    {/* Thanh tiến trình chạy 4.2s ngay mép đáy bước đang kích hoạt */}
                    {active && !paused && !reducedMotion && (
                      <span
                        key={`prog-${stageIdx}`}
                        className="animate-stage-progress absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-gradient-to-r from-[#9E1B32] via-[#E6CFA3] to-[#C8A464]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
              <button
                type="button"
                onClick={() => openCustomizer(activeStage.cakeState)}
                className="btn-sheen inline-flex w-full items-center justify-center gap-2.5 border border-[#ff6b84]/35 bg-gradient-to-r from-[#8E152A] via-[#A61C34] to-[#8E152A] px-6 py-3.5 text-[10px] font-medium tracking-[0.18em] text-[#F7F3EC] uppercase shadow-[0_18px_46px_rgba(158,27,50,0.5)] transition-all hover:border-[#E6CFA3]/65 cursor-pointer sm:w-auto sm:gap-3 sm:px-8 sm:py-4 sm:text-[11px] sm:tracking-[0.2em]"
              >
                <Sparkles className="h-4 w-4" />
                BẮT ĐẦU THIẾT KẾ
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex w-full items-center justify-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-3 text-[10px] tracking-[0.16em] text-white/75 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer sm:w-auto sm:py-3.5"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {paused ? 'Chạy Tự Động' : 'Tạm Dừng'}
              </button>
            </div>
          </div>

          {/* Cột Phải (Mobile hiện trước): Sân Khấu Tiến Hóa 3D Kính Mờ Cao Cấp */}
          <div
            data-scroll-parallax="slow"
            className="order-1 relative min-w-0 will-change-transform lg:order-2 lg:col-span-6"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="relative overflow-hidden border border-[#C8A464]/30 bg-[radial-gradient(ellipse_at_top,#2B131D_0%,#15090F_50%,#0A0508_100%)] shadow-[0_36px_100px_rgba(0,0,0,0.68)]">
              {/* Viền 4 góc ống ngắm vàng */}
              <span className="pointer-events-none absolute top-2.5 left-2.5 z-20 h-3.5 w-3.5 border-t border-l border-[#C8A464]/60 sm:top-3 sm:left-3 sm:h-4 sm:w-4" />
              <span className="pointer-events-none absolute top-2.5 right-2.5 z-20 h-3.5 w-3.5 border-t border-r border-[#C8A464]/60 sm:top-3 sm:right-3 sm:h-4 sm:w-4" />

              <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-black/35 px-3.5 py-3 backdrop-blur-md sm:px-6 sm:py-4">
                <div className="flex min-w-0 items-center gap-2 text-[9px] tracking-[0.14em] text-[#E6CFA3] uppercase sm:gap-2.5 sm:text-[10px] sm:tracking-[0.2em]">
                  <Layers className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    Công Đoạn {activeStage.step} · {activeStage.subtitle}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                  {CUSTOMIZATION_STAGES.map((st, idx) => (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setStageIdx(idx)}
                      aria-label={`Xem bước ${st.step}: ${st.title}`}
                      className={`h-1.5 transition-all duration-300 cursor-pointer ${
                        idx === stageIdx
                          ? 'w-6 bg-[#E6CFA3] sm:w-8'
                          : 'w-2 bg-white/25 hover:bg-white/50 sm:w-2.5'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="relative w-full">
                {/* Vùng Canvas 3D tách biệt hoàn toàn với flow layout (absolute inset-0) */}
                <div className="relative h-[265px] w-full overflow-hidden touch-pan-y sm:h-[470px] lg:h-[520px]">
                  <div className="absolute inset-0">
                    {isNear && !isCustomizerOpen ? (
                      <WebGLErrorBoundary>
                        <Canvas
                          shadows={!isMobile}
                          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
                          frameloop={isVisible ? 'always' : 'demand'}
                          camera={{ position: [0, 0.9, 5.5], fov: 36 }}
                          gl={{
                            antialias: true,
                            powerPreference: isMobile ? 'default' : 'high-performance',
                            toneMapping: THREE.ACESFilmicToneMapping,
                            toneMappingExposure: 1.12,
                          }}
                        >
                          <ResponsivePromoCamera />
                          <CakeStudioLighting mood="candlelight" isMobile={isMobile} />
                          <RealisticCake3D
                            config={cakeState}
                            autoRotate={!reducedMotion && isVisible}
                            reducedMotion={reducedMotion}
                            isMobile={isMobile}
                          />
                        </Canvas>
                      </WebGLErrorBoundary>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-center">
                        <span className="h-14 w-14 rounded-full border border-[#C8A464]/35 bg-[#9E1B32]/15" />
                        <span className="text-[10px] tracking-[0.22em] text-[#E6CFA3]/65 uppercase">
                          Mô Phỏng 3D Đang Sẵn Sàng
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Thẻ thông số trực tiếp: trên mobile nằm gọn phía dưới không che bánh; từ sm+ nổi kính mờ */}
                <div className="pointer-events-none relative border-t border-[#C8A464]/25 bg-[#0A0508]/92 px-3.5 py-3 backdrop-blur-xl sm:absolute sm:right-5 sm:bottom-5 sm:left-5 sm:border sm:bg-[#0A0508]/84 sm:px-5 sm:py-4">
                  <div className="flex items-end justify-between gap-3 sm:gap-4">
                    <div className="min-w-0">
                      <p className="text-[8px] tracking-[0.16em] text-[#C8A464] uppercase sm:text-[9px] sm:tracking-[0.2em]">
                        Mô Phỏng Trực Tiếp · Bước {activeStage.step}/04
                      </p>
                      <p className="mt-0.5 truncate font-serif text-lg text-[#F7F3EC] sm:mt-1 sm:text-2xl">
                        {cakeState.name}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="block text-[8px] tracking-[0.14em] text-white/45 uppercase sm:text-[9px] sm:tracking-[0.18em]">
                        Giá Ước Tính
                      </span>
                      <span className="font-serif text-lg text-[#E6CFA3] sm:text-2xl">
                        {formatVND(cakeState.price)}
                      </span>
                    </div>
                  </div>

                  {/* 3 chỉ số biến đổi theo bước */}
                  <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-white/10 pt-2.5 text-[9px] sm:mt-3 sm:pt-3 sm:text-[10px]">
                    <div className="min-w-0">
                      <span className="block text-white/40 uppercase">Cấu trúc</span>
                      <span className="block truncate text-[#F7F3EC]">{cakeState.tiers} Tầng Bánh</span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-white/40 uppercase">Sốt Chảy</span>
                      <span className="block truncate text-[#F7F3EC]">
                        {cakeState.hasDrip ? 'Sốt Dâu Đỏ' : 'Chưa Phủ Sốt'}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-white/40 uppercase">Hoàn Thiện</span>
                      <span className="block truncate text-[#E6CFA3]">
                        {cakeState.goldLeaf ? 'Vàng 24K' : 'Đang Tạo Hình'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
