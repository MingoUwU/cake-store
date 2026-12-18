import { useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Check, Instagram, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { useSmoothScroll } from '../../context/SmoothScrollContext';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { SHOP_INFO } from '../../data/cakes';

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const { setActivePolicy, openCustomizer, showToast } = useAtelier();
  const { scrollTo: smoothScrollTo } = useSmoothScroll();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useScrollChoreography(footerRef);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
    showToast('Đăng ký thành công!', 'Bạn sẽ nhận thông báo thực đơn bánh mới mỗi tuần.');
  };

  const scrollTo = (selector: string) => {
    smoothScrollTo(selector, { duration: 1.25 });
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative overflow-hidden border-t border-[#C8A464]/20 bg-[#04050A] pt-16 pb-28 text-[#F7F3EC] sm:pt-20 lg:pb-10"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C8A464]/50 to-transparent" />

      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div data-scroll-stagger-group className="grid gap-12 pb-16 lg:grid-cols-12">
          {/* Cột Thương Hiệu */}
          <div data-scroll-stagger-item className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A464]/55 bg-white/[0.02]">
                <span className="font-display text-xs tracking-[0.14em] text-[#E6CFA3]">
                  {SHOP_INFO.shortMark}
                </span>
              </span>
              <div>
                <p className="font-display text-base tracking-[0.18em] uppercase">
                  {SHOP_INFO.name}
                </p>
                <p className="text-[9px] tracking-[0.22em] text-[#C8A464]/85 uppercase">
                  {SHOP_INFO.tagline}
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-sm text-xs leading-relaxed text-white/60">
              Chuyên bánh kem sinh nhật, bánh thôi nôi tạo hình, tiramisu, mousse trái cây tươi cùng các dòng bánh mỳ ngũ cốc, su kem, pizza handmade nướng mới mỗi ngày — không chất bảo quản.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {[
                { name: 'Facebook', handle: 'Tiệm Bánh Cacao' },
                { name: 'Instagram', handle: '@tiembanhcacao' },
                { name: 'Zalo', handle: SHOP_INFO.hotline },
              ].map((social) => (
                <button
                  key={social.name}
                  type="button"
                  onClick={() => showToast(social.name, `Kết nối với ${social.handle}`)}
                  className="inline-flex items-center gap-1.5 border border-white/12 bg-white/[0.02] px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/75 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                >
                  {social.name === 'Instagram' && <Instagram className="h-3 w-3" />}
                  {social.name}
                </button>
              ))}
            </div>
          </div>

          {/* Điều Hướng */}
          <div data-scroll-stagger-item className="sm:col-span-4 lg:col-span-2">
            <h3 className="text-[10px] font-semibold tracking-[0.22em] text-[#C8A464] uppercase">
              Điều Hướng
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-white/70">
              {[
                { label: 'Trang Chủ', href: '#home' },
                { label: 'Bánh Kem & Mousse', href: '#collection' },
                { label: 'Tiệm Nướng Mỗi Ngày', href: '#bakery' },
                { label: 'Trình Diễn 3D', href: '#showcase-3d' },
                { label: 'Câu Chuyện Tiệm', href: '#our-story' },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => scrollTo(item.href)}
                    className="transition-colors hover:text-[#E6CFA3] cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Danh Mục Sản Phẩm */}
          <div data-scroll-stagger-item className="sm:col-span-4 lg:col-span-2">
            <h3 className="text-[10px] font-semibold tracking-[0.22em] text-[#C8A464] uppercase">
              Danh Mục Bánh
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-white/70">
              {[
                { label: 'Tiramisu & Mousse', target: '#collection' },
                { label: 'Bánh Kem Tạo Hình', target: '#collection' },
                { label: 'Bánh Mỳ Ngũ Cốc & Hoa Cúc', target: '#bakery' },
                { label: 'Su Kem & Pizza Handmade', target: '#bakery' },
                { label: 'Đặt Thiết Kế 3D Riêng', target: 'customizer' },
              ].map((cat) => (
                <li key={cat.label}>
                  <button
                    type="button"
                    onClick={() =>
                      cat.target === 'customizer' ? openCustomizer() : scrollTo(cat.target)
                    }
                    className="transition-colors hover:text-[#E6CFA3] cursor-pointer"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Liên Hệ & Nhận Tin */}
          <div data-scroll-stagger-item className="lg:col-span-4">
            <h3 className="text-[10px] font-semibold tracking-[0.22em] text-[#C8A464] uppercase">
              Liên Hệ &amp; Thực Đơn Mới
            </h3>

            <div className="mt-4 space-y-2.5 text-xs text-white/70">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A464]" />
                <span>{SHOP_INFO.address}</span>
              </p>
              <a
                href={SHOP_INFO.hotlineHref}
                className="flex items-center gap-2.5 font-medium text-[#E6CFA3] hover:underline"
              >
                <Phone className="h-3.5 w-3.5 text-[#C8A464]" />
                Hotline / Zalo: {SHOP_INFO.hotline}
              </a>
              <p className="flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 text-[#C8A464]" />
                {SHOP_INFO.email}
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-3.5 w-3.5 text-[#C8A464]" />
                {SHOP_INFO.hours}
              </p>
            </div>

            <div className="mt-6">
              <p className="text-[11px] text-white/60">
                Đăng ký nhận lịch mẻ bánh nướng mới &amp; ưu đãi dành riêng cho khách quen.
              </p>
              {subscribed ? (
                <div className="mt-3 flex items-center gap-2 border border-[#C8A464]/45 bg-[#C8A464]/10 px-4 py-3 text-xs text-[#E6CFA3]">
                  <Check className="h-4 w-4" />
                  <span>Đã đăng ký nhận thực đơn từ Tiệm Bánh CACAO.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-3 flex">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhập địa chỉ email của bạn..."
                    aria-label="Email đăng ký nhận thực đơn"
                    className="flex-1 border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-[#C8A464] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-sheen inline-flex items-center gap-1.5 bg-[#9E1B32] px-4 py-2.5 text-[10px] font-medium tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#b5223c] cursor-pointer"
                  >
                    Đăng Ký
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Chữ Thương Hiệu Khổng Lồ Đậm Chất Luxury Editorial */}
        <div className="border-t border-white/10 py-10 text-center select-none">
          <p className="font-serif text-[clamp(2.4rem,8.4vw,7.4rem)] leading-none font-light tracking-[0.14em] text-stroke-gold uppercase">
            TIỆM BÁNH CACAO
          </p>
        </div>

        {/* Thanh bản quyền, chính sách & nút lên đầu trang */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-[11px] text-white/45 sm:flex-row">
          <p>© {new Date().getFullYear()} {SHOP_INFO.name}. Mọi quyền được bảo lưu.</p>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setActivePolicy('privacy')}
              className="transition-colors hover:text-[#E6CFA3] cursor-pointer"
            >
              Chính Sách Bảo Mật
            </button>
            <button
              type="button"
              onClick={() => setActivePolicy('terms')}
              className="transition-colors hover:text-[#E6CFA3] cursor-pointer"
            >
              Quy Định Đặt Bánh
            </button>
            <button
              type="button"
              onClick={() => setActivePolicy('delivery')}
              className="transition-colors hover:text-[#E6CFA3] cursor-pointer"
            >
              Giao Hàng &amp; Bảo Quản
            </button>
            <button
              type="button"
              onClick={() => smoothScrollTo(0, { duration: 1.4 })}
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[10px] tracking-[0.14em] text-[#E6CFA3] uppercase transition-colors hover:border-[#C8A464] hover:bg-[#C8A464]/10 cursor-pointer"
              aria-label="Cuộn lên đầu trang"
            >
              Lên Đầu Trang
              <ArrowUp className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
