import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Server } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ServerWakeBanner() {
  const { isWakingServer } = useAuth();

  return (
    <AnimatePresence>
      {isWakingServer && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md"
        >
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-slate-900/95 backdrop-blur-md text-white shadow-elevated border border-slate-700/80">
            <div className="relative flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 shrink-0">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold tracking-wide text-slate-100 flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Waking up server...
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                Connecting to your workspace, please wait a moment.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
