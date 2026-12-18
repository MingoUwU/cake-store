import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Attaches Awwwards-grade GSAP ScrollTrigger reveals, clip-path image masks,
 * line-by-line headline reveals, subtle scroll scaling, multi-layer parallax,
 * staggered grids, and continuous section transitions onto an existing DOM tree
 * without altering layouts, colors, typography, or interactive logic.
 */
export function useScrollChoreography(
  containerRef: React.RefObject<HTMLElement | null>,
  deps: React.DependencyList = []
) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = containerRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Line-by-line headline clip-mask reveal
      const headlines = root.querySelectorAll<HTMLElement>('[data-scroll-headline]');
      headlines.forEach((headline) => {
        const lines = headline.querySelectorAll<HTMLElement>('[data-scroll-line]');
        const targets = lines.length > 0 ? lines : [headline];

        gsap.fromTo(
          targets,
          {
            yPercent: 105,
            opacity: 0,
            clipPath: 'inset(0% 0% 100% 0%)',
          },
          {
            yPercent: 0,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.05,
            stagger: 0.12,
            ease: 'power4.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: headline,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // 2. Smooth bottom-to-top editorial text & eyebrow reveals
      const textEls = root.querySelectorAll<HTMLElement>('[data-scroll-text]');
      textEls.forEach((el) => {
        const delay = Number(el.dataset.scrollDelay ?? 0);
        gsap.fromTo(
          el,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.88,
            delay,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // 3. Hairline architectural rule expansion across sections
      const rules = root.querySelectorAll<HTMLElement>('[data-scroll-rule]');
      rules.forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: rule,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // 4. Image clip-path mask reveal + subtle inward settle scale
      const imageWraps = root.querySelectorAll<HTMLElement>('[data-scroll-image]');
      imageWraps.forEach((wrap) => {
        const img = wrap.querySelector<HTMLImageElement>('img');
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: 'top 85%',
            once: true,
          },
        });

        tl.fromTo(
          wrap,
          { clipPath: 'inset(16% 0% 0% 0%)', opacity: 0.2 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 1.15,
            ease: 'power4.out',
            clearProps: 'clipPath',
          }
        );

        if (img && !img.hasAttribute('data-scroll-scale')) {
          tl.fromTo(
            img,
            { scale: 1.14 },
            {
              scale: 1,
              duration: 1.35,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            0
          );
        }
      });

      // 5. Continuous scroll-based image scaling (subtle cinematic breathing)
      const scaleTargets = root.querySelectorAll<HTMLElement>('[data-scroll-scale]');
      scaleTargets.forEach((el) => {
        const fromScale = Number(el.dataset.scrollScaleFrom ?? 1.07);
        const toScale = Number(el.dataset.scrollScaleTo ?? 1.0);
        gsap.fromTo(
          el,
          { scale: fromScale },
          {
            scale: toScale,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.85,
            },
          }
        );
      });

      // 6. Staggered product card / pillar / item reveals
      const groups = root.querySelectorAll<HTMLElement>('[data-scroll-stagger-group]');
      groups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-scroll-stagger-item]');
        if (items.length === 0) return;

        gsap.fromTo(
          items,
          { y: 42, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      // 7. Multi-layer vertical parallax (background, foreground, images, decorative glows)
      const parallaxEls = root.querySelectorAll<HTMLElement>('[data-scroll-parallax]');
      parallaxEls.forEach((el) => {
        const speedAttr = el.dataset.scrollParallax ?? 'slow';
        const speedMap: Record<string, number> = {
          bg: -45,
          decor: 55,
          slow: -28,
          medium: -48,
          fast: -68,
          fg: 34,
        };
        const deltaY = Number.isFinite(Number(speedAttr))
          ? Number(speedAttr)
          : speedMap[speedAttr] ?? -28;

        gsap.fromTo(
          el,
          { y: -deltaY * 0.5 },
          {
            y: deltaY * 0.5,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section') ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      });

      // 8. Horizontal editorial typography drift on scroll
      const driftEls = root.querySelectorAll<HTMLElement>('[data-scroll-drift]');
      driftEls.forEach((el) => {
        const amount = Number(el.dataset.scrollDrift ?? 8);
        gsap.fromTo(
          el,
          { xPercent: -amount },
          {
            xPercent: amount,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section') ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
            },
          }
        );
      });

      // 9. Continuous section fade-in atmosphere
      const sections = root.querySelectorAll<HTMLElement>('[data-scroll-section]');
      sections.forEach((sec) => {
        gsap.fromTo(
          sec,
          { opacity: 0.82 },
          {
            opacity: 1,
            duration: 0.85,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sec,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, containerRef, ...deps]);
}
