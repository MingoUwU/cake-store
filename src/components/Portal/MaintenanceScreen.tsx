import { useState } from 'react';
import { Wrench, Phone, Clock, ShieldCheck, ChefHat, Truck, Radio, RefreshCw } from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAppRoute } from '../../context/RouteContext';
import { SHOP_INFO } from '../../data/cakes';

export function MaintenanceScreen() {
  const { maintenance, checkLiveStatusNow } = useOperations();
  const { navigate } = useAppRoute();
  const [checking, setChecking] = useState(false);

  const handleManualCheck = async () => {
    setChecking(true);
    try {
      await checkLiveStatusNow();
    } finally {
      window.setTimeout(() => setChecking(false), 450);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#060811] px-5 py-14 text-center text-[#F7F3EC]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(200,164,100,0.2)_0%,rgba(158,27,50,0.16)_42%,transparent_72%)]"
      />
      <div className="luxury-mesh-dark pointer-events-none absolute inset-0 opacity-55" />

      <div className="relative z-10 w-full max-w-xl border border-[#C8A464]/35 bg-[#0B0E18]/90 p-7 shadow-[0_32px_95px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-12">
        <span className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t border-l border-[#C8A464]" />
        <span className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 border-r border-b border-[#C8A464]" />

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C8A464]/50 bg-[#9E1B32]/20 text-[#E6CFA3]">
          <Wrench className="h-7 w-7" strokeWidth={1.5} />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <p className="text-[10px] font-semibold tracking-[0.26em] text-[#C8A464] uppercase">
            {SHOP_INFO.name} · Thông Báo Bảo Trì
          </p>
          {maintenance.releaseVersion && (
            <span className="border border-[#C8A464]/40 bg-[#C8A464]/12 px-2 py-0.5 font-mono text-[10px] text-[#E6CFA3]">
              Bản cập nhật {maintenance.releaseVersion}
            </span>
          )}
        </div>

        <h1 className="mt-3 font-serif text-3xl leading-tight font-normal uppercase sm:text-4xl">
          {maintenance.headline}
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-white/75">{maintenance.message}</p>

        {maintenance.mode === 'graceful_drain' && (
          <p className="mt-3 text-xs leading-relaxed text-[#E6CFA3]/80">
            Hệ thống đang chuyển đổi mượt sang phiên bản{' '}
            <strong className="font-mono">{maintenance.releaseVersion || 'mới nhất'}</strong>. Trang
            sẽ tự động mở lại ngay khi quá trình cập nhật hoàn tất.
          </p>
        )}

        <div className="mt-6 inline-flex items-center gap-2.5 border border-[#C8A464]/35 bg-white/[0.03] px-4 py-2.5 text-xs text-[#E6CFA3]">
          <Clock className="h-4 w-4 text-[#C8A464]" />
          <span>Dự kiến mở lại:</span>
          <strong className="font-semibold text-white">{maintenance.expectedResume}</strong>
        </div>

        {maintenance.showHotline && (
          <div className="mt-7">
            <a
              href={SHOP_INFO.hotlineHref}
              className="btn-sheen inline-flex items-center justify-center gap-2.5 bg-[#9E1B32] px-7 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#FFF8EE] uppercase shadow-[0_14px_34px_rgba(158,27,50,0.45)] transition-colors hover:bg-[#b5223c]"
            >
              <Phone className="h-4 w-4" />
              Đặt Bánh Nhanh Qua Hotline: {SHOP_INFO.hotline}
            </a>
          </div>
        )}

        {/* Real-time Auto-Recovery Indicator */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 border border-emerald-400/20 bg-emerald-500/[0.05] px-4 py-2.5 text-[11px] text-emerald-200/90">
          <span className="inline-flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <Radio className="h-3.5 w-3.5 text-emerald-300" />
            <span>Tự động mở lại Real-Time (không cần F5)</span>
          </span>
          <button
            type="button"
            onClick={() => void handleManualCheck()}
            className="inline-flex items-center gap-1 border border-emerald-400/35 bg-emerald-500/12 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-emerald-100 uppercase transition-colors hover:bg-emerald-500/25 cursor-pointer"
          >
            <RefreshCw className={`h-3 w-3 ${checking ? 'animate-spin' : ''}`} />
            Kiểm tra
          </button>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-5 text-[10px] tracking-[0.16em] text-white/45 uppercase">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E6CFA3] cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Đăng Nhập Admin (Tắt Bảo Trì)
          </button>
          <span className="text-white/20">·</span>
          <button
            type="button"
            onClick={() => navigate('/staff')}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E6CFA3] cursor-pointer"
          >
            <ChefHat className="h-3.5 w-3.5" />
            Cổng Nhân Viên
          </button>
          <span className="text-white/20">·</span>
          <button
            type="button"
            onClick={() => navigate('/shipper')}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-sky-300 cursor-pointer"
          >
            <Truck className="h-3.5 w-3.5" />
            Cổng Shipper
          </button>
        </div>
      </div>
    </div>
  );
}
