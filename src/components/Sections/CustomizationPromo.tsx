import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles, ArrowUpRight, Layers } from 'lucide-react';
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

  return (
    <section
      id="custom-cake"
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#140A0E] py-24 text-[#F7F3EC] md:py-32 lg:py-36"
    >
      <div
        data-scroll-parallax="bg"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,rgba(158,27,50,0.28)_0%,rgba(200,164,100,0.08)_38%,transparent_72%)] will-change-transform"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/35 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#C8A464]" />
              <span className="text-[10px] font-medium tracking-[0.26em] text-[#E6CFA3] uppercase">
                Studio Thiết Kế Bánh 3D Theo Yêu Cầu
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.98] font-normal uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  Ý TƯỞNG CỦA BẠN.
                </span>
              </span>
              <span className="mask-line">
                <span data-scroll-line className="inline-block italic text-[#E6CFA3]">
                  BÀN TAY CHÚNG TÔI.
                </span>
              </span>
            </h2>

            <p data-scroll-text data-scroll-delay="0.1" className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-[15px]">
              Tự tay sáng tạo chiếc bánh sinh nhật, thôi nôi hay tiệc cưới mang đậm dấu ấn cá nhân. Tùy chọn số tầng, cốt bánh, vị mứt trái cây, lớp kem phủ, trái cây tươi và vàng lá — xem trước trực quan ngay trên mô hình 3D.
            </p>

            <div
              data-scroll-stagger-group
              className="mt-9 space-y-2.5"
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
                    className={`group flex w-full items-start gap-4 border p-4 text-left transition-all duration-400 cursor-pointer ${
                      active
                        ? 'border-[#C8A464]/70 bg-white/[0.06] shadow-[0_14px_40px_rgba(0,0,0,0.3)]'
                        : 'border-white/10 bg-white/[0.015] hover:border-white/25 hover:bg-white/[0.035]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 font-mono text-xs transition-colors ${
                        active ? 'text-[#E6CFA3]' : 'text-white/40'
                      }`}
                    >
                      {stage.step}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-serif text-xl font-medium text-[#F7F3EC]">
                          {stage.title}
                        </h3>
                        <span className="text-[9px] tracking-[0.16em] text-[#C8A464] uppercase">
                          {stage.detailBadge}
                        </span>
                      </div>
                      {active && (
                        <p className="mt-2 text-xs leading-relaxed text-white/75">
                          {stage.description}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => openCustomizer(activeStage.cakeState)}
                className="btn-sheen inline-flex items-center gap-3 bg-[#9E1B32] px-8 py-4 text-[11px] font-medium tracking-[0.2em] text-[#F7F3EC] uppercase shadow-[0_16px_42px_rgba(158,27,50,0.45)] transition-all hover:bg-[#b5223c] cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                BẮT ĐẦU THIẾT KẾ
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <span className="text-xs text-white/55">
                Xem mô hình 3D trực tiếp · Báo giá ngay lập tức
              </span>
            </div>
          </div>

          <div
            data-scroll-parallax="slow"
            className="relative lg:col-span-6 will-change-transform"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="relative overflow-hidden border border-[#C8A464]/25 bg-gradient-to-b from-[#1E0F15] via-[#12080C] to-[#0B0609] shadow-[0_32px_90px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div className="flex items-center gap-2.5 text-[10px] tracking-[0.2em] text-[#E6CFA3] uppercase">
                  <Layers className="h-3.5 w-3.5" />
                  <span>
                    Bước {activeStage.step} · {activeStage.subtitle}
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
                          ? 'w-7 bg-[#E6CFA3]'
                          : 'w-2 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="relative h-[440px] w-full sm:h-[520px]">
                <WebGLErrorBoundary>
                  <Canvas
                    shadows
                    dpr={[1, 2]}
                    camera={{ position: [0, 0.85, 5.2], fov: 36 }}
                    gl={{
                      antialias: true,
                      toneMapping: THREE.ACESFilmicToneMapping,
                      toneMappingExposure: 1.1,
                    }}
                  >
                    <CakeStudioLighting mood="candlelight" />
                    <RealisticCake3D
                      config={activeStage.cakeState}
                      autoRotate={!reducedMotion}
                      reducedMotion={reducedMotion}
                    />
                  </Canvas>
                </WebGLErrorBoundary>

                <div className="pointer-events-none absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4 border border-white/10 bg-[#0B0609]/82 px-5 py-4 backdrop-blur-md">
                  <div>
                    <p className="text-[9px] tracking-[0.2em] text-[#C8A464] uppercase">
                      Mô Phỏng Trực Tiếp
                    </p>
                    <p className="mt-1 font-serif text-xl text-[#F7F3EC]">
                      {activeStage.cakeState.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block text-[9px] tracking-[0.18em] text-white/45 uppercase">
                      Giá Ước Tính
                    </span>
                    <span className="font-serif text-2xl text-[#E6CFA3]">
                      {formatVND(activeStage.cakeState.price)}
                    </span>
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
