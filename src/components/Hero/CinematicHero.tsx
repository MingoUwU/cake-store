import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Sparkles, Phone, ArrowDown } from 'lucide-react';
import { HeroWebGLScene, type HeroMotionState } from './HeroWebGLScene';
import { useAtelier } from '../../context/AtelierContext';
import { useSmoothScroll } from '../../context/SmoothScrollContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useIsMobile, useViewportActive } from '../../hooks/useDevicePerformance';
import { SHOP_INFO } from '../../data/cakes';

gsap.registerPlugin(ScrollTrigger);

interface CinematicHeroProps {
  ready: boolean;
}

export function CinematicHero({ ready }: CinematicHeroProps) {
  const { openCustomizer } = useAtelier();
  const { scrollTo } = useSmoothScroll();
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();

  const sectionRef = useRef<HTMLElement>(null);
  const { isNear: heroNear, isVisible: heroVisible } = useViewportActive(
    sectionRef,
    '160px 0px',
    true
  );
  const cakeLayerRef = useRef<HTMLDivElement>(null);
  const cakeImgRef = useRef<HTMLImageElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const backCanvasRef = useRef<HTMLDivElement>(null);
  const frontCanvasRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const sideLeftRef = useRef<HTMLDivElement>(null);
  const sideRightRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const supportRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLButtonElement>(null);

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
          watermarkRef.current,
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 1.4, ease: 'power3.out' },
          '-=1.2'
        )
        .fromTo(
          cakeImgRef.current,
          { opacity: 0, scale: 0.88, y: 42 },
          { opacity: 1, scale: 1, y: 0, duration: 1.35, ease: 'power4.out' },
          '-=1.15'
        )
        .fromTo(
          [backCanvasRef.current, frontCanvasRef.current].filter(Boolean),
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
          '-=0.72'
        )
        .fromTo(
          supportRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.58'
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.55'
        )
        .fromTo(
          [sideLeftRef.current, sideRightRef.current],
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 },
          '-=0.65'
        )
        .fromTo(
          scrollCueRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.7 },
          '-=0.4'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || isMobile || !heroVisible) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;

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
      if (watermarkRef.current) {
        watermarkRef.current.style.transform = `translate3d(${currentX * 28}px, ${currentY * 10}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, isMobile, heroVisible]);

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

      if (heroCopyRef.current) {
        gsap.to(heroCopyRef.current, {
          y: -48,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (sideLeftRef.current && sideRightRef.current) {
        gsap.to([sideLeftRef.current, sideRightRef.current], {
          y: -36,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: '65% top',
            scrub: true,
          },
        });
      }

      if (scrollCueRef.current) {
        gsap.to(scrollCueRef.current, {
          opacity: 0,
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: '28% top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToCollection = () => {
    scrollTo('#collection', { duration: 1.3 });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#060811] pt-24 pb-8 text-[#F7F3EC] md:pt-28 md:pb-10"
    >
      {/* Lớp 0: Nền đêm sâu, tia spotlight từ đỉnh & vòng hào quang champagne (không dùng CSS blur nặng trên mobile) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div ref={haloRef} className="absolute inset-0 will-change-transform">
          {/* Chùm đèn rọi sân khấu hình nón từ trên cao */}
          <div className="absolute top-[-10%] left-1/2 h-[78vh] w-[72vw] max-w-[860px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(230,207,163,0.18)_0%,rgba(158,27,50,0.08)_46%,transparent_76%)] md:blur-xl" />
          {/* Vầng hào quang ấm sau thân bánh */}
          <div className="animate-slow-pulse absolute top-[44%] left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,164,100,0.26)_0%,rgba(158,27,50,0.14)_44%,transparent_72%)] sm:h-[700px] sm:w-[700px]" />
          {/* Ánh lụa đỏ hai cánh */}
          <div className="absolute top-[26%] -left-24 h-[480px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(158,27,50,0.28)_0%,transparent_70%)]" />
          <div className="absolute top-[28%] -right-24 h-[480px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(158,27,50,0.28)_0%,transparent_70%)]" />
        </div>
        {/* Lưới vi điểm tinh tế & viền vignette sân khấu */}
        <div className="atelier-grain absolute inset-0 opacity-60" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_36%,rgba(3,4,9,0.82)_100%)]" />
      </div>

      {/* Lớp 0.5: Chữ kiến trúc khổng lồ phía sau bánh (Luxury Editorial Backdrop) */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center pb-28 select-none will-change-transform"
      >
        <div className="relative flex flex-col items-center">
          {/* Vòng tròn mảnh kiến trúc sau bánh */}
          <div className="absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E6CFA3]/[0.08] sm:h-[580px] sm:w-[580px] lg:h-[650px] lg:w-[650px]" />
          <div className="absolute top-1/2 left-1/2 h-[490px] w-[490px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E6CFA3]/[0.04] sm:h-[670px] sm:w-[670px] lg:h-[750px] lg:w-[750px]" />
          <span className="font-serif text-[clamp(5.5rem,18vw,17.5rem)] leading-none font-light tracking-[0.18em] text-stroke-gold uppercase">
            CACAO
          </span>
        </div>
      </div>

      {/* Lớp 1: Ruy băng lụa đỏ & trái cây 3D phía sau bánh (chỉ bật thêm lớp phụ trên desktop; mobile dùng 1 WebGL context duy nhất để mát máy) */}
      {!isMobile && heroNear && (
        <div
          ref={backCanvasRef}
          className="pointer-events-none absolute inset-0 z-10"
          aria-hidden="true"
        >
          <HeroWebGLScene
            layer="back"
            motionRef={motionRef}
            reducedMotion={reducedMotion}
            active={heroVisible}
            isMobile={false}
          />
        </div>
      )}

      {/* Lớp 2: Chiếc bánh kem 3 tầng trung tâm cùng bục ánh sáng sân khấu */}
      <div
        ref={cakeLayerRef}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center pb-40 will-change-transform sm:pb-24 md:pb-16"
      >
        <div className="relative flex items-center justify-center">
          {/* Đĩa ánh sáng & bóng tiếp xúc dưới đế obsidian tạo cảm giác đặt trên mặt sân khấu */}
          <div className="absolute -bottom-5 left-1/2 h-16 w-[88%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.92)_0%,transparent_72%)]" />
          <div className="absolute -bottom-2 left-1/2 h-8 w-[64%] -translate-x-1/2 rounded-full border border-[#E6CFA3]/20 bg-[radial-gradient(ellipse_at_center,rgba(230,207,163,0.22)_0%,transparent_72%)]" />
          <img
            ref={cakeImgRef}
            src="/images/hero-cake-cutout.png"
            alt="Bánh kem 3 tầng kem tươi Chantilly cùng dâu tây, việt quất, mâm xôi và vàng lá 24K của Tiệm Bánh CACAO"
            className="h-[46vh] max-h-[410px] min-h-[270px] w-auto object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.84)] select-none sm:h-[60vh] sm:max-h-[650px] lg:h-[67vh] lg:max-h-[680px]"
            loading="eager"
            decoding="sync"
          />
        </div>
      </div>

      {/* Lớp 3: Dải ruy băng lụa đỏ tiền cảnh, trái cây 3D & bụi sáng (tự tạm ngưng & giải phóng khi cuộn khỏi Hero) */}
      {heroNear && (
        <div
          ref={frontCanvasRef}
          className="pointer-events-none absolute inset-0 z-30"
          aria-hidden="true"
        >
          <HeroWebGLScene
            layer="front"
            motionRef={motionRef}
            reducedMotion={reducedMotion}
            active={heroVisible}
            isMobile={isMobile}
          />
        </div>
      )}

      {/* Lớp chuyển tối mượt phía đáy giúp chữ editorial nổi bật tuyệt đối */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[35] h-[46%] bg-gradient-to-t from-[#060811] via-[#060811]/74 to-transparent" />

      {/* Hai cánh Editorial Cao Cấp (Chỉ hiện trên màn rộng xl+ để tôn chiếc bánh ở giữa) */}
      <div
        ref={sideLeftRef}
        className="pointer-events-auto absolute top-1/2 left-10 z-40 hidden w-56 -translate-y-1/2 flex-col gap-5 xl:flex 2xl:left-14"
      >
        <div className="border-l border-[#C8A464]/45 pl-4">
          <p className="font-mono text-[10px] tracking-[0.26em] text-[#E6CFA3]">N° 01 · 2026</p>
          <p className="mt-1.5 font-serif text-xl leading-snug text-[#F7F3EC]">
            Bánh Kem &amp; Tiệm Nướng Thủ Công
          </p>
        </div>

        <div className="space-y-2.5 border border-white/10 bg-[#080B16]/55 p-4 backdrop-blur-md">
          {[
            { k: 'Cốt bánh', v: 'Mềm ẩm · Ít ngọt' },
            { k: 'Mẻ nướng', v: 'Tươi mới mỗi sáng' },
            { k: 'Vận chuyển', v: 'Giao lạnh giữ form' },
          ].map((row) => (
            <div
              key={row.k}
              className="flex items-center justify-between border-b border-white/8 pb-2 text-[10px] last:border-b-0 last:pb-0"
            >
              <span className="tracking-[0.14em] text-white/45 uppercase">{row.k}</span>
              <span className="font-medium text-[#E6CFA3]">{row.v}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={sideRightRef}
        className="pointer-events-auto absolute top-1/2 right-10 z-40 hidden -translate-y-1/2 flex-col items-end gap-6 xl:flex 2xl:right-14"
      >
        {/* Con dấu tròn xoay mở Studio Thiết Kế Bánh 3D */}
        <button
          type="button"
          onClick={() => openCustomizer()}
          className="group relative flex h-28 w-28 items-center justify-center rounded-full border border-[#C8A464]/30 bg-[#080B16]/55 backdrop-blur-md transition-all duration-500 hover:scale-105 hover:border-[#E6CFA3] cursor-pointer"
          aria-label="Mở Studio Thiết Kế Bánh 3D"
          title="Mở Studio Thiết Kế 3D"
        >
          <svg
            viewBox="0 0 120 120"
            className="animate-spin-slow h-24 w-24 text-[#E6CFA3]/85"
          >
            <defs>
              <path
                id="heroStampCircle"
                d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
              />
            </defs>
            <text
              fill="currentColor"
              fontSize="8.8"
              letterSpacing="2.4"
              className="uppercase"
            >
              <textPath href="#heroStampCircle" startOffset="0%">
                THIẾT KẾ 3D • TIỆM BÁNH CACAO •
              </textPath>
            </text>
          </svg>
          <span className="absolute flex h-10 w-10 items-center justify-center rounded-full bg-[#9E1B32] text-[#F7F3EC] shadow-[0_0_24px_rgba(158,27,50,0.65)] transition-transform duration-300 group-hover:scale-110">
            <Sparkles className="h-4 w-4" strokeWidth={1.6} />
          </span>
        </button>

        <div className="border-r border-[#C8A464]/45 pr-4 text-right">
          <p className="text-[9px] tracking-[0.24em] text-white/45 uppercase">
            Đặt Bánh Nhanh
          </p>
          <a
            href={SHOP_INFO.hotlineHref}
            className="mt-1 inline-flex items-center gap-1.5 font-serif text-xl text-[#E6CFA3] transition-colors hover:text-[#F7F3EC]"
          >
            <Phone className="h-3.5 w-3.5 text-[#C8A464]" />
            {SHOP_INFO.hotline}
          </a>
          <p className="mt-0.5 text-[10px] text-white/50">07:30 – 21:00 mỗi ngày</p>
        </div>
      </div>

      {/* Lớp 4: Khối Typography & CTA Trung Tâm */}
      <div className="relative z-40 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 md:px-10 lg:px-14">
        {/* Eyebrow trên cùng */}
        <div
          ref={eyebrowRef}
          className="flex items-center justify-center gap-3 pt-1 text-center"
        >
          <span className="hidden h-[1px] w-14 bg-gradient-to-r from-transparent to-[#C8A464]/65 sm:block" />
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C8A464]/28 bg-[#080B16]/60 px-3.5 py-1 text-[9px] font-medium tracking-[0.18em] text-[#E6CFA3] uppercase backdrop-blur-md sm:px-4 sm:py-1.5 sm:text-[10px] sm:tracking-[0.24em]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#9E1B32] shadow-[0_0_8px_#ff4766]" />
            <span className="sm:hidden">Tiệm Bánh CACAO · Thủ Công</span>
            <span className="hidden sm:inline">
              Tiệm Bánh CACAO · Bánh Kem Nghệ Thuật &amp; Bánh Tươi Thủ Công
            </span>
          </span>
          <span className="hidden h-[1px] w-14 bg-gradient-to-l from-transparent to-[#C8A464]/65 sm:block" />
        </div>

        {/* Khối Tiêu Đề & Nút Hành Động Phía Dưới */}
        <div
          ref={heroCopyRef}
          className="mt-auto flex flex-col items-center pb-2 text-center will-change-transform sm:pb-0"
        >
          <h1 className="max-w-5xl font-serif text-[clamp(2.25rem,9.2vw,5.75rem)] leading-[0.96] font-normal tracking-[0.03em] text-[#F7F3EC] uppercase drop-shadow-[0_14px_40px_rgba(6,8,17,0.92)]">
            <span className="mask-line">
              <span ref={line1Ref} className="inline-block">
                TẠO NÊN ĐỂ
              </span>
            </span>
            <span className="mask-line">
              <span
                ref={line2Ref}
                className="inline-block bg-gradient-to-r from-[#FFF9EE] via-[#F2DFBE] to-[#C8A464] bg-clip-text font-medium italic text-transparent"
              >
                MÃI GHI NHỚ.
              </span>
            </span>
          </h1>

          <p
            ref={supportRef}
            className="mt-3 max-w-md text-[13px] leading-relaxed font-light text-[#F7F3EC]/82 sm:mt-4 sm:max-w-2xl sm:text-[15px]"
          >
            Những chiếc bánh kem thủ công tinh tế cùng hương bánh nướng mới mỗi sáng, biến mọi khoảnh khắc yêu thương trở thành kỷ niệm ngọt ngào khó quên.
          </p>

          <div
            ref={ctaRef}
            className="mt-5 grid w-full max-w-sm grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-5"
          >
            <button
              type="button"
              onClick={scrollToCollection}
              className="btn-sheen group inline-flex items-center justify-center gap-3 border border-[#ff6b84]/35 bg-gradient-to-r from-[#8E152A] via-[#A61C34] to-[#8E152A] px-6 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F7F3EC] uppercase shadow-[0_16px_44px_rgba(158,27,50,0.48)] transition-all duration-300 hover:border-[#E6CFA3]/60 hover:shadow-[0_20px_52px_rgba(158,27,50,0.65)] cursor-pointer sm:px-9 sm:py-4 sm:tracking-[0.2em]"
            >
              Khám Phá Thực Đơn
              <ArrowDownRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                strokeWidth={1.6}
              />
            </button>

            <button
              type="button"
              onClick={() => openCustomizer()}
              className="btn-sheen inline-flex items-center justify-center gap-2.5 border border-[#E6CFA3]/45 bg-[#080B16]/70 px-6 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F7F3EC] uppercase backdrop-blur-md transition-all duration-300 hover:border-[#E6CFA3] hover:bg-[#E6CFA3] hover:text-[#060811] cursor-pointer sm:px-9 sm:py-4 sm:tracking-[0.2em]"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
              Thiết Kế Bánh Riêng
            </button>
          </div>
        </div>
      </div>

      {/* Chỉ báo cuộn tinh tế */}
      <button
        ref={scrollCueRef}
        type="button"
        onClick={scrollToCollection}
        className="absolute right-8 bottom-6 z-40 hidden items-center gap-2.5 text-[9px] tracking-[0.24em] text-[#E6CFA3]/65 uppercase transition-colors hover:text-[#E6CFA3] cursor-pointer lg:flex"
        aria-label="Cuộn xuống để khám phá"
      >
        <span>Cuộn khám phá</span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C8A464]/40">
          <ArrowDown className="h-3 w-3" />
        </span>
      </button>
    </section>
  );
}
