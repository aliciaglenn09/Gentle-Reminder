import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TabItem, OpenLoopReminderType, OpenLoopReminderSchedule } from '../types';
import { calculateNextReminderDate } from '../utils/openLoopReminders';
import { Bell, Calendar, Clock, Check, X, Sparkles, Sun, Moon } from 'lucide-react';

interface OpenLoopReminderModalProps {
  isOpen: boolean;
  tab: TabItem | null;
  onClose: () => void;
  onSaveSchedule: (tabId: string, schedule: OpenLoopReminderSchedule) => void;
  isNightActive?: boolean;
}

export default function OpenLoopReminderModal({
  isOpen,
  tab,
  onClose,
  onSaveSchedule,
  isNightActive = false,
}: OpenLoopReminderModalProps) {
  const [selectedType, setSelectedType] = useState<OpenLoopReminderType>('3_days');
  const [dailyTime, setDailyTime] = useState<string>('09:00');
  const [specificDate, setSpecificDate] = useState<string>('');
  const [specificTime, setSpecificTime] = useState<string>('09:00');

  // Initialize or reset state when opening modal with a tab
  useEffect(() => {
    if (tab) {
      if (tab.reminderSchedule) {
        setSelectedType(tab.reminderSchedule.type || '3_days');
        setDailyTime(tab.reminderSchedule.dailyTime || '09:00');
        setSpecificDate(tab.reminderSchedule.specificDate || '');
        setSpecificTime(tab.reminderSchedule.specificTime || '09:00');
      } else {
        setSelectedType('3_days');
        setDailyTime('09:00');
        // Default specific date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const yyyy = tomorrow.getFullYear();
        const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const dd = String(tomorrow.getDate()).padStart(2, '0');
        setSpecificDate(`${yyyy}-${mm}-${dd}`);
        setSpecificTime('09:00');
      }
    }
  }, [tab, isOpen]);

  if (!isOpen || !tab) return null;

  const handleSave = () => {
    const nextReminderAt = calculateNextReminderDate(
      selectedType,
      dailyTime,
      specificDate,
      specificTime
    );

    const schedule: OpenLoopReminderSchedule = {
      type: selectedType,
      dailyTime: selectedType === 'daily_time' ? dailyTime : undefined,
      specificDate: selectedType === 'specific_date' ? specificDate : undefined,
      specificTime: selectedType === 'specific_date' ? specificTime : undefined,
      nextReminderAt,
      snoozeUntil: undefined, // Clear any previous snooze when saving a new schedule
      lastDismissedAt: undefined,
    };

    onSaveSchedule(tab.id, schedule);
    onClose();
  };

  const reminderOptions: { type: OpenLoopReminderType; label: string; desc: string }[] = [
    { type: '3_days', label: 'In 3 days', desc: 'A gentle nudge in three days' },
    { type: 'saturday', label: 'Every Saturday', desc: 'Weekend morning check-in (9:00 AM)' },
    { type: 'sunday', label: 'Every Sunday', desc: 'Sunday morning review (9:00 AM)' },
    { type: 'daily_time', label: 'Specific time each day', desc: 'Repeats daily at your chosen time' },
    { type: 'specific_date', label: 'Specific date', desc: 'One-time reminder on a chosen calendar day' },
    { type: 'skip', label: 'Skip for now', desc: 'No scheduled nudge — stays Worth Doing' },
  ];

  const isSkip = selectedType === 'skip';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-60 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
            isNightActive
              ? 'bg-[#19100e] border-[#382622] text-[#f4e2c6]'
              : 'bg-white border-[#edeae1] text-[#2c3e2b]'
          }`}
          id="modal-open-loop-reminder-schedule"
        >
          {/* Header */}
          <div className="p-6 pb-4 border-b border-stone-200/40 dark:border-[#2d1e1b] flex items-start justify-between gap-3">
            <div className="space-y-1 pr-2">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isNightActive ? 'bg-[#2a1d1b] text-[#e78b71]' : 'bg-[#fbf2ed] text-[#c27052]'
                  }`}
                >
                  <Bell size={16} />
                </div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#c27052]">
                  Open Loop Reminder
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold leading-snug">
                Want a reminder to come back to this?
              </h3>
              <p
                className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}
              >
                Totally optional — pick whatever fits, or skip it.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 transition-colors shrink-0 cursor-pointer"
              title="Close"
              id="btn-close-reminder-modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Item Preview pill */}
          <div className="px-6 py-3 bg-[#fbfaf5] dark:bg-[#140c0a] border-b border-stone-200/30 dark:border-[#2d1e1b] flex items-center gap-2 text-xs">
            <span className="font-bold text-[#8ba88f] shrink-0">Item:</span>
            <span className="truncate font-semibold text-stone-700 dark:text-[#f4e2c6] italic">
              "{tab.text}"
            </span>
          </div>

          {/* Body Options */}
          <div className="p-6 space-y-3 overflow-y-auto flex-1 text-left">
            <div className="space-y-2">
              {reminderOptions.map((opt) => {
                const isSelected = selectedType === opt.type;
                return (
                  <div key={opt.type} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setSelectedType(opt.type)}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        isSelected
                          ? isNightActive
                            ? 'bg-[#2a1d1b] border-[#c27052] text-[#f4e2c6] shadow-sm'
                            : 'bg-[#fcf7f4] border-[#c27052] text-[#2c3e2b] shadow-sm ring-1 ring-[#c27052]/20'
                          : isNightActive
                          ? 'bg-[#140c0a] border-[#2d1e1b] text-[#a89284] hover:border-[#4d322c]'
                          : 'bg-white border-[#edeae1] text-stone-600 hover:border-[#c27052]/50 hover:bg-[#faf8f5]'
                      }`}
                      id={`btn-schedule-opt-${opt.type}`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold text-xs sm:text-sm ${
                              isSelected
                                ? 'text-[#c27052]'
                                : isNightActive
                                ? 'text-[#d4bead]'
                                : 'text-stone-800'
                            }`}
                          >
                            {opt.label}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] ${
                            isSelected
                              ? isNightActive
                                ? 'text-[#e5d4c8]'
                                : 'text-stone-600'
                              : isNightActive
                              ? 'text-[#8c7468]'
                              : 'text-stone-400'
                          }`}
                        >
                          {opt.desc}
                        </p>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                          isSelected
                            ? 'bg-[#c27052] border-[#c27052] text-white'
                            : 'border-stone-300 dark:border-stone-600 bg-transparent'
                        }`}
                      >
                        {isSelected && <Check size={12} className="stroke-[3]" />}
                      </div>
                    </button>

                    {/* Sub-inputs when 'daily_time' is selected */}
                    {opt.type === 'daily_time' && isSelected && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="pl-4 pr-2 pt-1 pb-2"
                      >
                        <div
                          className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isNightActive
                              ? 'bg-[#120908] border-[#382622]'
                              : 'bg-[#faf8f5] border-[#edeae1]'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-stone-600 dark:text-[#d4bead]">
                            <Clock size={14} className="text-[#c27052]" />
                            <span>Remind me each day at:</span>
                          </div>
                          <input
                            type="time"
                            value={dailyTime}
                            onChange={(e) => setDailyTime(e.target.value)}
                            className="p-2 px-3 rounded-xl border border-[#edeae1] dark:border-[#382622] bg-white dark:bg-[#1e1310] text-xs font-bold text-stone-800 dark:text-[#f4e2c6] focus:outline-hidden focus:ring-2 focus:ring-[#c27052]/40"
                            id="input-reminder-daily-time"
                          />
                        </div>
                      </motion.div>
                    )}

                    {/* Sub-inputs when 'specific_date' is selected */}
                    {opt.type === 'specific_date' && isSelected && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="pl-4 pr-2 pt-1 pb-2 space-y-2"
                      >
                        <div
                          className={`p-3.5 rounded-2xl border space-y-2.5 ${
                            isNightActive
                              ? 'bg-[#120908] border-[#382622]'
                              : 'bg-[#faf8f5] border-[#edeae1]'
                          }`}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-stone-500 block flex items-center gap-1">
                                <Calendar size={12} className="text-[#c27052]" />
                                <span>Specific Date (required)</span>
                              </label>
                              <input
                                type="date"
                                value={specificDate}
                                onChange={(e) => setSpecificDate(e.target.value)}
                                className="w-full p-2 px-3 rounded-xl border border-[#edeae1] dark:border-[#382622] bg-white dark:bg-[#1e1310] text-xs font-bold text-stone-800 dark:text-[#f4e2c6] focus:outline-hidden focus:ring-2 focus:ring-[#c27052]/40"
                                id="input-reminder-specific-date"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-stone-500 block flex items-center gap-1">
                                <Clock size={12} className="text-[#c27052]" />
                                <span>Time of Day (optional)</span>
                              </label>
                              <input
                                type="time"
                                value={specificTime}
                                onChange={(e) => setSpecificTime(e.target.value)}
                                className="w-full p-2 px-3 rounded-xl border border-[#edeae1] dark:border-[#382622] bg-white dark:bg-[#1e1310] text-xs font-bold text-stone-800 dark:text-[#f4e2c6] focus:outline-hidden focus:ring-2 focus:ring-[#c27052]/40"
                                id="input-reminder-specific-time"
                              />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-5 border-t border-stone-200/40 dark:border-[#2d1e1b] flex items-center justify-between gap-3 bg-[#faf8f5]/50 dark:bg-[#140c0a]/50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
              id="btn-cancel-reminder-schedule"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              className={`px-6 py-2.5 text-xs font-extrabold rounded-2xl shadow-sm transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 ${
                isSkip
                  ? 'bg-[#8ba88f] hover:bg-[#7a967e] text-white'
                  : 'bg-[#c27052] hover:bg-[#aa5f45] text-white'
              }`}
              id="btn-submit-reminder-schedule"
            >
              <Check size={14} />
              <span>{isSkip ? 'Done' : 'Set Reminder'}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
