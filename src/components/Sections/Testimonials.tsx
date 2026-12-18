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
      className="relative overflow-hidden bg-[#0A0C14] py-24 text-[#F7F3EC] md:py-32 lg:py-36"
    >
      <div
        data-scroll-parallax="decor"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(200,164,100,0.12)_0%,rgba(158,27,50,0.08)_38%,transparent_65%)] will-change-transform"
      />
      <div className="atelier-grain pointer-events-none absolute inset-0 opacity-45" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/35 to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#C8A464]" />
              <span className="text-[10px] font-medium tracking-[0.26em] text-[#E6CFA3] uppercase">
                Cảm Nhận Từ Khách Hàng
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.3rem,4.6vw,4.1rem)] leading-[1] font-normal uppercase"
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
              className="mt-4 max-w-sm text-sm leading-relaxed text-white/65"
            >
              Hơn 1.200+ chiếc bánh kem và hàng nghìn mẻ bánh nướng đã đồng hành cùng những dịp sinh nhật, thôi nôi và bữa sáng yêu thương.
            </p>

            {/* Điểm đánh giá tổng quan */}
            <div
              data-scroll-text
              className="mt-6 inline-flex items-center gap-4 border border-white/10 bg-white/[0.03] px-4 py-3 backdrop-blur-md"
            >
              <span className="font-serif text-3xl text-[#E6CFA3]">4.96</span>
              <div className="border-l border-white/12 pl-4">
                <div className="flex items-center gap-0.5">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="h-3 w-3 fill-[#C8A464] text-[#C8A464]" />
                  ))}
                </div>
                <span className="mt-0.5 block text-[10px] tracking-[0.12em] text-white/55 uppercase">
                  Đánh giá thực tế từ khách đặt bánh
                </span>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-4">
              <button
                type="button"
                onClick={prev}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/18 bg-white/[0.02] text-white/80 transition-all hover:border-[#C8A464] hover:bg-[#C8A464]/12 hover:text-[#E6CFA3] cursor-pointer"
                aria-label="Xem đánh giá trước"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={next}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/18 bg-white/[0.02] text-white/80 transition-all hover:border-[#C8A464] hover:bg-[#C8A464]/12 hover:text-[#E6CFA3] cursor-pointer"
                aria-label="Xem đánh giá tiếp theo"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <span className="ml-2 font-mono text-xs tracking-[0.18em] text-[#E6CFA3]/80">
                0{index + 1} <span className="text-white/35">/ 0{TESTIMONIALS.length}</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            {/* Thẻ trích dẫn phong cách tạp chí cao cấp */}
            <div
              data-scroll-text
              className="relative overflow-hidden border border-[#C8A464]/28 bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-transparent p-8 shadow-[0_30px_90px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-12"
            >
              <span className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t border-l border-[#C8A464]/75" />
              <span className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 border-r border-b border-[#C8A464]/75" />

              {/* Dấu ngoặc kép serif khổng lồ mờ */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 right-8 font-serif text-[140px] leading-none text-[#E6CFA3]/[0.07] select-none"
              >
                “
              </span>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: current.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-[#C8A464] text-[#C8A464]" />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 border border-[#C8A464]/40 bg-[#C8A464]/12 px-3 py-1 text-[9px] tracking-[0.18em] text-[#E6CFA3] uppercase">
                  <CheckCircle2 className="h-3 w-3" />
                  {current.occasion}
                </span>
              </div>

              <blockquote className="relative z-10 mt-6 font-serif text-2xl leading-[1.45] font-normal text-[#F7F3EC] sm:text-3xl">
                “{current.quote}”
              </blockquote>

              <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C8A464]/55 bg-[#9E1B32]/25 font-display text-xs tracking-[0.12em] text-[#E6CFA3]">
                    {initials}
                  </span>
                  <div>
                    <p className="font-serif text-xl text-[#E6CFA3]">{current.author}</p>
                    <p className="mt-0.5 text-xs text-white/55">
                      {current.role} · {current.location}
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="block text-[9px] tracking-[0.18em] text-white/45 uppercase">
                    Món Đã Đặt
                  </span>
                  <span className="text-xs font-medium text-white/90">{current.cakeOrdered}</span>
                </div>
              </div>
            </div>

            {/* 4 thẻ chuyển nhanh khách hàng */}
            <div data-scroll-stagger-group className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {TESTIMONIALS.map((item, idx) => {
                const active = idx === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-scroll-stagger-item
                    onClick={() => setIndex(idx)}
                    className={`relative overflow-hidden border px-3.5 py-3 text-left transition-all cursor-pointer ${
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
