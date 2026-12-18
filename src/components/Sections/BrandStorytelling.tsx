import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CHAPTERS } from '../../data/cakes';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { EditorialBackdrop } from '../Decor/EditorialBackdrop';

gsap.registerPlugin(ScrollTrigger);

const CHAPTER_BG_TONES = ['#E4D7C3', '#E8DBC7', '#DFD1BC', '#D9C9B2'];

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
      className="relative overflow-x-clip bg-[#E4D7C3] py-14 text-[#1A1310] sm:py-24 md:py-32 lg:py-40"
    >
      <EditorialBackdrop
        variant="warm-linen"
        watermark="CRAFT"
        sectionCode="06 · CÂU CHUYỆN"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-14">
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Cột Trái Sticky Kiểu Khung Phim Medium-Format */}
          <div className="min-w-0 lg:sticky lg:top-28 lg:col-span-6">
            <div data-scroll-text className="flex items-center gap-3 sm:gap-4">
              <span data-scroll-rule className="h-[1px] w-7 shrink-0 bg-[#9E1B32] sm:w-10" />
              <span className="text-[9px] font-semibold tracking-[0.2em] text-[#9E1B32] uppercase sm:text-[10px] sm:tracking-[0.26em]">
                Câu Chuyện Gian Bếp Tiệm Bánh CACAO
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-3.5 font-serif text-[clamp(1.8rem,7vw,4.1rem)] leading-[1] font-normal uppercase sm:mt-5 sm:leading-[0.98]"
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

            <div className="relative mt-5 overflow-hidden border border-[#3C2418]/18 bg-[#F9F4EB] p-2 shadow-[0_28px_75px_rgba(36,22,14,0.16)] sm:mt-8 sm:p-2.5">
              <div data-scroll-image className="relative aspect-[16/10] overflow-hidden bg-[#D9CEBE]">
                <img
                  src="/images/story-atelier.jpg"
                  alt="Gian bếp làm bánh thủ công với nguyên liệu tươi, socola đen, quả vani, trái cây và kem tươi"
                  data-scroll-scale
                  data-scroll-scale-from="1.12"
                  data-scroll-scale-to="1.0"
                  className="h-full w-full object-cover will-change-transform"
                  loading="lazy"
                />
                {/* Nhãn chương hiện tại góc ảnh */}
                <span className="absolute top-2.5 left-2.5 bg-[#060811]/78 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-[#E6CFA3] uppercase backdrop-blur-md sm:top-3.5 sm:left-3.5 sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.18em]">
                  CHƯƠNG {STORY_CHAPTERS[activeChapter].number} / 04
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 bg-[#FCF9F3] px-3.5 py-3 sm:gap-4 sm:px-5 sm:py-4">
                <div>
                  <span className="text-[8px] font-semibold tracking-[0.18em] text-[#9E1B32] uppercase sm:text-[9px] sm:tracking-[0.2em]">
                    {STORY_CHAPTERS[activeChapter].label}
                  </span>
                  <p className="mt-0.5 font-serif text-xl font-semibold text-[#141214] sm:text-2xl">
                    {STORY_CHAPTERS[activeChapter].metric}
                  </p>
                </div>
                <p className="max-w-[260px] text-[11px] leading-relaxed text-[#58514D] sm:text-xs">
                  {STORY_CHAPTERS[activeChapter].metricNote}
                </p>
              </div>
            </div>

            {/* 4 nút chỉ số chương dưới ảnh */}
            <div className="mt-3 grid grid-cols-4 gap-1.5 sm:mt-4 sm:gap-2">
              {STORY_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.number}
                  type="button"
                  onClick={() => setActiveChapter(idx)}
                  className={`border py-1.5 text-center transition-all cursor-pointer sm:py-2 ${
                    idx === activeChapter
                      ? 'border-[#9E1B32] bg-[#9E1B32] text-[#F7F3EC]'
                      : 'border-[#141214]/15 bg-white/45 text-[#58514D] hover:border-[#141214]'
                  }`}
                >
                  <span className="block font-mono text-[10px]">{ch.number}</span>
                  <span className="mt-0.5 hidden text-[9px] tracking-[0.1em] uppercase sm:block">
                    {ch.label.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Cột Phải: 4 Chương Thẻ Biên Tập Có Số Khổng Lồ Mờ */}
          <div data-scroll-stagger-group className="relative min-w-0 space-y-3.5 sm:space-y-6 lg:col-span-5 lg:col-start-8 lg:pt-6">
            {/* Thanh timeline dọc */}
            <div className="pointer-events-none absolute top-4 bottom-4 left-0 hidden w-[2px] bg-[#141214]/12 sm:block">
              <div
                className="w-full bg-gradient-to-b from-[#9E1B32] to-[#C8A464] transition-all duration-500"
                style={{ height: `${((activeChapter + 1) / STORY_CHAPTERS.length) * 100}%` }}
              />
            </div>

            {STORY_CHAPTERS.map((chapter, idx) => {
              const active = idx === activeChapter;
              return (
                <article
                  key={chapter.number}
                  data-story-chapter={idx}
                  data-scroll-stagger-item
                  onMouseEnter={() => setActiveChapter(idx)}
                  onClick={() => setActiveChapter(idx)}
                  className={`relative overflow-hidden border p-4 transition-all duration-500 cursor-pointer sm:ml-6 sm:p-7 ${
                    active
                      ? 'border-[#9E1B32]/45 bg-[#FCF9F3] shadow-[0_22px_55px_rgba(20,18,20,0.09)] opacity-100'
                      : 'border-[#141214]/10 bg-[#FCF9F3]/45 opacity-70 hover:opacity-95'
                  }`}
                >
                  {/* Số chương khổng lồ mạ mờ */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 right-3 font-serif text-5xl leading-none font-light text-[#141214]/[0.06] select-none sm:right-4 sm:text-7xl"
                  >
                    {chapter.number}
                  </span>

                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <span className="font-mono text-[11px] font-semibold text-[#9E1B32] sm:text-xs">
                      {chapter.number}
                    </span>
                    <span className="h-[1px] w-5 bg-[#9E1B32]/40 sm:w-6" />
                    <span className="text-[9px] font-semibold tracking-[0.18em] text-[#58514D] uppercase sm:text-[10px] sm:tracking-[0.22em]">
                      {chapter.label}
                    </span>
                  </div>

                  <h3 className="mt-2 font-serif text-xl leading-snug font-semibold text-[#141214] sm:mt-3 sm:text-3xl">
                    {chapter.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-[#58514D] sm:mt-3 sm:text-sm">
                    {chapter.body}
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-baseline gap-2.5 border-t border-[#141214]/12 pt-3 sm:mt-5 sm:gap-3 sm:pt-3.5">
                    <span className="font-serif text-xl font-semibold text-[#8C162A] sm:text-2xl">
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
