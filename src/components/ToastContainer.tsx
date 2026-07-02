import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from './AppContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  const iconMap = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />,
    info: <Info className="w-5 h-5 text-sky-500 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
  };

  const bgMap = {
    success: 'border-emerald-500/30 bg-emerald-50/90 dark:bg-emerald-950/40 backdrop-blur-md',
    error: 'border-rose-500/30 bg-rose-50/90 dark:bg-rose-950/40 backdrop-blur-md',
    info: 'border-sky-500/30 bg-sky-50/90 dark:bg-sky-950/40 backdrop-blur-md',
    warning: 'border-amber-500/30 bg-amber-50/90 dark:bg-amber-950/40 backdrop-blur-md',
  };

  return (
    <div id="toast-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className={`pointer-events-auto flex gap-3 p-4 rounded-2xl border shadow-xl ${bgMap[toast.type]}`}
          >
            {iconMap[toast.type]}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 shrink-0 self-start p-0.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
