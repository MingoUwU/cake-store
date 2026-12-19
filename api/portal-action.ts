import { metric } from '@vercel/functions';
import { readPortalSession } from './_lib/portalAuth.js';
import {
  getSupabaseAdmin,
  jsonResponse,
  mapOrderToDb,
} from './_lib/supabaseServer.js';

const SHIPPER_ACTIONS = new Set([
  'shipper_claim_order',
  'shipper_complete_order',
  'shipper_report_issue',
]);

const STAFF_ACTIONS = new Set([
  'create_order',
  'update_order_status',
  'update_order_dispatch',
  'update_product',
  'add_product',
  'record_shift_handover',
]);

const ADMIN_ACTIONS = new Set([
  'add_ingredient',
  'update_ingredient_status',
  'remove_ingredient',
  'add_expense',
  'toggle_expense_paid',
  'remove_expense',
  'add_promotion',
  'toggle_promotion',
  'remove_promotion',
  'update_promo_banner',
  'update_shipping',
  'update_maintenance',
  'add_maintenance_log',
  'toggle_maintenance_log',
]);

export async function POST(request: Request): Promise<Response> {
  const session = readPortalSession(request);
  if (!session) {
    return jsonResponse({ error: 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.' }, 401);
  }

  try {
    const body = (await request.json()) as {
      action?: string;
      payload?: Record<string, unknown>;
    };
    const action = String(body.action ?? '');
    const payload = (body.payload ?? {}) as Record<string, unknown>;

    const isShipperAction = SHIPPER_ACTIONS.has(action);
    const isStaffAction = STAFF_ACTIONS.has(action);
    const isAdminAction = ADMIN_ACTIONS.has(action);

    if (!isShipperAction && !isStaffAction && !isAdminAction) {
      return jsonResponse({ error: 'Hành động không hợp lệ.' }, 400);
    }

    if (isAdminAction && session.role !== 'admin') {
      metric('portal.action', 1, { action, role: session.role, outcome: 'forbidden' });
      return jsonResponse({ error: 'Chỉ Quản Trị Viên (Admin) mới có quyền thực hiện.' }, 403);
    }

    if (isStaffAction && session.role === 'shipper') {
      metric('portal.action', 1, { action, role: session.role, outcome: 'forbidden' });
      return jsonResponse({ error: 'Tài khoản Shipper chỉ có quyền thao tác đơn giao hàng.' }, 403);
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      metric('portal.action', 1, { action, role: session.role, outcome: 'local_fallback' });
      return jsonResponse({ ok: true, storageMode: 'local_fallback' });
    }

    let dbError: { message: string } | null = null;

    switch (action) {
      case 'shipper_claim_order': {
        const orderId = String(payload.orderId ?? '');
        const shipperName = String(payload.shipperName ?? session.name).slice(0, 120);
        const note = payload.note ? String(payload.note).slice(0, 500) : undefined;
        const updateFields: Record<string, unknown> = {
          status: 'shipping',
          assigned_shipper: shipperName,
        };
        if (note !== undefined) updateFields.note = note;
        const { error } = await supabase
          .from('cacao_orders')
          .update(updateFields)
          .eq('id', orderId)
          .eq('delivery_type', 'delivery');
        dbError = error;
        break;
      }

      case 'shipper_complete_order': {
        const orderId = String(payload.orderId ?? '');
        const shipperName = payload.shipperName
          ? String(payload.shipperName).slice(0, 120)
          : session.name;
        const note = payload.note ? String(payload.note).slice(0, 500) : undefined;
        const updateFields: Record<string, unknown> = {
          status: 'completed',
          paid: true,
          assigned_shipper: shipperName,
        };
        if (note !== undefined) updateFields.note = note;
        const { error } = await supabase
          .from('cacao_orders')
          .update(updateFields)
          .eq('id', orderId)
          .eq('delivery_type', 'delivery');
        dbError = error;
        break;
      }

      case 'shipper_report_issue': {
        const orderId = String(payload.orderId ?? '');
        const note = String(payload.note ?? '').slice(0, 500);
        const { error } = await supabase
          .from('cacao_orders')
          .update({ note })
          .eq('id', orderId)
          .eq('delivery_type', 'delivery');
        dbError = error;
        break;
      }

      case 'create_order': {
        const dbRow = mapOrderToDb({
          ...payload,
          handledBy: payload.handledBy ?? session.name,
        });
        const { error } = await supabase.from('cacao_orders').insert(dbRow);
        dbError = error;
        if (!error && dbRow.promo_code) {
          await supabase.rpc('cacao_increment_promo_usage', { p_code: dbRow.promo_code });
        }
        break;
      }

      case 'update_order_status': {
        const orderId = String(payload.orderId ?? '');
        const status = String(payload.status ?? '');
        const updateFields: Record<string, unknown> = { status };
        if (status === 'completed') updateFields.paid = true;
        const { error } = await supabase
          .from('cacao_orders')
          .update(updateFields)
          .eq('id', orderId);
        dbError = error;
        break;
      }

      case 'update_order_dispatch': {
        const orderId = String(payload.orderId ?? '');
        const patch = (payload.patch ?? {}) as Record<string, unknown>;
        const updateFields: Record<string, unknown> = {};
        if (patch.deliveryAddress !== undefined)
          updateFields.delivery_address = String(patch.deliveryAddress).slice(0, 320);
        if (patch.distanceKm !== undefined)
          updateFields.distance_km = Math.max(0, Number(patch.distanceKm));
        if (patch.shippingFee !== undefined)
          updateFields.shipping_fee = Math.max(0, Math.round(Number(patch.shippingFee)));
        if (patch.total !== undefined)
          updateFields.total = Math.max(0, Math.round(Number(patch.total)));
        if (patch.assignedShipper !== undefined)
          updateFields.assigned_shipper = patch.assignedShipper
            ? String(patch.assignedShipper).slice(0, 120)
            : null;
        if (patch.paid !== undefined) updateFields.paid = Boolean(patch.paid);
        if (patch.note !== undefined)
          updateFields.note = patch.note ? String(patch.note).slice(0, 500) : null;
        if (patch.isExpressCold !== undefined)
          updateFields.is_express_cold = Boolean(patch.isExpressCold);

        const { error } = await supabase
          .from('cacao_orders')
          .update(updateFields)
          .eq('id', orderId);
        dbError = error;
        break;
      }

      case 'update_product': {
        const productId = String(payload.productId ?? '');
        const override = (payload.override ?? {}) as Record<string, unknown>;
        const { data: existing } = await supabase
          .from('cacao_product_overrides')
          .select('*')
          .eq('product_id', productId)
          .maybeSingle();

        const merged = {
          product_id: productId,
          starting_price:
            override.startingPrice !== undefined
              ? Math.max(0, Math.round(Number(override.startingPrice)))
              : (existing?.starting_price ?? null),
          badge:
            override.badge !== undefined
              ? String(override.badge)
              : (existing?.badge ?? null),
          subtitle:
            override.subtitle !== undefined
              ? String(override.subtitle)
              : (existing?.subtitle ?? null),
          availability:
            override.availability !== undefined
              ? String(override.availability)
              : (existing?.availability ?? null),
          daily_stock:
            override.dailyStock !== undefined
              ? Math.max(0, Math.round(Number(override.dailyStock)))
              : (existing?.daily_stock ?? null),
          updated_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('cacao_product_overrides')
          .upsert(merged, { onConflict: 'product_id' });
        dbError = error;
        break;
      }

      case 'add_product': {
        const product = (payload.product ?? {}) as Record<string, unknown>;
        const productId = String(product.id ?? `custom-${Date.now()}`);
        const dailyStock = Math.max(0, Math.round(Number(payload.dailyStock ?? 12)));
        const { error: prodErr } = await supabase
          .from('cacao_custom_products')
          .upsert({ id: productId, payload: { ...product, id: productId } });
        if (prodErr) {
          dbError = prodErr;
          break;
        }
        const { error: ovErr } = await supabase.from('cacao_product_overrides').upsert(
          {
            product_id: productId,
            availability: 'available',
            daily_stock: dailyStock,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'product_id' }
        );
        dbError = ovErr;
        break;
      }

      case 'record_shift_handover': {
        const entry = (payload.entry ?? {}) as Record<string, unknown>;
        const { error } = await supabase.from('cacao_shift_handovers').insert({
          id: String(entry.id ?? `sh-${Date.now()}`),
          date: String(entry.date ?? new Date().toISOString().slice(0, 10)),
          shift: String(entry.shift ?? 'afternoon'),
          staff_name: String(entry.staffName ?? session.name),
          order_count: Math.max(0, Math.round(Number(entry.orderCount ?? 0))),
          revenue: Math.max(0, Math.round(Number(entry.revenue ?? 0))),
          cash_collected: Math.max(0, Math.round(Number(entry.cashCollected ?? 0))),
          transfer_collected: Math.max(0, Math.round(Number(entry.transferCollected ?? 0))),
          pos_counter_revenue:
            entry.posCounterRevenue != null
              ? Math.max(0, Math.round(Number(entry.posCounterRevenue)))
              : null,
          note: String(entry.note ?? ''),
          closed_at: String(entry.closedAt ?? ''),
        });
        dbError = error;
        break;
      }

      case 'add_ingredient': {
        const entry = (payload.entry ?? {}) as Record<string, unknown>;
        const { error } = await supabase.from('cacao_ingredients').insert({
          id: String(entry.id ?? `ing-${Date.now()}`),
          name: String(entry.name ?? ''),
          category: String(entry.category ?? 'Bơ & Sữa'),
          supplier: String(entry.supplier ?? ''),
          quantity_label: String(entry.quantityLabel ?? ''),
          total_cost: Math.max(0, Math.round(Number(entry.totalCost ?? 0))),
          date: String(entry.date ?? new Date().toISOString().slice(0, 10)),
          stock_status: String(entry.stockStatus ?? 'ok'),
        });
        dbError = error;
        break;
      }

      case 'update_ingredient_status': {
        const { error } = await supabase
          .from('cacao_ingredients')
          .update({ stock_status: String(payload.stockStatus ?? 'ok') })
          .eq('id', String(payload.id ?? ''));
        dbError = error;
        break;
      }

      case 'remove_ingredient': {
        const { error } = await supabase
          .from('cacao_ingredients')
          .delete()
          .eq('id', String(payload.id ?? ''));
        dbError = error;
        break;
      }

      case 'add_expense': {
        const entry = (payload.entry ?? {}) as Record<string, unknown>;
        const { error } = await supabase.from('cacao_expenses').insert({
          id: String(entry.id ?? `exp-${Date.now()}`),
          title: String(entry.title ?? ''),
          category: String(entry.category ?? 'Vận Hành Khác'),
          amount: Math.max(0, Math.round(Number(entry.amount ?? 0))),
          month: String(entry.month ?? new Date().toISOString().slice(0, 7)),
          paid: Boolean(entry.paid),
          note: entry.note ? String(entry.note) : null,
        });
        dbError = error;
        break;
      }

      case 'toggle_expense_paid': {
        const { error } = await supabase
          .from('cacao_expenses')
          .update({ paid: Boolean(payload.paid) })
          .eq('id', String(payload.id ?? ''));
        dbError = error;
        break;
      }

      case 'remove_expense': {
        const { error } = await supabase
          .from('cacao_expenses')
          .delete()
          .eq('id', String(payload.id ?? ''));
        dbError = error;
        break;
      }

      case 'add_promotion': {
        const promo = (payload.promo ?? {}) as Record<string, unknown>;
        const { error } = await supabase.from('cacao_promotions').insert({
          id: String(promo.id ?? `promo-${Date.now()}`),
          code: String(promo.code ?? '').trim().toUpperCase(),
          title: String(promo.title ?? ''),
          description: String(promo.description ?? ''),
          type: String(promo.type ?? 'percent'),
          value: Math.max(0, Math.round(Number(promo.value ?? 0))),
          min_order: Math.max(0, Math.round(Number(promo.minOrder ?? 0))),
          max_discount:
            promo.maxDiscount != null ? Math.max(0, Math.round(Number(promo.maxDiscount))) : null,
          active: promo.active !== false,
          used_count: 0,
          usage_limit: Math.max(1, Math.round(Number(promo.usageLimit ?? 100))),
          expires_at: String(promo.expiresAt ?? '2026-12-31'),
        });
        dbError = error;
        break;
      }

      case 'toggle_promotion': {
        const { error } = await supabase
          .from('cacao_promotions')
          .update({ active: Boolean(payload.active) })
          .eq('id', String(payload.id ?? ''));
        dbError = error;
        break;
      }

      case 'remove_promotion': {
        const { error } = await supabase
          .from('cacao_promotions')
          .delete()
          .eq('id', String(payload.id ?? ''));
        dbError = error;
        break;
      }

      case 'update_promo_banner': {
        const { error } = await supabase.from('cacao_settings').upsert(
          {
            key: 'promo_banner',
            value: payload.value ?? {},
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'key' }
        );
        dbError = error;
        break;
      }

      case 'update_shipping': {
        const { error } = await supabase.from('cacao_settings').upsert(
          {
            key: 'shipping',
            value: payload.value ?? {},
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'key' }
        );
        dbError = error;
        break;
      }

      case 'update_maintenance': {
        const nowIso = new Date().toISOString();
        const incoming = (payload.value ?? {}) as Record<string, unknown>;
        const { data: existingRow } = await supabase
          .from('cacao_settings')
          .select('value')
          .eq('key', 'maintenance')
          .maybeSingle();

        const prevVal = (existingRow?.value ?? {}) as Record<string, unknown>;
        const nextEnabled = Boolean(incoming.enabled);
        const wasEnabled = Boolean(prevVal.enabled);
        const nextMode = String(incoming.mode ?? prevVal.mode ?? 'full_site');
        const prevMode = String(prevVal.mode ?? 'full_site');

        // Stamp canonical server activatedAt when maintenance turns ON or switches into graceful_drain
        let activatedAt: string | null = (prevVal.activatedAt as string | null) ?? null;
        if (!nextEnabled) {
          activatedAt = null;
        } else if (!wasEnabled || (nextMode === 'graceful_drain' && prevMode !== 'graceful_drain')) {
          activatedAt = nowIso;
        } else if (!activatedAt) {
          activatedAt = nowIso;
        }

        const prevModules = (prevVal.modules ?? {}) as Record<string, unknown>;
        const incomingModules = (incoming.modules ?? {}) as Record<string, unknown>;
        const canonicalValue = {
          ...prevVal,
          ...incoming,
          modules: {
            ...prevModules,
            ...incomingModules,
          },
          releaseVersion: String(incoming.releaseVersion ?? prevVal.releaseVersion ?? 'v1.0.0'),
          activatedAt,
          updatedAt: nowIso,
        };

        const { error } = await supabase.from('cacao_settings').upsert(
          {
            key: 'maintenance',
            value: canonicalValue,
            updated_at: nowIso,
          },
          { onConflict: 'key' }
        );
        dbError = error;
        if (!error) {
          metric('portal.action', 1, { action, role: session.role, outcome: 'ok' });
          return jsonResponse({ ok: true, storageMode: 'supabase', maintenance: canonicalValue });
        }
        break;
      }

      case 'add_maintenance_log': {
        const entry = (payload.entry ?? {}) as Record<string, unknown>;
        const { error } = await supabase.from('cacao_maintenance_logs').insert({
          id: String(entry.id ?? `mnt-${Date.now()}`),
          equipment: String(entry.equipment ?? ''),
          date: String(entry.date ?? new Date().toISOString().slice(0, 10)),
          status: String(entry.status ?? 'scheduled'),
          cost: Math.max(0, Math.round(Number(entry.cost ?? 0))),
          technician: String(entry.technician ?? ''),
          note: String(entry.note ?? ''),
        });
        dbError = error;
        break;
      }

      case 'toggle_maintenance_log': {
        const { error } = await supabase
          .from('cacao_maintenance_logs')
          .update({ status: String(payload.status ?? 'scheduled') })
          .eq('id', String(payload.id ?? ''));
        dbError = error;
        break;
      }
    }

    if (dbError) {
      console.error(`[/api/portal-action POST] ${action} failed:`, dbError.message);
      metric('portal.action', 1, { action, role: session.role, outcome: 'db_error' });
      return jsonResponse({ error: `Không thể lưu thay đổi (${action}).` }, 500);
    }

    metric('portal.action', 1, { action, role: session.role, outcome: 'ok' });
    return jsonResponse({ ok: true, storageMode: 'supabase' });
  } catch (err) {
    console.error('[/api/portal-action POST] Unexpected error:', err);
    metric('portal.action', 1, { action: 'unknown', role: session.role, outcome: 'error' });
    return jsonResponse({ error: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
  }
}
