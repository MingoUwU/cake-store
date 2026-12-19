import { useState } from 'react';
import {
  ShieldCheck,
  ChefHat,
  Truck,
  ArrowLeft,
  Lock,
  Mail,
  AlertCircle,
  KeyRound,
  Shield,
  Loader2,
} from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAppRoute } from '../../context/RouteContext';
import type { PortalRole } from '../../data/operationsSeed';
import { SHOP_INFO } from '../../data/cakes';

interface PortalLoginGateProps {
  requiredRole: PortalRole;
}

const PORTAL_META: Record<
  PortalRole,
  {
    title: string;
    desc: string;
    placeholder: string;
    buttonLabel: string;
    iconBg: string;
    Icon: typeof ShieldCheck;
  }
> = {
  admin: {
    title: 'Cổng Quản Trị Admin',
    desc: 'Không gian riêng cho chủ tiệm theo dõi doanh thu ngày/tháng/năm, nhập nguyên vật liệu, chi phí vận hành, ưu đãi, phí ship và bảo trì hệ thống.',
    placeholder: 'admin@cacao.vn',
    buttonLabel: 'Đăng Nhập Admin',
    iconBg: 'border-[#C8A464]/60 bg-[#C8A464]/12 text-[#E6CFA3]',
    Icon: ShieldCheck,
  },
  staff: {
    title: 'Cổng Vận Hành Staff',
    desc: 'Không gian riêng cho nhân viên nhận đơn Online/Zalo, điều phối giao hàng Google Maps, hiệu chỉnh thực đơn Web (đồng bộ tồn kho) và chốt ca sáng/chiều/tối.',
    placeholder: 'staff@cacao.vn',
    buttonLabel: 'Đăng Nhập Nhân Viên',
    iconBg: 'border-[#ff6b84]/50 bg-[#9E1B32]/25 text-[#FFD5DC]',
    Icon: ChefHat,
  },
  shipper: {
    title: 'Cổng Giao Hàng Shipper',
    desc: 'Ứng dụng di động dành cho Shipper nội bộ hoặc nhân viên cửa hàng đi giao bánh: xem đơn Staff điều phối chạy, chỉ đường Google Maps, kiểm tra thu COD và đối soát cuối ngày.',
    placeholder: 'shipper@cacao.vn',
    buttonLabel: 'Đăng Nhập Shipper',
    iconBg: 'border-sky-400/50 bg-sky-500/20 text-sky-200',
    Icon: Truck,
  },
};

export function PortalLoginGate({ requiredRole }: PortalLoginGateProps) {
  const { loginPortal, portalUser, logoutPortal, storageMode } = useOperations();
  const { navigate } = useAppRoute();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const meta = PORTAL_META[requiredRole];
  const RoleIcon = meta.Icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const result = await loginPortal(requiredRole, email, password);
      if (!result.ok) {
        setError(result.error ?? 'Đăng nhập không thành công.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const wrongRoleSignedIn =
    portalUser &&
    ((requiredRole === 'admin' && portalUser.role !== 'admin') ||
      (requiredRole === 'staff' && portalUser.role === 'shipper'));

  const otherPortals = (['admin', 'staff', 'shipper'] as PortalRole[]).filter(
    (r) => r !== requiredRole
  );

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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] text-white/60 uppercase transition-colors hover:text-[#E6CFA3] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Web Khách
          </button>

          <div className="flex items-center gap-2.5 text-[10px] tracking-[0.12em] text-[#C8A464] uppercase">
            {otherPortals.map((role, idx) => (
              <span key={role} className="inline-flex items-center gap-2.5">
                {idx > 0 && <span className="text-white/20">·</span>}
                <button
                  type="button"
                  onClick={() => navigate(`/${role}` as '/admin' | '/staff' | '/shipper')}
                  className="hover:underline cursor-pointer"
                >
                  {role === 'admin' ? 'Admin' : role === 'staff' ? 'Staff' : 'Shipper'} →
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="mt-7 flex items-center gap-3.5">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${meta.iconBg}`}
          >
            <RoleIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#C8A464] uppercase">
              {SHOP_INFO.name} · Khu Vực Nội Bộ
            </p>
            <h1 className="mt-0.5 font-serif text-2xl font-normal sm:text-3xl">{meta.title}</h1>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-white/60">{meta.desc}</p>

        {wrongRoleSignedIn && (
          <div className="mt-4 flex items-start gap-2.5 border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p>
                Bạn đang đăng nhập bằng tài khoản <strong>{portalUser.name}</strong> (
                {portalUser.role.toUpperCase()}), không đủ quyền truy cập cổng này.
              </p>
              <button
                type="button"
                onClick={() => void logoutPortal()}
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
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={meta.placeholder}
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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu nội bộ"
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
            disabled={submitting}
            className="btn-sheen flex w-full items-center justify-center gap-2 bg-gradient-to-r from-[#8E152A] via-[#A61C34] to-[#8E152A] py-3.5 text-[11px] font-semibold tracking-[0.2em] text-[#FFF8EE] uppercase shadow-[0_14px_34px_rgba(158,27,50,0.45)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            {submitting ? 'Đang Xác Thực Máy Chủ...' : meta.buttonLabel}
          </button>
        </form>

        {/* Server-side Security Info */}
        <div className="mt-6 border border-emerald-400/25 bg-emerald-500/[0.05] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-emerald-200 uppercase">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              Bảo Mật Server-Only · Zero F12
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[9px] text-white/75">
              {storageMode === 'supabase' ? 'Supabase LIVE' : 'Chờ Env DB'}
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-white/65">
            {requiredRole === 'shipper'
              ? 'Nhân viên cửa hàng (Staff) hoặc Chủ tiệm (Admin) cũng dùng chung tài khoản để vào cổng Shipper khi đi giao bánh được ngay.'
              : 'Xác thực qua máy chủ Vercel bằng HttpOnly Cookie mã hóa HMAC-SHA256. Mật khẩu và API Key Supabase hoàn toàn không tồn tại trong trình duyệt (F12) hay GitHub.'}
          </p>
        </div>
      </div>
    </div>
  );
}
