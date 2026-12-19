import { useState } from 'react';
import { Sparkles, RefreshCw, X, Wrench } from 'lucide-react';
import { useOperations } from '../../context/OperationsContext';
import { useAtelier } from '../../context/AtelierContext';
import type { MaintenanceModuleKey } from '../../data/operationsSeed';

const MODULE_SHORT_LABELS: Record<MaintenanceModuleKey, string> = {
  bankTransfer: 'Chuyển Khoản Ngân Hàng',
  deliveryShipping: 'Giao Hàng Tận Nơi',
  onlineCheckout: 'Đặt Đơn Online',
  customizer3d: 'Studio Bánh 3D',
  promotions: 'Mã Ưu Đãi',
  memberLogin: 'Đăng Nhập Thành Viên',
};

/**
 * Non-blocking real-time status widget shown on the storefront when:
 * 1. One or more individual modules (e.g. Bank Transfer / Napas, Delivery, 3D Studio) are under maintenance, OR
 * 2. The visitor is grandfathered on an older session version during graceful_drain or soft version rollout.
 */
export function LegacySessionBanner() {
  const { clientSession, maintenance, isOnLegacySession, syncClientVersionOnLogin } =
    useOperations();
  const { showToast } = useAtelier();
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const activeModuleEntries = (
    Object.entries(maintenance.modules) as [
      MaintenanceModuleKey,
      { enabled: boolean; note: string; expectedResume?: string },
    ][]
  ).filter(([, cfg]) => cfg.enabled);

  const showLegacy = isOnLegacySession && maintenance.showLegacyNotice !== false;
  const showModules = activeModuleEntries.length > 0;

  const bannerKey = `${maintenance.releaseVersion}-${maintenance.enabled}-${maintenance.mode}-${activeModuleEntries
    .map(([k]) => k)
    .join(',')}`;

  if ((!showLegacy && !showModules) || dismissedKey === bannerKey) {
    return null;
  }

  const pinnedVersion = clientSession?.pinnedVersion ?? 'v1.0.0';
  const targetVersion = maintenance.releaseVersion || 'v1.0.0';
  const isDraining = maintenance.enabled && maintenance.mode === 'graceful_drain';

  const handleUpdateNow = async () => {
    if (updating) return;
    setUpdating(true);
    try {
      const res = await syncClientVersionOnLogin(clientSession?.memberLabel);
      if (!res.enteredMaintenance) {
        showToast(
          `Đã cập nhật sang phiên bản ${res.version}`,
          'Toàn bộ thực đơn, giá & ưu đãi mới nhất đã được đồng bộ.'
        );
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-3 bottom-[88px] left-3 z-[65] space-y-2 sm:right-auto sm:bottom-5 sm:left-5 sm:max-w-md"
    >
      {/* Active Module Maintenance Notice (e.g. Bank Transfer / Napas / Delivery) */}
      {showModules && (
        <div className="border border-amber-400/45 bg-[#120D08]/95 p-3.5 text-[#F7F3EC] shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-400/45 bg-amber-500/15 text-amber-200">
              <Wrench className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-amber-300 uppercase">
                  Thông Báo Bảo Trì Riêng ({activeModuleEntries.length} hạng mục)
                </p>
                <button
                  type="button"
                  onClick={() => setDismissedKey(bannerKey)}
                  className="text-white/45 transition-colors hover:text-white cursor-pointer"
                  aria-label="Ẩn thông báo bảo trì"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {activeModuleEntries.map(([key]) => (
                  <span
                    key={key}
                    className="border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-100"
                  >
                    {MODULE_SHORT_LABELS[key]}
                  </span>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-white/75">
                {activeModuleEntries[0][1].note}
              </p>
              <p className="mt-1 text-[10px] text-emerald-300/90">
                Các chức năng còn lại của Tiệm Bánh CACAO vẫn hoạt động bình thường.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Legacy Session Pin Notice */}
      {showLegacy && (
        <div className="border border-[#C8A464]/45 bg-[#0A0D18]/94 p-3.5 text-[#F7F3EC] shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C8A464]/45 bg-[#C8A464]/12 text-[#E6CFA3]">
              <Sparkles className="h-4 w-4" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-[#E6CFA3] uppercase">
                  {isDraining
                    ? `Phiên Cũ (${pinnedVersion}) · Vẫn Mua Sắm Bình Thường`
                    : `Đã Có Phiên Bản Mới (${targetVersion})`}
                </p>
                <button
                  type="button"
                  onClick={() => setDismissedKey(bannerKey)}
                  className="text-white/45 transition-colors hover:text-white cursor-pointer"
                  aria-label="Ẩn thông báo phiên bản"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="mt-1 text-[11px] leading-relaxed text-white/70">
                {isDraining
                  ? `Tiệm đang bảo trì cập nhật bản ${targetVersion}. Phiên hiện tại của bạn không bị gián đoạn — lần truy cập hoặc đăng nhập tiếp theo sẽ tự áp dụng bản mới.`
                  : `Bạn đang dùng bản ${pinnedVersion} ổn định. Lần truy cập hoặc đăng nhập tiếp theo sẽ tự cập nhật lên ${targetVersion}.`}
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => void handleUpdateNow()}
                  className="inline-flex items-center gap-1.5 border border-[#C8A464]/50 bg-[#C8A464]/15 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#E6CFA3] uppercase transition-colors hover:bg-[#C8A464] hover:text-[#060811] disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3 w-3 ${updating ? 'animate-spin' : ''}`} />
                  {updating ? 'Đang cập nhật...' : `Áp dụng ${targetVersion} ngay`}
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedKey(bannerKey)}
                  className="text-[10px] text-white/50 hover:text-white cursor-pointer"
                >
                  Để sau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
