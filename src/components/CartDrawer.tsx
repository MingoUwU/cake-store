import { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, Sparkles, ArrowRight, Phone } from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import { formatVND, SHOP_INFO } from '../data/cakes';

export function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    openCustomizer,
    showToast,
  } = useAtelier();

  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('2026-12-20');
  const [giftNote, setGiftNote] = useState('');
  const [checkedOut, setCheckedOut] = useState(false);
  const [orderRef, setOrderRef] = useState('');

  const deliveryFee = cart.length > 0 ? (cartSubtotal >= 500000 ? 0 : 25000) : 0;
  const total = cartSubtotal + deliveryFee;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `CACAO-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(ref);
    setCheckedOut(true);
    clearCart();
    showToast('Đặt bánh thành công!', `Mã đơn ${ref} · Tiệm sẽ gọi xác nhận ngay`);
  };

  const handleClose = () => {
    setCartOpen(false);
    window.setTimeout(() => setCheckedOut(false), 300);
  };

  return (
    <div
      className={`fixed inset-0 z-[80] transition-opacity duration-400 ${
        isCartOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!isCartOpen}
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />

      <aside
        data-lenis-prevent
        className={`absolute top-0 right-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#090B14] text-[#F7F3EC] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Giỏ hàng Tiệm Bánh CACAO"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-4 w-4 text-[#C8A464]" strokeWidth={1.6} />
            <div>
              <h2 className="font-display text-sm tracking-[0.16em] uppercase">
                Giỏ Hàng CACAO
              </h2>
              <p className="text-[10px] tracking-[0.12em] text-white/50">
                Miễn phí giao hàng cho đơn từ 500.000đ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/75 transition-colors hover:border-[#C8A464] hover:text-white cursor-pointer"
            aria-label="Đóng giỏ hàng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {checkedOut ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C8A464]/50 bg-[#C8A464]/10 text-[#E6CFA3]">
              <CheckCircle2 className="h-8 w-8" strokeWidth={1.4} />
            </div>
            <p className="mt-6 text-[10px] tracking-[0.24em] text-[#C8A464] uppercase">
              Đã Tiếp Nhận Đơn Bánh
            </p>
            <h3 className="mt-2 font-serif text-3xl font-normal">
              Cảm Ơn Bạn Đã Chọn CACAO
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Mã đơn hàng <span className="font-mono text-[#E6CFA3]">{orderRef}</span> cho ngày giao{' '}
              <span className="text-white">{deliveryDate}</span> đã được ghi nhận. Tiệm Bánh CACAO sẽ liên hệ qua số điện thoại để xác nhận chi tiết bánh và khung giờ giao.
            </p>
            <a
              href={SHOP_INFO.hotlineHref}
              className="mt-5 inline-flex items-center gap-2 text-xs text-[#E6CFA3] hover:underline"
            >
              <Phone className="h-3.5 w-3.5" />
              Cần gấp? Gọi ngay {SHOP_INFO.hotline}
            </a>
            <button
              type="button"
              onClick={handleClose}
              className="mt-7 border border-[#C8A464]/50 px-7 py-3 text-[11px] tracking-[0.18em] text-[#E6CFA3] uppercase transition-colors hover:bg-[#C8A464] hover:text-[#060811] cursor-pointer"
            >
              Tiếp Tục Xem Bánh
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/40">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.3} />
            </div>
            <h3 className="mt-5 font-serif text-2xl font-normal">
              Giỏ Hàng Của Bạn Đang Trống
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              Khám phá bộ sưu tập bánh kem, mousse, bánh mỳ nướng tươi hoặc tự thiết kế chiếc bánh 3D của riêng bạn.
            </p>
            <button
              type="button"
              onClick={() => {
                handleClose();
                openCustomizer();
              }}
              className="mt-6 inline-flex items-center gap-2 bg-[#9E1B32] px-6 py-3 text-[11px] tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#b5223c] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Thiết Kế Bánh 3D
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex gap-4 border-b border-white/10 pb-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-20 shrink-0 rounded-sm object-cover ring-1 ring-white/10"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif text-lg leading-tight text-[#F7F3EC]">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="text-white/35 transition-colors hover:text-[#d94d65] cursor-pointer"
                          aria-label={`Xóa ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-[11px] text-white/55">{item.sizeLabel}</p>
                      {item.inscription && (
                        <p className="mt-1 text-[10px] italic text-[#E6CFA3]">
                          Chữ trên bánh: “{item.inscription}”
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-white/15">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          className="flex h-7 w-7 items-center justify-center text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
                          aria-label="Giảm số lượng"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          className="flex h-7 w-7 items-center justify-center text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
                          aria-label="Tăng số lượng"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-serif text-lg text-[#E6CFA3]">
                        {formatVND(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-[10px] tracking-[0.18em] text-white/55 uppercase">
                    Số Điện Thoại Liên Hệ *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Nhập SĐT để tiệm xác nhận đơn..."
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.18em] text-white/55 uppercase">
                    Ngày Nhận Bánh Mong Muốn
                  </label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.18em] text-white/55 uppercase">
                    Thiệp Chúc & Ghi Chú Giao Hàng (Miễn Phí)
                  </label>
                  <input
                    type="text"
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Ghi chú giờ giao, nến số hoặc lời chúc..."
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
              </div>
            </div>

            <div
              className="border-t border-white/10 bg-[#060811] px-6 py-5"
              style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
            >
              <div className="space-y-2 text-xs text-white/65">
                <div className="flex justify-between">
                  <span>Tạm tính</span>
                  <span className="text-white">{formatVND(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Phí giao bánh tận tay</span>
                  <span className="text-white">
                    {deliveryFee === 0 ? 'Miễn phí' : formatVND(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-medium text-[#F7F3EC]">
                  <span>Tổng thanh toán</span>
                  <span className="font-serif text-xl text-[#E6CFA3]">
                    {formatVND(total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="btn-sheen mt-4 flex w-full items-center justify-center gap-2.5 bg-[#9E1B32] py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#F7F3EC] uppercase transition-colors hover:bg-[#b5223c] cursor-pointer"
              >
                Xác Nhận Đặt Bánh
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
