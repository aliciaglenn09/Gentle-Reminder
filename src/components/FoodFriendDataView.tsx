import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Utensils, HeartHandshake, Smile, Trash2, Search, Calendar, Tag, Clock, Heart, Filter, ShieldCheck, Sparkles } from 'lucide-react';
import { FoodFriendEntry } from './FoodFriendModule';

interface FoodFriendDataViewProps {
  isNightActive?: boolean;
}

const LOCAL_STORAGE_FOOD_FRIEND_KEY = 'gentle_reminder_food_friend_entries';

export default function FoodFriendDataView({ isNightActive = false }: FoodFriendDataViewProps) {
  const [entries, setEntries] = useState<FoodFriendEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_FOOD_FRIEND_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'not_hungry' | 'mindful_pause' | 'permission' | 'thought'>('all');

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem(LOCAL_STORAGE_FOOD_FRIEND_KEY);
        setEntries(saved ? JSON.parse(saved) : []);
      } catch (err) {
        console.error('Failed to reload food friend entries:', err);
      }
    };

    window.addEventListener('food_friend_entries_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('food_friend_entries_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const handleDeleteEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_FOOD_FRIEND_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('food_friend_entries_updated'));
    } catch (err) {
      console.error('Failed to delete food friend entry:', err);
    }
  };

  const filteredEntries = entries.filter((entry) => {
    // Type filter
    if (typeFilter === 'not_hungry' && entry.type !== 'not_hungry' && entry.type !== 'pre_meal') return false;
    if (typeFilter === 'mindful_pause' && entry.type !== 'mindful_pause' && entry.type !== 'post_meal') return false;
    if (typeFilter === 'permission' && entry.type !== 'permission') return false;
    if (typeFilter === 'thought' && entry.type !== 'thought') return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = entry.title.toLowerCase().includes(q);
      const matchDetails = entry.details ? entry.details.toLowerCase().includes(q) : false;
      const matchTags = entry.tags ? entry.tags.some((t) => t.toLowerCase().includes(q)) : false;
      return matchTitle || matchDetails || matchTags;
    }

    return true;
  });

  return (
    <div className="space-y-6" id="food-friend-data-view">
      {/* Intro Header */}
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
              isNightActive ? 'bg-[#2f1f1c] text-[#f0a382]' : 'bg-[#f8f0eb] text-[#c27052]'
            }`}
          >
            <Utensils size={20} />
          </div>
          <div>
            <h4 className="font-extrabold text-base">Food Friend — Gentle Pattern Noticing</h4>
            <p className={`text-xs font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              A soft, non-judgmental timeline of your food check-ins and somatic reflections.
            </p>
          </div>
        </div>
        <p className={`text-[11px] leading-relaxed italic pt-1 ${isNightActive ? 'text-[#8a766a]' : 'text-[#8a9889]'}`}>
          This log does not count meals or evaluate your choices. It exists purely as a quiet timeline to notice when eating was hard, what textures offered comfort, or when you paused to check in with your body.
        </p>
      </div>

      {/* Controls Bar: Search & Type Filter */}
      {entries.length > 0 && (
        <div
          className={`p-4 rounded-2xl border space-y-3 ${
            isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
          }`}
        >
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={14}
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search check-ins, feelings, notes..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#c27052] ${
                  isNightActive ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                }`}
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: 'all', label: 'All Entries' },
                { id: 'not_hungry', label: 'Not Hungry' },
                { id: 'mindful_pause', label: 'Mindful Pause' },
                { id: 'permission', label: 'Permissions' },
                { id: 'thought', label: 'Journal Notes' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setTypeFilter(f.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    typeFilter === f.id
                      ? 'bg-[#c27052] text-white shadow-3xs'
                      : isNightActive
                      ? 'bg-[#231715] text-[#a89284] hover:text-[#f4e2c6]'
                      : 'bg-white border border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Entries List */}
      <div className="space-y-3">
        {entries.length === 0 ? (
          <div
            className={`p-10 rounded-3xl border text-center space-y-3 ${
              isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}
          >
            <div
              className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
                isNightActive ? 'bg-[#2a1d1b] text-[#f0a382]' : 'bg-[#f8f0eb] text-[#c27052]'
              }`}
            >
              <Smile size={28} />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h4 className={`font-bold text-base ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                No Food Friend Logs Saved Yet
              </h4>
              <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                When you check in using "Not Hungry, But Should Eat" or "Mindful Pause", your gentle reflections will softly record here.
              </p>
            </div>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div
            className={`p-8 rounded-2xl border text-center space-y-2 ${
              isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-white border-[#edeae1]'
            }`}
          >
            <p className={`text-xs font-semibold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
              No check-ins match your search filter
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
              }}
              className="px-3 py-1 bg-[#c27052] text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-[#a85a3d]"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          filteredEntries.map((entry) => {
            const entryDate = new Date(entry.timestamp);
            const formattedDate = entryDate.toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            const formattedTime = entryDate.toLocaleTimeString(undefined, {
              hour: '2-digit',
              minute: '2-digit',
            });

            const isNotHungry = entry.type === 'not_hungry' || entry.type === 'pre_meal';
            const isMindfulPause = entry.type === 'mindful_pause' || entry.type === 'post_meal';
            const isPermission = entry.type === 'permission';

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-2.5 ${
                  isNightActive
                    ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]'
                    : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2 border-b border-dashed border-[#edeae1]/40 pb-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    {/* Badge */}
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 shrink-0 ${
                        isNotHungry
                          ? isNightActive
                            ? 'bg-[#1e2a20] text-[#8ba88f] border border-[#8ba88f]/30'
                            : 'bg-[#eef5f0] text-[#4f7a53] border border-[#d2e5d5]'
                          : isMindfulPause
                          ? isNightActive
                            ? 'bg-[#2b201d] text-[#f0a382] border border-[#c27052]/30'
                            : 'bg-[#f8f0eb] text-[#c27052] border border-[#f2d8cc]'
                          : isPermission
                          ? isNightActive
                            ? 'bg-[#2b1f23] text-[#ba6b7c] border border-[#ba6b7c]/30'
                            : 'bg-[#f5eef0] text-[#ba6b7c] border border-[#eddbe0]'
                          : isNightActive
                          ? 'bg-[#202830] text-[#628b9f] border border-[#628b9f]/30'
                          : 'bg-[#edf3f7] text-[#628b9f] border border-[#d6e5ed]'
                      }`}
                    >
                      {isNotHungry ? (
                        <>
                          <Smile size={11} /> Not Hungry Check-In
                        </>
                      ) : isMindfulPause ? (
                        <>
                          <HeartHandshake size={11} /> Mindful Pause Check-In
                        </>
                      ) : isPermission ? (
                        <>
                          <Sparkles size={11} /> Signed Permission
                        </>
                      ) : (
                        <>
                          <Utensils size={11} /> Journal Reflection
                        </>
                      )}
                    </span>

                    {/* Timestamp */}
                    <span
                      className={`font-mono text-[10px] shrink-0 flex items-center gap-1 ${
                        isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                      }`}
                    >
                      <Clock size={11} />
                      {formattedDate} at {formattedTime}
                    </span>
                  </div>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteEntry(entry.id)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                      isNightActive
                        ? 'text-[#a89284] hover:text-red-400 hover:bg-white/5'
                        : 'text-[#a89284] hover:text-red-500 hover:bg-red-50'
                    }`}
                    title="Delete log entry"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Entry Title */}
                <h5 className="font-extrabold text-xs sm:text-sm">{entry.title}</h5>

                {/* Tags / Feeling Words */}
                {entry.tags && entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {entry.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                          isNightActive
                            ? 'bg-[#281c19] text-[#e3ccb8] border-[#3a2825]'
                            : 'bg-[#f9f7f2] text-[#5a6a59] border-[#e8e4d9]'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Details / Notes Text */}
                {entry.details && (
                  <p className="text-xs leading-relaxed whitespace-pre-wrap font-medium opacity-90 pt-1">
                    {entry.details}
                  </p>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
