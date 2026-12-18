interface EditorialBackdropProps {
  variant: 'warm-champagne' | 'warm-bakery' | 'warm-linen' | 'dark-cacao' | 'dark-velvet';
  watermark: string;
  sectionCode?: string;
}

/**
 * Multi-layered luxury background system:
 * - Soft directional studio / sunbeam radial lighting (parallaxed)
 * - Fine art-paper grain & architectural grid hairlines
 * - Concentric geometric couture rings & registration crosshairs
 * - Giant serif outline typography drifting softly on scroll
 * Guarantees zero flat/empty backgrounds across every section.
 */
export function EditorialBackdrop({
  variant,
  watermark,
  sectionCode,
}: EditorialBackdropProps) {
  const isDark = variant === 'dark-cacao' || variant === 'dark-velvet';

  const glowPrimary =
    variant === 'warm-champagne'
      ? 'bg-[radial-gradient(circle_at_18%_22%,rgba(200,152,82,0.22)_0%,rgba(158,27,50,0.06)_42%,transparent_70%)]'
      : variant === 'warm-bakery'
      ? 'bg-[radial-gradient(circle_at_82%_18%,rgba(198,128,58,0.24)_0%,rgba(158,27,50,0.07)_42%,transparent_72%)]'
      : variant === 'warm-linen'
      ? 'bg-[radial-gradient(circle_at_24%_70%,rgba(186,138,76,0.22)_0%,rgba(140,22,42,0.06)_44%,transparent_72%)]'
      : variant === 'dark-cacao'
      ? 'bg-[radial-gradient(circle_at_75%_20%,rgba(200,164,100,0.16)_0%,rgba(158,27,50,0.16)_38%,transparent_70%)]'
      : 'bg-[radial-gradient(circle_at_22%_30%,rgba(200,164,100,0.17)_0%,rgba(158,27,50,0.14)_40%,transparent_70%)]';

  const glowSecondary = isDark
    ? 'bg-[radial-gradient(circle_at_20%_82%,rgba(158,27,50,0.16)_0%,rgba(200,164,100,0.08)_38%,transparent_68%)]'
    : 'bg-[radial-gradient(circle_at_84%_84%,rgba(158,27,50,0.09)_0%,rgba(200,164,100,0.16)_40%,transparent_72%)]';

  const lineTone = isDark ? 'bg-[#E6CFA3]/[0.06]' : 'bg-[#3C2418]/[0.065]';
  const ringTone = isDark ? 'border-[#E6CFA3]/[0.09]' : 'border-[#5C3A28]/[0.1]';
  const ringToneSoft = isDark ? 'border-[#E6CFA3]/[0.045]' : 'border-[#5C3A28]/[0.055]';
  const crossTone = isDark ? 'text-[#E6CFA3]/30' : 'text-[#7A4B32]/30';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* 1. Directional ambient light washes */}
      <div
        data-scroll-parallax="bg"
        className={`absolute -inset-12 will-change-transform ${glowPrimary}`}
      />
      <div
        data-scroll-parallax="decor"
        className={`absolute -inset-12 will-change-transform ${glowSecondary}`}
      />

      {/* 2. Architectural micro-grid + tactile paper grain (skip SVG feTurbulence filter on mobile GPUs) */}
      <div
        className={`absolute inset-0 ${
          isDark ? 'luxury-mesh-dark opacity-70' : 'luxury-mesh-warm opacity-75'
        }`}
      />
      <div className="paper-grain absolute inset-0 hidden opacity-90 md:block" />

      {/* 3. Subtle edge vignette so corners feel rich and framed, never flat */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(4,5,10,0.68)_100%)]'
            : 'bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(84,56,36,0.14)_100%)]'
        }`}
      />

      {/* 4. Editorial 4-column architectural hairlines */}
      <div className="mx-auto hidden h-full max-w-[1440px] justify-between px-14 lg:flex">
        <span className={`h-full w-[1px] ${lineTone}`} />
        <span className={`h-full w-[1px] ${lineTone}`} />
        <span className={`h-full w-[1px] ${lineTone}`} />
        <span className={`h-full w-[1px] ${lineTone}`} />
      </div>

      {/* 5. Sculptural concentric geometric rings in upper corner */}
      <div
        data-scroll-parallax="slow"
        className="absolute -top-36 -right-32 h-[540px] w-[540px] will-change-transform sm:h-[680px] sm:w-[680px]"
      >
        <div className={`absolute inset-0 rounded-full border ${ringTone}`} />
        <div className={`absolute inset-12 rounded-full border ${ringToneSoft}`} />
        <div className={`absolute inset-28 rounded-full border border-dashed ${ringToneSoft}`} />
      </div>

      {/* Secondary lower-left delicate arc */}
      <div
        data-scroll-parallax="fg"
        className="absolute -bottom-44 -left-36 h-[460px] w-[460px] will-change-transform sm:h-[580px] sm:w-[580px]"
      >
        <div className={`absolute inset-0 rounded-full border ${ringToneSoft}`} />
        <div className={`absolute inset-16 rounded-full border ${ringTone}`} />
      </div>

      {/* 6. Giant drifting editorial serif outline watermark */}
      <div className="absolute inset-x-0 top-[14%] flex justify-center overflow-hidden">
        <span
          data-scroll-drift="6"
          className={`font-serif text-[clamp(4.5rem,15vw,13.5rem)] leading-none font-light tracking-[0.16em] uppercase whitespace-nowrap will-change-transform ${
            isDark ? 'text-stroke-gold' : 'text-stroke-ink'
          }`}
        >
          {watermark}
        </span>
      </div>

      {/* 7. Fine print registration marks & vertical section index */}
      {sectionCode && (
        <div
          className={`absolute top-10 right-6 hidden items-center gap-3 font-mono text-[10px] tracking-[0.26em] uppercase xl:flex ${crossTone}`}
        >
          <span>+</span>
          <span>{sectionCode}</span>
          <span>+</span>
        </div>
      )}

      {/* Subtle top and bottom champagne dividers */}
      <div
        className={`absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent ${
          isDark ? 'via-[#C8A464]/35' : 'via-[#8C5B3A]/25'
        } to-transparent`}
      />
    </div>
  );
}
