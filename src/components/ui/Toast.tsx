import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { Check, AlertCircle, Info } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-surface text-text-main border border-border shadow-modal text-[12.5px] font-medium transition-all"
        >
          {toast.type === 'success' && (
            <Check className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 stroke-[2]" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0 stroke-[1.75]" />
          )}
          {toast.type === 'info' && (
            <Info className="w-4 h-4 text-icon-default shrink-0 stroke-[1.75]" />
          )}
          <span className="flex-1 leading-snug">{toast.message}</span>
        </div>
      ))}
    </div>
  );
};
