import { metric } from '@vercel/functions';
import { readPortalSession } from './_lib/portalAuth.js';
import {
  getStorageMode,
  getSupabaseAdmin,
  jsonResponse,
  mapExpenseFromDb,
  mapIngredientFromDb,
  mapMaintenanceLogFromDb,
  mapOrderFromDb,
  mapOverridesRowsToRecord,
  mapPromotionFromDb,
  mapShiftHandoverFromDb,
} from './_lib/supabaseServer.js';

export async function GET(request: Request): Promise<Response> {
  const start = Date.now();
  const session = readPortalSession(request);

  if (!session) {
    return jsonResponse({ error: 'Yêu cầu đăng nhập cổng nội bộ.' }, 401);
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    metric('portal.data_fetch_ms', Date.now() - start, {
      role: session.role,
      storage: 'local_fallback',
    });
    return jsonResponse({
      storageMode: getStorageMode(),
      role: session.role,
    });
  }

  try {
    const isAdmin = session.role === 'admin';
    const isShipperOnly = session.role === 'shipper';

    // Shipper RBAC isolation: ONLY Staff-dispatched delivery orders (shipping/completed, or baking already pre-assigned by Staff) + shop origin
    if (isShipperOnly) {
      const [ordersRes, shippingRes] = await Promise.all([
        supabase
          .from('cacao_orders')
          .select('*')
          .eq('delivery_type', 'delivery')
          .in('status', ['shipping', 'completed', 'baking'])
          .order('created_at', { ascending: false })
          .limit(150),
        supabase
          .from('cacao_settings')
          .select('key, value')
          .eq('key', 'shipping')
          .maybeSingle(),
      ]);

      const err = ordersRes.error ?? shippingRes.error;
      if (err) {
        console.error('[/api/portal-data GET] Shipper query error:', err.message);
        return jsonResponse({
          storageMode: 'local_fallback',
          role: session.role,
          warning: 'Không đọc được danh sách đơn giao từ Supabase.',
        });
      }

      // Filter out baking orders unless Staff has explicitly pre-assigned a shipper
      const filteredOrders = (ordersRes.data ?? [])
        .filter((r) => r.status !== 'baking' || Boolean(r.assigned_shipper))
        .map((r) => mapOrderFromDb(r as Record<string, unknown>));

      metric('portal.data_fetch_ms', Date.now() - start, {
        role: session.role,
        storage: 'supabase',
      });

      return jsonResponse({
        storageMode: 'supabase',
        role: session.role,
        orders: filteredOrders,
        shipping: shippingRes.data?.value ?? null,
      });
    }

    const sharedPromises = [
      supabase
        .from('cacao_orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(300),
      supabase
        .from('cacao_promotions')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('cacao_product_overrides').select('*'),
      supabase
        .from('cacao_custom_products')
        .select('id, payload')
        .order('created_at', { ascending: false }),
      supabase
        .from('cacao_shift_handovers')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('cacao_settings')
        .select('key, value')
        .in('key', ['shipping', 'maintenance', 'promo_banner']),
    ] as const;

    const adminPromises = isAdmin
      ? ([
          supabase
            .from('cacao_ingredients')
            .select('*')
            .order('date', { ascending: false })
            .order('created_at', { ascending: false }),
          supabase
            .from('cacao_expenses')
            .select('*')
            .order('month', { ascending: false })
            .order('created_at', { ascending: false }),
          supabase
            .from('cacao_maintenance_logs')
            .select('*')
            .order('date', { ascending: false })
            .order('created_at', { ascending: false }),
        ] as const)
      : null;

    const [ordersRes, promosRes, overridesRes, customRes, handoversRes, settingsRes] =
      await Promise.all(sharedPromises);

    const sharedErr =
      ordersRes.error ??
      promosRes.error ??
      overridesRes.error ??
      customRes.error ??
      handoversRes.error ??
      settingsRes.error;

    if (sharedErr) {
      console.error('[/api/portal-data GET] Shared query error:', sharedErr.message);
      return jsonResponse({
        storageMode: 'local_fallback',
        role: session.role,
        warning: 'Không đọc được bảng Supabase (hãy đảm bảo đã chạy file SQL migration).',
      });
    }

    const settingsMap: Record<string, unknown> = {};
    for (const row of settingsRes.data ?? []) {
      settingsMap[String(row.key)] = row.value;
    }

    const payload: Record<string, unknown> = {
      storageMode: 'supabase',
      role: session.role,
      orders: (ordersRes.data ?? []).map((r) => mapOrderFromDb(r as Record<string, unknown>)),
      promotions: (promosRes.data ?? []).map((r) =>
        mapPromotionFromDb(r as Record<string, unknown>)
      ),
      productOverrides: mapOverridesRowsToRecord(
        (overridesRes.data ?? []) as Record<string, unknown>[]
      ),
      customProducts: (customRes.data ?? []).map((r) => r.payload),
      shiftHandovers: (handoversRes.data ?? []).map((r) =>
        mapShiftHandoverFromDb(r as Record<string, unknown>)
      ),
      shipping: settingsMap.shipping ?? null,
      maintenance: settingsMap.maintenance ?? null,
      promoBanner: settingsMap.promo_banner ?? null,
    };

    if (adminPromises) {
      const [ingRes, expRes, mntRes] = await Promise.all(adminPromises);
      const adminErr = ingRes.error ?? expRes.error ?? mntRes.error;
      if (adminErr) {
        console.error('[/api/portal-data GET] Admin query error:', adminErr.message);
        return jsonResponse({ error: 'Không thể tải dữ liệu tài chính Admin.' }, 500);
      }
      payload.ingredients = (ingRes.data ?? []).map((r) =>
        mapIngredientFromDb(r as Record<string, unknown>)
      );
      payload.expenses = (expRes.data ?? []).map((r) =>
        mapExpenseFromDb(r as Record<string, unknown>)
      );
      payload.maintenanceLogs = (mntRes.data ?? []).map((r) =>
        mapMaintenanceLogFromDb(r as Record<string, unknown>)
      );
    }

    metric('portal.data_fetch_ms', Date.now() - start, {
      role: session.role,
      storage: 'supabase',
    });

    return jsonResponse(payload);
  } catch (err) {
    console.error('[/api/portal-data GET] Unexpected error:', err);
    return jsonResponse({ error: 'Lỗi tải dữ liệu nội bộ.' }, 500);
  }
}
