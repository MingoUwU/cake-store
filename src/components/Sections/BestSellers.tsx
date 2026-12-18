import { useRef } from 'react';
import { Star, ArrowLeft, ArrowRight, Eye, ShoppingBag } from 'lucide-react';
import { ALL_PRODUCTS, formatVND } from '../../data/cakes';
import { useAtelier } from '../../context/AtelierContext';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

export function BestSellers() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openCakeDetail, addToCart } = useAtelier();
  const trackRef = useRef<HTMLDivElement>(null);

  useScrollChoreography(sectionRef);

  const bestSellers = ALL_PRODUCTS.filter((c) => c.bestseller);

  const scrollTrack = (direction: 'left' | 'right') => {
    if (!trackRef.current) return;
    const step = Math.min(460, trackRef.current.clientWidth * 0.82);
    trackRef.current.scrollBy({
      left: direction === 'right' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      data-scroll-section
      className="relative bg-[#F9F6F0] py-24 text-[#141214] md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#9E1B32]" />
              <span className="text-[10px] font-semibold tracking-[0.26em] text-[#9E1B32] uppercase">
                Được Khách Hàng Đặt Nhiều Nhất
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.35rem,4.6vw,4.1rem)] leading-[1] font-normal uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  MÓN <span className="italic text-[#8C162A]">BÁN CHẠY NHẤT</span>
                </span>
              </span>
            </h2>
          </div>

          <div data-scroll-text className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTrack('left')}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[#141214]/20 text-[#141214] transition-all hover:border-[#141214] hover:bg-[#141214] hover:text-[#F7F3EC] cursor-pointer"
              aria-label="Xem món trước"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('right')}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[#141214]/20 text-[#141214] transition-all hover:border-[#141214] hover:bg-[#141214] hover:text-[#F7F3EC] cursor-pointer"
              aria-label="Xem món tiếp theo"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          data-scroll-stagger-group
          className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-7 overflow-x-auto pb-6 lg:gap-9"
        >
          {bestSellers.map((cake, idx) => (
            <article
              key={cake.id}
              data-scroll-stagger-item
              className={`group flex w-[82vw] max-w-[390px] shrink-0 snap-start flex-col sm:w-[360px] ${
                idx % 2 === 1 ? 'lg:mt-10' : ''
              }`}
            >
              <div
                data-scroll-image
                className="relative aspect-[3/3.8] overflow-hidden bg-[#E5DDD0] shadow-[0_20px_50px_rgba(20,18,20,0.08)]"
              >
                <img
                  src={cake.image}
                  alt={cake.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  loading="lazy"
                />

                <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                  <span className="bg-[#060811]/72 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-[#F7F3EC] backdrop-blur-md">
                    0{idx + 1}
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-[#F9F6F0]/92 px-2.5 py-1 text-[11px] font-medium text-[#141214] backdrop-blur-md">
                    <Star className="h-3 w-3 fill-[#C8A464] text-[#C8A464]" />
                    {cake.rating.toFixed(1)}
                    <span className="text-[10px] text-[#58514D]">({cake.reviewCount})</span>
                  </span>
                </div>

                <div className="absolute inset-x-3 bottom-3 flex translate-y-2 gap-2 opacity-95 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => openCakeDetail(cake)}
                    className="flex flex-1 items-center justify-center gap-1.5 bg-[#F9F6F0]/95 py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#141214] uppercase backdrop-blur-md transition-colors hover:bg-[#E6CFA3] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Xem Nhanh
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        productId: cake.id,
                        name: cake.name,
                        subtitle: cake.subtitle,
                        image: cake.image,
                        sizeLabel: `${cake.servings[0].label} · ${cake.servings[0].guests}`,
                        price: cake.startingPrice,
                      })
                    }
                    className="flex flex-1 items-center justify-center gap-1.5 bg-[#141214]/92 py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#F7F3EC] uppercase backdrop-blur-md transition-colors hover:bg-[#9E1B32] cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Thêm Giỏ
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] tracking-[0.18em] text-[#9E1B32] uppercase">
                    {cake.category}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-medium text-[#141214]">
                    {cake.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#58514D]">{cake.subtitle}</p>
                </div>
                <span className="shrink-0 font-serif text-2xl font-semibold text-[#141214]">
                  {formatVND(cake.startingPrice)}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
