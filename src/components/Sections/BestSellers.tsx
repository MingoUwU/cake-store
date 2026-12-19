import { useEffect, useRef, useState } from 'react';
import { Star, ArrowLeft, ArrowRight, Eye, ShoppingBag, Award } from 'lucide-react';
import { formatVND } from '../../data/cakes';
import { useOperations } from '../../context/OperationsContext';
import { useAtelier } from '../../context/AtelierContext';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { EditorialBackdrop } from '../Decor/EditorialBackdrop';

export function BestSellers() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openCakeDetail, addToCart, setCursorLabel } = useAtelier();
  const { products } = useOperations();
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollRatio, setScrollRatio] = useState(0);

  useScrollChoreography(sectionRef);

  const bestSellers = products.filter((c) => c.bestseller);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onScroll = () => {
      const max = Math.max(1, el.scrollWidth - el.clientWidth);
      setScrollRatio(Math.min(1, Math.max(0, el.scrollLeft / max)));
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTrack = (direction: 'left' | 'right') => {
    if (!trackRef.current) return;
    const step = Math.min(440, trackRef.current.clientWidth * 0.82);
    trackRef.current.scrollBy({
      left: direction === 'right' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-gradient-to-b from-[#160F12] via-[#100A0D] to-[#170F12] py-14 text-[#F7F3EC] sm:py-24 md:py-32 lg:py-36"
    >
      <EditorialBackdrop
        variant="dark-velvet"
        watermark="BEST SELLERS"
        sectionCode="05 · NỔI BẬT"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-4 border-b border-[#C8A464]/20 pb-6 sm:flex-row sm:items-end sm:gap-6 sm:pb-9">
          <div className="min-w-0">
            <div data-scroll-text className="flex items-center gap-3 sm:gap-4">
              <span data-scroll-rule className="h-[1px] w-7 shrink-0 bg-[#C8A464] sm:w-10" />
              <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.2em] text-[#E6CFA3] uppercase sm:text-[10px] sm:tracking-[0.26em]">
                <Award className="h-3.5 w-3.5 shrink-0" />
                Tuyển Chọn Được Đặt Nhiều Nhất
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-3.5 font-serif text-[clamp(1.8rem,7vw,4.3rem)] leading-[1] font-normal uppercase sm:mt-5 sm:leading-[0.98]"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  MÓN{' '}
                  <span className="bg-gradient-to-r from-[#FFF9EE] via-[#F2DFBE] to-[#C8A464] bg-clip-text italic text-transparent">
                    BÁN CHẠY NHẤT
                  </span>
                </span>
              </span>
            </h2>
          </div>

          <div data-scroll-text className="flex items-center justify-between gap-3 sm:justify-end sm:gap-4">
            <span className="font-mono text-[10px] tracking-[0.16em] text-[#E6CFA3]/75 sm:text-[11px]">
              {bestSellers.length} TUYỆT PHẨM
            </span>
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => scrollTrack('left')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/[0.03] text-[#F7F3EC] transition-all hover:border-[#C8A464] hover:bg-[#C8A464]/15 hover:text-[#E6CFA3] cursor-pointer sm:h-12 sm:w-12"
                aria-label="Xem món trước"
              >
                <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack('right')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/[0.03] text-[#F7F3EC] transition-all hover:border-[#C8A464] hover:bg-[#C8A464]/15 hover:text-[#E6CFA3] cursor-pointer sm:h-12 sm:w-12"
                aria-label="Xem món tiếp theo"
              >
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Băng Chuyền Biên Tập Lệch Tầng Trên Nền Nhung Sẫm */}
        <div
          ref={trackRef}
          data-scroll-stagger-group
          className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-5 sm:mt-12 sm:gap-7 sm:pb-8 lg:gap-9"
        >
          {bestSellers.map((cake, idx) => (
            <article
              key={cake.id}
              data-scroll-stagger-item
              onMouseEnter={() => setCursorLabel('XEM NHANH')}
              onMouseLeave={() => setCursorLabel(null)}
              className={`group flex w-[74vw] max-w-[295px] shrink-0 snap-start flex-col border border-[#C8A464]/20 bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-2.5 shadow-[0_24px_65px_rgba(0,0,0,0.52)] backdrop-blur-md transition-colors duration-400 hover:border-[#C8A464]/55 sm:w-[355px] sm:max-w-[385px] sm:p-3.5 ${
                idx % 2 === 1 ? 'lg:mt-10' : ''
              }`}
            >
              <div
                data-scroll-image
                onClick={() => openCakeDetail(cake)}
                className="relative aspect-[4/4.2] overflow-hidden bg-[#090608] cursor-pointer sm:aspect-[3/3.8]"
              >
                <img
                  src={cake.image}
                  alt={cake.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  loading="lazy"
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060811]/80 via-transparent to-[#060811]/20 opacity-80 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
                  <span className="border border-[#E6CFA3]/60 bg-[#060811]/82 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#E6CFA3] backdrop-blur-md">
                    TOP 0{idx + 1}
                  </span>
                  <span className="inline-flex items-center gap-1.5 border border-white/15 bg-[#060811]/78 px-2.5 py-1 text-[11px] font-semibold text-[#F7F3EC] backdrop-blur-md">
                    <Star className="h-3 w-3 fill-[#C8A464] text-[#C8A464]" />
                    {cake.rating.toFixed(1)}
                    <span className="text-[10px] font-normal text-white/55">({cake.reviewCount})</span>
                  </span>
                </div>

                {/* Thanh hành động kính mờ nổi ở đáy ảnh */}
                <div className="absolute inset-x-3 bottom-3 flex translate-y-1 gap-2 transition-all duration-300 group-hover:translate-y-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openCakeDetail(cake);
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 bg-[#F7F3EC]/95 py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#141214] uppercase backdrop-blur-md transition-colors hover:bg-[#E6CFA3] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Xem Nhanh
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart({
                        productId: cake.id,
                        name: cake.name,
                        subtitle: cake.subtitle,
                        image: cake.image,
                        sizeLabel: `${cake.servings[0].label} · ${cake.servings[0].guests}`,
                        price: cake.startingPrice,
                      });
                    }}
                    className="btn-sheen flex flex-1 items-center justify-center gap-1.5 bg-[#9E1B32]/95 py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#F7F3EC] uppercase backdrop-blur-md transition-colors hover:bg-[#b5223c] cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Thêm Giỏ
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-start justify-between gap-2.5 px-1 pb-1.5 sm:mt-4 sm:gap-3 sm:pb-2">
                <div className="min-w-0">
                  <p className="truncate text-[9px] font-medium tracking-[0.16em] text-[#C8A464] uppercase sm:text-[10px] sm:tracking-[0.18em]">
                    {cake.category}
                  </p>
                  <h3 className="mt-0.5 truncate font-serif text-lg font-normal text-[#F7F3EC] transition-colors group-hover:text-[#E6CFA3] sm:mt-1 sm:text-2xl">
                    <button
                      type="button"
                      onClick={() => openCakeDetail(cake)}
                      className="text-left cursor-pointer"
                    >
                      {cake.name}
                    </button>
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-white/58 sm:text-xs">{cake.subtitle}</p>
                </div>
                <span className="shrink-0 font-serif text-lg font-medium text-[#E6CFA3] sm:text-2xl">
                  {formatVND(cake.startingPrice)}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Thanh tiến trình cuộn ngang mạ vàng */}
        <div className="mt-4 flex items-center gap-4">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#E6CFA3]/65 uppercase">
            Kéo ngang khám phá
          </span>
          <div className="relative h-[2px] flex-1 overflow-hidden bg-white/12">
            <div
              className="h-full bg-gradient-to-r from-[#9E1B32] via-[#C8A464] to-[#F2DFBE] transition-all duration-150"
              style={{ width: `${Math.max(18, scrollRatio * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
