import { useEffect, useState, type RefObject } from 'react';

export function detectIsMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(max-width: 767px)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

/**
 * Reactive mobile/touch device detector for tuning WebGL DPR, geometry budgets,
 * and disabling unnecessary desktop-only GPU passes on phones.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => detectIsMobileDevice());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mqWidth = window.matchMedia('(max-width: 767px)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const update = () => setIsMobile(mqWidth.matches || mqCoarse.matches);
    update();
    mqWidth.addEventListener('change', update);
    mqCoarse.addEventListener('change', update);
    return () => {
      mqWidth.removeEventListener('change', update);
      mqCoarse.removeEventListener('change', update);
    };
  }, []);

  return isMobile;
}

/**
 * Tracks whether a section is near the viewport (for lazy WebGL mounting/unmounting)
 * and actively visible (for pausing R3F frameloops & timers when scrolled away).
 */
export function useViewportActive(
  ref: RefObject<HTMLElement | null>,
  nearMargin = '240px 0px',
  initialActive = false
): { isNear: boolean; isVisible: boolean } {
  const [isNear, setIsNear] = useState(initialActive);
  const [isVisible, setIsVisible] = useState(initialActive);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      setIsVisible(true);
      return;
    }

    const nearObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsNear(entry.isIntersecting);
      },
      { rootMargin: nearMargin, threshold: 0.01 }
    );

    const visObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '40px 0px', threshold: 0.01 }
    );

    nearObs.observe(el);
    visObs.observe(el);

    return () => {
      nearObs.disconnect();
      visObs.disconnect();
    };
  }, [ref, nearMargin]);

  return { isNear, isVisible };
}
