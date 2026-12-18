import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CHAPTERS } from '../../data/cakes';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';

gsap.registerPlugin(ScrollTrigger);

const CHAPTER_BG_TONES = ['#EAE2D5', '#EDE4D7', '#E6DDD0', '#E1D5C4'];

export function BrandStorytelling() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const reducedMotion = useReducedMotion();

  useScrollChoreography(sectionRef);

  useEffect(() => {
    if (!sectionRef.current || reducedMotion) return;
    gsap.to(sectionRef.current, {
      backgroundColor: CHAPTER_BG_TONES[activeChapter] ?? '#EAE2D5',
      duration: 0.9,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }, [activeChapter, reducedMotion]);

  useEffect(() => {
    if (!sectionRef.current) return;
    const chapterEls = sectionRef.current.querySelectorAll<HTMLElement>('[data-story-chapter]');
    const triggers: ScrollTrigger[] = [];

    chapterEls.forEach((el, idx) => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 58%',
        end: 'bottom 42%',
        onEnter: () => setActiveChapter(idx),
        onEnterBack: () => setActiveChapter(idx),
      });
      triggers.push(st);
    });

    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <section
      id="our-story"
      ref={sectionRef}
      data-scroll-section
      className="relative bg-[#EAE2D5] py-24 text-[#141214] md:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#9E1B32]" />
              <span className="text-[10px] font-semibold tracking-[0.26em] text-[#9E1B32] uppercase">
                Câu Chuyện Gian Bếp Tiệm Bánh CACAO
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.3rem,4.4vw,3.9rem)] leading-[1] font-normal uppercase"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  LÀM CHẬM ĐỂ NGON,
                </span>
              </span>
              <span className="mask-line">
                <span data-scroll-line className="inline-block italic text-[#8C162A]">
                  NHỚ MÃI HƯƠNG VỊ.
                </span>
              </span>
            </h2>

            <div className="relative mt-8 overflow-hidden bg-[#D9CEBE] shadow-[0_28px_70px_rgba(20,18,20,0.14)]">
              <div data-scroll-image className="aspect-[16/10] overflow-hidden">
                <img
                  src="/images/story-atelier.jpg"
                  alt="Gian bếp làm bánh thủ công với nguyên liệu tươi, socola đen, quả vani, trái cây và kem tươi"
                  data-scroll-scale
                  data-scroll-scale-from="1.12"
                  data-scroll-scale-to="1.0"
                  className="h-full w-full object-cover will-change-transform"
                  loading="lazy"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#141214]/12 bg-[#F7F3EC] px-6 py-4">
                <div>
                  <span className="text-[9px] tracking-[0.2em] text-[#9E1B32] uppercase">
                    Chương {STORY_CHAPTERS[activeChapter].number} ·{' '}
                    {STORY_CHAPTERS[activeChapter].label}
                  </span>
                  <p className="mt-0.5 font-serif text-xl font-semibold text-[#141214]">
                    {STORY_CHAPTERS[activeChapter].metric}
                  </p>
                </div>
                <p className="max-w-[250px] text-xs text-[#58514D]">
                  {STORY_CHAPTERS[activeChapter].metricNote}
                </p>
              </div>
            </div>
          </div>

          <div data-scroll-stagger-group className="space-y-8 lg:col-span-5 lg:col-start-8 lg:pt-8">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const active = idx === activeChapter;
              return (
                <article
                  key={chapter.number}
                  data-story-chapter={idx}
                  data-scroll-stagger-item
                  onMouseEnter={() => setActiveChapter(idx)}
                  className={`border-l-2 py-6 pl-7 transition-all duration-500 ${
                    active
                      ? 'border-[#9E1B32] opacity-100'
                      : 'border-[#141214]/15 opacity-55 hover:opacity-90'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[#9E1B32]">
                      {chapter.number}
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.22em] text-[#58514D] uppercase">
                      {chapter.label}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-3xl leading-snug font-medium text-[#141214]">
                    {chapter.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#58514D]">
                    {chapter.body}
                  </p>

                  <div className="mt-5 inline-flex items-baseline gap-3 border-t border-[#141214]/12 pt-3">
                    <span className="font-serif text-2xl font-semibold text-[#8C162A]">
                      {chapter.metric}
                    </span>
                    <span className="text-[11px] text-[#58514D]">{chapter.metricNote}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
