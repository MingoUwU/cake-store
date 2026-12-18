import { useEffect, useState } from 'react';
import { X, Star, Sparkles, Check, ShoppingBag } from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import { formatVND } from '../data/cakes';

export function CakeDetailModal() {
  const { selectedCake, closeCakeDetail, addToCart, setCartOpen, openCustomizer } = useAtelier();
  const [sizeIdx, setSizeIdx] = useState(0);
  const [inscription, setInscription] = useState('');

  useEffect(() => {
    setSizeIdx(0);
    setInscription('');
  }, [selectedCake]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCakeDetail();
    };
    if (selectedCake) {
      window.addEventListener('keydown', onKey);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCake, closeCakeDetail]);

  if (!selectedCake) return null;

  const chosenSize = selectedCake.servings[sizeIdx] ?? selectedCake.servings[0];
  const price = selectedCake.startingPrice + chosenSize.priceDelta;

  const handleAdd = () => {
    addToCart({
      productId: selectedCake.id,
      name: selectedCake.name,
      subtitle: selectedCake.subtitle,
      image: selectedCake.image,
      sizeLabel: `${chosenSize.label} · ${chosenSize.guests}`,
      price,
      inscription: inscription.trim() || undefined,
    });
    closeCakeDetail();
    setCartOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={selectedCake.name}
    >
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={closeCakeDetail}
      />

      <div
        data-lenis-prevent
        className="relative grid max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-white/12 bg-[#0B0D16] text-[#F7F3EC] shadow-2xl md:grid-cols-12 md:overflow-hidden"
      >
        <button
          type="button"
          onClick={closeCakeDetail}
          className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#060811]/80 text-white backdrop-blur-md transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
          aria-label="Đóng chi tiết sản phẩm"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative min-h-[320px] bg-[#060811] md:col-span-5">
          <img
            src={selectedCake.image}
            alt={selectedCake.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#060811] via-[#060811]/60 to-transparent p-6">
            <div className="flex items-center gap-2 text-xs text-[#E6CFA3]">
              <Star className="h-3.5 w-3.5 fill-[#C8A464] text-[#C8A464]" />
              <span>{selectedCake.rating.toFixed(1)}</span>
              <span className="text-white/50">({selectedCake.reviewCount} lượt đánh giá)</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between overflow-y-auto p-6 sm:p-8 md:col-span-7 md:max-h-[90vh]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] tracking-[0.22em] text-[#C8A464] uppercase">
                {selectedCake.category}
              </span>
              {selectedCake.badge && (
                <span className="border border-[#C8A464]/40 bg-[#C8A464]/10 px-2.5 py-0.5 text-[9px] tracking-[0.16em] text-[#E6CFA3] uppercase">
                  {selectedCake.badge}
                </span>
              )}
            </div>

            <h3 className="mt-2 font-serif text-3xl font-normal sm:text-4xl">
              {selectedCake.name}
            </h3>
            <p className="mt-1 text-xs tracking-wide text-[#E6CFA3]/85">
              {selectedCake.subtitle}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-white/75">
              {selectedCake.description}
            </p>
            <p className="mt-2 text-xs italic leading-relaxed text-white/55">
              {selectedCake.story}
            </p>

            <div className="mt-5">
              <p className="text-[10px] tracking-[0.2em] text-white/50 uppercase">
                Điểm Nhấn Hương Vị
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedCake.tastingNotes.map((note) => (
                  <span
                    key={note}
                    className="border border-white/12 bg-white/[0.03] px-3 py-1 text-[11px] text-white/85"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 border-y border-white/10 py-4">
              {Object.entries(selectedCake.flavorProfile).map(([key, val]) => (
                <div key={key}>
                  <div className="flex justify-between text-[10px] tracking-[0.12em] text-white/60 uppercase">
                    <span>{key}</span>
                    <span>{val}%</span>
                  </div>
                  <div className="mt-1 h-[2px] w-full bg-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-[#9E1B32] to-[#C8A464]"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <p className="text-[10px] tracking-[0.2em] text-white/50 uppercase">
                Chọn Kích Cỡ / Quy Cách
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {selectedCake.servings.map((serving, i) => {
                  const active = i === sizeIdx;
                  return (
                    <button
                      key={serving.label}
                      type="button"
                      onClick={() => setSizeIdx(i)}
                      className={`border p-3 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#C8A464] bg-[#C8A464]/12'
                          : 'border-white/12 bg-white/[0.02] hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-medium text-white">{serving.label}</span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#E6CFA3]" />}
                      </div>
                      <span className="mt-0.5 block text-[10px] text-white/55">
                        {serving.guests}
                      </span>
                      <span className="mt-1.5 block font-serif text-base text-[#E6CFA3]">
                        {formatVND(selectedCake.startingPrice + serving.priceDelta)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedCake.allowInscription && (
              <div className="mt-4">
                <label className="block text-[10px] tracking-[0.2em] text-white/50 uppercase">
                  Chữ Chúc Viết Lên Bánh (Miễn Phí)
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={inscription}
                  onChange={(e) => setInscription(e.target.value)}
                  placeholder="VD: Chúc Mừng Sinh Nhật Mẹ Yêu"
                  className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none"
                />
              </div>
            )}

            <p className="mt-3 text-[10px] text-white/45">
              Thành phần lưu ý: {selectedCake.allergens.join(', ')} · Làm tươi trong ngày, không chất bảo quản.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div>
              <span className="block text-[10px] tracking-[0.18em] text-white/50 uppercase">
                Giá Tạm Tính
              </span>
              <span className="font-serif text-3xl text-[#E6CFA3]">
                {formatVND(price)}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {selectedCake.line === 'cake' && (
                <button
                  type="button"
                  onClick={() => {
                    closeCakeDetail();
                    openCustomizer();
                  }}
                  className="inline-flex items-center gap-2 border border-white/20 px-4 py-3 text-[10px] tracking-[0.16em] text-white/85 uppercase transition-colors hover:border-[#C8A464] hover:text-[#E6CFA3] cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Tùy Chỉnh 3D
                </button>
              )}
              <button
                type="button"
                onClick={handleAdd}
                className="btn-sheen inline-flex items-center gap-2.5 bg-[#9E1B32] px-6 py-3 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#b5223c] cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Thêm Vào Giỏ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
