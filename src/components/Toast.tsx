import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'mint' | 'amber';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isAmber = toast.tone === 'amber';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 max-w-sm w-[calc(100%-3rem)] sm:w-auto bg-[#1E1E1E] border border-white/15 rounded-xl px-4 py-3 shadow-2xl flex items-center gap-3 transition-all duration-200"
    >
      {isAmber ? (
        <Info className="w-5 h-5 text-[#F2B441] shrink-0" />
      ) : (
        <CheckCircle2 className="w-5 h-5 text-[#72F2B4] shrink-0" />
      )}
      <p className="text-sm text-neutral-100 leading-snug flex-1">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="알림 닫기"
        className="text-neutral-400 hover:text-white rounded-lg focus-visible:outline-2 focus-visible:outline-[#088F8F] shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
