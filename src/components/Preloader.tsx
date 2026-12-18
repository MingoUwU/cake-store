import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const curtainRef = useRef<HTMLDivElement>(null);
  const monogramRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      onComplete();
      return;
    }

    let finished = false;
    const finishAll = () => {
      if (finished) return;
      finished = true;
      onComplete();
      setVisible(false);
    };

    const failsafe = window.setTimeout(finishAll, 3200);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          finished = true;
          window.clearTimeout(failsafe);
          setVisible(false);
        },
      });

      tl.fromTo(
        monogramRef.current,
        { opacity: 0, scale: 0.9, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out' }
      )
        .fromTo(
          wordmarkRef.current,
          { opacity: 0, y: 14, letterSpacing: '0.35em' },
          { opacity: 1, y: 0, letterSpacing: '0.24em', duration: 0.55, ease: 'power3.out' },
          '-=0.3'
        )
        .fromTo(
          barRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.65, ease: 'power2.inOut' },
          '-=0.35'
        )
        .to([monogramRef.current, wordmarkRef.current, barRef.current], {
          opacity: 0,
          y: -14,
          duration: 0.35,
          ease: 'power2.in',
        })
        .call(() => {
          onComplete();
        })
        .to(
          curtainRef.current,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            duration: 0.78,
            ease: 'power4.inOut',
          },
          '-=0.1'
        );
    });

    return () => {
      window.clearTimeout(failsafe);
      ctx.revert();
    };
  }, [onComplete, reducedMotion]);

  if (!visible) return null;

  return (
    <div
      ref={curtainRef}
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#04060D] text-[#F7F3EC] select-none"
      aria-label="Đang mở Tiệm Bánh CACAO"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(158,27,50,0.12)_0%,transparent_58%)]" />

      <div ref={monogramRef} className="relative mb-5 flex h-16 w-16 items-center justify-center">
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
          <circle cx="32" cy="32" r="29" stroke="#C8A464" strokeWidth="0.9" strokeOpacity="0.55" />
          <circle cx="32" cy="32" r="23" stroke="#C8A464" strokeWidth="0.5" strokeOpacity="0.28" />
          <text
            x="32"
            y="38"
            textAnchor="middle"
            fill="#F7F3EC"
            fontFamily="Playfair Display, serif"
            fontSize="18"
            letterSpacing="2"
          >
            CC
          </text>
        </svg>
      </div>

      <div
        ref={wordmarkRef}
        className="font-display text-base tracking-[0.24em] text-[#E6CFA3] uppercase"
      >
        TIỆM BÁNH CACAO
      </div>

      <p className="mt-2 text-[10px] tracking-[0.28em] text-[#F7F3EC]/50 uppercase">
        Bánh Kem Nghệ Thuật · Bánh Tươi Thủ Công
      </p>

      <div className="mt-8 h-[1px] w-36 overflow-hidden bg-white/10">
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#9E1B32] via-[#C8A464] to-[#F7F3EC]"
        />
      </div>
    </div>
  );
}
