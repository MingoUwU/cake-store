import { useMemo, useState } from 'react';
import {
  BarChart3,
  Package,
  Receipt,
  Tag,
  Truck,
  Wrench,
  LogOut,
  ExternalLink,
  ChefHat,
  TrendingUp,
  TrendingDown,
  Wallet,
  ShoppingBag,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Download,
  Menu,
  X,
  RotateCcw,
  MapPin,
  Sparkles,
  Power,
  ShieldCheck,
  Database,
  RefreshCw,
  Radio,
  GitBranch,
  Users,
  Landmark,
  UserCheck,
} from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAppRoute } from '../../context/RouteContext';
import { formatVND, SHOP_INFO } from '../../data/cakes';
import {
  DAILY_WEEK_BASELINE,
  SHIFT_META,
  YEARLY_BASELINE_STATS,
  type IngredientPurchase,
  type MaintenanceModuleKey,
  type MonthlyExpense,
  type PromotionRule,
  type ShiftId,
} from '../../data/operationsSeed';

type AdminTab = 'analytics' | 'ingredients' | 'expenses' | 'promotions' | 'shipping' | 'maintenance';
type TimePeriod = 'day' | 'month' | 'year';

interface ChartPoint {
  label: string;
  revenue: number;
  ingredients: number;
  expenses: number;
  profit: number;
  orders: number;
}

function formatCompactVND(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(2)} tỷ`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}tr`;
  if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`;
  return `${sign}${abs}đ`;
}

function FinancialChart({ data }: { data: ChartPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activePoint = hoverIdx !== null ? data[hoverIdx] : data[data.length - 1];

  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.revenue, d.ingredients + d.expenses, d.profit))
  );

  const width = 760;
  const height = 270;
  const padL = 56;
  const padR = 18;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const groupW = plotW / Math.max(1, data.length);
  const barW = Math.min(24, Math.max(8, groupW * 0.28));

  const yPos = (v: number) => padT + plotH - (Math.max(0, v) / maxVal) * plotH;

  const profitLine = data
    .map((d, i) => {
      const cx = padL + i * groupW + groupW / 2;
      return `${i === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${yPos(d.profit).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-4">
      {/* Selected / Hovered Bar Detail Strip */}
      {activePoint && (
        <div className="grid grid-cols-2 gap-2 border border-[#C8A464]/25 bg-white/[0.03] p-3 text-xs sm:grid-cols-5">
          <div>
            <span className="block text-[9px] tracking-[0.16em] text-white/45 uppercase">
              Mốc Thời Gian
            </span>
            <span className="font-mono text-sm font-semibold text-[#E6CFA3]">
              {activePoint.label} ({activePoint.orders} đơn)
            </span>
          </div>
          <div>
            <span className="block text-[9px] tracking-[0.16em] text-white/45 uppercase">
              Doanh Thu
            </span>
            <span className="font-semibold text-[#F7F3EC]">{formatVND(activePoint.revenue)}</span>
          </div>
          <div>
            <span className="block text-[9px] tracking-[0.16em] text-white/45 uppercase">
              Nguyên Vật Liệu
            </span>
            <span className="font-semibold text-amber-300">
              {formatVND(activePoint.ingredients)}
            </span>
          </div>
          <div>
            <span className="block text-[9px] tracking-[0.16em] text-white/45 uppercase">
              Chi Phí Vận Hành
            </span>
            <span className="font-semibold text-rose-300">{formatVND(activePoint.expenses)}</span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="block text-[9px] tracking-[0.16em] text-white/45 uppercase">
              Lợi Nhuận Ròng
            </span>
            <span
              className={`font-semibold ${
                activePoint.profit >= 0 ? 'text-emerald-300' : 'text-rose-400'
              }`}
            >
              {formatVND(activePoint.profit)}
            </span>
          </div>
        </div>
      )}

      <div className="w-full overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[240px] w-full min-w-[540px] select-none sm:h-[275px]"
          role="img"
          aria-label="Biểu đồ doanh thu, chi phí và lợi nhuận Tiệm Bánh CACAO"
        >
          <defs>
            <linearGradient id="revBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F2DFBE" />
              <stop offset="100%" stopColor="#A67E3B" />
            </linearGradient>
            <linearGradient id="costBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C73851" />
              <stop offset="100%" stopColor="#6E1222" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = maxVal * t;
            const y = yPos(val);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="rgba(255,255,255,0.45)"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {formatCompactVND(val)}
                </text>
              </g>
            );
          })}

          {/* Grouped Bars (Revenue vs Total Cost) */}
          {data.map((d, i) => {
            const cx = padL + i * groupW + groupW / 2;
            const totalCost = d.ingredients + d.expenses;
            const revY = yPos(d.revenue);
            const costY = yPos(totalCost);
            const isActive = hoverIdx === i;

            return (
              <g
                key={d.label}
                onMouseEnter={() => setHoverIdx(i)}
                onClick={() => setHoverIdx(i)}
                className="cursor-pointer"
              >
                {isActive && (
                  <rect
                    x={padL + i * groupW + 3}
                    y={padT}
                    width={groupW - 6}
                    height={plotH}
                    fill="rgba(200,164,100,0.08)"
                    rx={4}
                  />
                )}
                {/* Revenue bar */}
                <rect
                  x={cx - barW - 2}
                  y={revY}
                  width={barW}
                  height={Math.max(2, padT + plotH - revY)}
                  fill="url(#revBarGrad)"
                  rx={2}
                  opacity={hoverIdx === null || isActive ? 0.96 : 0.55}
                />
                {/* Total cost bar */}
                <rect
                  x={cx + 2}
                  y={costY}
                  width={barW}
                  height={Math.max(2, padT + plotH - costY)}
                  fill="url(#costBarGrad)"
                  rx={2}
                  opacity={hoverIdx === null || isActive ? 0.9 : 0.5}
                />
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  fill={isActive ? '#E6CFA3' : 'rgba(255,255,255,0.58)'}
                  fontSize="10"
                  fontWeight={isActive ? '700' : '400'}
                >
                  {d.label}
                </text>
              </g>
            );
          })}

          {/* Net Profit Line */}
          <path
            d={profitLine}
            fill="none"
            stroke="#5eead4"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {data.map((d, i) => {
            const cx = padL + i * groupW + groupW / 2;
            const cy = yPos(d.profit);
            return (
              <circle
                key={`pt-${d.label}`}
                cx={cx}
                cy={cy}
                r={hoverIdx === i ? 5 : 3.2}
                fill="#060811"
                stroke="#5eead4"
                strokeWidth="2"
              />
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-[11px] text-white/65">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#E6CFA3]" /> Doanh thu gộp
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#A61C34]" /> Tổng chi phí (Nguyên liệu + Vận hành)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 bg-teal-300" /> Đường lợi nhuận ròng
        </span>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const {
    storageMode,
    syncing,
    refreshPortalData,
    portalUser,
    logoutPortal,
    orders,
    ingredients,
    addIngredientPurchase,
    updateIngredientStatus,
    removeIngredientPurchase,
    expenses,
    addMonthlyExpense,
    toggleExpensePaid,
    removeMonthlyExpense,
    promotions,
    promoBanner,
    addPromotion,
    togglePromotion,
    removePromotion,
    updatePromoBanner,
    shipping,
    updateShippingConfig,
    calculateShippingFee,
    maintenance,
    maintenanceLogs,
    updateMaintenance,
    updateMaintenanceModule,
    bumpReleaseVersion,
    addMaintenanceLog,
    toggleMaintenanceLogStatus,
    shiftHandovers,
    resetDemoData,
  } = useOperations();
  const { navigate } = useAppRoute();

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [period, setPeriod] = useState<TimePeriod>('month');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Forms state: Ingredient
  const [ingName, setIngName] = useState('');
  const [ingCat, setIngCat] = useState<IngredientPurchase['category']>('Bơ & Sữa');
  const [ingSupplier, setIngSupplier] = useState('');
  const [ingQty, setIngQty] = useState('');
  const [ingCost, setIngCost] = useState('');

  // Forms state: Expense
  const [expTitle, setExpTitle] = useState('');
  const [expCat, setExpCat] = useState<MonthlyExpense['category']>('Vận Hành Khác');
  const [expAmount, setExpAmount] = useState('');
  const [expNote, setExpNote] = useState('');

  // Forms state: Promotion
  const [promoCode, setPromoCode] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoType, setPromoType] = useState<PromotionRule['type']>('percent');
  const [promoVal, setPromoVal] = useState('15');
  const [promoMin, setPromoMin] = useState('300000');
  const [promoLimit, setPromoLimit] = useState('100');

  // Forms state: Maintenance log
  const [mntEquip, setMntEquip] = useState('');
  const [mntDate, setMntDate] = useState('2026-12-26');
  const [mntCost, setMntCost] = useState('500000');
  const [mntTech, setMntTech] = useState('');
  const [mntNote, setMntNote] = useState('');

  // Shipping live simulator state
  const [simKm, setSimKm] = useState(5);
  const [simSub, setSimSub] = useState(380000);
  const [simExpress, setSimExpress] = useState(false);

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 3000);
  };

  // --- LIVE FINANCIAL AGGREGATIONS ---
  const validOrders = useMemo(() => orders.filter((o) => o.status !== 'cancelled'), [orders]);
  const livePosCounterToday = useMemo(
    () => shiftHandovers.reduce((s, h) => s + (h.posCounterRevenue ?? 0), 0),
    [shiftHandovers]
  );
  const liveTodayRevenue = useMemo(
    () => validOrders.reduce((s, o) => s + o.total, 0) + livePosCounterToday,
    [validOrders, livePosCounterToday]
  );
  const liveIngredientTotal = useMemo(
    () => ingredients.reduce((s, i) => s + i.totalCost, 0),
    [ingredients]
  );
  const liveMonthlyExpenseTotal = useMemo(
    () => expenses.reduce((s, e) => s + e.amount, 0),
    [expenses]
  );

  // Build chart & summary by period (Day / Month / Year)
  const analytics = useMemo(() => {
    // 1. Day view: by shift (Ca Sáng / Ca Chiều / Ca Tối)
    const shifts: ShiftId[] = ['morning', 'afternoon', 'evening'];
    const shiftPoints: ChartPoint[] = shifts.map((s) => {
      const sOrders = validOrders.filter((o) => o.shift === s);
      const posShiftRev = shiftHandovers
        .filter((h) => h.shift === s)
        .reduce((acc, h) => acc + (h.posCounterRevenue ?? 0), 0);
      const rev = sOrders.reduce((acc, o) => acc + o.total, 0) + posShiftRev;
      const estIng = Math.round(rev * 0.31);
      const estExp = Math.round(liveMonthlyExpenseTotal / 90);
      return {
        label: SHIFT_META[s].label,
        revenue: rev,
        ingredients: estIng,
        expenses: estExp,
        profit: rev - estIng - estExp,
        orders: sOrders.length,
      };
    });

    // 2. Month view: last 6 baseline days + live today
    const todayEstIng = Math.round(liveTodayRevenue * 0.31);
    const todayEstExp = Math.round(liveMonthlyExpenseTotal / 30);
    const monthDays: ChartPoint[] = [
      ...DAILY_WEEK_BASELINE.map((d) => ({
        ...d,
        profit: d.revenue - d.ingredients - d.expenses,
      })),
      {
        label: '19/12 (Nay)',
        revenue: liveTodayRevenue,
        ingredients: todayEstIng,
        expenses: todayEstExp,
        profit: liveTodayRevenue - todayEstIng - todayEstExp,
        orders: validOrders.length,
      },
    ];

    // Month grand totals (T12 baseline + live orders + live ingredients + live monthly expenses)
    const decBase = YEARLY_BASELINE_STATS[11];
    const monthRevenue = decBase.revenue + liveTodayRevenue;
    const monthIngredients = decBase.ingredients + liveIngredientTotal;
    const monthExpenses = liveMonthlyExpenseTotal;
    const monthOrders = decBase.orders + validOrders.length;

    // 3. Year view: 12 months with live T12
    const yearMonths: ChartPoint[] = YEARLY_BASELINE_STATS.map((m, idx) => {
      if (idx === 11) {
        return {
          label: m.month,
          revenue: monthRevenue,
          ingredients: monthIngredients,
          expenses: monthExpenses,
          profit: monthRevenue - monthIngredients - monthExpenses,
          orders: monthOrders,
        };
      }
      return {
        label: m.month,
        revenue: m.revenue,
        ingredients: m.ingredients,
        expenses: m.expenses,
        profit: m.revenue - m.ingredients - m.expenses,
        orders: m.orders,
      };
    });

    if (period === 'day') {
      const revenue = liveTodayRevenue;
      const ingredientsCost = todayEstIng;
      const operatingCost = todayEstExp;
      const profit = revenue - ingredientsCost - operatingCost;
      return {
        title: 'Hôm Nay (19/12/2026) · Phân Tích 3 Ca',
        revenue,
        ingredientsCost,
        operatingCost,
        profit,
        ordersCount: validOrders.length,
        growthPct: '+14.8%',
        series: shiftPoints,
      };
    }

    if (period === 'month') {
      const profit = monthRevenue - monthIngredients - monthExpenses;
      return {
        title: 'Tháng 12 / 2026 · Biến Động 7 Ngày Gần Nhất',
        revenue: monthRevenue,
        ingredientsCost: monthIngredients,
        operatingCost: monthExpenses,
        profit,
        ordersCount: monthOrders,
        growthPct: '+18.4%',
        series: monthDays,
      };
    }

    const yearRevenue = yearMonths.reduce((s, m) => s + m.revenue, 0);
    const yearIngredients = yearMonths.reduce((s, m) => s + m.ingredients, 0);
    const yearExpenses = yearMonths.reduce((s, m) => s + m.expenses, 0);
    const yearOrders = yearMonths.reduce((s, m) => s + m.orders, 0);
    return {
      title: 'Tổng Kết Năm 2026 (Tháng 1 – Tháng 12)',
      revenue: yearRevenue,
      ingredientsCost: yearIngredients,
      operatingCost: yearExpenses,
      profit: yearRevenue - yearIngredients - yearExpenses,
      ordersCount: yearOrders,
      growthPct: '+26.2%',
      series: yearMonths,
    };
  }, [period, validOrders, shiftHandovers, liveTodayRevenue, liveIngredientTotal, liveMonthlyExpenseTotal]);

  const profitMargin =
    analytics.revenue > 0 ? ((analytics.profit / analytics.revenue) * 100).toFixed(1) : '0.0';
  const aov =
    analytics.ordersCount > 0 ? Math.round(analytics.revenue / analytics.ordersCount) : 0;

  const channelBreakdown = useMemo(() => {
    const webOnline = validOrders
      .filter((o) => o.channel === 'online')
      .reduce((s, o) => s + o.total, 0);
    const zaloHotline = validOrders
      .filter((o) => o.channel === 'zalo_hotline')
      .reduce((s, o) => s + o.total, 0);
    const online = webOnline + zaloHotline;
    const pos = livePosCounterToday;
    const sum = Math.max(1, online + pos);
    return {
      online,
      webOnline,
      zaloHotline,
      pos,
      onlinePct: Math.round((online / sum) * 100),
      posPct: Math.round((pos / sum) * 100),
    };
  }, [validOrders, livePosCounterToday]);

  const topSellingItems = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    validOrders.forEach((o) => {
      o.items.forEach((item) => {
        const cur = map.get(item.productId) ?? { name: item.name, qty: 0, revenue: 0 };
        cur.qty += item.quantity;
        cur.revenue += item.price * item.quantity;
        map.set(item.productId, cur);
      });
    });
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [validOrders]);

  const handleExportCSV = () => {
    const header = 'Moc,DoanhThu(VND),NguyenVatLieu(VND),ChiPhiVanHanh(VND),LoiNhuanRong(VND),SoDon\n';
    const rows = analytics.series
      .map((p) => `${p.label},${p.revenue},${p.ingredients},${p.expenses},${p.profit},${p.orders}`)
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiem-banh-cacao-bao-cao-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất file báo cáo CSV chuẩn Excel!');
  };

  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    const cost = Number(ingCost);
    if (!ingName.trim() || !Number.isFinite(cost) || cost <= 0) return;
    addIngredientPurchase({
      name: ingName.trim(),
      category: ingCat,
      supplier: ingSupplier.trim() || 'Nhà cung cấp tại chỗ',
      quantityLabel: ingQty.trim() || '1 lô',
      totalCost: cost,
      date: new Date().toISOString().slice(0, 10),
      stockStatus: 'ok',
    });
    setIngName('');
    setIngSupplier('');
    setIngQty('');
    setIngCost('');
    notify('Đã ghi phiếu nhập nguyên vật liệu & cập nhật P&L!');
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expTitle.trim() || !Number.isFinite(amt) || amt <= 0) return;
    addMonthlyExpense({
      title: expTitle.trim(),
      category: expCat,
      amount: amt,
      month: '2026-12',
      paid: true,
      note: expNote.trim() || undefined,
    });
    setExpTitle('');
    setExpAmount('');
    setExpNote('');
    notify('Đã thêm khoản chi phí hàng tháng!');
  };

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim() || !promoTitle.trim()) return;
    addPromotion({
      code: promoCode.trim().toUpperCase(),
      title: promoTitle.trim(),
      description:
        promoType === 'freeship'
          ? `Miễn phí giao hàng tiêu chuẩn cho đơn từ ${formatVND(Number(promoMin) || 0)}.`
          : promoType === 'percent'
          ? `Giảm ${promoVal}% cho đơn từ ${formatVND(Number(promoMin) || 0)}.`
          : `Giảm trực tiếp ${formatVND(Number(promoVal) || 0)} cho đơn từ ${formatVND(Number(promoMin) || 0)}.`,
      type: promoType,
      value: Number(promoVal) || 0,
      minOrder: Number(promoMin) || 0,
      maxDiscount: promoType === 'percent' ? 150000 : undefined,
      active: true,
      usageLimit: Number(promoLimit) || 100,
      expiresAt: '2026-12-31',
    });
    setPromoCode('');
    setPromoTitle('');
    notify('Đã tạo mã khuyến mãi mới — dùng được ngay ngoài trang khách!');
  };

  const handleAddMaintenanceLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mntEquip.trim()) return;
    addMaintenanceLog({
      equipment: mntEquip.trim(),
      date: mntDate,
      status: 'scheduled',
      cost: Number(mntCost) || 0,
      technician: mntTech.trim() || 'Đội kỹ thuật bảo trì',
      note: mntNote.trim() || 'Kiểm tra định kỳ',
    });
    setMntEquip('');
    setMntTech('');
    setMntNote('');
    notify('Đã lên lịch bảo trì thiết bị bếp!');
  };

  const activeMaintenanceModulesCount = useMemo(
    () => Object.values(maintenance.modules).filter((m) => m.enabled).length,
    [maintenance.modules]
  );

  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3; badge?: string }[] = [
    { id: 'analytics', label: 'Doanh Thu & Lợi Nhuận', icon: BarChart3 },
    {
      id: 'ingredients',
      label: 'Nguyên Vật Liệu',
      icon: Package,
      badge: String(ingredients.filter((i) => i.stockStatus !== 'ok').length || ''),
    },
    { id: 'expenses', label: 'Chi Phí Hàng Tháng', icon: Receipt },
    {
      id: 'promotions',
      label: 'Ưu Đãi & Khuyến Mãi',
      icon: Tag,
      badge: String(promotions.filter((p) => p.active).length),
    },
    { id: 'shipping', label: 'Cấu Hình Phí Ship', icon: Truck },
    {
      id: 'maintenance',
      label: 'Bảo Trì & Hệ Thống',
      icon: Wrench,
      badge: maintenance.enabled
        ? 'ON'
        : activeMaintenanceModulesCount > 0
          ? `${activeMaintenanceModulesCount} mục`
          : undefined,
    },
  ];

  const simFee = calculateShippingFee(simKm, simSub, simExpress);

  return (
    <div className="flex min-h-screen bg-[#060811] text-[#F7F3EC]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between border-r border-[#C8A464]/20 bg-[#090C16] px-5 py-6 lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A464]/60 bg-[#C8A464]/12 text-[#E6CFA3]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm tracking-[0.16em] uppercase">
                {SHOP_INFO.name}
              </p>
              <p className="text-[9px] tracking-[0.22em] text-[#C8A464] uppercase">
                Executive Admin Suite
              </p>
            </div>
          </div>

          <nav className="mt-6 space-y-1.5" aria-label="Menu quản trị admin">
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
                      ? 'border-l-2 border-[#C8A464] bg-gradient-to-r from-[#C8A464]/18 to-transparent font-semibold text-[#E6CFA3]'
                      : 'text-white/65 hover:bg-white/[0.03] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold ${
                        item.badge === 'ON'
                          ? 'bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/50'
                          : 'bg-[#C8A464]/20 text-[#E6CFA3]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 border-t border-white/10 pt-5">
          <div className="border border-white/10 bg-white/[0.025] px-3.5 py-2.5">
            <p className="text-xs font-medium text-[#F7F3EC]">{portalUser?.name}</p>
            <p className="text-[10px] text-[#C8A464]">{portalUser?.title}</p>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => navigate('/staff')}
              className="flex items-center justify-center gap-1 border border-white/12 bg-white/[0.03] py-2 text-[10px] tracking-[0.1em] text-white/80 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
            >
              <ChefHat className="h-3.5 w-3.5" />
              Staff
            </button>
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
            Đăng Xuất Admin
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
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col justify-between border-r border-[#C8A464]/30 bg-[#090C16] p-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-display text-sm tracking-[0.16em] text-[#E6CFA3] uppercase">
                  CACAO ADMIN
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/75"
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
                          ? 'bg-[#C8A464]/18 font-semibold text-[#E6CFA3]'
                          : 'text-white/70'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-[#C8A464]/20 px-2 py-0.5 font-mono text-[9px] text-[#E6CFA3]">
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
                  onClick={() => navigate('/staff')}
                  className="border border-white/15 py-2 text-[10px] uppercase text-white/80"
                >
                  Staff
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/shipper')}
                  className="border border-sky-400/35 bg-sky-500/12 py-2 text-[10px] uppercase text-sky-200"
                >
                  Shipper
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
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-[#060811]/90 px-4 py-3.5 backdrop-blur-xl sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center border border-white/15 text-white lg:hidden"
              aria-label="Mở menu quản trị"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[9px] tracking-[0.22em] text-[#C8A464] uppercase">
                Bảng Điều Khiển Quản Trị · Tách Biệt Khách Hàng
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
                  ? 'Đang kết nối bảo mật Supabase (Server-only API · Zero F12). Bấm để đồng bộ mới nhất.'
                  : 'Đang chạy bộ nhớ tạm. Cấu hình biến kết nối DB bảo mật trên Vercel Dashboard để lưu Supabase vĩnh viễn.'
              }
              className={`hidden items-center gap-1.5 border px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer md:inline-flex ${
                storageMode === 'supabase'
                  ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/20'
                  : 'border-amber-400/40 bg-amber-500/12 text-amber-200 hover:bg-amber-500/20'
              }`}
            >
              <Database className="h-3 w-3" />
              <span>{storageMode === 'supabase' ? 'Supabase Bảo Mật' : 'Chờ Env Supabase'}</span>
              <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} />
            </button>
            {maintenance.enabled && (
              <span className="hidden items-center gap-1.5 border border-rose-500/45 bg-rose-500/15 px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-rose-200 uppercase sm:inline-flex">
                <Wrench className="h-3 w-3" />
                Đang Bật Bảo Trì
              </span>
            )}
            <button
              type="button"
              onClick={() => navigate('/staff')}
              className="hidden items-center gap-1.5 border border-[#C8A464]/35 bg-[#C8A464]/10 px-3 py-1.5 text-[10px] tracking-[0.14em] text-[#E6CFA3] uppercase transition-colors hover:bg-[#C8A464] hover:text-[#060811] cursor-pointer sm:inline-flex"
            >
              <ChefHat className="h-3.5 w-3.5" />
              Mở Cổng Staff
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[10px] tracking-[0.14em] text-white/80 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Xem Web</span>
            </button>
          </div>
        </header>

        {/* Live toast feedback */}
        {toastMsg && (
          <div className="fixed right-4 bottom-4 z-50 flex items-center gap-2 border border-[#C8A464]/60 bg-[#0B0F1C]/95 px-4 py-3 text-xs text-[#E6CFA3] shadow-2xl backdrop-blur-xl">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1380px] flex-1 space-y-6 p-4 sm:p-8">
          {/* ================= TAB 1: ANALYTICS ================= */}
          {activeTab === 'analytics' && (
            <>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="inline-flex border border-white/12 bg-white/[0.02] p-1">
                  {(
                    [
                      { id: 'day', label: 'Theo Ngày' },
                      { id: 'month', label: 'Theo Tháng' },
                      { id: 'year', label: 'Theo Năm' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPeriod(p.id)}
                      className={`px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase transition-all cursor-pointer ${
                        period === p.id
                          ? 'bg-[#9E1B32] text-[#FFF8EE] shadow-md'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="inline-flex items-center justify-center gap-2 border border-[#C8A464]/45 bg-[#C8A464]/10 px-4 py-2.5 text-[10px] font-semibold tracking-[0.16em] text-[#E6CFA3] uppercase transition-colors hover:bg-[#C8A464] hover:text-[#060811] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Xuất Báo Cáo CSV
                </button>
              </div>

              {/* KPI Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="border border-[#C8A464]/28 bg-gradient-to-br from-white/[0.05] to-white/[0.015] p-5">
                  <div className="flex items-center justify-between text-white/55">
                    <span className="text-[10px] tracking-[0.18em] uppercase">Doanh Thu Gộp</span>
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="mt-2 font-serif text-3xl text-[#E6CFA3]">
                    {formatVND(analytics.revenue)}
                  </p>
                  <p className="mt-1.5 text-[11px] text-emerald-300">
                    {analytics.growthPct} so với kỳ trước · {analytics.ordersCount} đơn
                  </p>
                </div>

                <div className="border border-white/12 bg-white/[0.025] p-5">
                  <div className="flex items-center justify-between text-white/55">
                    <span className="text-[10px] tracking-[0.18em] uppercase">
                      Tiền Nhập Nguyên Liệu
                    </span>
                    <Package className="h-4 w-4 text-amber-300" />
                  </div>
                  <p className="mt-2 font-serif text-3xl text-amber-200">
                    {formatVND(analytics.ingredientsCost)}
                  </p>
                  <p className="mt-1.5 text-[11px] text-white/55">
                    Chiếm{' '}
                    {analytics.revenue > 0
                      ? ((analytics.ingredientsCost / analytics.revenue) * 100).toFixed(1)
                      : '0'}
                    % doanh thu (COGS)
                  </p>
                </div>

                <div className="border border-white/12 bg-white/[0.025] p-5">
                  <div className="flex items-center justify-between text-white/55">
                    <span className="text-[10px] tracking-[0.18em] uppercase">
                      Chi Phí Vận Hành
                    </span>
                    <Receipt className="h-4 w-4 text-rose-300" />
                  </div>
                  <p className="mt-2 font-serif text-3xl text-rose-200">
                    {formatVND(analytics.operatingCost)}
                  </p>
                  <p className="mt-1.5 text-[11px] text-white/55">
                    Mặt bằng, nhân sự, điện lò &amp; marketing
                  </p>
                </div>

                <div className="border border-emerald-400/35 bg-gradient-to-br from-emerald-500/12 to-white/[0.015] p-5">
                  <div className="flex items-center justify-between text-white/60">
                    <span className="text-[10px] tracking-[0.18em] uppercase">Lợi Nhuận Ròng</span>
                    {analytics.profit >= 0 ? (
                      <Wallet className="h-4 w-4 text-teal-300" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-rose-400" />
                    )}
                  </div>
                  <p className="mt-2 font-serif text-3xl text-teal-200">
                    {formatVND(analytics.profit)}
                  </p>
                  <p className="mt-1.5 text-[11px] text-teal-300/90">
                    Biên ròng {profitMargin}% · TB {formatVND(aov)}/đơn
                  </p>
                </div>
              </div>

              {/* Chart + Channel Breakdown */}
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="border border-white/12 bg-white/[0.02] p-5 xl:col-span-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] tracking-[0.2em] text-[#C8A464] uppercase">
                        Biểu Đồ Tài Chính Tương Tác
                      </p>
                      <h2 className="mt-0.5 font-serif text-xl">{analytics.title}</h2>
                    </div>
                    <span className="text-[10px] text-white/45">
                      Di chuột / chạm vào cột để xem chi tiết
                    </span>
                  </div>
                  <FinancialChart data={analytics.series} />
                </div>

                <div className="flex flex-col gap-5 xl:col-span-4">
                  {/* Channel Mix */}
                  <div className="border border-white/12 bg-white/[0.02] p-5">
                    <p className="text-[10px] tracking-[0.2em] text-[#C8A464] uppercase">
                      Cơ Cấu Kênh Bán Hôm Nay
                    </p>
                    <div className="mt-4 space-y-3.5 text-xs">
                      <div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Đơn Online (Web &amp; Zalo/Hotline)</span>
                          <span className="font-semibold text-[#E6CFA3]">
                            {channelBreakdown.onlinePct}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full bg-white/10">
                          <div
                            className="h-full bg-gradient-to-r from-[#9E1B32] to-[#E6CFA3]"
                            style={{ width: `${channelBreakdown.onlinePct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-white/50">
                          {formatVND(channelBreakdown.online)} (Web:{' '}
                          {formatVND(channelBreakdown.webOnline)} · Zalo:{' '}
                          {formatVND(channelBreakdown.zaloHotline)})
                        </p>
                      </div>

                      <div>
                        <div className="flex justify-between">
                          <span className="text-white/80">Máy POS Quầy Độc Lập (Ghi Chốt Ca)</span>
                          <span className="font-semibold text-teal-300">
                            {channelBreakdown.posPct}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full bg-white/10">
                          <div
                            className="h-full bg-teal-400"
                            style={{ width: `${channelBreakdown.posPct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-white/50">
                          {formatVND(channelBreakdown.pos)} (Nhập tổng cuối ca từ máy POS tại tiệm)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Today's 3 Shifts Overview */}
                  <div className="flex-1 border border-white/12 bg-white/[0.02] p-5">
                    <p className="text-[10px] tracking-[0.2em] text-[#C8A464] uppercase">
                      Hiệu Suất 3 Ca Nhân Viên Hôm Nay
                    </p>
                    <div className="mt-3.5 space-y-2.5">
                      {(['morning', 'afternoon', 'evening'] as ShiftId[]).map((s) => {
                        const sOrders = validOrders.filter((o) => o.shift === s);
                        const sRev = sOrders.reduce((acc, o) => acc + o.total, 0);
                        return (
                          <div
                            key={s}
                            className="flex items-center justify-between border border-white/8 bg-white/[0.02] px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <p className="font-medium text-[#F7F3EC]">
                                {SHIFT_META[s].label}{' '}
                                <span className="text-[10px] text-white/45">
                                  ({SHIFT_META[s].timeRange})
                                </span>
                              </p>
                              <p className="text-[10px] text-white/50">
                                Trưởng ca: {SHIFT_META[s].lead} · {sOrders.length} đơn
                              </p>
                            </div>
                            <span className="font-serif text-lg text-[#E6CFA3]">
                              {formatVND(sRev)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Top Selling Products */}
              <div className="border border-white/12 bg-white/[0.02] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-[#C8A464] uppercase">
                      Hiệu Quả Sản Phẩm Hôm Nay
                    </p>
                    <h3 className="mt-0.5 font-serif text-xl">Top Bánh Đem Lại Doanh Thu Cao</h3>
                  </div>
                  <ShoppingBag className="h-4 w-4 text-[#C8A464]" />
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] tracking-[0.16em] text-white/45 uppercase">
                        <th className="py-2.5">Sản Phẩm</th>
                        <th className="py-2.5 text-right">SL Bán</th>
                        <th className="py-2.5 text-right">Doanh Thu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {topSellingItems.map((row) => (
                        <tr key={row.name} className="hover:bg-white/[0.02]">
                          <td className="py-3 font-medium text-[#F7F3EC]">{row.name}</td>
                          <td className="py-3 text-right font-mono text-white/75">{row.qty}</td>
                          <td className="py-3 text-right font-serif text-base text-[#E6CFA3]">
                            {formatVND(row.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 2: INGREDIENTS ================= */}
          {activeTab === 'ingredients' && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="space-y-4 xl:col-span-8">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="border border-[#C8A464]/30 bg-white/[0.03] p-4">
                    <span className="text-[10px] tracking-[0.16em] text-white/50 uppercase">
                      Tổng Nhập Kỳ Này
                    </span>
                    <p className="mt-1 font-serif text-2xl text-[#E6CFA3]">
                      {formatVND(liveIngredientTotal)}
                    </p>
                  </div>
                  <div className="border border-white/12 bg-white/[0.025] p-4">
                    <span className="text-[10px] tracking-[0.16em] text-white/50 uppercase">
                      Số Phiếu Nhập Kho
                    </span>
                    <p className="mt-1 font-serif text-2xl">{ingredients.length} phiếu</p>
                  </div>
                  <div className="border border-amber-400/35 bg-amber-500/10 p-4">
                    <span className="text-[10px] tracking-[0.16em] text-amber-200 uppercase">
                      Cảnh Báo Sắp Hết
                    </span>
                    <p className="mt-1 font-serif text-2xl text-amber-300">
                      {ingredients.filter((i) => i.stockStatus !== 'ok').length} nguyên liệu
                    </p>
                  </div>
                </div>

                <div className="border border-white/12 bg-white/[0.02] p-4 sm:p-5">
                  <h2 className="font-serif text-xl">Nhật Ký Nhập Nguyên Vật Liệu &amp; Tồn Bếp</h2>
                  <div className="mt-4 space-y-2.5">
                    {ingredients.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 border border-white/10 bg-white/[0.02] p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="border border-white/15 px-2 py-0.5 text-[9px] tracking-[0.12em] text-[#C8A464] uppercase">
                              {item.category}
                            </span>
                            <span className="font-mono text-[10px] text-white/45">{item.date}</span>
                          </div>
                          <p className="mt-1 font-medium text-[#F7F3EC]">{item.name}</p>
                          <p className="text-[11px] text-white/55">
                            {item.quantityLabel} · NCC: {item.supplier}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                          <span className="font-serif text-xl text-[#E6CFA3]">
                            {formatVND(item.totalCost)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const next =
                                item.stockStatus === 'ok'
                                  ? 'low'
                                  : item.stockStatus === 'low'
                                  ? 'critical'
                                  : 'ok';
                              updateIngredientStatus(item.id, next);
                            }}
                            className={`px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] uppercase cursor-pointer ${
                              item.stockStatus === 'ok'
                                ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/35'
                                : item.stockStatus === 'low'
                                ? 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/40'
                                : 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/50'
                            }`}
                          >
                            {item.stockStatus === 'ok'
                              ? 'Đủ dùng'
                              : item.stockStatus === 'low'
                              ? 'Sắp hết'
                              : 'Nhập gấp'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeIngredientPurchase(item.id)}
                            className="text-white/35 hover:text-rose-400 cursor-pointer"
                            aria-label="Xóa phiếu nhập"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleAddIngredient}
                className="h-fit space-y-4 border border-[#C8A464]/30 bg-white/[0.025] p-5 xl:col-span-4"
              >
                <h3 className="flex items-center gap-2 font-serif text-xl text-[#E6CFA3]">
                  <Plus className="h-4 w-4" />
                  Ghi Phiếu Nhập Nguyên Liệu
                </h3>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                    Tên Nguyên Vật Liệu *
                  </label>
                  <input
                    type="text"
                    required
                    value={ingName}
                    onChange={(e) => setIngName(e.target.value)}
                    placeholder="VD: Kem Whipping Anchor 1L"
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                    Nhóm Nguyên Liệu
                  </label>
                  <select
                    value={ingCat}
                    onChange={(e) => setIngCat(e.target.value as IngredientPurchase['category'])}
                    className="mt-1.5 w-full border border-white/15 bg-[#0C101C] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  >
                    <option value="Bơ & Sữa">Bơ &amp; Sữa</option>
                    <option value="Bột & Cacao">Bột &amp; Cacao</option>
                    <option value="Trái Cây Tươi">Trái Cây Tươi</option>
                    <option value="Hạt & Nhân">Hạt &amp; Nhân</option>
                    <option value="Bao Bì & Ruy Băng">Bao Bì &amp; Ruy Băng</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Số Lượng
                    </label>
                    <input
                      type="text"
                      value={ingQty}
                      onChange={(e) => setIngQty(e.target.value)}
                      placeholder="VD: 12 kg"
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Tổng Tiền (VNĐ) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1000}
                      step={1000}
                      value={ingCost}
                      onChange={(e) => setIngCost(e.target.value)}
                      placeholder="2500000"
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                    Nhà Cung Cấp
                  </label>
                  <input
                    type="text"
                    value={ingSupplier}
                    onChange={(e) => setIngSupplier(e.target.value)}
                    placeholder="VD: Nhất Hương / Đà Lạt Farm"
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-sheen w-full bg-[#9E1B32] py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
                >
                  Lưu Phiếu Nhập Kho
                </button>
              </form>
            </div>
          )}

          {/* ================= TAB 3: MONTHLY EXPENSES ================= */}
          {activeTab === 'expenses' && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="space-y-4 xl:col-span-8">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="border border-[#C8A464]/30 bg-white/[0.03] p-4">
                    <span className="text-[10px] tracking-[0.16em] text-white/50 uppercase">
                      Tổng Chi Phí Tháng 12
                    </span>
                    <p className="mt-1 font-serif text-2xl text-[#E6CFA3]">
                      {formatVND(liveMonthlyExpenseTotal)}
                    </p>
                  </div>
                  <div className="border border-emerald-400/25 bg-emerald-500/8 p-4">
                    <span className="text-[10px] tracking-[0.16em] text-emerald-200 uppercase">
                      Đã Thanh Toán
                    </span>
                    <p className="mt-1 font-serif text-2xl text-emerald-300">
                      {formatVND(expenses.filter((e) => e.paid).reduce((s, e) => s + e.amount, 0))}
                    </p>
                  </div>
                  <div className="border border-amber-400/30 bg-amber-500/10 p-4">
                    <span className="text-[10px] tracking-[0.16em] text-amber-200 uppercase">
                      Chờ Thanh Toán
                    </span>
                    <p className="mt-1 font-serif text-2xl text-amber-300">
                      {formatVND(expenses.filter((e) => !e.paid).reduce((s, e) => s + e.amount, 0))}
                    </p>
                  </div>
                </div>

                <div className="border border-white/12 bg-white/[0.02] p-4 sm:p-5">
                  <h2 className="font-serif text-xl">Bảng Chi Phí Cố Định &amp; Vận Hành Hàng Tháng</h2>
                  <div className="mt-4 space-y-2.5">
                    {expenses.map((exp) => (
                      <div
                        key={exp.id}
                        className="flex flex-col justify-between gap-3 border border-white/10 bg-white/[0.02] p-3.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="border border-white/15 px-2 py-0.5 text-[9px] tracking-[0.12em] text-[#C8A464] uppercase">
                            {exp.category}
                          </span>
                          <p className="mt-1 font-medium text-[#F7F3EC]">{exp.title}</p>
                          {exp.note && <p className="text-[11px] text-white/50">{exp.note}</p>}
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                          <span className="font-serif text-xl text-[#E6CFA3]">
                            {formatVND(exp.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleExpensePaid(exp.id)}
                            className={`px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] uppercase cursor-pointer ${
                              exp.paid
                                ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/35'
                                : 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/40'
                            }`}
                          >
                            {exp.paid ? 'Đã Chi' : 'Chưa Chi'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMonthlyExpense(exp.id)}
                            className="text-white/35 hover:text-rose-400 cursor-pointer"
                            aria-label="Xóa khoản chi"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleAddExpense}
                className="h-fit space-y-4 border border-[#C8A464]/30 bg-white/[0.025] p-5 xl:col-span-4"
              >
                <h3 className="flex items-center gap-2 font-serif text-xl text-[#E6CFA3]">
                  <Plus className="h-4 w-4" />
                  Thêm Khoản Chi Hàng Tháng
                </h3>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                    Tên Khoản Chi *
                  </label>
                  <input
                    type="text"
                    required
                    value={expTitle}
                    onChange={(e) => setExpTitle(e.target.value)}
                    placeholder="VD: In túi giấy thương hiệu CACAO"
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                    Danh Mục Chi Phí
                  </label>
                  <select
                    value={expCat}
                    onChange={(e) => setExpCat(e.target.value as MonthlyExpense['category'])}
                    className="mt-1.5 w-full border border-white/15 bg-[#0C101C] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  >
                    <option value="Mặt Bằng">Mặt Bằng</option>
                    <option value="Điện Nước & Lò">Điện Nước &amp; Lò</option>
                    <option value="Nhân Sự">Nhân Sự</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Bảo Trì Thiết Bị">Bảo Trì Thiết Bị</option>
                    <option value="Vận Hành Khác">Vận Hành Khác</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                    Số Tiền (VNĐ) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={1000}
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder="3500000"
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                    Ghi Chú
                  </label>
                  <input
                    type="text"
                    value={expNote}
                    onChange={(e) => setExpNote(e.target.value)}
                    placeholder="Hóa đơn / kỳ thanh toán..."
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-sheen w-full bg-[#9E1B32] py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
                >
                  Lưu Khoản Chi
                </button>
              </form>
            </div>
          )}

          {/* ================= TAB 4: PROMOTIONS ================= */}
          {activeTab === 'promotions' && (
            <div className="space-y-6">
              {/* Live Storefront Banner Config */}
              <div className="border border-[#C8A464]/35 bg-gradient-to-r from-[#9E1B32]/15 via-[#0E1220] to-[#C8A464]/10 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#E6CFA3] uppercase">
                      <Sparkles className="h-3.5 w-3.5 text-[#C8A464]" />
                      Dải Banner Ưu Đãi Đầu Trang Khách Hàng
                    </p>
                    <p className="mt-0.5 text-xs text-white/60">
                      Hiển thị thanh thông báo ưu đãi tinh tế phía trên trang chủ khi bật.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      updatePromoBanner({ enabled: !promoBanner.enabled });
                      notify(
                        promoBanner.enabled
                          ? 'Đã ẩn banner ưu đãi trang khách'
                          : 'Đã bật banner ưu đãi trang khách!'
                      );
                    }}
                    className={`px-4 py-2 text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer ${
                      promoBanner.enabled
                        ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50'
                        : 'border border-white/20 text-white/60'
                    }`}
                  >
                    {promoBanner.enabled ? 'Đang Hiển Thị' : 'Đang Ẩn'}
                  </button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-12">
                  <input
                    type="text"
                    value={promoBanner.text}
                    onChange={(e) => updatePromoBanner({ text: e.target.value })}
                    className="border border-white/15 bg-black/30 px-3.5 py-2.5 text-base text-white focus:border-[#C8A464] focus:outline-none sm:col-span-9 md:text-xs"
                  />
                  <input
                    type="text"
                    value={promoBanner.code}
                    onChange={(e) => updatePromoBanner({ code: e.target.value.toUpperCase() })}
                    placeholder="Mã nổi bật"
                    className="border border-white/15 bg-black/30 px-3.5 py-2.5 font-mono text-base text-[#E6CFA3] uppercase focus:border-[#C8A464] focus:outline-none sm:col-span-3 md:text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                <div className="space-y-3 xl:col-span-8">
                  {promotions.map((promo) => {
                    const pct = Math.min(100, Math.round((promo.usedCount / promo.usageLimit) * 100));
                    return (
                      <div
                        key={promo.id}
                        className="border border-white/12 bg-white/[0.025] p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="border border-[#C8A464]/60 bg-[#C8A464]/15 px-2.5 py-0.5 font-mono text-xs font-bold tracking-[0.14em] text-[#E6CFA3]">
                                {promo.code}
                              </span>
                              <span className="text-xs font-medium text-white">{promo.title}</span>
                            </div>
                            <p className="mt-1.5 text-xs text-white/65">{promo.description}</p>
                            <p className="mt-1 text-[10px] text-white/45">
                              Đơn tối thiểu: {formatVND(promo.minOrder)} · HSD: {promo.expiresAt}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => togglePromotion(promo.id)}
                              className={`px-3 py-1.5 text-[9px] font-semibold tracking-[0.14em] uppercase cursor-pointer ${
                                promo.active
                                  ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40'
                                  : 'border border-white/15 text-white/50'
                              }`}
                            >
                              {promo.active ? 'Đang Chạy' : 'Tạm Tắt'}
                            </button>
                            <button
                              type="button"
                              onClick={() => removePromotion(promo.id)}
                              className="p-1.5 text-white/35 hover:text-rose-400 cursor-pointer"
                              aria-label="Xóa mã ưu đãi"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-3.5">
                          <div className="flex justify-between text-[10px] text-white/50">
                            <span>Đã sử dụng {promo.usedCount} / {promo.usageLimit} lượt</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full bg-white/10">
                            <div
                              className="h-full bg-gradient-to-r from-[#9E1B32] to-[#E6CFA3]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleAddPromo}
                  className="h-fit space-y-4 border border-[#C8A464]/30 bg-white/[0.025] p-5 xl:col-span-4"
                >
                  <h3 className="flex items-center gap-2 font-serif text-xl text-[#E6CFA3]">
                    <Plus className="h-4 w-4" />
                    Tạo Mã Ưu Đãi Mới
                  </h3>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Mã Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="VD: NOEL2026"
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-base text-[#E6CFA3] uppercase focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Tên Chương Trình *
                    </label>
                    <input
                      type="text"
                      required
                      value={promoTitle}
                      onChange={(e) => setPromoTitle(e.target.value)}
                      placeholder="VD: Giảm Giá Lễ Giáng Sinh"
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Loại Giảm
                      </label>
                      <select
                        value={promoType}
                        onChange={(e) => setPromoType(e.target.value as PromotionRule['type'])}
                        className="mt-1.5 w-full border border-white/15 bg-[#0C101C] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                      >
                        <option value="percent">Giảm %</option>
                        <option value="fixed">Giảm VNĐ</option>
                        <option value="freeship">Miễn Ship</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Giá Trị
                      </label>
                      <input
                        type="number"
                        value={promoVal}
                        onChange={(e) => setPromoVal(e.target.value)}
                        disabled={promoType === 'freeship'}
                        className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white disabled:opacity-40 focus:border-[#C8A464] focus:outline-none md:text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Đơn Tối Thiểu
                      </label>
                      <input
                        type="number"
                        step={10000}
                        value={promoMin}
                        onChange={(e) => setPromoMin(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Giới Hạn Lượt
                      </label>
                      <input
                        type="number"
                        value={promoLimit}
                        onChange={(e) => setPromoLimit(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="btn-sheen w-full bg-[#9E1B32] py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
                  >
                    Kích Hoạt Mã Khuyến Mãi
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ================= TAB 5: SHIPPING CONFIG ================= */}
          {activeTab === 'shipping' && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="space-y-5 border border-white/12 bg-white/[0.025] p-5 xl:col-span-8">
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#C8A464] uppercase">
                    Đồng Bộ Tự Động Với Giỏ Hàng Khách &amp; Điều Phối Shipper
                  </p>
                  <h2 className="mt-0.5 font-serif text-2xl">
                    Cấu Hình Chi Phí Ship Hàng &amp; Điểm Xuất Phát Google Maps
                  </h2>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-white/55 uppercase">
                    <MapPin className="h-3.5 w-3.5 text-[#C8A464]" />
                    Địa Chỉ Gốc Tiệm Bánh CACAO (Làm Điểm Xuất Phát Google Maps)
                  </label>
                  <input
                    type="text"
                    value={shipping.shopAddress}
                    onChange={(e) => updateShippingConfig({ shopAddress: e.target.value })}
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Freeship Từ Đơn (VNĐ)
                    </label>
                    <input
                      type="number"
                      step={50000}
                      value={shipping.freeShipThreshold}
                      onChange={(e) =>
                        updateShippingConfig({ freeShipThreshold: Number(e.target.value) || 0 })
                      }
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-[#E6CFA3] focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Phí Ship Cơ Bản (VNĐ)
                    </label>
                    <input
                      type="number"
                      step={5000}
                      value={shipping.baseFee}
                      onChange={(e) =>
                        updateShippingConfig({ baseFee: Number(e.target.value) || 0 })
                      }
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Phụ Phí Hỏa Tốc Giữ Lạnh
                    </label>
                    <input
                      type="number"
                      step={5000}
                      value={shipping.expressColdSurcharge}
                      onChange={(e) =>
                        updateShippingConfig({
                          expressColdSurcharge: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white focus:border-[#C8A464] focus:outline-none md:text-xs"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-[10px] tracking-[0.18em] text-[#C8A464] uppercase">
                    Bảng Giá Theo Bán Kính Giao Hàng
                  </p>
                  <div className="space-y-2.5">
                    {shipping.zones.map((zone) => (
                      <div
                        key={zone.id}
                        className="grid items-center gap-3 border border-white/10 bg-white/[0.02] p-3 sm:grid-cols-12"
                      >
                        <div className="sm:col-span-5">
                          <p className="text-xs font-medium text-white">{zone.label}</p>
                          <p className="text-[10px] text-white/45">Dự kiến: {zone.eta}</p>
                        </div>
                        <div className="flex items-center gap-2 sm:col-span-4">
                          <span className="text-[10px] text-white/50">Tối đa</span>
                          <input
                            type="number"
                            value={zone.maxKm}
                            onChange={(e) => {
                              const next = shipping.zones.map((z) =>
                                z.id === zone.id ? { ...z, maxKm: Number(e.target.value) || 1 } : z
                              );
                              updateShippingConfig({ zones: next });
                            }}
                            className="w-16 border border-white/15 bg-black/30 px-2 py-1 text-center text-base text-white md:text-xs"
                          />
                          <span className="text-[10px] text-white/50">km</span>
                        </div>
                        <div className="flex items-center gap-2 sm:col-span-3">
                          <input
                            type="number"
                            step={5000}
                            value={zone.fee}
                            onChange={(e) => {
                              const next = shipping.zones.map((z) =>
                                z.id === zone.id ? { ...z, fee: Number(e.target.value) || 0 } : z
                              );
                              updateShippingConfig({ zones: next });
                            }}
                            className="w-full border border-white/15 bg-black/30 px-2.5 py-1 text-right font-mono text-base text-[#E6CFA3] md:text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Shipping Calculator Simulator */}
              <div className="h-fit space-y-4 border border-[#C8A464]/35 bg-gradient-to-b from-white/[0.04] to-transparent p-5 xl:col-span-4">
                <h3 className="font-serif text-xl text-[#E6CFA3]">Tính Thử Phí Ship Thực Tế</h3>
                <p className="text-xs text-white/60">
                  Kiểm tra tức thì công thức phí giao hàng sẽ hiển thị cho khách ở Giỏ Hàng.
                </p>
                <div>
                  <label className="flex justify-between text-[11px] text-white/75">
                    <span>Khoảng cách giao:</span>
                    <strong className="text-[#E6CFA3]">{simKm} km</strong>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={18}
                    value={simKm}
                    onChange={(e) => setSimKm(Number(e.target.value))}
                    className="mt-2 w-full accent-[#C8A464]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                    Giá trị giỏ hàng (VNĐ)
                  </label>
                  <input
                    type="number"
                    step={50000}
                    value={simSub}
                    onChange={(e) => setSimSub(Number(e.target.value) || 0)}
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white md:text-xs"
                  />
                </div>
                <label className="flex items-center gap-2.5 text-xs text-white/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simExpress}
                    onChange={(e) => setSimExpress(e.target.checked)}
                    className="h-4 w-4 accent-[#9E1B32]"
                  />
                  Giao Hỏa Tốc Thùng Giữ Lạnh (+{formatVND(shipping.expressColdSurcharge)})
                </label>

                <div className="border-t border-white/12 pt-4">
                  <span className="text-[10px] tracking-[0.18em] text-white/50 uppercase">
                    Phí Ship Khách Trả
                  </span>
                  <p className="mt-1 font-serif text-3xl text-[#E6CFA3]">
                    {simFee === 0 ? 'Miễn Phí (0đ)' : formatVND(simFee)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 6: MAINTENANCE ================= */}
          {activeTab === 'maintenance' && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="space-y-5 xl:col-span-7">
                {/* Website Maintenance Switch */}
                <div
                  className={`border p-5 transition-colors ${
                    maintenance.enabled
                      ? 'border-rose-500/55 bg-rose-500/10'
                      : 'border-[#C8A464]/30 bg-white/[0.025]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                          maintenance.enabled
                            ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                            : 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        <Power className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[10px] tracking-[0.2em] text-white/55 uppercase">
                            Trạng Thái Trang Khách Hàng (/)
                          </p>
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] text-emerald-200 uppercase">
                            <Radio className="h-2.5 w-2.5 animate-pulse" />
                            Real-Time
                          </span>
                        </div>
                        <h2 className="font-serif text-2xl">
                          {maintenance.enabled
                            ? maintenance.mode === 'graceful_drain'
                              ? 'Bảo Trì Theo Phiên (Giữ Bản Cũ Cho Khách Đang Vào)'
                              : maintenance.mode === 'orders_only'
                                ? 'Đang Tạm Khóa Đặt Đơn Mới'
                                : 'Đang Khóa Toàn Trang (Real-Time)'
                            : 'Website Đang Hoạt Động Bình Thường'}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nextEnabled = !maintenance.enabled;
                        updateMaintenance({ enabled: nextEnabled }, true);
                        notify(
                          nextEnabled
                            ? maintenance.mode === 'graceful_drain'
                              ? 'Đã bật Bảo Trì Theo Phiên — Khách đang vào vẫn dùng bản cũ, khách mới/login sau nhận bản mới!'
                              : 'Đã bật bảo trì Real-Time — Trang khách cập nhật ngay lập tức!'
                            : 'Đã tắt bảo trì Real-Time — Trang khách tự mở lại không cần F5!'
                        );
                      }}
                      className={`px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer ${
                        maintenance.enabled
                          ? 'bg-emerald-500 text-[#060811] hover:bg-emerald-400'
                          : 'bg-[#9E1B32] text-white hover:bg-[#b5223c]'
                      }`}
                    >
                      {maintenance.enabled ? 'Tắt Bảo Trì Ngay' : 'Bật Chế Độ Bảo Trì'}
                    </button>
                  </div>

                  {/* 3 Maintenance Mode Cards */}
                  <div className="mt-5">
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Chọn Chế Độ Bảo Trì (Áp Dụng Real-Time)
                    </label>
                    <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                      {[
                        {
                          id: 'graceful_drain' as const,
                          title: 'Bảo Trì Theo Phiên (Giữ Bản Cũ)',
                          desc: 'Khách đang vào trước đó vẫn xài & đặt bánh bản cũ bình thường. Khách mới hoặc lần đăng nhập/truy cập sau mới vào bảo trì & cập nhật bản mới.',
                          badge: 'Khuyên dùng',
                        },
                        {
                          id: 'full_site' as const,
                          title: 'Khóa Toàn Trang Tức Thì',
                          desc: 'Chặn toàn bộ khách hàng ngay lập tức (kể cả người đang mở trang web) chuyển thẳng sang màn hình bảo trì.',
                          badge: 'Khẩn cấp',
                        },
                        {
                          id: 'orders_only' as const,
                          title: 'Chỉ Khóa Đặt Hàng',
                          desc: 'Khách vẫn xem bộ sưu tập & xoay bánh 3D bình thường, chỉ tạm tắt nút gửi đơn thanh toán.',
                          badge: 'Nhẹ nhàng',
                        },
                      ].map((opt) => {
                        const selected = maintenance.mode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              updateMaintenance({ mode: opt.id }, true);
                              notify(`Đã chuyển chế độ bảo trì sang: ${opt.title}`);
                            }}
                            className={`flex flex-col justify-between border p-3 text-left transition-all cursor-pointer ${
                              selected
                                ? 'border-[#C8A464] bg-[#C8A464]/14 text-white shadow-[0_0_0_1px_rgba(200,164,100,0.35)]'
                                : 'border-white/12 bg-black/25 text-white/70 hover:border-white/30'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-[#F7F3EC]">
                                  {opt.title}
                                </span>
                              </div>
                              <p className="mt-1.5 text-[11px] leading-relaxed text-white/60">
                                {opt.desc}
                              </p>
                            </div>
                            <span
                              className={`mt-2.5 inline-block w-fit px-2 py-0.5 text-[9px] font-semibold tracking-[0.12em] uppercase ${
                                selected
                                  ? 'bg-[#C8A464] text-[#060811]'
                                  : 'bg-white/8 text-white/55'
                              }`}
                            >
                              {selected ? 'Đang Chọn' : opt.badge}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Release Version & Soft Rollout Panel */}
                  <div className="mt-4 border border-[#C8A464]/28 bg-black/25 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <GitBranch className="h-4 w-4 text-[#C8A464]" />
                        <span className="text-[11px] font-semibold tracking-[0.14em] text-[#E6CFA3] uppercase">
                          Quản Lý Phiên Bản Khách Hàng (Version Pinning)
                        </span>
                      </div>
                      {maintenance.enabled && maintenance.activatedAt && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-amber-200/90">
                          <Users className="h-3 w-3" />
                          Mốc giữ phiên cũ:{' '}
                          {new Date(maintenance.activatedAt).toLocaleTimeString('vi-VN')}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label className="block text-[10px] tracking-[0.14em] text-white/55 uppercase">
                          Phiên Bản Đích Hiện Tại
                        </label>
                        <input
                          type="text"
                          value={maintenance.releaseVersion || 'v1.0.0'}
                          onChange={(e) =>
                            updateMaintenance({ releaseVersion: e.target.value }, false)
                          }
                          className="mt-1 w-full border border-white/15 bg-black/40 px-3 py-2 font-mono text-base text-[#E6CFA3] md:text-xs"
                        />
                      </div>
                      <div className="flex items-end sm:col-span-7">
                        <button
                          type="button"
                          onClick={() => {
                            const nextV = bumpReleaseVersion();
                            notify(
                              `Đã phát hành ${nextV}! Khách cũ tiếp tục dùng bản cũ ổn định — lần đăng nhập / truy cập sau sẽ tự cập nhật lên ${nextV}.`
                            );
                          }}
                          className="inline-flex w-full items-center justify-center gap-2 border border-[#C8A464]/55 bg-[#C8A464]/15 px-4 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#E6CFA3] uppercase transition-colors hover:bg-[#C8A464] hover:text-[#060811] cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Phát Hành Phiên Bản Mới (+0.1)
                        </button>
                      </div>
                    </div>

                    <label className="mt-3 flex items-center gap-2.5 text-xs text-white/75 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={maintenance.showLegacyNotice !== false}
                        onChange={(e) =>
                          updateMaintenance({ showLegacyNotice: e.target.checked }, true)
                        }
                        className="h-4 w-4 accent-[#C8A464]"
                      />
                      <span>
                        Hiện thanh thông báo mềm cho khách đang dùng bản cũ (không chặn thao tác, có
                        nút cập nhật chủ động)
                      </span>
                    </label>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Dự Kiến Mở Lại
                      </label>
                      <input
                        type="text"
                        value={maintenance.expectedResume}
                        onChange={(e) =>
                          updateMaintenance({ expectedResume: e.target.value }, false)
                        }
                        className="mt-1.5 w-full border border-white/15 bg-black/30 px-3 py-2 text-base text-white md:text-xs"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2.5 pb-2 text-xs text-white/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={maintenance.showHotline}
                          onChange={(e) =>
                            updateMaintenance({ showHotline: e.target.checked }, true)
                          }
                          className="h-4 w-4 accent-[#9E1B32]"
                        />
                        Hiển thị nút gọi Hotline đặt bánh gấp trên màn hình bảo trì
                      </label>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Tiêu Đề Thông Báo
                      </label>
                      <input
                        type="text"
                        value={maintenance.headline}
                        onChange={(e) => updateMaintenance({ headline: e.target.value }, false)}
                        className="mt-1.5 w-full border border-white/15 bg-black/30 px-3 py-2 text-base text-white md:text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Lời Nhắn Gửi Khách Hàng
                      </label>
                      <textarea
                        rows={3}
                        value={maintenance.message}
                        onChange={(e) => updateMaintenance({ message: e.target.value }, false)}
                        className="mt-1.5 w-full border border-white/15 bg-black/30 px-3 py-2 text-base text-white md:text-xs"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-white/60">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
                      Cổng Admin (/admin) và Staff (/staff) vẫn truy cập bình thường khi bật bảo trì.
                    </span>
                    <div className="flex flex-wrap items-center gap-4">
                      <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] text-emerald-300 uppercase underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Mở Tab Khách Mới (Test)
                      </a>
                      <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="text-[10px] font-semibold tracking-[0.14em] text-[#E6CFA3] uppercase underline cursor-pointer"
                      >
                        Kiểm tra trang khách →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Module-Level Real-Time Maintenance Switches (Bank Transfer, Delivery, 3D Studio, etc.) */}
                <div className="border border-[#C8A464]/30 bg-white/[0.025] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] tracking-[0.2em] text-[#C8A464] uppercase">
                          Bảo Trì Riêng Từng Phân Hệ · Real-Time
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em] text-emerald-200 uppercase">
                          <Radio className="h-2.5 w-2.5 animate-pulse" />
                          Bật Là Áp Dụng Ngay
                        </span>
                      </div>
                      <h3 className="mt-0.5 font-serif text-xl">
                        Tùy Chọn Bảo Trì Riêng (Ngân Hàng, Giao Hàng, Studio 3D...)
                      </h3>
                      <p className="mt-1 text-xs text-white/60">
                        Bật bảo trì từng dịch vụ độc lập (giống bảo trì Ngân hàng / Napas 247) — các
                        phần khác của website vẫn bán bánh bình thường.
                      </p>
                    </div>
                    {activeMaintenanceModulesCount > 0 && (
                      <span className="border border-amber-400/45 bg-amber-500/15 px-3 py-1 font-mono text-[10px] font-semibold text-amber-200">
                        Đang bảo trì {activeMaintenanceModulesCount}/6 phân hệ
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        {
                          key: 'bankTransfer' as MaintenanceModuleKey,
                          title: 'Ngân Hàng / Chuyển Khoản QR',
                          subtitle: 'Khóa thanh toán chuyển khoản · tự chuyển khách sang COD tiền mặt',
                          icon: Landmark,
                        },
                        {
                          key: 'deliveryShipping' as MaintenanceModuleKey,
                          title: 'Giao Hàng Tận Nơi (Xe Lạnh)',
                          subtitle: 'Khóa chọn giao ship khi mưa bão / quá tải · chỉ nhận lấy tại tiệm',
                          icon: Truck,
                        },
                        {
                          key: 'onlineCheckout' as MaintenanceModuleKey,
                          title: 'Nhận Đơn Thanh Toán Online',
                          subtitle: 'Vẫn cho xem bánh & 3D, tạm khóa nút Xác Nhận Đặt Bánh',
                          icon: ShoppingBag,
                        },
                        {
                          key: 'customizer3d' as MaintenanceModuleKey,
                          title: 'Studio Thiết Kế Bánh 3D',
                          subtitle: 'Tạm bảo trì đặt bánh tạo hình riêng khi bếp quá tải',
                          icon: Sparkles,
                        },
                        {
                          key: 'promotions' as MaintenanceModuleKey,
                          title: 'Mã Ưu Đãi & Khuyến Mãi',
                          subtitle: 'Tạm ngưng ô nhập mã giảm giá / nâng cấp voucher',
                          icon: Tag,
                        },
                        {
                          key: 'memberLogin' as MaintenanceModuleKey,
                          title: 'Đăng Nhập Thành Viên',
                          subtitle: 'Tạm bảo trì tài khoản khách · vẫn đặt bánh không cần login',
                          icon: UserCheck,
                        },
                      ] as const
                    ).map((item) => {
                      const Icon = item.icon;
                      const cfg = maintenance.modules[item.key];
                      return (
                        <div
                          key={item.key}
                          className={`border p-3.5 transition-colors ${
                            cfg.enabled
                              ? 'border-amber-400/55 bg-amber-500/[0.09]'
                              : 'border-white/10 bg-black/25'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                                  cfg.enabled
                                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                                    : 'border-white/15 bg-white/[0.04] text-[#E6CFA3]'
                                }`}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-white">{item.title}</p>
                                <p className="mt-0.5 text-[10px] leading-relaxed text-white/55">
                                  {item.subtitle}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const next = !cfg.enabled;
                                updateMaintenanceModule(item.key, { enabled: next }, true);
                                notify(
                                  next
                                    ? `Đã BẬT bảo trì Real-Time: ${item.title}`
                                    : `Đã TẮT bảo trì Real-Time: ${item.title}`
                                );
                              }}
                              className={`shrink-0 px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                                cfg.enabled
                                  ? 'bg-amber-400 text-[#060811] hover:bg-amber-300'
                                  : 'border border-emerald-400/40 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/25'
                              }`}
                            >
                              {cfg.enabled ? 'Đang Bảo Trì' : 'Đang Chạy'}
                            </button>
                          </div>

                          <div className="mt-3 space-y-2 border-t border-white/10 pt-2.5">
                            <input
                              type="text"
                              value={cfg.note}
                              onChange={(e) =>
                                updateMaintenanceModule(
                                  item.key,
                                  { note: e.target.value },
                                  false
                                )
                              }
                              placeholder="Thông báo hiển thị cho khách..."
                              className="w-full border border-white/12 bg-black/35 px-2.5 py-1.5 text-base text-white/90 placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-[11px]"
                            />
                            <div className="flex items-center gap-2">
                              <span className="shrink-0 text-[9px] tracking-[0.12em] text-white/45 uppercase">
                                Dự kiến xong:
                              </span>
                              <input
                                type="text"
                                value={cfg.expectedResume ?? ''}
                                onChange={(e) =>
                                  updateMaintenanceModule(
                                    item.key,
                                    { expectedResume: e.target.value },
                                    false
                                  )
                                }
                                placeholder="VD: 01:00 hôm nay"
                                className="w-full border border-white/12 bg-black/35 px-2 py-1 text-base text-[#E6CFA3] placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-[10px]"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Kitchen Equipment Maintenance Log */}
                <div className="border border-white/12 bg-white/[0.025] p-5">
                  <h3 className="font-serif text-xl">Lịch Bảo Trì Lò Nướng &amp; Thiết Bị Bếp</h3>
                  <div className="mt-4 space-y-2.5">
                    {maintenanceLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-col justify-between gap-3 border border-white/10 bg-white/[0.02] p-3.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-medium text-white">{log.equipment}</p>
                          <p className="mt-0.5 text-[11px] text-white/55">
                            {log.date} · {log.technician}
                          </p>
                          <p className="mt-1 text-xs text-white/70">{log.note}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="font-serif text-lg text-[#E6CFA3]">
                            {formatVND(log.cost)}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleMaintenanceLogStatus(log.id)}
                            className={`px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] uppercase cursor-pointer ${
                              log.status === 'completed'
                                ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/35'
                                : 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/40'
                            }`}
                          >
                            {log.status === 'completed' ? 'Đã Xong' : 'Đã Lên Lịch'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Add Maintenance Log + Reset Demo */}
              <div className="space-y-5 xl:col-span-5">
                <form
                  onSubmit={handleAddMaintenanceLog}
                  className="space-y-4 border border-[#C8A464]/30 bg-white/[0.025] p-5"
                >
                  <h3 className="flex items-center gap-2 font-serif text-xl text-[#E6CFA3]">
                    <Plus className="h-4 w-4" />
                    Thêm Lịch Bảo Trì Thiết Bị
                  </h3>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Tên Thiết Bị *
                    </label>
                    <input
                      type="text"
                      required
                      value={mntEquip}
                      onChange={(e) => setMntEquip(e.target.value)}
                      placeholder="VD: Tủ cấp đông nguyên liệu"
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white md:text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Ngày Thực Hiện
                      </label>
                      <input
                        type="date"
                        value={mntDate}
                        onChange={(e) => setMntDate(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white md:text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                        Chi Phí Dự Kiến
                      </label>
                      <input
                        type="number"
                        step={50000}
                        value={mntCost}
                        onChange={(e) => setMntCost(e.target.value)}
                        className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white md:text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Đơn Vị Kỹ Thuật
                    </label>
                    <input
                      type="text"
                      value={mntTech}
                      onChange={(e) => setMntTech(e.target.value)}
                      placeholder="VD: Điện Lạnh Minh Khôi"
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white md:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] text-white/55 uppercase">
                      Hạng Mục Kiểm Tra
                    </label>
                    <input
                      type="text"
                      value={mntNote}
                      onChange={(e) => setMntNote(e.target.value)}
                      placeholder="Vệ sinh dàn nóng, thay gioăng..."
                      className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3 py-2 text-base text-white md:text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-sheen w-full bg-[#9E1B32] py-3 text-[11px] font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
                  >
                    Lưu Lịch Bảo Trì
                  </button>
                </form>

                <div className="border border-white/12 bg-white/[0.02] p-5">
                  <p className="text-[10px] tracking-[0.18em] text-white/50 uppercase">
                    Quản Lý Dữ Liệu Thử Nghiệm
                  </p>
                  <p className="mt-1.5 text-xs text-white/60">
                    Khôi phục toàn bộ đơn hàng, tồn kho, khuyến mãi và cấu hình về bộ dữ liệu mẫu ban đầu.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      notify('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu!');
                    }}
                    className="mt-4 inline-flex items-center gap-2 border border-white/20 px-4 py-2 text-[10px] tracking-[0.14em] text-white/80 uppercase hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Dữ Liệu Mẫu
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
