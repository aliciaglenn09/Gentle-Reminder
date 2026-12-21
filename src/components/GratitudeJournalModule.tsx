import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  SunMedium, 
  Heart, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  ChevronDown, 
  ChevronUp, 
  Info, 
  CheckCircle2, 
  Calendar, 
  Search,
  Sparkles
} from 'lucide-react';

export interface GratitudeEntry {
  id: string;
  content: string;
  createdAt: string; // ISO string
  updatedAt?: string;
}

const LOCAL_STORAGE_ENTRIES_KEY = 'gentle_reminder_gratitude_entries';
const LOCAL_STORAGE_INFO_DISMISSED_KEY = 'gentle_reminder_gratitude_info_dismissed';

interface GratitudeJournalModuleProps {
  isNightActive?: boolean;
  onNavigateToSettingsSubTab?: (
    subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info',
    dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude'
  ) => void;
}

export default function GratitudeJournalModule({
  isNightActive = false,
  onNavigateToSettingsSubTab,
}: GratitudeJournalModuleProps) {
  // Info banner collapse state
  const [isInfoCollapsed, setIsInfoCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_INFO_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Form input state
  const [newEntryText, setNewEntryText] = useState<string>('');

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2800);
  };

  // Toggle / dismiss info banner
  const toggleInfoCollapsed = () => {
    setIsInfoCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LOCAL_STORAGE_INFO_DISMISSED_KEY, String(next));
      } catch {}
      return next;
    });
  };

  // Add a new entry - ONLY triggerable manually via submit button
  const handleAddEntry = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newEntryText.trim();
    if (!trimmed) return;

    const newEntry: GratitudeEntry = {
      id: 'gratitude_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ENTRIES_KEY);
      const existing: GratitudeEntry[] = saved ? JSON.parse(saved) : [];
      localStorage.setItem(LOCAL_STORAGE_ENTRIES_KEY, JSON.stringify([newEntry, ...existing]));
      window.dispatchEvent(new Event('gratitude_entries_updated'));
    } catch (err) {
      console.error('Failed to save gratitude entry:', err);
    }

    setNewEntryText('');
    showToast('Added to your gratitude log.');
  };

  // Handle Cmd+Enter or Ctrl+Enter in textarea
  const handleKeyDownNewEntry = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleAddEntry();
    }
  };

  return (
    <div className="space-y-5" id="gratitude-journal-module">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#2c3e2b] text-[#f4e2c6] shadow-md border border-[#8ba88f]/30 text-xs font-bold"
          >
            <CheckCircle2 size={16} className="text-[#8ba88f]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brief "Why Gratitude" Context Banner */}
      <div className={`rounded-3xl border transition-all ${
        isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
      }`}>
        <div 
          onClick={toggleInfoCollapsed}
          className="p-4 sm:p-4.5 flex items-center justify-between gap-3 cursor-pointer select-none"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-[#d99b26]/15 text-[#d99b26] shrink-0">
              <SunMedium size={18} />
            </div>
            <div>
              <h3 className={`font-extrabold text-sm tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                Why a Gratitude Practice?
              </h3>
              {isInfoCollapsed && (
                <p className={`text-xs mt-0.5 line-clamp-1 ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  A light note on noticing small moments...
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleInfoCollapsed();
            }}
            className={`p-1.5 rounded-xl transition-all cursor-pointer ${
              isNightActive
                ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2d1e1b]'
                : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#f0f7f2]'
            }`}
            title={isInfoCollapsed ? 'Expand explanation' : 'Collapse explanation'}
          >
            {isInfoCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>

        <AnimatePresence>
          {!isInfoCollapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className={`px-4 pb-4 sm:px-4.5 sm:pb-4.5 pt-0 border-t text-xs leading-relaxed space-y-2 ${
                isNightActive ? 'border-[#2d1e1b] text-[#d0c0b4]' : 'border-[#f1ede4] text-[#5c6b5b]'
              }`}>
                <p>
                  Noticing small moments that feel good can gently shift attention and mood over time.
                  It works best as a light, low-pressure habit rather than a daily requirement.
                </p>
                <p>
                  Add a quick note whenever you feel like it — a warm drink, a kind word, or a quiet moment.
                  There are no minimum lengths, streaks, or expectations here.
                </p>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={toggleInfoCollapsed}
                    className={`text-[11px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                      isNightActive ? 'text-[#d99b26] hover:underline' : 'text-[#3b7a9e] hover:underline'
                    }`}
                  >
                    <span>Got it, hide tip</span>
                    <X size={12} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Entry Box */}
      <div className={`p-4 sm:p-5 rounded-3xl border space-y-3.5 ${
        isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
      }`}>
        <div className="flex items-center justify-between gap-2">
          <label 
            htmlFor="gratitude-entry-textarea"
            className={`font-extrabold text-sm tracking-tight flex items-center gap-2 ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}
          >
            <Heart size={16} className="text-[#e6855e]" />
            <span>Today I'm grateful for...</span>
          </label>
          <span className={`text-[11px] font-medium ${
            isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
          }`}>
            Quick Entry
          </span>
        </div>

        <form onSubmit={handleAddEntry} className="space-y-3">
          <div className="relative">
            <textarea
              id="gratitude-entry-textarea"
              value={newEntryText}
              onChange={(e) => setNewEntryText(e.target.value)}
              onKeyDown={handleKeyDownNewEntry}
              placeholder="A quiet morning, a warm cup of coffee, a kind message, a small win..."
              rows={3}
              className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm transition-all focus:outline-none resize-y min-h-[80px] ${
                isNightActive
                  ? 'bg-[#150d0b] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#d99b26]'
                  : 'bg-[#faf8f3] border-[#ede9dc] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#d99b26] focus:bg-white'
              }`}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-0.5">
            <button
              type="submit"
              disabled={!newEntryText.trim()}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                newEntryText.trim()
                  ? 'bg-[#d99b26] hover:bg-[#c48a1f] text-white shadow-xs cursor-pointer scale-100 active:scale-98'
                  : 'bg-[#e2dac8] text-[#8c7e68] dark:bg-[#2e221d] dark:text-[#7d6b60] cursor-not-allowed border border-black/5 dark:border-white/5'
              }`}
              id="btn-save-gratitude-entry"
            >
              <Heart size={14} className={newEntryText.trim() ? 'fill-current' : ''} />
              <span>Add to my gratitude</span>
            </button>
          </div>
        </form>
      </div>

      {/* Link to Saved Gratitude Notes in Data */}
      <div className="pt-1 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigateToSettingsSubTab?.('data', 'gratitude')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer border ${
            isNightActive
              ? 'bg-[#1c1210] border-[#3a2825] text-[#d99b26] hover:bg-[#281a17]'
              : 'bg-[#fffdf9] border-[#edeae1] text-[#b37a19] hover:bg-[#f7f3e9] shadow-3xs'
          }`}
          id="btn-link-view-gratitude-notes"
        >
          <SunMedium size={15} className="text-[#d99b26]" />
          <span>View my gratitude notes in Data &rarr;</span>
        </button>
      </div>
    </div>
  );
}
