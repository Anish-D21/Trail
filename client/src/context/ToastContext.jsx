import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, Sparkles, X } from 'lucide-react';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    wrap: 'bg-white border-emerald-200 text-slate-800',
    iconColor: 'text-emerald-600',
  },
  error: {
    icon: AlertCircle,
    wrap: 'bg-white border-rose-200 text-slate-800',
    iconColor: 'text-rose-600',
  },
  info: {
    icon: Info,
    wrap: 'bg-white border-indigo-200 text-slate-800',
    iconColor: 'text-indigo-600',
  },
  celebrate: {
    icon: Sparkles,
    wrap: 'bg-emerald-50 border-emerald-300 text-emerald-950',
    iconColor: 'text-emerald-600',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success', duration = 3600) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="fixed top-4 right-4 left-4 sm:left-auto sm:top-5 sm:right-5 z-50 flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            const cfg = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-elevated ${cfg.wrap}`}
              >
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
                <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="text-slate-400 hover:text-slate-600 transition-colors p-0.5"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
