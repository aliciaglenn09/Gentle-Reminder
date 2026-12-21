import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  Copy, 
  RotateCcw, 
  Bookmark, 
  Sparkles, 
  Info, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Columns2, 
  LayoutGrid, 
  FileText,
  Clock,
  ArrowRight
} from 'lucide-react';

export type ProsConsMode = 'basic' | 'dbt';

export interface SavedProsConsDecision {
  id: string;
  title: string;
  mode: ProsConsMode;
  createdAt: string; // ISO string
  prosAct: string[];
  consAct: string[];
  prosResist: string[];
  consResist: string[];
}

const LOCAL_STORAGE_MODE_KEY = 'gentle_pros_cons_mode';
const LOCAL_STORAGE_HISTORY_KEY = 'gentle_pros_cons_history';

interface ProsAndConsModuleProps {
  isNightActive?: boolean;
  initialTitle?: string;
}

export default function ProsAndConsModule({ isNightActive = false, initialTitle }: ProsAndConsModuleProps) {
  // Mode state: defaults to saved preference or 'basic'
  const [mode, setMode] = useState<ProsConsMode>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_MODE_KEY);
      if (saved === 'basic' || saved === 'dbt') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'basic';
  });

  // Decision Title / Question
  const [title, setTitle] = useState<string>(initialTitle || '');

  useEffect(() => {
    if (initialTitle && !title) {
      setTitle(initialTitle);
    }
  }, [initialTitle]);

  // Form lists
  // prosAct = Basic Pros OR DBT Pros of Acting / Making the Change
  // consAct = Basic Cons OR DBT Cons of Acting / Making the Change
  // prosResist = DBT Pros of Resisting / NOT Making the Change
  // consResist = DBT Cons of Resisting / NOT Making the Change
  const [prosAct, setProsAct] = useState<string[]>([]);
  const [consAct, setConsAct] = useState<string[]>([]);
  const [prosResist, setProsResist] = useState<string[]>([]);
  const [consResist, setConsResist] = useState<string[]>([]);

  // Toast / notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // History state
  const [history, setHistory] = useState<SavedProsConsDecision[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Expandable saved card state
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  // Persist mode changes
  const handleModeChange = (newMode: ProsConsMode) => {
    setMode(newMode);
    try {
      localStorage.setItem(LOCAL_STORAGE_MODE_KEY, newMode);
    } catch {
      // ignore
    }
  };

  // Toast auto-clear
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Helper to save decision to history
  const handleSaveDecision = () => {
    const totalCount = prosAct.length + consAct.length + (mode === 'dbt' ? prosResist.length + consResist.length : 0);
    if (totalCount === 0 && !title.trim()) {
      showToast('Please add a decision title or at least one pro/con before saving.');
      return;
    }

    const newDecision: SavedProsConsDecision = {
      id: 'pc_' + Date.now(),
      title: title.trim() || 'Untitled Decision',
      mode: mode,
      createdAt: new Date().toISOString(),
      prosAct: [...prosAct],
      consAct: [...consAct],
      prosResist: [...prosResist],
      consResist: [...consResist],
    };

    const updatedHistory = [newDecision, ...history];
    setHistory(updatedHistory);
    try {
      localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(updatedHistory));
      showToast('Decision saved to history!');
    } catch (err) {
      console.error('Failed to save pros/cons history:', err);
    }
  };

  // Clear active form
  const handleClearForm = () => {
    if (
      title.trim() || 
      prosAct.length > 0 || 
      consAct.length > 0 || 
      prosResist.length > 0 || 
      consResist.length > 0
    ) {
      if (!window.confirm('Clear all entries in the current decision form?')) {
        return;
      }
    }
    setTitle('');
    setProsAct([]);
    setConsAct([]);
    setProsResist([]);
    setConsResist([]);
    showToast('Form cleared.');
  };

  // Copy active evaluation as plain text
  const handleCopyFormattedText = () => {
    const lines: string[] = [];
    lines.push(`Decision: ${title.trim() || 'Untitled Decision'}`);
    lines.push(`Mode: ${mode === 'basic' ? 'Basic (Pros & Cons)' : 'DBT Expanded (4 Quadrants)'}`);
    lines.push(`Date: ${new Date().toLocaleDateString()}`);
    lines.push('');

    if (mode === 'basic') {
      lines.push('--- PROS ---');
      if (prosAct.length === 0) lines.push('(None listed)');
      else prosAct.forEach((p, i) => lines.push(`${i + 1}. ${p}`));

      lines.push('');
      lines.push('--- CONS ---');
      if (consAct.length === 0) lines.push('(None listed)');
      else consAct.forEach((c, i) => lines.push(`${i + 1}. ${c}`));
    } else {
      lines.push('--- PROS OF ACTING / MAKING THE CHANGE ---');
      if (prosAct.length === 0) lines.push('(None listed)');
      else prosAct.forEach((p, i) => lines.push(`${i + 1}. ${p}`));

      lines.push('');
      lines.push('--- CONS OF ACTING / MAKING THE CHANGE ---');
      if (consAct.length === 0) lines.push('(None listed)');
      else consAct.forEach((c, i) => lines.push(`${i + 1}. ${c}`));

      lines.push('');
      lines.push('--- PROS OF RESISTING / NOT MAKING THE CHANGE ---');
      if (prosResist.length === 0) lines.push('(None listed)');
      else prosResist.forEach((p, i) => lines.push(`${i + 1}. ${p}`));

      lines.push('');
      lines.push('--- CONS OF RESISTING / NOT MAKING THE CHANGE ---');
      if (consResist.length === 0) lines.push('(None listed)');
      else consResist.forEach((c, i) => lines.push(`${i + 1}. ${c}`));
    }

    const fullText = lines.join('\n');
    navigator.clipboard.writeText(fullText).then(() => {
      showToast('Copied summary to clipboard!');
    }).catch(() => {
      showToast('Failed to copy to clipboard.');
    });
  };

  // Load a saved decision into the editor
  const handleLoadSavedDecision = (decision: SavedProsConsDecision) => {
    setTitle(decision.title);
    setMode(decision.mode);
    setProsAct(decision.prosAct || []);
    setConsAct(decision.consAct || []);
    setProsResist(decision.prosResist || []);
    setConsResist(decision.consResist || []);
    try {
      localStorage.setItem(LOCAL_STORAGE_MODE_KEY, decision.mode);
    } catch {
      // ignore
    }
    showToast(`Loaded "${decision.title}" into editor.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete saved decision
  const handleDeleteSavedDecision = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(updated));
      showToast('Removed from history.');
    } catch {
      // ignore
    }
  };

  // Total count of entries in current active form
  const totalEntriesCount = prosAct.length + consAct.length + prosResist.length + consResist.length;
  const resistingItemsCount = prosResist.length + consResist.length;

  return (
    <div className="space-y-6" id="pros-cons-module">
      {/* Header Banner */}
      <div className={`p-5 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
        isNightActive 
          ? 'bg-[#1e1412] border-[#2d1e1b] text-[#f4e2c6]' 
          : 'bg-[#fffdf8] border-[#edeae1] text-[#2c3e2b] shadow-2xs'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-[#8ba88f]/15 text-[#8ba88f]">
              <Scale size={20} />
            </div>
            <h2 className="font-extrabold text-base sm:text-lg tracking-tight">Pros &amp; Cons Tool</h2>
          </div>
          <p className={`text-xs leading-relaxed max-w-xl ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#7e8c7d]'}`}>
            Evaluate decisions using a simple two-sided list or an expanded 4-quadrant DBT dialectical matrix to balance urges and choices.
          </p>
        </div>

        {/* Mode Toggle Controls */}
        <div className={`p-1 rounded-2xl border flex items-center gap-1 self-stretch sm:self-auto shrink-0 ${
          isNightActive ? 'bg-[#150d0b] border-[#2d1e1b]' : 'bg-[#f5f2e9] border-[#e8e4d8]'
        }`}>
          <button
            type="button"
            onClick={() => handleModeChange('basic')}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'basic'
                ? isNightActive
                  ? 'bg-[#2d1e1b] text-[#f4e2c6] shadow-2xs'
                  : 'bg-white text-[#2c3e2b] shadow-xs'
                : isNightActive
                  ? 'text-[#a89284] hover:text-[#f4e2c6]'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
            id="btn-proscons-mode-basic"
          >
            <Columns2 size={14} className={mode === 'basic' ? 'text-[#8ba88f]' : ''} />
            <span>Basic</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeChange('dbt')}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'dbt'
                ? isNightActive
                  ? 'bg-[#2d1e1b] text-[#f4e2c6] shadow-2xs'
                  : 'bg-white text-[#2c3e2b] shadow-xs'
                : isNightActive
                  ? 'text-[#a89284] hover:text-[#f4e2c6]'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
            id="btn-proscons-mode-dbt"
          >
            <LayoutGrid size={14} className={mode === 'dbt' ? 'text-[#c27052]' : ''} />
            <span>DBT Expanded</span>
          </button>
        </div>
      </div>

      {/* Toast Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-3 px-4 rounded-2xl border flex items-center gap-2 text-xs font-bold ${
              isNightActive 
                ? 'bg-[#281c19] border-[#3e2b27] text-[#f4e2c6]' 
                : 'bg-[#f0f7f2] border-[#cce3d2] text-[#2c3e2b]'
            }`}
          >
            <CheckCircle2 size={15} className="text-[#8ba88f] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Evaluator Container */}
      <div className={`p-5 sm:p-6 rounded-3xl border space-y-6 ${
        isNightActive 
          ? 'bg-[#1c1210] border-[#2d1e1b]' 
          : 'bg-white border-[#edeae1] shadow-3xs'
      }`}>

        {/* Title Input */}
        <div className="space-y-1.5">
          <label 
            htmlFor="input-proscons-title"
            className={`block text-xs font-extrabold tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}
          >
            What am I deciding? <span className="font-normal text-[11px] opacity-70">(Optional)</span>
          </label>
          <div className="relative">
            <input
              id="input-proscons-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Should I change jobs, buy a new laptop, or take a rest day?"
              className={`w-full p-3 px-4 rounded-2xl border text-xs sm:text-sm font-medium transition-colors focus:outline-hidden ${
                isNightActive
                  ? 'bg-[#150d0b] border-[#2d1e1b] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#c27052]'
                  : 'bg-[#faf8f3] border-[#ede9dc] text-[#2c3e2b] placeholder-[#aba595] focus:border-[#8ba88f]'
              }`}
            />
            {title && (
              <button
                type="button"
                onClick={() => setTitle('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#aba595] hover:text-[#2c3e2b] p-1"
                title="Clear title"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Mid-Mode Switching Preservation Notice (When in Basic mode and Resisting items exist) */}
        {mode === 'basic' && resistingItemsCount > 0 && (
          <div className={`p-3 px-4 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
            isNightActive
              ? 'bg-[#251815] border-[#3a2521] text-[#e8d5c4]'
              : 'bg-[#fffaf0] border-[#f5ebd8] text-[#85532b]'
          }`}>
            <div className="flex items-center gap-2 min-w-0">
              <Info size={16} className="text-[#c27052] shrink-0" />
              <span className="truncate">
                <strong>{resistingItemsCount}</strong> item{resistingItemsCount === 1 ? '' : 's'} in Resisting quadrants preserved for DBT mode.
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleModeChange('dbt')}
              className="text-[11px] font-bold text-[#c27052] underline hover:opacity-80 shrink-0 cursor-pointer"
            >
              Switch to DBT
            </button>
          </div>
        )}

        {/* Grid Layouts depending on Mode */}
        {mode === 'basic' ? (
          /* Basic Mode: 2 Columns */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ListQuadrantCard
              title="Pros"
              badge="Positive reasons"
              badgeBg={isNightActive ? 'bg-[#1e2e22] text-[#91c499]' : 'bg-[#eaf3eb] text-[#3e6943]'}
              borderColor={isNightActive ? 'border-[#2d1e1b]' : 'border-[#edeae1]'}
              accentColor="#8ba88f"
              placeholder="Add a pro..."
              items={prosAct}
              onSetItems={setProsAct}
              isNightActive={isNightActive}
            />

            <ListQuadrantCard
              title="Cons"
              badge="Drawbacks & concerns"
              badgeBg={isNightActive ? 'bg-[#331c19] text-[#e09180]' : 'bg-[#fdf0ed] text-[#b34c38]'}
              borderColor={isNightActive ? 'border-[#2d1e1b]' : 'border-[#edeae1]'}
              accentColor="#c27052"
              placeholder="Add a con..."
              items={consAct}
              onSetItems={setConsAct}
              isNightActive={isNightActive}
            />
          </div>
        ) : (
          /* DBT Expanded Mode: 4 Quadrants Matrix */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#f1ede4] dark:border-[#2d1e1b]">
              <span className={`text-xs font-bold ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#7e8c7d]'}`}>
                DBT Dialectical Decision Matrix
              </span>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#c27052]/10 text-[#c27052]">
                4-Quadrant Analysis
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Quadrant 1: Pros of Acting */}
              <ListQuadrantCard
                title="Pros of Acting / Making the Change"
                subtitle="What are the benefits or positive outcomes if I do this?"
                badge="Pros of Acting"
                badgeBg={isNightActive ? 'bg-[#1e2e22] text-[#91c499]' : 'bg-[#eaf3eb] text-[#3e6943]'}
                borderColor={isNightActive ? 'border-[#2d1e1b]' : 'border-[#edeae1]'}
                accentColor="#8ba88f"
                placeholder="Add a pro of acting..."
                items={prosAct}
                onSetItems={setProsAct}
                isNightActive={isNightActive}
              />

              {/* Quadrant 2: Cons of Acting */}
              <ListQuadrantCard
                title="Cons of Acting / Making the Change"
                subtitle="What are the costs, risks, or negative outcomes if I do this?"
                badge="Cons of Acting"
                badgeBg={isNightActive ? 'bg-[#331c19] text-[#e09180]' : 'bg-[#fdf0ed] text-[#b34c38]'}
                borderColor={isNightActive ? 'border-[#2d1e1b]' : 'border-[#edeae1]'}
                accentColor="#c27052"
                placeholder="Add a con of acting..."
                items={consAct}
                onSetItems={setConsAct}
                isNightActive={isNightActive}
              />

              {/* Quadrant 3: Pros of Resisting */}
              <ListQuadrantCard
                title="Pros of Resisting / NOT Making the Change"
                subtitle="What are the benefits or safe outcomes if I wait, refrain, or hold back?"
                badge="Pros of Resisting"
                badgeBg={isNightActive ? 'bg-[#26281e] text-[#d6c77a]' : 'bg-[#fbf7e6] text-[#877226]'}
                borderColor={isNightActive ? 'border-[#2d1e1b]' : 'border-[#edeae1]'}
                accentColor="#b89c52"
                placeholder="Add a pro of resisting..."
                items={prosResist}
                onSetItems={setProsResist}
                isNightActive={isNightActive}
              />

              {/* Quadrant 4: Cons of Resisting */}
              <ListQuadrantCard
                title="Cons of Resisting / NOT Making the Change"
                subtitle="What are the drawbacks or long-term consequences if I do nothing?"
                badge="Cons of Resisting"
                badgeBg={isNightActive ? 'bg-[#291f2c] text-[#c99be8]' : 'bg-[#f6effa] text-[#713f99]'}
                borderColor={isNightActive ? 'border-[#2d1e1b]' : 'border-[#edeae1]'}
                accentColor="#9565b8"
                placeholder="Add a con of resisting..."
                items={consResist}
                onSetItems={setConsResist}
                isNightActive={isNightActive}
              />
            </div>
          </div>
        )}

        {/* Toolbar Controls */}
        <div className="pt-4 border-t border-[#f1ede4] dark:border-[#2d1e1b] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDecision}
              className="px-4 py-2 bg-[#8ba88f] hover:bg-[#729176] text-white text-xs font-bold rounded-2xl transition-all cursor-pointer shadow-3xs active:scale-95 flex items-center gap-1.5"
              id="btn-save-proscons"
            >
              <Bookmark size={14} />
              <span>Save Decision</span>
            </button>

            <button
              type="button"
              onClick={handleCopyFormattedText}
              className={`px-3.5 py-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isNightActive
                  ? 'bg-[#251917] border-[#3a2825] text-[#f4e2c6] hover:bg-[#32221e]'
                  : 'bg-[#faf8f3] border-[#ede9dc] text-[#2c3e2b] hover:bg-[#f0ece1]'
              }`}
              id="btn-copy-proscons"
            >
              <Copy size={14} />
              <span>Copy Text</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleClearForm}
            className={`px-3 py-2 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
              isNightActive
                ? 'text-[#a89284] hover:text-[#e09180]'
                : 'text-[#7e8c7d] hover:text-[#c27052]'
            }`}
            id="btn-clear-proscons"
          >
            <RotateCcw size={13} />
            <span>Clear Form</span>
          </button>
        </div>
      </div>

      {/* Saved History Section */}
      <div className={`p-5 sm:p-6 rounded-3xl border space-y-4 ${
        isNightActive 
          ? 'bg-[#1c1210] border-[#2d1e1b]' 
          : 'bg-[#fbfaf5] border-[#edeae1] shadow-3xs'
      }`}>
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#f1ede4] dark:border-[#2d1e1b]">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-[#8ba88f]" />
            <h3 className={`font-extrabold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
              Saved Decisions History
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8ba88f]/15 text-[#8ba88f]">
              {history.length}
            </span>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear all saved decisions history?')) {
                  setHistory([]);
                  localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY);
                  showToast('History cleared.');
                }
              }}
              className="text-[11px] font-bold text-[#c27052] hover:underline cursor-pointer"
            >
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <FileText size={28} className="mx-auto text-[#aba595] opacity-50" />
            <p className={`text-xs font-bold ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#58735c]'}`}>
              No saved decisions yet.
            </p>
            <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Fill in your pros and cons above and click "Save Decision" to keep a history of your thought process.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item) => {
              const isExpanded = expandedHistoryId === item.id;
              const dateStr = new Date(item.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              const prosCount = (item.prosAct?.length || 0) + (item.mode === 'dbt' ? (item.prosResist?.length || 0) : 0);
              const consCount = (item.consAct?.length || 0) + (item.mode === 'dbt' ? (item.consResist?.length || 0) : 0);

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isNightActive
                      ? 'bg-[#150d0b] border-[#2d1e1b]'
                      : 'bg-white border-[#f1ede4] shadow-2xs'
                  }`}
                >
                  {/* Card Header / Summary bar */}
                  <div
                    onClick={() => setExpandedHistoryId(isExpanded ? null : item.id)}
                    className="p-3.5 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-black truncate ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          {item.title}
                        </span>

                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          item.mode === 'dbt'
                            ? 'bg-[#c27052]/15 text-[#c27052]'
                            : 'bg-[#8ba88f]/15 text-[#8ba88f]'
                        }`}>
                          {item.mode === 'dbt' ? 'DBT Expanded' : 'Basic'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                        <span>{dateStr}</span>
                        <span>•</span>
                        <span className="text-[#8ba88f] font-bold">{prosCount} pros</span>
                        <span>•</span>
                        <span className="text-[#c27052] font-bold">{consCount} cons</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLoadSavedDecision(item);
                        }}
                        className="px-2.5 py-1 bg-[#8ba88f]/15 hover:bg-[#8ba88f]/25 text-[#8ba88f] text-[11px] font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                        title="Load into active editor"
                      >
                        <ArrowRight size={12} />
                        <span>Load</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteSavedDecision(item.id, e)}
                        className="p-1.5 text-[#aba595] hover:text-[#c27052] rounded-lg transition-colors cursor-pointer"
                        title="Delete saved decision"
                      >
                        <Trash2 size={14} />
                      </button>

                      <div className="p-1 text-[#aba595]">
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded View */}
                  {isExpanded && (
                    <div className="p-4 pt-2 border-t border-[#f1ede4] dark:border-[#2d1e1b] bg-[#faf8f3]/50 dark:bg-[#1c1210]/50 space-y-3">
                      {item.mode === 'basic' ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-white dark:bg-[#150d0b] border border-[#edeae1] dark:border-[#2d1e1b] space-y-1.5">
                            <h5 className="font-extrabold text-[#3e6943] dark:text-[#91c499] text-[11px]">PROS</h5>
                            {item.prosAct?.length ? (
                              <ul className="list-disc list-inside space-y-1 text-[#2c3e2b] dark:text-[#f4e2c6]">
                                {item.prosAct.map((p, idx) => (
                                  <li key={idx} className="break-words">{p}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-[11px] text-[#aba595] italic">(None)</p>
                            )}
                          </div>

                          <div className="p-3 rounded-xl bg-white dark:bg-[#150d0b] border border-[#edeae1] dark:border-[#2d1e1b] space-y-1.5">
                            <h5 className="font-extrabold text-[#b34c38] dark:text-[#e09180] text-[11px]">CONS</h5>
                            {item.consAct?.length ? (
                              <ul className="list-disc list-inside space-y-1 text-[#2c3e2b] dark:text-[#f4e2c6]">
                                {item.consAct.map((c, idx) => (
                                  <li key={idx} className="break-words">{c}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-[11px] text-[#aba595] italic">(None)</p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-white dark:bg-[#150d0b] border border-[#edeae1] dark:border-[#2d1e1b] space-y-1">
                            <h5 className="font-extrabold text-[#3e6943] dark:text-[#91c499] text-[11px]">PROS OF ACTING</h5>
                            {item.prosAct?.length ? (
                              <ul className="list-disc list-inside space-y-1 text-[#2c3e2b] dark:text-[#f4e2c6]">
                                {item.prosAct.map((p, idx) => <li key={idx}>{p}</li>)}
                              </ul>
                            ) : <p className="text-[11px] text-[#aba595] italic">(None)</p>}
                          </div>

                          <div className="p-3 rounded-xl bg-white dark:bg-[#150d0b] border border-[#edeae1] dark:border-[#2d1e1b] space-y-1">
                            <h5 className="font-extrabold text-[#b34c38] dark:text-[#e09180] text-[11px]">CONS OF ACTING</h5>
                            {item.consAct?.length ? (
                              <ul className="list-disc list-inside space-y-1 text-[#2c3e2b] dark:text-[#f4e2c6]">
                                {item.consAct.map((c, idx) => <li key={idx}>{c}</li>)}
                              </ul>
                            ) : <p className="text-[11px] text-[#aba595] italic">(None)</p>}
                          </div>

                          <div className="p-3 rounded-xl bg-white dark:bg-[#150d0b] border border-[#edeae1] dark:border-[#2d1e1b] space-y-1">
                            <h5 className="font-extrabold text-[#877226] dark:text-[#d6c77a] text-[11px]">PROS OF RESISTING</h5>
                            {item.prosResist?.length ? (
                              <ul className="list-disc list-inside space-y-1 text-[#2c3e2b] dark:text-[#f4e2c6]">
                                {item.prosResist.map((p, idx) => <li key={idx}>{p}</li>)}
                              </ul>
                            ) : <p className="text-[11px] text-[#aba595] italic">(None)</p>}
                          </div>

                          <div className="p-3 rounded-xl bg-white dark:bg-[#150d0b] border border-[#edeae1] dark:border-[#2d1e1b] space-y-1">
                            <h5 className="font-extrabold text-[#713f99] dark:text-[#c99be8] text-[11px]">CONS OF RESISTING</h5>
                            {item.consResist?.length ? (
                              <ul className="list-disc list-inside space-y-1 text-[#2c3e2b] dark:text-[#f4e2c6]">
                                {item.consResist.map((c, idx) => <li key={idx}>{c}</li>)}
                              </ul>
                            ) : <p className="text-[11px] text-[#aba595] italic">(None)</p>}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Sub-component for individual list quadrant card
interface ListQuadrantCardProps {
  title: string;
  subtitle?: string;
  badge: string;
  badgeBg: string;
  borderColor: string;
  accentColor: string;
  placeholder: string;
  items: string[];
  onSetItems: React.Dispatch<React.SetStateAction<string[]>>;
  isNightActive: boolean;
}

function ListQuadrantCard({
  title,
  subtitle,
  badge,
  badgeBg,
  borderColor,
  accentColor,
  placeholder,
  items,
  onSetItems,
  isNightActive,
}: ListQuadrantCardProps) {
  const [inputText, setInputText] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');

  const handleAddItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSetItems(prev => [...prev, trimmed]);
    setInputText('');
  };

  const handleStartEdit = (index: number) => {
    setEditingIndex(index);
    setEditingText(items[index]);
  };

  const handleSaveEdit = (index: number) => {
    const trimmed = editingText.trim();
    if (trimmed) {
      onSetItems(prev => {
        const next = [...prev];
        next[index] = trimmed;
        return next;
      });
    }
    setEditingIndex(null);
    setEditingText('');
  };

  const handleDeleteItem = (index: number) => {
    onSetItems(prev => prev.filter((_, i) => i !== index));
    if (editingIndex === index) {
      setEditingIndex(null);
    }
  };

  return (
    <div className={`p-4 sm:p-5 rounded-2xl border space-y-3.5 transition-all flex flex-col justify-between ${
      isNightActive 
        ? 'bg-[#150d0b] border-[#2d1e1b]' 
        : 'bg-[#faf8f3] border-[#ede9dc]'
    }`}>
      <div className="space-y-2">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <h4 className={`font-extrabold text-xs sm:text-sm tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              {title}
            </h4>
            {subtitle && (
              <p className={`text-[10.5px] leading-snug ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                {subtitle}
              </p>
            )}
          </div>
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${badgeBg}`}>
            {items.length}
          </span>
        </div>

        {/* Entries List */}
        <div className="space-y-2 min-h-[60px] pt-1">
          {items.length === 0 ? (
            <p className={`text-xs italic py-2 text-center rounded-xl border border-dashed ${
              isNightActive 
                ? 'border-[#2d1e1b] text-[#7d6b60]' 
                : 'border-[#ede9dc] text-[#aba595]'
            }`}>
              No entries added yet
            </p>
          ) : (
            items.map((item, index) => {
              const isEditing = editingIndex === index;

              return (
                <div
                  key={index}
                  className={`p-2.5 px-3 rounded-xl border flex items-center justify-between gap-2 text-xs transition-all ${
                    isNightActive
                      ? 'bg-[#1c1210] border-[#2d1e1b] text-[#f4e2c6]'
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b] shadow-3xs'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(index);
                          if (e.key === 'Escape') setEditingIndex(null);
                        }}
                        autoFocus
                        className={`w-full p-1 px-2 rounded-lg border text-xs font-medium focus:outline-hidden ${
                          isNightActive
                            ? 'bg-[#150d0b] border-[#3a2825] text-[#f4e2c6]'
                            : 'bg-[#faf8f3] border-[#ede9dc] text-[#2c3e2b]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(index)}
                        className="p-1 text-[#8ba88f] hover:bg-black/5 rounded-md"
                        title="Save edit"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingIndex(null)}
                        className="p-1 text-[#aba595] hover:bg-black/5 rounded-md"
                        title="Cancel"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="break-words min-w-0 flex-1 leading-relaxed">
                        {item}
                      </span>
                      <div className="flex items-center gap-1 shrink-0 opacity-80 hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(index)}
                          className="p-1 text-[#aba595] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] rounded-md transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(index)}
                          className="p-1 text-[#aba595] hover:text-[#c27052] rounded-md transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleAddItem} className="pt-2 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={placeholder}
          className={`flex-1 p-2.5 px-3.5 rounded-xl border text-xs font-medium transition-colors focus:outline-hidden ${
            isNightActive
              ? 'bg-[#1c1210] border-[#2d1e1b] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#c27052]'
              : 'bg-white border-[#ede9dc] text-[#2c3e2b] placeholder-[#aba595] focus:border-[#8ba88f]'
          }`}
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className={`p-2.5 px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
            !inputText.trim()
              ? 'opacity-40 cursor-not-allowed bg-stone-300 dark:bg-stone-800 text-stone-500'
              : 'bg-[#8ba88f] hover:bg-[#729176] text-white shadow-3xs active:scale-95'
          }`}
        >
          <Plus size={14} />
          <span>Add</span>
        </button>
      </form>
    </div>
  );
}
