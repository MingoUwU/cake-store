import { metric } from '@vercel/functions';
import {
  detectVietnamShift,
  getStorageMode,
  getSupabaseAdmin,
  jsonResponse,
  mapOrderFromDb,
  mapOrderToDb,
  mapOverridesRowsToRecord,
  mapPromotionFromDb,
} from './_lib/supabaseServer.js';

export async function GET(request: Request): Promise<Response> {
  const start = Date.now();
  const serverTime = new Date().toISOString();
  const storageMode = getStorageMode();
  const supabase = getSupabaseAdmin();
  const url = new URL(request.url);
  const isLite = url.searchParams.get('lite') === '1';

  if (!supabase) {
    if (!isLite) {
      metric('storefront.bootstrap', 1, { storage: 'local_fallback', outcome: 'ok' });
    }
    return jsonResponse({
      storageMode,
      configured: false,
      serverTime,
    });
  }

  try {
    // Ultra-fast real-time status poll (only queries maintenance + promo_banner settings by PK)
    if (isLite) {
      const { data, error } = await supabase
        .from('cacao_settings')
        .select('key, value, updated_at')
        .in('key', ['maintenance', 'promo_banner']);

      if (error) {
        console.error('[/api/public?lite=1 GET] Supabase error:', error.message);
        return jsonResponse({ storageMode: 'local_fallback', configured: true, serverTime });
      }

      const settingsMap: Record<string, unknown> = {};
      for (const row of data ?? []) {
        settingsMap[String(row.key)] = row.value;
      }

      return jsonResponse({
        storageMode: 'supabase',
        configured: true,
        serverTime,
        maintenance: settingsMap.maintenance ?? null,
        promoBanner: settingsMap.promo_banner ?? null,
      });
    }

    const [settingsRes, promosRes, overridesRes, customProductsRes] = await Promise.all([
      supabase
        .from('cacao_settings')
        .select('key, value')
        .in('key', ['shipping', 'maintenance', 'promo_banner']),
      supabase
        .from('cacao_promotions')
        .select(
          'id, code, title, description, type, value, min_order, max_discount, active, used_count, usage_limit, expires_at'
        )
        .eq('active', true)
        .order('created_at', { ascending: false }),
      supabase
        .from('cacao_product_overrides')
        .select('product_id, starting_price, badge, subtitle, availability, daily_stock'),
      supabase
        .from('cacao_custom_products')
        .select('id, payload')
        .order('created_at', { ascending: false }),
    ]);

    if (settingsRes.error || promosRes.error || overridesRes.error || customProductsRes.error) {
      const dbErr =
        settingsRes.error ?? promosRes.error ?? overridesRes.error ?? customProductsRes.error;
      console.error('[/api/public GET] Supabase query error:', dbErr?.message);
      metric('storefront.bootstrap', 1, { storage: 'supabase', outcome: 'db_error' });
      return jsonResponse({
        storageMode: 'local_fallback',
        configured: true,
        serverTime,
        warning: 'Chưa chạy SQL khởi tạo bảng trên Supabase hoặc kết nối bị gián đoạn.',
      });
    }

    const settingsMap: Record<string, unknown> = {};
    for (const row of settingsRes.data ?? []) {
      settingsMap[String(row.key)] = row.value;
    }

    const durationMs = Date.now() - start;
    metric('storefront.bootstrap', 1, { storage: 'supabase', outcome: 'ok' });
    metric('supabase.query_ms', durationMs, { endpoint: 'public_get' });

    return jsonResponse({
      storageMode: 'supabase',
      configured: true,
      serverTime,
      shipping: settingsMap.shipping ?? null,
      maintenance: settingsMap.maintenance ?? null,
      promoBanner: settingsMap.promo_banner ?? null,
      promotions: (promosRes.data ?? []).map((r) =>
        mapPromotionFromDb(r as Record<string, unknown>)
      ),
      productOverrides: mapOverridesRowsToRecord(
        (overridesRes.data ?? []) as Record<string, unknown>[]
      ),
      customProducts: (customProductsRes.data ?? []).map((r) => r.payload),
    });
  } catch (err) {
    console.error('[/api/public GET] Unexpected error:', err);
    metric('storefront.bootstrap', 1, { storage: 'supabase', outcome: 'error' });
    return jsonResponse({ error: 'Không thể tải cấu hình tiệm bánh.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  const start = Date.now();
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const customerPhone = String(body.customerPhone ?? '').trim();
    const items = Array.isArray(body.items) ? body.items : [];
    const sessionEnteredAt =
      typeof body.sessionEnteredAt === 'string' ? body.sessionEnteredAt : null;

    if (!customerPhone || items.length === 0) {
      metric('orders.created', 1, { channel: 'online', outcome: 'invalid_input' });
      return jsonResponse({ error: 'Thiếu số điện thoại hoặc giỏ hàng đang trống.' }, 400);
    }

    const orderId =
      typeof body.id === 'string' && /^CACAO-\d{6}$/.test(body.id)
        ? body.id
        : `CACAO-${Math.floor(100000 + Math.random() * 900000)}`;

    const normalizedOrder: Record<string, unknown> = {
      ...body,
      id: orderId,
      createdAt: new Date().toISOString(),
      shift: body.shift ?? detectVietnamShift(),
      channel: 'online',
      status: 'pending',
    };

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      metric('orders.created', 1, { channel: 'online', outcome: 'local_fallback' });
      return jsonResponse({
        ok: true,
        storageMode: 'local_fallback',
        order: normalizedOrder,
      });
    }

    // Enforce server-side maintenance lock (graceful_drain allows pre-existing old-version sessions!)
    const { data: maintRow } = await supabase
      .from('cacao_settings')
      .select('value')
      .eq('key', 'maintenance')
      .maybeSingle();

    const maint = (maintRow?.value ?? null) as {
      enabled?: boolean;
      mode?: string;
      activatedAt?: string | null;
      modules?: Record<string, { enabled?: boolean; note?: string }>;
    } | null;

    if (maint?.enabled) {
      let allowLegacyDrainOrder = false;
      if (maint.mode === 'graceful_drain' && maint.activatedAt && sessionEnteredAt) {
        const enteredMs = Date.parse(sessionEnteredAt);
        const activatedMs = Date.parse(maint.activatedAt);
        if (Number.isFinite(enteredMs) && Number.isFinite(activatedMs) && enteredMs < activatedMs) {
          allowLegacyDrainOrder = true;
        }
      }

      if (!allowLegacyDrainOrder) {
        metric('orders.created', 1, { channel: 'online', outcome: 'maintenance_blocked' });
        return jsonResponse(
          { error: 'Tiệm đang tạm bảo trì nhận đơn online. Vui lòng liên hệ hotline!' },
          503
        );
      }
    }

    // Enforce module-level real-time maintenance rules (e.g., Bank Transfer / Delivery / Checkout)
    const mods = maint?.modules ?? {};
    if (mods.onlineCheckout?.enabled) {
      metric('orders.created', 1, { channel: 'online', outcome: 'module_checkout_maintenance' });
      return jsonResponse(
        { error: mods.onlineCheckout.note || 'Hệ thống đặt đơn online đang bảo trì.' },
        503
      );
    }
    if (mods.bankTransfer?.enabled && normalizedOrder.paymentMethod === 'transfer') {
      metric('orders.created', 1, { channel: 'online', outcome: 'module_bank_maintenance' });
      return jsonResponse(
        {
          error:
            mods.bankTransfer.note ||
            'Cổng chuyển khoản ngân hàng đang bảo trì. Vui lòng chọn thanh toán tiền mặt (COD).',
        },
        503
      );
    }
    if (mods.deliveryShipping?.enabled && normalizedOrder.deliveryType === 'delivery') {
      metric('orders.created', 1, { channel: 'online', outcome: 'module_delivery_maintenance' });
      return jsonResponse(
        {
          error:
            mods.deliveryShipping.note ||
            'Dịch vụ giao hàng tận nơi đang tạm bảo trì. Vui lòng chọn Nhận tại tiệm.',
        },
        503
      );
    }

    const dbRow = mapOrderToDb(normalizedOrder);
    const { data, error } = await supabase
      .from('cacao_orders')
      .insert(dbRow)
      .select('*')
      .single();

    if (error) {
      console.error('[/api/public POST] Order insert failed:', error.message);
      metric('orders.created', 1, { channel: 'online', outcome: 'db_error' });
      return jsonResponse({ error: 'Không thể lưu đơn hàng vào hệ thống.' }, 500);
    }

    if (dbRow.promo_code) {
      const { error: rpcErr } = await supabase.rpc('cacao_increment_promo_usage', {
        p_code: dbRow.promo_code,
      });
      if (rpcErr) {
        console.error('[/api/public POST] Promo usage increment warning:', rpcErr.message);
      }
    }

    const durationMs = Date.now() - start;
    metric('orders.created', 1, { channel: 'online', outcome: 'ok' });
    metric('orders.duration_ms', durationMs, { channel: 'online' });

    return jsonResponse(
      {
        ok: true,
        storageMode: 'supabase',
        order: mapOrderFromDb(data as Record<string, unknown>),
      },
      201
    );
  } catch (err) {
    console.error('[/api/public POST] Unexpected error:', err);
    metric('orders.created', 1, { channel: 'online', outcome: 'error' });
    return jsonResponse({ error: 'Yêu cầu đặt bánh không hợp lệ.' }, 400);
  }
}
