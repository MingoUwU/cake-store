import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useAtelier } from './AtelierContext';

gsap.registerPlugin(ScrollTrigger);

type ScrollListener = (scrollY: number) => void;

interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, options?: { offset?: number; duration?: number }) => void;
  setMenuScrollLocked: (locked: boolean) => void;
  subscribeScroll: (listener: ScrollListener) => () => void;
  refreshScrollTriggers: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function SmoothScrollProvider({
  children,
  ready = true,
}: {
  children: React.ReactNode;
  ready?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const {
    isCartOpen,
    selectedCake,
    isCustomizerOpen,
    isAccountOpen,
    activePolicy,
  } = useAtelier();

  const [menuLocked, setMenuLocked] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const listenersRef = useRef<Set<ScrollListener>>(new Set());

  const anyOverlayOpen =
    menuLocked ||
    isCartOpen ||
    Boolean(selectedCake) ||
    isCustomizerOpen ||
    isAccountOpen ||
    Boolean(activePolicy);

  // Initialize single Lenis instance synced 1:1 with GSAP ticker & ScrollTrigger
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const notifyListeners = (y: number) => {
      listenersRef.current.forEach((cb) => cb(y));
    };

    if (reducedMotion) {
      const onNativeScroll = () => notifyListeners(window.scrollY);
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      onNativeScroll();
      return () => {
        window.removeEventListener('scroll', onNativeScroll);
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: false, // Preserve crisp native touch momentum on mobile
      touchMultiplier: 1.0,
      autoRaf: false,
    });

    lenisRef.current = lenis;

    const onLenisScroll = (instance: Lenis) => {
      ScrollTrigger.update();
      notifyListeners(instance.scroll);
    };

    lenis.on('scroll', onLenisScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    notifyListeners(window.scrollY);

    // Recalculate triggers cleanly once web fonts finish settling
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      cancelled = true;
      gsap.ticker.remove(onTick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Pause Lenis during preloader or whenever a drawer/modal/menu is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (!ready || anyOverlayOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [ready, anyOverlayOpen]);

  // Refresh ScrollTrigger once preloader finishes so every offset is razor-accurate
  useEffect(() => {
    if (!ready || reducedMotion) return;
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(id);
  }, [ready, reducedMotion]);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { offset?: number; duration?: number }
    ) => {
      const offset = options?.offset ?? -12;
      const lenis = lenisRef.current;

      if (lenis && !reducedMotion) {
        lenis.start();
        lenis.scrollTo(target, {
          offset,
          duration: options?.duration ?? 1.2,
          easing: (t) => 1 - Math.pow(1 - t, 4),
        });
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target + offset, behavior: reducedMotion ? 'auto' : 'smooth' });
      } else {
        const el =
          typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      }
    },
    [reducedMotion]
  );

  const subscribeScroll = useCallback((listener: ScrollListener) => {
    listenersRef.current.add(listener);
    listener(lenisRef.current ? lenisRef.current.scroll : window.scrollY);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const refreshScrollTriggers = useCallback(() => {
    requestAnimationFrame(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    });
  }, []);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({
      scrollTo,
      setMenuScrollLocked: setMenuLocked,
      subscribeScroll,
      refreshScrollTriggers,
    }),
    [scrollTo, subscribeScroll, refreshScrollTriggers]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) {
    throw new Error('useSmoothScroll must be used inside SmoothScrollProvider');
  }
  return ctx;
}
