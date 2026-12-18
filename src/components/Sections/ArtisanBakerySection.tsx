import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flame, Eye, ShoppingBag, Star, Sparkles } from 'lucide-react';
import { ARTISAN_BAKERY_ITEMS, formatVND, type BakeryCategory } from '../../data/cakes';
import { useAtelier } from '../../context/AtelierContext';
import { useSmoothScroll } from '../../context/SmoothScrollContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

const BAKERY_TABS: ('Tất Cả' | BakeryCategory)[] = [
  'Tất Cả',
  'Bánh Mỳ Tươi',
  'Bánh Ngọt & Su Kem',
  'Bánh Mặn & Pizza',
];

export function ArtisanBakerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const { openCakeDetail, addToCart, setCursorLabel } = useAtelier();
  const { refreshScrollTriggers } = useSmoothScroll();
  const [activeTab, setActiveTab] = useState<'Tất Cả' | BakeryCategory>('Tất Cả');

  const items = useMemo(() => {
    if (activeTab === 'Tất Cả') return ARTISAN_BAKERY_ITEMS;
    return ARTISAN_BAKERY_ITEMS.filter((item) => item.category === activeTab);
  }, [activeTab]);

  useScrollChoreography(sectionRef);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    refreshScrollTriggers();
    if (reducedMotion || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll<HTMLElement>('[data-scroll-stagger-item]');
    if (cards.length === 0) return;
    const tween = gsap.fromTo(
      cards,
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.055,
        ease: 'power3.out',
        clearProps: 'transform',
      }
    );
    return () => {
      tween.kill();
    };
  }, [activeTab, reducedMotion, refreshScrollTriggers]);

  return (
    <section
      id="bakery"
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#F7F1E7] py-24 text-[#141214] md:py-32 lg:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#141214]/15 to-transparent" />

      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        {/* Header */}
        <div className="grid gap-8 border-b border-[#141214]/15 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#9E1B32]" />
              <span className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.26em] text-[#9E1B32] uppercase">
                <Flame className="h-3.5 w-3.5" />
                Hơn Cả Bánh Kem · Ra Lò Nóng Hổi Mỗi Sáng
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.4rem,4.8vw,4.3rem)] leading-[0.98] font-normal uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  TIỆM NƯỚNG <span className="italic text-[#8C162A]">MỖI NGÀY</span>
                </span>
              </span>
            </h2>
          </div>

          <div data-scroll-text data-scroll-delay="0.1" className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-[#58514D]">
              Bên cạnh bánh kem nghệ thuật, <strong className="font-semibold text-[#141214]">Tiệm Bánh CACAO</strong> còn phục vụ đa dạng bánh mỳ ngũ cốc hạt, bánh mỳ dừa lá dứa, hoa cúc bơ Pháp, su kem tươi, ốc quế nhân kem, bánh mỳ xúc xích phô mai và pizza handmade không chất bảo quản.
            </p>
          </div>
        </div>

        {/* Bộ lọc dòng bánh nướng */}
        <div data-scroll-text className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2.5">
            {BAKERY_TABS.map((tab) => {
              const active = tab === activeTab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-[10px] font-medium tracking-[0.16em] uppercase transition-all duration-300 cursor-pointer ${
                    active
                      ? 'bg-[#9E1B32] text-[#F7F3EC]'
                      : 'border border-[#141214]/18 bg-white/60 text-[#58514D] hover:border-[#9E1B32] hover:text-[#141214]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-2 text-[11px] text-[#58514D]">
            <Sparkles className="h-3.5 w-3.5 text-[#9E1B32]" />
            Đang hiển thị {items.length} dòng bánh tươi thủ công
          </span>
        </div>

        {/* Lưới trưng bày tinh tế có điểm nhấn editorial */}
        <div ref={gridRef} data-scroll-stagger-group className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item, idx) => (
            <article
              key={item.id}
              data-scroll-stagger-item
              onMouseEnter={() => setCursorLabel('XEM MÓN')}
              onMouseLeave={() => setCursorLabel(null)}
              className={`group flex flex-col border border-[#141214]/10 bg-[#FCF9F3] transition-all duration-400 hover:-translate-y-1 hover:border-[#9E1B32]/35 hover:shadow-[0_22px_50px_rgba(20,18,20,0.09)] ${
                idx === 0 && activeTab === 'Tất Cả' ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div
                onClick={() => openCakeDetail(item)}
                data-scroll-image
                className={`relative overflow-hidden bg-[#E5DDD0] cursor-pointer ${
                  idx === 0 && activeTab === 'Tất Cả'
                    ? 'aspect-[4/3] sm:aspect-[16/10]'
                    : 'aspect-[4/4.2]'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  loading="lazy"
                />

                <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
                  <span className="bg-[#060811]/72 px-2.5 py-1 text-[9px] font-medium tracking-[0.16em] text-[#F7F3EC] uppercase backdrop-blur-md">
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-[#FCF9F3]/92 px-2 py-0.5 text-[10px] font-semibold text-[#141214] backdrop-blur-md">
                    <Star className="h-3 w-3 fill-[#C8A464] text-[#C8A464]" />
                    {item.rating.toFixed(1)}
                  </span>
                </div>

                {item.badge && (
                  <div className="absolute bottom-3 left-3">
                    <span className="border border-[#E6CFA3]/60 bg-[#060811]/75 px-2.5 py-1 text-[9px] tracking-[0.14em] text-[#E6CFA3] uppercase backdrop-blur-md">
                      {item.badge}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl leading-snug font-semibold text-[#141214] transition-colors group-hover:text-[#9E1B32] sm:text-2xl">
                      <button
                        type="button"
                        onClick={() => openCakeDetail(item)}
                        className="text-left cursor-pointer"
                      >
                        {item.name}
                      </button>
                    </h3>
                    <span className="shrink-0 font-serif text-xl font-semibold text-[#8C162A]">
                      {formatVND(item.startingPrice)}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-[#58514D]">
                    {item.subtitle}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.tastingNotes.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="border border-[#141214]/10 bg-[#F4EDE1] px-2 py-0.5 text-[10px] text-[#58514D]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex gap-2 border-t border-[#141214]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => openCakeDetail(item)}
                    className="flex flex-1 items-center justify-center gap-1.5 border border-[#141214]/18 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#141214] uppercase transition-colors hover:border-[#141214] hover:bg-[#141214] hover:text-[#F7F3EC] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Chi Tiết
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        productId: item.id,
                        name: item.name,
                        subtitle: item.subtitle,
                        image: item.image,
                        sizeLabel: `${item.servings[0].label} · ${item.servings[0].guests}`,
                        price: item.startingPrice,
                      })
                    }
                    className="flex flex-1 items-center justify-center gap-1.5 bg-[#9E1B32] py-2 text-[10px] font-semibold tracking-[0.14em] text-[#F7F3EC] uppercase transition-colors hover:bg-[#b5223c] cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Thêm Giỏ
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
