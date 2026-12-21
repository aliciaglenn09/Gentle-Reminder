import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TabItem } from '../types';
import { playGentleOpenLoopChime } from '../utils/openLoopReminders';
import { Bell, Clock, X, Sparkles, Check, ChevronRight } from 'lucide-react';

interface OpenLoopReminderAlertProps {
  dueTab: TabItem | null;
  onDismiss: (tabId: string) => void;
  onSnooze: (tabId: string, minutes: number) => void;
  onOpenLoop?: (tabId: string) => void;
  isNightActive?: boolean;
}

export default function OpenLoopReminderAlert({
  dueTab,
  onDismiss,
  onSnooze,
  onOpenLoop,
  isNightActive = false,
}: OpenLoopReminderAlertProps) {
  // Play the signature gentle chime when the alert mounts
  useEffect(() => {
    if (dueTab) {
      playGentleOpenLoopChime();
    }
  }, [dueTab?.id]);

  if (!dueTab) return null;

  return (
    <AnimatePresence>
      <div className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-[150] w-[94vw] max-w-md pointer-events-auto">
        <motion.div
          initial={{ opacity: 0, y: -24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className={`rounded-3xl border shadow-2xl p-5 sm:p-6 overflow-hidden relative backdrop-blur-md ${
            isNightActive
              ? 'bg-[#1a110f]/95 border-[#422c27] text-[#f4e2c6]'
              : 'bg-white/95 border-[#e8dfd2] text-[#2c3e2b]'
          }`}
          id="open-loop-reminder-alert-banner"
        >
          {/* Gentle accent bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#c27052] via-[#d98a6c] to-[#8ba88f]" />

          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                  isNightActive
                    ? 'bg-[#2a1d1b] text-[#e78b71]'
                    : 'bg-[#fbf2ed] text-[#c27052]'
                }`}
              >
                <Bell size={18} className="animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#c27052]">
                  Gentle Open Loop Nudge
                </span>
                <h4 className="text-sm sm:text-base font-extrabold leading-snug">
                  Still thinking about: <span className="italic underline decoration-[#c27052]/40">"{dueTab.text}"</span>?
                </h4>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(dueTab.id)}
              className="p-1 rounded-full text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors cursor-pointer"
              title="Dismiss"
              id="btn-alert-close-x"
            >
              <X size={16} />
            </button>
          </div>

          <p
            className={`text-xs leading-relaxed mb-4 ${
              isNightActive ? 'text-[#c2ab9b]' : 'text-[#6a7a69]'
            }`}
          >
            No pressure to act right now — just a quiet check-in as scheduled. You can snooze or dismiss.
          </p>

          {/* Snooze & Dismiss Action Buttons */}
          <div className="space-y-2 pt-1 border-t border-stone-200/40 dark:border-[#2d1e1b]">
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onSnooze(dueTab.id, 15)}
                className={`py-2 px-2 text-[11px] font-bold rounded-xl border text-center transition-all cursor-pointer ${
                  isNightActive
                    ? 'bg-[#221715] hover:bg-[#2d1f1c] border-[#382622] text-[#d4bead]'
                    : 'bg-[#faf8f5] hover:bg-[#f3eee4] border-[#edeae1] text-stone-700'
                }`}
                id="btn-alert-snooze-15"
                title="Remind in 15 minutes"
              >
                +15 min
              </button>

              <button
                type="button"
                onClick={() => onSnooze(dueTab.id, 30)}
                className={`py-2 px-2 text-[11px] font-bold rounded-xl border text-center transition-all cursor-pointer ${
                  isNightActive
                    ? 'bg-[#221715] hover:bg-[#2d1f1c] border-[#382622] text-[#d4bead]'
                    : 'bg-[#faf8f5] hover:bg-[#f3eee4] border-[#edeae1] text-stone-700'
                }`}
                id="btn-alert-snooze-30"
                title="Remind in 30 minutes"
              >
                +30 min
              </button>

              <button
                type="button"
                onClick={() => onSnooze(dueTab.id, 60)}
                className={`py-2 px-2 text-[11px] font-bold rounded-xl border text-center transition-all cursor-pointer ${
                  isNightActive
                    ? 'bg-[#221715] hover:bg-[#2d1f1c] border-[#382622] text-[#d4bead]'
                    : 'bg-[#faf8f5] hover:bg-[#f3eee4] border-[#edeae1] text-stone-700'
                }`}
                id="btn-alert-snooze-60"
                title="Remind in 1 hour"
              >
                +1 hour
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => onDismiss(dueTab.id)}
                className="w-full py-2.5 px-4 rounded-2xl text-xs font-bold bg-[#c27052] hover:bg-[#a85b40] text-white transition-all shadow-sm cursor-pointer active:scale-95 text-center"
                id="btn-alert-dismiss"
              >
                Dismiss
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
