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
      className="relative overflow-x-clip bg-[#E4D7C3] py-20 text-[#1A1310] md:py-32 lg:py-40"
    >
      <EditorialBackdrop
        variant="warm-linen"
        watermark="CRAFT"
        sectionCode="06 · CÂU CHUYỆN"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-6 md:px-10 lg:px-14">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
          {/* Cột Trái Sticky Kiểu Khung Phim Medium-Format */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#9E1B32]" />
              <span className="text-[10px] font-semibold tracking-[0.26em] text-[#9E1B32] uppercase">
                Câu Chuyện Gian Bếp Tiệm Bánh CACAO
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-5 font-serif text-[clamp(2.35rem,4.5vw,4.1rem)] leading-[0.98] font-normal uppercase"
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

            <div className="relative mt-8 overflow-hidden border border-[#3C2418]/18 bg-[#F9F4EB] p-2.5 shadow-[0_28px_75px_rgba(36,22,14,0.16)]">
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
                <span className="absolute top-3.5 left-3.5 bg-[#060811]/78 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#E6CFA3] uppercase backdrop-blur-md">
                  CHƯƠNG {STORY_CHAPTERS[activeChapter].number} / 04
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#FCF9F3] px-4 py-4 sm:px-5">
                <div>
                  <span className="text-[9px] font-semibold tracking-[0.2em] text-[#9E1B32] uppercase">
                    {STORY_CHAPTERS[activeChapter].label}
                  </span>
                  <p className="mt-0.5 font-serif text-2xl font-semibold text-[#141214]">
                    {STORY_CHAPTERS[activeChapter].metric}
                  </p>
                </div>
                <p className="max-w-[260px] text-xs leading-relaxed text-[#58514D]">
                  {STORY_CHAPTERS[activeChapter].metricNote}
                </p>
              </div>
            </div>

            {/* 4 nút chỉ số chương dưới ảnh */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              {STORY_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.number}
                  type="button"
                  onClick={() => setActiveChapter(idx)}
                  className={`border py-2 text-center transition-all cursor-pointer ${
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
          <div data-scroll-stagger-group className="relative space-y-6 lg:col-span-5 lg:col-start-8 lg:pt-6">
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
                  className={`relative overflow-hidden border p-6 transition-all duration-500 cursor-pointer sm:ml-6 sm:p-7 ${
                    active
                      ? 'border-[#9E1B32]/45 bg-[#FCF9F3] shadow-[0_22px_55px_rgba(20,18,20,0.09)] opacity-100'
                      : 'border-[#141214]/10 bg-[#FCF9F3]/45 opacity-60 hover:opacity-95'
                  }`}
                >
                  {/* Số chương khổng lồ mạ mờ */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 right-4 font-serif text-7xl leading-none font-light text-[#141214]/[0.06] select-none"
                  >
                    {chapter.number}
                  </span>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#9E1B32]">
                      {chapter.number}
                    </span>
                    <span className="h-[1px] w-6 bg-[#9E1B32]/40" />
                    <span className="text-[10px] font-semibold tracking-[0.22em] text-[#58514D] uppercase">
                      {chapter.label}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl leading-snug font-semibold text-[#141214] sm:text-3xl">
                    {chapter.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#58514D]">
                    {chapter.body}
                  </p>

                  <div className="mt-5 flex flex-wrap items-baseline gap-3 border-t border-[#141214]/12 pt-3.5">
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
