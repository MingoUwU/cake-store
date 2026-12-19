import type { CakeProduct } from './cakes';

export type PortalRole = 'admin' | 'staff' | 'shipper';
export type ShiftId = 'morning' | 'afternoon' | 'evening';
export type OrderStatus = 'pending' | 'baking' | 'shipping' | 'completed' | 'cancelled';
export type OrderChannel = 'online' | 'zalo_hotline';
export type PaymentMethod = 'cash' | 'transfer' | 'card';
export type ProductAvailability = 'available' | 'low_stock' | 'baking' | 'sold_out';

export interface PortalUser {
  id: string;
  email: string;
  name: string;
  role: PortalRole;
  title: string;
  shift?: ShiftId;
}

export interface ProductOverride {
  startingPrice?: number;
  badge?: string;
  subtitle?: string;
  availability?: ProductAvailability;
  dailyStock?: number;
}

export interface OrderItemLine {
  productId: string;
  name: string;
  sizeLabel: string;
  price: number;
  quantity: number;
  inscription?: string;
  image?: string;
}

export interface StoreOrder {
  id: string;
  createdAt: string; // ISO string
  deliveryDate: string;
  deliverySlot: string;
  shift: ShiftId;
  channel: OrderChannel;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paid: boolean;
  customerName: string;
  customerPhone: string;
  deliveryType: 'delivery' | 'pickup';
  deliveryAddress: string;
  distanceKm: number;
  isExpressCold: boolean;
  assignedShipper?: string;
  items: OrderItemLine[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shippingFee: number;
  total: number;
  note?: string;
  handledBy?: string;
}

export interface IngredientPurchase {
  id: string;
  name: string;
  category: 'Bơ & Sữa' | 'Bột & Cacao' | 'Trái Cây Tươi' | 'Hạt & Nhân' | 'Bao Bì & Ruy Băng';
  supplier: string;
  quantityLabel: string;
  totalCost: number;
  date: string; // YYYY-MM-DD
  stockStatus: 'ok' | 'low' | 'critical';
}

export interface MonthlyExpense {
  id: string;
  title: string;
  category: 'Mặt Bằng' | 'Điện Nước & Lò' | 'Nhân Sự' | 'Marketing' | 'Bảo Trì Thiết Bị' | 'Vận Hành Khác';
  amount: number;
  month: string; // YYYY-MM
  paid: boolean;
  note?: string;
}

export interface PromotionRule {
  id: string;
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'fixed' | 'freeship';
  value: number; // percent (0-100) or VND amount
  minOrder: number;
  maxDiscount?: number;
  active: boolean;
  usedCount: number;
  usageLimit: number;
  expiresAt: string;
}

export interface ShippingZone {
  id: string;
  label: string;
  maxKm: number;
  fee: number;
  eta: string;
}

export interface ShippingConfig {
  shopAddress: string;
  freeShipThreshold: number;
  baseFee: number;
  extraPerKm: number;
  baseKmIncluded: number;
  expressColdSurcharge: number;
  zones: ShippingZone[];
}

export interface MaintenanceLog {
  id: string;
  equipment: string;
  date: string;
  status: 'scheduled' | 'completed';
  cost: number;
  technician: string;
  note: string;
}

export type MaintenanceMode = 'full_site' | 'orders_only' | 'graceful_drain';

export type MaintenanceModuleKey =
  | 'bankTransfer'
  | 'deliveryShipping'
  | 'onlineCheckout'
  | 'customizer3d'
  | 'promotions'
  | 'memberLogin';

export interface ModuleMaintenanceItem {
  enabled: boolean;
  note: string;
  expectedResume?: string;
}

export type MaintenanceModulesMap = Record<MaintenanceModuleKey, ModuleMaintenanceItem>;

export interface MaintenanceConfig {
  enabled: boolean;
  mode: MaintenanceMode;
  headline: string;
  message: string;
  expectedResume: string;
  showHotline: boolean;
  releaseVersion: string;
  activatedAt?: string | null;
  showLegacyNotice?: boolean;
  updatedAt?: string;
  modules: MaintenanceModulesMap;
}

export interface PromoBannerConfig {
  enabled: boolean;
  text: string;
  code: string;
}

export interface ShiftHandover {
  id: string;
  date: string;
  shift: ShiftId;
  staffName: string;
  orderCount: number;
  revenue: number;
  cashCollected: number;
  transferCollected: number;
  posCounterRevenue?: number;
  note: string;
  closedAt: string;
}

export interface HistoricalMonthStat {
  month: string; // T1..T12
  revenue: number;
  ingredients: number;
  expenses: number;
  orders: number;
}

export interface HistoricalDayStat {
  label: string;
  revenue: number;
  ingredients: number;
  expenses: number;
  orders: number;
}

export const SHIFT_META: Record<
  ShiftId,
  { label: string; timeRange: string; lead: string; staff: string[]; focus: string }
> = {
  morning: {
    label: 'Ca Sáng',
    timeRange: '06:30 – 12:00',
    lead: 'Trần Minh Anh',
    staff: ['Trần Minh Anh', 'Nguyễn Quốc Bảo'],
    focus: 'Ra lò bánh mỳ ngũ cốc, hoa cúc, dừa lá dứa & nhận đơn bánh sinh nhật sớm',
  },
  afternoon: {
    label: 'Ca Chiều',
    timeRange: '12:00 – 17:30',
    lead: 'Lê Thảo Vy',
    staff: ['Lê Thảo Vy', 'Phạm Gia Huy'],
    focus: 'Su kem tươi, ốc quế kem, hoàn thiện & giao bánh kem sinh nhật, thôi nôi',
  },
  evening: {
    label: 'Ca Tối',
    timeRange: '17:30 – 21:30',
    lead: 'Võ Ngọc Hân',
    staff: ['Võ Ngọc Hân', 'Hoàng Đức Minh'],
    focus: 'Pizza handmade nóng, bánh mặn tối, giao bánh tiệc tối & chốt sổ quỹ',
  },
};

export const SHIPPER_ROSTER = [
  'Anh Tuấn · Giao Lạnh Nội Thành',
  'Minh Huy · Hỏa Tốc Giữ Form',
  'Đình Khoa · Shipper Quanh Khu Vực',
  'GrabExpress / AhaMove Thùng Lạnh',
];

export const INITIAL_SHIPPING_CONFIG: ShippingConfig = {
  shopAddress: '128 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
  freeShipThreshold: 500000,
  baseFee: 25000,
  baseKmIncluded: 3,
  extraPerKm: 5000,
  expressColdSurcharge: 25000,
  zones: [
    { id: 'z1', label: 'Nội khu gần tiệm (0 – 3 km)', maxKm: 3, fee: 20000, eta: '25 – 35 phút' },
    { id: 'z2', label: 'Nội thành tiêu chuẩn (3 – 7 km)', maxKm: 7, fee: 35000, eta: '40 – 55 phút' },
    { id: 'z3', label: 'Khu vực mở rộng (7 – 12 km)', maxKm: 12, fee: 55000, eta: '60 – 75 phút' },
    { id: 'z4', label: 'Ngoại thành xe giữ lạnh (> 12 km)', maxKm: 20, fee: 80000, eta: '75 – 100 phút' },
  ],
};

export const INITIAL_PROMOTIONS: PromotionRule[] = [
  {
    id: 'promo-1',
    code: 'CACAO15',
    title: 'Ưu Đãi Khách Mới & Sinh Nhật',
    description: 'Giảm 15% (tối đa 120.000đ) cho đơn bánh từ 300.000đ.',
    type: 'percent',
    value: 15,
    minOrder: 300000,
    maxDiscount: 120000,
    active: true,
    usedCount: 64,
    usageLimit: 200,
    expiresAt: '2026-12-31',
  },
  {
    id: 'promo-2',
    code: 'SINHNHAT50K',
    title: 'Quà Tặng Tiệc Sinh Nhật',
    description: 'Giảm trực tiếp 50.000đ cho đơn bánh kem từ 400.000đ.',
    type: 'fixed',
    value: 50000,
    minOrder: 400000,
    active: true,
    usedCount: 41,
    usageLimit: 150,
    expiresAt: '2026-12-31',
  },
  {
    id: 'promo-3',
    code: 'FREESHIP',
    title: 'Miễn Phí Giao Bánh Lạnh',
    description: 'Miễn phí vận chuyển tiêu chuẩn cho đơn từ 250.000đ.',
    type: 'freeship',
    value: 100,
    minOrder: 250000,
    active: true,
    usedCount: 89,
    usageLimit: 300,
    expiresAt: '2026-12-31',
  },
  {
    id: 'promo-4',
    code: 'BANCHIEU10',
    title: 'Khung Giờ Trà Chiều & Pizza',
    description: 'Giảm 10% cho đơn bánh nướng & su kem từ 150.000đ.',
    type: 'percent',
    value: 10,
    minOrder: 150000,
    maxDiscount: 60000,
    active: false,
    usedCount: 28,
    usageLimit: 100,
    expiresAt: '2026-12-28',
  },
];

export const INITIAL_PROMO_BANNER: PromoBannerConfig = {
  enabled: true,
  text: 'Ưu đãi tháng 12: Nhập mã CACAO15 giảm ngay 15% cho bánh kem đặt trước · Freeship đơn từ 500.000đ',
  code: 'CACAO15',
};

export const INITIAL_MAINTENANCE_MODULES: MaintenanceModulesMap = {
  bankTransfer: {
    enabled: false,
    note: 'Cổng chuyển khoản Ngân hàng / VietQR (Napas 247) đang bảo trì định kỳ. Quý khách vui lòng chọn Thanh toán tiền mặt (COD) khi nhận bánh.',
    expectedResume: '01:00 hôm nay',
  },
  deliveryShipping: {
    enabled: false,
    note: 'Đội xe giao bánh giữ lạnh đang quá tải / thời tiết xấu. Tiệm tạm chỉ nhận khách ghé lấy trực tiếp tại cửa hàng.',
    expectedResume: 'Sau 60 phút',
  },
  onlineCheckout: {
    enabled: false,
    note: 'Hệ thống nhận đơn online đang bảo trì ngắn. Quý khách vẫn xem bánh bình thường và gọi Hotline để chốt đơn nhanh.',
    expectedResume: '22:30 hôm nay',
  },
  customizer3d: {
    enabled: false,
    note: 'Studio Thiết Kế Bánh 3D đang bảo trì / bếp tạm ngưng nhận bánh tạo hình riêng. Quý khách vui lòng chọn các mẫu bánh có sẵn nhé!',
    expectedResume: '08:00 ngày mai',
  },
  promotions: {
    enabled: false,
    note: 'Hệ thống áp mã ưu đãi & voucher đang được nâng cấp. Tạm ngưng nhập mã giảm giá trong ít phút.',
    expectedResume: 'Trong 30 phút',
  },
  memberLogin: {
    enabled: false,
    note: 'Cổng tài khoản thành viên đang bảo trì đồng bộ dữ liệu. Quý khách vẫn đặt bánh tự do không cần đăng nhập.',
    expectedResume: 'Trong 30 phút',
  },
};

export const INITIAL_MAINTENANCE: MaintenanceConfig = {
  enabled: false,
  mode: 'full_site',
  headline: 'Tiệm Bánh CACAO Đang Nâng Cấp Hệ Thống',
  message:
    'Gian bếp và hệ thống đặt bánh trực tuyến đang được bảo trì định kỳ để mang lại trải nghiệm mượt mà hơn. Quý khách cần đặt bánh gấp vui lòng gọi trực tiếp Hotline nhé!',
  expectedResume: 'Hôm nay · 22:30',
  showHotline: true,
  releaseVersion: 'v1.0.0',
  activatedAt: null,
  showLegacyNotice: true,
  modules: INITIAL_MAINTENANCE_MODULES,
};

export const INITIAL_MAINTENANCE_LOGS: MaintenanceLog[] = [
  {
    id: 'mnt-1',
    equipment: 'Lò nướng đối lưu 4 khay Southstar',
    date: '2026-12-15',
    status: 'completed',
    cost: 850000,
    technician: 'Kỹ Thuật Điện Lạnh Minh Khôi',
    note: 'Vệ sinh thanh nhiệt, cân chuẩn nhiệt độ nướng bánh bông lan 165°C.',
  },
  {
    id: 'mnt-2',
    equipment: 'Tủ mát trưng bày bánh kem kính cong 1m5',
    date: '2026-12-18',
    status: 'completed',
    cost: 620000,
    technician: 'Kỹ Thuật Điện Lạnh Minh Khôi',
    note: 'Bơm gas lạnh, kiểm tra sấy kính chống đọng sương.',
  },
  {
    id: 'mnt-3',
    equipment: 'Máy đánh kem & nhồi bột 20L',
    date: '2026-12-24',
    status: 'scheduled',
    cost: 450000,
    technician: 'Bảo Trì Thiết Bị Bếp Á Âu',
    note: 'Bảo dưỡng định kỳ vòng bi và dây curoa trước đợt cao điểm Noel.',
  },
];

export const INITIAL_INGREDIENTS: IngredientPurchase[] = [
  {
    id: 'ing-1',
    name: 'Kem Whipping Anchor 1L (Thùng 12 hộp)',
    category: 'Bơ & Sữa',
    supplier: 'NPP Nguyên Liệu Làm Bánh Nhất Hương',
    quantityLabel: '3 thùng (36L)',
    totalCost: 5400000,
    date: '2026-12-18',
    stockStatus: 'ok',
  },
  {
    id: 'ing-2',
    name: 'Bơ Lạt Pháp Elle & Vire 82% Béo',
    category: 'Bơ & Sữa',
    supplier: 'NPP Nguyên Liệu Làm Bánh Nhất Hương',
    quantityLabel: '18 kg',
    totalCost: 4860000,
    date: '2026-12-17',
    stockStatus: 'low',
  },
  {
    id: 'ing-3',
    name: 'Bột Cacao Nguyên Chất Bỉ & Socola Couverture 70%',
    category: 'Bột & Cacao',
    supplier: 'Grand-Place Puratos Việt Nam',
    quantityLabel: '15 kg',
    totalCost: 4250000,
    date: '2026-12-16',
    stockStatus: 'ok',
  },
  {
    id: 'ing-4',
    name: 'Dâu Tây Đà Lạt Loại 1, Việt Quất & Xoài Cát Tươi',
    category: 'Trái Cây Tươi',
    supplier: 'Nông Sản Sạch Đà Lạt Farm',
    quantityLabel: '24 kg (giao mỗi sáng)',
    totalCost: 3920000,
    date: '2026-12-19',
    stockStatus: 'critical',
  },
  {
    id: 'ing-5',
    name: 'Phô Mai Mascarpone Ý & Cream Cheese',
    category: 'Bơ & Sữa',
    supplier: 'Thực Phẩm Nhập Khẩu Annam',
    quantityLabel: '14 kg',
    totalCost: 3640000,
    date: '2026-12-14',
    stockStatus: 'ok',
  },
  {
    id: 'ing-6',
    name: 'Bột Mỳ Nhật Bản, Bột Ngũ Cốc & Hạt Óc Chó Hạnh Nhân',
    category: 'Hạt & Nhân',
    supplier: 'Kho Nguyên Liệu Bếp Xanh',
    quantityLabel: '60 kg bột + 10 kg hạt',
    totalCost: 3480000,
    date: '2026-12-12',
    stockStatus: 'ok',
  },
  {
    id: 'ing-7',
    name: 'Hộp Mica Trong Suốt, Ruy Băng Đỏ In Logo & Tag Vàng',
    category: 'Bao Bì & Ruy Băng',
    supplier: 'In Ấn Bao Bì Cao Cấp Sài Gòn',
    quantityLabel: '500 bộ hộp + 20 cuộn ruy băng',
    totalCost: 2750000,
    date: '2026-12-10',
    stockStatus: 'low',
  },
];

export const INITIAL_EXPENSES: MonthlyExpense[] = [
  {
    id: 'exp-1',
    title: 'Thuê mặt bằng Tiệm Bánh CACAO',
    category: 'Mặt Bằng',
    amount: 18000000,
    month: '2026-12',
    paid: true,
    note: 'Thanh toán đầu tháng theo hợp đồng cố định',
  },
  {
    id: 'exp-2',
    title: 'Lương nhân sự 3 ca (6 nhân viên bán hàng & phụ bếp)',
    category: 'Nhân Sự',
    amount: 34500000,
    month: '2026-12',
    paid: false,
    note: 'Chốt công ngày 25 hàng tháng',
  },
  {
    id: 'exp-3',
    title: 'Điện 3 pha lò nướng, tủ mát & nước sinh hoạt',
    category: 'Điện Nước & Lò',
    amount: 5850000,
    month: '2026-12',
    paid: true,
    note: 'Tăng nhẹ do mùa lễ cuối năm',
  },
  {
    id: 'exp-4',
    title: 'Quảng cáo Facebook, Instagram & TikTok địa phương',
    category: 'Marketing',
    amount: 4500000,
    month: '2026-12',
    paid: true,
    note: 'Chiến dịch bánh kem Giáng Sinh & bánh nướng sáng',
  },
  {
    id: 'exp-5',
    title: 'Bảo trì lò nướng & tủ trưng bày định kỳ',
    category: 'Bảo Trì Thiết Bị',
    amount: 1470000,
    month: '2026-12',
    paid: true,
    note: 'Đã nghiệm thu kỹ thuật viên',
  },
  {
    id: 'exp-6',
    title: 'Đá gel giữ lạnh, nến sinh nhật, dao dĩa & túi giữ nhiệt',
    category: 'Vận Hành Khác',
    amount: 1950000,
    month: '2026-12',
    paid: true,
  },
];

export const INITIAL_ORDERS: StoreOrder[] = [
  {
    id: 'CACAO-849201',
    createdAt: '2026-12-19T07:45:00+07:00',
    deliveryDate: '2026-12-19',
    deliverySlot: '08:30 – 09:30',
    shift: 'morning',
    channel: 'zalo_hotline',
    status: 'completed',
    paymentMethod: 'transfer',
    paid: true,
    customerName: 'Chị Thanh Hằng (Đặt Zalo)',
    customerPhone: '0908 412 519',
    deliveryType: 'pickup',
    deliveryAddress: 'Khách hẹn ghé lấy tại Tiệm Bánh CACAO',
    distanceKm: 0,
    isExpressCold: false,
    items: [
      {
        productId: 'banh-my-ngu-coc-hat',
        name: 'Bánh Mỳ Ngũ Cốc Hạt & Quả Khô',
        sizeLabel: 'Ổ lớn cắt lát · 450g',
        price: 75000,
        quantity: 2,
      },
      {
        productId: 'banh-my-hoa-cuc',
        name: 'Bánh Mỳ Hoa Cúc Bơ Pháp',
        sizeLabel: 'Ổ tiêu chuẩn · 320g',
        price: 68000,
        quantity: 2,
      },
    ],
    subtotal: 286000,
    discount: 0,
    shippingFee: 0,
    total: 286000,
    note: 'Đặt trước qua Zalo giữ bánh nóng sáng.',
    handledBy: 'Trần Minh Anh',
  },
  {
    id: 'CACAO-849208',
    createdAt: '2026-12-19T09:15:00+07:00',
    deliveryDate: '2026-12-19',
    deliverySlot: '10:30 – 11:30',
    shift: 'morning',
    channel: 'online',
    status: 'completed',
    paymentMethod: 'transfer',
    paid: true,
    customerName: 'Anh Hoàng Minh',
    customerPhone: '0938 662 114',
    deliveryType: 'delivery',
    deliveryAddress: '42 Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    distanceKm: 1.8,
    isExpressCold: false,
    assignedShipper: 'Anh Tuấn · Giao Lạnh Nội Thành',
    items: [
      {
        productId: 'tiramisu-cacao-ruy-bang',
        name: 'Tiramisu Cacao Dâu Tây',
        sizeLabel: 'Size 18cm · 10–12 người',
        price: 440000,
        quantity: 1,
        inscription: 'Chúc Mừng Sinh Nhật Anh Khoa',
      },
      {
        productId: 'su-kem-tuoi-mat-lanh',
        name: 'Hộp Su Kem Tươi Mát Lạnh',
        sizeLabel: 'Hộp 15 viên · Kem vani',
        price: 65000,
        quantity: 2,
      },
    ],
    subtotal: 570000,
    discount: 50000,
    promoCode: 'SINHNHAT50K',
    shippingFee: 0,
    total: 520000,
    note: 'Kèm nến số 29 và thiệp chúc mừng.',
    handledBy: 'Trần Minh Anh',
  },
  {
    id: 'CACAO-849215',
    createdAt: '2026-12-19T10:30:00+07:00',
    deliveryDate: '2026-12-19',
    deliverySlot: '11:00 – 11:45',
    shift: 'morning',
    channel: 'online',
    status: 'completed',
    paymentMethod: 'transfer',
    paid: true,
    customerName: 'Chị Ngọc Trâm',
    customerPhone: '0917 823 009',
    deliveryType: 'delivery',
    deliveryAddress: '215 Hai Bà Trưng, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
    distanceKm: 3.4,
    isExpressCold: false,
    assignedShipper: 'Đình Khoa · Shipper Quanh Khu Vực',
    items: [
      {
        productId: 'banh-my-dua-la-dua',
        name: 'Bánh Mỳ Dừa Lá Dứa Phô Mai',
        sizeLabel: 'Ổ khuôn dài · 380g',
        price: 72000,
        quantity: 3,
      },
      {
        productId: 'mini-box-6-vi',
        name: 'Set Hộp Mini 6 Vị Tự Chọn',
        sizeLabel: 'Hộp 6 bánh · Đủ vị',
        price: 290000,
        quantity: 1,
      },
    ],
    subtotal: 506000,
    discount: 0,
    shippingFee: 0,
    total: 506000,
    handledBy: 'Nguyễn Quốc Bảo',
  },
  {
    id: 'CACAO-849224',
    createdAt: '2026-12-19T13:20:00+07:00',
    deliveryDate: '2026-12-19',
    deliverySlot: '15:00 – 16:00',
    shift: 'afternoon',
    channel: 'online',
    status: 'shipping',
    paymentMethod: 'transfer',
    paid: true,
    customerName: 'Chị Khánh Linh',
    customerPhone: '0989 214 785',
    deliveryType: 'delivery',
    deliveryAddress: '720A Điện Biên Phủ, Vinhomes Central Park, Bình Thạnh, TP. Hồ Chí Minh',
    distanceKm: 4.8,
    isExpressCold: true,
    assignedShipper: 'Minh Huy · Hỏa Tốc Giữ Form',
    items: [
      {
        productId: 'banh-thoi-noi-2-tang',
        name: 'Bánh Thôi Nôi 2 Tầng Tạo Hình',
        sizeLabel: '2 Tầng · 25–35 khách',
        price: 1270000,
        quantity: 1,
        inscription: 'Mừng Thôi Nôi Bé Việt Hoàng',
      },
    ],
    subtotal: 1270000,
    discount: 120000,
    promoCode: 'CACAO15',
    shippingFee: 25000,
    total: 1175000,
    note: 'Giao tận sảnh Landmark 4, gọi trước 15 phút, giữ lạnh kỹ.',
    handledBy: 'Lê Thảo Vy',
  },
  {
    id: 'CACAO-849231',
    createdAt: '2026-12-19T14:10:00+07:00',
    deliveryDate: '2026-12-19',
    deliverySlot: '16:00 – 17:00',
    shift: 'afternoon',
    channel: 'online',
    status: 'baking',
    paymentMethod: 'transfer',
    paid: false,
    customerName: 'Bạn Bảo Ngọc',
    customerPhone: '0974 510 392',
    deliveryType: 'delivery',
    deliveryAddress: '18A Cộng Hòa, Phường 4, Quận Tân Bình, TP. Hồ Chí Minh',
    distanceKm: 6.9,
    isExpressCold: false,
    assignedShipper: 'Anh Tuấn · Giao Lạnh Nội Thành',
    items: [
      {
        productId: 'banh-hoa-hong-pastel',
        name: 'Bánh Kem Hoa Hồng Pastel Ruy Băng',
        sizeLabel: 'Size 16cm · 6–8 người',
        price: 390000,
        quantity: 1,
        inscription: 'Happy Birthday Mẹ Yêu',
      },
      {
        productId: 'oc-que-nhan-kem',
        name: 'Bánh Ốc Quế Nhân Kem Cornet',
        sizeLabel: 'Hộp 6 chiếc · Mix vị',
        price: 95000,
        quantity: 1,
      },
    ],
    subtotal: 485000,
    discount: 0,
    shippingFee: 35000,
    total: 520000,
    note: 'Thu COD phần còn lại khi giao, gửi thêm muỗng dĩa cho 8 người.',
    handledBy: 'Lê Thảo Vy',
  },
  {
    id: 'CACAO-849239',
    createdAt: '2026-12-19T14:55:00+07:00',
    deliveryDate: '2026-12-19',
    deliverySlot: '17:30 – 18:30',
    shift: 'afternoon',
    channel: 'online',
    status: 'pending',
    paymentMethod: 'cash',
    paid: false,
    customerName: 'Anh Nhật Quang',
    customerPhone: '0963 778 221',
    deliveryType: 'delivery',
    deliveryAddress: '101 Tôn Dật Tiên, Phú Mỹ Hưng, Quận 7, TP. Hồ Chí Minh',
    distanceKm: 8.6,
    isExpressCold: true,
    items: [
      {
        productId: 'mousse-xoai-hoa-tuoi',
        name: 'Mousse Xoài Cát & Hoa Tươi',
        sizeLabel: 'Size 18cm · 10–12 người',
        price: 420000,
        quantity: 1,
        inscription: 'Kỷ Niệm 5 Năm Ngày Cưới',
      },
      {
        productId: 'pizza-handmade-tuoi',
        name: 'Pizza Handmade Bò Ngô Phô Mai',
        sizeLabel: 'Size L · 26cm · Nướng nóng',
        price: 135000,
        quantity: 2,
      },
    ],
    subtotal: 690000,
    discount: 50000,
    promoCode: 'SINHNHAT50K',
    shippingFee: 25000,
    total: 665000,
    note: 'Nhờ tiệm nướng pizza sát giờ giao cho nóng giòn.',
  },
  {
    id: 'CACAO-849245',
    createdAt: '2026-12-19T18:05:00+07:00',
    deliveryDate: '2026-12-19',
    deliverySlot: '18:30 – 19:00',
    shift: 'evening',
    channel: 'zalo_hotline',
    status: 'completed',
    paymentMethod: 'transfer',
    paid: true,
    customerName: 'Gia Đình Chị Phương (Hotline)',
    customerPhone: '0902 881 445',
    deliveryType: 'delivery',
    deliveryAddress: '86 Pasteur, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    distanceKm: 1.5,
    isExpressCold: false,
    assignedShipper: 'Đình Khoa · Shipper Quanh Khu Vực',
    items: [
      {
        productId: 'pizza-handmade-tuoi',
        name: 'Pizza Handmade Bò Ngô Phô Mai',
        sizeLabel: 'Size L · 26cm · Nướng nóng',
        price: 135000,
        quantity: 2,
      },
      {
        productId: 'banh-my-xuc-xich-pho-mai',
        name: 'Bánh Mỳ Xúc Xích Phô Mai Kéo Sợi',
        sizeLabel: 'Hộp 4 chiếc nóng',
        price: 110000,
        quantity: 1,
      },
    ],
    subtotal: 380000,
    discount: 0,
    shippingFee: 20000,
    total: 400000,
    note: 'Khách gọi hotline đặt giao nóng tối.',
    handledBy: 'Võ Ngọc Hân',
  },
  {
    id: 'CACAO-849252',
    createdAt: '2026-12-19T18:40:00+07:00',
    deliveryDate: '2026-12-19',
    deliverySlot: '19:30 – 20:15',
    shift: 'evening',
    channel: 'online',
    status: 'pending',
    paymentMethod: 'transfer',
    paid: true,
    customerName: 'Chị Mai Phương',
    customerPhone: '0944 198 632',
    deliveryType: 'delivery',
    deliveryAddress: '55 Nguyễn Thị Minh Khai, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh',
    distanceKm: 2.2,
    isExpressCold: false,
    items: [
      {
        productId: 'matcha-trai-cay-tuoi',
        name: 'Mousse Matcha Nhật & Trái Cây Tươi',
        sizeLabel: 'Size 16cm · 6–8 người',
        price: 380000,
        quantity: 1,
        inscription: 'Chúc Mừng Thắng Giải!',
      },
    ],
    subtotal: 380000,
    discount: 57000,
    promoCode: 'CACAO15',
    shippingFee: 20000,
    total: 343000,
    note: 'Tặng kèm bóng đá mini trang trí như mẫu.',
  },
];

export const INITIAL_SHIFT_HANDOVERS: ShiftHandover[] = [
  {
    id: 'sh-1',
    date: '2026-12-19',
    shift: 'morning',
    staffName: 'Trần Minh Anh',
    orderCount: 3,
    revenue: 1312000,
    cashCollected: 0,
    transferCollected: 1312000,
    posCounterRevenue: 3450000,
    note: 'Đã ra lò đủ 2 mẻ bánh mỳ sáng, đồng bộ doanh thu máy POS quầy 3.450.000đ và còn 4 ổ dừa lá dứa bàn giao ca chiều.',
    closedAt: '12:05',
  },
];

/** 12 months baseline stats for Year analytics (T12 dynamically incorporates live ops delta) */
export const YEARLY_BASELINE_STATS: HistoricalMonthStat[] = [
  { month: 'T1', revenue: 142000000, ingredients: 46000000, expenses: 61000000, orders: 268 },
  { month: 'T2', revenue: 158000000, ingredients: 51000000, expenses: 62500000, orders: 295 },
  { month: 'T3', revenue: 149000000, ingredients: 48500000, expenses: 61500000, orders: 279 },
  { month: 'T4', revenue: 164000000, ingredients: 53000000, expenses: 63000000, orders: 312 },
  { month: 'T5', revenue: 171000000, ingredients: 55200000, expenses: 63800000, orders: 326 },
  { month: 'T6', revenue: 168000000, ingredients: 54000000, expenses: 63200000, orders: 319 },
  { month: 'T7', revenue: 175000000, ingredients: 56400000, expenses: 64000000, orders: 334 },
  { month: 'T8', revenue: 184000000, ingredients: 59000000, expenses: 64500000, orders: 352 },
  { month: 'T9', revenue: 192000000, ingredients: 61500000, expenses: 65000000, orders: 368 },
  { month: 'T10', revenue: 205000000, ingredients: 65000000, expenses: 65500000, orders: 394 },
  { month: 'T11', revenue: 218000000, ingredients: 69000000, expenses: 66000000, orders: 418 },
  { month: 'T12', revenue: 189500000, ingredients: 35200000, expenses: 0, orders: 356 },
];

/** Recent 7 days baseline for Month/Week view */
export const DAILY_WEEK_BASELINE: HistoricalDayStat[] = [
  { label: '13/12', revenue: 8450000, ingredients: 2650000, expenses: 2150000, orders: 17 },
  { label: '14/12', revenue: 11200000, ingredients: 3450000, expenses: 2200000, orders: 22 },
  { label: '15/12', revenue: 9100000, ingredients: 2800000, expenses: 2180000, orders: 18 },
  { label: '16/12', revenue: 9850000, ingredients: 3100000, expenses: 2150000, orders: 19 },
  { label: '17/12', revenue: 10600000, ingredients: 3350000, expenses: 2250000, orders: 21 },
  { label: '18/12', revenue: 12400000, ingredients: 3800000, expenses: 2300000, orders: 24 },
];

export function detectCurrentShift(): ShiftId {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

export function buildGoogleMapsEmbedUrl(address: string): string {
  const q = encodeURIComponent(address.trim() || INITIAL_SHIPPING_CONFIG.shopAddress);
  return `https://maps.google.com/maps?q=${q}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export function buildGoogleMapsDirectionsUrl(origin: string, destination: string): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    origin.trim()
  )}&destination=${encodeURIComponent(destination.trim())}&travelmode=driving`;
}

export function mergeProductWithOverride(
  product: CakeProduct,
  override?: ProductOverride
): CakeProduct & { availability: ProductAvailability; dailyStock: number } {
  return {
    ...product,
    startingPrice: override?.startingPrice ?? product.startingPrice,
    badge: override?.badge !== undefined ? override.badge || undefined : product.badge,
    subtitle: override?.subtitle ?? product.subtitle,
    availability: override?.availability ?? 'available',
    dailyStock: override?.dailyStock ?? (product.line === 'cake' ? 8 : 24),
  };
}
