import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flame, Eye, ShoppingBag, Star, Clock, Sparkles, ArrowUpRight } from 'lucide-react';
import { formatVND, type BakeryCategory } from '../../data/cakes';
import { useOperations } from '../../context/OperationsContext';
import { useAtelier } from '../../context/AtelierContext';
import { useSmoothScroll } from '../../context/SmoothScrollContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { EditorialBackdrop } from '../Decor/EditorialBackdrop';

const BAKERY_TABS: ('Tất Cả' | BakeryCategory)[] = [
  'Tất Cả',
  'Bánh Mỳ Tươi',
  'Bánh Ngọt & Su Kem',
  'Bánh Mặn & Pizza',
];

const OVEN_SCHEDULE = [
  { time: '07:30 SÁNG', label: 'Mẻ Bánh Mỳ Nóng', items: 'Ngũ Cốc Hạt · Hoa Cúc · Dừa Lá Dứa' },
  { time: '14:00 CHIỀU', label: 'Bánh Ngọt Trà Chiều', items: 'Su Kem Tươi · Ốc Quế Nhân Kem · Papabuns' },
  { time: '17:00 TỐI', label: 'Bánh Mặn & Pizza', items: 'Pizza Handmade Bò Ngô · Xúc Xích Phô Mai' },
];

const MARQUEE_WORDS = [
  'BÁNH MỲ NGŨ CỐC HẠT',
  'DỪA LÁ DỨA PHÔ MAI',
  'HOA CÚC HẠNH NHÂN',
  'SU KEM TƯƠI MÁT LẠNH',
  'PIZZA HANDMADE TƯƠI',
  'Ốc QUẾ NHÂN KEM CORNET',
  'PAPABUNS BƠ CÀ PHÊ',
  'NƯỚNG MỚI MỖI SÁNG',
];

export function ArtisanBakerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const { openCakeDetail, addToCart, setCursorLabel } = useAtelier();
  const { bakeryItems } = useOperations();
  const { refreshScrollTriggers } = useSmoothScroll();
  const [activeTab, setActiveTab] = useState<'Tất Cả' | BakeryCategory>('Tất Cả');

  const items = useMemo(() => {
    if (activeTab === 'Tất Cả') return bakeryItems;
    return bakeryItems.filter((item) => item.category === activeTab);
  }, [activeTab, bakeryItems]);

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
      className="relative overflow-hidden bg-gradient-to-b from-[#E7D8C3] via-[#DFCEB5] to-[#D8C4A9] text-[#1A1310]"
    >
      <EditorialBackdrop
        variant="warm-bakery"
        watermark="BOULANGERIE"
        sectionCode="03 · TIỆM NƯỚNG"
      />

      {/* Dải Chữ Marquee Editorial Phân Cách Giữa Bánh Kem & Tiệm Nướng */}
      <div className="relative z-10 overflow-hidden border-y border-[#C8A464]/30 bg-[#120B0E] py-3.5 text-[#E6CFA3]">
        <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-10 font-serif text-sm tracking-[0.22em] uppercase"
            >
              <span>{word}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-[#9E1B32]" />
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-24 md:px-10 md:py-32 lg:px-14 lg:py-36">
        {/* Header Editorial */}
        <div className="grid gap-5 border-b border-[#141214]/15 pb-7 sm:gap-8 sm:pb-10 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-7">
            <div data-scroll-text className="flex items-center gap-3 sm:gap-4">
              <span data-scroll-rule className="h-[1px] w-7 shrink-0 bg-[#9E1B32] sm:w-10" />
              <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.2em] text-[#9E1B32] uppercase sm:gap-2 sm:text-[10px] sm:tracking-[0.26em]">
                <Flame className="h-3.5 w-3.5 shrink-0" />
                Hơn Cả Bánh Kem · Ra Lò Nóng Mỗi Sáng
              </span>
            </div>
            <h2
              data-scroll-headline
              className="mt-3.5 font-serif text-[clamp(1.85rem,7.2vw,4.5rem)] leading-[0.98] font-normal uppercase sm:mt-5 sm:leading-[0.96]"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  TIỆM NƯỚNG <span className="italic text-[#8C162A]">MỖI NGÀY</span>
                </span>
              </span>
            </h2>
          </div>

          <div data-scroll-text data-scroll-delay="0.1" className="min-w-0 lg:col-span-5">
            <p className="text-xs leading-relaxed text-[#58514D] sm:text-sm">
              Bên cạnh bánh kem nghệ thuật, <strong className="font-semibold text-[#141214]">Tiệm Bánh CACAO</strong> còn đỏ lửa mỗi sáng với bánh mỳ ngũ cốc hạt, dừa lá dứa, hoa cúc bơ Pháp, su kem mát lạnh, ốc quế nhân kem, bánh mỳ xúc xích và pizza handmade tươi — 100% không chất bảo quản.
            </p>
          </div>
        </div>

        {/* Lịch Ra Lò Nóng Hổi 3 Khung Giờ — Thanh Neo Đen Cacao Viền Vàng Sang Trọng */}
        <div
          data-scroll-stagger-group
          className="mt-8 grid gap-3 border border-[#C8A464]/35 bg-[#150E10] p-4 text-[#F7F3EC] shadow-[0_20px_55px_rgba(24,14,10,0.22)] sm:grid-cols-3 sm:p-5"
        >
          {OVEN_SCHEDULE.map((slot, idx) => (
            <div
              key={slot.time}
              data-scroll-stagger-item
              className={`flex items-start gap-3.5 ${
                idx > 0 ? 'border-t border-white/10 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5' : ''
              }`}
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C8A464]/40 bg-[#9E1B32]/25 text-[#E6CFA3]">
                <Clock className="h-3.5 w-3.5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E6CFA3]">
                    {slot.time}
                  </span>
                  <span className="text-[11px] font-semibold text-[#F7F3EC]">{slot.label}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-white/65">{slot.items}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bộ lọc danh mục trượt ngang 1 dòng trên mobile */}
        <div data-scroll-text className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:px-0">
            {BAKERY_TABS.map((tab) => {
              const active = tab === activeTab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`shrink-0 px-4 py-2 text-[10px] font-medium tracking-[0.14em] uppercase transition-all duration-300 cursor-pointer sm:tracking-[0.16em] ${
                    active
                      ? 'bg-[#141214] text-[#F7F3EC] shadow-[0_8px_20px_rgba(20,18,20,0.18)]'
                      : 'border border-[#141214]/18 bg-white/70 text-[#58514D] hover:border-[#9E1B32] hover:text-[#141214]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-2 text-[11px] text-[#58514D]">
            <Sparkles className="h-3.5 w-3.5 text-[#9E1B32]" />
            {items.length} món bánh tươi thủ công
          </span>
        </div>

        {/* Bố cục Tạp Chí Đa Nhịp: Mobile lưới 2 cột sắc nét, 2 món highlight trải rộng 2 cột */}
        <div
          ref={gridRef}
          data-scroll-stagger-group
          className="mt-9 grid grid-cols-2 gap-3.5 sm:mt-12 sm:gap-7 lg:grid-cols-3 xl:grid-cols-4"
        >
          {items.map((item, idx) => {
            const isEditorialFeature =
              activeTab === 'Tất Cả' && (idx === 0 || item.id === 'pizza-handmade-tuoi');

            return (
              <article
                key={item.id}
                data-scroll-stagger-item
                onMouseEnter={() => setCursorLabel('XEM MÓN')}
                onMouseLeave={() => setCursorLabel(null)}
                className={`group relative flex flex-col overflow-hidden border border-[#3C2418]/18 bg-[#FAF5EC]/95 shadow-[0_18px_45px_rgba(44,26,14,0.1)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#8C162A]/50 hover:shadow-[0_28px_65px_rgba(44,26,14,0.18)] ${
                  isEditorialFeature ? 'col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div
                  onClick={() => openCakeDetail(item)}
                  data-scroll-image
                  className={`relative overflow-hidden bg-[#E5DDD0] cursor-pointer ${
                    isEditorialFeature ? 'aspect-[16/10]' : 'aspect-[4/4.2]'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                    loading="lazy"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141214]/65 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-1.5 sm:top-3.5 sm:right-3.5 sm:left-3.5">
                    <span className="truncate bg-[#060811]/78 px-2 py-0.5 text-[8px] font-medium tracking-[0.12em] text-[#F7F3EC] uppercase backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[9px] sm:tracking-[0.16em]">
                      {item.category}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 bg-[#FCF9F3]/95 px-1.5 py-0.5 text-[9px] font-semibold text-[#141214] shadow-sm backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[10px]">
                      <Star className="h-2.5 w-2.5 fill-[#C8A464] text-[#C8A464] sm:h-3 sm:w-3" />
                      {item.rating.toFixed(1)}
                    </span>
                  </div>

                  {/* Nhãn nổi bật + nút xem nhanh trên ảnh khi rê chuột */}
                  <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-end justify-between gap-2 sm:right-3.5 sm:bottom-3.5 sm:left-3.5">
                    {item.badge ? (
                      <span className="border border-[#E6CFA3]/65 bg-[#060811]/80 px-2 py-0.5 text-[8px] tracking-[0.1em] text-[#E6CFA3] uppercase backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[9px] sm:tracking-[0.14em]">
                        {item.badge}
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] text-white/80 opacity-0 transition-opacity group-hover:opacity-100">
                        N° {String(idx + 1).padStart(2, '0')}
                      </span>
                    )}

                    <span className="hidden h-8 w-8 translate-y-2 items-center justify-center rounded-full bg-[#FCF9F3] text-[#141214] opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
                  <div>
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-start sm:gap-3">
                      <h3 className="font-serif text-base leading-snug font-semibold text-[#141214] transition-colors group-hover:text-[#9E1B32] sm:text-2xl">
                        <button
                          type="button"
                          onClick={() => openCakeDetail(item)}
                          className="text-left cursor-pointer"
                        >
                          {item.name}
                        </button>
                      </h3>
                      <span className="shrink-0 font-serif text-base font-semibold text-[#8C162A] sm:text-xl">
                        {formatVND(item.startingPrice)}
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#58514D] sm:mt-1.5 sm:line-clamp-none sm:text-xs">
                      {item.subtitle}
                    </p>

                    <div className="mt-2.5 hidden flex-wrap gap-1.5 sm:mt-3.5 sm:flex">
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

                  <div className="mt-3 flex gap-1.5 border-t border-[#141214]/10 pt-3 sm:mt-5 sm:gap-2 sm:pt-4">
                    <button
                      type="button"
                      onClick={() => openCakeDetail(item)}
                      className="flex flex-1 items-center justify-center gap-1 border border-[#141214]/18 py-2 text-[9px] font-semibold tracking-[0.1em] text-[#141214] uppercase transition-colors hover:border-[#141214] hover:bg-[#141214] hover:text-[#F7F3EC] cursor-pointer sm:gap-1.5 sm:py-2.5 sm:text-[10px] sm:tracking-[0.14em]"
                    >
                      <Eye className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      <span>Chi Tiết</span>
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
                      className="btn-sheen flex flex-1 items-center justify-center gap-1 bg-[#9E1B32] py-2 text-[9px] font-semibold tracking-[0.1em] text-[#F7F3EC] uppercase transition-colors hover:bg-[#b5223c] cursor-pointer sm:gap-1.5 sm:py-2.5 sm:text-[10px] sm:tracking-[0.14em]"
                    >
                      <ShoppingBag className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      <span className="sm:hidden">Thêm</span>
                      <span className="hidden sm:inline">Thêm Giỏ</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
