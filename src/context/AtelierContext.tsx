import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type { CakeProduct, Cake3DConfig } from '../data/cakes';

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  subtitle: string;
  image: string;
  sizeLabel: string;
  price: number;
  quantity: number;
  inscription?: string;
  isCustom?: boolean;
}

export type PolicyType = 'privacy' | 'terms' | 'delivery' | null;

interface ToastMessage {
  id: number;
  title: string;
  detail?: string;
}

interface AtelierContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'cartItemId' | 'quantity'>, quantity?: number) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  selectedCake: CakeProduct | null;
  openCakeDetail: (cake: CakeProduct) => void;
  closeCakeDetail: () => void;

  isCustomizerOpen: boolean;
  customizerPreset: Cake3DConfig | null;
  openCustomizer: (preset?: Cake3DConfig) => void;
  closeCustomizer: () => void;

  isAccountOpen: boolean;
  setAccountOpen: (open: boolean) => void;

  activePolicy: PolicyType;
  setActivePolicy: (policy: PolicyType) => void;

  cursorLabel: string | null;
  setCursorLabel: (label: string | null) => void;

  toast: ToastMessage | null;
  showToast: (title: string, detail?: string) => void;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([
    {
      cartItemId: 'tiramisu-cacao-ruy-bang__Size 16cm · 6–8 người__',
      productId: 'tiramisu-cacao-ruy-bang',
      name: 'Tiramisu Cacao Dâu Tây',
      subtitle: 'Bột Cacao Nguyên Chất, Kem Mascarpone & Ruy Băng Đỏ',
      image: '/images/cacao/cake-tiramisu-ruy-bang.jpg',
      sizeLabel: 'Size 16cm · 6–8 người',
      price: 360000,
      quantity: 1,
    },
  ]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [selectedCake, setSelectedCake] = useState<CakeProduct | null>(null);
  const [isCustomizerOpen, setCustomizerOpen] = useState(false);
  const [customizerPreset, setCustomizerPreset] = useState<Cake3DConfig | null>(null);
  const [isAccountOpen, setAccountOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyType>(null);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((title: string, detail?: string) => {
    const id = Date.now();
    setToast({ id, title, detail });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3400);
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'cartItemId' | 'quantity'>, quantity = 1) => {
      const cartItemId = `${item.productId}__${item.sizeLabel}__${item.inscription ?? ''}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.cartItemId === cartItemId);
        if (existing) {
          return prev.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { ...item, cartItemId, quantity }];
      });
      showToast('Đã thêm vào giỏ Tiệm Bánh CACAO', `${item.name} · ${item.sizeLabel}`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((i) => i.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const openCakeDetail = useCallback((cake: CakeProduct) => {
    setSelectedCake(cake);
  }, []);

  const closeCakeDetail = useCallback(() => {
    setSelectedCake(null);
  }, []);

  const openCustomizer = useCallback((preset?: Cake3DConfig) => {
    setCustomizerPreset(preset ?? null);
    setCustomizerOpen(true);
  }, []);

  const closeCustomizer = useCallback(() => {
    setCustomizerOpen(false);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo<AtelierContextValue>(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      selectedCake,
      openCakeDetail,
      closeCakeDetail,
      isCustomizerOpen,
      customizerPreset,
      openCustomizer,
      closeCustomizer,
      isAccountOpen,
      setAccountOpen,
      activePolicy,
      setActivePolicy,
      cursorLabel,
      setCursorLabel,
      toast,
      showToast,
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      selectedCake,
      openCakeDetail,
      closeCakeDetail,
      isCustomizerOpen,
      customizerPreset,
      openCustomizer,
      closeCustomizer,
      isAccountOpen,
      activePolicy,
      cursorLabel,
      toast,
      showToast,
    ]
  );

  return <AtelierContext.Provider value={value}>{children}</AtelierContext.Provider>;
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) throw new Error('useAtelier must be used inside AtelierProvider');
  return ctx;
}
