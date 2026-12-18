import { Sparkles } from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';

export function ToastNotification() {
  const { toast } = useAtelier();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-24 left-4 z-[95] flex items-center gap-3.5 border border-[#C8A464]/45 bg-[#0A0C16]/95 px-4 py-3 text-[#F7F3EC] shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:right-6 sm:bottom-6 sm:left-auto sm:px-5 sm:py-3.5"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9E1B32]/25 text-[#E6CFA3]">
        <Sparkles className="h-4 w-4" />
      </div>
      <div>
        <p className="text-xs font-medium tracking-[0.12em] uppercase">{toast.title}</p>
        {toast.detail && (
          <p className="mt-0.5 text-[11px] text-white/60">{toast.detail}</p>
        )}
      </div>
    </div>
  );
}
