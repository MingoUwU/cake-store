import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Phone,
  MapPin,
  Tag,
  Truck,
  Store,
  AlertTriangle,
  Landmark,
  Banknote,
  Wrench,
} from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import { useOperations } from '../context/OperationsContext';
import { formatVND, SHOP_INFO } from '../data/cakes';
import { buildGoogleMapsEmbedUrl } from '../data/operationsSeed';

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

  const {
    shipping,
    calculateShippingFee,
    promotions,
    evaluatePromo,
    createOrder,
    maintenance,
  } = useOperations();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('2026-12-20');
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer'>('cash');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState(shipping.zones[0]?.id ?? 'z1');
  const [isExpressCold, setIsExpressCold] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [showMapPreview, setShowMapPreview] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);
  const [orderRef, setOrderRef] = useState('');

  const bankMaint = maintenance.modules.bankTransfer;
  const shipMaint = maintenance.modules.deliveryShipping;
  const promoMaint = maintenance.modules.promotions;
  const checkoutMaint = maintenance.modules.onlineCheckout;

  // Real-time auto-fallback when Admin toggles Bank Transfer or Delivery maintenance ON
  useEffect(() => {
    if (bankMaint.enabled && paymentMethod === 'transfer') {
      setPaymentMethod('cash');
    }
  }, [bankMaint.enabled, paymentMethod]);

  useEffect(() => {
    if (shipMaint.enabled && deliveryType === 'delivery') {
      setDeliveryType('pickup');
    }
  }, [shipMaint.enabled, deliveryType]);

  const effectiveDeliveryType = shipMaint.enabled ? 'pickup' : deliveryType;
  const effectivePaymentMethod = bankMaint.enabled ? 'cash' : paymentMethod;

  const activePromos = useMemo(() => promotions.filter((p) => p.active), [promotions]);
  const selectedZone =
    shipping.zones.find((z) => z.id === selectedZoneId) ?? shipping.zones[0];
  const distanceKm = effectiveDeliveryType === 'delivery' ? selectedZone?.maxKm ?? 3 : 0;

  const promoEval = useMemo(
    () =>
      promoMaint.enabled
        ? { valid: false, discount: 0, freeShipping: false, message: '' }
        : evaluatePromo(promoCode, cartSubtotal),
    [promoMaint.enabled, evaluatePromo, promoCode, cartSubtotal]
  );

  const deliveryFee =
    cart.length > 0 && effectiveDeliveryType === 'delivery'
      ? calculateShippingFee(distanceKm, cartSubtotal, isExpressCold, promoEval.freeShipping)
      : 0;
  const total = Math.max(0, cartSubtotal - promoEval.discount + deliveryFee);

  const ordersPaused =
    (maintenance.enabled && maintenance.mode === 'orders_only') || checkoutMaint.enabled;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (ordersPaused || cart.length === 0) return;

    const created = createOrder({
      deliveryDate,
      deliverySlot:
        effectiveDeliveryType === 'delivery'
          ? 'Giao theo hẹn xác nhận'
          : 'Nhận trực tiếp tại tiệm',
      channel: 'online',
      paymentMethod: effectivePaymentMethod,
      paid: false,
      customerName: customerName.trim() || 'Khách Đặt Online',
      customerPhone: customerPhone.trim(),
      deliveryType: effectiveDeliveryType,
      deliveryAddress:
        effectiveDeliveryType === 'delivery'
          ? deliveryAddress.trim() || 'Tiệm sẽ gọi xác nhận địa chỉ chi tiết'
          : 'Khách ghé nhận tại Tiệm Bánh CACAO',
      distanceKm,
      isExpressCold: effectiveDeliveryType === 'delivery' ? isExpressCold : false,
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        sizeLabel: item.sizeLabel,
        price: item.price,
        quantity: item.quantity,
        inscription: item.inscription,
        image: item.image,
      })),
      subtotal: cartSubtotal,
      discount: promoEval.discount,
      promoCode: promoEval.valid ? promoEval.rule?.code : undefined,
      shippingFee: deliveryFee,
      total,
      note: giftNote.trim() || undefined,
    });

    setOrderRef(created.id);
    setCheckedOut(true);
    clearCart();
    setPromoCode('');
    showToast('Đặt bánh thành công!', `Mã đơn ${created.id} · Đã chuyển ngay đến bếp CACAO`);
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
                Freeship tiêu chuẩn cho đơn từ {formatVND(shipping.freeShipThreshold)}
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
              <span className="text-white">{deliveryDate}</span> đã được chuyển thẳng đến quầy nhân viên. Tiệm sẽ gọi xác nhận trong vài phút!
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
              Khám phá bộ sưu tập bánh kem, mousse, bánh mỳ nướng tươi hoặc tự thiết kế chiếc bánh 3D của riêng bạn — không cần đăng nhập vẫn đặt được ngay!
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
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
              {ordersPaused && (
                <div className="flex items-start gap-2.5 border border-amber-400/45 bg-amber-500/12 p-3 text-xs text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Tiệm đang tạm bảo trì nhận đơn online</p>
                    <p className="mt-0.5 text-[11px] text-amber-100/80">
                      {checkoutMaint.enabled ? checkoutMaint.note : maintenance.message} (Dự kiến mở
                      lại: {checkoutMaint.enabled ? checkoutMaint.expectedResume || maintenance.expectedResume : maintenance.expectedResume})
                    </p>
                  </div>
                </div>
              )}

              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="flex gap-3.5 border-b border-white/10 pb-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-18 shrink-0 rounded-sm object-cover ring-1 ring-white/10 sm:h-24 sm:w-20"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="truncate font-serif text-lg leading-tight text-[#F7F3EC]">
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

                    <div className="mt-2.5 flex items-center justify-between">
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

              {/* Delivery vs Pickup */}
              <div className="space-y-2 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={shipMaint.enabled}
                    onClick={() => setDeliveryType('delivery')}
                    className={`flex flex-col items-center justify-center gap-1 border py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors ${
                      shipMaint.enabled
                        ? 'cursor-not-allowed border-amber-500/35 bg-amber-500/8 text-amber-200/70'
                        : effectiveDeliveryType === 'delivery'
                          ? 'cursor-pointer border-[#C8A464] bg-[#C8A464]/16 text-[#E6CFA3]'
                          : 'cursor-pointer border-white/12 text-white/60'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5" />
                      Giao Tận Nơi
                    </span>
                    {shipMaint.enabled && (
                      <span className="text-[8px] font-normal tracking-[0.08em] text-amber-300">
                        Đang bảo trì ship
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType('pickup')}
                    className={`flex items-center justify-center gap-1.5 border py-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer ${
                      effectiveDeliveryType === 'pickup'
                        ? 'border-[#C8A464] bg-[#C8A464]/16 text-[#E6CFA3]'
                        : 'border-white/12 text-white/60'
                    }`}
                  >
                    <Store className="h-3.5 w-3.5" />
                    Nhận Tại Tiệm
                  </button>
                </div>
                {shipMaint.enabled && (
                  <p className="flex items-start gap-2 border border-amber-400/35 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-200">
                    <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      {shipMaint.note}
                      {shipMaint.expectedResume ? ` (Dự kiến: ${shipMaint.expectedResume})` : ''}
                    </span>
                  </p>
                )}
              </div>

              {/* Payment Method: COD vs Bank Transfer (supports real-time Bank Maintenance!) */}
              <div className="space-y-2">
                <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                  Phương Thức Thanh Toán
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex items-center justify-center gap-1.5 border py-2.5 text-[10px] font-semibold tracking-[0.1em] uppercase cursor-pointer ${
                      effectivePaymentMethod === 'cash'
                        ? 'border-[#C8A464] bg-[#C8A464]/16 text-[#E6CFA3]'
                        : 'border-white/12 text-white/60'
                    }`}
                  >
                    <Banknote className="h-3.5 w-3.5" />
                    Tiền Mặt (COD)
                  </button>
                  <button
                    type="button"
                    disabled={bankMaint.enabled}
                    onClick={() => setPaymentMethod('transfer')}
                    className={`flex flex-col items-center justify-center gap-0.5 border py-2.5 text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                      bankMaint.enabled
                        ? 'cursor-not-allowed border-amber-500/40 bg-amber-500/10 text-amber-200/75'
                        : effectivePaymentMethod === 'transfer'
                          ? 'cursor-pointer border-[#C8A464] bg-[#C8A464]/16 text-[#E6CFA3]'
                          : 'cursor-pointer border-white/12 text-white/60'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Landmark className="h-3.5 w-3.5" />
                      Chuyển Khoản QR
                    </span>
                    {bankMaint.enabled && (
                      <span className="text-[8px] font-normal tracking-[0.08em] text-amber-300">
                        Đang bảo trì ngân hàng
                      </span>
                    )}
                  </button>
                </div>

                {bankMaint.enabled ? (
                  <p className="flex items-start gap-2 border border-amber-400/40 bg-amber-500/12 px-2.5 py-2 text-[11px] leading-relaxed text-amber-100">
                    <Landmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span>
                      <strong className="text-amber-200">Bảo trì ngân hàng: </strong>
                      {bankMaint.note}
                      {bankMaint.expectedResume ? ` (Dự kiến mở lại: ${bankMaint.expectedResume})` : ''}
                    </span>
                  </p>
                ) : effectivePaymentMethod === 'transfer' ? (
                  <div className="border border-[#C8A464]/30 bg-white/[0.025] px-3 py-2 text-[11px] text-white/75">
                    <p className="font-medium text-[#E6CFA3]">
                      Vietcombank / Napas 247 · Tiệm Bánh CACAO
                    </p>
                    <p className="mt-0.5 text-[10px] text-white/55">
                      Nhân viên sẽ gửi mã VietQR kèm tổng tiền chính xác qua Zalo ngay khi xác nhận đơn.
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Tên Người Nhận
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="VD: Minh Anh"
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      SĐT Liên Hệ *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="09xx xxx xxx"
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                </div>

                {effectiveDeliveryType === 'delivery' && (
                  <div className="space-y-2.5 border border-[#C8A464]/25 bg-white/[0.02] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1 text-[10px] tracking-[0.16em] text-[#E6CFA3] uppercase">
                        <MapPin className="h-3 w-3 text-[#C8A464]" />
                        Địa Chỉ Giao Bánh *
                      </label>
                      {deliveryAddress.trim().length > 4 && (
                        <button
                          type="button"
                          onClick={() => setShowMapPreview((v) => !v)}
                          className="text-[10px] text-[#C8A464] underline cursor-pointer"
                        >
                          {showMapPreview ? 'Ẩn Maps' : 'Ghim Google Maps'}
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Số nhà, đường, phường, quận..."
                      className="w-full border border-white/15 bg-black/30 px-3 py-2 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />

                    <div>
                      <label className="block text-[9px] tracking-[0.14em] text-white/50 uppercase">
                        Khu Vực Giao Hàng (Ước Tính Phí Ship)
                      </label>
                      <select
                        value={selectedZoneId}
                        onChange={(e) => setSelectedZoneId(e.target.value)}
                        className="mt-1 w-full border border-white/15 bg-[#0E111D] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                      >
                        {shipping.zones.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.label} — {formatVND(z.fee)} ({z.eta})
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="flex items-center gap-2 text-[11px] text-white/80 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isExpressCold}
                        onChange={(e) => setIsExpressCold(e.target.checked)}
                        className="h-4 w-4 accent-[#9E1B32]"
                      />
                      <span>
                        Giao hỏa tốc thùng giữ lạnh (+{formatVND(shipping.expressColdSurcharge)})
                      </span>
                    </label>

                    {showMapPreview && deliveryAddress.trim() && (
                      <iframe
                        title="Xác nhận vị trí giao bánh Google Maps"
                        src={buildGoogleMapsEmbedUrl(deliveryAddress)}
                        className="h-36 w-full border border-white/15"
                        loading="lazy"
                      />
                    )}
                  </div>
                )}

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

                {/* Promo Code Input + Active Chips from Admin */}
                <div>
                  <label className="flex items-center gap-1 text-[10px] tracking-[0.18em] text-white/55 uppercase">
                    <Tag className="h-3 w-3 text-[#C8A464]" />
                    Mã Ưu Đãi / Khuyến Mãi
                  </label>
                  {promoMaint.enabled ? (
                    <div className="mt-1.5 flex items-start gap-2 border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                      <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        {promoMaint.note}
                        {promoMaint.expectedResume ? ` (${promoMaint.expectedResume})` : ''}
                      </span>
                    </div>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                        placeholder="Nhập mã (VD: CACAO15, FREESHIP)..."
                        className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-base text-[#E6CFA3] uppercase placeholder:font-sans placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                      />
                      {activePromos.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {activePromos.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setPromoCode(p.code)}
                              className={`border px-2 py-0.5 font-mono text-[9px] transition-colors cursor-pointer ${
                                promoCode === p.code
                                  ? 'border-[#E6CFA3] bg-[#C8A464]/20 text-[#FFF8EE]'
                                  : 'border-[#C8A464]/35 text-[#E6CFA3]/80 hover:border-[#E6CFA3]'
                              }`}
                            >
                              {p.code}
                            </button>
                          ))}
                        </div>
                      )}
                      {promoCode && promoEval.message && (
                        <p
                          className={`mt-1 text-[11px] ${
                            promoEval.valid ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          {promoEval.message}
                        </p>
                      )}
                    </>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] tracking-[0.18em] text-white/55 uppercase">
                    Thiệp Chúc &amp; Ghi Chú Giao Hàng (Miễn Phí)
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
              className="border-t border-white/10 bg-[#060811] px-5 py-4 sm:px-6 sm:py-5"
              style={{ paddingBottom: 'max(1.1rem, env(safe-area-inset-bottom))' }}
            >
              <div className="space-y-1.5 text-xs text-white/65">
                <div className="flex justify-between">
                  <span>Tạm tính</span>
                  <span className="text-white">{formatVND(cartSubtotal)}</span>
                </div>
                {promoEval.discount > 0 && (
                  <div className="flex justify-between text-emerald-300">
                    <span>Ưu đãi ({promoEval.rule?.code})</span>
                    <span>-{formatVND(promoEval.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>
                    {effectiveDeliveryType === 'pickup'
                      ? 'Nhận tại tiệm'
                      : 'Phí giao bánh tận tay'}
                  </span>
                  <span className="text-white">
                    {deliveryFee === 0 ? 'Miễn phí' : formatVND(deliveryFee)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-white/10 pt-2.5 text-sm">
                  <span className="tracking-[0.14em] uppercase">Tổng Thanh Toán</span>
                  <span className="font-serif text-2xl text-[#E6CFA3]">
                    {formatVND(total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={ordersPaused}
                className="btn-sheen mt-4 flex w-full items-center justify-center gap-2.5 bg-[#9E1B32] py-3.5 text-[11px] font-medium tracking-[0.2em] text-[#F7F3EC] uppercase transition-colors hover:bg-[#b5223c] disabled:opacity-45 cursor-pointer"
              >
                {ordersPaused ? 'Đang Tạm Bảo Trì Nhận Đơn' : 'Xác Nhận Đặt Bánh'}
                <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
