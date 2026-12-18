import { useState } from 'react';
import { X, Sparkles, Check } from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';

export function AccountModal() {
  const { isAccountOpen, setAccountOpen, showToast } = useAtelier();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [name, setName] = useState('');
  const [signedInUser, setSignedInUser] = useState<string | null>(null);

  if (!isAccountOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const display = name.trim() || phoneOrEmail.split('@')[0] || 'Khách Thân Thiết';
    setSignedInUser(display);
    showToast('Chào mừng đến Tiệm Bánh CACAO', `Xin chào ${display}`);
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tài khoản thành viên Tiệm Bánh CACAO"
    >
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
        onClick={() => setAccountOpen(false)}
      />

      <div className="relative w-full max-w-md border border-white/12 bg-[#090B14] p-7 text-[#F7F3EC] shadow-2xl sm:p-9">
        <button
          type="button"
          onClick={() => setAccountOpen(false)}
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-white/70 hover:border-[#C8A464] hover:text-white cursor-pointer"
          aria-label="Đóng cửa sổ tài khoản"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] text-[#C8A464] uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          Khách Hàng Thân Thiết CACAO
        </div>

        {signedInUser ? (
          <div className="mt-5">
            <h3 className="font-serif text-3xl font-normal">
              Xin chào, {signedInUser}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/65">
              Thành viên Tiệm Bánh CACAO được ưu tiên lịch đặt bánh cuối tuần, tích điểm đổi hộp Su Kem & nhận ưu đãi sinh nhật hàng năm.
            </p>
            <div className="mt-6 space-y-2.5 border-y border-white/10 py-4 text-xs">
              <div className="flex items-center gap-2.5 text-[#E6CFA3]">
                <Check className="h-4 w-4" />
                <span>Miễn phí giao hàng cho đơn từ 500.000đ</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#E6CFA3]">
                <Check className="h-4 w-4" />
                <span>Lưu mẫu thiết kế bánh 3D & lịch sử đặt bánh</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAccountOpen(false)}
              className="mt-6 w-full bg-[#9E1B32] py-3 text-[11px] tracking-[0.18em] text-white uppercase hover:bg-[#b5223c] cursor-pointer"
            >
              Tiếp Tục Khám Phá
            </button>
          </div>
        ) : (
          <>
            <h3 className="mt-2 font-serif text-3xl font-normal">
              {mode === 'signin' ? 'Đăng Nhập Thành Viên' : 'Đăng Ký Thành Viên Mới'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              Lưu lại những mẫu bánh yêu thích, theo dõi lịch giao bánh và nhận thông báo mẻ bánh mới mỗi tuần.
            </p>

            <div className="mt-5 grid grid-cols-2 border border-white/12 p-1 text-[10px] tracking-[0.16em] uppercase">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`py-2 transition-colors cursor-pointer ${
                  mode === 'signin' ? 'bg-white/10 text-[#E6CFA3]' : 'text-white/50'
                }`}
              >
                Đăng Nhập
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`py-2 transition-colors cursor-pointer ${
                  mode === 'register' ? 'bg-white/10 text-[#E6CFA3]' : 'text-white/50'
                }`}
              >
                Đăng Ký
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-[10px] tracking-[0.18em] text-white/55 uppercase">
                    Họ và Tên
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyễn Minh Thư"
                    className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] tracking-[0.18em] text-white/55 uppercase">
                  Số Điện Thoại hoặc Email
                </label>
                <input
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="0975 756 413"
                  className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.18em] text-white/55 uppercase">
                  Mật Khẩu
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="mt-1.5 w-full border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
                />
              </div>

              <button
                type="submit"
                className="btn-sheen mt-2 w-full bg-[#9E1B32] py-3.5 text-[11px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-[#b5223c] cursor-pointer"
              >
                {mode === 'signin' ? 'Đăng Nhập Ngay' : 'Tạo Tài Khoản'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
