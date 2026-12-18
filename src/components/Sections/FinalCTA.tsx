import { useRef } from 'react';
import { Sparkles, Phone, ArrowUpRight } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { SHOP_INFO } from '../../data/cakes';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

export function FinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openCustomizer } = useAtelier();

  useScrollChoreography(sectionRef);

  return (
    <section
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#060811] py-24 text-[#F7F3EC] md:py-32 lg:py-36"
    >
      <div
        data-scroll-parallax="bg"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(200,164,100,0.22)_0%,rgba(158,27,50,0.24)_36%,transparent_68%)] will-change-transform"
      />
      <div className="atelier-grain pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/45 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="relative grid overflow-hidden border border-[#C8A464]/30 bg-[radial-gradient(ellipse_at_80%_50%,#220D16_0%,#0B0D18_52%,#05070E_100%)] shadow-[0_38px_110px_rgba(0,0,0,0.7)] lg:grid-cols-12 lg:items-center">
          {/* 4 góc khung poster cao cấp */}
          <span className="pointer-events-none absolute top-4 left-4 z-20 h-5 w-5 border-t border-l border-[#C8A464]/70" />
          <span className="pointer-events-none absolute top-4 right-4 z-20 h-5 w-5 border-t border-r border-[#C8A464]/70" />
          <span className="pointer-events-none absolute bottom-4 left-4 z-20 h-5 w-5 border-b border-l border-[#C8A464]/70" />
          <span className="pointer-events-none absolute right-4 bottom-4 z-20 h-5 w-5 border-r border-b border-[#C8A464]/70" />

          {/* Chữ kiến trúc mờ nền sau poster */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
          >
            <span
              data-scroll-drift="6"
              className="font-serif text-[clamp(5rem,16vw,14rem)] leading-none tracking-[0.16em] text-stroke-gold uppercase whitespace-nowrap will-change-transform"
            >
              CACAO
            </span>
          </div>

          <div className="relative z-10 p-8 sm:p-12 lg:col-span-7 lg:p-16 xl:p-20">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#C8A464]" />
              <span className="text-[10px] font-medium tracking-[0.26em] text-[#E6CFA3] uppercase">
                Tiệm Bánh CACAO · Nhận Đặt Bánh Mỗi Ngày
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-6 font-serif text-[clamp(2.5rem,5.4vw,4.9rem)] leading-[0.96] font-normal tracking-[0.02em] uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  ĐỂ MỌI DỊP VUI
                </span>
              </span>
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  THÊM{' '}
                  <span className="bg-gradient-to-r from-[#FFF9EE] via-[#F2DFBE] to-[#C8A464] bg-clip-text italic text-transparent">
                    NGỌT NGÀO.
                  </span>
                </span>
              </span>
            </h2>

            <p
              data-scroll-text
              data-scroll-delay="0.1"
              className="mt-6 max-w-lg text-sm leading-relaxed text-white/75 sm:text-[15px]"
            >
              Dù là buổi sinh nhật ấm cúng, tiệc thôi nôi cho bé, lễ kỷ niệm hay đơn giản là hộp bánh nướng thơm cho buổi trà chiều — Tiệm Bánh CACAO luôn sẵn sàng chăm chút thật trọn vẹn.
            </p>

            <div
              data-scroll-text
              data-scroll-delay="0.16"
              className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            >
              <button
                type="button"
                onClick={() => openCustomizer()}
                className="btn-sheen group inline-flex w-full items-center justify-center gap-3 border border-[#ff6b84]/35 bg-gradient-to-r from-[#8E152A] via-[#A61C34] to-[#8E152A] px-7 py-4 text-[11px] font-medium tracking-[0.18em] text-[#F7F3EC] uppercase shadow-[0_18px_45px_rgba(158,27,50,0.52)] transition-all hover:border-[#E6CFA3]/65 cursor-pointer sm:w-auto sm:px-8 sm:tracking-[0.2em]"
              >
                <Sparkles className="h-4 w-4" />
                TẠO CHIẾC BÁNH CỦA BẠN
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <a
                href={SHOP_INFO.hotlineHref}
                className="inline-flex w-full items-center justify-center gap-2.5 border border-[#E6CFA3]/35 bg-[#060811]/60 px-6 py-4 text-[11px] tracking-[0.16em] text-white/90 uppercase backdrop-blur-md transition-colors hover:border-[#E6CFA3] hover:text-[#E6CFA3] sm:w-auto"
              >
                <Phone className="h-4 w-4 text-[#C8A464]" />
                Gọi {SHOP_INFO.hotline}
              </a>
            </div>
          </div>

          <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden p-6 sm:min-h-[380px] sm:p-8 lg:col-span-5 lg:min-h-[540px]">
            {/* Vòng tròn hào quang đồng tâm sau bánh */}
            <div className="pointer-events-none absolute h-[250px] w-[250px] rounded-full border border-[#E6CFA3]/12 sm:h-[380px] sm:w-[380px]" />
            <div className="pointer-events-none absolute h-[310px] w-[310px] rounded-full border border-[#E6CFA3]/[0.06] sm:h-[450px] sm:w-[450px]" />
            <div
              data-scroll-parallax="decor"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(230,207,163,0.26)_0%,rgba(158,27,50,0.18)_44%,transparent_72%)] will-change-transform"
            />
            <div className="pointer-events-none absolute bottom-8 h-10 w-56 rounded-full bg-black/92 blur-2xl sm:bottom-10 sm:h-12 sm:w-68" />
            <div data-scroll-parallax="fg" className="relative z-10 will-change-transform">
              <img
                src="/images/hero-cake-cutout.png"
                alt="Bánh kem 3 tầng trái cây tươi Tiệm Bánh CACAO"
                data-scroll-scale
                data-scroll-scale-from="0.94"
                data-scroll-scale-to="1.05"
                className="max-h-[300px] w-auto object-contain drop-shadow-[0_32px_68px_rgba(0,0,0,0.88)] will-change-transform sm:max-h-[440px]"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
