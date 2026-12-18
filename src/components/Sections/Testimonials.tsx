import { useRef, useState } from 'react';
import { Star, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { TESTIMONIALS } from '../../data/cakes';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

export function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const current = TESTIMONIALS[index];

  useScrollChoreography(sectionRef);

  const prev = () => setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () => setIndex((i) => (i + 1) % TESTIMONIALS.length);

  const initials = current.author
    .split(' ')
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <section
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#0A0C14] py-14 text-[#F7F3EC] sm:py-24 md:py-32 lg:py-36"
    >
      <div
        data-scroll-parallax="decor"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(200,164,100,0.12)_0%,rgba(158,27,50,0.08)_38%,transparent_65%)] will-change-transform"
      />
      <div className="atelier-grain pointer-events-none absolute inset-0 opacity-45" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/35 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-14">
        <div className="grid gap-7 sm:gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="min-w-0 lg:col-span-5">
            <div data-scroll-text className="flex items-center gap-3 sm:gap-4">
              <span data-scroll-rule className="h-[1px] w-7 shrink-0 bg-[#C8A464] sm:w-10" />
              <span className="text-[9px] font-medium tracking-[0.2em] text-[#E6CFA3] uppercase sm:text-[10px] sm:tracking-[0.26em]">
                Cảm Nhận Từ Khách Hàng
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-3.5 font-serif text-[clamp(1.8rem,7vw,4.1rem)] leading-[1.02] font-normal uppercase sm:mt-5 sm:leading-[1]"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  NIỀM VUI TRÊN <span className="italic text-[#E6CFA3]">BÀN TIỆC</span>
                </span>
              </span>
            </h2>
            <p
              data-scroll-text
              data-scroll-delay="0.1"
              className="mt-3 max-w-sm text-xs leading-relaxed text-white/65 sm:mt-4 sm:text-sm"
            >
              Hơn 1.200+ chiếc bánh kem và hàng nghìn mẻ bánh nướng đã đồng hành cùng những dịp sinh nhật, thôi nôi và bữa sáng yêu thương.
            </p>

            {/* Điểm đánh giá tổng quan + nút điều hướng gọn trên 1 hàng mobile */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 sm:mt-6 sm:block">
              <div
                data-scroll-text
                className="inline-flex items-center gap-3 border border-white/10 bg-white/[0.03] px-3.5 py-2.5 backdrop-blur-md sm:gap-4 sm:px-4 sm:py-3"
              >
                <span className="font-serif text-2xl text-[#E6CFA3] sm:text-3xl">4.96</span>
                <div className="border-l border-white/12 pl-3 sm:pl-4">
                  <div className="flex items-center gap-0.5">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} className="h-3 w-3 fill-[#C8A464] text-[#C8A464]" />
                    ))}
                  </div>
                  <span className="mt-0.5 block text-[9px] tracking-[0.1em] text-white/55 uppercase sm:text-[10px] sm:tracking-[0.12em]">
                    Đánh giá thực tế
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:mt-8 sm:gap-4">
                <button
                  type="button"
                  onClick={prev}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/18 bg-white/[0.02] text-white/80 transition-all hover:border-[#C8A464] hover:bg-[#C8A464]/12 hover:text-[#E6CFA3] cursor-pointer sm:h-12 sm:w-12"
                  aria-label="Xem đánh giá trước"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/18 bg-white/[0.02] text-white/80 transition-all hover:border-[#C8A464] hover:bg-[#C8A464]/12 hover:text-[#E6CFA3] cursor-pointer sm:h-12 sm:w-12"
                  aria-label="Xem đánh giá tiếp theo"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <span className="ml-1 font-mono text-[11px] tracking-[0.16em] text-[#E6CFA3]/80 sm:ml-2 sm:text-xs sm:tracking-[0.18em]">
                  0{index + 1} <span className="text-white/35">/ 0{TESTIMONIALS.length}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            {/* Thẻ trích dẫn phong cách tạp chí cao cấp */}
            <div
              data-scroll-text
              className="relative overflow-hidden border border-[#C8A464]/28 bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-transparent p-5 shadow-[0_30px_90px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-10 lg:p-12"
            >
              <span className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t border-l border-[#C8A464]/75 sm:h-5 sm:w-5" />
              <span className="pointer-events-none absolute right-0 bottom-0 h-4 w-4 border-r border-b border-[#C8A464]/75 sm:h-5 sm:w-5" />

              {/* Dấu ngoặc kép serif khổng lồ mờ */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 right-5 font-serif text-[88px] leading-none text-[#E6CFA3]/[0.07] select-none sm:-top-6 sm:right-8 sm:text-[140px]"
              >
                “
              </span>

              <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: current.rating }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-[#C8A464] text-[#C8A464] sm:h-3.5 sm:w-3.5" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 border border-[#C8A464]/40 bg-[#C8A464]/12 px-2.5 py-0.5 text-[8px] tracking-[0.14em] text-[#E6CFA3] uppercase sm:px-3 sm:py-1 sm:text-[9px] sm:tracking-[0.18em]">
                  <CheckCircle2 className="h-3 w-3" />
                  {current.occasion}
                </span>
              </div>

              <blockquote className="relative z-10 mt-4 font-serif text-lg leading-[1.48] font-normal text-[#F7F3EC] sm:mt-6 sm:text-2xl lg:text-3xl">
                “{current.quote}”
              </blockquote>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 sm:mt-9 sm:gap-4 sm:pt-6">
                <div className="flex items-center gap-3 sm:gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C8A464]/55 bg-[#9E1B32]/25 font-display text-[11px] tracking-[0.12em] text-[#E6CFA3] sm:h-11 sm:w-11 sm:text-xs">
                    {initials}
                  </span>
                  <div>
                    <p className="font-serif text-lg text-[#E6CFA3] sm:text-xl">{current.author}</p>
                    <p className="mt-0.5 text-[11px] text-white/55 sm:text-xs">
                      {current.role} · {current.location}
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="block text-[8px] tracking-[0.16em] text-white/45 uppercase sm:text-[9px] sm:tracking-[0.18em]">
                    Món Đã Đặt
                  </span>
                  <span className="text-[11px] font-medium text-white/90 sm:text-xs">{current.cakeOrdered}</span>
                </div>
              </div>
            </div>

            {/* 4 thẻ chuyển nhanh khách hàng */}
            <div data-scroll-stagger-group className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:grid-cols-4 sm:gap-2.5">
              {TESTIMONIALS.map((item, idx) => {
                const active = idx === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-scroll-stagger-item
                    onClick={() => setIndex(idx)}
                    className={`relative overflow-hidden border px-3 py-2.5 text-left transition-all cursor-pointer sm:px-3.5 sm:py-3 ${
                      active
                        ? 'border-[#C8A464] bg-[#C8A464]/14 text-[#F7F3EC]'
                        : 'border-white/10 bg-white/[0.015] text-white/50 hover:border-white/25 hover:text-white/80'
                    }`}
                  >
                    {active && (
                      <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#9E1B32] to-[#E6CFA3]" />
                    )}
                    <span className="block truncate text-[11px] font-medium">{item.author}</span>
                    <span className="mt-0.5 block truncate text-[9px] text-white/45">
                      {item.occasion}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
