import { useEffect, useState } from 'react';
import { ShoppingBag, User, Menu, X, ArrowUpRight, Sparkles, Phone } from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { SHOP_INFO } from '../data/cakes';

const NAV_LINKS = [
  { label: 'Trang Chủ', href: '#home' },
  { label: 'Bánh Kem', href: '#collection' },
  { label: 'Bánh Nướng', href: '#bakery' },
  { label: 'Thiết Kế 3D', href: '#custom-cake' },
  { label: 'Câu Chuyện', href: '#our-story' },
  { label: 'Liên Hệ', href: '#contact' },
];

export function Navbar() {
  const { cartCount, setCartOpen, setAccountOpen, openCustomizer } = useAtelier();
  const { scrollTo, subscribeScroll, setMenuScrollLocked } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('#home');

  useEffect(() => {
    return subscribeScroll((y) => {
      setScrolled(y > 48);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)));
    });
  }, [subscribeScroll]);

  useEffect(() => {
    const ids = ['home', 'collection', 'bakery', 'custom-cake', 'our-story', 'contact'];
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveHref(`#${id}`);
            }
          });
        },
        { rootMargin: '-40% 0px -45% 0px' }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    setMenuScrollLocked(menuOpen);
    return () => {
      setMenuScrollLocked(false);
    };
  }, [menuOpen, setMenuScrollLocked]);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    setMenuScrollLocked(false);
    scrollTo(href, { duration: 1.25 });
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'border-b border-white/10 bg-[#060811]/86 py-3.5 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
            : 'border-b border-transparent bg-transparent py-5 md:py-6'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6 md:px-10 lg:px-14">
          {/* Trái: Logo Tiệm Bánh CACAO */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#home');
            }}
            className="group flex min-w-0 items-center gap-2.5 focus:outline-none sm:gap-3"
            aria-label="Trang chủ Tiệm Bánh CACAO"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C8A464]/55 bg-[#060811]/45 transition-colors duration-300 group-hover:border-[#C8A464] sm:h-9 sm:w-9">
              <span className="font-display text-[11px] font-medium tracking-[0.12em] text-[#E6CFA3] sm:text-xs">
                {SHOP_INFO.shortMark}
              </span>
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-display text-xs font-medium tracking-[0.12em] text-[#F7F3EC] uppercase sm:text-[15px] sm:tracking-[0.16em]">
                {SHOP_INFO.name}
              </span>
              <span className="truncate text-[8px] tracking-[0.18em] text-[#C8A464]/85 uppercase sm:text-[9px] sm:tracking-[0.22em]">
                Bánh Tươi · Thủ Công
              </span>
            </div>
          </a>

          {/* Giữa: Liên kết điều hướng */}
          <nav
            className="hidden items-center gap-7 xl:flex"
            aria-label="Điều hướng chính"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-active={activeHref === link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className={`nav-link-line text-[11px] font-medium tracking-[0.16em] uppercase transition-colors duration-300 ${
                  activeHref === link.href
                    ? 'text-[#E6CFA3]'
                    : 'text-[#F7F3EC]/80 hover:text-[#F7F3EC]'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Phải: Tài khoản, Giỏ hàng, Menu */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#F7F3EC]/85 transition-all duration-300 hover:bg-white/8 hover:text-[#E6CFA3] cursor-pointer sm:h-10 sm:w-10"
              aria-label="Tài khoản thành viên"
              title="Tài khoản CACAO"
            >
              <User className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#F7F3EC]/85 transition-all duration-300 hover:bg-white/8 hover:text-[#E6CFA3] cursor-pointer sm:h-10 sm:w-10"
              aria-label={`Giỏ hàng có ${cartCount} sản phẩm`}
              title="Giỏ hàng"
            >
              <ShoppingBag className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9E1B32] px-1 text-[9px] font-semibold text-[#F7F3EC] ring-2 ring-[#060811] sm:top-1.5 sm:right-1">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="ml-0.5 flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-3 text-[#F7F3EC] transition-all duration-300 hover:border-[#C8A464]/60 hover:bg-white/[0.08] cursor-pointer sm:ml-1 sm:h-10 sm:px-3.5"
              aria-label="Mở thực đơn điều hướng"
              aria-expanded={menuOpen}
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden text-[10px] tracking-[0.2em] uppercase sm:inline">
                Menu
              </span>
            </button>
          </div>
        </div>

        {/* Đường chỉ vàng tiến trình cuộn toàn trang */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px] bg-white/[0.04]"
        >
          <div
            className="h-full origin-left bg-gradient-to-r from-[#9E1B32] via-[#C8A464] to-[#F2DFBE] transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </header>

      {/* Menu Toàn Màn Hình Có Hiệu Ứng */}
      <div
        className={`fixed inset-0 z-[70] transition-all duration-500 ${
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!menuOpen}
      >
        <div
          className="absolute inset-0 bg-[#05070E]/96 backdrop-blur-2xl"
          onClick={() => setMenuOpen(false)}
        />

        <div
          data-lenis-prevent
          className={`relative mx-auto flex h-full max-w-[1440px] flex-col justify-between overflow-y-auto px-6 py-7 transition-transform duration-500 md:px-12 lg:px-16 ${
            menuOpen ? 'translate-y-0' : '-translate-y-6'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-6">
            <div className="flex items-center gap-3">
              <span className="font-display text-base tracking-[0.2em] text-[#E6CFA3] uppercase">
                {SHOP_INFO.name}
              </span>
              <span className="hidden text-[10px] tracking-[0.22em] text-white/45 uppercase sm:inline">
                — {SHOP_INFO.tagline}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-[#F7F3EC] transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
              aria-label="Đóng menu"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid gap-10 py-8 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-col gap-2.5 lg:col-span-7">
              <p className="mb-2 text-[10px] tracking-[0.28em] text-[#C8A464] uppercase">
                Khám Phá Tiệm Bánh
              </p>
              {NAV_LINKS.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  style={{ transitionDelay: menuOpen ? `${idx * 50}ms` : '0ms' }}
                  className={`group flex items-baseline gap-5 py-1.5 transition-all duration-500 ${
                    menuOpen ? 'translate-x-0 opacity-100' : '-translate-x-5 opacity-0'
                  }`}
                >
                  <span className="font-mono text-xs text-[#C8A464]/65">0{idx + 1}</span>
                  <span className="font-serif text-3xl font-normal tracking-wide text-[#F7F3EC] transition-all duration-300 group-hover:translate-x-2 group-hover:text-[#E6CFA3] sm:text-5xl">
                    {link.label}
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-[#C8A464] opacity-0 transition-all duration-300 group-hover:opacity-100" />
                </a>
              ))}
            </div>

            <div className="flex flex-col gap-6 border-t border-white/10 pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
              <div className="rounded-sm border border-white/10 bg-white/[0.03] p-6">
                <div className="flex items-center gap-2 text-[10px] tracking-[0.24em] text-[#C8A464] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  Đặt Bánh Theo Yêu Cầu
                </div>
                <h3 className="mt-3 font-serif text-2xl font-normal text-[#F7F3EC]">
                  Tự Tay Thiết Kế Chiếc Bánh 3D Riêng
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/65">
                  Chọn số tầng, cốt bánh, vị kem, trái cây tươi và lời chúc trực tiếp trên mô hình 3D sống động.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openCustomizer();
                  }}
                  className="btn-sheen mt-5 inline-flex items-center gap-2.5 bg-[#9E1B32] px-6 py-3 text-[11px] font-medium tracking-[0.18em] text-[#F7F3EC] uppercase transition-colors hover:bg-[#b5223c] cursor-pointer"
                >
                  Mở Studio Thiết Kế 3D
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 text-xs text-white/65 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] tracking-[0.22em] text-[#C8A464] uppercase">
                    Hotline Đặt Bánh Nhanh
                  </p>
                  <a
                    href={SHOP_INFO.hotlineHref}
                    className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-[#F7F3EC] hover:text-[#E6CFA3]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#C8A464]" />
                    {SHOP_INFO.hotline}
                  </a>
                </div>
                <div>
                  <p className="text-[10px] tracking-[0.22em] text-[#C8A464] uppercase">
                    Giờ Phục Vụ
                  </p>
                  <p className="mt-2 leading-relaxed">{SHOP_INFO.hours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-[11px] tracking-[0.14em] text-white/45 uppercase">
            <span>Bánh Nướng Mới Mỗi Sáng · Không Chất Bảo Quản</span>
            <span>Giao Bánh Lạnh Tận Tay</span>
          </div>
        </div>
      </div>
    </>
  );
}
