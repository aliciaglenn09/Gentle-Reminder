import React, { useState, useEffect } from 'react';
import { Compass, Trash2, Search, X, Clock, ArrowLeft, Check, HelpCircle, Bookmark, Copy } from 'lucide-react';
import {
  BoundariesSortEntry,
  BoundaryReflectionEntry,
  BoundaryNoticeEntry,
  LOCAL_STORAGE_BOUNDARIES_KEY,
  LOCAL_STORAGE_REFLECTIONS_KEY,
  LOCAL_STORAGE_NOTICE_KEY,
  DECISION_QUESTIONS,
} from './BoundariesModule';
import {
  CustomBoundaryEntry,
  LOCAL_STORAGE_MY_BOUNDARIES_KEY,
} from './BoundaryGeneratorModule';

interface BoundaryHistoryDataViewProps {
  isNightActive?: boolean;
}

type CombinedHistoryItem =
  | { type: 'sort'; data: BoundariesSortEntry; createdAt: string }
  | { type: 'reflection'; data: BoundaryReflectionEntry; createdAt: string }
  | { type: 'notice'; data: BoundaryNoticeEntry; createdAt: string }
  | { type: 'custom_boundary'; data: CustomBoundaryEntry; createdAt: string };

export default function BoundaryHistoryDataView({ isNightActive }: BoundaryHistoryDataViewProps) {
  const [items, setItems] = useState<CombinedHistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<CombinedHistoryItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadHistory = () => {
    try {
      const rawSorts = localStorage.getItem(LOCAL_STORAGE_BOUNDARIES_KEY);
      const sorts: BoundariesSortEntry[] = rawSorts ? JSON.parse(rawSorts) : [];

      const rawReflections = localStorage.getItem(LOCAL_STORAGE_REFLECTIONS_KEY);
      const reflections: BoundaryReflectionEntry[] = rawReflections ? JSON.parse(rawReflections) : [];

      const rawNotices = localStorage.getItem(LOCAL_STORAGE_NOTICE_KEY);
      const notices: BoundaryNoticeEntry[] = rawNotices ? JSON.parse(rawNotices) : [];

      const rawCustom = localStorage.getItem(LOCAL_STORAGE_MY_BOUNDARIES_KEY);
      const custom: CustomBoundaryEntry[] = rawCustom ? JSON.parse(rawCustom) : [];

      const combined: CombinedHistoryItem[] = [
        ...sorts.map((s) => ({ type: 'sort' as const, data: s, createdAt: s.createdAt })),
        ...reflections.map((r) => ({ type: 'reflection' as const, data: r, createdAt: r.createdAt })),
        ...notices.map((n) => ({ type: 'notice' as const, data: n, createdAt: n.createdAt })),
        ...custom.map((c) => ({ type: 'custom_boundary' as const, data: c, createdAt: c.createdAt })),
      ];

      combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setItems(combined);
    } catch (e) {
      console.error('Failed to parse boundary history from localStorage', e);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDeleteSort = (id: string) => {
    try {
      const rawSorts = localStorage.getItem(LOCAL_STORAGE_BOUNDARIES_KEY);
      const sorts: BoundariesSortEntry[] = rawSorts ? JSON.parse(rawSorts) : [];
      const updated = sorts.filter((s) => s.id !== id);
      localStorage.setItem(LOCAL_STORAGE_BOUNDARIES_KEY, JSON.stringify(updated));
      if (selectedItem?.type === 'sort' && selectedItem.data.id === id) {
        setSelectedItem(null);
      }
      setConfirmDeleteId(null);
      loadHistory();
    } catch (e) {
      console.error('Failed to delete sort item', e);
    }
  };

  const handleDeleteReflection = (id: string) => {
    try {
      const rawReflections = localStorage.getItem(LOCAL_STORAGE_REFLECTIONS_KEY);
      const reflections: BoundaryReflectionEntry[] = rawReflections ? JSON.parse(rawReflections) : [];
      const updated = reflections.filter((r) => r.id !== id);
      localStorage.setItem(LOCAL_STORAGE_REFLECTIONS_KEY, JSON.stringify(updated));
      if (selectedItem?.type === 'reflection' && selectedItem.data.id === id) {
        setSelectedItem(null);
      }
      setConfirmDeleteId(null);
      loadHistory();
    } catch (e) {
      console.error('Failed to delete reflection item', e);
    }
  };

  const handleDeleteNotice = (id: string) => {
    try {
      const rawNotices = localStorage.getItem(LOCAL_STORAGE_NOTICE_KEY);
      const notices: BoundaryNoticeEntry[] = rawNotices ? JSON.parse(rawNotices) : [];
      const updated = notices.filter((n) => n.id !== id);
      localStorage.setItem(LOCAL_STORAGE_NOTICE_KEY, JSON.stringify(updated));
      if (selectedItem?.type === 'notice' && selectedItem.data.id === id) {
        setSelectedItem(null);
      }
      setConfirmDeleteId(null);
      loadHistory();
    } catch (e) {
      console.error('Failed to delete notice item', e);
    }
  };

  const handleDeleteCustomBoundary = (id: string) => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_MY_BOUNDARIES_KEY);
      const custom: CustomBoundaryEntry[] = raw ? JSON.parse(raw) : [];
      const updated = custom.filter((c) => c.id !== id);
      localStorage.setItem(LOCAL_STORAGE_MY_BOUNDARIES_KEY, JSON.stringify(updated));
      if (selectedItem?.type === 'custom_boundary' && selectedItem.data.id === id) {
        setSelectedItem(null);
      }
      setConfirmDeleteId(null);
      loadHistory();
    } catch (e) {
      console.error('Failed to delete custom boundary item', e);
    }
  };

  const handleCopyText = (key: string, text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {}
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return 'Recently';
    }
  };

  const filteredItems = items.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    if (item.type === 'sort') {
      return item.data.situationText.toLowerCase().includes(q);
    } else if (item.type === 'reflection') {
      return item.data.boundaryText.toLowerCase().includes(q);
    } else if (item.type === 'custom_boundary') {
      return (
        item.data.trigger.toLowerCase().includes(q) ||
        item.data.feeling.toLowerCase().includes(q) ||
        item.data.statedBoundary.toLowerCase().includes(q)
      );
    } else {
      return (
        item.data.selectedSignals.some((s) => s.toLowerCase().includes(q)) ||
        (item.data.violationFeelings && item.data.violationFeelings.some((f) => f.toLowerCase().includes(q))) ||
        (item.data.violationNotes && item.data.violationNotes.toLowerCase().includes(q))
      );
    }
  });

  // DETAIL VIEW FOR SORT
  if (selectedItem && selectedItem.type === 'sort') {
    const sort = selectedItem.data;
    const choiceLabels: Record<string, { label: string; bg: string; text: string }> = {
      mine: { label: 'Mine to hold', bg: 'bg-[#8ba88f]/15', text: 'text-[#8ba88f]' },
      not_mine: { label: 'Not mine', bg: 'bg-[#d98a6c]/15', text: 'text-[#d98a6c]' },
      unsure: { label: 'Unsure', bg: 'bg-[#e29e4b]/15', text: 'text-[#e29e4b]' },
    };

    const hasUnsure = Object.values(sort.choices).some((v) => v === 'unsure');

    return (
      <div className="space-y-5 pt-2 text-left">
        <button
          type="button"
          onClick={() => setSelectedItem(null)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            isNightActive
              ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] hover:bg-[#2a1d1b]'
              : 'bg-white border-[#edeae1] text-[#2c3e2b] hover:bg-[#f5f2eb]'
          }`}
        >
          <ArrowLeft size={14} />
          <span>Back to Boundary History</span>
        </button>

        <div
          className={`p-6 rounded-3xl border space-y-5 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#edeae1] shadow-3xs'
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b pb-4 border-black/5 dark:border-white/5">
            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#8ba88f]/15 text-[#8ba88f]">
                Situation Sort
              </span>
              <h3 className={`text-lg font-extrabold tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                {sort.situationText.trim() || 'Untitled Situation'}
              </h3>
              <div className={`flex items-center gap-1 text-xs font-semibold ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                <Clock size={13} className="opacity-70" />
                <span>{formatDate(sort.createdAt)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDeleteSort(sort.id)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isNightActive
                  ? 'border-red-900/40 text-red-400 hover:bg-red-950/40'
                  : 'border-red-100 text-red-600 hover:bg-red-50'
              }`}
              title="Delete sort"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {/* 4 Lanes Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: 'feelings', label: 'Feelings', desc: "Whose feeling is this?" },
              { id: 'responsibility', label: 'Responsibility', desc: "Whose choice/responsibility is this?" },
              { id: 'relationship', label: 'Relationship', desc: "Whose relationship dynamic is this?" },
              { id: 'reaction', label: 'Reaction', desc: "Can you change this, or only your response?" },
            ].map((lane) => {
              const val = sort.choices[lane.id as keyof typeof sort.choices] || 'unsure';
              const badge = choiceLabels[val];
              return (
                <div
                  key={lane.id}
                  className={`p-4 rounded-2xl border space-y-2 ${
                    isNightActive ? 'bg-[#150d0b] border-[#2e201d]' : 'bg-[#fcfaf5] border-[#eee9dc]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-bold text-xs ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                      {lane.label}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${badge.bg} ${badge.text}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className={`text-[11px] leading-snug ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    {lane.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {hasUnsure && (
            <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed flex items-start gap-2 ${
              isNightActive ? 'bg-[#1e1713] border-[#3d2e24] text-[#d4c5b3]' : 'bg-[#fffcf5] border-[#f2e6cf] text-[#6e604f]'
            }`}>
              <HelpCircle size={15} className="text-[#e29e4b] shrink-0 mt-0.5" />
              <span>
                One or more lanes were marked as unsure. It's completely normal for these areas to feel tangled when emotions run high.
              </span>
            </div>
          )}

          {sort.signature && (
            <div className="pt-3 border-t border-[#edeae1] dark:border-[#2d1e1b] flex items-center justify-between text-xs">
              <span className={`font-extrabold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>Signed by:</span>
              {sort.signatureType === 'drawn' ? (
                <img src={sort.signature} alt="Signature" className="max-h-8 border-b border-[#8ba88f]" />
              ) : (
                <span className={`font-serif italic font-extrabold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  {sort.signature}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // DETAIL VIEW FOR REFLECTION
  if (selectedItem && selectedItem.type === 'reflection') {
    const refl = selectedItem.data;

    return (
      <div className="space-y-5 pt-2 text-left">
        <button
          type="button"
          onClick={() => setSelectedItem(null)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            isNightActive
              ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] hover:bg-[#2a1d1b]'
              : 'bg-white border-[#edeae1] text-[#2c3e2b] hover:bg-[#f5f2eb]'
          }`}
        >
          <ArrowLeft size={14} />
          <span>Back to Boundary History</span>
        </button>

        <div
          className={`p-6 rounded-3xl border space-y-5 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#edeae1] shadow-3xs'
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b pb-4 border-black/5 dark:border-white/5">
            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#d98a6c]/15 text-[#d98a6c]">
                Boundary Reflection (Should I Say It?)
              </span>
              <h3 className={`text-lg font-extrabold tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                {refl.boundaryText.trim() || 'Untitled Boundary'}
              </h3>
              <div className={`flex items-center gap-1 text-xs font-semibold ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                <Clock size={13} className="opacity-70" />
                <span>{formatDate(refl.createdAt)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDeleteReflection(refl.id)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isNightActive
                  ? 'border-red-900/40 text-red-400 hover:bg-red-950/40'
                  : 'border-red-100 text-red-600 hover:bg-red-50'
              }`}
              title="Delete reflection"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {/* Reflection Insight */}
          {refl.reflectionNoticeText && (
            <div className={`p-4 rounded-2xl border space-y-1.5 ${
              isNightActive ? 'bg-[#1c221e] border-[#2d3a31] text-[#92c596]' : 'bg-[#edf5ee] border-[#cce3d0] text-[#2e5934]'
            }`}>
              <span className="text-[10px] font-extrabold uppercase tracking-wider block opacity-80">
                Reflection Summary
              </span>
              <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                "{refl.reflectionNoticeText}"
              </p>
            </div>
          )}

          {/* Answered Questions */}
          <div className="space-y-3">
            <span className={`text-[10.5px] font-bold uppercase tracking-wider block ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}>
              Question Responses
            </span>
            <div className="space-y-2">
              {DECISION_QUESTIONS.map((q) => {
                const answer = refl.answers[q.id];
                return (
                  <div
                    key={q.id}
                    className={`p-3.5 rounded-2xl border space-y-1.5 ${
                      isNightActive ? 'bg-[#150d0b] border-[#2e201d]' : 'bg-[#fcfaf5] border-[#eee9dc]'
                    }`}
                  >
                    <p className={`text-xs font-bold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                      {q.question}
                    </p>
                    <div className="text-xs">
                      {answer === 'a' && (
                        <span className="text-[#8ba88f] font-semibold flex items-center gap-1.5">
                          <Check size={13} /> {q.choiceA}
                        </span>
                      )}
                      {answer === 'b' && (
                        <span className="text-[#d98a6c] font-semibold flex items-center gap-1.5">
                          <Check size={13} /> {q.choiceB}
                        </span>
                      )}
                      {(!answer || answer === 'skip') && (
                        <span className={`italic opacity-70 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Skipped / Unsure
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // DETAIL VIEW FOR NOTICE CHECK-IN
  if (selectedItem && selectedItem.type === 'notice') {
    const notice = selectedItem.data;

    return (
      <div className="space-y-5 pt-2 text-left">
        <button
          type="button"
          onClick={() => setSelectedItem(null)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            isNightActive
              ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] hover:bg-[#2a1d1b]'
              : 'bg-white border-[#edeae1] text-[#2c3e2b] hover:bg-[#f5f2eb]'
          }`}
        >
          <ArrowLeft size={14} />
          <span>Back to Boundary History</span>
        </button>

        <div
          className={`p-6 rounded-3xl border space-y-5 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#edeae1] shadow-3xs'
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b pb-4 border-black/5 dark:border-white/5">
            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#5a7b9c]/15 text-[#7a9bbd]">
                Notice a Boundary (Signal Check-In)
              </span>
              <h3 className={`text-lg font-extrabold tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                Boundary Signals Check-In
              </h3>
              <div className={`flex items-center gap-1 text-xs font-semibold ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                <Clock size={13} className="opacity-70" />
                <span>{formatDate(notice.createdAt)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDeleteNotice(notice.id)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isNightActive
                  ? 'border-red-900/40 text-red-400 hover:bg-red-950/40'
                  : 'border-red-100 text-red-600 hover:bg-red-50'
              }`}
              title="Delete check-in"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {/* Noticed Signals */}
          <div className="space-y-2">
            <span className={`text-[10.5px] font-bold uppercase tracking-wider block ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}>
              Noticed Signals ({notice.selectedSignals.length})
            </span>
            {notice.selectedSignals.length === 0 ? (
              <p className={`text-xs italic ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                No specific signals selected during this check-in.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2 pt-1">
                {notice.selectedSignals.map((signal) => (
                  <span
                    key={signal}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      isNightActive
                        ? 'bg-[#2b251e] border-[#3a2825] text-[#f4e2c6]'
                        : 'bg-[#f4efe4] border-[#edeae1] text-[#2c3e2b]'
                    }`}
                  >
                    {signal}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Violation Feelings if any */}
          {notice.violationFeelings && notice.violationFeelings.length > 0 && (
            <div className="space-y-2 border-t pt-3 border-black/5 dark:border-white/5">
              <span className={`text-[10.5px] font-bold uppercase tracking-wider block ${
                isNightActive ? 'text-[#d98a6c]' : 'text-[#c27052]'
              }`}>
                Feelings When Boundary Was Crossed ({notice.violationFeelings.length})
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {notice.violationFeelings.map((feel) => (
                  <span
                    key={feel}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                      isNightActive
                        ? 'bg-[#3d261e] border-[#d98a6c] text-[#f4e2c6]'
                        : 'bg-[#faf0eb] border-[#f0ded5] text-[#b85a3c]'
                    }`}
                  >
                    {feel}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Freeform Notes if any */}
          {notice.violationNotes && (
            <div className="space-y-1.5 border-t pt-3 border-black/5 dark:border-white/5">
              <span className={`text-[10.5px] font-bold uppercase tracking-wider block ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                Notes on what happened
              </span>
              <p className={`text-xs sm:text-sm leading-relaxed p-3 rounded-xl border ${
                isNightActive ? 'bg-[#150d0b] border-[#2e201d] text-[#f4e2c6]' : 'bg-[#fcfaf5] border-[#eee9dc] text-[#2c3e2b]'
              }`}>
                {notice.violationNotes}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // DETAIL VIEW FOR CUSTOM BOUNDARY
  if (selectedItem && selectedItem.type === 'custom_boundary') {
    const custom = selectedItem.data;

    return (
      <div className="space-y-5 pt-2 text-left">
        <button
          type="button"
          onClick={() => setSelectedItem(null)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            isNightActive
              ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] hover:bg-[#2a1d1b]'
              : 'bg-white border-[#edeae1] text-[#2c3e2b] hover:bg-[#f5f2eb]'
          }`}
        >
          <ArrowLeft size={14} />
          <span>Back to Boundary History</span>
        </button>

        <div
          className={`p-6 rounded-3xl border space-y-5 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#edeae1] shadow-3xs'
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b pb-4 border-black/5 dark:border-white/5">
            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#253229] text-[#8ba88f] dark:bg-[#8ba88f]/20">
                Custom Boundary
              </span>
              <h3 className={`text-lg font-extrabold tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                {custom.trigger}
              </h3>
              <div className={`flex items-center gap-1 text-xs font-semibold ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                <Clock size={13} className="opacity-70" />
                <span>{formatDate(custom.createdAt)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDeleteCustomBoundary(custom.id)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isNightActive
                  ? 'border-red-900/40 text-red-400 hover:bg-red-950/40'
                  : 'border-red-100 text-red-600 hover:bg-red-50'
              }`}
              title="Delete custom boundary"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {/* Feelings & Internal */}
          {(custom.feeling || custom.internalBoundary) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {custom.feeling && (
                <div className={`p-3 rounded-xl border ${
                  isNightActive ? 'bg-[#150d0b] border-[#2e201d]' : 'bg-[#fcfaf5] border-[#eee9dc]'
                }`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider block mb-0.5 ${
                    isNightActive ? 'text-[#d98a6c]' : 'text-[#c27052]'
                  }`}>
                    How I feel
                  </span>
                  <p className={isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}>
                    I feel {custom.feeling}
                  </p>
                </div>
              )}

              {custom.internalBoundary && (
                <div className={`p-3 rounded-xl border ${
                  isNightActive ? 'bg-[#150d0b] border-[#2e201d]' : 'bg-[#fcfaf5] border-[#eee9dc]'
                }`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider block mb-0.5 ${
                    isNightActive ? 'text-[#92b5d8]' : 'text-[#3d658c]'
                  }`}>
                    Internal Boundary
                  </span>
                  <p className={isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}>
                    {custom.internalBoundary}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Stated Boundary */}
          {custom.statedBoundary && (
            <div className={`p-4 rounded-xl border space-y-2 ${
              isNightActive ? 'bg-[#1a251e] border-[#2b3a2f]' : 'bg-[#f4f8f5] border-[#d8e6dc]'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  isNightActive ? 'text-[#8ba88f]' : 'text-[#4c6e5d]'
                }`}>
                  What to say out loud
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyText(`stated_${custom.id}`, custom.statedBoundary)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    copiedKey === `stated_${custom.id}`
                      ? 'text-[#4c6e5d] dark:text-[#8ba88f]'
                      : isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                  }`}
                >
                  {copiedKey === `stated_${custom.id}` ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedKey === `stated_${custom.id}` ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className={`text-xs sm:text-sm font-semibold italic ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                "{custom.statedBoundary}"
              </p>
            </div>
          )}

          {/* Backup Line */}
          {custom.backupLine && (
            <div className={`p-4 rounded-xl border space-y-2 ${
              isNightActive ? 'bg-[#221c15] border-[#3a2f22]' : 'bg-[#faf6f0] border-[#ece2d0]'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  isNightActive ? 'text-[#c29863]' : 'text-[#855f2d]'
                }`}>
                  If pushed (backup line)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyText(`backup_${custom.id}`, custom.backupLine)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    copiedKey === `backup_${custom.id}`
                      ? 'text-[#855f2d] dark:text-[#c29863]'
                      : isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                  }`}
                >
                  {copiedKey === `backup_${custom.id}` ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedKey === `backup_${custom.id}` ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className={`text-xs sm:text-sm italic ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                "{custom.backupLine}"
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // MAIN LIST VIEW
  return (
    <div className="space-y-4 pt-2 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-black/5 dark:border-white/5">
        <div>
          <h3 className={`font-extrabold text-base tracking-tight flex items-center gap-2 ${
            isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
          }`}>
            <Compass size={18} className="text-[#8ba88f]" />
            <span>Boundary History</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              isNightActive ? 'bg-[#3a2825] text-[#8ba88f]' : 'bg-[#f0ede4] text-[#2c3e2b]'
            }`}>
              {items.length} {items.length === 1 ? 'entry' : 'entries'}
            </span>
          </h3>
          <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
            Look back at situations you've sorted, custom boundaries you've drafted, and signals you've noticed.
          </p>
        </div>

        {items.length > 2 && (
          <div className="relative shrink-0 sm:w-64">
            <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search boundary history..."
              className={`w-full pl-8 pr-8 py-1.5 rounded-xl border text-xs focus:outline-none transition-all ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#8ba88f]'
                  : 'bg-white border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#8ba88f]'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a89284] hover:text-[#2c3e2b]"
              >
                <X size={12} />
              </button>
            )}
          </div>
        )}
      </div>

      {filteredItems.length === 0 ? (
        <div className={`p-8 rounded-3xl border text-center space-y-2.5 ${
          isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1]'
        }`}>
          <Compass size={32} className={`mx-auto opacity-40 ${
            isNightActive ? 'text-[#f4e2c6]' : 'text-[#8ba88f]'
          }`} />
          <p className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
            {searchQuery ? 'No boundary history entries match your search.' : 'No saved boundary history yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const id = item.data.id;
            const isConfirmingDelete = confirmDeleteId === id;

            return (
              <div
                key={`${item.type}-${id}`}
                onClick={() => setSelectedItem(item)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                  isNightActive
                    ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#8ba88f]/50'
                    : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs hover:border-[#8ba88f]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b pb-2 border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2">
                    {item.type === 'sort' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#8ba88f]/15 text-[#8ba88f]">
                        Sort
                      </span>
                    )}
                    {item.type === 'reflection' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#d98a6c]/15 text-[#d98a6c]">
                        Reflection
                      </span>
                    )}
                    {item.type === 'notice' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#5a7b9c]/15 text-[#7a9bbd]">
                        Signal Check-In
                      </span>
                    )}
                    {item.type === 'custom_boundary' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#253229] text-[#8ba88f] dark:bg-[#8ba88f]/20">
                        My Boundary
                      </span>
                    )}
                    <div className={`flex items-center gap-1 text-[11px] font-semibold ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                    }`}>
                      <Clock size={12} className="opacity-70" />
                      <span>{formatDate(item.createdAt)}</span>
                    </div>
                  </div>

                  <div onClick={(e) => e.stopPropagation()}>
                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1 bg-red-50 dark:bg-red-950/40 p-1 rounded-lg border border-red-200 dark:border-red-900/50">
                        <span className="text-[10px] font-bold text-red-600 dark:text-red-400 px-1">
                          Delete?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.type === 'sort') handleDeleteSort(id);
                            else if (item.type === 'reflection') handleDeleteReflection(id);
                            else if (item.type === 'custom_boundary') handleDeleteCustomBoundary(id);
                            else handleDeleteNotice(id);
                          }}
                          className="p-0.5 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer px-1.5 py-0.5"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="p-0.5 text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(id)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isNightActive
                            ? 'text-[#a89284] hover:text-red-400 hover:bg-[#2d1e1b]'
                            : 'text-[#7e8c7d] hover:text-red-600 hover:bg-red-50'
                        }`}
                        title="Delete entry"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className={`text-sm font-bold leading-snug ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    {item.type === 'sort'
                      ? (item.data.situationText.trim() || 'Untitled Situation Sort')
                      : item.type === 'reflection'
                      ? (item.data.boundaryText.trim() || 'Untitled Boundary Reflection')
                      : item.type === 'custom_boundary'
                      ? item.data.trigger
                      : `Signal Check-In (${item.data.selectedSignals.length} noticed)`}
                  </p>

                  {item.type === 'custom_boundary' && item.data.statedBoundary && (
                    <p className={`text-xs mt-1 line-clamp-2 italic font-medium ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      "{item.data.statedBoundary}"
                    </p>
                  )}

                  {item.type === 'reflection' && item.data.reflectionNoticeText && (
                    <p className={`text-xs mt-1 line-clamp-2 italic ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                    }`}>
                      "{item.data.reflectionNoticeText}"
                    </p>
                  )}

                  {item.type === 'notice' && item.data.selectedSignals.length > 0 && (
                    <p className={`text-xs mt-1 line-clamp-2 ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                    }`}>
                      Noticed: {item.data.selectedSignals.join(', ')}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
