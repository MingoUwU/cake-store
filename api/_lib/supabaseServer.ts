import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

function getSupabaseEnv(): { url: string; key: string } {
  const url = (process.env.SUPABASE_URL ?? '').trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_SECRET_KEY ??
    ''
  ).trim();
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseEnv();
  return url.startsWith('https://') && key.length > 20;
}

export function getStorageMode(): 'supabase' | 'local_fallback' {
  return isSupabaseConfigured() ? 'supabase' : 'local_fallback';
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const { url, key } = getSupabaseEnv();
  const sig = `${url}|${key.slice(0, 8)}`;
  if (!cachedClient || cachedKeySignature !== sig) {
    cachedClient = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    cachedKeySignature = sig;
  }
  return cachedClient;
}

export function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    ...(extraHeaders ?? {}),
  };
  return new Response(JSON.stringify(body), { status, headers });
}

export function detectVietnamShift(): 'morning' | 'afternoon' | 'evening' {
  const nowUtcMs = Date.now();
  const vnDate = new Date(nowUtcMs + 7 * 60 * 60 * 1000);
  const hour = vnDate.getUTCHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

// ============================================================================
// DB Row <-> Domain Model Mappers (Snake Case <-> Camel Case)
// ============================================================================

export function mapOrderFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    deliveryDate: String(row.delivery_date),
    deliverySlot: String(row.delivery_slot ?? 'Giao theo hẹn xác nhận'),
    shift: row.shift as 'morning' | 'afternoon' | 'evening',
    channel: row.channel as 'online' | 'zalo_hotline',
    status: row.status as 'pending' | 'baking' | 'shipping' | 'completed' | 'cancelled',
    paymentMethod: row.payment_method as 'cash' | 'transfer' | 'card',
    paid: Boolean(row.paid),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    deliveryType: row.delivery_type as 'delivery' | 'pickup',
    deliveryAddress: String(row.delivery_address),
    distanceKm: Number(row.distance_km ?? 0),
    isExpressCold: Boolean(row.is_express_cold),
    assignedShipper: row.assigned_shipper ? String(row.assigned_shipper) : undefined,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal ?? 0),
    discount: Number(row.discount ?? 0),
    promoCode: row.promo_code ? String(row.promo_code) : undefined,
    shippingFee: Number(row.shipping_fee ?? 0),
    total: Number(row.total ?? 0),
    note: row.note ? String(row.note) : undefined,
    handledBy: row.handled_by ? String(row.handled_by) : undefined,
  };
}

export function mapOrderToDb(order: Record<string, unknown>) {
  return {
    id: String(order.id),
    created_at: String(order.createdAt ?? new Date().toISOString()),
    delivery_date: String(order.deliveryDate ?? new Date().toISOString().slice(0, 10)),
    delivery_slot: String(order.deliverySlot ?? 'Giao theo hẹn xác nhận'),
    shift: String(order.shift ?? detectVietnamShift()),
    channel: order.channel === 'zalo_hotline' ? 'zalo_hotline' : 'online',
    status: String(order.status ?? 'pending'),
    payment_method: String(order.paymentMethod ?? 'cash'),
    paid: Boolean(order.paid),
    customer_name: String(order.customerName ?? 'Khách Đặt Online').slice(0, 140),
    customer_phone: String(order.customerPhone ?? '').slice(0, 40),
    delivery_type: order.deliveryType === 'pickup' ? 'pickup' : 'delivery',
    delivery_address: String(order.deliveryAddress ?? '').slice(0, 320),
    distance_km: Math.max(0, Number(order.distanceKm ?? 0)),
    is_express_cold: Boolean(order.isExpressCold),
    assigned_shipper: order.assignedShipper ? String(order.assignedShipper).slice(0, 120) : null,
    items: Array.isArray(order.items) ? order.items : [],
    subtotal: Math.max(0, Math.round(Number(order.subtotal ?? 0))),
    discount: Math.max(0, Math.round(Number(order.discount ?? 0))),
    promo_code: order.promoCode ? String(order.promoCode).trim().toUpperCase().slice(0, 32) : null,
    shipping_fee: Math.max(0, Math.round(Number(order.shippingFee ?? 0))),
    total: Math.max(0, Math.round(Number(order.total ?? 0))),
    note: order.note ? String(order.note).slice(0, 500) : null,
    handled_by: order.handledBy ? String(order.handledBy).slice(0, 120) : null,
  };
}

export function mapIngredientFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    supplier: String(row.supplier),
    quantityLabel: String(row.quantity_label),
    totalCost: Number(row.total_cost ?? 0),
    date: String(row.date),
    stockStatus: row.stock_status as 'ok' | 'low' | 'critical',
  };
}

export function mapExpenseFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: String(row.title),
    category: String(row.category),
    amount: Number(row.amount ?? 0),
    month: String(row.month),
    paid: Boolean(row.paid),
    note: row.note ? String(row.note) : undefined,
  };
}

export function mapPromotionFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    code: String(row.code),
    title: String(row.title),
    description: String(row.description ?? ''),
    type: row.type as 'percent' | 'fixed' | 'freeship',
    value: Number(row.value ?? 0),
    minOrder: Number(row.min_order ?? 0),
    maxDiscount: row.max_discount != null ? Number(row.max_discount) : undefined,
    active: Boolean(row.active),
    usedCount: Number(row.used_count ?? 0),
    usageLimit: Number(row.usage_limit ?? 100),
    expiresAt: String(row.expires_at ?? '2026-12-31'),
  };
}

export function mapMaintenanceLogFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    equipment: String(row.equipment),
    date: String(row.date),
    status: row.status as 'scheduled' | 'completed',
    cost: Number(row.cost ?? 0),
    technician: String(row.technician),
    note: String(row.note ?? ''),
  };
}

export function mapShiftHandoverFromDb(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    date: String(row.date),
    shift: row.shift as 'morning' | 'afternoon' | 'evening',
    staffName: String(row.staff_name),
    orderCount: Number(row.order_count ?? 0),
    revenue: Number(row.revenue ?? 0),
    cashCollected: Number(row.cash_collected ?? 0),
    transferCollected: Number(row.transfer_collected ?? 0),
    posCounterRevenue:
      row.pos_counter_revenue != null ? Number(row.pos_counter_revenue) : undefined,
    note: String(row.note ?? ''),
    closedAt: String(row.closed_at ?? ''),
  };
}

export function mapOverridesRowsToRecord(rows: Record<string, unknown>[]) {
  const out: Record<string, Record<string, unknown>> = {};
  for (const row of rows) {
    const id = String(row.product_id);
    const entry: Record<string, unknown> = {};
    if (row.starting_price != null) entry.startingPrice = Number(row.starting_price);
    if (row.badge !== null && row.badge !== undefined) entry.badge = String(row.badge);
    if (row.subtitle != null) entry.subtitle = String(row.subtitle);
    if (row.availability != null) entry.availability = String(row.availability);
    if (row.daily_stock != null) entry.dailyStock = Number(row.daily_stock);
    out[id] = entry;
  }
  return out;
}
