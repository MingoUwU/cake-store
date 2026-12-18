export type CakeCategory =
  | 'Bánh Kem Tạo Hình'
  | 'Mousse & Trái Cây'
  | 'Tiramisu & Cacao'
  | 'Bánh Hộp Mini';

export type BakeryCategory =
  | 'Bánh Mỳ Tươi'
  | 'Bánh Ngọt & Su Kem'
  | 'Bánh Mặn & Pizza';

export interface CakeProduct {
  id: string;
  name: string;
  subtitle: string;
  category: CakeCategory | BakeryCategory;
  line: 'cake' | 'bakery';
  startingPrice: number;
  image: string;
  description: string;
  story: string;
  rating: number;
  reviewCount: number;
  servings: { label: string; guests: string; priceDelta: number }[];
  tastingNotes: string[];
  flavorProfile: {
    'Độ ngọt': number;
    'Độ béo mịn': number;
    'Hương vị đậm': number;
    'Độ mềm xốp': number;
  };
  allergens: string[];
  badge?: string;
  featured?: boolean;
  bestseller?: boolean;
  allowInscription?: boolean;
}

export interface Cake3DConfig {
  id: string;
  name: string;
  edition: string;
  tagline: string;
  price: number;
  tiers: 1 | 2 | 3;
  frostingColor: string;
  spongeColor: string;
  fillingColor: string;
  dripColor: string;
  dripGloss: number;
  hasDrip: boolean;
  semiNaked: boolean;
  berryStyle: 'mixed-wild' | 'dark-noir' | 'rose-raspberry' | 'pistachio-gold';
  goldLeaf: boolean;
  macarons: boolean;
  macaronColor: string;
  pedestalStyle: 'marble' | 'obsidian' | 'brass';
  notes: string[];
}

export function formatVND(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export const SHOP_INFO = {
  name: 'Tiệm Bánh CACAO',
  shortMark: 'CC',
  tagline: 'Bánh Kem Nghệ Thuật & Bánh Tươi Thủ Công',
  hotline: '0975 756 413',
  hotlineHref: 'tel:0975756413',
  email: 'tiembanhcacao@gmail.com',
  hours: 'Thứ 2 – Chủ Nhật · 07:30 – 21:00',
  address: 'Tiệm Bánh CACAO — Nướng mới mỗi sáng & Giao bánh lạnh tận tay',
};

export const SIGNATURE_CAKES: CakeProduct[] = [
  {
    id: 'tiramisu-cacao-ruy-bang',
    name: 'Tiramisu Cacao Dâu Tây',
    subtitle: 'Bột Cacao Nguyên Chất, Kem Mascarpone & Ruy Băng Đỏ',
    category: 'Tiramisu & Cacao',
    line: 'cake',
    startingPrice: 360000,
    image: '/images/cacao/cake-tiramisu-ruy-bang.jpg',
    description:
      'Chiếc bánh làm nên dấu ấn của Tiệm Bánh CACAO: cốt bánh thấm nhẹ hương cà phê quyện lớp kem mascarpone béo mịn, phủ cacao đắng dịu cùng dâu tây, việt quất tươi và dải ruy băng đỏ in tên tiệm.',
    story:
      'Ít ngọt, tan ngay đầu lưỡi và thơm nồng mùi cacao nguyên chất — lựa chọn được đặt nhiều nhất cho các buổi sinh nhật ấm cúng.',
    rating: 5.0,
    reviewCount: 186,
    servings: [
      { label: 'Size 16cm', guests: '6–8 người', priceDelta: 0 },
      { label: 'Size 18cm', guests: '10–12 người', priceDelta: 90000 },
      { label: 'Size 20cm', guests: '14–16 người', priceDelta: 170000 },
    ],
    tastingNotes: ['Cacao Nguyên Chất', 'Mascarpone Ý', 'Dâu Tây Tươi', 'Việt Quất'],
    flavorProfile: { 'Độ ngọt': 52, 'Độ béo mịn': 88, 'Hương vị đậm': 92, 'Độ mềm xốp': 94 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    badge: 'Đặc Trưng Tiệm',
    featured: true,
    bestseller: true,
    allowInscription: true,
  },
  {
    id: 'banh-kem-hoa-hong',
    name: 'Hoa Hồng Pastel Ngọc Trai',
    subtitle: 'Bánh Kem Tạo Hình Cánh Hoa Thủ Công & Nơ Lụa',
    category: 'Bánh Kem Tạo Hình',
    line: 'cake',
    startingPrice: 420000,
    image: '/images/cacao/cake-hoa-hong.jpg',
    description:
      'Từng cánh hoa hồng pastel được bắt tay tỉ mỉ ôm trọn thân bánh cốt bông lan mềm ẩm, điểm xuyết ngọc trai đường và dải nơ lụa hồng dịu dàng.',
    story:
      'Món quà ngọt ngào tinh khôi dành cho ngày sinh nhật phái đẹp, lễ kỷ niệm tình yêu hay ngày của Mẹ.',
    rating: 5.0,
    reviewCount: 124,
    servings: [
      { label: 'Size 14cm (Mini Cao)', guests: '4–6 người', priceDelta: 0 },
      { label: 'Size 16cm', guests: '6–8 người', priceDelta: 80000 },
      { label: 'Size 18cm', guests: '10–12 người', priceDelta: 160000 },
    ],
    tastingNotes: ['Kem Tươi Ít Ngọt', 'Vani Tự Nhiên', 'Mứt Dâu Nhà Nấu', 'Ngọc Trai Đường'],
    flavorProfile: { 'Độ ngọt': 58, 'Độ béo mịn': 84, 'Hương vị đậm': 74, 'Độ mềm xốp': 96 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    badge: 'Nghệ Thuật',
    bestseller: true,
    allowInscription: true,
  },
  {
    id: 'mousse-matcha-trai-cay',
    name: 'Mousse Matcha Trái Cây Tươi',
    subtitle: 'Trà Xanh Matcha Nhật, Cherry, Dâu Tây & Vàng Lá',
    category: 'Mousse & Trái Cây',
    line: 'cake',
    startingPrice: 390000,
    image: '/images/cacao/cake-matcha-trai-cay.jpg',
    description:
      'Lớp mousse matcha thơm chát nhẹ mát lạnh kết hợp vòng kem tươi mịn màng, dâu tây, cherry chín mọng, việt quất, hoa ăn được và vàng lá 24k.',
    story:
      'Hậu vị trà xanh thanh thoát cân bằng trọn vẹn vị chua ngọt của trái cây tươi tuyển chọn mỗi sáng.',
    rating: 4.9,
    reviewCount: 98,
    servings: [
      { label: 'Size 16cm', guests: '6–8 người', priceDelta: 0 },
      { label: 'Size 18cm', guests: '10–12 người', priceDelta: 95000 },
      { label: 'Size 20cm', guests: '14–16 người', priceDelta: 185000 },
    ],
    tastingNotes: ['Matcha Nhật Bản', 'Cherry Tươi', 'Dâu Tây', 'Vàng Lá 24K'],
    flavorProfile: { 'Độ ngọt': 48, 'Độ béo mịn': 82, 'Hương vị đậm': 90, 'Độ mềm xốp': 88 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    badge: 'Thanh Mát',
    bestseller: true,
    allowInscription: true,
  },
  {
    id: 'mousse-xoai-hoa-hong',
    name: 'Mousse Xoài Hoa Hồng',
    subtitle: 'Xoài Chín Cuộn Cánh Hoa & Sốt Chanh Dây Óng Ả',
    category: 'Mousse & Trái Cây',
    line: 'cake',
    startingPrice: 350000,
    image: '/images/cacao/cake-mousse-xoai-hoa.jpg',
    description:
      'Lớp tráng gương chanh dây vàng óng ôm lấy đóa hoa hồng xếp thủ công từ từng lát xoài chín ngọt lịm, điểm dâu tây tươi và lá vàng mảnh.',
    story:
      'Sắc vàng rực rỡ và hương trái cây nhiệt đới tươi mát khiến chiếc bánh bừng sáng ngay khi mở hộp.',
    rating: 4.9,
    reviewCount: 112,
    servings: [
      { label: 'Size 16cm', guests: '6–8 người', priceDelta: 0 },
      { label: 'Size 18cm', guests: '10–12 người', priceDelta: 85000 },
      { label: 'Size 20cm', guests: '14–16 người', priceDelta: 165000 },
    ],
    tastingNotes: ['Xoài Chín Tươi', 'Chanh Dây Chua Thanh', 'Kem Mousse Mát Lạnh', 'Dâu Tây'],
    flavorProfile: { 'Độ ngọt': 60, 'Độ béo mịn': 78, 'Hương vị đậm': 86, 'Độ mềm xốp': 90 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    bestseller: true,
    allowInscription: true,
  },
  {
    id: 'banh-thoi-noi-2-tang',
    name: 'Bánh Tạo Hình Thôi Nôi 2 Tầng',
    subtitle: 'Thiết Kế Fondant Thủ Công Riêng Theo Tuổi & Tên Bé',
    category: 'Bánh Kem Tạo Hình',
    line: 'cake',
    startingPrice: 950000,
    image: '/images/cacao/cake-thoi-noi-2-tang.jpg',
    description:
      'Bánh kem 2 tầng bề thế với tạo hình linh vật, mây cầu vồng, tên bé và bảng chúc thủ công tỉ mỉ theo chủ đề riêng của bữa tiệc thôi nôi, đầy tháng.',
    story:
      'Mỗi chi tiết fondant đều được nghệ nhân nhà CACAO nặn tay riêng cho từng bé — vừa đẹp lung linh lên ảnh, vừa mềm ngon cho cả nhà cùng thưởng thức.',
    rating: 5.0,
    reviewCount: 79,
    servings: [
      { label: '2 Tầng Tiêu Chuẩn (14–20cm)', guests: '20–28 người', priceDelta: 0 },
      { label: '2 Tầng Tiệc Lớn (16–24cm)', guests: '35–45 người', priceDelta: 320000 },
      { label: '3 Tầng Đặc Biệt', guests: '60+ người', priceDelta: 680000 },
    ],
    tastingNotes: ['Cốt Bông Lan Mềm', 'Kem Tươi Ít Ngọt', 'Nhân Mứt Trái Cây', 'Tạo Hình Riêng'],
    flavorProfile: { 'Độ ngọt': 56, 'Độ béo mịn': 82, 'Hương vị đậm': 78, 'Độ mềm xốp': 95 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    badge: 'Đặt Thiết Kế Riêng',
    allowInscription: true,
  },
  {
    id: 'mousse-chanh-day-dau',
    name: 'Mousse Chanh Dây Dâu Việt Quất',
    subtitle: 'Sốt Chanh Dây Tươi, Trái Cây Mọng & Nơ Ruy Băng Đỏ',
    category: 'Mousse & Trái Cây',
    line: 'cake',
    startingPrice: 340000,
    image: '/images/cacao/cake-mousse-chanh-day-dau.jpg',
    description:
      'Vị chua dịu thanh mát từ nước cốt chanh dây tươi hòa quyện lớp mousse béo nhẹ, viền kín dâu tây, xoài tươi, việt quất và dừa sấy giòn thơm.',
    story:
      'Một lựa chọn cực kỳ dễ ăn, không hề ngấy, chinh phục cả những vị khách ít ăn ngọt.',
    rating: 4.9,
    reviewCount: 105,
    servings: [
      { label: 'Size 16cm', guests: '6–8 người', priceDelta: 0 },
      { label: 'Size 18cm', guests: '10–12 người', priceDelta: 80000 },
      { label: 'Size 20cm', guests: '14–16 người', priceDelta: 150000 },
    ],
    tastingNotes: ['Chanh Dây Tươi', 'Dâu Tây Đà Lạt', 'Việt Quất', 'Dừa Sấy Giòn'],
    flavorProfile: { 'Độ ngọt': 54, 'Độ béo mịn': 76, 'Hương vị đậm': 88, 'Độ mềm xốp': 92 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    allowInscription: true,
  },
  {
    id: 'set-mousse-mini-6-vi',
    name: 'Set Bánh Lạnh Mini Box 6 Vị',
    subtitle: 'Lựu Đỏ · Tiramisu · Dâu Tây · Xoài · Nho Xanh · Chanh Dây',
    category: 'Bánh Hộp Mini',
    line: 'cake',
    startingPrice: 210000,
    image: '/images/cacao/cake-mini-box-6-vi.jpg',
    description:
      'Bộ sưu tập 6 hộp bánh lạnh mini rực rỡ sắc màu trái cây tươi: Tiramisu cacao gấu socola, dâu tây tươi, lựu đỏ, xoài chín, nho xanh mẫu đơn và chanh dây cam sấy.',
    story:
      'Hoàn hảo cho tiệc trà văn phòng, buổi tụ họp bạn bè hoặc làm quà tặng tinh tế để ai cũng được thử đủ 6 hương vị đặc sắc.',
    rating: 5.0,
    reviewCount: 164,
    servings: [
      { label: 'Set 4 Hộp Tùy Chọn', guests: '4 khẩu phần', priceDelta: -60000 },
      { label: 'Set 6 Hộp Đủ Vị', guests: '6 khẩu phần', priceDelta: 0 },
      { label: 'Set 9 Hộp Tiệc Trà', guests: '9 khẩu phần', priceDelta: 105000 },
    ],
    tastingNotes: ['Nho Xanh Mẫu Đơn', 'Tiramisu Cacao', 'Lựu Đỏ & Dâu Tây', 'Xoài & Chanh Dây'],
    flavorProfile: { 'Độ ngọt': 55, 'Độ béo mịn': 84, 'Hương vị đậm': 90, 'Độ mềm xốp': 94 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    badge: 'Bán Chạy Nhất',
    bestseller: true,
    allowInscription: false,
  },
  {
    id: 'tiramisu-cacao-oreo',
    name: 'Tiramisu Cacao Dâu Oreo',
    subtitle: 'Cacao Đậm Đà, Bánh Quy Oreo, Xoài & Dâu Tây Tươi',
    category: 'Tiramisu & Cacao',
    line: 'cake',
    startingPrice: 350000,
    image: '/images/cacao/cake-tiramisu-oreo.jpg',
    description:
      'Phiên bản Tiramisu trẻ trung kết hợp lớp bột cacao mịn thơm, bánh quy Oreo giòn rụm cùng dâu tây, xoài tươi và ruy băng satin đỏ thẫm sang trọng.',
    story:
      'Hòa quyện sự mềm mịn của kem phô mai cùng độ giòn vui miệng của Oreo và vị tươi mọng của trái cây theo mùa.',
    rating: 4.9,
    reviewCount: 87,
    servings: [
      { label: 'Size 16cm', guests: '6–8 người', priceDelta: 0 },
      { label: 'Size 18cm', guests: '10–12 người', priceDelta: 85000 },
      { label: 'Size 20cm', guests: '14–16 người', priceDelta: 160000 },
    ],
    tastingNotes: ['Bột Cacao Đậm', 'Bánh Quy Oreo', 'Kem Mascarpone', 'Dâu & Xoài'],
    flavorProfile: { 'Độ ngọt': 58, 'Độ béo mịn': 88, 'Hương vị đậm': 90, 'Độ mềm xốp': 92 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    allowInscription: true,
  },
  {
    id: 'mousse-xoai-sinh-nhat',
    name: 'Mousse Chanh Dây Cam Sấy',
    subtitle: 'Phong Cách Mộc Mạc Buộc Dây Thừng, Cam Sấy & Bánh Quy',
    category: 'Mousse & Trái Cây',
    line: 'cake',
    startingPrice: 360000,
    image: '/images/cacao/cake-chanh-day-happy.jpg',
    description:
      'Chiếc bánh sinh nhật mang phong cách ấm áp, thanh lịch với lớp sốt chanh dây óng vàng, viền kem trắng, dâu tây, việt quất, cam sấy mật và bánh quy giòn.',
    story:
      'Gửi gắm nét mộc mạc gần gũi nhưng đầy chỉn chu trong từng chi tiết trang trí của Tiệm Bánh CACAO.',
    rating: 4.9,
    reviewCount: 73,
    servings: [
      { label: 'Size 16cm', guests: '6–8 người', priceDelta: 0 },
      { label: 'Size 18cm', guests: '10–12 người', priceDelta: 85000 },
      { label: 'Size 20cm', guests: '14–16 người', priceDelta: 160000 },
    ],
    tastingNotes: ['Chanh Dây', 'Cam Sấy Thơm', 'Dâu Tây & Việt Quất', 'Kem Tươi Nhẹ'],
    flavorProfile: { 'Độ ngọt': 54, 'Độ béo mịn': 78, 'Hương vị đậm': 85, 'Độ mềm xốp': 91 },
    allergens: ['Sữa', 'Trứng', 'Bột mỳ'],
    allowInscription: true,
  },
];

export const ARTISAN_BAKERY_ITEMS: CakeProduct[] = [
  {
    id: 'banh-my-ngu-coc',
    name: 'Bánh Mỳ Ngũ Cốc Hạt & Quả Khô',
    subtitle: 'Óc Chó · Hạnh Nhân · Nho Khô · Việt Quất Sấy',
    category: 'Bánh Mỳ Tươi',
    line: 'bakery',
    startingPrice: 75000,
    image: '/images/cacao/bread-ngu-coc.jpg',
    description:
      'Vỏ bánh vàng ươm mềm mịn, ruột bánh xốp thơm mùi ngũ cốc nguyên cám quyện ngập tràn hạt óc chó bùi béo, hạnh nhân giòn, nho khô và việt quất chua ngọt tự nhiên.',
    story:
      'Nướng mới mỗi sáng sớm — giàu dinh dưỡng, ít đường, ăn sáng cùng sữa tươi hay cà phê nóng đều tuyệt hảo.',
    rating: 5.0,
    reviewCount: 152,
    servings: [
      { label: 'Ổ Tiêu Chuẩn (450g)', guests: 'Cắt lát sẵn', priceDelta: 0 },
      { label: 'Combo 2 Ổ Gia Đình', guests: 'Tiết kiệm 10.000đ', priceDelta: 65000 },
    ],
    tastingNotes: ['Óc Chó & Hạnh Nhân', 'Nho Khô & Việt Quất', 'Ngũ Cốc Thơm', 'Ruột Mềm Xốp'],
    flavorProfile: { 'Độ ngọt': 38, 'Độ béo mịn': 68, 'Hương vị đậm': 88, 'Độ mềm xốp': 94 },
    allergens: ['Các loại hạt', 'Bột mỳ', 'Sữa'],
    badge: 'Nướng Mới Mỗi Sáng',
    bestseller: true,
    allowInscription: false,
  },
  {
    id: 'banh-my-dua-la-dua',
    name: 'Bánh Mỳ Dừa Lá Dứa Phô Mai',
    subtitle: 'Cuộn Nhân Dừa Non Lá Dứa Tươi Nướng Vàng',
    category: 'Bánh Mỳ Tươi',
    line: 'bakery',
    startingPrice: 65000,
    image: '/images/cacao/bread-dua-la-dua.jpg',
    description:
      'Từng thớ bánh mỳ bơ mềm dai cuộn xen kẽ nhân dừa non xào lá dứa tươi xanh mướt và lớp dừa nướng giòn thơm trên mặt bánh.',
    story:
      'Hương lá dứa tươi tự nhiên thơm ngát ngay khi xé từng lát bánh ấm nóng vừa ra lò.',
    rating: 4.9,
    reviewCount: 118,
    servings: [
      { label: 'Ổ Khuôn 350g', guests: '2–3 người', priceDelta: 0 },
      { label: 'Combo 2 Ổ', guests: '4–6 người', priceDelta: 60000 },
    ],
    tastingNotes: ['Lá Dứa Tươi', 'Dừa Non Sợi', 'Bơ Thơm', 'Thớ Bánh Mềm Dai'],
    flavorProfile: { 'Độ ngọt': 52, 'Độ béo mịn': 78, 'Hương vị đậm': 86, 'Độ mềm xốp': 95 },
    allergens: ['Bột mỳ', 'Sữa', 'Trứng'],
    badge: 'Yêu Thích',
    allowInscription: false,
  },
  {
    id: 'banh-my-hoa-cuc',
    name: 'Bánh Mỳ Hoa Cúc Hạnh Nhân',
    subtitle: 'Bện Thừng Bơ Pháp, Hạnh Nhân Lát & Hương Hoa Cam',
    category: 'Bánh Mỳ Tươi',
    line: 'bakery',
    startingPrice: 85000,
    image: '/images/cacao/bread-hoa-cuc.png',
    description:
      'Ổ bánh bện thừng vàng óng phủ hạnh nhân lát nướng thơm, xé tay từng thớ bánh dài tơi mềm, thoang thoảng vị bơ béo và hương hoa cam dịu nhẹ.',
    story:
      'Ủ bột lạnh chậm rãi giúp từng thớ bánh mềm ẩm tự nhiên suốt nhiều ngày mà không cần chất bảo quản.',
    rating: 4.9,
    reviewCount: 134,
    servings: [
      { label: 'Ổ Vừa (320g)', guests: '2–4 người', priceDelta: 0 },
      { label: 'Ổ Lớn (500g)', guests: '4–6 người', priceDelta: 40000 },
    ],
    tastingNotes: ['Bơ Pháp Thơm', 'Hạnh Nhân Lát', 'Thớ Kéo Sợi', 'Hương Hoa Cam'],
    flavorProfile: { 'Độ ngọt': 56, 'Độ béo mịn': 86, 'Hương vị đậm': 82, 'Độ mềm xốp': 98 },
    allergens: ['Bột mỳ', 'Sữa', 'Trứng', 'Hạnh nhân'],
    allowInscription: false,
  },
  {
    id: 'banh-su-kem-mini',
    name: 'Bánh Su Kem Tươi (Hộp)',
    subtitle: 'Vỏ Su Mềm Mỏng & Nhân Kem Trứng Vani Mát Lạnh',
    category: 'Bánh Ngọt & Su Kem',
    line: 'bakery',
    startingPrice: 45000,
    image: '/images/cacao/pastry-su-kem.png',
    description:
      'Hộp đầy ắp những viên su kem mini vàng ươm, bên trong bơm đẫm nhân kem custard vani tươi nấu mỗi ngày — béo mịn, mát lạnh và không hề ngấy.',
    story:
      'Món ăn vặt "gây nghiện" chiều nào cũng hết veo tại Tiệm Bánh CACAO, đặc biệt các bé nhỏ cực kỳ mê.',
    rating: 5.0,
    reviewCount: 204,
    servings: [
      { label: 'Hộp 12 Viên', guests: 'Thưởng thức cá nhân', priceDelta: 0 },
      { label: 'Hộp Lớn 24 Viên', guests: 'Chia sẻ nhóm / gia đình', priceDelta: 40000 },
    ],
    tastingNotes: ['Kem Custard Vani', 'Vỏ Su Mềm Mịn', 'Mát Lạnh Ít Ngọt', 'Bơm Nhân Tươi'],
    flavorProfile: { 'Độ ngọt': 54, 'Độ béo mịn': 92, 'Hương vị đậm': 80, 'Độ mềm xốp': 96 },
    allergens: ['Trứng', 'Sữa', 'Bột mỳ'],
    badge: 'Bán Chạy',
    bestseller: true,
    allowInscription: false,
  },
  {
    id: 'banh-oc-que-nhan-kem',
    name: 'Bánh Ốc Quế Nhân Kem (Cornet)',
    subtitle: 'Vỏ Bánh Mỳ Bơ Vàng Bóng Cuộn Kem Tươi Béo Ngậy',
    category: 'Bánh Ngọt & Su Kem',
    line: 'bakery',
    startingPrice: 38000,
    image: '/images/cacao/pastry-oc-que.jpg',
    description:
      'Chiếc bánh ốc quế tạo hình xoắn vỏ vàng bóng bẩy, mềm thơm mùi bơ sữa, bên trong bơm đầy nhân kem tươi mát lạnh vị vani hoặc socola cacao.',
    story:
      'Nhân kem chỉ được bơm ngay trước khi đóng hộp để vỏ bánh luôn giữ trọn độ mềm thơm hoàn hảo.',
    rating: 4.9,
    reviewCount: 92,
    servings: [
      { label: 'Set 2 Chiếc', guests: 'Vani hoặc Cacao', priceDelta: 0 },
      { label: 'Hộp 5 Chiếc Mix Vị', guests: 'Tặng kèm túi quà', priceDelta: 52000 },
    ],
    tastingNotes: ['Vỏ Bơ Mềm Thơm', 'Kem Tươi Mát', 'Cacao / Vani', 'Ăn Nhẹ Trà Chiều'],
    flavorProfile: { 'Độ ngọt': 56, 'Độ béo mịn': 88, 'Hương vị đậm': 82, 'Độ mềm xốp': 95 },
    allergens: ['Trứng', 'Sữa', 'Bột mỳ'],
    allowInscription: false,
  },
  {
    id: 'banh-my-papparoti',
    name: 'Bánh Mỳ Bơ Cà Phê (Papabuns)',
    subtitle: 'Lớp Vỏ Cà Phê Giòn Rụm & Nhân Bơ Mặn Tan Chảy',
    category: 'Bánh Mỳ Tươi',
    line: 'bakery',
    startingPrice: 32000,
    image: '/images/cacao/bread-papparoti.png',
    description:
      'Lớp áo cà phê rang thơm nức nướng giòn tan bên ngoài, bên trong là ruột bánh mềm xốp ôm trọn nhân bơ mặn tan chảy béo ngậy.',
    story:
      'Ngon nhất khi hâm nóng 2 phút — mùi cà phê và bơ thơm lừng lan tỏa khắp gian bếp.',
    rating: 4.9,
    reviewCount: 141,
    servings: [
      { label: '1 Chiếc Lớn', guests: 'Nướng nóng', priceDelta: 0 },
      { label: 'Combo 4 Chiếc', guests: 'Tiết kiệm 8.000đ', priceDelta: 88000 },
    ],
    tastingNotes: ['Vỏ Cà Phê Giòn', 'Nhân Bơ Mặn', 'Ruột Mềm Xốp', 'Nóng Hổi'],
    flavorProfile: { 'Độ ngọt': 48, 'Độ béo mịn': 84, 'Hương vị đậm': 92, 'Độ mềm xốp': 92 },
    allergens: ['Bột mỳ', 'Sữa', 'Trứng'],
    allowInscription: false,
  },
  {
    id: 'banh-my-hoa-bi-do',
    name: 'Bánh Mỳ Hoa Bí Đỏ Mè Đen',
    subtitle: 'Tạo Hình Cánh Hoa Vàng Ươm, Nhân Ngọt Dịu & Mè Đen Rang',
    category: 'Bánh Ngọt & Su Kem',
    line: 'bakery',
    startingPrice: 35000,
    image: '/images/cacao/bread-hoa-bi-do.png',
    description:
      'Chiếc bánh mỳ tạo hình đóa hoa xinh xắn rắc mè đen rang thơm, nhân bí đỏ đậu xanh sên nhuyễn bùi ngọt tự nhiên, cực kỳ bắt mắt.',
    story:
      'Sắc vàng tự nhiên từ bí đỏ tươi, ngọt dịu nhẹ nhàng phù hợp cả người lớn tuổi lẫn trẻ nhỏ.',
    rating: 4.8,
    reviewCount: 76,
    servings: [
      { label: '1 Chiếc', guests: 'Ăn sáng / xế', priceDelta: 0 },
      { label: 'Combo 4 Chiếc', guests: 'Gia đình', priceDelta: 95000 },
    ],
    tastingNotes: ['Bí Đỏ Tươi', 'Mè Đen Rang', 'Vỏ Mềm Bùi', 'Ít Ngọt'],
    flavorProfile: { 'Độ ngọt': 46, 'Độ béo mịn': 72, 'Hương vị đậm': 78, 'Độ mềm xốp': 94 },
    allergens: ['Bột mỳ', 'Sữa', 'Mè'],
    allowInscription: false,
  },
  {
    id: 'banh-my-xuc-xich',
    name: 'Bánh Mỳ Xúc Xích Phô Mai',
    subtitle: 'Xúc Xích Nướng Thơm, Phô Mai Kéo Sợi & Sốt Béo Đậm Đà',
    category: 'Bánh Mặn & Pizza',
    line: 'bakery',
    startingPrice: 38000,
    image: '/images/cacao/savory-xuc-xich.png',
    description:
      'Bánh mỳ mềm nướng cùng xúc xích loại ngon, phủ ngập phô mai nướng xém vàng và sốt béo hài hòa — bữa sáng hoặc bữa xế đầy năng lượng.',
    story:
      'Thơm lừng mùi phô mai nướng, giòn nhẹ viền ngoài và mềm xốp bên trong.',
    rating: 4.9,
    reviewCount: 129,
    servings: [
      { label: '1 Chiếc', guests: 'Bữa sáng gọn nhẹ', priceDelta: 0 },
      { label: 'Combo 4 Chiếc', guests: 'Tiết kiệm 12.000đ', priceDelta: 102000 },
    ],
    tastingNotes: ['Xúc Xích Nướng', 'Phô Mai Vàng', 'Sốt Béo Đậm', 'Thơm Lừng'],
    flavorProfile: { 'Độ ngọt': 26, 'Độ béo mịn': 86, 'Hương vị đậm': 92, 'Độ mềm xốp': 90 },
    allergens: ['Bột mỳ', 'Sữa', 'Trứng'],
    allowInscription: false,
  },
  {
    id: 'pizza-handmade-tuoi',
    name: 'Pizza Handmade Tươi',
    subtitle: 'Vị Bò Ngô & Xúc Xích Ngô — Phô Mai Mozzarella Thủ Công',
    category: 'Bánh Mặn & Pizza',
    line: 'bakery',
    startingPrice: 85000,
    image: '/images/cacao/savory-pizza.png',
    description:
      'Đế pizza tươi nhào tay không phụ gia, không chất bảo quản, phủ sốt cà chua nhà nấu, thịt bò bằm hoặc xúc xích, bắp Mỹ ngọt và phô mai mozzarella kéo sợi béo ngậy.',
    story:
      'Tiện lợi trữ mát hoặc cấp đông — chỉ cần 6–8 phút trong nồi chiên không dầu là có ngay chiếc pizza nóng hổi cho cả nhà.',
    rating: 5.0,
    reviewCount: 173,
    servings: [
      { label: 'Pizza Bò Ngô (Size 20cm)', guests: '1–2 người', priceDelta: 0 },
      { label: 'Pizza Xúc Xích Ngô (Size 20cm)', guests: '1–2 người', priceDelta: -5000 },
      { label: 'Combo 2 Đế Mix 2 Vị', guests: 'Cả gia đình', priceDelta: 75000 },
    ],
    tastingNotes: ['Đế Nhào Tay', 'Mozzarella Kéo Sợi', 'Bò Ngô / Xúc Xích', 'Không Phụ Gia'],
    flavorProfile: { 'Độ ngọt': 22, 'Độ béo mịn': 92, 'Hương vị đậm': 95, 'Độ mềm xốp': 86 },
    allergens: ['Bột mỳ', 'Sữa'],
    badge: 'Không Chất Bảo Quản',
    bestseller: true,
    allowInscription: false,
  },
  {
    id: 'khay-banh-my-mix',
    name: 'Khay Bánh Mỳ Tươi Mix 6 Vị',
    subtitle: 'Set Bánh Nướng Nóng Đủ Mặn & Ngọt Cho Bữa Sáng, Trà Chiều',
    category: 'Bánh Mỳ Tươi',
    line: 'bakery',
    startingPrice: 165000,
    image: '/images/cacao/bread-khay-mix.png',
    description:
      'Tuyển chọn 6 dòng bánh nướng được yêu thích nhất tại Tiệm Bánh CACAO: Papabuns cà phê, hoa bí đỏ mè đen, xúc xích phô mai, bánh mỳ bơ sữa và baguette mini.',
    story:
      'Giải pháp trọn vẹn cho tiệc trà văn phòng, buổi picnic cuối tuần hoặc bữa sáng phong phú của cả gia đình.',
    rating: 5.0,
    reviewCount: 94,
    servings: [
      { label: 'Khay 6 Chiếc Mix Vị', guests: '4–6 người', priceDelta: 0 },
      { label: 'Khay 10 Chiếc Tiệc Trà', guests: '8–10 người', priceDelta: 95000 },
    ],
    tastingNotes: ['Đủ Vị Mặn & Ngọt', 'Nướng Nóng Trong Ngày', 'Đóng Hộp Quà Đẹp', 'Bơ Sữa Thơm'],
    flavorProfile: { 'Độ ngọt': 48, 'Độ béo mịn': 82, 'Hương vị đậm': 88, 'Độ mềm xốp': 94 },
    allergens: ['Bột mỳ', 'Sữa', 'Trứng'],
    badge: 'Tiệc Trà & Gia Đình',
    allowInscription: false,
  },
];

export const ALL_PRODUCTS: CakeProduct[] = [...SIGNATURE_CAKES, ...ARTISAN_BAKERY_ITEMS];

export const SHOWCASE_3D_VARIANTS: Cake3DConfig[] = [
  {
    id: 'vuong-mien-dau-rung-3d',
    name: 'Vương Miện Dâu Rừng Chantilly',
    edition: 'PHIÊN BẢN 01 — ĐẶC TRƯNG',
    tagline:
      'Ba tầng bánh vani phủ kem Chantilly lộ cốt tinh tế, viền sốt dâu rừng, trái cây tươi và vàng lá 24K.',
    price: 980000,
    tiers: 3,
    frostingColor: '#F6F0E4',
    spongeColor: '#DFAF69',
    fillingColor: '#8A152C',
    dripColor: '#8B142B',
    dripGloss: 0.14,
    hasDrip: true,
    semiNaked: true,
    berryStyle: 'mixed-wild',
    goldLeaf: true,
    macarons: false,
    macaronColor: '#EBC2C6',
    pedestalStyle: 'obsidian',
    notes: ['Vani Madagascar', 'Dâu Tây & Việt Quất', 'Kem Mascarpone', 'Sốt Phúc Bồn Tử'],
  },
  {
    id: 'cacao-noir-3d',
    name: 'Cacao Đen Huyền Bí',
    edition: 'PHIÊN BẢN 02 — TIRAMISU & CACAO',
    tagline:
      'Lớp ganache cacao đậm đà kết hợp sốt socola phủ gương bóng mịn, mâm xôi đen, macaron cacao và lá vàng.',
    price: 1120000,
    tiers: 3,
    frostingColor: '#241816',
    spongeColor: '#3C231D',
    fillingColor: '#691224',
    dripColor: '#130B0A',
    dripGloss: 0.06,
    hasDrip: true,
    semiNaked: false,
    berryStyle: 'dark-noir',
    goldLeaf: true,
    macarons: true,
    macaronColor: '#3C2522',
    pedestalStyle: 'brass',
    notes: ['Cacao Nguyên Chất 70%', 'Mứt Mâm Xôi Đen', 'Ganache Cà Phê', 'Vàng Lá 24K'],
  },
  {
    id: 'hoa-hong-pastel-3d',
    name: 'Hồng Lụa Mâm Xôi',
    edition: 'PHIÊN BẢN 03 — NGỌT NGÀO',
    tagline:
      'Sắc kem hồng phấn dịu dàng ôm trọn cốt bông lan mềm, điểm mâm xôi đỏ, dâu tươi và bánh macaron xinh xắn.',
    price: 1050000,
    tiers: 3,
    frostingColor: '#F1D4D7',
    spongeColor: '#F0D5A8',
    fillingColor: '#BA284B',
    dripColor: '#C94462',
    dripGloss: 0.18,
    hasDrip: true,
    semiNaked: false,
    berryStyle: 'rose-raspberry',
    goldLeaf: true,
    macarons: true,
    macaronColor: '#E5A3AF',
    pedestalStyle: 'marble',
    notes: ['Kem Hồng Dịu', 'Mâm Xôi Đỏ', 'Dâu Tây Tươi', 'Macaron Hạnh Nhân'],
  },
  {
    id: 'matcha-hoang-gia-3d',
    name: 'Matcha Trà Xanh Hoàng Gia',
    edition: 'PHIÊN BẢN 04 — THANH MÁT',
    tagline:
      'Kem trà xanh matcha thanh tao phối sốt caramel hổ phách, hạt dẻ cười giòn, trái cây tươi và ánh vàng kim.',
    price: 1020000,
    tiers: 3,
    frostingColor: '#CBD4B8',
    spongeColor: '#9AA874',
    fillingColor: '#C78A3B',
    dripColor: '#B56B24',
    dripGloss: 0.12,
    hasDrip: true,
    semiNaked: true,
    berryStyle: 'pistachio-gold',
    goldLeaf: true,
    macarons: true,
    macaronColor: '#A7BA89',
    pedestalStyle: 'marble',
    notes: ['Matcha Nhật Bản', 'Caramel Hổ Phách', 'Hạt Dẻ Cười', 'Trái Cây Tươi'],
  },
];

export interface CustomizationStage {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  detailBadge: string;
  cakeState: Cake3DConfig;
}

export const CUSTOMIZATION_STAGES: CustomizationStage[] = [
  {
    step: '01',
    title: 'Chọn Dáng & Số Tầng',
    subtitle: 'Tỷ Lệ Kiến Trúc',
    description:
      'Khởi đầu từ quy mô bữa tiệc — từ chiếc bánh 1 tầng ấm cúng, 2 tầng duyên dáng cho tiệc thôi nôi, đến tháp bánh 3 tầng rực rỡ cho tiệc cưới.',
    detailBadge: 'Từ 1 Đến 3 Tầng',
    cakeState: {
      id: 'stage-1',
      name: 'Cốt Bánh Bông Lan Thủ Công',
      edition: 'BƯỚC 01',
      tagline: '',
      price: 420000,
      tiers: 2,
      frostingColor: '#EDE0C9',
      spongeColor: '#DDA963',
      fillingColor: '#F5EFE4',
      dripColor: '#F5EFE4',
      dripGloss: 0.3,
      hasDrip: false,
      semiNaked: true,
      berryStyle: 'mixed-wild',
      goldLeaf: false,
      macarons: false,
      macaronColor: '#F1D4D7',
      pedestalStyle: 'marble',
      notes: [],
    },
  },
  {
    step: '02',
    title: 'Phối Cốt Bánh & Nhân Mứt',
    subtitle: 'Hương Vị Bên Trong',
    description:
      'Kết hợp cốt vani mềm ẩm, cacao đậm vị, matcha Nhật hay red velvet cùng các lớp mứt dâu tây, chanh dây, xoài chín tự sên tại bếp nhà CACAO.',
    detailBadge: '12 Công Thức Phối Vị',
    cakeState: {
      id: 'stage-2',
      name: 'Phối Nhân Mứt Trái Cây Tươi',
      edition: 'BƯỚC 02',
      tagline: '',
      price: 680000,
      tiers: 3,
      frostingColor: '#F7F1E6',
      spongeColor: '#D9A05B',
      fillingColor: '#8E172E',
      dripColor: '#8E172E',
      dripGloss: 0.16,
      hasDrip: false,
      semiNaked: true,
      berryStyle: 'mixed-wild',
      goldLeaf: false,
      macarons: false,
      macaronColor: '#E5A3AF',
      pedestalStyle: 'marble',
      notes: [],
    },
  },
  {
    step: '03',
    title: 'Lớp Kem Phủ & Sốt Chảy',
    subtitle: 'Bề Mặt & Sắc Màu',
    description:
      'Tùy chọn phong cách trét kem mộc lộ cốt, kem lụa hồng pastel, ganache socola đen huyền bí hay viền sốt berry, caramel óng ả.',
    detailBadge: 'Bắt Kem Hoàn Toàn Bằng Tay',
    cakeState: {
      id: 'stage-3',
      name: 'Lớp Kem Lụa & Viền Sốt Chảy',
      edition: 'BƯỚC 03',
      tagline: '',
      price: 850000,
      tiers: 3,
      frostingColor: '#F4ECE2',
      spongeColor: '#D9A05B',
      fillingColor: '#9E1B32',
      dripColor: '#8F152C',
      dripGloss: 0.11,
      hasDrip: true,
      semiNaked: false,
      berryStyle: 'mixed-wild',
      goldLeaf: false,
      macarons: false,
      macaronColor: '#E5A3AF',
      pedestalStyle: 'brass',
      notes: [],
    },
  },
  {
    step: '04',
    title: 'Trang Trí Trái Cây & Vàng Lá',
    subtitle: 'Dấu Ấn Hoàn Thiện',
    description:
      'Hoàn thiện ngay sát giờ giao với trái cây tươi tuyển chọn, macaron, bảng tên viết chữ riêng và những mảnh vàng lá 24K lấp lánh.',
    detailBadge: 'Làm Mới Từng Chiếc',
    cakeState: {
      id: 'stage-4',
      name: 'Tuyệt Tác Hoàn Thiện Nhà CACAO',
      edition: 'BƯỚC 04',
      tagline: '',
      price: 1080000,
      tiers: 3,
      frostingColor: '#F6EFE6',
      spongeColor: '#DDA963',
      fillingColor: '#9E1B32',
      dripColor: '#8A1329',
      dripGloss: 0.1,
      hasDrip: true,
      semiNaked: true,
      berryStyle: 'mixed-wild',
      goldLeaf: true,
      macarons: true,
      macaronColor: '#E8B5BF',
      pedestalStyle: 'obsidian',
      notes: [],
    },
  },
];

export const STORY_CHAPTERS = [
  {
    number: '01',
    label: 'NGUYÊN LIỆU SẠCH',
    title: 'Tuyển Chọn Mỗi Sớm Mai, Nói Không Với Phụ Gia',
    body: 'Từ bột cacao nguyên chất, kem tươi whipping béo nhẹ, bơ sữa thơm lừng cho đến từng quả dâu tây, xoài chín, việt quất và lá dứa tươi — mọi nguyên liệu tại Tiệm Bánh CACAO đều được tuyển kỹ mỗi ngày, không chất bảo quản.',
    metric: '100% Tự Nhiên',
    metricNote: 'Không phụ gia, không chất bảo quản, không phẩm màu gắt',
  },
  {
    number: '02',
    label: 'CÂN BẰNG VỊ GIÁC',
    title: 'Ngọt Thanh Nhẹ Nhàng, Càng Ăn Càng Mê',
    body: 'Chúng tôi tinh chỉnh từng công thức để bánh kem không bao giờ gây ngấy. Cốt bánh mềm ẩm, kem tươi mịn nhẹ quyện vị chua thanh của mứt quả tự sên, còn bánh mỳ thì kéo sợi tơi xốp và đậm hương ngũ cốc.',
    metric: 'Ít Ngọt Chuẩn Gu',
    metricNote: 'Phù hợp cho cả người lớn tuổi, trẻ nhỏ và người ăn nhẹ',
  },
  {
    number: '03',
    label: 'THỦ CÔNG TỈ MỈ',
    title: 'Từ Ổ Bánh Mỳ Sáng Đến Tháp Bánh Tiệc Đêm',
    body: 'Sáng sớm là hương bánh mỳ ngũ cốc, dừa lá dứa, su kem và pizza nhào tay thơm phức gian bếp. Trong ngày là đôi tay tỉ mỉ bắt từng cánh hoa hồng kem, cuộn hoa xoài và thắt nơ ruy băng đỏ cho từng chiếc bánh sinh nhật.',
    metric: 'Nướng Mới Mỗi Ngày',
    metricNote: 'Làm tươi theo đơn — không bán bánh lưu ngày',
  },
  {
    number: '04',
    label: 'TRỌN VẸN KHOẢNH KHẮC',
    title: 'Đóng Hộp Tinh Tế & Giao Lạnh Đúng Giờ Hẹn',
    body: 'Mỗi chiếc bánh rời Tiệm Bánh CACAO đều được cố định chắc chắn, thắt nơ ruy băng chỉn chu kèm nến, dao cắt và tấm thiệp chúc viết tay — giao tận nơi đúng giờ bữa tiệc của bạn bắt đầu.',
    metric: 'Giao Tận Tay',
    metricNote: 'Tư vấn nhanh & đặt lịch trực tiếp qua Hotline 0975 756 413',
  },
];

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  occasion: string;
  cakeOrdered: string;
  rating: number;
  location: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote:
      'Đặt chiếc bánh Tiramisu dâu tây buộc ruy băng đỏ của Tiệm Bánh CACAO cho sinh nhật chồng mà cả bàn tiệc ai cũng khen nức nở. Kem mascarpone béo mịn, vị cacao thơm đắng nhẹ ăn không hề bị ngấy.',
    author: 'Minh Thư Nguyễn',
    role: 'Khách hàng thân thiết',
    occasion: 'Sinh Nhật Gia Đình',
    cakeOrdered: 'Tiramisu Cacao Dâu Tây',
    rating: 5,
    location: 'Đặt giao tận nhà',
  },
  {
    id: 't2',
    quote:
      'Chiếc bánh 2 tầng thôi nôi bé nhà mình làm giống y ý tưởng phác thảo, từ hình bé rắn đáng yêu đến tên Việt Hoàng sắc nét từng chữ. Cốt bánh bên trong mềm thơm, ông bà lớn tuổi ăn cũng rất ưng.',
    author: 'Gia Đình Bé Việt Hoàng',
    role: 'Tiệc Thôi Nôi Bé Yêu',
    occasion: 'Tiệc Thôi Nôi 1 Tuổi',
    cakeOrdered: 'Bánh Tạo Hình Thôi Nôi 2 Tầng',
    rating: 5,
    location: 'Đặt thiết kế riêng',
  },
  {
    id: 't3',
    quote:
      'Ngoài bánh kem thì nhà mình mê nhất bánh mỳ ngũ cốc hạt và pizza handmade của tiệm. Đế pizza mềm thơm, phô mai kéo sợi đầy đặn mà yên tâm không chất bảo quản nên sáng nào các bé cũng đòi ăn.',
    author: 'Hoàng Lan Trần',
    role: 'Mẹ hai bé nhỏ',
    occasion: 'Bữa Sáng & Trà Chiều',
    cakeOrdered: 'Bánh Mỳ Ngũ Cốc & Pizza Handmade',
    rating: 5,
    location: 'Khách đặt hàng tuần',
  },
  {
    id: 't4',
    quote:
      'Văn phòng mình hay đặt Set Mousse Mini 6 Vị cùng hộp Su Kem cho tiệc sinh nhật tháng. Trái cây tươi rói, có cả nho xanh mẫu đơn, lựu đỏ, xoài tươi — trình bày hộp đẹp như quà tặng cao cấp.',
    author: 'Quốc Anh Phạm',
    role: 'Trưởng nhóm Thiết kế',
    occasion: 'Tiệc Trà Văn Phòng',
    cakeOrdered: 'Set Mousse Mini 6 Vị & Su Kem',
    rating: 5,
    location: 'Đơn đặt doanh nghiệp',
  },
];
