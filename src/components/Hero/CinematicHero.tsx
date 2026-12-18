import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Sparkles } from 'lucide-react';
import { HeroWebGLScene, type HeroMotionState } from './HeroWebGLScene';
import { useAtelier } from '../../context/AtelierContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface CinematicHeroProps {
  ready: boolean;
}

export function CinematicHero({ ready }: CinematicHeroProps) {
  const { openCustomizer } = useAtelier();
  const reducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const cakeLayerRef = useRef<HTMLDivElement>(null);
  const cakeImgRef = useRef<HTMLImageElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const backCanvasRef = useRef<HTMLDivElement>(null);
  const frontCanvasRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const supportRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  const motionRef = useRef<HeroMotionState>({
    mouseX: 0,
    mouseY: 0,
    scrollProgress: 0,
    entered: false,
  });

  useEffect(() => {
    if (!ready) return;
    motionRef.current.entered = true;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        haloRef.current,
        { opacity: 0, scale: 0.78 },
        { opacity: 1, scale: 1, duration: 1.4 }
      )
        .fromTo(
          cakeImgRef.current,
          { opacity: 0, scale: 0.88, y: 42 },
          { opacity: 1, scale: 1, y: 0, duration: 1.35, ease: 'power4.out' },
          '-=1.15'
        )
        .fromTo(
          [backCanvasRef.current, frontCanvasRef.current],
          { opacity: 0 },
          { opacity: 1, duration: 1.25 },
          '-=1.0'
        )
        .fromTo(
          eyebrowRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.7 },
          '-=0.85'
        )
        .fromTo(
          [line1Ref.current, line2Ref.current],
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.05, stagger: 0.12, ease: 'power4.out' },
          '-=0.7'
        )
        .fromTo(
          supportRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.55'
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.55'
        )
        .fromTo(
          scrollCueRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.7 },
          '-=0.35'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;

      motionRef.current.mouseX = currentX;
      motionRef.current.mouseY = currentY;

      if (cakeLayerRef.current) {
        cakeLayerRef.current.style.transform = `translate3d(${currentX * -14}px, ${currentY * -10}px, 0)`;
      }
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${currentX * 22}px, ${currentY * 16}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          motionRef.current.scrollProgress = self.progress;
        },
      });

      gsap.to(cakeImgRef.current, {
        scale: 1.09,
        y: -55,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToCollection = () => {
    const el = document.querySelector('#collection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#060811] pt-24 pb-8 text-[#F7F3EC] md:pt-28 md:pb-10"
    >
      {/* Lớp 0: Nền đêm xanh đậm & ánh sáng studio */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div ref={haloRef} className="absolute inset-0 will-change-transform">
          <div className="animate-slow-pulse absolute top-[43%] left-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,164,100,0.22)_0%,rgba(158,27,50,0.12)_42%,transparent_72%)] blur-2xl sm:h-[680px] sm:w-[680px]" />
          <div className="absolute top-[28%] -left-24 h-[460px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(158,27,50,0.24)_0%,transparent_70%)] blur-3xl" />
          <div className="absolute top-[30%] -right-24 h-[460px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(158,27,50,0.24)_0%,transparent_70%)] blur-3xl" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(3,4,9,0.78)_100%)]" />
      </div>

      {/* Lớp 1: Ruy băng lụa đỏ & trái cây 3D phía sau bánh */}
      <div
        ref={backCanvasRef}
        className="pointer-events-none absolute inset-0 z-10"
        aria-hidden="true"
      >
        <HeroWebGLScene
          layer="back"
          motionRef={motionRef}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Lớp 2: Chiếc bánh kem 3 tầng trung tâm chiếm 58–67% khung hình */}
      <div
        ref={cakeLayerRef}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center pb-24 will-change-transform sm:pb-20 md:pb-16"
      >
        <div className="relative flex items-center justify-center">
          <div className="absolute -bottom-3 left-1/2 h-12 w-[78%] -translate-x-1/2 rounded-full bg-black/85 blur-2xl" />
          <img
            ref={cakeImgRef}
            src="/images/hero-cake-cutout.png"
            alt="Bánh kem 3 tầng kem tươi Chantilly cùng dâu tây, việt quất, mâm xôi và vàng lá 24K của Tiệm Bánh CACAO"
            className="h-[58vh] max-h-[680px] min-h-[350px] w-auto object-contain drop-shadow-[0_32px_65px_rgba(0,0,0,0.82)] select-none sm:h-[63vh] lg:h-[67vh]"
            loading="eager"
            decoding="sync"
          />
        </div>
      </div>

      {/* Lớp 3: Dải ruy băng lụa đỏ 3D, trái cây bay & hạt ánh sáng phía trước */}
      <div
        ref={frontCanvasRef}
        className="pointer-events-none absolute inset-0 z-30"
        aria-hidden="true"
      >
        <HeroWebGLScene
          layer="front"
          motionRef={motionRef}
          reducedMotion={reducedMotion}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[35] h-[44%] bg-gradient-to-t from-[#060811] via-[#060811]/72 to-transparent" />

      {/* Lớp 4: Typography Editorial Tiếng Việt */}
      <div className="relative z-40 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 md:px-10 lg:px-14">
        <div
          ref={eyebrowRef}
          className="flex items-center justify-center gap-4 pt-1 text-center"
        >
          <span className="hidden h-[1px] w-12 bg-gradient-to-r from-transparent to-[#C8A464]/60 sm:block" />
          <span className="text-[10px] font-medium tracking-[0.28em] text-[#E6CFA3]/92 uppercase">
            Tiệm Bánh CACAO · Bánh Kem Nghệ Thuật & Bánh Tươi Thủ Công
          </span>
          <span className="hidden h-[1px] w-12 bg-gradient-to-l from-transparent to-[#C8A464]/60 sm:block" />
        </div>

        <div className="mt-auto flex flex-col items-center text-center">
          <h1 className="max-w-5xl font-[var(--font-serif)] text-[clamp(2.35rem,6vw,5.4rem)] leading-[0.98] font-normal tracking-[0.04em] text-[#F7F3EC] uppercase drop-shadow-[0_12px_36px_rgba(6,8,17,0.9)]">
            <span className="mask-line">
              <span ref={line1Ref} className="inline-block">
                TẠO NÊN ĐỂ
              </span>
            </span>
            <span className="mask-line">
              <span
                ref={line2Ref}
                className="inline-block bg-gradient-to-r from-[#F7F3EC] via-[#F2DFBE] to-[#E6CFA3] bg-clip-text font-medium text-transparent"
              >
                MÃI GHI NHỚ.
              </span>
            </span>
          </h1>

          <p
            ref={supportRef}
            className="mt-4 max-w-2xl text-sm leading-relaxed font-light text-[#F7F3EC]/82 sm:text-[15px]"
          >
            Những chiếc bánh kem thủ công tinh tế cùng hương bánh nướng mới mỗi sáng, biến mọi khoảnh khắc yêu thương trở thành kỷ niệm ngọt ngào khó quên.
          </p>

          <div
            ref={ctaRef}
            className="mt-6 flex flex-wrap items-center justify-center gap-3.5 sm:gap-5"
          >
            <button
              type="button"
              onClick={scrollToCollection}
              className="btn-sheen inline-flex items-center gap-3 bg-[#9E1B32] px-7 py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#F7F3EC] uppercase shadow-[0_14px_38px_rgba(158,27,50,0.42)] transition-all duration-300 hover:bg-[#b5223c] hover:shadow-[0_18px_46px_rgba(158,27,50,0.58)] cursor-pointer sm:px-8 sm:py-4"
            >
              Khám Phá Thực Đơn
              <ArrowDownRight className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => openCustomizer()}
              className="btn-sheen inline-flex items-center gap-2.5 border border-[#E6CFA3]/45 bg-[#060811]/55 px-7 py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#F7F3EC] uppercase backdrop-blur-md transition-all duration-300 hover:border-[#E6CFA3] hover:bg-[#E6CFA3] hover:text-[#060811] cursor-pointer sm:px-8 sm:py-4"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
              Thiết Kế Bánh Riêng
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollCueRef}
        className="pointer-events-none absolute right-8 bottom-6 z-40 hidden items-center gap-3 text-[9px] tracking-[0.24em] text-white/45 uppercase lg:flex"
      >
        <span>Cuộn để khám phá</span>
        <span className="h-[1px] w-10 bg-gradient-to-r from-[#C8A464]/70 to-transparent" />
      </div>
    </section>
  );
}
