import { useState } from 'react';
import {
  ShieldCheck,
  ChefHat,
  ArrowLeft,
  Lock,
  Mail,
  Sparkles,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAppRoute } from '../../context/RouteContext';
import { PORTAL_CREDENTIALS, type PortalRole } from '../../data/operationsSeed';
import { SHOP_INFO } from '../../data/cakes';

interface PortalLoginGateProps {
  requiredRole: PortalRole;
}

export function PortalLoginGate({ requiredRole }: PortalLoginGateProps) {
  const { loginPortal, portalUser, logoutPortal } = useOperations();
  const { navigate } = useAppRoute();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isAdminPortal = requiredRole === 'admin';
  const demo = PORTAL_CREDENTIALS[requiredRole];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = loginPortal(requiredRole, email, password);
    if (!result.ok) {
      setError(result.error ?? 'Đăng nhập không thành công.');
    }
  };

  const handleQuickFill = () => {
    setEmail(demo.email);
    setPassword(demo.password);
    setError('');
  };

  const handleInstantLogin = () => {
    setError('');
    loginPortal(requiredRole, demo.email, demo.password);
  };

  const wrongRoleSignedIn = portalUser && requiredRole === 'admin' && portalUser.role !== 'admin';

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060811] px-4 py-12 text-[#F7F3EC]">
      {/* Luxury ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(200,164,100,0.16)_0%,rgba(158,27,50,0.16)_38%,transparent_72%)]"
      />
      <div className="luxury-mesh-dark pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative z-10 w-full max-w-md border border-[#C8A464]/30 bg-[#0B0E18]/92 p-6 shadow-[0_32px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-9">
        <span className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t border-l border-[#C8A464]" />
        <span className="pointer-events-none absolute right-0 bottom-0 h-4 w-4 border-r border-b border-[#C8A464]" />

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] text-white/60 uppercase transition-colors hover:text-[#E6CFA3] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Trang Khách Hàng
          </button>

          <button
            type="button"
            onClick={() => navigate(isAdminPortal ? '/staff' : '/admin')}
            className="text-[10px] tracking-[0.14em] text-[#C8A464] uppercase hover:underline cursor-pointer"
          >
            {isAdminPortal ? 'Sang Cổng Staff →' : 'Sang Cổng Admin →'}
          </button>
        </div>

        <div className="mt-7 flex items-center gap-3.5">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${
              isAdminPortal
                ? 'border-[#C8A464]/60 bg-[#C8A464]/12 text-[#E6CFA3]'
                : 'border-[#ff6b84]/50 bg-[#9E1B32]/25 text-[#FFD5DC]'
            }`}
          >
            {isAdminPortal ? <ShieldCheck className="h-5 w-5" /> : <ChefHat className="h-5 w-5" />}
          </span>
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#C8A464] uppercase">
              {SHOP_INFO.name} · Khu Vực Nội Bộ
            </p>
            <h1 className="mt-0.5 font-serif text-2xl font-normal sm:text-3xl">
              {isAdminPortal ? 'Cổng Quản Trị Admin' : 'Cổng Vận Hành Staff'}
            </h1>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-white/60">
          {isAdminPortal
            ? 'Không gian riêng cho chủ tiệm theo dõi doanh thu ngày/tháng/năm, nhập nguyên vật liệu, chi phí vận hành, ưu đãi, phí ship và bảo trì hệ thống.'
            : 'Không gian riêng cho nhân viên nhận đơn Online/Zalo, điều phối giao hàng Google Maps, hiệu chỉnh thực đơn Web (đồng bộ tồn kho) và chốt ca sáng/chiều/tối.'}
        </p>

        {wrongRoleSignedIn && (
          <div className="mt-4 flex items-start gap-2.5 border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p>
                Bạn đang đăng nhập bằng tài khoản <strong>{portalUser.name}</strong> (Staff), không
                đủ quyền truy cập Admin.
              </p>
              <button
                type="button"
                onClick={logoutPortal}
                className="mt-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#E6CFA3] uppercase underline cursor-pointer"
              >
                Đăng xuất tài khoản hiện tại
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-[10px] tracking-[0.2em] text-white/55 uppercase">
              Email Nội Bộ
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={demo.email}
                className="w-full border border-white/15 bg-white/[0.04] py-2.5 pr-3.5 pl-10 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.2em] text-white/55 uppercase">
              Mật Khẩu
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-white/15 bg-white/[0.04] py-2.5 pr-3.5 pl-10 text-base text-white placeholder:text-white/30 focus:border-[#C8A464] focus:outline-none md:text-xs"
              />
            </div>
          </div>

          {error && (
            <p className="flex items-center gap-2 border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-sheen flex w-full items-center justify-center gap-2 bg-gradient-to-r from-[#8E152A] via-[#A61C34] to-[#8E152A] py-3.5 text-[11px] font-semibold tracking-[0.2em] text-[#FFF8EE] uppercase shadow-[0_14px_34px_rgba(158,27,50,0.45)] transition-all hover:brightness-110 cursor-pointer"
          >
            <KeyRound className="h-4 w-4" />
            {isAdminPortal ? 'Đăng Nhập Admin' : 'Đăng Nhập Nhân Viên'}
          </button>
        </form>

        {/* Quick Demo Access Box */}
        <div className="mt-6 border border-[#C8A464]/25 bg-white/[0.025] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#E6CFA3] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#C8A464]" />
              Tài Khoản Dùng Thử ({isAdminPortal ? 'Admin' : 'Staff'})
            </span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="text-[10px] tracking-[0.14em] text-[#C8A464] uppercase hover:underline cursor-pointer"
            >
              Điền sẵn
            </button>
          </div>
          <div className="mt-2 space-y-1 font-mono text-[11px] text-white/75">
            <p>
              Email: <span className="text-[#F7F3EC]">{demo.email}</span>
            </p>
            <p>
              Mật khẩu: <span className="text-[#F7F3EC]">{demo.password}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleInstantLogin}
            className="mt-3 w-full border border-[#C8A464]/45 bg-[#C8A464]/10 py-2 text-[10px] font-semibold tracking-[0.18em] text-[#E6CFA3] uppercase transition-colors hover:bg-[#C8A464] hover:text-[#060811] cursor-pointer"
          >
            Vào Nhanh {isAdminPortal ? 'Dashboard Admin' : 'Dashboard Staff'} →
          </button>
        </div>
      </div>
    </div>
  );
}
