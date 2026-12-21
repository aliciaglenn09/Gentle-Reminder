import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Eye, Heart, Trash2, Search, Calendar, Clock, Tag, ExternalLink, Sparkles, Compass } from 'lucide-react';
import { BehaviorCheckInEntry } from './BehaviorReductionHelperModule';

interface BehaviorReductionDataViewProps {
  isNightActive?: boolean;
}

const LOCAL_STORAGE_ENTRIES_KEY = 'gentle_reminder_behavior_reduction_entries';

export default function BehaviorReductionDataView({ isNightActive = false }: BehaviorReductionDataViewProps) {
  const [entries, setEntries] = useState<BehaviorCheckInEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ENTRIES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBehaviorFilter, setSelectedBehaviorFilter] = useState<string>('all');

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem(LOCAL_STORAGE_ENTRIES_KEY);
        setEntries(saved ? JSON.parse(saved) : []);
      } catch (err) {
        console.error('Failed to reload behavior reflection entries:', err);
      }
    };

    window.addEventListener('behavior_reduction_entries_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('behavior_reduction_entries_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const handleDeleteEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_ENTRIES_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('behavior_reduction_entries_updated'));
    } catch (err) {
      console.error('Failed to delete behavior reflection entry:', err);
    }
  };

  // Get list of unique behavior names
  const behaviorNames = Array.from(new Set(entries.map((e) => e.behaviorName))).filter(Boolean);

  const filteredEntries = entries.filter((entry) => {
    if (selectedBehaviorFilter !== 'all' && entry.behaviorName !== selectedBehaviorFilter) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = entry.behaviorName.toLowerCase().includes(q);
      const matchNotes = entry.reflectionText ? entry.reflectionText.toLowerCase().includes(q) : false;
      const matchTool = entry.openedToolName ? entry.openedToolName.toLowerCase().includes(q) : false;
      const matchFeelings = entry.feelings ? entry.feelings.some((f) => f.toLowerCase().includes(q)) : false;
      return matchName || matchNotes || matchTool || matchFeelings;
    }

    return true;
  });

  // Group entries by behavior name for soft timeline view
  const entriesByBehavior: Record<string, BehaviorCheckInEntry[]> = {};
  filteredEntries.forEach((entry) => {
    const bName = entry.behaviorName || 'General Noticing';
    if (!entriesByBehavior[bName]) {
      entriesByBehavior[bName] = [];
    }
    entriesByBehavior[bName].push(entry);
  });

  return (
    <div className="space-y-6" id="behavior-reduction-data-view">
      {/* Intro Banner */}
      <div
        className={`p-5 rounded-3xl border transition-all space-y-2 ${
          isNightActive
            ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]'
            : 'bg-white border-[#f1ede4] text-[#2c3e2b] shadow-3xs'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isNightActive ? 'bg-[#2b1f23] text-[#ba6b7c]' : 'bg-[#f5eef0] text-[#ba6b7c]'
            }`}
          >
            <Eye size={20} />
          </div>
          <div>
            <h4 className="font-extrabold text-base">Behavior Reflection — Gentle Noticing Log</h4>
            <p className={`text-xs font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              A soft, non-judgmental timeline of your check-ins and reflections.
            </p>
          </div>
        </div>
        <p className={`text-[11px] leading-relaxed italic pt-1 ${isNightActive ? 'text-[#8a766a]' : 'text-[#8a9889]'}`}>
          This timeline exists purely as a gentle space to notice patterns without counts, streaks, or judgment. Taking a moment to check in is a valid act of self-awareness.
        </p>
      </div>

      {/* Search & Behavior Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes, feelings, or behaviors..."
            className={`w-full pl-9 pr-3 py-2 rounded-2xl border text-xs focus:outline-hidden focus:ring-2 focus:ring-[#ba6b7c] ${
              isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
            }`}
            id="input-behavior-data-search"
          />
        </div>

        {/* Behavior Filter Dropdown */}
        {behaviorNames.length > 0 && (
          <select
            value={selectedBehaviorFilter}
            onChange={(e) => setSelectedBehaviorFilter(e.target.value)}
            className={`px-3 py-2 rounded-2xl border text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-[#ba6b7c] cursor-pointer ${
              isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
            }`}
            id="select-behavior-data-filter"
          >
            <option value="all">All Behaviors</option>
            {behaviorNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Check-ins Timeline */}
      {filteredEntries.length === 0 ? (
        <div
          className={`p-8 text-center rounded-3xl border space-y-2 ${
            isNightActive ? 'bg-[#1a1210] border-[#2d1e1b] text-[#a89284]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#7e8c7d]'
          }`}
        >
          <Compass size={28} className="mx-auto text-stone-400 opacity-60" />
          <p className="text-xs font-bold">No reflections recorded yet</p>
          <p className="text-[11px] max-w-sm mx-auto leading-relaxed">
            When you check in using the Behavior Reflection Helper, your soft notes and reflections will appear here as a quiet timeline.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(entriesByBehavior).map(([bName, bEntries]) => (
            <div key={bName} className="space-y-3">
              {/* Soft Heading for Behavior */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#ba6b7c]"></span>
                  <h3 className={`text-xs font-extrabold uppercase tracking-wider ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    {bName}
                  </h3>
                </div>
                <span className={`text-[11px] italic ${isNightActive ? 'text-[#8a766a]' : 'text-[#8a9889]'}`}>
                  Checked in around this behavior recently
                </span>
              </div>

              {/* Entries Cards */}
              <div className="space-y-3">
                {bEntries.map((entry) => {
                  const entryDate = new Date(entry.timestamp);
                  const formattedDate = entryDate.toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  });
                  const formattedTime = entryDate.toLocaleTimeString(undefined, {
                    hour: 'numeric',
                    minute: '2-digit',
                  });

                  return (
                    <motion.div
                      key={entry.id}
                      layout
                      className={`p-4 rounded-2xl border transition-all space-y-3 ${
                        isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
                      }`}
                      id={`behavior-data-entry-${entry.id}`}
                    >
                      {/* Entry Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs flex-wrap">
                          <Calendar size={13} className="text-[#ba6b7c]" />
                          <span className="font-bold text-stone-700 dark:text-stone-300">{formattedDate}</span>
                          <span>•</span>
                          <Clock size={13} className="text-stone-400" />
                          <span className="text-stone-500">{formattedTime}</span>
                          <span>•</span>
                          {entry.isScheduledFollowUp ? (
                            <span className="px-2 py-0.5 rounded-md bg-[#ba6b7c]/10 text-[#ba6b7c] text-[10px] font-bold">
                              Scheduled Follow-Up
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 text-[10px] font-bold">
                              Manual Check-In
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Delete entry"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      {/* Feelings Chips */}
                      {entry.feelings && entry.feelings.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {entry.feelings.map((feeling) => (
                            <span
                              key={feeling}
                              className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                                isNightActive ? 'bg-[#2b1f23] text-[#ba6b7c]' : 'bg-[#f5eef0] text-[#ba6b7c]'
                              }`}
                            >
                              {feeling}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Reflection Text */}
                      {entry.reflectionText && (
                        <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#e3ccb8]' : 'text-stone-800'}`}>
                          "{entry.reflectionText}"
                        </p>
                      )}

                      {/* Linked Tool Opened Badge */}
                      {entry.openedToolName && (
                        <div className="flex items-center gap-1.5 pt-1 border-t border-stone-100 dark:border-stone-800/60">
                          <ExternalLink size={12} className="text-[#ba6b7c]" />
                          <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                            Opened supportive tool: <strong className="text-[#ba6b7c]">{entry.openedToolName}</strong>
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
