import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ALL_PRODUCTS, type CakeProduct } from '../data/cakes';
import {
  INITIAL_EXPENSES,
  INITIAL_INGREDIENTS,
  INITIAL_MAINTENANCE,
  INITIAL_MAINTENANCE_MODULES,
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
  type MaintenanceModuleKey,
  type ModuleMaintenanceItem,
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

export interface ClientSessionPin {
  enteredAt: string;
  pinnedVersion: string;
  memberLabel?: string;
}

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
const CLIENT_SESSION_KEY = 'cacao_client_session_v1';
const BROADCAST_CHANNEL_NAME = 'cacao_live_sync_v1';
const REALTIME_POLL_MS = 3000;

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

function mergeMaintenanceConfig(raw?: Partial<MaintenanceConfig> | null): MaintenanceConfig {
  const incomingModules = raw?.modules ?? ({} as Partial<MaintenanceConfig['modules']>);
  return {
    ...INITIAL_MAINTENANCE,
    ...(raw ?? {}),
    modules: {
      bankTransfer: { ...INITIAL_MAINTENANCE_MODULES.bankTransfer, ...(incomingModules.bankTransfer ?? {}) },
      deliveryShipping: {
        ...INITIAL_MAINTENANCE_MODULES.deliveryShipping,
        ...(incomingModules.deliveryShipping ?? {}),
      },
      onlineCheckout: {
        ...INITIAL_MAINTENANCE_MODULES.onlineCheckout,
        ...(incomingModules.onlineCheckout ?? {}),
      },
      customizer3d: { ...INITIAL_MAINTENANCE_MODULES.customizer3d, ...(incomingModules.customizer3d ?? {}) },
      promotions: { ...INITIAL_MAINTENANCE_MODULES.promotions, ...(incomingModules.promotions ?? {}) },
      memberLogin: { ...INITIAL_MAINTENANCE_MODULES.memberLogin, ...(incomingModules.memberLogin ?? {}) },
    },
  };
}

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
      maintenance: mergeMaintenanceConfig(parsed.maintenance),
      promoBanner: { ...DEFAULT_STATE.promoBanner, ...(parsed.promoBanner ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function readClientSession(): ClientSessionPin | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CLIENT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ClientSessionPin>;
    if (!parsed.enteredAt || !parsed.pinnedVersion) return null;
    return {
      enteredAt: parsed.enteredAt,
      pinnedVersion: parsed.pinnedVersion,
      memberLabel: parsed.memberLabel,
    };
  } catch {
    return null;
  }
}

function writeClientSession(pin: ClientSessionPin) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(CLIENT_SESSION_KEY, JSON.stringify(pin));
  } catch {
    // Ignore storage restriction
  }
}

export function incrementSemverTag(current: string): string {
  const clean = (current || 'v1.0.0').trim();
  const match = clean.match(/^v?(\d+)\.(\d+)\.(\d+)$/i);
  if (!match) return `${clean}.1`;
  const major = Number(match[1]);
  const minor = Number(match[2]) + 1;
  return `v${major}.${minor}.0`;
}

function evaluateMaintenanceBlock(
  maintenance: MaintenanceConfig,
  session: ClientSessionPin | null
): boolean {
  if (!maintenance.enabled) return false;
  if (maintenance.mode === 'full_site') return true;
  if (maintenance.mode === 'orders_only') return false;

  // graceful_drain: visitors who entered BEFORE activatedAt keep using old version uninterrupted
  if (maintenance.mode === 'graceful_drain') {
    if (!maintenance.activatedAt || !session?.enteredAt) return true;
    const enteredMs = Date.parse(session.enteredAt);
    const activatedMs = Date.parse(maintenance.activatedAt);
    if (!Number.isFinite(enteredMs) || !Number.isFinite(activatedMs)) return true;
    return enteredMs >= activatedMs;
  }

  return false;
}

interface PromoEvaluation {
  valid: boolean;
  discount: number;
  freeShipping: boolean;
  rule?: PromotionRule;
  message: string;
}

interface OperationsContextValue {
  // Storage & Real-Time Sync Status
  storageMode: StorageMode;
  authChecking: boolean;
  publicReady: boolean;
  syncing: boolean;
  syncWarning: string | null;
  lastLiveSyncAt: string | null;
  refreshPortalData: () => Promise<void>;
  checkLiveStatusNow: () => Promise<void>;

  // Customer Version Pinning & Graceful Drain State
  clientSession: ClientSessionPin | null;
  ensureCustomerSessionPinned: () => void;
  isBlockedByMaintenance: boolean;
  isOnLegacySession: boolean;
  syncClientVersionOnLogin: (memberLabel?: string) => Promise<{
    updated: boolean;
    enteredMaintenance: boolean;
    version: string;
  }>;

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
  updateMaintenance: (patch: Partial<MaintenanceConfig>, immediate?: boolean) => void;
  updateMaintenanceModule: (
    moduleKey: MaintenanceModuleKey,
    patch: Partial<ModuleMaintenanceItem>,
    immediate?: boolean
  ) => void;
  bumpReleaseVersion: (nextVersion?: string) => string;
  addMaintenanceLog: (entry: Omit<MaintenanceLog, 'id'>) => void;
  toggleMaintenanceLogStatus: (id: string) => void;

  // Staff Shift Handovers
  shiftHandovers: ShiftHandover[];
  recordShiftHandover: (entry: Omit<ShiftHandover, 'id' | 'closedAt'>) => void;

  // Shipper Delivery Actions (RBAC-scoped for Shipper / Staff / Admin)
  shipperClaimOrder: (orderId: string, shipperName: string) => void;
  shipperCompleteOrder: (orderId: string, shipperName: string, completionNote?: string) => void;
  shipperUpdateNote: (orderId: string, note: string) => void;

  resetDemoData: () => void;
}

const OperationsContext = createContext<OperationsContextValue | null>(null);

export function OperationsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedOperationsState>(loadLocalFallbackState);
  const [portalUser, setPortalUser] = useState<PortalUser | null>(null);
  const [storageMode, setStorageMode] = useState<StorageMode>('local_fallback');
  const [authChecking, setAuthChecking] = useState(true);
  const [publicReady, setPublicReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncWarning, setSyncWarning] = useState<string | null>(null);
  const [lastLiveSyncAt, setLastLiveSyncAt] = useState<string | null>(null);
  const [clientSession, setClientSession] = useState<ClientSessionPin | null>(readClientSession);

  const stateRef = useRef(state);
  stateRef.current = state;
  const storageModeRef = useRef(storageMode);
  storageModeRef.current = storageMode;
  const clientSessionRef = useRef(clientSession);
  clientSessionRef.current = clientSession;
  const maintenanceDebounceRef = useRef<number | null>(null);
  const broadcastRef = useRef<BroadcastChannel | null>(null);
  const lastAdminMutationAtRef = useRef<number>(0);

  // Persist to localStorage ONLY when operating in local_fallback
  useEffect(() => {
    if (storageMode !== 'local_fallback') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state, storageMode]);

  const lastServerTimeRef = useRef<string>(new Date().toISOString());

  const ensureCustomerSessionPinned = useCallback(() => {
    if (clientSessionRef.current) return;
    const pin: ClientSessionPin = {
      enteredAt: lastServerTimeRef.current,
      pinnedVersion: stateRef.current.maintenance.releaseVersion || 'v1.0.0',
    };
    writeClientSession(pin);
    setClientSession(pin);
    clientSessionRef.current = pin;
  }, []);

  const broadcastLiveUpdate = useCallback((payload: Record<string, unknown>) => {
    try {
      broadcastRef.current?.postMessage(payload);
    } catch {
      // Ignore unsupported environments
    }
  }, []);

  const fetchFullPublicState = useCallback(async (forcePinToLatest = false, memberLabel?: string) => {
    const res = await fetch('/api/public', { credentials: 'include', cache: 'no-store' });
    if (!res.ok) return null;

    const pubData = (await res.json()) as {
      storageMode?: StorageMode;
      serverTime?: string;
      warning?: string;
      shipping?: ShippingConfig | null;
      maintenance?: MaintenanceConfig | null;
      promoBanner?: PromoBannerConfig | null;
      promotions?: PromotionRule[];
      productOverrides?: Record<string, ProductOverride>;
      customProducts?: CakeProduct[];
    };

    const serverTime = pubData.serverTime ?? new Date().toISOString();
    lastServerTimeRef.current = serverTime;
    const resolvedMaintenance: MaintenanceConfig = pubData.maintenance
      ? mergeMaintenanceConfig(pubData.maintenance)
      : stateRef.current.maintenance;
    const latestVersion = resolvedMaintenance.releaseVersion || 'v1.0.0';

    if (pubData.storageMode) setStorageMode(pubData.storageMode);
    if (pubData.warning) setSyncWarning(pubData.warning);
    setLastLiveSyncAt(serverTime);

    if (pubData.storageMode === 'supabase') {
      setState((prev) => ({
        ...prev,
        shipping: pubData.shipping ? { ...DEFAULT_STATE.shipping, ...pubData.shipping } : prev.shipping,
        maintenance: resolvedMaintenance,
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

    // Only auto-pin customer session on the public storefront (not when opening /admin or /staff directly)
    const isPortalPath =
      typeof window !== 'undefined' &&
      (window.location.pathname.startsWith('/admin') ||
        window.location.pathname.startsWith('/staff'));
    const existingPin = clientSessionRef.current;
    if ((!existingPin && !isPortalPath) || forcePinToLatest) {
      const nextPin: ClientSessionPin = {
        enteredAt: serverTime,
        pinnedVersion: latestVersion,
        memberLabel: memberLabel ?? existingPin?.memberLabel,
      };
      writeClientSession(nextPin);
      setClientSession(nextPin);
      clientSessionRef.current = nextPin;
    }

    return {
      serverTime,
      maintenance: resolvedMaintenance,
      latestVersion,
    };
  }, []);

  // Ultra-fast real-time poll (?lite=1) for maintenance & promo banner updates
  const checkLiveStatusNow = useCallback(async () => {
    // Skip poll briefly right after this tab submitted an Admin mutation to avoid race flicker
    if (Date.now() - lastAdminMutationAtRef.current < 1500) return;

    try {
      const res = await fetch('/api/public?lite=1', { credentials: 'include', cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        storageMode?: StorageMode;
        serverTime?: string;
        maintenance?: MaintenanceConfig | null;
        promoBanner?: PromoBannerConfig | null;
      };

      if (data.storageMode) setStorageMode(data.storageMode);
      if (data.serverTime) {
        lastServerTimeRef.current = data.serverTime;
        setLastLiveSyncAt(data.serverTime);
      }

      if (data.storageMode === 'supabase' && data.maintenance) {
        const prevMaint = stateRef.current.maintenance;
        const nextMaint: MaintenanceConfig = mergeMaintenanceConfig(data.maintenance);
        const wasBlocked = evaluateMaintenanceBlock(prevMaint, clientSessionRef.current);
        const nowBlocked = evaluateMaintenanceBlock(nextMaint, clientSessionRef.current);

        setState((prev) => ({
          ...prev,
          maintenance: nextMaint,
          promoBanner: data.promoBanner
            ? { ...DEFAULT_STATE.promoBanner, ...data.promoBanner }
            : prev.promoBanner,
        }));

        // Auto-recover MaintenanceScreen -> Storefront with updated version when maintenance turns OFF!
        if (wasBlocked && !nowBlocked) {
          await fetchFullPublicState(true);
        }
      }
    } catch {
      // Ignore transient network hiccups during background poll
    }
  }, [fetchFullPublicState]);

  // Initial bootstrap: public config + HttpOnly portal session
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const [, authRes] = await Promise.all([
          fetchFullPublicState(false).catch(() => null),
          fetch('/api/portal-auth', { credentials: 'include', cache: 'no-store' }).catch(() => null),
        ]);

        if (cancelled) return;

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
          setPublicReady(true);
          setAuthChecking(false);
        }
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [fetchFullPublicState]);

  // Real-Time Engine: BroadcastChannel (0ms same-browser tabs) + 3s visibility-aware polling (cross-device)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('BroadcastChannel' in window) {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      broadcastRef.current = bc;
      bc.onmessage = (event) => {
        const msg = event.data as {
          type?: string;
          maintenance?: MaintenanceConfig;
          promoBanner?: PromoBannerConfig;
        };
        if (msg?.type === 'maintenance_updated' && msg.maintenance) {
          const prevMaint = stateRef.current.maintenance;
          const nextMaint: MaintenanceConfig = mergeMaintenanceConfig(msg.maintenance);
          const wasBlocked = evaluateMaintenanceBlock(prevMaint, clientSessionRef.current);
          const nowBlocked = evaluateMaintenanceBlock(nextMaint, clientSessionRef.current);

          setState((prev) => ({
            ...prev,
            maintenance: nextMaint,
          }));
          setLastLiveSyncAt(new Date().toISOString());

          if (wasBlocked && !nowBlocked) {
            void fetchFullPublicState(true);
          }
        } else if (msg?.type === 'promo_banner_updated' && msg.promoBanner) {
          setState((prev) => ({
            ...prev,
            promoBanner: { ...DEFAULT_STATE.promoBanner, ...msg.promoBanner },
          }));
        }
      };
    }

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void checkLiveStatusNow();
      }
    }, REALTIME_POLL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void checkLiveStatusNow();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      broadcastRef.current?.close();
      broadcastRef.current = null;
    };
  }, [checkLiveStatusNow, fetchFullPublicState]);

  // Computed real-time maintenance & legacy version flags
  const isBlockedByMaintenance = useMemo(
    () => evaluateMaintenanceBlock(state.maintenance, clientSession),
    [state.maintenance, clientSession]
  );

  const isOnLegacySession = useMemo(() => {
    if (isBlockedByMaintenance) return false;
    const latestVersion = state.maintenance.releaseVersion || 'v1.0.0';
    const pinnedVersion = clientSession?.pinnedVersion ?? latestVersion;
    const exemptDuringDrain =
      state.maintenance.enabled && state.maintenance.mode === 'graceful_drain';
    const olderVersionPinned = Boolean(clientSession && pinnedVersion !== latestVersion);
    return exemptDuringDrain || olderVersionPinned;
  }, [isBlockedByMaintenance, state.maintenance, clientSession]);

  // Called when a customer logs in / re-logs in (AccountModal) or clicks "Update now"
  const syncClientVersionOnLogin = useCallback(
    async (memberLabel?: string) => {
      const prevVersion = clientSessionRef.current?.pinnedVersion ?? 'v1.0.0';
      const result = await fetchFullPublicState(true, memberLabel).catch(() => null);
      const latestVersion =
        result?.latestVersion ?? stateRef.current.maintenance.releaseVersion ?? 'v1.0.0';
      const latestMaint = result?.maintenance ?? stateRef.current.maintenance;
      const enteredMaintenance = evaluateMaintenanceBlock(latestMaint, clientSessionRef.current);

      return {
        updated: prevVersion !== latestVersion,
        enteredMaintenance,
        version: latestVersion,
      };
    },
    [fetchFullPublicState]
  );

  // Fetch full role-scoped live data from Supabase whenever a portal user is authenticated
  const refreshPortalData = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/portal-data', { credentials: 'include', cache: 'no-store' });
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
            ? mergeMaintenanceConfig(data.maintenance)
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
      if (storageModeRef.current !== 'supabase') return null;
      try {
        const res = await fetch('/api/portal-action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ action, payload }),
        });
        if (res.status === 401) {
          setPortalUser(null);
          return null;
        }
        return (await res.json()) as Record<string, unknown>;
      } catch {
        return null;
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
            body: JSON.stringify({
              ...newOrder,
              sessionEnteredAt: clientSessionRef.current?.enteredAt ?? null,
              sessionPinnedVersion: clientSessionRef.current?.pinnedVersion ?? null,
            }),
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
      broadcastLiveUpdate({ type: 'promo_banner_updated', promoBanner: nextValue });
      void sendPortalAction('update_promo_banner', { value: nextValue });
    },
    [broadcastLiveUpdate, sendPortalAction]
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
    (patch: Partial<MaintenanceConfig>, immediate = true) => {
      const prev = stateRef.current.maintenance;
      const nowIso = new Date().toISOString();
      const nextEnabled = patch.enabled !== undefined ? patch.enabled : prev.enabled;
      const nextMode = patch.mode !== undefined ? patch.mode : prev.mode;

      let nextActivatedAt = prev.activatedAt ?? null;
      if (!nextEnabled) {
        nextActivatedAt = null;
      } else if (
        !prev.enabled ||
        (nextMode === 'graceful_drain' && prev.mode !== 'graceful_drain') ||
        !nextActivatedAt
      ) {
        nextActivatedAt = nowIso;
      }

      const nextValue: MaintenanceConfig = mergeMaintenanceConfig({
        ...prev,
        ...patch,
        modules: patch.modules ? { ...prev.modules, ...patch.modules } : prev.modules,
        releaseVersion: patch.releaseVersion ?? prev.releaseVersion ?? 'v1.0.0',
        activatedAt: nextActivatedAt,
        updatedAt: nowIso,
      });

      lastAdminMutationAtRef.current = Date.now();
      setState((curr) => ({
        ...curr,
        maintenance: nextValue,
      }));
      broadcastLiveUpdate({ type: 'maintenance_updated', maintenance: nextValue });

      const commitToServer = () => {
        void sendPortalAction('update_maintenance', { value: nextValue }).then((res) => {
          const canonical = res?.maintenance as MaintenanceConfig | undefined;
          if (canonical) {
            const merged = mergeMaintenanceConfig(canonical);
            setState((curr) => ({ ...curr, maintenance: merged }));
            broadcastLiveUpdate({ type: 'maintenance_updated', maintenance: merged });
          }
        });
      };

      if (maintenanceDebounceRef.current) {
        window.clearTimeout(maintenanceDebounceRef.current);
        maintenanceDebounceRef.current = null;
      }

      if (immediate) {
        commitToServer();
      } else {
        maintenanceDebounceRef.current = window.setTimeout(commitToServer, 450);
      }
    },
    [broadcastLiveUpdate, sendPortalAction]
  );

  const updateMaintenanceModule = useCallback(
    (
      moduleKey: MaintenanceModuleKey,
      patch: Partial<ModuleMaintenanceItem>,
      immediate = true
    ) => {
      const currentModules = stateRef.current.maintenance.modules;
      const nextModules = {
        ...currentModules,
        [moduleKey]: {
          ...currentModules[moduleKey],
          ...patch,
        },
      };
      updateMaintenance({ modules: nextModules }, immediate);
    },
    [updateMaintenance]
  );

  const bumpReleaseVersion = useCallback(
    (nextVersion?: string) => {
      const target =
        nextVersion?.trim() || incrementSemverTag(stateRef.current.maintenance.releaseVersion);
      updateMaintenance({ releaseVersion: target }, true);
      return target;
    },
    [updateMaintenance]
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

  const shipperClaimOrder = useCallback(
    (orderId: string, shipperName: string) => {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const target = stateRef.current.orders.find((o) => o.id === orderId);
      const nextNote = target?.note
        ? `${target.note} · [${timeStr} ${shipperName} đã nhận bánh đi giao]`
        : `[${timeStr} ${shipperName} đã nhận bánh đi giao]`;

      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'shipping', assignedShipper: shipperName, note: nextNote }
            : o
        ),
      }));
      void sendPortalAction('shipper_claim_order', { orderId, shipperName, note: nextNote });
    },
    [sendPortalAction]
  );

  const shipperCompleteOrder = useCallback(
    (orderId: string, shipperName: string, completionNote?: string) => {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const target = stateRef.current.orders.find((o) => o.id === orderId);
      const suffix = completionNote?.trim()
        ? `[${timeStr} Đã giao xong · ${completionNote.trim()}]`
        : `[${timeStr} Đã giao tận tay khách · ${shipperName}]`;
      const nextNote = target?.note ? `${target.note} · ${suffix}` : suffix;

      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'completed',
                paid: true,
                assignedShipper: o.assignedShipper || shipperName,
                note: nextNote,
              }
            : o
        ),
      }));
      void sendPortalAction('shipper_complete_order', { orderId, shipperName, note: nextNote });
    },
    [sendPortalAction]
  );

  const shipperUpdateNote = useCallback(
    (orderId: string, note: string) => {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const target = stateRef.current.orders.find((o) => o.id === orderId);
      const stamped = `[${timeStr} Shipper] ${note.trim()}`;
      const nextNote = target?.note ? `${target.note} · ${stamped}` : stamped;

      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, note: nextNote } : o)),
      }));
      void sendPortalAction('shipper_report_issue', { orderId, note: nextNote });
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
      publicReady,
      syncing,
      syncWarning,
      lastLiveSyncAt,
      refreshPortalData,
      checkLiveStatusNow,
      clientSession,
      ensureCustomerSessionPinned,
      isBlockedByMaintenance,
      isOnLegacySession,
      syncClientVersionOnLogin,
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
      updateMaintenanceModule,
      bumpReleaseVersion,
      addMaintenanceLog,
      toggleMaintenanceLogStatus,
      shiftHandovers: state.shiftHandovers,
      recordShiftHandover,
      shipperClaimOrder,
      shipperCompleteOrder,
      shipperUpdateNote,
      resetDemoData,
    }),
    [
      storageMode,
      authChecking,
      publicReady,
      syncing,
      syncWarning,
      lastLiveSyncAt,
      refreshPortalData,
      checkLiveStatusNow,
      clientSession,
      ensureCustomerSessionPinned,
      isBlockedByMaintenance,
      isOnLegacySession,
      syncClientVersionOnLogin,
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
      updateMaintenanceModule,
      bumpReleaseVersion,
      addMaintenanceLog,
      toggleMaintenanceLogStatus,
      recordShiftHandover,
      shipperClaimOrder,
      shipperCompleteOrder,
      shipperUpdateNote,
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
