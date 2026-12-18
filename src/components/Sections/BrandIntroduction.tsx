import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useScrollChoreography } from '../../hooks/useScrollChoreography';
import { useSmoothScroll } from '../../context/SmoothScrollContext';

const CRAFT_PILLARS = [
  {
    num: '01',
    title: 'Thủ Công Tỉ Mỉ',
    copy: 'Từng lớp cốt bông lan, mứt trái cây và cánh hoa kem đều được làm hoàn toàn bằng tay trong bếp nhỏ của Tiệm Bánh CACAO.',
  },
  {
    num: '02',
    title: 'Nguyên Liệu Tuyển Chọn',
    copy: 'Cacao nguyên chất, kem whipping béo nhẹ, bơ thơm, hạt óc chó, hạnh nhân cùng trái cây tươi tuyển mới mỗi sáng.',
  },
  {
    num: '03',
    title: 'Thiết Kế Riêng Theo Ý',
    copy: 'Từ bánh sinh nhật ruy băng đỏ, hoa hồng pastel đến bánh thôi nôi 2 tầng tạo hình riêng mang tên và tuổi bé yêu.',
  },
  {
    num: '04',
    title: 'Không Chỉ Có Bánh Kem',
    copy: 'Mỗi sáng lò nướng còn đỏ lửa cho bánh mỳ ngũ cốc, dừa lá dứa, hoa cúc, su kem tươi và pizza handmade không chất bảo quản.',
  },
  {
    num: '05',
    title: 'Vị Ngọt Thanh Tinh Tế',
    copy: 'Cân chỉnh độ ngọt dịu nhẹ, thơm bùi tự nhiên để cả gia đình từ em bé đến ông bà đều thưởng thức trọn vẹn không ngấy.',
  },
];

export function BrandIntroduction() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  useScrollChoreography(sectionRef);

  return (
    <section
      ref={sectionRef}
      data-scroll-section
      className="relative overflow-hidden bg-[#F7F3EC] py-24 text-[#141214] md:py-32 lg:py-40"
    >
      <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[1px] bg-[#141214]/[0.06] lg:block" />

      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div data-scroll-text className="flex items-center gap-4">
              <span data-scroll-rule className="h-[1px] w-10 bg-[#9E1B32]" />
              <span className="text-[10px] font-semibold tracking-[0.26em] text-[#9E1B32] uppercase">
                Triết Lý Nhà Tiệm Bánh CACAO
              </span>
            </div>

            <h2
              data-scroll-headline
              className="mt-6 font-serif text-[clamp(2.5rem,5.6vw,5rem)] leading-[0.98] font-normal tracking-[-0.01em] text-[#141214] uppercase"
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

          <div data-scroll-text data-scroll-delay="0.12" className="lg:col-span-4 lg:pb-2">
            <p className="text-sm leading-relaxed text-[#58514D] sm:text-[15px]">
              Tại <strong className="font-semibold text-[#141214]">Tiệm Bánh CACAO</strong>, mỗi chiếc bánh kem sinh nhật, hộp mousse mát lạnh hay ổ bánh mỳ ngũ cốc nóng hổi đều được làm mới bằng cả sự nâng niu — gửi trọn hương vị thủ công chân thật đến bàn tiệc gia đình bạn.
            </p>
            <a
              href="#our-story"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('#our-story', { duration: 1.3 });
              }}
              className="nav-link-line mt-6 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-[#141214] uppercase"
            >
              Khám Phá Quy Trình Làm Bánh
              <ArrowUpRight className="h-3.5 w-3.5 text-[#9E1B32]" />
            </a>
          </div>
        </div>

        <div className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-12 lg:items-start">
          {/* Trái: Ảnh chế tác thủ công */}
          <div className="relative lg:col-span-6">
            <div
              data-scroll-image
              className="relative aspect-[3/4] overflow-hidden bg-[#E5DDD0] shadow-[0_28px_70px_rgba(20,18,20,0.12)]"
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

            <div
              data-scroll-parallax="fg"
              className="relative -mt-12 ml-6 max-w-xs will-change-transform sm:ml-10 md:-mt-16"
            >
              <div
                data-scroll-text
                className="border border-[#141214]/10 bg-[#F7F3EC]/95 p-6 shadow-xl backdrop-blur-md"
              >
                <p className="text-[10px] tracking-[0.22em] text-[#9E1B32] uppercase">
                  Tiệm Bánh CACAO · Hotline 0975 756 413
                </p>
                <p className="mt-2 font-serif text-xl leading-snug text-[#141214]">
                  “Mỗi cánh hoa kem, lát xoài tươi hay mẻ bánh mỳ sáng đều được hoàn thiện bằng tay ngay trước giờ giao.”
                </p>
                <p className="mt-3 text-[11px] tracking-[0.12em] text-[#58514D] uppercase">
                  — Bếp Trưởng Tiệm Bánh CACAO
                </p>
              </div>
            </div>
          </div>

          {/* Phải: Triết lý & ảnh cắt lớp */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-5 lg:col-start-8 lg:pt-16">
            <div data-scroll-text className="space-y-5">
              <span className="font-serif text-5xl font-light text-[#B08943]/45">
                “
              </span>
              <p className="-mt-6 font-serif text-2xl leading-[1.38] font-normal text-[#141214] sm:text-3xl">
                Sự thanh nhẹ là dấu ấn của bánh ngon. Kem tươi ít ngọt hòa cùng cốt bánh mềm ẩm và trái cây tươi mọng — đẹp trên ảnh và thật sự ngon khi cắt miếng đầu tiên.
              </p>
              <p className="text-sm leading-relaxed text-[#58514D]">
                Bên cạnh bánh kem nghệ thuật cho tiệc sinh nhật và thôi nôi, gian bếp CACAO còn thơm lừng mỗi sáng với bánh mỳ ngũ cốc, hoa cúc bơ Pháp, su kem mát lạnh và pizza handmade tươi cho bữa ăn mỗi ngày.
              </p>
            </div>

            <div
              data-scroll-parallax="slow"
              className="relative overflow-hidden bg-[#E5DDD0] shadow-[0_24px_60px_rgba(20,18,20,0.1)] will-change-transform"
            >
              <div data-scroll-image className="aspect-[4/3] overflow-hidden">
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
              <div className="flex items-center justify-between border-t border-[#141214]/10 bg-[#EFE8DD] px-5 py-3.5 text-[10px] tracking-[0.18em] text-[#58514D] uppercase">
                <span>Kết Cấu Cốt Bánh</span>
                <span className="font-medium text-[#141214]">Mềm Ẩm · Kem Tươi Ít Ngọt</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 border-t border-[#141214]/15 pt-12 lg:mt-28">
          <div data-scroll-stagger-group className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {CRAFT_PILLARS.map((pillar) => (
              <div key={pillar.num} data-scroll-stagger-item className="group">
                <span className="font-mono text-[11px] tracking-[0.2em] text-[#9E1B32]">
                  {pillar.num}
                </span>
                <h3 className="mt-2.5 font-serif text-xl font-semibold text-[#141214] transition-colors group-hover:text-[#9E1B32]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#58514D]">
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
