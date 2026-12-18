import { useRef } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { useSmoothScroll } from '../../context/SmoothScrollContext';
import { EditorialBackdrop } from '../Decor/EditorialBackdrop';

const CRAFT_PILLARS = [
  {
    num: '01',
    title: 'Thủ Công Tỉ Mỉ',
    copy: 'Từng lớp cốt bông lan, mứt trái cây và cánh hoa kem đều được làm hoàn toàn bằng tay trong bếp nhỏ của Tiệm Bánh CACAO.',
  },
  {
    num: '02',
    title: 'Nguyên Liệu Sạch',
    copy: 'Cacao nguyên chất, kem whipping béo nhẹ, bơ thơm, hạt óc chó, hạnh nhân cùng trái cây tươi tuyển mới mỗi sáng.',
  },
  {
    num: '03',
    title: 'Thiết Kế Riêng',
    copy: 'Từ bánh sinh nhật ruy băng đỏ, hoa hồng pastel đến bánh thôi nôi 2 tầng tạo hình riêng mang tên và tuổi bé yêu.',
  },
  {
    num: '04',
    title: 'Tiệm Nướng Sáng',
    copy: 'Mỗi sáng lò nướng còn đỏ lửa cho bánh mỳ ngũ cốc, dừa lá dứa, hoa cúc, su kem tươi và pizza handmade không phụ gia.',
  },
  {
    num: '05',
    title: 'Ngọt Thanh Nhẹ',
    copy: 'Cân chỉnh độ ngọt dịu nhẹ, thơm bùi tự nhiên để cả gia đình từ em bé đến ông bà đều thưởng thức trọn vẹn không ngấy.',
  },
];

const ATELIER_HIGHLIGHTS = [
  { value: '19+', label: 'Dòng bánh kem & bánh nướng thật' },
  { value: '100%', label: 'Thủ công · Không chất bảo quản' },
  { value: '07:30', label: 'Mẻ bánh nướng nóng đầu tiên mỗi ngày' },
];

export function BrandIntroduction() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  useScrollChoreography(sectionRef);

  return (
    <section
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-gradient-to-b from-[#EDE4D5] via-[#E6DAC6] to-[#DFD0B8] py-14 text-[#1A1310] sm:py-24 md:py-32 lg:py-40"
    >
      <EditorialBackdrop
        variant="warm-champagne"
        watermark="MAISON"
        sectionCode="01 · TRIẾT LÝ"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 lg:px-14">
        <div className="grid gap-6 sm:gap-10 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-8">
            <div data-scroll-text className="flex items-center gap-3 sm:gap-4">
              <span data-scroll-rule className="h-[1px] w-7 shrink-0 bg-[#8C162A] sm:w-10" />
              <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.2em] text-[#8C162A] uppercase sm:text-[10px] sm:tracking-[0.26em]">
                <Sparkles className="h-3 w-3 shrink-0" />
                Triết Lý Nhà Tiệm Bánh CACAO
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-4 font-serif text-[clamp(1.85rem,7.2vw,5.1rem)] leading-[0.98] font-normal tracking-[-0.01em] text-[#1A1310] uppercase sm:mt-6 sm:leading-[0.96]"
            >
              <span className="mask-line">
                <span data-scroll-line className="inline-block">
                  KHÔNG CHỈ LÀ BÁNH.
                </span>
              </span>
              <span className="mask-line">
                <span data-scroll-line className="inline-block font-medium italic text-[#8C162A]">
                  LÀ KHOẢNH KHẮC.
                </span>
              </span>
            </h2>
          </div>

          <div
            data-scroll-text
            data-scroll-delay="0.12"
            className="border-l border-[#3C2418]/20 pl-5 lg:col-span-4 lg:pb-2"
          >
            <p className="text-sm leading-relaxed text-[#4A3C35] sm:text-[15px]">
              Tại <strong className="font-semibold text-[#1A1310]">Tiệm Bánh CACAO</strong>, mỗi chiếc bánh kem sinh nhật, hộp mousse mát lạnh hay ổ bánh mỳ ngũ cốc nóng hổi đều được làm mới bằng cả sự nâng niu — gửi trọn hương vị thủ công chân thật đến bàn tiệc gia đình bạn.
            </p>
            <a
              href="#our-story"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#our-story', { duration: 1.3 });
              }}
              className="nav-link-line mt-5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-[#1A1310] uppercase"
            >
              Khám Phá Quy Trình Làm Bánh
              <ArrowUpRight className="h-3.5 w-3.5 text-[#8C162A]" />
            </a>
          </div>
        </div>

        {/* Bố cục ảnh biên tập bất đối xứng với khung gallery có chiều sâu */}
        <div className="mt-10 grid gap-8 sm:mt-14 sm:gap-10 lg:mt-24 lg:grid-cols-12 lg:items-start">
          {/* Trái: Ảnh chế tác thủ công đóng khung cao cấp */}
          <div className="relative min-w-0 lg:col-span-6">
            <div className="relative border border-[#3C2418]/18 bg-[#F6EFE4]/85 p-2.5 shadow-[0_32px_80px_rgba(36,22,14,0.16)] backdrop-blur-sm sm:p-3.5">
              <span className="pointer-events-none absolute -top-1.5 -left-1.5 h-4 w-4 border-t-2 border-l-2 border-[#8C162A]" />
              <span className="pointer-events-none absolute -right-1.5 -bottom-1.5 h-4 w-4 border-r-2 border-b-2 border-[#8C162A]" />

              <div
                data-scroll-image
                className="relative aspect-[3/4] overflow-hidden bg-[#D9CAB4]"
              >
                <img
                  src="/images/brand-craft.jpg"
                  alt="Thợ làm bánh Tiệm Bánh CACAO tỉ mỉ đặt vàng lá 24K và quả mọng lên bánh kem thủ công"
                  data-scroll-parallax="medium"
                  data-scroll-scale
                  data-scroll-scale-from="1.12"
                  data-scroll-scale-to="1.02"
                  className="h-[112%] w-full object-cover will-change-transform"
                  loading="lazy"
                />
              </div>
            </div>

            <div
              data-scroll-parallax="fg"
              className="relative mx-3 -mt-10 max-w-xs will-change-transform sm:mx-0 sm:-mt-12 sm:ml-10 md:-mt-16"
            >
              <div
                data-scroll-text
                className="border border-[#C8A464]/45 bg-[#150E10]/95 p-5 text-[#F7F3EC] shadow-[0_24px_60px_rgba(14,8,10,0.45)] backdrop-blur-xl sm:p-6"
              >
                <p className="text-[10px] tracking-[0.22em] text-[#E6CFA3] uppercase">
                  Tiệm Bánh CACAO · 0975 756 413
                </p>
                <p className="mt-2 font-serif text-xl leading-snug text-[#F7F3EC]">
                  “Mỗi cánh hoa kem, lát xoài tươi hay mẻ bánh mỳ sáng đều được hoàn thiện bằng tay ngay trước giờ giao.”
                </p>
                <p className="mt-3 text-[10px] tracking-[0.16em] text-[#C8A464]/80 uppercase">
                  — Bếp Trưởng Tiệm Bánh CACAO
                </p>
              </div>
            </div>
          </div>

          {/* Phải: Triết lý, chỉ số & ảnh cắt lớp */}
          <div className="flex min-w-0 flex-col justify-between gap-7 sm:gap-9 lg:col-span-5 lg:col-start-8 lg:pt-12">
            <div data-scroll-text className="space-y-5">
              <span className="font-serif text-6xl leading-none font-light text-[#8C162A]/35">
                “
              </span>
              <p className="-mt-7 font-serif text-2xl leading-[1.36] font-normal text-[#1A1310] sm:text-3xl">
                Sự thanh nhẹ là dấu ấn của bánh ngon. Kem tươi ít ngọt hòa cùng cốt bánh mềm ẩm và trái cây tươi mọng — đẹp trên ảnh và thật sự ngon khi cắt miếng đầu tiên.
              </p>
              <p className="text-sm leading-relaxed text-[#4A3C35]">
                Bên cạnh bánh kem nghệ thuật cho tiệc sinh nhật và thôi nôi, gian bếp CACAO còn thơm lừng mỗi sáng với bánh mỳ ngũ cốc, hoa cúc bơ Pháp, su kem mát lạnh và pizza handmade tươi cho bữa ăn mỗi ngày.
              </p>
            </div>

            {/* 3 Chỉ Số Tiệm Bánh Nổi Bật */}
            <div
              data-scroll-stagger-group
              className="grid grid-cols-3 gap-3 border-y border-[#3C2418]/18 py-5"
            >
              {ATELIER_HIGHLIGHTS.map((stat) => (
                <div key={stat.label} data-scroll-stagger-item>
                  <span className="block font-serif text-2xl font-semibold text-[#8C162A] sm:text-3xl">
                    {stat.value}
                  </span>
                  <span className="mt-1 block text-[10px] leading-snug text-[#4A3C35] sm:text-[11px]">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div
              data-scroll-parallax="slow"
              className="relative border border-[#3C2418]/18 bg-[#F6EFE4]/90 p-2.5 shadow-[0_28px_65px_rgba(36,22,14,0.14)] will-change-transform"
            >
              <div data-scroll-image className="aspect-[4/3] overflow-hidden bg-[#D9CAB4]">
                <img
                  src="/images/brand-texture.jpg"
                  alt="Lát bánh bông lan vani mềm mịn xen kẽ kem tươi Chantilly và mứt dâu rừng"
                  data-scroll-scale
                  data-scroll-scale-from="1.1"
                  data-scroll-scale-to="1.0"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105 will-change-transform"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center justify-between px-3 pt-3 pb-1 text-[10px] tracking-[0.16em] text-[#4A3C35] uppercase">
                <span>Kết Cấu Cốt Bánh</span>
                <span className="font-semibold text-[#8C162A]">Mềm Ẩm · Ít Ngọt</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Thẻ Triết Lý Có Chiều Sâu & Chất Liệu */}
        <div className="mt-16 pt-4 lg:mt-24">
          <div data-scroll-stagger-group className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CRAFT_PILLARS.map((pillar) => (
              <div
                key={pillar.num}
                data-scroll-stagger-item
                className="group relative border border-[#3C2418]/15 bg-[#F8F2E8]/75 p-5 backdrop-blur-sm transition-all duration-400 hover:-translate-y-1 hover:border-[#8C162A]/45 hover:bg-[#FBF7F0] hover:shadow-[0_16px_40px_rgba(36,22,14,0.1)]"
              >
                <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#8C162A]">
                  {pillar.num}
                </span>
                <h3 className="mt-2.5 font-serif text-xl font-semibold text-[#1A1310] transition-colors group-hover:text-[#8C162A]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A3C35]">
                  {pillar.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
