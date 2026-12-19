import { useMemo, useState } from 'react';
import {
  ClipboardList,
  CakeSlice,
  Clock,
  LogOut,
  ExternalLink,
  ShieldCheck,
  ChefHat,
  MapPin,
  Navigation,
  Phone,
  Copy,
  CheckCircle2,
  Plus,
  Search,
  Truck,
  Menu,
  X,
  Save,
  Sparkles,
  PhoneCall,
  Database,
  RefreshCw,
} from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAppRoute } from '../../context/RouteContext';
import { formatVND, SHOP_INFO } from '../../data/cakes';
import {
  SHIFT_META,
  SHIPPER_ROSTER,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  detectCurrentShift,
  type OrderStatus,
  type ProductAvailability,
  type ShiftId,
} from '../../data/operationsSeed';

type StaffTab = 'orders' | 'catalog' | 'shifts';

const STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; next?: OrderStatus; nextLabel?: string }
> = {
  pending: {
    label: 'Chờ Xác Nhận',
    badgeClass: 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/45',
    next: 'baking',
    nextLabel: 'Nhận Đơn & Chuyển Bếp',
  },
  baking: {
    label: 'Đang Làm Bánh',
    badgeClass: 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/45',
    next: 'shipping',
    nextLabel: 'Xong Bánh · Giao Shipper',
  },
  shipping: {
    label: 'Đang Giao Hàng',
    badgeClass: 'bg-purple-500/20 text-purple-200 ring-1 ring-purple-400/45',
    next: 'completed',
    nextLabel: 'Xác Nhận Đã Giao Xong',
  },
  completed: {
    label: 'Hoàn Thành',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/45',
  },
  cancelled: {
    label: 'Đã Hủy',
    badgeClass: 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/45',
  },
};

const AVAILABILITY_LABELS: Record<ProductAvailability, { label: string; cls: string }> = {
  available: {
    label: 'Đang Bán',
    cls: 'bg-emerald-500/18 text-emerald-200 ring-1 ring-emerald-400/40',
  },
  low_stock: {
    label: 'Sắp Hết',
    cls: 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/45',
  },
  baking: {
    label: 'Đang Nướng Mẻ Mới',
    cls: 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/45',
  },
  sold_out: {
    label: 'Tạm Hết Web',
    cls: 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/45',
  },
};

export function StaffDashboard() {
  const {
    storageMode,
    syncing,
    refreshPortalData,
    portalUser,
    logoutPortal,
    products,
    updateProduct,
    addNewProduct,
    orders,
    createOrder,
    updateOrderStatus,
    updateOrderDispatch,
    shipping,
    calculateShippingFee,
    shiftHandovers,
    recordShiftHandover,
  } = useOperations();
  const { navigate } = useAppRoute();

  const [activeTab, setActiveTab] = useState<StaffTab>('orders');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // --- TAB 1: ORDERS & GOOGLE MAPS DISPATCH ---
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id ?? '');
  const [addressDraft, setAddressDraft] = useState<string>('');
  const [kmDraft, setKmDraft] = useState<number>(3);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);

  // Quick Zalo / Hotline Delivery Order Modal (only for phone/Zalo dispatch — counter uses physical POS)
  const [showZaloModal, setShowZaloModal] = useState(false);
  const [zaloName, setZaloName] = useState('');
  const [zaloPhone, setZaloPhone] = useState('');
  const [zaloProductId, setZaloProductId] = useState(products[0]?.id ?? '');
  const [zaloQty, setZaloQty] = useState(1);
  const [zaloInscription, setZaloInscription] = useState('');
  const [zaloAddress, setZaloAddress] = useState('');
  const [zaloKm, setZaloKm] = useState(3.5);
  const [zaloExpress, setZaloExpress] = useState(false);
  const [zaloPaid, setZaloPaid] = useState(false);

  // --- TAB 2: CATALOG EDITOR ---
  const [catSearch, setCatSearch] = useState('');
  const [catLine, setCatLine] = useState<'all' | 'cake' | 'bakery'>('all');
  const [showNewCakeForm, setShowNewCakeForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSub, setNewSub] = useState('');
  const [newLine, setNewLine] = useState<'cake' | 'bakery'>('cake');
  const [newPrice, setNewPrice] = useState('350000');
  const [newStock, setNewStock] = useState('10');

  // --- TAB 3: SHIFT ANALYTICS ---
  const [selectedShift, setSelectedShift] = useState<ShiftId>(() => detectCurrentShift());
  const [posCounterInput, setPosCounterInput] = useState('');
  const [handoverNote, setHandoverNote] = useState('');

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 3000);
  };

  // Orders computed
  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? filteredOrders[0] ?? orders[0] ?? null,
    [orders, selectedOrderId, filteredOrders]
  );

  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === 'pending' || o.status === 'baking').length,
    [orders]
  );

  const selectOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setEditingOrderId(null);
  };

  const startEditAddress = () => {
    if (!activeOrder) return;
    setEditingOrderId(activeOrder.id);
    setAddressDraft(activeOrder.deliveryAddress);
    setKmDraft(activeOrder.distanceKm || 3);
  };

  const saveOrderAddress = () => {
    if (!activeOrder) return;
    const newFee = calculateShippingFee(kmDraft, activeOrder.subtotal, activeOrder.isExpressCold);
    const newTotal = Math.max(0, activeOrder.subtotal - activeOrder.discount + newFee);
    updateOrderDispatch(activeOrder.id, {
      deliveryAddress: addressDraft.trim() || activeOrder.deliveryAddress,
      distanceKm: kmDraft,
      shippingFee: newFee,
      total: newTotal,
    });
    setEditingOrderId(null);
    notify('Đã cập nhật địa chỉ giao hàng, bản đồ Google Maps & phí ship!');
  };

  const copyDispatchInfo = () => {
    if (!activeOrder) return;
    const text = `[${activeOrder.id}] ${activeOrder.customerName} - ${activeOrder.customerPhone}\nĐịa chỉ: ${activeOrder.deliveryAddress}\nThu hộ: ${
      activeOrder.paid ? '0đ (Đã thanh toán)' : formatVND(activeOrder.total)
    }`;
    navigator.clipboard?.writeText(text).catch(() => {});
    notify('Đã sao chép địa chỉ & SĐT cho Shipper!');
  };

  const handleCreateZaloOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === zaloProductId) ?? products[0];
    if (!prod || !zaloPhone.trim() || !zaloAddress.trim()) return;
    const sub = prod.startingPrice * Math.max(1, zaloQty);
    const shipFee = calculateShippingFee(zaloKm, sub, zaloExpress);
    const created = createOrder({
      deliveryDate: new Date().toISOString().slice(0, 10),
      deliverySlot: SHIFT_META[detectCurrentShift()].timeRange,
      channel: 'zalo_hotline',
      status: 'pending',
      paymentMethod: zaloPaid ? 'transfer' : 'cash',
      paid: zaloPaid,
      customerName: zaloName.trim() || 'Khách Đặt Zalo/Hotline',
      customerPhone: zaloPhone.trim(),
      deliveryType: 'delivery',
      deliveryAddress: zaloAddress.trim(),
      distanceKm: zaloKm,
      isExpressCold: zaloExpress,
      items: [
        {
          productId: prod.id,
          name: prod.name,
          sizeLabel: prod.servings[0]
            ? `${prod.servings[0].label} · ${prod.servings[0].guests}`
            : 'Tiêu chuẩn',
          price: prod.startingPrice,
          quantity: Math.max(1, zaloQty),
          inscription: zaloInscription.trim() || undefined,
          image: prod.image,
        },
      ],
      subtotal: sub,
      discount: 0,
      shippingFee: shipFee,
      total: sub + shipFee,
      handledBy: portalUser?.name ?? 'Nhân viên trực Online',
    });

    setSelectedOrderId(created.id);
    setShowZaloModal(false);
    setZaloName('');
    setZaloPhone('');
    setZaloInscription('');
    setZaloAddress('');
    setZaloQty(1);
    notify(`Đã tiếp nhận đơn giao Zalo/Hotline ${created.id} — sẵn sàng điều phối Google Maps!`);
  };

  // Catalog filtered
  const filteredCatalog = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (catLine !== 'all' && p.line !== catLine) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    });
  }, [products, catSearch, catLine]);

  const handleAddNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const priceNum = Math.max(10000, Number(newPrice) || 250000);
    const id = `custom-${Date.now()}`;
    addNewProduct(
      {
        id,
        name: newName.trim(),
        subtitle: newSub.trim() || 'Món bánh tươi mới ra lò nhà CACAO',
        category: newLine === 'cake' ? 'Bánh Kem Tạo Hình' : 'Bánh Mỳ Tươi',
        line: newLine,
        startingPrice: priceNum,
        image:
          newLine === 'cake'
            ? '/images/cacao/cake-hoa-hong.jpg'
            : '/images/cacao/bread-hoa-cuc.png',
        description:
          newSub.trim() ||
          'Sản phẩm làm tươi thủ công theo mẻ trong ngày tại bếp Tiệm Bánh CACAO.',
        story: 'Thêm trực tiếp từ bảng hiệu chỉnh thực đơn Web của nhân viên.',
        rating: 5.0,
        reviewCount: 1,
        servings: [
          {
            label: newLine === 'cake' ? 'Size 16cm' : 'Phần tiêu chuẩn',
            guests: '4–6 người',
            priceDelta: 0,
          },
          {
            label: newLine === 'cake' ? 'Size 20cm' : 'Set hộp lớn',
            guests: '8–12 người',
            priceDelta: 90000,
          },
        ],
        tastingNotes: ['Làm mới trong ngày', 'Ít ngọt thanh', 'Thủ công 100%'],
        flavorProfile: {
          'Độ ngọt': 60,
          'Độ béo mịn': 78,
          'Hương vị đậm': 82,
          'Độ mềm xốp': 90,
        },
        allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
        badge: 'Món Mới Hôm Nay',
        allowInscription: newLine === 'cake',
      },
      Number(newStock) || 10
    );
    setNewName('');
    setNewSub('');
    setShowNewCakeForm(false);
    notify('Đã thêm món bánh mới — hiển thị ngay ngoài trang khách hàng!');
  };

  // Shift analytics computed (Pure Online + Zalo/Hotline orders; physical POS handled at counter)
  const shiftMetrics = useMemo(() => {
    const build = (s: ShiftId) => {
      const list = orders.filter((o) => o.shift === s && o.status !== 'cancelled');
      const revenue = list.reduce((acc, o) => acc + o.total, 0);
      const codCash = list
        .filter((o) => o.paymentMethod === 'cash')
        .reduce((acc, o) => acc + o.total, 0);
      const transfer = list
        .filter((o) => o.paymentMethod === 'transfer' || o.paymentMethod === 'card')
        .reduce((acc, o) => acc + o.total, 0);
      const shipFees = list.reduce((acc, o) => acc + o.shippingFee, 0);
      const webCount = list.filter((o) => o.channel === 'online').length;
      const zaloCount = list.filter((o) => o.channel === 'zalo_hotline').length;
      const completedCount = list.filter((o) => o.status === 'completed').length;
      return {
        orders: list,
        revenue,
        codCash,
        transfer,
        shipFees,
        webCount,
        zaloCount,
        completedCount,
      };
    };
    return {
      morning: build('morning'),
      afternoon: build('afternoon'),
      evening: build('evening'),
    };
  }, [orders]);

  const currentShiftStats = shiftMetrics[selectedShift];
  const currentLiveShift = detectCurrentShift();

  const handleCloseShift = (e: React.FormEvent) => {
    e.preventDefault();
    const posRev = Math.max(0, Number(posCounterInput) || 0);
    recordShiftHandover({
      date: new Date().toISOString().slice(0, 10),
      shift: selectedShift,
      staffName: portalUser?.name ?? SHIFT_META[selectedShift].lead,
      orderCount: currentShiftStats.orders.length,
      revenue: currentShiftStats.revenue,
      cashCollected: currentShiftStats.codCash,
      transferCollected: currentShiftStats.transfer,
      posCounterRevenue: posRev > 0 ? posRev : undefined,
      note:
        handoverNote.trim() ||
        'Đã hoàn tất đối chiếu đơn Online & kiểm tra tồn bánh hiển thị trên Website.',
    });
    setHandoverNote('');
    setPosCounterInput('');
    notify(`Đã chốt sổ ${SHIFT_META[selectedShift].label} thành công!`);
  };

  const navItems: { id: StaffTab; label: string; icon: typeof ClipboardList; badge?: string }[] = [
    {
      id: 'orders',
      label: 'Đơn Online & Ship Maps',
      icon: ClipboardList,
      badge: pendingCount > 0 ? String(pendingCount) : undefined,
    },
    { id: 'catalog', label: 'Hiệu Chỉnh Thực Đơn Web', icon: CakeSlice },
    { id: 'shifts', label: 'Thống Kê & Chốt Ca Online', icon: Clock },
  ];

  return (
    <div className="flex min-h-screen bg-[#080609] text-[#F7F3EC]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between border-r border-[#C8A464]/20 bg-[#100A0E] px-5 py-6 lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ff6b84]/50 bg-[#9E1B32]/25 text-[#FFD5DC]">
              <ChefHat className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm tracking-[0.16em] uppercase">
                {SHOP_INFO.name}
              </p>
              <p className="text-[9px] tracking-[0.22em] text-[#E6CFA3] uppercase">
                Staff Online &amp; Delivery
              </p>
            </div>
          </div>

          <nav className="mt-6 space-y-1.5" aria-label="Menu vận hành nhân viên">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs transition-all cursor-pointer ${
                    active
                      ? 'border-l-2 border-[#ff6b84] bg-gradient-to-r from-[#9E1B32]/30 to-transparent font-semibold text-[#FFF8EE]'
                      : 'text-white/65 hover:bg-white/[0.03] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="rounded-full bg-[#9E1B32] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Shift Indicator Card */}
          <div className="mt-7 border border-[#C8A464]/25 bg-white/[0.025] p-3.5 text-xs">
            <p className="text-[9px] tracking-[0.2em] text-[#C8A464] uppercase">
              Ca Trực Online Hiện Tại
            </p>
            <p className="mt-1 font-serif text-lg text-[#F7F3EC]">
              {SHIFT_META[currentLiveShift].label} · {SHIFT_META[currentLiveShift].timeRange}
            </p>
            <p className="mt-0.5 text-[10px] text-white/55">
              Đơn Online ca này:{' '}
              <strong className="text-[#E6CFA3]">
                {formatVND(shiftMetrics[currentLiveShift].revenue)}
              </strong>
            </p>
            <p className="mt-2 border-t border-white/10 pt-2 text-[10px] leading-relaxed text-white/45">
              Khách mua trực tiếp tại tiệm tính tiền bằng máy POS quầy như bình thường.
            </p>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-white/10 pt-5">
          <div className="border border-white/10 bg-white/[0.025] px-3.5 py-2.5">
            <p className="text-xs font-medium text-[#F7F3EC]">{portalUser?.name}</p>
            <p className="text-[10px] text-[#E6CFA3]">{portalUser?.title}</p>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => navigate('/shipper')}
              className="flex items-center justify-center gap-1 border border-sky-400/35 bg-sky-500/10 py-2 text-[10px] tracking-[0.1em] text-sky-200 uppercase transition-colors hover:bg-sky-500/25 cursor-pointer"
            >
              <Truck className="h-3.5 w-3.5" />
              Shipper
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="flex items-center justify-center gap-1 border border-white/12 bg-white/[0.03] py-2 text-[10px] tracking-[0.1em] text-white/80 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center justify-center gap-1 border border-white/12 bg-white/[0.03] py-2 text-[10px] tracking-[0.1em] text-white/80 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Web
            </button>
          </div>
          <button
            type="button"
            onClick={logoutPortal}
            className="flex w-full items-center justify-center gap-2 border border-rose-500/30 bg-rose-500/10 py-2 text-[10px] font-medium tracking-[0.16em] text-rose-200 uppercase transition-colors hover:bg-rose-500/20 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng Xuất
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col justify-between border-r border-[#C8A464]/30 bg-[#100A0E] p-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-display text-sm tracking-[0.16em] text-[#E6CFA3] uppercase">
                  CACAO STAFF
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15"
                  aria-label="Đóng menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-xs ${
                        activeTab === item.id
                          ? 'bg-[#9E1B32]/30 font-semibold text-white'
                          : 'text-white/70'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-[#9E1B32] px-2 py-0.5 text-[9px] text-white">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => navigate('/shipper')}
                  className="border border-sky-400/35 bg-sky-500/12 py-2 text-[10px] uppercase text-sky-200"
                >
                  Shipper
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="border border-white/15 py-2 text-[10px] uppercase text-white/80"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="border border-white/15 py-2 text-[10px] uppercase text-white/80"
                >
                  Web
                </button>
              </div>
              <button
                type="button"
                onClick={logoutPortal}
                className="w-full border border-rose-500/35 bg-rose-500/10 py-2 text-[10px] uppercase text-rose-200"
              >
                Đăng Xuất
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-[#080609]/92 px-4 py-3.5 backdrop-blur-xl sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center border border-white/15 text-white lg:hidden"
              aria-label="Mở menu nhân viên"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[9px] tracking-[0.22em] text-[#E6CFA3] uppercase">
                Cổng Nhân Viên · Đơn Online, Giao Hàng Google Maps &amp; Bếp Web
              </p>
              <h1 className="truncate font-serif text-xl font-normal sm:text-2xl">
                {navItems.find((i) => i.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshPortalData()}
              title={
                storageMode === 'supabase'
                  ? 'Đang kết nối bảo mật Supabase (Server-only · Zero F12). Bấm để làm mới đơn.'
                  : 'Chế độ tạm (chưa cấu hình biến kết nối DB bảo mật trên Vercel Dashboard).'
              }
              className={`hidden items-center gap-1.5 border px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer md:inline-flex ${
                storageMode === 'supabase'
                  ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/20'
                  : 'border-amber-400/40 bg-amber-500/12 text-amber-200 hover:bg-amber-500/20'
              }`}
            >
              <Database className="h-3 w-3" />
              <span>{storageMode === 'supabase' ? 'Supabase LIVE' : 'Chờ Env DB'}</span>
              <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('orders');
                setShowZaloModal(true);
              }}
              className="inline-flex items-center gap-1.5 bg-[#9E1B32] px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Nhận Đơn Zalo/Hotline</span>
              <span className="sm:hidden">Đơn Zalo</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/80 uppercase hover:border-[#C8A464] cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Web Khách</span>
            </button>
          </div>
        </header>

        {toastMsg && (
          <div className="fixed right-4 bottom-4 z-50 flex items-center gap-2 border border-[#C8A464]/60 bg-[#120B10]/95 px-4 py-3 text-xs text-[#E6CFA3] shadow-2xl backdrop-blur-xl">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Quick Modal: Log Zalo/Hotline Delivery Order into Dispatch Queue */}
        {showZaloModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowZaloModal(false)}
            />
            <form
              onSubmit={handleCreateZaloOrder}
              className="relative z-10 max-h-[92dvh] w-full max-w-lg space-y-4 overflow-y-auto border border-[#C8A464]/35 bg-[#120A0F] p-5 shadow-2xl sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-[9px] tracking-[0.2em] text-[#C8A464] uppercase">
                    Ghi Đơn Giao Nhận Từ Zalo / Điện Thoại
                  </p>
                  <h2 className="font-serif text-2xl">Tiếp Nhận Đơn Giao Mới</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowZaloModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/75"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-white/55 uppercase">Tên Khách</label>
                  <input
                    type="text"
                    value={zaloName}
                    onChange={(e) => setZaloName(e.target.value)}
                    placeholder="VD: Chị Lan (Zalo)"
                    className="mt-1 w-full border border-white/15 bg-black/35 px-3 py-2 text-base text-white md:text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-white/55 uppercase">SĐT Khách *</label>
                  <input
                    type="tel"
                    required
                    value={zaloPhone}
                    onChange={(e) => setZaloPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="mt-1 w-full border border-white/15 bg-black/35 px-3 py-2 text-base text-white md:text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-9">
                  <label className="block text-[10px] text-white/55 uppercase">Chọn Bánh</label>
                  <select
                    value={zaloProductId}
                    onChange={(e) => setZaloProductId(e.target.value)}
                    className="mt-1 w-full border border-white/15 bg-[#120A0F] px-3 py-2 text-base text-white md:text-xs"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({formatVND(p.startingPrice)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-3">
                  <label className="block text-[10px] text-white/55 uppercase">SL</label>
                  <input
                    type="number"
                    min={1}
                    value={zaloQty}
                    onChange={(e) => setZaloQty(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1 w-full border border-white/15 bg-black/35 px-3 py-2 text-center text-base text-white md:text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-white/55 uppercase">
                  Chữ Chúc Viết Lên Bánh
                </label>
                <input
                  type="text"
                  value={zaloInscription}
                  onChange={(e) => setZaloInscription(e.target.value)}
                  placeholder="VD: Happy Birthday Mẹ Yêu..."
                  className="mt-1 w-full border border-white/15 bg-black/35 px-3 py-2 text-base text-white md:text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#E6CFA3] uppercase">
                  Địa Chỉ Giao Hàng (Tự ghim Google Maps) *
                </label>
                <input
                  type="text"
                  required
                  value={zaloAddress}
                  onChange={(e) => setZaloAddress(e.target.value)}
                  placeholder="Số nhà, đường, phường, quận..."
                  className="mt-1 w-full border border-white/15 bg-black/35 px-3 py-2 text-base text-white md:text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <label className="flex items-center gap-2 text-white/75">
                  Khoảng cách (km):
                  <input
                    type="number"
                    step={0.5}
                    min={0.5}
                    value={zaloKm}
                    onChange={(e) => setZaloKm(Number(e.target.value) || 1)}
                    className="w-16 border border-white/15 bg-black/35 px-2 py-1 text-center text-base text-[#E6CFA3] md:text-xs"
                  />
                </label>
                <label className="flex items-center gap-2 text-white/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={zaloExpress}
                    onChange={(e) => setZaloExpress(e.target.checked)}
                    className="accent-[#9E1B32]"
                  />
                  Hỏa tốc lạnh (+{formatVND(shipping.expressColdSurcharge)})
                </label>
                <label className="flex items-center gap-2 text-white/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={zaloPaid}
                    onChange={(e) => setZaloPaid(e.target.checked)}
                    className="accent-[#C8A464]"
                  />
                  Đã CK trước
                </label>
              </div>

              <button
                type="submit"
                className="btn-sheen w-full bg-[#9E1B32] py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
              >
                Đưa Vào Hàng Đợi Giao Hàng
              </button>
            </form>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-8">
          {/* ================= TAB 1: ORDERS & GOOGLE MAPS DISPATCH ================= */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              {/* Status Filter Tabs */}
              <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1">
                {(
                  [
                    { id: 'all', label: `Tất Cả (${orders.length})` },
                    {
                      id: 'pending',
                      label: `Chờ Nhận (${orders.filter((o) => o.status === 'pending').length})`,
                    },
                    {
                      id: 'baking',
                      label: `Đang Làm (${orders.filter((o) => o.status === 'baking').length})`,
                    },
                    {
                      id: 'shipping',
                      label: `Đang Ship (${orders.filter((o) => o.status === 'shipping').length})`,
                    },
                    {
                      id: 'completed',
                      label: `Hoàn Thành (${orders.filter((o) => o.status === 'completed').length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`shrink-0 px-3.5 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase transition-all cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-[#9E1B32] text-white'
                        : 'border border-white/15 bg-white/[0.025] text-white/65 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                {/* Left: Live Order Queue */}
                <div className="space-y-3 xl:col-span-5">
                  {filteredOrders.map((order) => {
                    const selected = activeOrder?.id === order.id;
                    const meta = STATUS_META[order.status];
                    return (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => selectOrder(order.id)}
                        className={`block w-full border p-4 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[#C8A464] bg-gradient-to-r from-[#C8A464]/14 to-white/[0.03] shadow-lg'
                            : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#E6CFA3]">
                              {order.id}
                            </span>
                            <span className="border border-white/15 px-1.5 py-0.5 text-[9px] text-white/65 uppercase">
                              {SHIFT_META[order.shift].label}
                            </span>
                            <span className="text-[9px] text-white/45 uppercase">
                              {order.channel === 'zalo_hotline' ? 'Zalo/Call' : 'Web'}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 text-[9px] font-semibold uppercase ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-baseline justify-between gap-2">
                          <p className="font-medium text-white">
                            {order.customerName}{' '}
                            <span className="text-xs font-normal text-white/55">
                              · {order.customerPhone}
                            </span>
                          </p>
                          <span className="font-serif text-lg text-[#E6CFA3]">
                            {formatVND(order.total)}
                          </span>
                        </div>

                        <p className="mt-1 line-clamp-1 text-[11px] text-white/65">
                          {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </p>

                        <div className="mt-2 flex items-center justify-between text-[10px] text-white/50">
                          <span className="flex items-center gap-1 truncate pr-2">
                            <MapPin className="h-3 w-3 shrink-0 text-[#C8A464]" />
                            <span className="truncate">{order.deliveryAddress}</span>
                          </span>
                          <span className="shrink-0 font-mono">{order.deliverySlot}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right: Selected Order Detail + Live Google Maps Dispatch */}
                <div className="xl:col-span-7">
                  {activeOrder ? (
                    <div className="space-y-5 border border-[#C8A464]/30 bg-white/[0.025] p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-[#E6CFA3]">
                              {activeOrder.id}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                STATUS_META[activeOrder.status].badgeClass
                              }`}
                            >
                              {STATUS_META[activeOrder.status].label}
                            </span>
                            <span
                              className={`px-2 py-0.5 text-[9px] uppercase ${
                                activeOrder.paid
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-amber-500/15 text-amber-200'
                              }`}
                            >
                              {activeOrder.paid ? 'Đã Thanh Toán' : 'Thu COD Khi Giao'}
                            </span>
                          </div>
                          <h2 className="mt-1.5 font-serif text-2xl">
                            {activeOrder.customerName}
                          </h2>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-white/65">
                            <a
                              href={`tel:${activeOrder.customerPhone.replace(/\s+/g, '')}`}
                              className="inline-flex items-center gap-1 text-[#E6CFA3] hover:underline"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              {activeOrder.customerPhone}
                            </a>
                            <span>·</span>
                            <span>
                              Giao: {activeOrder.deliveryDate} ({activeOrder.deliverySlot})
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {STATUS_META[activeOrder.status].next && (
                            <button
                              type="button"
                              onClick={() => {
                                const nextSt = STATUS_META[activeOrder.status].next!;
                                updateOrderStatus(activeOrder.id, nextSt);
                                notify(`Đơn ${activeOrder.id} → ${STATUS_META[nextSt].label}!`);
                              }}
                              className="btn-sheen bg-[#9E1B32] px-4 py-2 text-[10px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
                            >
                              {STATUS_META[activeOrder.status].nextLabel}
                            </button>
                          )}
                          {!activeOrder.paid && activeOrder.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateOrderDispatch(activeOrder.id, { paid: true });
                                notify(`Đã xác nhận thu tiền đơn ${activeOrder.id}`);
                              }}
                              className="border border-emerald-400/45 bg-emerald-500/15 px-3 py-2 text-[10px] font-semibold tracking-[0.12em] text-emerald-200 uppercase cursor-pointer"
                            >
                              Đánh Dấu Đã Thu
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Order Items + Inscriptions */}
                      <div className="space-y-2">
                        <p className="text-[10px] tracking-[0.18em] text-[#C8A464] uppercase">
                          Chi Tiết Bánh Cần Chuẩn Bị
                        </p>
                        {activeOrder.items.map((item, idx) => (
                          <div
                            key={`${item.productId}-${idx}`}
                            className="flex items-start justify-between gap-3 border border-white/8 bg-black/25 px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <p className="font-medium text-white">
                                <span className="font-mono text-[#E6CFA3]">{item.quantity}x</span>{' '}
                                {item.name}
                              </p>
                              <p className="text-[11px] text-white/50">{item.sizeLabel}</p>
                              {item.inscription && (
                                <p className="mt-1 inline-block border border-[#C8A464]/45 bg-[#C8A464]/12 px-2 py-0.5 text-[11px] italic text-[#E6CFA3]">
                                  Chữ viết lên bánh: “{item.inscription}”
                                </p>
                              )}
                            </div>
                            <span className="shrink-0 font-serif text-base text-[#E6CFA3]">
                              {formatVND(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}

                        {activeOrder.note && (
                          <p className="border-l-2 border-amber-400 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
                            Ghi chú khách: {activeOrder.note}
                          </p>
                        )}
                      </div>

                      {/* Google Maps Delivery & Shipper Assignment Block */}
                      <div className="space-y-3 border border-[#C8A464]/30 bg-[#0D0A10] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#E6CFA3] uppercase">
                            <Truck className="h-3.5 w-3.5 text-[#C8A464]" />
                            Điều Phối Giao Hàng &amp; Google Maps
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={copyDispatchInfo}
                              className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 text-[10px] text-white/80 hover:border-[#C8A464] cursor-pointer"
                            >
                              <Copy className="h-3 w-3" />
                              Copy
                            </button>
                            {editingOrderId !== activeOrder.id && (
                              <button
                                type="button"
                                onClick={startEditAddress}
                                className="border border-[#C8A464]/40 px-2.5 py-1 text-[10px] text-[#E6CFA3] hover:bg-[#C8A464]/15 cursor-pointer"
                              >
                                Sửa Địa Chỉ / Km
                              </button>
                            )}
                          </div>
                        </div>

                        {editingOrderId === activeOrder.id ? (
                          <div className="space-y-3 border border-white/12 bg-black/35 p-3">
                            <div>
                              <label className="block text-[10px] text-white/55 uppercase">
                                Địa Chỉ Nhận Bánh (Tự áp Google Maps)
                              </label>
                              <input
                                type="text"
                                value={addressDraft}
                                onChange={(e) => setAddressDraft(e.target.value)}
                                className="mt-1 w-full border border-white/15 bg-white/[0.05] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                              />
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="text-white/60">Khoảng cách:</span>
                                <input
                                  type="number"
                                  step={0.5}
                                  min={0}
                                  value={kmDraft}
                                  onChange={(e) => setKmDraft(Number(e.target.value) || 0)}
                                  className="w-20 border border-white/15 bg-white/[0.05] px-2 py-1 text-center text-base text-[#E6CFA3] md:text-xs"
                                />
                                <span className="text-white/60">km</span>
                              </div>
                              <button
                                type="button"
                                onClick={saveOrderAddress}
                                className="inline-flex items-center gap-1.5 bg-[#9E1B32] px-3.5 py-1.5 text-[10px] font-semibold text-white uppercase cursor-pointer"
                              >
                                <Save className="h-3.5 w-3.5" />
                                Lưu &amp; Tính Lại Ship
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingOrderId(null)}
                                className="text-[10px] text-white/55 uppercase cursor-pointer"
                              >
                                Hủy
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-white/80">
                            <p className="flex items-start gap-2">
                              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9E1B32]" />
                              <span>{activeOrder.deliveryAddress}</span>
                            </p>
                            <p className="mt-1 text-[11px] text-white/50">
                              Khoảng cách ước tính: <strong>{activeOrder.distanceKm} km</strong> ·
                              Phí ship:{' '}
                              <strong className="text-[#E6CFA3]">
                                {formatVND(activeOrder.shippingFee)}
                              </strong>
                              {activeOrder.isExpressCold && ' (Giao hỏa tốc thùng lạnh)'}
                            </p>
                          </div>
                        )}

                        {/* Shipper selector + Open Google Maps Directions */}
                        <div className="grid gap-3 sm:grid-cols-12">
                          <div className="sm:col-span-7">
                            <label className="block text-[9px] tracking-[0.16em] text-white/50 uppercase">
                              Phân Công Shipper
                            </label>
                            <select
                              value={activeOrder.assignedShipper ?? ''}
                              onChange={(e) => {
                                updateOrderDispatch(activeOrder.id, {
                                  assignedShipper: e.target.value || undefined,
                                });
                                notify(`Đã gán shipper: ${e.target.value}`);
                              }}
                              className="mt-1 w-full border border-white/15 bg-[#120D16] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                            >
                              <option value="">-- Chọn Shipper giao bánh --</option>
                              {SHIPPER_ROSTER.map((sp) => (
                                <option key={sp} value={sp}>
                                  {sp}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex items-end sm:col-span-5">
                            <a
                              href={buildGoogleMapsDirectionsUrl(
                                shipping.shopAddress,
                                activeOrder.deliveryAddress
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex w-full items-center justify-center gap-2 border border-[#C8A464]/55 bg-[#C8A464]/15 py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#E6CFA3] uppercase transition-colors hover:bg-[#C8A464] hover:text-[#060811]"
                            >
                              <Navigation className="h-3.5 w-3.5" />
                              Chỉ Đường Google Maps
                            </a>
                          </div>
                        </div>

                        {/* Embedded Live Google Map Preview */}
                        {activeOrder.deliveryType === 'delivery' && (
                          <div className="overflow-hidden border border-white/12 bg-black">
                            <iframe
                              title={`Bản đồ giao hàng ${activeOrder.id}`}
                              src={buildGoogleMapsEmbedUrl(activeOrder.deliveryAddress)}
                              className="h-52 w-full border-0 sm:h-60"
                              loading="lazy"
                              referrerPolicy="no-referrer-when-downgrade"
                            />
                          </div>
                        )}
                      </div>

                      {/* Financial Summary */}
                      <div className="space-y-1.5 border-t border-white/10 pt-3 text-xs">
                        <div className="flex justify-between text-white/65">
                          <span>Tạm tính món</span>
                          <span>{formatVND(activeOrder.subtotal)}</span>
                        </div>
                        {activeOrder.discount > 0 && (
                          <div className="flex justify-between text-emerald-300">
                            <span>Ưu đãi ({activeOrder.promoCode})</span>
                            <span>-{formatVND(activeOrder.discount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-white/65">
                          <span>Phí ship hàng</span>
                          <span>{formatVND(activeOrder.shippingFee)}</span>
                        </div>
                        <div className="flex items-baseline justify-between border-t border-white/10 pt-2">
                          <span className="text-[11px] font-semibold tracking-[0.14em] uppercase">
                            Tổng Hóa Đơn
                          </span>
                          <span className="font-serif text-2xl text-[#E6CFA3]">
                            {formatVND(activeOrder.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="border border-white/10 p-10 text-center text-sm text-white/55">
                      Chưa có đơn hàng trong bộ lọc này.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: WEB CAKE & MENU EDITOR ================= */}
          {activeTab === 'catalog' && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 flex-wrap gap-2">
                  <div className="relative min-w-[220px] flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      value={catSearch}
                      onChange={(e) => setCatSearch(e.target.value)}
                      placeholder="Tìm món bánh cần chỉnh giá / bật tắt tồn Web..."
                      className="w-full border border-white/15 bg-white/[0.04] py-2 pr-3 pl-9 text-base text-white md:text-xs"
                    />
                  </div>
                  {(
                    [
                      { id: 'all', label: 'Tất Cả' },
                      { id: 'cake', label: 'Bánh Kem' },
                      { id: 'bakery', label: 'Bánh Nướng' },
                    ] as const
                  ).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setCatLine(l.id)}
                      className={`px-3 py-2 text-[10px] font-semibold uppercase cursor-pointer ${
                        catLine === l.id
                          ? 'bg-[#C8A464] text-[#060811]'
                          : 'border border-white/15 text-white/70'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowNewCakeForm((v) => !v)}
                  className="inline-flex items-center justify-center gap-1.5 bg-[#9E1B32] px-4 py-2.5 text-[10px] font-semibold tracking-[0.16em] text-white uppercase cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm Món Bánh Mới
                </button>
              </div>

              {showNewCakeForm && (
                <form
                  onSubmit={handleAddNewProduct}
                  className="grid gap-3 border border-[#C8A464]/45 bg-[#140C12] p-4 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Tên món bánh mới *"
                    className="border border-white/15 bg-black/35 px-3 py-2 text-base text-white sm:col-span-3 md:text-xs"
                  />
                  <input
                    type="text"
                    value={newSub}
                    onChange={(e) => setNewSub(e.target.value)}
                    placeholder="Mô tả ngắn vị bánh..."
                    className="border border-white/15 bg-black/35 px-3 py-2 text-base text-white sm:col-span-3 md:text-xs"
                  />
                  <select
                    value={newLine}
                    onChange={(e) => setNewLine(e.target.value as 'cake' | 'bakery')}
                    className="border border-white/15 bg-[#120B10] px-2.5 py-2 text-base text-white sm:col-span-2 md:text-xs"
                  >
                    <option value="cake">Bánh Kem</option>
                    <option value="bakery">Bánh Nướng</option>
                  </select>
                  <input
                    type="number"
                    step={5000}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="Giá VNĐ"
                    className="border border-white/15 bg-black/35 px-3 py-2 text-base text-[#E6CFA3] sm:col-span-2 md:text-xs"
                  />
                  <input
                    type="number"
                    min={1}
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    placeholder="SL ngày"
                    title="Số lượng bán trong ngày"
                    className="border border-white/15 bg-black/35 px-2.5 py-2 text-center text-base text-white sm:col-span-1 md:text-xs"
                  />
                  <button
                    type="submit"
                    className="bg-[#C8A464] py-2 text-[10px] font-bold text-[#060811] uppercase sm:col-span-1 cursor-pointer"
                  >
                    Lưu
                  </button>
                </form>
              )}

              <p className="flex items-center gap-1.5 text-xs text-[#E6CFA3]/80">
                <Sparkles className="h-3.5 w-3.5 text-[#C8A464]" />
                Khi quầy bán hết bánh trên máy POS, nhân viên bấm chuyển sang <strong>Tạm Hết Web</strong> tại đây để khách Online không đặt nhầm.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                {filteredCatalog.map((item) => {
                  const avail = AVAILABILITY_LABELS[item.availability];
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 border border-white/12 bg-white/[0.025] p-4 sm:flex-row"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-24 w-24 shrink-0 object-cover ring-1 ring-white/12"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate font-serif text-lg text-white">{item.name}</h3>
                            <p className="text-[10px] text-white/50">{item.category}</p>
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 text-[9px] font-semibold uppercase ${avail.cls}`}
                          >
                            {avail.label}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[9px] text-white/45 uppercase">
                              Giá Bán Web (VNĐ)
                            </label>
                            <input
                              type="number"
                              step={5000}
                              value={item.startingPrice}
                              onChange={(e) =>
                                updateProduct(item.id, {
                                  startingPrice: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="mt-1 w-full border border-white/15 bg-black/35 px-2.5 py-1.5 font-mono text-base text-[#E6CFA3] md:text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] text-white/45 uppercase">
                              SL Mở Bán Online
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={item.dailyStock}
                              onChange={(e) => {
                                const qty = Math.max(0, Number(e.target.value) || 0);
                                updateProduct(item.id, {
                                  dailyStock: qty,
                                  availability:
                                    qty === 0
                                      ? 'sold_out'
                                      : item.availability === 'sold_out'
                                      ? 'available'
                                      : item.availability,
                                });
                              }}
                              className="mt-1 w-full border border-white/15 bg-black/35 px-2.5 py-1.5 font-mono text-base text-white md:text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={item.availability}
                            onChange={(e) => {
                              updateProduct(item.id, {
                                availability: e.target.value as ProductAvailability,
                              });
                              notify(`Đã cập nhật trạng thái Web: ${item.name}`);
                            }}
                            className="border border-white/15 bg-[#120B10] px-2 py-1.5 text-base text-white md:text-xs"
                          >
                            <option value="available">Đang Bán</option>
                            <option value="low_stock">Sắp Hết</option>
                            <option value="baking">Đang Nướng Mẻ Mới</option>
                            <option value="sold_out">Tạm Hết Web</option>
                          </select>
                          <input
                            type="text"
                            value={item.badge ?? ''}
                            onChange={(e) => updateProduct(item.id, { badge: e.target.value })}
                            placeholder="Nhãn nổi bật..."
                            className="border border-white/15 bg-black/35 px-2.5 py-1.5 text-base text-white placeholder:text-white/30 md:text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB 3: SHIFT ANALYTICS (ONLINE SHIFTS + OPTIONAL POS SUMMARY) ================= */}
          {activeTab === 'shifts' && (
            <div className="space-y-6">
              {/* 3 Shift Comparison Cards */}
              <div className="grid gap-4 md:grid-cols-3">
                {(['morning', 'afternoon', 'evening'] as ShiftId[]).map((s) => {
                  const active = selectedShift === s;
                  const stat = shiftMetrics[s];
                  const meta = SHIFT_META[s];
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedShift(s)}
                      className={`border p-5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#C8A464] bg-gradient-to-br from-[#9E1B32]/25 via-[#160D12] to-[#C8A464]/12 shadow-xl'
                          : 'border-white/12 bg-white/[0.025] hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] tracking-[0.16em] text-[#E6CFA3] uppercase">
                          {meta.timeRange}
                        </span>
                        <span className="border border-white/15 px-2 py-0.5 text-[9px] text-white/70">
                          {stat.orders.length} đơn Online
                        </span>
                      </div>
                      <h2 className="mt-2 font-serif text-2xl text-white">{meta.label}</h2>
                      <p className="mt-1 font-serif text-3xl text-[#E6CFA3]">
                        {formatVND(stat.revenue)}
                      </p>
                      <p className="mt-2 text-[11px] text-white/55">
                        Nhân sự: {meta.staff.join(', ')}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Selected Shift Breakdown + Handover Form */}
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="space-y-5 xl:col-span-8">
                  <div className="border border-white/12 bg-white/[0.025] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                      <div>
                        <p className="text-[10px] tracking-[0.2em] text-[#C8A464] uppercase">
                          Thống Kê Đơn Online &amp; Giao Nhận · {SHIFT_META[selectedShift].label}
                        </p>
                        <p className="mt-1 text-xs text-white/65">
                          {SHIFT_META[selectedShift].focus}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-[#E6CFA3]">
                        Trưởng ca: {SHIFT_META[selectedShift].lead}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="border border-white/10 bg-black/25 p-3">
                        <span className="text-[9px] text-white/45 uppercase">Shipper Thu COD</span>
                        <p className="mt-1 font-serif text-xl text-emerald-300">
                          {formatVND(currentShiftStats.codCash)}
                        </p>
                      </div>
                      <div className="border border-white/10 bg-black/25 p-3">
                        <span className="text-[9px] text-white/45 uppercase">Chuyển Khoản Online</span>
                        <p className="mt-1 font-serif text-xl text-sky-300">
                          {formatVND(currentShiftStats.transfer)}
                        </p>
                      </div>
                      <div className="border border-white/10 bg-black/25 p-3">
                        <span className="text-[9px] text-white/45 uppercase">Phí Ship Thu Hộ</span>
                        <p className="mt-1 font-serif text-xl text-[#E6CFA3]">
                          {formatVND(currentShiftStats.shipFees)}
                        </p>
                      </div>
                      <div className="border border-white/10 bg-black/25 p-3">
                        <span className="text-[9px] text-white/45 uppercase">Đã Giao Xong</span>
                        <p className="mt-1 font-serif text-xl text-white">
                          {currentShiftStats.completedCount} / {currentShiftStats.orders.length} đơn
                        </p>
                      </div>
                    </div>

                    {/* Shift Orders Table */}
                    <div className="mt-5 space-y-2">
                      <p className="text-[10px] tracking-[0.16em] text-white/50 uppercase">
                        Đơn Online Trong {SHIFT_META[selectedShift].label} (Web:{' '}
                        {currentShiftStats.webCount} · Zalo/Hotline: {currentShiftStats.zaloCount})
                      </p>
                      {currentShiftStats.orders.length === 0 ? (
                        <p className="py-6 text-center text-xs text-white/45">
                          Chưa có đơn Online phát sinh trong ca này.
                        </p>
                      ) : (
                        currentShiftStats.orders.map((o) => (
                          <div
                            key={o.id}
                            className="flex flex-wrap items-center justify-between gap-2 border border-white/8 bg-black/20 px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <span className="font-mono text-[#E6CFA3]">{o.id}</span>
                              <span className="mx-2 text-white/30">·</span>
                              <span className="font-medium text-white">{o.customerName}</span>
                              <span className="ml-2 text-[10px] text-white/45 uppercase">
                                ({o.channel === 'zalo_hotline' ? 'Zalo/Call' : 'Web'} ·{' '}
                                {o.paid ? 'Đã TT' : 'COD'})
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span
                                className={`px-2 py-0.5 text-[9px] uppercase ${
                                  STATUS_META[o.status].badgeClass
                                }`}
                              >
                                {STATUS_META[o.status].label}
                              </span>
                              <span className="font-serif text-base text-[#E6CFA3]">
                                {formatVND(o.total)}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Shift Handover Form + History */}
                <div className="space-y-5 xl:col-span-4">
                  <form
                    onSubmit={handleCloseShift}
                    className="space-y-4 border border-[#C8A464]/35 bg-[#130B10] p-5"
                  >
                    <h3 className="font-serif text-xl text-[#E6CFA3]">
                      Chốt Ca Online · {SHIFT_META[selectedShift].label}
                    </h3>
                    <div className="space-y-1.5 border-y border-white/10 py-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-white/55">Tổng đơn Online</span>
                        <span className="font-mono">{currentShiftStats.orders.length} đơn</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/55">Shipper thu COD</span>
                        <span className="font-semibold text-emerald-300">
                          {formatVND(currentShiftStats.codCash)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/55">Chuyển khoản Online</span>
                        <span className="font-semibold text-sky-300">
                          {formatVND(currentShiftStats.transfer)}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] tracking-[0.14em] text-[#E6CFA3] uppercase">
                        Tổng Doanh Thu Máy POS Quầy (Tùy Chọn)
                      </label>
                      <input
                        type="number"
                        step={10000}
                        min={0}
                        value={posCounterInput}
                        onChange={(e) => setPosCounterInput(e.target.value)}
                        placeholder="Nhập tổng ca từ máy POS độc lập (nếu cần gộp về Admin)..."
                        className="mt-1.5 w-full border border-white/15 bg-black/35 px-3 py-2 text-base text-[#E6CFA3] placeholder:text-white/30 md:text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Ghi Chú Bàn Giao Ca Sau
                      </label>
                      <textarea
                        rows={3}
                        value={handoverNote}
                        onChange={(e) => setHandoverNote(e.target.value)}
                        placeholder="Đơn bánh kem hẹn giao ca sau, tình trạng bánh tủ mát, lưu ý shipper..."
                        className="mt-1.5 w-full border border-white/15 bg-black/35 px-3 py-2 text-base text-white md:text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn-sheen w-full bg-[#9E1B32] py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
                    >
                      Xác Nhận Chốt {SHIFT_META[selectedShift].label}
                    </button>
                  </form>

                  <div className="border border-white/12 bg-white/[0.02] p-4">
                    <p className="text-[10px] tracking-[0.18em] text-[#C8A464] uppercase">
                      Lịch Sử Chốt Ca
                    </p>
                    <div className="mt-3 space-y-2.5">
                      {shiftHandovers.map((h) => (
                        <div
                          key={h.id}
                          className="border border-white/10 bg-black/25 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#E6CFA3]">
                              {SHIFT_META[h.shift].label} · {h.closedAt}
                            </span>
                            <span className="font-serif text-base text-white">
                              {formatVND(h.revenue)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10px] text-white/50">
                            {h.staffName} · {h.orderCount} đơn Online (COD:{' '}
                            {formatVND(h.cashCollected)})
                          </p>
                          {h.posCounterRevenue && h.posCounterRevenue > 0 && (
                            <p className="mt-1 text-[10px] text-teal-300">
                              + POS quầy ghi nhận: {formatVND(h.posCounterRevenue)}
                            </p>
                          )}
                          <p className="mt-1.5 text-[11px] text-white/75">{h.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default StaffDashboard;
