import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  PORTAL_CREDENTIALS,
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

const STORAGE_KEY = 'cacao_atelier_ops_v1';
const SESSION_KEY = 'cacao_atelier_portal_session_v1';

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

function loadInitialState(): PersistedOperationsState {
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

function loadInitialSession(): PortalUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PortalUser;
  } catch {
    return null;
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
  // Dedicated Internal Auth (100% isolated from public customer UI)
  portalUser: PortalUser | null;
  loginPortal: (role: PortalRole, email: string, password: string) => { ok: boolean; error?: string };
  logoutPortal: () => void;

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
  const [state, setState] = useState<PersistedOperationsState>(loadInitialState);
  const [portalUser, setPortalUser] = useState<PortalUser | null>(loadInitialSession);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  useEffect(() => {
    try {
      if (portalUser) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(portalUser));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [portalUser]);

  const loginPortal = useCallback((role: PortalRole, email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();
    const adminCred = PORTAL_CREDENTIALS.admin;
    const staffCred = PORTAL_CREDENTIALS.staff;

    if (role === 'admin') {
      if (cleanEmail === adminCred.email && cleanPass === adminCred.password) {
        setPortalUser(adminCred.user);
        return { ok: true };
      }
      return { ok: false, error: 'Sai tài khoản hoặc mật khẩu Quản Trị Viên.' };
    }

    // Staff portal accepts staff account or admin account
    if (cleanEmail === staffCred.email && cleanPass === staffCred.password) {
      setPortalUser(staffCred.user);
      return { ok: true };
    }
    if (cleanEmail === adminCred.email && cleanPass === adminCred.password) {
      setPortalUser(adminCred.user);
      return { ok: true };
    }
    return { ok: false, error: 'Sai tài khoản hoặc mật khẩu Nhân Viên.' };
  }, []);

  const logoutPortal = useCallback(() => {
    setPortalUser(null);
  }, []);

  const products = useMemo<LiveCakeProduct[]>(() => {
    const base = [...ALL_PRODUCTS, ...state.customProducts];
    return base.map((p) => mergeProductWithOverride(p, state.productOverrides[p.id]));
  }, [state.customProducts, state.productOverrides]);

  const signatureCakes = useMemo(() => products.filter((p) => p.line === 'cake'), [products]);
  const bakeryItems = useMemo(() => products.filter((p) => p.line === 'bakery'), [products]);

  const updateProduct = useCallback((productId: string, override: ProductOverride) => {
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
  }, []);

  const addNewProduct = useCallback((product: CakeProduct, dailyStock = 12) => {
    setState((prev) => ({
      ...prev,
      customProducts: [product, ...prev.customProducts],
      productOverrides: {
        ...prev.productOverrides,
        [product.id]: { availability: 'available', dailyStock },
      },
    }));
  }, []);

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
        status: payload.status ?? (payload.channel === 'pos' ? 'completed' : 'pending'),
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
      return newOrder;
    },
    []
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status, paid: status === 'completed' ? true : o.paid } : o
      ),
    }));
  }, []);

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
    },
    []
  );

  const addIngredientPurchase = useCallback((entry: Omit<IngredientPurchase, 'id'>) => {
    setState((prev) => ({
      ...prev,
      ingredients: [{ ...entry, id: `ing-${Date.now()}` }, ...prev.ingredients],
    }));
  }, []);

  const updateIngredientStatus = useCallback(
    (id: string, stockStatus: IngredientPurchase['stockStatus']) => {
      setState((prev) => ({
        ...prev,
        ingredients: prev.ingredients.map((i) => (i.id === id ? { ...i, stockStatus } : i)),
      }));
    },
    []
  );

  const removeIngredientPurchase = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((i) => i.id !== id),
    }));
  }, []);

  const addMonthlyExpense = useCallback((entry: Omit<MonthlyExpense, 'id'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [{ ...entry, id: `exp-${Date.now()}` }, ...prev.expenses],
    }));
  }, []);

  const toggleExpensePaid = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, paid: !e.paid } : e)),
    }));
  }, []);

  const removeMonthlyExpense = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  }, []);

  const addPromotion = useCallback((promo: Omit<PromotionRule, 'id' | 'usedCount'>) => {
    setState((prev) => ({
      ...prev,
      promotions: [
        { ...promo, code: promo.code.trim().toUpperCase(), id: `promo-${Date.now()}`, usedCount: 0 },
        ...prev.promotions,
      ],
    }));
  }, []);

  const togglePromotion = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      promotions: prev.promotions.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    }));
  }, []);

  const removePromotion = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      promotions: prev.promotions.filter((p) => p.id !== id),
    }));
  }, []);

  const updatePromoBanner = useCallback((patch: Partial<PromoBannerConfig>) => {
    setState((prev) => ({
      ...prev,
      promoBanner: { ...prev.promoBanner, ...patch },
    }));
  }, []);

  const updateShippingConfig = useCallback((patch: Partial<ShippingConfig>) => {
    setState((prev) => ({
      ...prev,
      shipping: { ...prev.shipping, ...patch },
    }));
  }, []);

  const updateMaintenance = useCallback((patch: Partial<MaintenanceConfig>) => {
    setState((prev) => ({
      ...prev,
      maintenance: { ...prev.maintenance, ...patch },
    }));
  }, []);

  const addMaintenanceLog = useCallback((entry: Omit<MaintenanceLog, 'id'>) => {
    setState((prev) => ({
      ...prev,
      maintenanceLogs: [{ ...entry, id: `mnt-${Date.now()}` }, ...prev.maintenanceLogs],
    }));
  }, []);

  const toggleMaintenanceLogStatus = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      maintenanceLogs: prev.maintenanceLogs.map((m) =>
        m.id === id ? { ...m, status: m.status === 'completed' ? 'scheduled' : 'completed' } : m
      ),
    }));
  }, []);

  const recordShiftHandover = useCallback((entry: Omit<ShiftHandover, 'id' | 'closedAt'>) => {
    const now = new Date();
    const closedAt = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      shiftHandovers: [{ ...entry, id: `sh-${Date.now()}`, closedAt }, ...prev.shiftHandovers],
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<OperationsContextValue>(
    () => ({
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
