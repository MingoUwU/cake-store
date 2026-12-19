import { useMemo, useState } from 'react';
import {
  ShoppingCart,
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
  Minus,
  Trash2,
  Search,
  Truck,
  CreditCard,
  Banknote,
  QrCode,
  Menu,
  X,
  Save,
  Sparkles,
  Store,
  Send,
} from 'lucide-react';
import { useOperations, type LiveCakeProduct } from '../../context/OperationsContext';
import { useAppRoute } from '../../context/RouteContext';
import { formatVND, SHOP_INFO } from '../../data/cakes';
import {
  SHIFT_META,
  SHIPPER_ROSTER,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  detectCurrentShift,
  type OrderItemLine,
  type OrderStatus,
  type PaymentMethod,
  type ProductAvailability,
  type ShiftId,
} from '../../data/operationsSeed';

type StaffTab = 'orders' | 'pos' | 'catalog' | 'shifts';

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
  available: { label: 'Đang Bán', cls: 'bg-emerald-500/18 text-emerald-200 ring-1 ring-emerald-400/40' },
  low_stock: { label: 'Sắp Hết', cls: 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/45' },
  baking: { label: 'Đang Nướng Mẻ Mới', cls: 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/45' },
  sold_out: { label: 'Tạm Hết Hôm Nay', cls: 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/45' },
};

export function StaffDashboard() {
  const {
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
    promotions,
    evaluatePromo,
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

  // --- TAB 2: POS STATE ---
  const [posShift, setPosShift] = useState<ShiftId>(() => detectCurrentShift());
  const [posSearch, setPosSearch] = useState('');
  const [posLineFilter, setPosLineFilter] = useState<'all' | 'cake' | 'bakery'>('all');
  const [posCart, setPosCart] = useState<OrderItemLine[]>([]);
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posCustomerPhone, setPosCustomerPhone] = useState('');
  const [posInscription, setPosInscription] = useState('');
  const [posDeliveryType, setPosDeliveryType] = useState<'pickup' | 'delivery'>('pickup');
  const [posAddress, setPosAddress] = useState('');
  const [posKm, setPosKm] = useState(3.5);
  const [posExpress, setPosExpress] = useState(false);
  const [posPromoCode, setPosPromoCode] = useState('');
  const [posPayment, setPosPayment] = useState<PaymentMethod>('cash');
  const [posShowMap, setPosShowMap] = useState(false);

  // --- TAB 3: CATALOG EDITOR ---
  const [catSearch, setCatSearch] = useState('');
  const [catLine, setCatLine] = useState<'all' | 'cake' | 'bakery'>('all');
  const [showNewCakeForm, setShowNewCakeForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSub, setNewSub] = useState('');
  const [newLine, setNewLine] = useState<'cake' | 'bakery'>('cake');
  const [newPrice, setNewPrice] = useState('350000');
  const [newStock, setNewStock] = useState('10');

  // --- TAB 4: SHIFT ANALYTICS ---
  const [selectedShift, setSelectedShift] = useState<ShiftId>(() => detectCurrentShift());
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

  // POS computed
  const filteredPosProducts = useMemo(() => {
    const q = posSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (posLineFilter !== 'all' && p.line !== posLineFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
      );
    });
  }, [products, posSearch, posLineFilter]);

  const addPosItem = (product: LiveCakeProduct) => {
    if (product.availability === 'sold_out') {
      notify('Món này đang tạm hết — hãy bật trạng thái Đang Bán ở mục Hiệu Chỉnh Bánh.');
      return;
    }
    const sizeLabel = product.servings[0]
      ? `${product.servings[0].label} · ${product.servings[0].guests}`
      : 'Tiêu chuẩn';
    setPosCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sizeLabel,
          price: product.startingPrice,
          quantity: 1,
          image: product.image,
        },
      ];
    });
  };

  const updatePosQty = (productId: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const posSubtotal = useMemo(
    () => posCart.reduce((s, i) => s + i.price * i.quantity, 0),
    [posCart]
  );
  const posPromoEval = useMemo(
    () => evaluatePromo(posPromoCode, posSubtotal),
    [evaluatePromo, posPromoCode, posSubtotal]
  );
  const posShipFee =
    posDeliveryType === 'delivery' && posCart.length > 0
      ? calculateShippingFee(posKm, posSubtotal, posExpress, posPromoEval.freeShipping)
      : 0;
  const posTotal = Math.max(0, posSubtotal - posPromoEval.discount + posShipFee);

  const handlePosCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (posCart.length === 0) return;

    const itemsWithInscription = posCart.map((item, idx) =>
      idx === 0 && posInscription.trim() ? { ...item, inscription: posInscription.trim() } : item
    );

    const created = createOrder({
      deliveryDate: new Date().toISOString().slice(0, 10),
      deliverySlot: SHIFT_META[posShift].timeRange,
      shift: posShift,
      channel: 'pos',
      status: posDeliveryType === 'delivery' ? 'baking' : 'completed',
      paymentMethod: posPayment,
      paid: true,
      customerName: posCustomerName.trim() || 'Khách Lẻ Tại Quầy',
      customerPhone: posCustomerPhone.trim() || 'Tại quầy',
      deliveryType: posDeliveryType,
      deliveryAddress:
        posDeliveryType === 'delivery'
          ? posAddress.trim() || 'Chờ cập nhật địa chỉ chi tiết'
          : 'Mua trực tiếp tại quầy Tiệm Bánh CACAO',
      distanceKm: posDeliveryType === 'delivery' ? posKm : 0,
      isExpressCold: posDeliveryType === 'delivery' ? posExpress : false,
      items: itemsWithInscription,
      subtotal: posSubtotal,
      discount: posPromoEval.discount,
      promoCode: posPromoEval.valid ? posPromoEval.rule?.code : undefined,
      shippingFee: posShipFee,
      total: posTotal,
      handledBy: portalUser?.name ?? 'Nhân viên quầy',
    });

    setPosCart([]);
    setPosCustomerName('');
    setPosCustomerPhone('');
    setPosInscription('');
    setPosAddress('');
    setPosPromoCode('');
    setSelectedOrderId(created.id);
    notify(
      `Đã xuất đơn ${created.id} (${formatVND(created.total)}) vào ${SHIFT_META[posShift].label}!`
    );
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
        story: 'Thêm trực tiếp từ bảng hiệu chỉnh thực đơn của bếp bánh.',
        rating: 5.0,
        reviewCount: 1,
        servings: [
          { label: newLine === 'cake' ? 'Size 16cm' : 'Phần tiêu chuẩn', guests: '4–6 người', priceDelta: 0 },
          { label: newLine === 'cake' ? 'Size 20cm' : 'Set hộp lớn', guests: '8–12 người', priceDelta: 90000 },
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

  // Shift analytics computed
  const shiftMetrics = useMemo(() => {
    const build = (s: ShiftId) => {
      const list = orders.filter((o) => o.shift === s && o.status !== 'cancelled');
      const revenue = list.reduce((acc, o) => acc + o.total, 0);
      const cash = list
        .filter((o) => o.paymentMethod === 'cash')
        .reduce((acc, o) => acc + o.total, 0);
      const transfer = list
        .filter((o) => o.paymentMethod === 'transfer')
        .reduce((acc, o) => acc + o.total, 0);
      const card = list
        .filter((o) => o.paymentMethod === 'card')
        .reduce((acc, o) => acc + o.total, 0);
      const shipFees = list.reduce((acc, o) => acc + o.shippingFee, 0);
      const posCount = list.filter((o) => o.channel === 'pos').length;
      const onlineCount = list.filter((o) => o.channel === 'online').length;
      const completedCount = list.filter((o) => o.status === 'completed').length;
      return {
        orders: list,
        revenue,
        cash,
        transfer,
        card,
        shipFees,
        posCount,
        onlineCount,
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

  const handleCloseShift = (e: React.FormEvent) => {
    e.preventDefault();
    recordShiftHandover({
      date: new Date().toISOString().slice(0, 10),
      shift: selectedShift,
      staffName: portalUser?.name ?? SHIFT_META[selectedShift].lead,
      orderCount: currentShiftStats.orders.length,
      revenue: currentShiftStats.revenue,
      cashCollected: currentShiftStats.cash,
      transferCollected: currentShiftStats.transfer + currentShiftStats.card,
      note: handoverNote.trim() || 'Đã đối chiếu tiền quỹ & bàn giao tủ bánh đầy đủ.',
    });
    setHandoverNote('');
    notify(`Đã chốt sổ ${SHIFT_META[selectedShift].label} thành công!`);
  };

  const navItems: { id: StaffTab; label: string; icon: typeof ClipboardList; badge?: string }[] = [
    {
      id: 'orders',
      label: 'Nhận Đơn & Ship Maps',
      icon: ClipboardList,
      badge: pendingCount > 0 ? String(pendingCount) : undefined,
    },
    { id: 'pos', label: 'Bán Hàng Tại Quầy (POS)', icon: ShoppingCart },
    { id: 'catalog', label: 'Hiệu Chỉnh Thực Đơn Bánh', icon: CakeSlice },
    { id: 'shifts', label: 'Thống Kê Theo Ca (S/C/T)', icon: Clock },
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
                Staff Operations &amp; POS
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
            <p className="text-[9px] tracking-[0.2em] text-[#C8A464] uppercase">Ca Làm Việc Hiện Tại</p>
            <p className="mt-1 font-serif text-lg text-[#F7F3EC]">
              {SHIFT_META[posShift].label} · {SHIFT_META[posShift].timeRange}
            </p>
            <p className="mt-0.5 text-[10px] text-white/55">
              Doanh thu ca: <strong className="text-[#E6CFA3]">{formatVND(shiftMetrics[posShift].revenue)}</strong>
            </p>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-white/10 pt-5">
          <div className="border border-white/10 bg-white/[0.025] px-3.5 py-2.5">
            <p className="text-xs font-medium text-[#F7F3EC]">{portalUser?.name}</p>
            <p className="text-[10px] text-[#E6CFA3]">{portalUser?.title}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {portalUser?.role === 'admin' ? (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="flex items-center justify-center gap-1.5 border border-[#C8A464]/35 bg-[#C8A464]/10 py-2 text-[10px] tracking-[0.12em] text-[#E6CFA3] uppercase cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="flex items-center justify-center gap-1.5 border border-white/12 bg-white/[0.03] py-2 text-[10px] tracking-[0.12em] text-white/75 uppercase cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center justify-center gap-1.5 border border-white/12 bg-white/[0.03] py-2 text-[10px] tracking-[0.12em] text-white/80 uppercase cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Web Khách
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
              <div className="grid grid-cols-2 gap-2">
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
                  Web Khách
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
                Bàn Làm Việc Nhân Viên · Bán Hàng, Bếp &amp; Điều Phối Ship
              </p>
              <h1 className="truncate font-serif text-xl font-normal sm:text-2xl">
                {navItems.find((i) => i.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Quick Mobile Tab Switcher Pills */}
            <button
              type="button"
              onClick={() => setActiveTab('pos')}
              className="inline-flex items-center gap-1.5 bg-[#9E1B32] px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tạo Đơn POS</span>
              <span className="sm:hidden">POS</span>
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
                              {order.channel === 'pos' ? 'POS' : 'Web'}
                            </span>
                          </div>
                          <span className={`px-2 py-0.5 text-[9px] font-semibold uppercase ${meta.badgeClass}`}>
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
                                notify(
                                  `Đơn ${activeOrder.id} → ${STATUS_META[nextSt].label}!`
                                );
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
                              Phí ship: <strong className="text-[#E6CFA3]">{formatVND(activeOrder.shippingFee)}</strong>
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

          {/* ================= TAB 2: POS (COUNTER & DELIVERY SALES) ================= */}
          {activeTab === 'pos' && (
            <div className="grid gap-6 xl:grid-cols-12">
              {/* Left: Fast Catalog Selector */}
              <div className="space-y-4 xl:col-span-7">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      value={posSearch}
                      onChange={(e) => setPosSearch(e.target.value)}
                      placeholder="Tìm nhanh bánh kem, tiramisu, bánh mỳ, pizza..."
                      className="w-full border border-white/15 bg-white/[0.04] py-2.5 pr-3.5 pl-10 text-base text-white placeholder:text-white/35 focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'Tất Cả' },
                        { id: 'cake', label: 'Bánh Kem' },
                        { id: 'bakery', label: 'Bánh Nướng' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPosLineFilter(f.id)}
                        className={`px-3.5 py-2 text-[10px] font-semibold uppercase cursor-pointer ${
                          posLineFilter === f.id
                            ? 'bg-[#C8A464] text-[#060811]'
                            : 'border border-white/15 text-white/70'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {filteredPosProducts.map((p) => {
                    const soldOut = p.availability === 'sold_out';
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => addPosItem(p)}
                        className={`group flex flex-col overflow-hidden border text-left transition-all cursor-pointer ${
                          soldOut
                            ? 'border-white/10 bg-white/[0.015] opacity-50'
                            : 'border-white/12 bg-white/[0.03] hover:border-[#C8A464]'
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                          <span className="absolute right-1.5 bottom-1.5 bg-black/80 px-2 py-0.5 font-mono text-[10px] text-[#E6CFA3]">
                            Còn {p.dailyStock}
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-2.5">
                          <p className="line-clamp-2 font-serif text-sm leading-snug text-white">
                            {p.name}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="font-serif text-base font-semibold text-[#E6CFA3]">
                              {formatVND(p.startingPrice)}
                            </span>
                            <span className="flex h-6 w-6 items-center justify-center bg-[#9E1B32] text-white">
                              <Plus className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: POS Ticket & Quick Dispatch */}
              <form
                onSubmit={handlePosCheckout}
                className="flex h-fit flex-col space-y-4 border border-[#C8A464]/35 bg-[#120B10] p-5 xl:sticky xl:top-20 xl:col-span-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <p className="text-[9px] tracking-[0.2em] text-[#C8A464] uppercase">
                      Hóa Đơn Bán Hàng POS
                    </p>
                    <h2 className="font-serif text-xl">Tạo Đơn Mới</h2>
                  </div>
                  <select
                    value={posShift}
                    onChange={(e) => setPosShift(e.target.value as ShiftId)}
                    className="border border-[#C8A464]/40 bg-black/40 px-2.5 py-1.5 text-xs text-[#E6CFA3]"
                  >
                    <option value="morning">Ca Sáng</option>
                    <option value="afternoon">Ca Chiều</option>
                    <option value="evening">Ca Tối</option>
                  </select>
                </div>

                {/* POS Cart Lines */}
                {posCart.length === 0 ? (
                  <p className="border border-dashed border-white/15 py-6 text-center text-xs text-white/45">
                    Chạm vào các món bánh bên trái để thêm vào hóa đơn.
                  </p>
                ) : (
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {posCart.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center justify-between gap-2 border border-white/10 bg-black/25 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">{item.name}</p>
                          <p className="text-[10px] text-[#E6CFA3]">
                            {formatVND(item.price * item.quantity)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updatePosQty(item.productId, -1)}
                            className="flex h-6 w-6 items-center justify-center border border-white/15 hover:bg-white/10 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center font-mono">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updatePosQty(item.productId, 1)}
                            className="flex h-6 w-6 items-center justify-center border border-white/15 hover:bg-white/10 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePosQty(item.productId, -item.quantity)}
                            className="ml-1 text-white/35 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pickup vs Delivery Toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPosDeliveryType('pickup')}
                    className={`flex items-center justify-center gap-1.5 border py-2 text-[10px] font-semibold uppercase cursor-pointer ${
                      posDeliveryType === 'pickup'
                        ? 'border-[#C8A464] bg-[#C8A464]/18 text-[#E6CFA3]'
                        : 'border-white/15 text-white/60'
                    }`}
                  >
                    <Store className="h-3.5 w-3.5" />
                    Bán Tại Quầy
                  </button>
                  <button
                    type="button"
                    onClick={() => setPosDeliveryType('delivery')}
                    className={`flex items-center justify-center gap-1.5 border py-2 text-[10px] font-semibold uppercase cursor-pointer ${
                      posDeliveryType === 'delivery'
                        ? 'border-[#C8A464] bg-[#C8A464]/18 text-[#E6CFA3]'
                        : 'border-white/15 text-white/60'
                    }`}
                  >
                    <Truck className="h-3.5 w-3.5" />
                    Giao Tận Nơi
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={posCustomerName}
                    onChange={(e) => setPosCustomerName(e.target.value)}
                    placeholder="Tên khách (tùy chọn)"
                    className="border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white placeholder:text-white/35 md:text-xs"
                  />
                  <input
                    type="tel"
                    value={posCustomerPhone}
                    onChange={(e) => setPosCustomerPhone(e.target.value)}
                    placeholder="SĐT khách..."
                    className="border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white placeholder:text-white/35 md:text-xs"
                  />
                </div>

                <input
                  type="text"
                  value={posInscription}
                  onChange={(e) => setPosInscription(e.target.value)}
                  placeholder="Chữ chúc viết lên bánh (nếu có)..."
                  className="w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white placeholder:text-white/35 md:text-xs"
                />

                {posDeliveryType === 'delivery' && (
                  <div className="space-y-2.5 border border-[#C8A464]/25 bg-black/30 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[#E6CFA3] uppercase">
                        Địa Chỉ Ship &amp; Google Maps
                      </span>
                      <button
                        type="button"
                        onClick={() => setPosShowMap((v) => !v)}
                        className="text-[10px] text-[#C8A464] underline cursor-pointer"
                      >
                        {posShowMap ? 'Ẩn bản đồ' : 'Xem Google Maps'}
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={posAddress}
                      onChange={(e) => setPosAddress(e.target.value)}
                      placeholder="Nhập số nhà, đường, phường, quận..."
                      className="w-full border border-white/15 bg-white/[0.05] px-3 py-2 text-base text-white md:text-xs"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <label className="flex items-center gap-1.5 text-white/70">
                        Km:
                        <input
                          type="number"
                          step={0.5}
                          min={0.5}
                          value={posKm}
                          onChange={(e) => setPosKm(Number(e.target.value) || 1)}
                          className="w-16 border border-white/15 bg-black/40 px-2 py-1 text-center text-base text-[#E6CFA3] md:text-xs"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-white/75 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={posExpress}
                          onChange={(e) => setPosExpress(e.target.checked)}
                          className="accent-[#9E1B32]"
                        />
                        Hỏa tốc lạnh (+{formatVND(shipping.expressColdSurcharge)})
                      </label>
                    </div>
                    {posShowMap && posAddress.trim() && (
                      <iframe
                        title="Google Maps xem trước POS"
                        src={buildGoogleMapsEmbedUrl(posAddress)}
                        className="h-40 w-full border border-white/10"
                        loading="lazy"
                      />
                    )}
                  </div>
                )}

                {/* Promo Code */}
                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={posPromoCode}
                      onChange={(e) => setPosPromoCode(e.target.value.toUpperCase())}
                      placeholder="Nhập mã ưu đãi (VD: CACAO15)..."
                      className="flex-1 border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-base text-[#E6CFA3] uppercase md:text-xs"
                    />
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {promotions
                      .filter((p) => p.active)
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPosPromoCode(p.code)}
                          className="border border-[#C8A464]/35 px-2 py-0.5 font-mono text-[9px] text-[#E6CFA3] hover:bg-[#C8A464]/15 cursor-pointer"
                        >
                          {p.code}
                        </button>
                      ))}
                  </div>
                  {posPromoCode && posPromoEval.message && (
                    <p
                      className={`mt-1 text-[10px] ${
                        posPromoEval.valid ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {posPromoEval.message}
                    </p>
                  )}
                </div>

                {/* Payment Method */}
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'cash', label: 'Tiền Mặt', icon: Banknote },
                      { id: 'transfer', label: 'Chuyển Khoản', icon: QrCode },
                      { id: 'card', label: 'Quẹt Thẻ', icon: CreditCard },
                    ] as const
                  ).map((pm) => {
                    const Icon = pm.icon;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPosPayment(pm.id)}
                        className={`flex flex-col items-center gap-1 border py-2 text-[10px] uppercase cursor-pointer ${
                          posPayment === pm.id
                            ? 'border-[#C8A464] bg-[#C8A464]/15 text-[#E6CFA3]'
                            : 'border-white/12 text-white/60'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {pm.label}
                      </button>
                    );
                  })}
                </div>

                {/* Totals + Submit */}
                <div className="space-y-1 border-t border-white/10 pt-3 text-xs">
                  <div className="flex justify-between text-white/65">
                    <span>Tạm tính</span>
                    <span>{formatVND(posSubtotal)}</span>
                  </div>
                  {posPromoEval.discount > 0 && (
                    <div className="flex justify-between text-emerald-300">
                      <span>Giảm giá ({posPromoEval.rule?.code})</span>
                      <span>-{formatVND(posPromoEval.discount)}</span>
                    </div>
                  )}
                  {posDeliveryType === 'delivery' && (
                    <div className="flex justify-between text-white/65">
                      <span>Phí ship ({posKm} km)</span>
                      <span>{formatVND(posShipFee)}</span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between pt-1.5">
                    <span className="font-semibold uppercase">Khách Thanh Toán</span>
                    <span className="font-serif text-2xl text-[#E6CFA3]">
                      {formatVND(posTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={posCart.length === 0}
                  className="btn-sheen flex w-full items-center justify-center gap-2 bg-[#9E1B32] py-3.5 text-[11px] font-semibold tracking-[0.18em] text-white uppercase disabled:opacity-40 hover:bg-[#b5223c] cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  Xuất Đơn Vào {SHIFT_META[posShift].label}
                </button>
              </form>
            </div>
          )}

          {/* ================= TAB 3: CAKE & MENU EDITOR ================= */}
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
                      placeholder="Tìm món bánh cần chỉnh giá / tồn kho..."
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
                Mọi chỉnh sửa giá bán, nhãn nổi bật &amp; trạng thái tồn kho sẽ đồng bộ tức thì ra trang khách hàng.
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
                          <span className={`shrink-0 px-2 py-0.5 text-[9px] font-semibold uppercase ${avail.cls}`}>
                            {avail.label}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[9px] text-white/45 uppercase">
                              Giá Bán (VNĐ)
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
                              SL Còn Trong Ngày
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={item.dailyStock}
                              onChange={(e) => {
                                const qty = Math.max(0, Number(e.target.value) || 0);
                                updateProduct(item.id, {
                                  dailyStock: qty,
                                  availability: qty === 0 ? 'sold_out' : item.availability === 'sold_out' ? 'available' : item.availability,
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
                              notify(`Đã cập nhật trạng thái: ${item.name}`);
                            }}
                            className="border border-white/15 bg-[#120B10] px-2 py-1.5 text-base text-white md:text-xs"
                          >
                            <option value="available">Đang Bán</option>
                            <option value="low_stock">Sắp Hết</option>
                            <option value="baking">Đang Nướng Mẻ Mới</option>
                            <option value="sold_out">Tạm Hết Hôm Nay</option>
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

          {/* ================= TAB 4: SHIFT ANALYTICS (MORNING / AFTERNOON / EVENING) ================= */}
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
                          {stat.orders.length} đơn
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
                          Chi Tiết Dòng Tiền · {SHIFT_META[selectedShift].label}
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
                        <span className="text-[9px] text-white/45 uppercase">Tiền Mặt Két</span>
                        <p className="mt-1 font-serif text-xl text-emerald-300">
                          {formatVND(currentShiftStats.cash)}
                        </p>
                      </div>
                      <div className="border border-white/10 bg-black/25 p-3">
                        <span className="text-[9px] text-white/45 uppercase">Chuyển Khoản</span>
                        <p className="mt-1 font-serif text-xl text-sky-300">
                          {formatVND(currentShiftStats.transfer)}
                        </p>
                      </div>
                      <div className="border border-white/10 bg-black/25 p-3">
                        <span className="text-[9px] text-white/45 uppercase">Quẹt Thẻ</span>
                        <p className="mt-1 font-serif text-xl text-purple-300">
                          {formatVND(currentShiftStats.card)}
                        </p>
                      </div>
                      <div className="border border-white/10 bg-black/25 p-3">
                        <span className="text-[9px] text-white/45 uppercase">Phí Ship Thu</span>
                        <p className="mt-1 font-serif text-xl text-[#E6CFA3]">
                          {formatVND(currentShiftStats.shipFees)}
                        </p>
                      </div>
                    </div>

                    {/* Shift Orders Table */}
                    <div className="mt-5 space-y-2">
                      <p className="text-[10px] tracking-[0.16em] text-white/50 uppercase">
                        Danh Sách Đơn Trong {SHIFT_META[selectedShift].label} (POS:{' '}
                        {currentShiftStats.posCount} · Online: {currentShiftStats.onlineCount})
                      </p>
                      {currentShiftStats.orders.length === 0 ? (
                        <p className="py-6 text-center text-xs text-white/45">
                          Chưa có đơn phát sinh trong ca này.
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
                                ({o.channel} · {o.paymentMethod})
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
                      Chốt Sổ &amp; Bàn Giao {SHIFT_META[selectedShift].label}
                    </h3>
                    <div className="space-y-1.5 border-y border-white/10 py-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-white/55">Tổng số đơn</span>
                        <span className="font-mono">{currentShiftStats.orders.length} đơn</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/55">Tiền mặt bàn giao</span>
                        <span className="font-semibold text-emerald-300">
                          {formatVND(currentShiftStats.cash)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/55">CK + Thẻ</span>
                        <span className="font-semibold text-sky-300">
                          {formatVND(currentShiftStats.transfer + currentShiftStats.card)}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Ghi Chú Bàn Giao Ca Sau
                      </label>
                      <textarea
                        rows={3}
                        value={handoverNote}
                        onChange={(e) => setHandoverNote(e.target.value)}
                        placeholder="Số bánh còn trong tủ mát, nguyên liệu cần bổ sung, đơn hẹn giao ca sau..."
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
                      Lịch Sử Bàn Giao Ca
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
                            {h.staffName} · {h.orderCount} đơn (TM: {formatVND(h.cashCollected)})
                          </p>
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
