import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Plus, Star } from 'lucide-react';
import { formatVND, type CakeProduct } from '../../data/cakes';
import { useOperations } from '../../context/OperationsContext';
import { useAtelier } from '../../context/AtelierContext';
import { useSmoothScroll } from '../../context/SmoothScrollContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { EditorialBackdrop } from '../Decor/EditorialBackdrop';

const CATEGORIES = [
  'Tất Cả',
  'Tiramisu & Cacao',
  'Bánh Kem Tạo Hình',
  'Mousse & Trái Cây',
  'Bánh Hộp Mini',
] as const;

function EditorialCakeCard({
  cake,
  indexNumber,
  layoutVariant,
}: {
  cake: CakeProduct;
  indexNumber: number;
  layoutVariant: 'hero' | 'tall' | 'wide' | 'standard';
}) {
  const { openCakeDetail, addToCart, setCursorLabel } = useAtelier();
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 6, ry: px * 6 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    setCursorLabel(null);
  };

  const aspectClass =
    layoutVariant === 'hero'
      ? 'aspect-[4/4.2] sm:aspect-[16/13]'
      : layoutVariant === 'wide'
      ? 'aspect-[4/4] sm:aspect-[16/12]'
      : layoutVariant === 'tall'
      ? 'aspect-[3/3.8]'
      : 'aspect-[4/4.5]';

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setCursorLabel('XEM BÁNH')}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="group relative flex flex-col border border-[#C8A464]/18 bg-gradient-to-b from-white/[0.045] to-white/[0.015] p-3 shadow-[0_26px_70px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors duration-500 hover:border-[#C8A464]/55 will-change-transform sm:p-4"
    >
      {/* Viền góc vàng đồng tinh xảo */}
      <span className="pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 border-t border-l border-[#C8A464]/70 opacity-60 transition-opacity group-hover:opacity-100" />
      <span className="pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5 border-r border-b border-[#C8A464]/70 opacity-60 transition-opacity group-hover:opacity-100" />

      {/* Khung Ảnh Bánh Thật Rực Rỡ Trên Nền Tối */}
      <div
        onClick={() => openCakeDetail(cake)}
        data-scroll-image
        className={`relative w-full overflow-hidden bg-[#090608] cursor-pointer ${aspectClass}`}
      >
        <img
          src={cake.image}
          alt={`${cake.name} — ${cake.subtitle}`}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          loading="lazy"
        />

        <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
          <span className="border border-white/15 bg-[#060811]/78 px-3 py-1 text-[9px] font-medium tracking-[0.16em] text-[#F7F3EC] uppercase backdrop-blur-md">
            {cake.category}
          </span>
          {cake.badge ? (
            <span className="border border-[#E6CFA3]/55 bg-[#060811]/78 px-2.5 py-1 text-[9px] tracking-[0.14em] text-[#E6CFA3] uppercase backdrop-blur-md">
              {cake.badge}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 bg-[#060811]/75 px-2.5 py-1 text-[10px] font-medium text-[#E6CFA3] backdrop-blur-md">
              <Star className="h-3 w-3 fill-[#C8A464] text-[#C8A464]" />
              {cake.rating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080507]/90 via-[#080507]/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="absolute inset-x-0 bottom-0 hidden translate-y-4 flex-col justify-end p-5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 lg:flex sm:p-6">
          <p className="line-clamp-2 text-xs leading-relaxed text-[#F7F3EC]/90">
            {cake.description}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openCakeDetail(cake);
              }}
              className="inline-flex items-center gap-2 bg-[#E6CFA3] px-4 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#0B080A] uppercase transition-colors hover:bg-[#FFF6E5] cursor-pointer"
            >
              Xem Chi Tiết
              <ArrowUpRight className="h-3.5 w-3.5" />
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
              className="inline-flex h-8 w-8 items-center justify-center border border-[#E6CFA3]/50 bg-[#060811]/70 text-[#E6CFA3] backdrop-blur-md transition-colors hover:border-[#9E1B32] hover:bg-[#9E1B32] hover:text-white cursor-pointer"
              aria-label={`Thêm nhanh ${cake.name}`}
              title="Thêm nhanh vào giỏ"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Thông Tin Chân Thẻ */}
      <div className="mt-4 flex items-start justify-between gap-4 border-b border-white/10 px-1 pb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[9px] font-mono tracking-[0.2em] text-[#C8A464]/80 uppercase">
            <span>N° {String(indexNumber).padStart(2, '0')}</span>
            <span className="h-[1px] w-4 bg-[#C8A464]/40" />
            <span>{cake.reviewCount} lượt đặt</span>
          </div>
          <h3 className="mt-1.5 font-serif text-2xl font-normal text-[#F7F3EC] transition-colors group-hover:text-[#E6CFA3] sm:text-[26px]">
            <button
              type="button"
              onClick={() => openCakeDetail(cake)}
              className="text-left cursor-pointer"
            >
              {cake.name}
            </button>
          </h3>
          <p className="mt-0.5 text-xs text-white/60">{cake.subtitle}</p>
        </div>

        <div className="shrink-0 text-right">
          <span className="block text-[9px] tracking-[0.18em] text-white/45 uppercase">
            Giá từ
          </span>
          <span className="font-serif text-2xl font-medium text-[#E6CFA3]">
            {formatVND(cake.startingPrice)}
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-[10px] tracking-[0.12em] text-white/50 uppercase">
        <span className="truncate">{cake.tastingNotes.slice(0, 2).join(' · ')}</span>
        <button
          type="button"
          onClick={() => openCakeDetail(cake)}
          className="nav-link-line hidden shrink-0 font-semibold text-[#E6CFA3] cursor-pointer lg:inline"
        >
          Xem Chi Tiết
        </button>
      </div>

      {/* Thanh thao tác 1 chạm trên mobile/tablet */}
      <div className="mt-3 flex gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => openCakeDetail(cake)}
          className="flex flex-1 items-center justify-center gap-1.5 border border-white/18 bg-white/[0.04] py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#F7F3EC] uppercase active:scale-[0.98] cursor-pointer"
        >
          Xem Chi Tiết
          <ArrowUpRight className="h-3.5 w-3.5" />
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
          className="btn-sheen flex flex-1 items-center justify-center gap-1.5 bg-[#9E1B32] py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#F7F3EC] uppercase active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm Giỏ
        </button>
      </div>
    </article>
  );
}

export function SignatureCollection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const { refreshScrollTriggers } = useSmoothScroll();
  const { signatureCakes, promoBanner } = useOperations();
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('Tất Cả');

  const filtered = useMemo(() => {
    if (activeCategory === 'Tất Cả') return signatureCakes;
    return signatureCakes.filter((c) => c.category === activeCategory);
  }, [activeCategory, signatureCakes]);

  useScrollChoreography(sectionRef);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    refreshScrollTriggers();
    if (reducedMotion || !gridRef.current) return;
    const items = gridRef.current.querySelectorAll<HTMLElement>('[data-scroll-stagger-item]');
    if (items.length === 0) return;
    const tween = gsap.fromTo(
      items,
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      }
    );
    return () => {
      tween.kill();
    };
  }, [activeCategory, reducedMotion, refreshScrollTriggers]);

  return (
    <section
      id="collection"
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-gradient-to-b from-[#130B0F] via-[#0E090D] to-[#140B0F] py-14 text-[#F7F3EC] sm:py-24 md:py-32 lg:py-40"
    >
      <EditorialBackdrop
        variant="dark-cacao"
        watermark="SIGNATURE"
        sectionCode="02 · BÁNH KEM"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-5 border-b border-[#C8A464]/20 pb-7 sm:gap-8 sm:pb-10 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <div data-scroll-text className="flex items-center gap-3 sm:gap-4">
              <span data-scroll-rule className="h-[1px] w-7 shrink-0 bg-[#C8A464] sm:w-10" />
              <span className="text-[9px] font-semibold tracking-[0.2em] text-[#E6CFA3] uppercase sm:text-[10px] sm:tracking-[0.26em]">
                Bộ Sưu Tập Bánh Kem &amp; Mousse · Ảnh Thật
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-3.5 font-serif text-[clamp(1.85rem,7.2vw,4.5rem)] leading-[1] font-normal tracking-[-0.01em] uppercase sm:mt-5 sm:leading-[0.98]"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  BÁNH KEM{' '}
                  <span className="bg-gradient-to-r from-[#FFF9EE] via-[#F2DFBE] to-[#C8A464] bg-clip-text italic text-transparent">
                    NGHỆ THUẬT
                  </span>
                </span>
              </span>
            </h2>
          </div>

          <p
            data-scroll-text
            data-scroll-delay="0.1"
            className="max-w-md border-l border-[#C8A464]/30 pl-5 text-sm leading-relaxed text-white/70"
          >
            Tất cả mẫu bánh sinh nhật, tiramisu ruy băng đỏ, mousse trái cây tươi và bánh tạo hình thôi nôi đều được làm mới theo đơn mỗi ngày ngay tại bếp Tiệm Bánh CACAO.
          </p>
        </div>

        {/* Dải ưu đãi đồng bộ trực tiếp từ Admin (chỉ hiện khi Admin bật) */}
        {promoBanner.enabled && (
          <div
            data-scroll-text
            className="mt-6 flex flex-wrap items-center justify-between gap-2 border border-[#C8A464]/35 bg-gradient-to-r from-[#9E1B32]/25 via-[#C8A464]/10 to-transparent px-4 py-2.5 text-xs text-[#F7F3EC]"
          >
            <span className="text-[#F7F3EC]/90">{promoBanner.text}</span>
            {promoBanner.code && (
              <span className="shrink-0 border border-[#E6CFA3]/55 bg-[#060811]/70 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#E6CFA3]">
                MÃ: {promoBanner.code}
              </span>
            )}
          </div>
        )}

        {/* Bộ lọc trượt ngang 1 hàng mượt trên mobile */}
        <div
          data-scroll-text
          className="no-scrollbar -mx-4 mt-6 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-8 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:px-0"
        >
          {CATEGORIES.map((category) => {
            const active = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 px-4 py-2 text-[10px] font-medium tracking-[0.14em] uppercase transition-all duration-300 cursor-pointer sm:tracking-[0.16em] ${
                  active
                    ? 'border border-[#E6CFA3]/60 bg-[#9E1B32] text-[#FFF8EE] shadow-[0_10px_28px_rgba(158,27,50,0.45)]'
                    : 'border border-white/15 bg-white/[0.03] text-white/70 hover:border-[#C8A464] hover:text-[#E6CFA3]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Bố cục Editorial bất đối xứng */}
        <div ref={gridRef}>
          {activeCategory === 'Tất Cả' ? (
            <div className="mt-12 space-y-12 sm:mt-14 sm:space-y-16 lg:space-y-24">
              {/* Hàng 1 */}
              <div data-scroll-stagger-group className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                <div data-scroll-stagger-item className="lg:col-span-7">
                  <EditorialCakeCard cake={filtered[0]} indexNumber={1} layoutVariant="hero" />
                </div>
                <div data-scroll-stagger-item className="lg:col-span-4 lg:col-start-9 lg:mt-16">
                  <div data-scroll-parallax="fg" className="will-change-transform">
                    <EditorialCakeCard cake={filtered[1]} indexNumber={2} layoutVariant="tall" />
                  </div>
                </div>
              </div>

              {/* Hàng 2 */}
              <div data-scroll-stagger-group className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
                <div data-scroll-stagger-item className="lg:col-span-4">
                  <div data-scroll-parallax="slow" className="will-change-transform">
                    <EditorialCakeCard cake={filtered[2]} indexNumber={3} layoutVariant="tall" />
                  </div>
                </div>
                <div data-scroll-stagger-item className="lg:col-span-7 lg:col-start-6">
                  <EditorialCakeCard cake={filtered[4]} indexNumber={4} layoutVariant="wide" />
                </div>
              </div>

              {/* Hàng 3 */}
              <div data-scroll-stagger-group className="grid gap-8 md:grid-cols-3 lg:gap-10">
                <div data-scroll-stagger-item>
                  <EditorialCakeCard cake={filtered[3]} indexNumber={5} layoutVariant="standard" />
                </div>
                <div data-scroll-stagger-item className="md:mt-10">
                  <div data-scroll-parallax="fg" className="will-change-transform">
                    <EditorialCakeCard cake={filtered[6]} indexNumber={6} layoutVariant="standard" />
                  </div>
                </div>
                <div data-scroll-stagger-item>
                  <EditorialCakeCard cake={filtered[5]} indexNumber={7} layoutVariant="standard" />
                </div>
              </div>

              {/* Hàng 4 */}
              <div data-scroll-stagger-group className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                <div data-scroll-stagger-item className="lg:col-span-5 lg:col-start-2">
                  <EditorialCakeCard cake={filtered[7]} indexNumber={8} layoutVariant="standard" />
                </div>
                <div data-scroll-stagger-item className="lg:col-span-5 lg:col-start-8 lg:mt-12">
                  <div data-scroll-parallax="slow" className="will-change-transform">
                    <EditorialCakeCard cake={filtered[8]} indexNumber={9} layoutVariant="standard" />
                  </div>
                </div>
              </div>
              {/* Các mẫu bánh mới được nhân viên thêm từ Cổng Staff */}
              {filtered.length > 9 && (
                <div data-scroll-stagger-group className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {filtered.slice(9).map((cake, extraIdx) => (
                    <div key={cake.id} data-scroll-stagger-item>
                      <EditorialCakeCard
                        cake={cake}
                        indexNumber={10 + extraIdx}
                        layoutVariant="standard"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div data-scroll-stagger-group className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((cake, idx) => (
                <div key={cake.id} data-scroll-stagger-item>
                  <EditorialCakeCard cake={cake} indexNumber={idx + 1} layoutVariant="standard" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
