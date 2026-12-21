import React, { useState, useEffect } from 'react';
import { Activity, Trash2, Search, X, Clock, Calendar, MessageSquare, Check, Sparkles } from 'lucide-react';

export interface WorkoutSessionLog {
  id: string;
  timestamp: string; // ISO string
  interval: string; // e.g. "10 min", "15 min", "20 min", "No timer"
  exercises: Array<{
    name: string;
    unitLabel: string;
    subOption?: string;
  }>;
  feelings?: string[];
  reflection?: string;
}

export const LOCAL_STORAGE_WORKOUT_KEY = 'gentle_workout_sessions';

interface WorkoutSelectorDataViewProps {
  isNightActive?: boolean;
}

export default function WorkoutSelectorDataView({ isNightActive = false }: WorkoutSelectorDataViewProps) {
  const [sessions, setSessions] = useState<WorkoutSessionLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadSessions = () => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_WORKOUT_KEY);
      const parsed: WorkoutSessionLog[] = raw ? JSON.parse(raw) : [];
      setSessions(parsed);
    } catch (e) {
      console.error('Failed to load workout session logs from localStorage', e);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleDeleteSession = (id: string) => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_WORKOUT_KEY);
      const parsed: WorkoutSessionLog[] = raw ? JSON.parse(raw) : [];
      const updated = parsed.filter(s => s.id !== id);
      localStorage.setItem(LOCAL_STORAGE_WORKOUT_KEY, JSON.stringify(updated));
      setConfirmDeleteId(null);
      loadSessions();
    } catch (e) {
      console.error('Failed to delete workout session log', e);
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all workout session logs? This cannot be undone.')) {
      try {
        localStorage.removeItem(LOCAL_STORAGE_WORKOUT_KEY);
        setSessions([]);
      } catch (e) {
        console.error('Failed to clear workout sessions', e);
      }
    }
  };

  const filteredSessions = sessions.filter(session => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const intervalMatch = session.interval.toLowerCase().includes(q);
    const exerciseMatch = session.exercises.some(ex => ex.name.toLowerCase().includes(q) || ex.unitLabel.toLowerCase().includes(q));
    const feelingMatch = session.feelings?.some(f => f.toLowerCase().includes(q));
    const reflectionMatch = session.reflection?.toLowerCase().includes(q);
    return intervalMatch || exerciseMatch || feelingMatch || reflectionMatch;
  });

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header Card */}
      <div className={`p-6 sm:p-7 rounded-3xl border transition-all ${
        isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              isNightActive ? 'bg-[#2a1d1b] text-[#8cae88]' : 'bg-[#eef5f0] text-[#486348]'
            }`}>
              <Activity size={24} />
            </div>
            <div>
              <h4 className={`font-bold text-base sm:text-lg ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                Brief Workout History
              </h4>
              <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} logged
              </p>
            </div>
          </div>

          {sessions.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                isNightActive
                  ? 'border-[#3a2825] text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2a1d1b]'
                  : 'border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#f4efe8]'
              }`}
            >
              Clear All Logs
            </button>
          )}
        </div>

        <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>
          A simple, non-performance record of movements you've chosen to do. No reps counted, no streaks enforced — just a gentle reflection of your time spent moving.
        </p>
      </div>

      {/* Search Bar */}
      {sessions.length > 0 && (
        <div className="relative">
          <Search size={16} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${
            isNightActive ? 'text-[#a89284]' : 'text-[#8a9889]'
          }`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exercises, interval, or feelings..."
            className={`w-full pl-10 pr-10 py-2.5 rounded-2xl text-xs font-medium border transition-colors outline-hidden ${
              isNightActive
                ? 'bg-[#1e1412] border-[#2d1e1b] text-[#f4efe8] placeholder-[#7a6b62] focus:border-[#422c27]'
                : 'bg-white border-[#edeae1] text-[#2c3e2b] placeholder-[#a0ac9f] focus:border-[#dcd5c4]'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full ${
                isNightActive ? 'text-[#a89284] hover:text-[#f4efe8]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* Sessions List */}
      {filteredSessions.length === 0 ? (
        <div className={`p-8 rounded-3xl border border-dashed text-center space-y-2 ${
          isNightActive ? 'border-[#3a2825] bg-[#221614]/30 text-[#a89284]' : 'border-[#edeae1] bg-[#fbfaf5]/60 text-[#7e8c7d]'
        }`}>
          <p className="text-xs italic leading-relaxed font-medium">
            {sessions.length === 0
              ? 'No workout sessions logged yet. Completing or skipping a session in the Brief Workout Selector will record it here.'
              : 'No past sessions match your search.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              className={`p-5 rounded-3xl border transition-all space-y-3.5 ${
                isNightActive ? 'bg-[#1e1412] border-[#2d1e1b] text-[#f4efe8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b] shadow-2xs'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      isNightActive
                        ? 'bg-[#2a1d1b] border-[#3a2825] text-[#d0c0b4]'
                        : 'bg-[#f4efe8] border-[#edeae1] text-[#486348]'
                    }`}>
                      {session.interval === 'No timer' ? 'Self-Paced' : `${session.interval} Round`}
                    </span>
                    <span className={`text-xs flex items-center gap-1 ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                    }`}>
                      <Calendar size={13} />
                      {formatDate(session.timestamp)}
                    </span>
                  </div>
                </div>

                {confirmDeleteId === session.id ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDeleteSession(session.id)}
                      className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold hover:bg-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        isNightActive ? 'border-[#3a2825] text-[#a89284]' : 'border-[#edeae1] text-[#7e8c7d]'
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(session.id)}
                    className={`p-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                      isNightActive ? 'text-[#a89284] hover:text-red-400 hover:bg-[#2a1d1b]' : 'text-[#a0ac9f] hover:text-red-600 hover:bg-[#f4efe8]'
                    }`}
                    title="Delete entry"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              {/* 3 Exercises */}
              <div className="space-y-1.5">
                <span className={`text-[10px] font-bold uppercase tracking-wider block ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Movements Included
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {session.exercises.map((ex, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-2xl border text-xs space-y-0.5 ${
                        isNightActive ? 'bg-[#251816] border-[#342421]' : 'bg-[#fbf9f4] border-[#edeae1]'
                      }`}
                    >
                      <p className="font-bold text-xs">{ex.name}</p>
                      {ex.subOption && (
                        <p className={`text-[10px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          {ex.subOption}
                        </p>
                      )}
                      <span className={`inline-block px-1.5 py-0.5 rounded-md text-[10px] font-medium ${
                        isNightActive ? 'bg-[#2d1e1b] text-[#c2b2a3]' : 'bg-[#eef5f0] text-[#486348]'
                      }`}>
                        {ex.unitLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reflection / Feelings if present */}
              {(session.feelings?.length || session.reflection) && (
                <div className={`p-3 rounded-2xl border space-y-2 ${
                  isNightActive ? 'bg-[#251816]/60 border-[#342421]' : 'bg-[#f8f6f0] border-[#edeae1]'
                }`}>
                  {session.feelings && session.feelings.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${
                        isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                      }`}>
                        Felt:
                      </span>
                      {session.feelings.map((feeling, fIdx) => (
                        <span
                          key={fIdx}
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            isNightActive
                              ? 'bg-[#2d1e1b] border-[#3a2825] text-[#f4efe8]'
                              : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                          }`}
                        >
                          {feeling}
                        </span>
                      ))}
                    </div>
                  )}

                  {session.reflection && (
                    <div className="flex items-start gap-2">
                      <MessageSquare size={13} className={`shrink-0 mt-0.5 ${
                        isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                      }`} />
                      <p className={`text-xs italic leading-relaxed ${
                        isNightActive ? 'text-[#d0c0b4]' : 'text-[#5a6a59]'
                      }`}>
                        "{session.reflection}"
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
