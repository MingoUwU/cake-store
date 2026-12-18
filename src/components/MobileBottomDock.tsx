import { useEffect, useState } from 'react';
import { CakeSlice, Croissant, Sparkles, ShoppingBag, Phone } from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { SHOP_INFO } from '../data/cakes';

export function MobileBottomDock() {
  const {
    cartCount,
    setCartOpen,
    openCustomizer,
    isCartOpen,
    selectedCake,
    isCustomizerOpen,
    isAccountOpen,
    activePolicy,
  } = useAtelier();
  const { scrollTo, subscribeScroll } = useSmoothScroll();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    return subscribeScroll((y) => {
      setVisible(y > 220);
    });
  }, [subscribeScroll]);

  const modalOpen =
    isCartOpen ||
    Boolean(selectedCake) ||
    isCustomizerOpen ||
    isAccountOpen ||
    Boolean(activePolicy);

  const show = visible && !modalOpen;

  return (
    <nav
      aria-label="Thanh truy cập nhanh trên điện thoại"
      className={`fixed right-3 bottom-3 left-3 z-[60] transition-all duration-500 lg:hidden ${
        show
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-24 opacity-0'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center rounded-2xl border border-[#C8A464]/35 bg-[#080B15]/92 px-1.5 py-2 text-[#F7F3EC] shadow-[0_18px_48px_rgba(0,0,0,0.72)] backdrop-blur-xl">
        <button
          type="button"
          onClick={() => scrollTo('#collection', { duration: 1.1 })}
          className="flex flex-col items-center justify-center gap-1 py-1 text-white/75 transition-colors active:scale-95 hover:text-[#E6CFA3] cursor-pointer"
        >
          <CakeSlice className="h-4 w-4" strokeWidth={1.6} />
          <span className="text-[9px] font-medium tracking-[0.06em]">Bánh Kem</span>
        </button>

        <button
          type="button"
          onClick={() => scrollTo('#bakery', { duration: 1.1 })}
          className="flex flex-col items-center justify-center gap-1 py-1 text-white/75 transition-colors active:scale-95 hover:text-[#E6CFA3] cursor-pointer"
        >
          <Croissant className="h-4 w-4" strokeWidth={1.6} />
          <span className="text-[9px] font-medium tracking-[0.06em]">Bánh Nướng</span>
        </button>

        {/* Nút tâm nổi bật: Thiết Kế Bánh 3D */}
        <button
          type="button"
          onClick={() => openCustomizer()}
          className="-mt-6 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95"
          aria-label="Mở Studio Thiết Kế Bánh 3D"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E6CFA3]/65 bg-gradient-to-br from-[#A61C34] to-[#740F21] text-[#FFF8EE] shadow-[0_10px_28px_rgba(158,27,50,0.65)]">
            <Sparkles className="h-5 w-5" strokeWidth={1.7} />
          </span>
          <span className="text-[9px] font-semibold tracking-[0.06em] text-[#E6CFA3]">
            3D Studio
          </span>
        </button>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 py-1 text-white/75 transition-colors active:scale-95 hover:text-[#E6CFA3] cursor-pointer"
          aria-label={`Mở giỏ hàng (${cartCount})`}
        >
          <span className="relative">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9E1B32] px-1 text-[9px] font-bold text-white ring-2 ring-[#080B15]">
                {cartCount}
              </span>
            )}
          </span>
          <span className="text-[9px] font-medium tracking-[0.06em]">Giỏ Hàng</span>
        </button>

        <a
          href={SHOP_INFO.hotlineHref}
          className="flex flex-col items-center justify-center gap-1 py-1 text-[#E6CFA3] transition-colors active:scale-95"
          aria-label={`Gọi hotline ${SHOP_INFO.hotline}`}
        >
          <Phone className="h-4 w-4" strokeWidth={1.6} />
          <span className="text-[9px] font-medium tracking-[0.06em]">Gọi Tiệm</span>
        </a>
      </div>
    </nav>
  );
}
