import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Plus } from 'lucide-react';
import { SIGNATURE_CAKES, formatVND, type CakeProduct } from '../../data/cakes';
import { useAtelier } from '../../context/AtelierContext';
import { useSmoothScroll } from '../../context/SmoothScrollContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

const CATEGORIES = [
  'Tất Cả',
  'Tiramisu & Cacao',
  'Bánh Kem Tạo Hình',
  'Mousse & Trái Cây',
  'Bánh Hộp Mini',
] as const;

function EditorialCakeCard({
  cake,
  layoutVariant,
}: {
  cake: CakeProduct;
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
    setTilt({ rx: -py * 6.5, ry: px * 6.5 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    setCursorLabel(null);
  };

  const aspectClass =
    layoutVariant === 'hero'
      ? 'aspect-[4/4.3] sm:aspect-[16/13]'
      : layoutVariant === 'wide'
      ? 'aspect-[4/4] sm:aspect-[16/12]'
      : layoutVariant === 'tall'
      ? 'aspect-[3/3.8]'
      : 'aspect-[4/4.6]';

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
      className="group relative flex flex-col will-change-transform"
    >
      <div
        onClick={() => openCakeDetail(cake)}
        data-scroll-image
        className={`relative w-full overflow-hidden bg-[#DDD3C4] shadow-[0_24px_60px_rgba(20,18,20,0.09)] cursor-pointer ${aspectClass}`}
      >
        <img
          src={cake.image}
          alt={`${cake.name} — ${cake.subtitle}`}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          loading="lazy"
        />

        <div className="absolute top-4 right-4 left-4 flex items-center justify-between gap-2">
          <span className="bg-[#060811]/74 px-3 py-1 text-[9px] font-medium tracking-[0.18em] text-[#F7F3EC] uppercase backdrop-blur-md">
            {cake.category}
          </span>
          {cake.badge && (
            <span className="border border-[#E6CFA3]/55 bg-[#060811]/68 px-2.5 py-1 text-[9px] tracking-[0.14em] text-[#E6CFA3] uppercase backdrop-blur-md">
              {cake.badge}
            </span>
          )}
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060811]/88 via-[#060811]/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="absolute inset-x-0 bottom-0 flex translate-y-4 flex-col justify-end p-5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 sm:p-6">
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
              className="inline-flex items-center gap-2 bg-[#F7F3EC] px-4 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#141214] uppercase transition-colors hover:bg-[#E6CFA3] cursor-pointer"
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
              className="inline-flex h-8 w-8 items-center justify-center border border-white/35 bg-[#060811]/60 text-white backdrop-blur-md transition-colors hover:border-[#E6CFA3] hover:bg-[#9E1B32] cursor-pointer"
              aria-label={`Thêm nhanh ${cake.name}`}
              title="Thêm nhanh vào giỏ"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4 border-b border-[#141214]/12 pb-4">
        <div>
          <h3 className="font-serif text-2xl font-medium text-[#141214] transition-colors group-hover:text-[#9E1B32] sm:text-[26px]">
            <button
              type="button"
              onClick={() => openCakeDetail(cake)}
              className="text-left cursor-pointer"
            >
              {cake.name}
            </button>
          </h3>
          <p className="mt-0.5 text-xs text-[#58514D]">{cake.subtitle}</p>
        </div>

        <div className="shrink-0 text-right">
          <span className="block text-[9px] tracking-[0.18em] text-[#58514D] uppercase">
            Giá từ
          </span>
          <span className="font-serif text-2xl font-semibold text-[#141214]">
            {formatVND(cake.startingPrice)}
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[10px] tracking-[0.12em] text-[#58514D] uppercase">
        <span>{cake.tastingNotes.slice(0, 2).join(' · ')}</span>
        <button
          type="button"
          onClick={() => openCakeDetail(cake)}
          className="nav-link-line font-semibold text-[#141214] cursor-pointer"
        >
          Xem Chi Tiết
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
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('Tất Cả');

  const filtered = useMemo(() => {
    if (activeCategory === 'Tất Cả') return SIGNATURE_CAKES;
    return SIGNATURE_CAKES.filter((c) => c.category === activeCategory);
  }, [activeCategory]);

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
      className="relative bg-[#EFE8DD] py-24 text-[#141214] md:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-8 border-b border-[#141214]/15 pb-10 lg:flex-row lg:items-end">
          <div>
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#9E1B32]" />
              <span className="text-[10px] font-semibold tracking-[0.26em] text-[#9E1B32] uppercase">
                Bộ Sưu Tập Bánh Kem & Mousse · Ảnh Thật Tại Tiệm
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.4rem,4.8vw,4.3rem)] leading-[1] font-normal tracking-[-0.01em] uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  BÁNH KEM <span className="italic text-[#8C162A]">NGHỆ THUẬT</span>
                </span>
              </span>
            </h2>
          </div>

          <p data-scroll-text data-scroll-delay="0.1" className="max-w-md text-sm leading-relaxed text-[#58514D]">
            Tất cả mẫu bánh sinh nhật, tiramisu, mousse trái cây tươi và bánh tạo hình thôi nôi đều được làm mới theo đơn mỗi ngày ngay tại bếp Tiệm Bánh CACAO.
          </p>
        </div>

        <div data-scroll-text className="mt-8 flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((category) => {
            const active = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 text-[10px] font-medium tracking-[0.16em] uppercase transition-all duration-300 cursor-pointer ${
                  active
                    ? 'bg-[#141214] text-[#F7F3EC]'
                    : 'border border-[#141214]/18 bg-transparent text-[#58514D] hover:border-[#141214] hover:text-[#141214]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Bố cục Editorial bất đối xứng cho chế độ Tất Cả */}
        <div ref={gridRef}>
        {activeCategory === 'Tất Cả' ? (
          <div className="mt-14 space-y-16 lg:space-y-24">
            {/* Hàng 1: 7 cột Nổi bật (Tiramisu Ruy Băng Đỏ) + 4 cột lệch tầng (Hoa Hồng Pastel) */}
            <div data-scroll-stagger-group className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div data-scroll-stagger-item className="lg:col-span-7">
                <EditorialCakeCard cake={filtered[0]} layoutVariant="hero" />
              </div>
              <div data-scroll-stagger-item className="lg:col-span-4 lg:col-start-9 lg:mt-16">
                <div data-scroll-parallax="fg" className="will-change-transform">
                  <EditorialCakeCard cake={filtered[1]} layoutVariant="tall" />
                </div>
              </div>
            </div>

            {/* Hàng 2: 4 cột Matcha Trái Cây + 7 cột Thôi Nôi 2 Tầng */}
            <div data-scroll-stagger-group className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div data-scroll-stagger-item className="lg:col-span-4">
                <div data-scroll-parallax="slow" className="will-change-transform">
                  <EditorialCakeCard cake={filtered[2]} layoutVariant="tall" />
                </div>
              </div>
              <div data-scroll-stagger-item className="lg:col-span-7 lg:col-start-6">
                <EditorialCakeCard cake={filtered[4]} layoutVariant="wide" />
              </div>
            </div>

            {/* Hàng 3: 3 mẫu Mousse Xoài, Set Mini Box 6 Vị, Mousse Chanh Dây */}
            <div data-scroll-stagger-group className="grid gap-10 md:grid-cols-3">
              <div data-scroll-stagger-item>
                <EditorialCakeCard cake={filtered[3]} layoutVariant="standard" />
              </div>
              <div data-scroll-stagger-item className="md:mt-10">
                <div data-scroll-parallax="fg" className="will-change-transform">
                  <EditorialCakeCard cake={filtered[6]} layoutVariant="standard" />
                </div>
              </div>
              <div data-scroll-stagger-item>
                <EditorialCakeCard cake={filtered[5]} layoutVariant="standard" />
              </div>
            </div>

            {/* Hàng 4: Cặp đôi Tiramisu Oreo & Mousse Cam Sấy */}
            <div data-scroll-stagger-group className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div data-scroll-stagger-item className="lg:col-span-5 lg:col-start-2">
                <EditorialCakeCard cake={filtered[7]} layoutVariant="standard" />
              </div>
              <div data-scroll-stagger-item className="lg:col-span-5 lg:col-start-8 lg:mt-12">
                <div data-scroll-parallax="slow" className="will-change-transform">
                  <EditorialCakeCard cake={filtered[8]} layoutVariant="standard" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div data-scroll-stagger-group className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cake) => (
              <div key={cake.id} data-scroll-stagger-item>
                <EditorialCakeCard cake={cake} layoutVariant="standard" />
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
