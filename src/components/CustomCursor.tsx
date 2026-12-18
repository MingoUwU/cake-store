import { useEffect, useRef, useState } from 'react';
import { useAtelier } from '../context/AtelierContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function CustomCursor() {
  const { cursorLabel } = useAtelier();
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        className="pointer-events-none fixed top-0 left-0 z-[90] -ml-1 -mt-1 hidden h-2 w-2 rounded-full bg-[#C8A464] mix-blend-difference lg:block"
      />
      <div
        ref={ringRef}
        className={`pointer-events-none fixed top-0 left-0 z-[90] hidden items-center justify-center rounded-full border transition-[width,height,margin,background-color,border-color] duration-300 ease-out lg:flex ${
          cursorLabel
            ? '-ml-[44px] -mt-[44px] h-[88px] w-[88px] border-[#C8A464]/80 bg-[#060811]/88 backdrop-blur-md'
            : '-ml-[18px] -mt-[18px] h-9 w-9 border-[#C8A464]/45 bg-transparent'
        }`}
      >
        {cursorLabel && (
          <span className="text-[9px] font-medium tracking-[0.22em] text-[#F7F3EC] uppercase">
            {cursorLabel}
          </span>
        )}
      </div>
    </>
  );
}
