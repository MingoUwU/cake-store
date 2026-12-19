-- ============================================================================
-- TIỆM BÁNH CACAO — SUPABASE POSTGRES SCHEMA & STRICT RLS SECURITY MIGRATION
-- ============================================================================
-- Chạy file này 1 lần duy nhất trong Supabase Dashboard -> SQL Editor -> Run.
-- An toàn khi chạy lại nhiều lần (Idempotent: IF NOT EXISTS / ON CONFLICT DO NOTHING).
--
-- KIẾN TRÚC BẢO MẬT (ZERO F12 EXPOSURE):
-- - Toàn bộ bảng bật Row Level Security (RLS) và REVOKE toàn bộ quyền của anon & authenticated.
-- - Trình duyệt khách hàng KHÔNG BAO GIỜ gọi trực tiếp Supabase và KHÔNG chứa API Key.
-- - Chỉ Vercel Serverless Functions (/api/*) dùng SUPABASE_SERVICE_ROLE_KEY (Server-only)
--   mới có quyền đọc/ghi vào các bảng bên dưới.
-- ============================================================================

-- 1. ĐƠN HÀNG ONLINE & ZALO/HOTLINE
CREATE TABLE IF NOT EXISTS public.cacao_orders (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  delivery_date text NOT NULL,
  delivery_slot text NOT NULL DEFAULT 'Giao theo hẹn xác nhận',
  shift text NOT NULL CHECK (shift IN ('morning', 'afternoon', 'evening')),
  channel text NOT NULL CHECK (channel IN ('online', 'zalo_hotline')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'baking', 'shipping', 'completed', 'cancelled')),
  payment_method text NOT NULL DEFAULT 'cash'
    CHECK (payment_method IN ('cash', 'transfer', 'card')),
  paid boolean NOT NULL DEFAULT false,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  delivery_type text NOT NULL DEFAULT 'delivery'
    CHECK (delivery_type IN ('delivery', 'pickup')),
  delivery_address text NOT NULL,
  distance_km numeric(6,2) NOT NULL DEFAULT 0 CHECK (distance_km >= 0),
  is_express_cold boolean NOT NULL DEFAULT false,
  assigned_shipper text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal bigint NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  discount bigint NOT NULL DEFAULT 0 CHECK (discount >= 0),
  promo_code text,
  shipping_fee bigint NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
  total bigint NOT NULL DEFAULT 0 CHECK (total >= 0),
  note text,
  handled_by text
);

CREATE INDEX IF NOT EXISTS idx_cacao_orders_created_at
  ON public.cacao_orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cacao_orders_status_shift
  ON public.cacao_orders (status, shift);

-- 2. PHIẾU NHẬP NGUYÊN VẬT LIỆU (ADMIN)
CREATE TABLE IF NOT EXISTS public.cacao_ingredients (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  supplier text NOT NULL,
  quantity_label text NOT NULL,
  total_cost bigint NOT NULL DEFAULT 0 CHECK (total_cost >= 0),
  date text NOT NULL,
  stock_status text NOT NULL DEFAULT 'ok'
    CHECK (stock_status IN ('ok', 'low', 'critical')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cacao_ingredients_date
  ON public.cacao_ingredients (date DESC, created_at DESC);

-- 3. CHI PHÍ VẬN HÀNH HÀNG THÁNG (ADMIN)
CREATE TABLE IF NOT EXISTS public.cacao_expenses (
  id text PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL,
  amount bigint NOT NULL DEFAULT 0 CHECK (amount >= 0),
  month text NOT NULL,
  paid boolean NOT NULL DEFAULT false,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cacao_expenses_month
  ON public.cacao_expenses (month DESC, created_at DESC);

-- 4. MÃ ƯU ĐÃI & KHUYẾN MÃI (ADMIN -> SYNC STOREFRONT)
CREATE TABLE IF NOT EXISTS public.cacao_promotions (
  id text PRIMARY KEY,
  code text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  type text NOT NULL CHECK (type IN ('percent', 'fixed', 'freeship')),
  value integer NOT NULL DEFAULT 0 CHECK (value >= 0),
  min_order bigint NOT NULL DEFAULT 0 CHECK (min_order >= 0),
  max_discount bigint CHECK (max_discount IS NULL OR max_discount >= 0),
  active boolean NOT NULL DEFAULT true,
  used_count integer NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  usage_limit integer NOT NULL DEFAULT 100 CHECK (usage_limit >= 1),
  expires_at text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cacao_promotions_active_code
  ON public.cacao_promotions (active, code);

-- 5. HIỆU CHỈNH GIÁ, NHÃN & TỒN KHO BÁNH (STAFF -> SYNC STOREFRONT)
CREATE TABLE IF NOT EXISTS public.cacao_product_overrides (
  product_id text PRIMARY KEY,
  starting_price bigint CHECK (starting_price IS NULL OR starting_price >= 0),
  badge text,
  subtitle text,
  availability text CHECK (availability IS NULL OR availability IN ('available', 'low_stock', 'baking', 'sold_out')),
  daily_stock integer CHECK (daily_stock IS NULL OR daily_stock >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. MÓN BÁNH MỚI DO NHÂN VIÊN THÊM TRÊN WEB
CREATE TABLE IF NOT EXISTS public.cacao_custom_products (
  id text PRIMARY KEY,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cacao_custom_products_created_at
  ON public.cacao_custom_products (created_at DESC);

-- 7. NHẬT KÝ BẢO TRÌ LÒ NƯỚNG & THIẾT BỊ BẾP (ADMIN)
CREATE TABLE IF NOT EXISTS public.cacao_maintenance_logs (
  id text PRIMARY KEY,
  equipment text NOT NULL,
  date text NOT NULL,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed')),
  cost bigint NOT NULL DEFAULT 0 CHECK (cost >= 0),
  technician text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cacao_maintenance_logs_date
  ON public.cacao_maintenance_logs (date DESC, created_at DESC);

-- 8. SỔ CHỐT CA SÁNG / CHIỀU / TỐI (STAFF -> SYNC ADMIN P&L)
CREATE TABLE IF NOT EXISTS public.cacao_shift_handovers (
  id text PRIMARY KEY,
  date text NOT NULL,
  shift text NOT NULL CHECK (shift IN ('morning', 'afternoon', 'evening')),
  staff_name text NOT NULL,
  order_count integer NOT NULL DEFAULT 0 CHECK (order_count >= 0),
  revenue bigint NOT NULL DEFAULT 0 CHECK (revenue >= 0),
  cash_collected bigint NOT NULL DEFAULT 0 CHECK (cash_collected >= 0),
  transfer_collected bigint NOT NULL DEFAULT 0 CHECK (transfer_collected >= 0),
  pos_counter_revenue bigint CHECK (pos_counter_revenue IS NULL OR pos_counter_revenue >= 0),
  note text NOT NULL DEFAULT '',
  closed_at text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cacao_shift_handovers_date_shift
  ON public.cacao_shift_handovers (date DESC, shift);

-- 9. CẤU HÌNH HỆ THỐNG (SHIPPING, MAINTENANCE, PROMO_BANNER)
CREATE TABLE IF NOT EXISTS public.cacao_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- HÀM ATOMIC TĂNG LƯỢT DÙNG MÃ KHUYẾN MÃI (CHỈ SERVICE_ROLE ĐƯỢC GỌI)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.cacao_increment_promo_usage(p_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.cacao_promotions
  SET used_count = used_count + 1
  WHERE upper(code) = upper(p_code)
    AND active = true
    AND used_count < usage_limit;
END;
$$;

REVOKE ALL ON FUNCTION public.cacao_increment_promo_usage(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cacao_increment_promo_usage(text) TO service_role;

-- ============================================================================
-- BẬT ROW LEVEL SECURITY (RLS) & KHÓA CHẶT TRUY CẬP TRỰC TIẾP TỪ TRÌNH DUYỆT
-- ============================================================================
ALTER TABLE public.cacao_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cacao_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cacao_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cacao_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cacao_product_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cacao_custom_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cacao_maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cacao_shift_handovers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cacao_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.cacao_orders FROM anon, authenticated;
REVOKE ALL ON TABLE public.cacao_ingredients FROM anon, authenticated;
REVOKE ALL ON TABLE public.cacao_expenses FROM anon, authenticated;
REVOKE ALL ON TABLE public.cacao_promotions FROM anon, authenticated;
REVOKE ALL ON TABLE public.cacao_product_overrides FROM anon, authenticated;
REVOKE ALL ON TABLE public.cacao_custom_products FROM anon, authenticated;
REVOKE ALL ON TABLE public.cacao_maintenance_logs FROM anon, authenticated;
REVOKE ALL ON TABLE public.cacao_shift_handovers FROM anon, authenticated;
REVOKE ALL ON TABLE public.cacao_settings FROM anon, authenticated;

-- ============================================================================
-- DỮ LIỆU KHỞI TẠO MẶC ĐỊNH (IDEMPOTENT — AN TOÀN KHI CHẠY LẠI)
-- ============================================================================
INSERT INTO public.cacao_settings (key, value)
VALUES
  (
    'shipping',
    '{
      "shopAddress": "128 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
      "freeShipThreshold": 500000,
      "baseFee": 25000,
      "baseKmIncluded": 3,
      "extraPerKm": 5000,
      "expressColdSurcharge": 25000,
      "zones": [
        {"id": "z1", "label": "Nội khu gần tiệm (0 – 3 km)", "maxKm": 3, "fee": 20000, "eta": "25 – 35 phút"},
        {"id": "z2", "label": "Nội thành tiêu chuẩn (3 – 7 km)", "maxKm": 7, "fee": 35000, "eta": "40 – 55 phút"},
        {"id": "z3", "label": "Khu vực mở rộng (7 – 12 km)", "maxKm": 12, "fee": 55000, "eta": "60 – 75 phút"},
        {"id": "z4", "label": "Ngoại thành xe giữ lạnh (> 12 km)", "maxKm": 20, "fee": 80000, "eta": "75 – 100 phút"}
      ]
    }'::jsonb
  ),
  (
    'maintenance',
    '{
      "enabled": false,
      "mode": "full_site",
      "headline": "Tiệm Bánh CACAO Đang Nâng Cấp Hệ Thống",
      "message": "Gian bếp và hệ thống đặt bánh trực tuyến đang được bảo trì định kỳ để mang lại trải nghiệm mượt mà hơn. Quý khách cần đặt bánh gấp vui lòng gọi trực tiếp Hotline nhé!",
      "expectedResume": "Hôm nay · 22:30",
      "showHotline": true
    }'::jsonb
  ),
  (
    'promo_banner',
    '{
      "enabled": true,
      "text": "Ưu đãi tháng 12: Nhập mã CACAO15 giảm ngay 15% cho bánh kem đặt trước · Freeship đơn từ 500.000đ",
      "code": "CACAO15"
    }'::jsonb
  )
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.cacao_promotions
  (id, code, title, description, type, value, min_order, max_discount, active, used_count, usage_limit, expires_at)
VALUES
  ('promo-1', 'CACAO15', 'Ưu Đãi Khách Mới & Sinh Nhật', 'Giảm 15% (tối đa 120.000đ) cho đơn bánh từ 300.000đ.', 'percent', 15, 300000, 120000, true, 64, 200, '2026-12-31'),
  ('promo-2', 'SINHNHAT50K', 'Quà Tặng Tiệc Sinh Nhật', 'Giảm trực tiếp 50.000đ cho đơn bánh kem từ 400.000đ.', 'fixed', 50000, 400000, NULL, true, 41, 150, '2026-12-31'),
  ('promo-3', 'FREESHIP', 'Miễn Phí Giao Bánh Lạnh', 'Miễn phí vận chuyển tiêu chuẩn cho đơn từ 250.000đ.', 'freeship', 100, 250000, NULL, true, 89, 300, '2026-12-31'),
  ('promo-4', 'BANCHIEU10', 'Khung Giờ Trà Chiều & Pizza', 'Giảm 10% cho đơn bánh nướng & su kem từ 150.000đ.', 'percent', 10, 150000, 60000, false, 28, 100, '2026-12-28')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cacao_ingredients
  (id, name, category, supplier, quantity_label, total_cost, date, stock_status)
VALUES
  ('ing-1', 'Kem Whipping Anchor 1L (Thùng 12 hộp)', 'Bơ & Sữa', 'NPP Nguyên Liệu Làm Bánh Nhất Hương', '3 thùng (36L)', 5400000, '2026-12-18', 'ok'),
  ('ing-2', 'Bơ Lạt Pháp Elle & Vire 82% Béo', 'Bơ & Sữa', 'NPP Nguyên Liệu Làm Bánh Nhất Hương', '18 kg', 4860000, '2026-12-17', 'low'),
  ('ing-3', 'Bột Cacao Nguyên Chất Bỉ & Socola Couverture 70%', 'Bột & Cacao', 'Grand-Place Puratos Việt Nam', '15 kg', 4250000, '2026-12-16', 'ok'),
  ('ing-4', 'Dâu Tây Đà Lạt Loại 1, Việt Quất & Xoài Cát Tươi', 'Trái Cây Tươi', 'Nông Sản Sạch Đà Lạt Farm', '24 kg (giao mỗi sáng)', 3920000, '2026-12-19', 'critical'),
  ('ing-5', 'Phô Mai Mascarpone Ý & Cream Cheese', 'Bơ & Sữa', 'Thực Phẩm Nhập Khẩu Annam', '14 kg', 3640000, '2026-12-14', 'ok'),
  ('ing-6', 'Bột Mỳ Nhật Bản, Bột Ngũ Cốc & Hạt Óc Chó Hạnh Nhân', 'Hạt & Nhân', 'Kho Nguyên Liệu Bếp Xanh', '60 kg bột + 10 kg hạt', 3480000, '2026-12-12', 'ok'),
  ('ing-7', 'Hộp Mica Trong Suốt, Ruy Băng Đỏ In Logo & Tag Vàng', 'Bao Bì & Ruy Băng', 'In Ấn Bao Bì Cao Cấp Sài Gòn', '500 bộ hộp + 20 cuộn ruy băng', 2750000, '2026-12-10', 'low')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cacao_expenses
  (id, title, category, amount, month, paid, note)
VALUES
  ('exp-1', 'Thuê mặt bằng Tiệm Bánh CACAO', 'Mặt Bằng', 18000000, '2026-12', true, 'Thanh toán đầu tháng theo hợp đồng cố định'),
  ('exp-2', 'Lương nhân sự 3 ca (6 nhân viên bán hàng & phụ bếp)', 'Nhân Sự', 34500000, '2026-12', false, 'Chốt công ngày 25 hàng tháng'),
  ('exp-3', 'Điện 3 pha lò nướng, tủ mát & nước sinh hoạt', 'Điện Nước & Lò', 5850000, '2026-12', true, 'Tăng nhẹ do mùa lễ cuối năm'),
  ('exp-4', 'Quảng cáo Facebook, Instagram & TikTok địa phương', 'Marketing', 4500000, '2026-12', true, 'Chiến dịch bánh kem Giáng Sinh & bánh nướng sáng'),
  ('exp-5', 'Bảo trì lò nướng & tủ trưng bày định kỳ', 'Bảo Trì Thiết Bị', 1470000, '2026-12', true, 'Đã nghiệm thu kỹ thuật viên'),
  ('exp-6', 'Đá gel giữ lạnh, nến sinh nhật, dao dĩa & túi giữ nhiệt', 'Vận Hành Khác', 1950000, '2026-12', true, NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cacao_maintenance_logs
  (id, equipment, date, status, cost, technician, note)
VALUES
  ('mnt-1', 'Lò nướng đối lưu 4 khay Southstar', '2026-12-15', 'completed', 850000, 'Kỹ Thuật Điện Lạnh Minh Khôi', 'Vệ sinh thanh nhiệt, cân chuẩn nhiệt độ nướng bánh bông lan 165°C.'),
  ('mnt-2', 'Tủ mát trưng bày bánh kem kính cong 1m5', '2026-12-18', 'completed', 620000, 'Kỹ Thuật Điện Lạnh Minh Khôi', 'Bơm gas lạnh, kiểm tra sấy kính chống đọng sương.'),
  ('mnt-3', 'Máy đánh kem & nhồi bột 20L', '2026-12-24', 'scheduled', 450000, 'Bảo Trì Thiết Bị Bếp Á Âu', 'Bảo dưỡng định kỳ vòng bi và dây curoa trước đợt cao điểm Noel.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cacao_shift_handovers
  (id, date, shift, staff_name, order_count, revenue, cash_collected, transfer_collected, pos_counter_revenue, note, closed_at)
VALUES
  ('sh-1', '2026-12-19', 'morning', 'Trần Minh Anh', 3, 1312000, 0, 1312000, 3450000, 'Đã ra lò đủ 2 mẻ bánh mỳ sáng, đồng bộ doanh thu máy POS quầy 3.450.000đ và còn 4 ổ dừa lá dứa bàn giao ca chiều.', '12:05')
ON CONFLICT (id) DO NOTHING;
