import { useRef, useState } from 'react';
import { Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { TESTIMONIALS } from '../../data/cakes';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

export function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const current = TESTIMONIALS[index];

  useScrollChoreography(sectionRef);

  const prev = () => setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () => setIndex((i) => (i + 1) % TESTIMONIALS.length);

  return (
    <section
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#0C0E16] py-24 text-[#F7F3EC] md:py-32"
    >
      <div
        data-scroll-parallax="decor"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(200,164,100,0.09)_0%,transparent_58%)] will-change-transform"
      />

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
              className="mt-5 font-serif text-[clamp(2.2rem,4.4vw,3.8rem)] leading-[1.02] font-normal uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  NIỀM VUI TRÊN <span className="italic text-[#E6CFA3]">BÀN TIỆC</span>
                </span>
              </span>
            </h2>
            <p data-scroll-text data-scroll-delay="0.1" className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
              Được tin yêu trong hàng nghìn dịp sinh nhật, thôi nôi, tiệc trà văn phòng và bữa sáng ngọt lành của các gia đình.
            </p>

            <div className="mt-8 flex items-center gap-4">
              <button
                type="button"
                onClick={prev}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                aria-label="Xem đánh giá trước"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={next}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/18 text-white/80 transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                aria-label="Xem đánh giá tiếp theo"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <span className="ml-2 font-mono text-xs text-white/45">
                0{index + 1} / 0{TESTIMONIALS.length}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div data-scroll-text className="border border-white/10 bg-white/[0.025] p-8 backdrop-blur-md sm:p-11">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: current.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[#C8A464] text-[#C8A464]"
                    />
                  ))}
                </div>
                <span className="border border-[#C8A464]/35 bg-[#C8A464]/10 px-3 py-1 text-[9px] tracking-[0.18em] text-[#E6CFA3] uppercase">
                  {current.occasion}
                </span>
              </div>

              <blockquote className="mt-6 font-serif text-2xl leading-[1.45] font-normal text-[#F7F3EC] sm:text-3xl">
                “{current.quote}”
              </blockquote>

              <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-6">
                <div>
                  <p className="font-serif text-xl text-[#E6CFA3]">
                    {current.author}
                  </p>
                  <p className="mt-0.5 text-xs text-white/55">
                    {current.role} · {current.location}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="block text-[9px] tracking-[0.18em] text-white/45 uppercase">
                    Món Đã Đặt
                  </span>
                  <span className="text-xs text-white/85">{current.cakeOrdered}</span>
                </div>
              </div>
            </div>

            <div data-scroll-stagger-group className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  data-scroll-stagger-item
                  onClick={() => setIndex(idx)}
                  className={`border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    idx === index
                      ? 'border-[#C8A464] bg-[#C8A464]/10 text-[#F7F3EC]'
                      : 'border-white/8 bg-transparent text-white/45 hover:border-white/25 hover:text-white/75'
                  }`}
                >
                  <span className="block truncate text-[10px] font-medium">
                    {item.author}
                  </span>
                  <span className="block truncate text-[9px] text-white/45">
                    {item.occasion}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
