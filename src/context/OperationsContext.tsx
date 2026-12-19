import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ALL_PRODUCTS, type CakeProduct } from '../data/cakes';
import {
  INITIAL_EXPENSES,
  INITIAL_INGREDIENTS,
  INITIAL_MAINTENANCE,
  INITIAL_MAINTENANCE_LOGS,
  INITIAL_ORDERS,
  INITIAL_PROMO_BANNER,
  INITIAL_PROMOTIONS,
  INITIAL_SHIFT_HANDOVERS,
  INITIAL_SHIPPING_CONFIG,
  detectCurrentShift,
  mergeProductWithOverride,
  type IngredientPurchase,
  type MaintenanceConfig,
  type MaintenanceLog,
  type MonthlyExpense,
  type OrderStatus,
  type PortalRole,
  type PortalUser,
  type ProductAvailability,
  type ProductOverride,
  type PromoBannerConfig,
  type PromotionRule,
  type ShiftHandover,
  type ShiftId,
  type ShippingConfig,
  type StoreOrder,
} from '../data/operationsSeed';

export type LiveCakeProduct = CakeProduct & {
  availability: ProductAvailability;
  dailyStock: number;
};

export type StorageMode = 'supabase' | 'local_fallback';

interface PersistedOperationsState {
  orders: StoreOrder[];
  ingredients: IngredientPurchase[];
  expenses: MonthlyExpense[];
  promotions: PromotionRule[];
  promoBanner: PromoBannerConfig;
  shipping: ShippingConfig;
  maintenance: MaintenanceConfig;
  maintenanceLogs: MaintenanceLog[];
  productOverrides: Record<string, ProductOverride>;
  customProducts: CakeProduct[];
  shiftHandovers: ShiftHandover[];
}

const STORAGE_KEY = 'cacao_atelier_ops_v2';

const DEFAULT_STATE: PersistedOperationsState = {
  orders: INITIAL_ORDERS,
  ingredients: INITIAL_INGREDIENTS,
  expenses: INITIAL_EXPENSES,
  promotions: INITIAL_PROMOTIONS,
  promoBanner: INITIAL_PROMO_BANNER,
  shipping: INITIAL_SHIPPING_CONFIG,
  maintenance: INITIAL_MAINTENANCE,
  maintenanceLogs: INITIAL_MAINTENANCE_LOGS,
  productOverrides: {},
  customProducts: [],
  shiftHandovers: INITIAL_SHIFT_HANDOVERS,
};

function loadLocalFallbackState(): PersistedOperationsState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedOperationsState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      shipping: { ...DEFAULT_STATE.shipping, ...(parsed.shipping ?? {}) },
      maintenance: { ...DEFAULT_STATE.maintenance, ...(parsed.maintenance ?? {}) },
      promoBanner: { ...DEFAULT_STATE.promoBanner, ...(parsed.promoBanner ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface PromoEvaluation {
  valid: boolean;
  discount: number;
  freeShipping: boolean;
  rule?: PromotionRule;
  message: string;
}

interface OperationsContextValue {
  // Storage & Sync Status (Server-Side Supabase BFF)
  storageMode: StorageMode;
  authChecking: boolean;
  syncing: boolean;
  syncWarning: string | null;
  refreshPortalData: () => Promise<void>;

  // Dedicated Internal Auth (Server-verified HttpOnly Cookie, 0 passwords in client JS)
  portalUser: PortalUser | null;
  loginPortal: (
    role: PortalRole,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logoutPortal: () => Promise<void>;

  // Live synced catalog
  products: LiveCakeProduct[];
  signatureCakes: LiveCakeProduct[];
  bakeryItems: LiveCakeProduct[];
  updateProduct: (productId: string, override: ProductOverride) => void;
  addNewProduct: (product: CakeProduct, dailyStock?: number) => void;

  // Orders & Dispatch
  orders: StoreOrder[];
  createOrder: (
    payload: Omit<StoreOrder, 'id' | 'createdAt' | 'shift' | 'status'> & {
      shift?: ShiftId;
      status?: OrderStatus;
    }
  ) => StoreOrder;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderDispatch: (
    orderId: string,
    patch: Partial<
      Pick<
        StoreOrder,
        | 'deliveryAddress'
        | 'distanceKm'
        | 'shippingFee'
        | 'total'
        | 'assignedShipper'
        | 'paid'
        | 'note'
        | 'isExpressCold'
      >
    >
  ) => void;

  // Admin: Ingredients, Monthly Expenses, Promos, Shipping, Maintenance
  ingredients: IngredientPurchase[];
  addIngredientPurchase: (entry: Omit<IngredientPurchase, 'id'>) => void;
  updateIngredientStatus: (id: string, stockStatus: IngredientPurchase['stockStatus']) => void;
  removeIngredientPurchase: (id: string) => void;

  expenses: MonthlyExpense[];
  addMonthlyExpense: (entry: Omit<MonthlyExpense, 'id'>) => void;
  toggleExpensePaid: (id: string) => void;
  removeMonthlyExpense: (id: string) => void;

  promotions: PromotionRule[];
  promoBanner: PromoBannerConfig;
  addPromotion: (promo: Omit<PromotionRule, 'id' | 'usedCount'>) => void;
  togglePromotion: (id: string) => void;
  removePromotion: (id: string) => void;
  updatePromoBanner: (patch: Partial<PromoBannerConfig>) => void;
  evaluatePromo: (code: string, subtotal: number) => PromoEvaluation;

  shipping: ShippingConfig;
  updateShippingConfig: (patch: Partial<ShippingConfig>) => void;
  calculateShippingFee: (
    distanceKm: number,
    subtotal: number,
    isExpressCold: boolean,
    freeShipByPromo?: boolean
  ) => number;

  maintenance: MaintenanceConfig;
  maintenanceLogs: MaintenanceLog[];
  updateMaintenance: (patch: Partial<MaintenanceConfig>) => void;
  addMaintenanceLog: (entry: Omit<MaintenanceLog, 'id'>) => void;
  toggleMaintenanceLogStatus: (id: string) => void;

  // Staff Shift Handovers
  shiftHandovers: ShiftHandover[];
  recordShiftHandover: (entry: Omit<ShiftHandover, 'id' | 'closedAt'>) => void;

  resetDemoData: () => void;
}

const OperationsContext = createContext<OperationsContextValue | null>(null);

export function OperationsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedOperationsState>(loadLocalFallbackState);
  const [portalUser, setPortalUser] = useState<PortalUser | null>(null);
  const [storageMode, setStorageMode] = useState<StorageMode>('local_fallback');
  const [authChecking, setAuthChecking] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncWarning, setSyncWarning] = useState<string | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const storageModeRef = useRef(storageMode);
  storageModeRef.current = storageMode;

  // Persist to localStorage ONLY when operating in local_fallback (zero operational data in localStorage when Supabase is live)
  useEffect(() => {
    if (storageMode !== 'local_fallback') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state, storageMode]);

  // Hydrate public storefront configuration + check HttpOnly portal session on mount
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const [pubRes, authRes] = await Promise.all([
          fetch('/api/public', { credentials: 'include' }).catch(() => null),
          fetch('/api/portal-auth', { credentials: 'include' }).catch(() => null),
        ]);

        if (cancelled) return;

        if (pubRes && pubRes.ok) {
          const pubData = (await pubRes.json()) as {
            storageMode?: StorageMode;
            warning?: string;
            shipping?: ShippingConfig | null;
            maintenance?: MaintenanceConfig | null;
            promoBanner?: PromoBannerConfig | null;
            promotions?: PromotionRule[];
            productOverrides?: Record<string, ProductOverride>;
            customProducts?: CakeProduct[];
          };

          if (pubData.storageMode) {
            setStorageMode(pubData.storageMode);
          }
          if (pubData.warning) {
            setSyncWarning(pubData.warning);
          }
          if (pubData.storageMode === 'supabase') {
            setState((prev) => ({
              ...prev,
              shipping: pubData.shipping ? { ...DEFAULT_STATE.shipping, ...pubData.shipping } : prev.shipping,
              maintenance: pubData.maintenance
                ? { ...DEFAULT_STATE.maintenance, ...pubData.maintenance }
                : prev.maintenance,
              promoBanner: pubData.promoBanner
                ? { ...DEFAULT_STATE.promoBanner, ...pubData.promoBanner }
                : prev.promoBanner,
              promotions: Array.isArray(pubData.promotions) ? pubData.promotions : prev.promotions,
              productOverrides: pubData.productOverrides ?? prev.productOverrides,
              customProducts: Array.isArray(pubData.customProducts)
                ? pubData.customProducts
                : prev.customProducts,
            }));
          }
        }

        if (authRes && authRes.ok) {
          const authData = (await authRes.json()) as {
            user?: PortalUser | null;
            storageMode?: StorageMode;
          };
          if (authData.user) {
            setPortalUser(authData.user);
          }
          if (authData.storageMode) {
            setStorageMode(authData.storageMode);
          }
        }
      } finally {
        if (!cancelled) {
          setAuthChecking(false);
        }
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch full role-scoped live data from Supabase whenever a portal user is authenticated
  const refreshPortalData = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/portal-data', { credentials: 'include' });
      if (res.status === 401) {
        setPortalUser(null);
        return;
      }
      if (!res.ok) return;

      const data = (await res.json()) as {
        storageMode?: StorageMode;
        warning?: string;
        orders?: StoreOrder[];
        ingredients?: IngredientPurchase[];
        expenses?: MonthlyExpense[];
        promotions?: PromotionRule[];
        productOverrides?: Record<string, ProductOverride>;
        customProducts?: CakeProduct[];
        shiftHandovers?: ShiftHandover[];
        maintenanceLogs?: MaintenanceLog[];
        shipping?: ShippingConfig | null;
        maintenance?: MaintenanceConfig | null;
        promoBanner?: PromoBannerConfig | null;
      };

      if (data.storageMode) setStorageMode(data.storageMode);
      setSyncWarning(data.warning ?? null);

      if (data.storageMode === 'supabase') {
        setState((prev) => ({
          ...prev,
          orders: Array.isArray(data.orders) ? data.orders : prev.orders,
          ingredients: Array.isArray(data.ingredients) ? data.ingredients : prev.ingredients,
          expenses: Array.isArray(data.expenses) ? data.expenses : prev.expenses,
          promotions: Array.isArray(data.promotions) ? data.promotions : prev.promotions,
          productOverrides: data.productOverrides ?? prev.productOverrides,
          customProducts: Array.isArray(data.customProducts)
            ? data.customProducts
            : prev.customProducts,
          shiftHandovers: Array.isArray(data.shiftHandovers)
            ? data.shiftHandovers
            : prev.shiftHandovers,
          maintenanceLogs: Array.isArray(data.maintenanceLogs)
            ? data.maintenanceLogs
            : prev.maintenanceLogs,
          shipping: data.shipping ? { ...DEFAULT_STATE.shipping, ...data.shipping } : prev.shipping,
          maintenance: data.maintenance
            ? { ...DEFAULT_STATE.maintenance, ...data.maintenance }
            : prev.maintenance,
          promoBanner: data.promoBanner
            ? { ...DEFAULT_STATE.promoBanner, ...data.promoBanner }
            : prev.promoBanner,
        }));
      }
    } catch {
      // Network unreachable in offline preview
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (portalUser) {
      void refreshPortalData();
    }
  }, [portalUser, refreshPortalData]);

  // Helper to send authenticated portal mutations to server-side Supabase BFF
  const sendPortalAction = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      if (storageModeRef.current !== 'supabase') return;
      try {
        const res = await fetch('/api/portal-action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ action, payload }),
        });
        if (res.status === 401) {
          setPortalUser(null);
        }
      } catch {
        // Keep optimistic state if offline
      }
    },
    []
  );

  const loginPortal = useCallback(
    async (
      role: PortalRole,
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/portal-auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ role, email, password }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          user?: PortalUser;
          error?: string;
          storageMode?: StorageMode;
        };
        if (!res.ok || !data.ok || !data.user) {
          return {
            ok: false,
            error: data.error ?? 'Sai tài khoản hoặc mật khẩu nội bộ.',
          };
        }
        if (data.storageMode) setStorageMode(data.storageMode);
        setPortalUser(data.user);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Không kết nối được máy chủ xác thực (/api/portal-auth).',
        };
      }
    },
    []
  );

  const logoutPortal = useCallback(async () => {
    setPortalUser(null);
    try {
      await fetch('/api/portal-auth', {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch {
      // Ignore network errors on logout
    }
  }, []);

  const products = useMemo<LiveCakeProduct[]>(() => {
    const base = [...ALL_PRODUCTS, ...state.customProducts];
    return base.map((p) => mergeProductWithOverride(p, state.productOverrides[p.id]));
  }, [state.customProducts, state.productOverrides]);

  const signatureCakes = useMemo(() => products.filter((p) => p.line === 'cake'), [products]);
  const bakeryItems = useMemo(() => products.filter((p) => p.line === 'bakery'), [products]);

  const updateProduct = useCallback(
    (productId: string, override: ProductOverride) => {
      setState((prev) => ({
        ...prev,
        productOverrides: {
          ...prev.productOverrides,
          [productId]: {
            ...(prev.productOverrides[productId] ?? {}),
            ...override,
          },
        },
      }));
      void sendPortalAction('update_product', { productId, override });
    },
    [sendPortalAction]
  );

  const addNewProduct = useCallback(
    (product: CakeProduct, dailyStock = 12) => {
      setState((prev) => ({
        ...prev,
        customProducts: [product, ...prev.customProducts],
        productOverrides: {
          ...prev.productOverrides,
          [product.id]: { availability: 'available', dailyStock },
        },
      }));
      void sendPortalAction('add_product', { product, dailyStock });
    },
    [sendPortalAction]
  );

  const calculateShippingFee = useCallback(
    (
      distanceKm: number,
      subtotal: number,
      isExpressCold: boolean,
      freeShipByPromo = false
    ): number => {
      if (distanceKm <= 0) return 0;
      const expressFee = isExpressCold ? state.shipping.expressColdSurcharge : 0;
      if (freeShipByPromo || subtotal >= state.shipping.freeShipThreshold) {
        return expressFee;
      }
      const matchedZone = state.shipping.zones.find((z) => distanceKm <= z.maxKm);
      let baseShipping: number;
      if (matchedZone) {
        baseShipping = matchedZone.fee;
      } else {
        const extraKm = Math.max(0, Math.ceil(distanceKm - state.shipping.baseKmIncluded));
        baseShipping = state.shipping.baseFee + extraKm * state.shipping.extraPerKm;
      }
      return baseShipping + expressFee;
    },
    [state.shipping]
  );

  const evaluatePromo = useCallback(
    (code: string, subtotal: number): PromoEvaluation => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        return { valid: false, discount: 0, freeShipping: false, message: '' };
      }
      const rule = state.promotions.find((p) => p.code.toUpperCase() === normalized);
      if (!rule) {
        return { valid: false, discount: 0, freeShipping: false, message: 'Mã ưu đãi không tồn tại.' };
      }
      if (!rule.active) {
        return { valid: false, discount: 0, freeShipping: false, message: 'Mã ưu đãi đang tạm ngưng.' };
      }
      if (rule.usedCount >= rule.usageLimit) {
        return { valid: false, discount: 0, freeShipping: false, message: 'Mã ưu đãi đã hết lượt sử dụng.' };
      }
      if (subtotal < rule.minOrder) {
        return {
          valid: false,
          discount: 0,
          freeShipping: false,
          message: `Áp dụng cho đơn từ ${rule.minOrder.toLocaleString('vi-VN')}đ.`,
        };
      }
      if (rule.type === 'freeship') {
        return {
          valid: true,
          discount: 0,
          freeShipping: true,
          rule,
          message: `Đã áp dụng ${rule.code}: Miễn phí ship tiêu chuẩn!`,
        };
      }
      const rawDiscount =
        rule.type === 'percent' ? Math.round((subtotal * rule.value) / 100) : rule.value;
      const discount = rule.maxDiscount ? Math.min(rawDiscount, rule.maxDiscount) : rawDiscount;
      return {
        valid: true,
        discount: Math.min(discount, subtotal),
        freeShipping: false,
        rule,
        message: `Đã áp dụng ${rule.code}: Giảm ${Math.min(discount, subtotal).toLocaleString('vi-VN')}đ`,
      };
    },
    [state.promotions]
  );

  const createOrder = useCallback(
    (
      payload: Omit<StoreOrder, 'id' | 'createdAt' | 'shift' | 'status'> & {
        shift?: ShiftId;
        status?: OrderStatus;
      }
    ): StoreOrder => {
      const id = `CACAO-${Math.floor(100000 + Math.random() * 900000)}`;
      const newOrder: StoreOrder = {
        ...payload,
        id,
        createdAt: new Date().toISOString(),
        shift: payload.shift ?? detectCurrentShift(),
        status: payload.status ?? 'pending',
      };

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        promotions: payload.promoCode
          ? prev.promotions.map((p) =>
              p.code.toUpperCase() === payload.promoCode?.toUpperCase()
                ? { ...p, usedCount: p.usedCount + 1 }
                : p
            )
          : prev.promotions,
      }));

      if (storageModeRef.current === 'supabase') {
        if (newOrder.channel === 'zalo_hotline') {
          void sendPortalAction('create_order', newOrder as unknown as Record<string, unknown>);
        } else {
          void fetch('/api/public', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(newOrder),
          }).catch(() => undefined);
        }
      }

      return newOrder;
    },
    [sendPortalAction]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, status, paid: status === 'completed' ? true : o.paid } : o
        ),
      }));
      void sendPortalAction('update_order_status', { orderId, status });
    },
    [sendPortalAction]
  );

  const updateOrderDispatch = useCallback(
    (
      orderId: string,
      patch: Partial<
        Pick<
          StoreOrder,
          | 'deliveryAddress'
          | 'distanceKm'
          | 'shippingFee'
          | 'total'
          | 'assignedShipper'
          | 'paid'
          | 'note'
          | 'isExpressCold'
        >
      >
    ) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, ...patch } : o)),
      }));
      void sendPortalAction('update_order_dispatch', { orderId, patch });
    },
    [sendPortalAction]
  );

  const addIngredientPurchase = useCallback(
    (entry: Omit<IngredientPurchase, 'id'>) => {
      const fullEntry: IngredientPurchase = { ...entry, id: `ing-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        ingredients: [fullEntry, ...prev.ingredients],
      }));
      void sendPortalAction('add_ingredient', { entry: fullEntry });
    },
    [sendPortalAction]
  );

  const updateIngredientStatus = useCallback(
    (id: string, stockStatus: IngredientPurchase['stockStatus']) => {
      setState((prev) => ({
        ...prev,
        ingredients: prev.ingredients.map((i) => (i.id === id ? { ...i, stockStatus } : i)),
      }));
      void sendPortalAction('update_ingredient_status', { id, stockStatus });
    },
    [sendPortalAction]
  );

  const removeIngredientPurchase = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        ingredients: prev.ingredients.filter((i) => i.id !== id),
      }));
      void sendPortalAction('remove_ingredient', { id });
    },
    [sendPortalAction]
  );

  const addMonthlyExpense = useCallback(
    (entry: Omit<MonthlyExpense, 'id'>) => {
      const fullEntry: MonthlyExpense = { ...entry, id: `exp-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        expenses: [fullEntry, ...prev.expenses],
      }));
      void sendPortalAction('add_expense', { entry: fullEntry });
    },
    [sendPortalAction]
  );

  const toggleExpensePaid = useCallback(
    (id: string) => {
      const target = stateRef.current.expenses.find((e) => e.id === id);
      const nextPaid = target ? !target.paid : true;
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) => (e.id === id ? { ...e, paid: nextPaid } : e)),
      }));
      void sendPortalAction('toggle_expense_paid', { id, paid: nextPaid });
    },
    [sendPortalAction]
  );

  const removeMonthlyExpense = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      }));
      void sendPortalAction('remove_expense', { id });
    },
    [sendPortalAction]
  );

  const addPromotion = useCallback(
    (promo: Omit<PromotionRule, 'id' | 'usedCount'>) => {
      const fullPromo: PromotionRule = {
        ...promo,
        code: promo.code.trim().toUpperCase(),
        id: `promo-${Date.now()}`,
        usedCount: 0,
      };
      setState((prev) => ({
        ...prev,
        promotions: [fullPromo, ...prev.promotions],
      }));
      void sendPortalAction('add_promotion', { promo: fullPromo });
    },
    [sendPortalAction]
  );

  const togglePromotion = useCallback(
    (id: string) => {
      const target = stateRef.current.promotions.find((p) => p.id === id);
      const nextActive = target ? !target.active : true;
      setState((prev) => ({
        ...prev,
        promotions: prev.promotions.map((p) => (p.id === id ? { ...p, active: nextActive } : p)),
      }));
      void sendPortalAction('toggle_promotion', { id, active: nextActive });
    },
    [sendPortalAction]
  );

  const removePromotion = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        promotions: prev.promotions.filter((p) => p.id !== id),
      }));
      void sendPortalAction('remove_promotion', { id });
    },
    [sendPortalAction]
  );

  const updatePromoBanner = useCallback(
    (patch: Partial<PromoBannerConfig>) => {
      const nextValue = { ...stateRef.current.promoBanner, ...patch };
      setState((prev) => ({
        ...prev,
        promoBanner: nextValue,
      }));
      void sendPortalAction('update_promo_banner', { value: nextValue });
    },
    [sendPortalAction]
  );

  const updateShippingConfig = useCallback(
    (patch: Partial<ShippingConfig>) => {
      const nextValue = { ...stateRef.current.shipping, ...patch };
      setState((prev) => ({
        ...prev,
        shipping: nextValue,
      }));
      void sendPortalAction('update_shipping', { value: nextValue });
    },
    [sendPortalAction]
  );

  const updateMaintenance = useCallback(
    (patch: Partial<MaintenanceConfig>) => {
      const nextValue = { ...stateRef.current.maintenance, ...patch };
      setState((prev) => ({
        ...prev,
        maintenance: nextValue,
      }));
      void sendPortalAction('update_maintenance', { value: nextValue });
    },
    [sendPortalAction]
  );

  const addMaintenanceLog = useCallback(
    (entry: Omit<MaintenanceLog, 'id'>) => {
      const fullEntry: MaintenanceLog = { ...entry, id: `mnt-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        maintenanceLogs: [fullEntry, ...prev.maintenanceLogs],
      }));
      void sendPortalAction('add_maintenance_log', { entry: fullEntry });
    },
    [sendPortalAction]
  );

  const toggleMaintenanceLogStatus = useCallback(
    (id: string) => {
      const target = stateRef.current.maintenanceLogs.find((m) => m.id === id);
      const nextStatus: MaintenanceLog['status'] =
        target?.status === 'completed' ? 'scheduled' : 'completed';
      setState((prev) => ({
        ...prev,
        maintenanceLogs: prev.maintenanceLogs.map((m) =>
          m.id === id ? { ...m, status: nextStatus } : m
        ),
      }));
      void sendPortalAction('toggle_maintenance_log', { id, status: nextStatus });
    },
    [sendPortalAction]
  );

  const recordShiftHandover = useCallback(
    (entry: Omit<ShiftHandover, 'id' | 'closedAt'>) => {
      const now = new Date();
      const closedAt = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const fullEntry: ShiftHandover = { ...entry, id: `sh-${Date.now()}`, closedAt };
      setState((prev) => ({
        ...prev,
        shiftHandovers: [fullEntry, ...prev.shiftHandovers],
      }));
      void sendPortalAction('record_shift_handover', { entry: fullEntry });
    },
    [sendPortalAction]
  );

  const resetDemoData = useCallback(() => {
    if (storageModeRef.current === 'supabase') {
      void refreshPortalData();
      return;
    }
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [refreshPortalData]);

  const value = useMemo<OperationsContextValue>(
    () => ({
      storageMode,
      authChecking,
      syncing,
      syncWarning,
      refreshPortalData,
      portalUser,
      loginPortal,
      logoutPortal,
      products,
      signatureCakes,
      bakeryItems,
      updateProduct,
      addNewProduct,
      orders: state.orders,
      createOrder,
      updateOrderStatus,
      updateOrderDispatch,
      ingredients: state.ingredients,
      addIngredientPurchase,
      updateIngredientStatus,
      removeIngredientPurchase,
      expenses: state.expenses,
      addMonthlyExpense,
      toggleExpensePaid,
      removeMonthlyExpense,
      promotions: state.promotions,
      promoBanner: state.promoBanner,
      addPromotion,
      togglePromotion,
      removePromotion,
      updatePromoBanner,
      evaluatePromo,
      shipping: state.shipping,
      updateShippingConfig,
      calculateShippingFee,
      maintenance: state.maintenance,
      maintenanceLogs: state.maintenanceLogs,
      updateMaintenance,
      addMaintenanceLog,
      toggleMaintenanceLogStatus,
      shiftHandovers: state.shiftHandovers,
      recordShiftHandover,
      resetDemoData,
    }),
    [
      storageMode,
      authChecking,
      syncing,
      syncWarning,
      refreshPortalData,
      portalUser,
      loginPortal,
      logoutPortal,
      products,
      signatureCakes,
      bakeryItems,
      updateProduct,
      addNewProduct,
      state,
      createOrder,
      updateOrderStatus,
      updateOrderDispatch,
      addIngredientPurchase,
      updateIngredientStatus,
      removeIngredientPurchase,
      addMonthlyExpense,
      toggleExpensePaid,
      removeMonthlyExpense,
      addPromotion,
      togglePromotion,
      removePromotion,
      updatePromoBanner,
      evaluatePromo,
      updateShippingConfig,
      calculateShippingFee,
      updateMaintenance,
      addMaintenanceLog,
      toggleMaintenanceLogStatus,
      recordShiftHandover,
      resetDemoData,
    ]
  );

  return <OperationsContext.Provider value={value}>{children}</OperationsContext.Provider>;
}

export function useOperations() {
  const ctx = useContext(OperationsContext);
  if (!ctx) throw new Error('useOperations must be used inside OperationsProvider');
  return ctx;
}
