import React, { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

export const Toast: React.FC = () => {
  const message = useStudioStore((s) => s.toastMessage);
  const toastId = useStudioStore((s) => s.toastId);
  const showToast = useStudioStore((s) => s.showToast);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => showToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [message, toastId, showToast]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-[#12151e]/95 px-4 py-2.5 text-sm font-medium text-zinc-100 shadow-2xl backdrop-blur-md"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
      <span>{message}</span>
      <button
        type="button"
        onClick={() => showToast(null)}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
