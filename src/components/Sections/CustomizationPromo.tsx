import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles, ArrowUpRight, Layers, Play, Pause } from 'lucide-react';
import { CUSTOMIZATION_STAGES, formatVND } from '../../data/cakes';
import { RealisticCake3D, CakeStudioLighting } from '../Three/RealisticCake3D';
import { WebGLErrorBoundary } from '../Three/WebGLErrorBoundary';
import { useAtelier } from '../../context/AtelierContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

export function CustomizationPromo() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openCustomizer } = useAtelier();
  const reducedMotion = useReducedMotion();
  const [stageIdx, setStageIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useScrollChoreography(sectionRef);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const id = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % CUSTOMIZATION_STAGES.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reducedMotion, paused]);

  const activeStage = CUSTOMIZATION_STAGES[stageIdx];
  const cakeState = activeStage.cakeState;

  return (
    <section
      id="custom-cake"
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#13080D] py-24 text-[#F7F3EC] md:py-32 lg:py-36"
    >
      {/* Nền nhung đỏ rượu vang & ánh vàng ấm */}
      <div
        data-scroll-parallax="bg"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,rgba(158,27,50,0.34)_0%,rgba(200,164,100,0.1)_40%,transparent_72%)] will-change-transform"
      />
      <div className="atelier-grain pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/45 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Cột Trái (Mobile xếp dưới mô hình 3D): Dòng Thời Gian 4 Bước Tiến Hóa */}
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#C8A464]" />
              <span className="text-[10px] font-medium tracking-[0.26em] text-[#E6CFA3] uppercase">
                Studio Thiết Kế Bánh 3D Theo Yêu Cầu
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.96] font-normal uppercase"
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
              className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-[15px]"
            >
              Tự tay sáng tạo chiếc bánh sinh nhật, thôi nôi hay tiệc cưới mang đậm dấu ấn cá nhân. Theo dõi chiếc bánh chuyển mình qua từng công đoạn ngay trên mô hình 3D sống động.
            </p>

            {/* Timeline 4 bước có thanh tiến trình tự chạy */}
            <div
              data-scroll-stagger-group
              className="mt-9 space-y-3"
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
                    className={`group relative flex w-full items-start gap-4 overflow-hidden border p-4 text-left transition-all duration-400 cursor-pointer sm:p-5 ${
                      active
                        ? 'border-[#C8A464]/75 bg-gradient-to-r from-white/[0.08] via-white/[0.04] to-transparent shadow-[0_18px_50px_rgba(0,0,0,0.4)]'
                        : 'border-white/10 bg-white/[0.015] hover:border-white/25 hover:bg-white/[0.035]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] transition-colors ${
                        active
                          ? 'border-[#E6CFA3] bg-[#9E1B32] text-[#FFF8EE]'
                          : 'border-white/20 text-white/45'
                      }`}
                    >
                      {stage.step}
                    </span>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-serif text-xl font-medium text-[#F7F3EC] sm:text-2xl">
                          {stage.title}
                        </h3>
                        <span className="border border-[#C8A464]/30 bg-[#C8A464]/10 px-2.5 py-0.5 text-[9px] tracking-[0.14em] text-[#E6CFA3] uppercase">
                          {stage.detailBadge}
                        </span>
                      </div>
                      {active && (
                        <p className="mt-2 text-xs leading-relaxed text-white/75">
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

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => openCustomizer(activeStage.cakeState)}
                className="btn-sheen inline-flex items-center gap-3 border border-[#ff6b84]/35 bg-gradient-to-r from-[#8E152A] via-[#A61C34] to-[#8E152A] px-8 py-4 text-[11px] font-medium tracking-[0.2em] text-[#F7F3EC] uppercase shadow-[0_18px_46px_rgba(158,27,50,0.5)] transition-all hover:border-[#E6CFA3]/65 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                BẮT ĐẦU THIẾT KẾ
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-3.5 text-[10px] tracking-[0.16em] text-white/75 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {paused ? 'Chạy Tự Động' : 'Tạm Dừng'}
              </button>
            </div>
          </div>

          {/* Cột Phải (Mobile hiện trước): Sân Khấu Tiến Hóa 3D Kính Mờ Cao Cấp */}
          <div
            data-scroll-parallax="slow"
            className="order-1 relative will-change-transform lg:order-2 lg:col-span-6"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="relative overflow-hidden border border-[#C8A464]/30 bg-[radial-gradient(ellipse_at_top,#2B131D_0%,#15090F_50%,#0A0508_100%)] shadow-[0_36px_100px_rgba(0,0,0,0.68)]">
              {/* Viền 4 góc ống ngắm vàng */}
              <span className="pointer-events-none absolute top-3 left-3 z-20 h-4 w-4 border-t border-l border-[#C8A464]/60" />
              <span className="pointer-events-none absolute top-3 right-3 z-20 h-4 w-4 border-t border-r border-[#C8A464]/60" />

              <div className="flex items-center justify-between border-b border-white/10 bg-black/30 px-6 py-4 backdrop-blur-md">
                <div className="flex items-center gap-2.5 text-[10px] tracking-[0.2em] text-[#E6CFA3] uppercase">
                  <Layers className="h-3.5 w-3.5" />
                  <span>
                    Công Đoạn {activeStage.step} · {activeStage.subtitle}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {CUSTOMIZATION_STAGES.map((st, idx) => (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setStageIdx(idx)}
                      aria-label={`Xem bước ${st.step}: ${st.title}`}
                      className={`h-1.5 transition-all duration-300 cursor-pointer ${
                        idx === stageIdx
                          ? 'w-8 bg-[#E6CFA3]'
                          : 'w-2.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="relative h-[360px] w-full touch-pan-y sm:h-[480px] lg:h-[520px]">
                <WebGLErrorBoundary>
                  <Canvas
                    shadows
                    dpr={[1, 2]}
                    camera={{ position: [0, 0.9, 5.4], fov: 35 }}
                    gl={{
                      antialias: true,
                      toneMapping: THREE.ACESFilmicToneMapping,
                      toneMappingExposure: 1.12,
                    }}
                  >
                    <CakeStudioLighting mood="candlelight" />
                    <RealisticCake3D
                      config={cakeState}
                      autoRotate={!reducedMotion}
                      reducedMotion={reducedMotion}
                    />
                  </Canvas>
                </WebGLErrorBoundary>

                {/* Thẻ nổi thông số trực tiếp */}
                <div className="pointer-events-none absolute right-5 bottom-5 left-5 border border-[#C8A464]/25 bg-[#0A0508]/84 px-5 py-4 backdrop-blur-xl">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[9px] tracking-[0.2em] text-[#C8A464] uppercase">
                        Mô Phỏng Trực Tiếp · Bước {activeStage.step}/04
                      </p>
                      <p className="mt-1 font-serif text-xl text-[#F7F3EC] sm:text-2xl">
                        {cakeState.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block text-[9px] tracking-[0.18em] text-white/45 uppercase">
                        Giá Ước Tính
                      </span>
                      <span className="font-serif text-2xl text-[#E6CFA3]">
                        {formatVND(cakeState.price)}
                      </span>
                    </div>
                  </div>

                  {/* 3 chỉ số biến đổi theo bước */}
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[10px]">
                    <div>
                      <span className="block text-white/40 uppercase">Cấu trúc</span>
                      <span className="text-[#F7F3EC]">{cakeState.tiers} Tầng Bánh</span>
                    </div>
                    <div>
                      <span className="block text-white/40 uppercase">Sốt Chảy</span>
                      <span className="text-[#F7F3EC]">
                        {cakeState.hasDrip ? 'Sốt Dâu Đỏ' : 'Chưa Phủ Sốt'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-white/40 uppercase">Hoàn Thiện</span>
                      <span className="text-[#E6CFA3]">
                        {cakeState.goldLeaf ? 'Vàng 24K & Macaron' : 'Đang Tạo Hình'}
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
