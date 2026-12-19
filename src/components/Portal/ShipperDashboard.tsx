import { useEffect, useMemo, useState } from 'react';
import {
  Truck,
  Navigation,
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  Banknote,
  Copy,
  RefreshCw,
  LogOut,
  ExternalLink,
  Snowflake,
  PackageCheck,
  ChefHat,
  ShieldCheck,
  Database,
  AlertCircle,
  Send,
  Wallet,
} from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAppRoute } from '../../context/RouteContext';
import { formatVND, SHOP_INFO } from '../../data/cakes';
import {
  SHIPPER_ROSTER,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
} from '../../data/operationsSeed';

type ShipperTab = 'active' | 'pool' | 'history';

const QUICK_STATUS_NOTES = [
  'Đã rời tiệm · thùng giữ lạnh ổn định',
  'Đã tới điểm giao · đang gọi khách',
  'Khách hẹn chờ 10 phút dưới sảnh',
  'Gọi lần 1 khách chưa nghe máy',
];

export function ShipperDashboard() {
  const {
    storageMode,
    syncing,
    refreshPortalData,
    portalUser,
    logoutPortal,
    orders,
    shipping,
    shipperClaimOrder,
    shipperCompleteOrder,
    shipperUpdateNote,
  } = useOperations();
  const { navigate } = useAppRoute();

  const [activeTab, setActiveTab] = useState<ShipperTab>('active');
  const [onlyMine, setOnlyMine] = useState(false);
  const [expandedMapId, setExpandedMapId] = useState<string | null>(null);
  const [customNoteMap, setCustomNoteMap] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const riderOptions = useMemo(() => {
    const base = [...SHIPPER_ROSTER];
    if (portalUser?.name && !base.includes(portalUser.name)) {
      base.unshift(
        portalUser.role === 'shipper'
          ? portalUser.name
          : `${portalUser.name} (NV Cửa Hàng Đi Giao)`
      );
    }
    return base;
  }, [portalUser]);

  const [riderName, setRiderName] = useState<string>(() => riderOptions[0] ?? SHIPPER_ROSTER[0]);

  // Auto-refresh delivery queue every 15s while screen is visible
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshPortalData();
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [refreshPortalData]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 3200);
  };

  // Strictly delivery orders (exclude walk-in pickups)
  const deliveryOrders = useMemo(
    () => orders.filter((o) => o.deliveryType === 'delivery' && o.status !== 'cancelled'),
    [orders]
  );

  const activeDeliveries = useMemo(() => {
    const list = deliveryOrders.filter((o) => o.status === 'shipping');
    if (!onlyMine) return list;
    return list.filter(
      (o) =>
        o.assignedShipper === riderName ||
        (portalUser?.name && o.assignedShipper?.includes(portalUser.name))
    );
  }, [deliveryOrders, onlyMine, riderName, portalUser]);

  const poolDeliveries = useMemo(
    () => deliveryOrders.filter((o) => o.status === 'baking' || o.status === 'pending'),
    [deliveryOrders]
  );

  const completedDeliveries = useMemo(
    () => deliveryOrders.filter((o) => o.status === 'completed'),
    [deliveryOrders]
  );

  // COD Reconciliation Metrics
  const codMetrics = useMemo(() => {
    const activeCodToCollect = activeDeliveries
      .filter((o) => !o.paid)
      .reduce((sum, o) => sum + o.total, 0);

    const completedCashCod = completedDeliveries
      .filter((o) => o.paymentMethod === 'cash')
      .reduce((sum, o) => sum + o.total, 0);

    const completedTransfer = completedDeliveries
      .filter((o) => o.paymentMethod !== 'cash')
      .reduce((sum, o) => sum + o.total, 0);

    const totalShipFees = completedDeliveries.reduce((sum, o) => sum + o.shippingFee, 0);

    return {
      activeCodToCollect,
      completedCashCod,
      completedTransfer,
      totalShipFees,
    };
  }, [activeDeliveries, completedDeliveries]);

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    notify(`Đã copy ${label}!`);
  };

  const handleClaim = (orderId: string) => {
    shipperClaimOrder(orderId, riderName);
    setActiveTab('active');
    setExpandedMapId(orderId);
    notify(`Đã nhận đơn ${orderId} — mở Google Maps để bắt đầu giao!`);
  };

  const handleComplete = (orderId: string, isCod: boolean, amount: number) => {
    const customNote = customNoteMap[orderId]?.trim();
    const completionMsg = customNote
      ? customNote
      : isCod
        ? `Đã thu COD ${formatVND(amount)}`
        : 'Đơn chuyển khoản · đã giao nguyên vẹn';
    shipperCompleteOrder(orderId, riderName, completionMsg);
    setCustomNoteMap((prev) => ({ ...prev, [orderId]: '' }));
    notify(`Hoàn thành giao đơn ${orderId}!`);
  };

  const handleSendNote = (orderId: string, text: string) => {
    if (!text.trim()) return;
    shipperUpdateNote(orderId, text.trim());
    setCustomNoteMap((prev) => ({ ...prev, [orderId]: '' }));
    notify(`Đã cập nhật trạng thái giao cho ${orderId}!`);
  };

  return (
    <div className="min-h-screen bg-[#07090F] pb-20 text-[#F7F3EC]">
      {/* Sticky Top Header — Optimized for Mobile & Desktop */}
      <header className="sticky top-0 z-30 border-b border-[#C8A464]/25 bg-[#090C16]/94 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sky-400/50 bg-sky-500/18 text-sky-200">
              <Truck className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[9px] font-semibold tracking-[0.22em] text-sky-300 uppercase">
                {SHOP_INFO.name} · Cổng Giao Hàng Shipper
              </p>
              <h1 className="truncate font-serif text-lg font-normal sm:text-xl">
                Điều Phối &amp; Giao Bánh Giữ Lạnh
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshPortalData()}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                storageMode === 'supabase'
                  ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/20'
                  : 'border-amber-400/40 bg-amber-500/12 text-amber-200'
              }`}
              title="Làm mới danh sách đơn giao từ Supabase"
            >
              <Database className="h-3 w-3" />
              <span className="hidden sm:inline">
                {storageMode === 'supabase' ? 'Supabase LIVE' : 'Chế Độ Tạm'}
              </span>
              <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} />
            </button>

            {(portalUser?.role === 'staff' || portalUser?.role === 'admin') && (
              <button
                type="button"
                onClick={() => navigate('/staff')}
                className="hidden items-center gap-1 border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-white/80 uppercase hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer sm:inline-flex"
              >
                <ChefHat className="h-3.5 w-3.5" />
                Staff
              </button>
            )}
            {portalUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="hidden items-center gap-1 border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-white/80 uppercase hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer sm:inline-flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-white/75 uppercase hover:border-[#C8A464] cursor-pointer"
              title="Xem trang khách hàng"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Web</span>
            </button>

            <button
              type="button"
              onClick={() => void logoutPortal()}
              className="inline-flex items-center gap-1 border border-rose-500/35 bg-rose-500/12 px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-rose-200 uppercase hover:bg-rose-500/25 cursor-pointer"
              title="Đăng xuất cổng giao hàng"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Thoát</span>
            </button>
          </div>
        </div>
      </header>

      {toastMsg && (
        <div className="fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center gap-2 border border-sky-400/55 bg-[#0A101D]/95 px-4 py-3 text-xs text-sky-100 shadow-2xl backdrop-blur-xl sm:bottom-6 sm:left-auto">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      <main className="mx-auto max-w-5xl space-y-5 px-4 pt-5 sm:px-6">
        {/* Rider Identity & Origin Strip */}
        <section className="flex flex-col justify-between gap-3 border border-[#C8A464]/28 bg-white/[0.025] p-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.18em] text-[#C8A464] uppercase">
              Người Đang Chạy Giao Hàng
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <select
                value={riderName}
                onChange={(e) => setRiderName(e.target.value)}
                aria-label="Chọn tên người giao hàng"
                className="border border-white/15 bg-[#0D111E] px-3 py-2 text-base font-medium text-[#F7F3EC] focus:border-[#C8A464] focus:outline-none md:text-xs"
              >
                {riderOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <span className="inline-flex items-center gap-1 border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] text-white/60">
                <MapPin className="h-3 w-3 text-[#C8A464]" />
                Xuất phát: {shipping.shopAddress}
              </span>
            </div>
          </div>

          <a
            href={SHOP_INFO.hotlineHref}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 border border-[#C8A464]/45 bg-[#C8A464]/12 px-4 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#E6CFA3] uppercase hover:bg-[#C8A464] hover:text-[#060811]"
          >
            <Phone className="h-3.5 w-3.5" />
            Gọi Về Quầy: {SHOP_INFO.hotline}
          </a>
        </section>

        {/* 4 Mobile-Friendly KPI Cards */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`border p-3.5 text-left transition-colors cursor-pointer ${
              activeTab === 'active'
                ? 'border-sky-400/60 bg-sky-500/12'
                : 'border-white/10 bg-white/[0.02]'
            }`}
          >
            <span className="text-[9px] tracking-[0.16em] text-sky-300 uppercase">
              Đang Trên Đường
            </span>
            <p className="mt-1 font-serif text-2xl text-white sm:text-3xl">
              {activeDeliveries.length} <span className="font-sans text-xs text-white/50">đơn</span>
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pool')}
            className={`border p-3.5 text-left transition-colors cursor-pointer ${
              activeTab === 'pool'
                ? 'border-amber-400/60 bg-amber-500/12'
                : 'border-white/10 bg-white/[0.02]'
            }`}
          >
            <span className="text-[9px] tracking-[0.16em] text-amber-300 uppercase">
              Chờ Nhận Giao
            </span>
            <p className="mt-1 font-serif text-2xl text-white sm:text-3xl">
              {poolDeliveries.length} <span className="font-sans text-xs text-white/50">đơn</span>
            </p>
          </button>

          <div className="border border-rose-500/30 bg-rose-500/[0.07] p-3.5">
            <span className="text-[9px] tracking-[0.16em] text-rose-200 uppercase">
              COD Đang Cần Thu
            </span>
            <p className="mt-1 font-serif text-xl text-[#FFF8EE] sm:text-2xl">
              {formatVND(codMetrics.activeCodToCollect)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`border p-3.5 text-left transition-colors cursor-pointer ${
              activeTab === 'history'
                ? 'border-emerald-400/60 bg-emerald-500/12'
                : 'border-white/10 bg-white/[0.02]'
            }`}
          >
            <span className="text-[9px] tracking-[0.16em] text-emerald-300 uppercase">
              COD Đã Thu (Nộp Quầy)
            </span>
            <p className="mt-1 font-serif text-xl text-emerald-200 sm:text-2xl">
              {formatVND(codMetrics.completedCashCod)}
            </p>
          </button>
        </section>

        {/* Primary Tab Bar */}
        <div className="grid grid-cols-3 border border-white/12 bg-white/[0.02] p-1">
          {(
            [
              { id: 'active' as const, label: 'Đang Giao', count: activeDeliveries.length },
              { id: 'pool' as const, label: 'Nhận Đơn Mới', count: poolDeliveries.length },
              { id: 'history' as const, label: 'Đã Giao & COD', count: completedDeliveries.length },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#9E1B32] text-[#FFF8EE]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <span>{t.label}</span>
              <span className="rounded-full bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* ================= TAB 1: ACTIVE DELIVERIES ================= */}
        {activeTab === 'active' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-white/65">
                Danh sách đơn đang ở trạng thái <strong>Đang Giao Hàng</strong> — bấm Chỉ Đường
                Google Maps hoặc gọi trực tiếp cho khách.
              </p>
              <label className="inline-flex items-center gap-2 text-xs text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyMine}
                  onChange={(e) => setOnlyMine(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A464]"
                />
                Chỉ lọc đơn gắn tên tôi
              </label>
            </div>

            {activeDeliveries.length === 0 ? (
              <div className="border border-white/10 bg-white/[0.02] p-10 text-center">
                <Truck className="mx-auto h-10 w-10 text-white/25" />
                <h2 className="mt-3 font-serif text-2xl">Hiện Chưa Có Đơn Đang Giao</h2>
                <p className="mt-1.5 text-xs text-white/55">
                  Chuyển sang tab <strong>Nhận Đơn Mới</strong> để nhận các đơn bánh đang chờ xuất
                  bếp đi giao nhé!
                </p>
                {poolDeliveries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('pool')}
                    className="mt-5 bg-[#9E1B32] px-6 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
                  >
                    Xem {poolDeliveries.length} Đơn Chờ Nhận →
                  </button>
                )}
              </div>
            ) : (
              activeDeliveries.map((order) => {
                const isCod = !order.paid;
                const mapOpen = expandedMapId === order.id;
                const draftNote = customNoteMap[order.id] ?? '';

                return (
                  <article
                    key={order.id}
                    className="overflow-hidden border border-sky-400/35 bg-[#0C101C] shadow-xl"
                  >
                    {/* Top Cash/Paid Banner — Impossible to Miss While Delivering */}
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs font-semibold ${
                        isCod
                          ? 'bg-gradient-to-r from-[#9E1B32] to-[#B93026] text-[#FFF8EE]'
                          : 'bg-emerald-500/20 text-emerald-200 border-b border-emerald-400/30'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Banknote className="h-4 w-4" />
                        {isCod
                          ? `THU TIỀN MẶT (COD): ${formatVND(order.total)}`
                          : `KHÁCH ĐÃ THANH TOÁN TRƯỚC · THU 0đ`}
                      </span>
                      <span className="font-mono text-[11px] opacity-90">
                        {order.id} · {order.deliverySlot}
                      </span>
                    </div>

                    <div className="space-y-4 p-4 sm:p-5">
                      {/* Customer + Cold Chain Tags */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-2xl text-white">{order.customerName}</h3>
                            {order.isExpressCold && (
                              <span className="inline-flex items-center gap-1 border border-cyan-400/50 bg-cyan-500/18 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                                <Snowflake className="h-3 w-3" />
                                HỎA TỐC THÙNG LẠNH
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-white/65">
                            Người giao: <strong className="text-[#E6CFA3]">{order.assignedShipper || riderName}</strong>
                            {' · '}
                            Khoảng cách ~{order.distanceKm} km (Ship {formatVND(order.shippingFee)})
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`tel:${order.customerPhone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 bg-emerald-500 px-4 py-2.5 text-xs font-bold tracking-[0.08em] text-[#05100A] uppercase hover:bg-emerald-400"
                          >
                            <Phone className="h-4 w-4" />
                            Gọi: {order.customerPhone}
                          </a>
                          <button
                            type="button"
                            onClick={() => copyText(order.customerPhone, 'SĐT khách')}
                            className="inline-flex items-center gap-1 border border-white/15 px-3 py-2.5 text-[11px] text-white/80 hover:border-[#C8A464] cursor-pointer"
                            title="Copy số điện thoại"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Delivery Address + Giant Google Maps CTA */}
                      <div className="border border-[#C8A464]/30 bg-black/30 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2 text-sm text-[#F7F3EC]">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A464]" />
                            <span>{order.deliveryAddress}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyText(order.deliveryAddress, 'địa chỉ giao')}
                            className="shrink-0 text-[10px] text-[#C8A464] underline cursor-pointer"
                          >
                            Copy
                          </button>
                        </div>

                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          <a
                            href={buildGoogleMapsDirectionsUrl(
                              shipping.shopAddress,
                              order.deliveryAddress
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-sheen flex items-center justify-center gap-2 bg-[#C8A464] py-3 text-xs font-bold tracking-[0.14em] text-[#060811] uppercase hover:bg-[#E6CFA3]"
                          >
                            <Navigation className="h-4 w-4" />
                            Chỉ Đường Google Maps →
                          </a>
                          <button
                            type="button"
                            onClick={() => setExpandedMapId(mapOpen ? null : order.id)}
                            className="flex items-center justify-center gap-2 border border-white/15 bg-white/[0.04] py-3 text-[11px] font-semibold tracking-[0.12em] text-white/85 uppercase hover:border-[#C8A464] cursor-pointer"
                          >
                            <MapPin className="h-3.5 w-3.5 text-[#C8A464]" />
                            {mapOpen ? 'Ẩn Bản Đồ Xem Trước' : 'Xem Bản Đồ Tại Đây'}
                          </button>
                        </div>

                        {mapOpen && (
                          <iframe
                            title={`Bản đồ giao đơn ${order.id}`}
                            src={buildGoogleMapsEmbedUrl(order.deliveryAddress)}
                            className="mt-3 h-52 w-full border border-white/15"
                            loading="lazy"
                          />
                        )}
                      </div>

                      {/* Cake Checklist (Double-check items before handing over!) */}
                      <div className="border border-white/10 bg-white/[0.02] p-3.5">
                        <p className="text-[10px] font-semibold tracking-[0.16em] text-white/55 uppercase">
                          Kiểm Tra Bánh &amp; Phụ Kiện Trước Khi Giao ({order.items.length} món)
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs">
                          {order.items.map((it, idx) => (
                            <li
                              key={`${order.id}-${idx}`}
                              className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-1.5 last:border-none last:pb-0"
                            >
                              <div>
                                <span className="font-semibold text-[#E6CFA3]">
                                  {it.quantity}× {it.name}
                                </span>
                                <span className="ml-1.5 text-white/55">({it.sizeLabel})</span>
                                {it.inscription && (
                                  <p className="mt-0.5 text-[11px] italic text-amber-200">
                                    Chữ viết trên bánh: “{it.inscription}”
                                  </p>
                                )}
                              </div>
                              <span className="shrink-0 font-mono text-white/75">
                                {formatVND(it.price * it.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {order.note && (
                          <p className="mt-2.5 flex items-start gap-1.5 border-t border-white/10 pt-2 text-[11px] text-amber-200/90">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>Ghi chú: {order.note}</span>
                          </p>
                        )}
                      </div>

                      {/* 1-Tap Quick Status Updates + Complete Delivery Button */}
                      <div className="space-y-3 border-t border-white/10 pt-3">
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_STATUS_NOTES.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => handleSendNote(order.id, preset)}
                              className="border border-white/15 bg-white/[0.03] px-2.5 py-1.5 text-[10px] text-white/75 transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                            >
                              + {preset}
                            </button>
                          ))}
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={draftNote}
                            onChange={(e) =>
                              setCustomNoteMap((prev) => ({ ...prev, [order.id]: e.target.value }))
                            }
                            placeholder="Ghi chú giao hàng (VD: Đã gửi bảo vệ sảnh A, khách đã CK...)"
                            className="min-w-0 flex-1 border border-white/15 bg-black/35 px-3 py-2 text-base text-white placeholder:text-white/35 focus:border-[#C8A464] focus:outline-none md:text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleSendNote(order.id, draftNote)}
                            disabled={!draftNote.trim()}
                            className="inline-flex shrink-0 items-center gap-1 border border-white/15 px-3 py-2 text-[10px] font-semibold tracking-[0.12em] text-white/85 uppercase hover:border-[#C8A464] disabled:opacity-40 cursor-pointer"
                          >
                            <Send className="h-3.5 w-3.5" />
                            Báo Quầy
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleComplete(order.id, isCod, order.total)}
                          className="flex w-full items-center justify-center gap-2 bg-emerald-500 py-3.5 text-xs font-bold tracking-[0.16em] text-[#05120A] uppercase shadow-[0_12px_30px_rgba(16,185,129,0.3)] transition-colors hover:bg-emerald-400 cursor-pointer"
                        >
                          <PackageCheck className="h-4 w-4" />
                          {isCod
                            ? `Xác Nhận Đã Giao & Thu Đủ ${formatVND(order.total)}`
                            : 'Xác Nhận Đã Giao Bánh Thành Công'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        )}

        {/* ================= TAB 2: ORDER POOL (CLAIM TO DELIVER) ================= */}
        {activeTab === 'pool' && (
          <section className="space-y-3.5">
            <p className="text-xs text-white/65">
              Các đơn giao tận nơi đang ở trạng thái <strong>Chờ xác nhận / Đang làm bánh</strong>.
              Khi nhận bánh tại quầy, bấm <strong>Nhận Đơn &amp; Bắt Đầu Giao</strong> để cập nhật
              lên hệ thống cho Quầy &amp; Admin theo dõi.
            </p>

            {poolDeliveries.length === 0 ? (
              <div className="border border-white/10 bg-white/[0.02] p-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400/60" />
                <h2 className="mt-3 font-serif text-2xl">Không Còn Đơn Chờ Giao!</h2>
                <p className="mt-1 text-xs text-white/55">
                  Tất cả đơn giao tận nơi hiện đã được nhận giao hoặc hoàn thành.
                </p>
              </div>
            ) : (
              poolDeliveries.map((order) => (
                <article
                  key={order.id}
                  className="border border-[#C8A464]/30 bg-[#0C101C] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#E6CFA3]">
                          {order.id}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            order.status === 'baking'
                              ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                              : 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                          }`}
                        >
                          {order.status === 'baking' ? 'Bếp Đang Hoàn Thiện' : 'Đơn Mới'}
                        </span>
                        {order.isExpressCold && (
                          <span className="inline-flex items-center gap-1 bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                            <Snowflake className="h-3 w-3" />
                            Thùng Lạnh Hỏa Tốc
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-serif text-xl text-white">
                        {order.customerName} · {order.customerPhone}
                      </h3>
                      <p className="mt-1 flex items-start gap-1.5 text-xs text-white/75">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A464]" />
                        <span>{order.deliveryAddress}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="block text-[10px] text-white/50">
                        {order.paid ? 'Đã CK · Thu 0đ' : 'Thu COD'}
                      </span>
                      <span className="font-serif text-xl text-[#E6CFA3]">
                        {formatVND(order.total)}
                      </span>
                      <span className="block text-[10px] text-white/55">
                        ~{order.distanceKm} km · Ship {formatVND(order.shippingFee)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-white/65">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#C8A464]" />
                      Khung giao: <strong className="text-white">{order.deliverySlot}</strong> (
                      {order.deliveryDate})
                    </span>
                    <span>
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </span>
                  </div>

                  <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                    <a
                      href={buildGoogleMapsDirectionsUrl(
                        shipping.shopAddress,
                        order.deliveryAddress
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 border border-white/15 bg-white/[0.04] py-2.5 text-[11px] font-semibold tracking-[0.12em] text-white/85 uppercase hover:border-[#C8A464]"
                    >
                      <Navigation className="h-3.5 w-3.5 text-[#C8A464]" />
                      Xem Lộ Trình Maps
                    </a>
                    <button
                      type="button"
                      onClick={() => handleClaim(order.id)}
                      className="btn-sheen flex items-center justify-center gap-2 bg-[#9E1B32] py-2.5 text-[11px] font-bold tracking-[0.14em] text-[#FFF8EE] uppercase hover:bg-[#b5223c] cursor-pointer"
                    >
                      <Truck className="h-4 w-4" />
                      Nhận Đơn &amp; Bắt Đầu Giao →
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* ================= TAB 3: HISTORY & COD RECONCILIATION ================= */}
        {activeTab === 'history' && (
          <section className="space-y-4">
            {/* COD Cash Handover Box */}
            <div className="border border-emerald-400/35 bg-emerald-500/[0.07] p-5">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-emerald-300 uppercase">
                <Wallet className="h-4 w-4" />
                Đối Soát Tiền Mặt COD Nộp Về Quầy Thu Ngân
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <span className="block text-[10px] text-white/55">Đơn Giao Xong</span>
                  <span className="font-serif text-2xl text-white">
                    {completedDeliveries.length} đơn
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-emerald-200">
                    Tiền Mặt COD Cần Nộp Quầy
                  </span>
                  <span className="font-serif text-2xl text-emerald-300">
                    {formatVND(codMetrics.completedCashCod)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-white/55">Đơn Đã Chuyển Khoản</span>
                  <span className="font-serif text-2xl text-[#E6CFA3]">
                    {formatVND(codMetrics.completedTransfer)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-white/55">Tổng Phí Ship</span>
                  <span className="font-serif text-2xl text-white">
                    {formatVND(codMetrics.totalShipFees)}
                  </span>
                </div>
              </div>
            </div>

            {completedDeliveries.length === 0 ? (
              <div className="border border-white/10 bg-white/[0.02] p-8 text-center text-xs text-white/55">
                Chưa có đơn giao thành công nào được ghi nhận.
              </div>
            ) : (
              <div className="space-y-2.5">
                {completedDeliveries.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-2 border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-[#E6CFA3]">{order.id}</span>
                        <span className="bg-emerald-500/20 px-2 py-0.5 text-[9px] font-semibold text-emerald-200 uppercase">
                          Đã Giao Xong
                        </span>
                        <span className="text-[10px] text-white/50">
                          {order.paymentMethod === 'cash' ? 'Thu COD' : 'Chuyển khoản'}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-white">
                        {order.customerName} · {order.deliveryAddress}
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/55">
                        Shipper: {order.assignedShipper || 'Nội bộ CACAO'}
                        {order.note ? ` · ${order.note}` : ''}
                      </p>
                    </div>
                    <div className="shrink-0 text-left sm:text-right">
                      <span className="font-serif text-xl text-[#E6CFA3]">
                        {formatVND(order.total)}
                      </span>
                      <span className="block text-[10px] text-white/45">
                        Ship: {formatVND(order.shippingFee)} ({order.distanceKm} km)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default ShipperDashboard;
