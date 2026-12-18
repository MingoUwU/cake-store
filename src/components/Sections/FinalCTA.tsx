import { useRef } from 'react';
import { Sparkles, Phone } from 'lucide-react';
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
      className="relative overflow-hidden bg-[#060811] py-24 text-[#F7F3EC] md:py-32"
    >
      <div
        data-scroll-parallax="bg"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(200,164,100,0.2)_0%,rgba(158,27,50,0.22)_35%,transparent_68%)] will-change-transform"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/40 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="relative grid overflow-hidden border border-[#C8A464]/25 bg-gradient-to-br from-[#120A10] via-[#090B15] to-[#060811] lg:grid-cols-12 lg:items-center">
          <div className="relative z-10 p-8 sm:p-12 lg:col-span-7 lg:p-16 xl:p-20">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#C8A464]" />
              <span className="text-[10px] font-medium tracking-[0.26em] text-[#E6CFA3] uppercase">
                Tiệm Bánh CACAO · Nhận Đặt Bánh Mỗi Ngày
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-6 font-serif text-[clamp(2.4rem,5.2vw,4.7rem)] leading-[0.98] font-normal tracking-[0.02em] uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  ĐỂ MỌI DỊP VUI
                </span>
              </span>
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  THÊM{' '}
                  <span className="italic bg-gradient-to-r from-[#F7F3EC] via-[#F2DFBE] to-[#C8A464] bg-clip-text text-transparent">
                    NGỌT NGÀO.
                  </span>
                </span>
              </span>
            </h2>

            <p data-scroll-text data-scroll-delay="0.1" className="mt-6 max-w-lg text-sm leading-relaxed text-white/75 sm:text-[15px]">
              Dù là buổi sinh nhật ấm cúng, tiệc thôi nôi cho bé, lễ kỷ niệm hay đơn giản là hộp bánh nướng thơm cho buổi trà chiều — Tiệm Bánh CACAO luôn sẵn sàng chăm chút thật trọn vẹn.
            </p>

            <div data-scroll-text data-scroll-delay="0.16" className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => openCustomizer()}
                className="btn-sheen inline-flex items-center gap-3 bg-[#9E1B32] px-8 py-4 text-[11px] font-medium tracking-[0.2em] text-[#F7F3EC] uppercase shadow-[0_18px_45px_rgba(158,27,50,0.5)] transition-all hover:bg-[#b5223c] cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                TẠO CHIẾC BÁNH CỦA BẠN
              </button>

              <a
                href={SHOP_INFO.hotlineHref}
                className="inline-flex items-center gap-2 border border-white/20 px-6 py-4 text-[11px] tracking-[0.16em] text-white/90 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3]"
              >
                <Phone className="h-4 w-4 text-[#C8A464]" />
                Gọi {SHOP_INFO.hotline}
              </a>
            </div>
          </div>

          <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden p-8 lg:col-span-5 lg:min-h-[520px]">
            <div
              data-scroll-parallax="decor"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(230,207,163,0.22)_0%,rgba(158,27,50,0.16)_42%,transparent_72%)] will-change-transform"
            />
            <div className="pointer-events-none absolute bottom-10 h-10 w-64 rounded-full bg-black/90 blur-2xl" />
            <div data-scroll-parallax="fg" className="relative z-10 will-change-transform">
              <img
                src="/images/hero-cake-cutout.png"
                alt="Bánh kem 3 tầng trái cây tươi Tiệm Bánh CACAO"
                data-scroll-scale
                data-scroll-scale-from="0.94"
                data-scroll-scale-to="1.05"
                className="max-h-[430px] w-auto object-contain drop-shadow-[0_28px_60px_rgba(0,0,0,0.85)] will-change-transform"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
