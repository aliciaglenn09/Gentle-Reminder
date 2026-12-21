import React, { useState } from 'react';
import { PlannerTask, AppTone } from '../types';
import { Calendar, Check, Play, Trash2, Heart, Clock, ArrowRightLeft, ArrowUpRight, Plus, X, Edit3 } from 'lucide-react';
import { PLANNER_COPY, getToneHeartColor } from '../toneData';

interface DailyPlannerProps {
  todaysTasks: PlannerTask[];
  onUpdateTodaysTasks: React.Dispatch<React.SetStateAction<PlannerTask[]>>;
  tomorrowsTasks: PlannerTask[];
  onUpdateTomorrowsTasks: React.Dispatch<React.SetStateAction<PlannerTask[]>>;
  appTone: AppTone;
  isNightActive: boolean;
  onStartInitiation?: (item: { id: string; text: string; isChore: boolean }) => void;
  isPlannerPinned?: boolean;
  onTogglePlannerPin?: () => void;
  showTitleHeader?: boolean;
  reorderControls?: React.ReactNode;
}

function formatScheduledDateTime(dateStr?: string, timeStr?: string): string {
  if (!dateStr) return '';
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  let displayDate = dateStr;
  if (dateStr === todayStr) {
    displayDate = 'Today';
  } else if (dateStr === tomorrowStr) {
    displayDate = 'Tomorrow';
  } else {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        displayDate = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      }
    } catch {
      displayDate = dateStr;
    }
  }

  if (timeStr) {
    return `${displayDate} at ${timeStr}`;
  }
  return displayDate;
}

export default function DailyPlanner({
  todaysTasks,
  onUpdateTodaysTasks,
  tomorrowsTasks,
  onUpdateTomorrowsTasks,
  appTone,
  isNightActive,
  onStartInitiation,
  isPlannerPinned,
  onTogglePlannerPin,
  showTitleHeader = true,
  reorderControls,
}: DailyPlannerProps) {
  const toneHeartColor = getToneHeartColor(appTone);

  // Input states
  const [newNowTaskText, setNewNowTaskText] = useState('');
  const [newNotNowText, setNewNotNowText] = useState('');
  const [newNotNowDate, setNewNotNowDate] = useState('');
  const [newNotNowTime, setNewNotNowTime] = useState('');
  const [showNotNowScheduleOptions, setShowNotNowScheduleOptions] = useState(false);

  // Edit schedule state
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');

  // Handlers for adding tasks
  const handleAddNowTask = () => {
    if (!newNowTaskText.trim()) return;
    const newTask: PlannerTask = {
      id: `t-${Date.now()}`,
      text: newNowTaskText.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      carriedForward: false,
    };
    onUpdateTodaysTasks(prev => [...prev, newTask]);
    setNewNowTaskText('');
  };

  const handleAddNotNowTask = () => {
    if (!newNotNowText.trim()) return;
    const newTask: PlannerTask = {
      id: `t-${Date.now()}`,
      text: newNotNowText.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      carriedForward: false,
      notNowDate: newNotNowDate || undefined,
      notNowTime: newNotNowTime || undefined,
    };
    onUpdateTomorrowsTasks(prev => [...prev, newTask]);
    setNewNotNowText('');
    setNewNotNowDate('');
    setNewNotNowTime('');
    setShowNotNowScheduleOptions(false);
  };

  // Move tasks manually
  const handleMoveToNotNow = (task: PlannerTask) => {
    onUpdateTodaysTasks(prev => prev.filter(t => t.id !== task.id));
    onUpdateTomorrowsTasks(prev => [
      ...prev,
      { ...task, completed: false }
    ]);
  };

  const handleMoveToNow = (task: PlannerTask) => {
    onUpdateTomorrowsTasks(prev => prev.filter(t => t.id !== task.id));
    onUpdateTodaysTasks(prev => [
      ...prev,
      {
        ...task,
        notNowDate: undefined,
        notNowTime: undefined,
        scheduledAt: undefined,
        carriedForward: true
      }
    ]);
  };

  // Schedule edit save
  const handleOpenEditSchedule = (task: PlannerTask) => {
    setEditingTaskId(task.id);
    setEditDate(task.notNowDate || '');
    setEditTime(task.notNowTime || '');
  };

  const handleSaveEditSchedule = (taskId: string) => {
    onUpdateTomorrowsTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              notNowDate: editDate || undefined,
              notNowTime: editTime || undefined,
            }
          : t
      )
    );
    setEditingTaskId(null);
  };

  const handleQuickSetTomorrow = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    setNewNotNowDate(tomorrowStr);
  };

  return (
    <div
      className={`p-5 rounded-3xl border transition-all duration-300 ${
        isNightActive
          ? 'bg-[#1e1412] border-[#2d1e1b]'
          : 'bg-white border-[#f1ede4] shadow-3xs'
      }`}
    >
      {showTitleHeader && (
        <div className="flex items-start sm:items-center justify-between gap-3 mb-4 border-b border-[#f1ede4]/60 dark:border-[#2d1e1b]/60 pb-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div
              className={`p-2 sm:p-2.5 rounded-2xl shrink-0 ${
                isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f0] text-[#c27052]'
              }`}
            >
              <Calendar size={18} />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5 max-w-prose">
              <h3 className={`font-bold text-xs sm:text-sm md:text-base leading-snug tracking-tight break-words ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                {PLANNER_COPY[appTone]?.title || 'Now & Not Now'}
              </h3>
              <p className={`text-[10.5px] sm:text-xs leading-relaxed max-w-md ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                {PLANNER_COPY[appTone]?.description || "Focus on what's for right now, or park items in 'Not Now' until you're ready."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onTogglePlannerPin && (
              <button
                type="button"
                onClick={onTogglePlannerPin}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer shrink-0"
                title={
                  isPlannerPinned
                    ? 'Unmirror Daily Planner from My Space'
                    : 'Heart & Mirror Daily Planner to My Space'
                }
                id="btn-pin-daily-planner"
              >
                <Heart
                  size={14}
                  style={
                    isPlannerPinned
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>
            )}
            {reorderControls}
          </div>
        </div>
      )}

      {/* Stacked Layout: Now followed by Not Now */}
      <div className="flex flex-col gap-7 pt-2">
        {/* NOW SECTION */}
        <div className="space-y-3 w-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className={`text-xs font-black uppercase tracking-wider ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                Now
              </span>
              <span className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                (Active Focus)
              </span>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5D6CA] text-[#0D2B45] bg-[var(--color-surface-highlight,#F5D6CA)] text-[var(--color-surface-highlight-text,#0D2B45)] shadow-3xs">
              {todaysTasks.filter(t => t.completed).length}/{todaysTasks.length} Done
            </span>
          </div>

          <div className="space-y-2">
            {todaysTasks.length === 0 ? (
              <p
                className={`text-xs italic p-4 text-center border border-dashed rounded-xl ${
                  isNightActive ? 'border-[#2d1e1b] text-[#7c6359]' : 'border-[#edeae1] text-[#aba595]'
                }`}
              >
                No active items in Now. Enjoy the peace, or move something from Not Now when ready.
              </p>
            ) : (
              todaysTasks.map(task => (
                <div
                  key={task.id}
                  className={`flex items-center justify-between gap-2 p-2.5 px-3 rounded-xl border transition-all ${
                    task.completed
                      ? isNightActive
                        ? 'bg-[#1b100e]/50 border-transparent text-[#7c6359]'
                        : 'bg-[#fbfaf5] border-[#f0ede4] text-[#aba595]'
                      : isNightActive
                      ? 'bg-[#2a1d1b] border-[#3a2825] text-[#e3ccb8]'
                      : 'bg-[#fbfaf5]/60 border-[#edeae1] hover:border-[#8ba88f] text-[#2c3e2b]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateTodaysTasks(prev =>
                        prev.map(t => (t.id === task.id ? { ...t, completed: !t.completed } : t))
                      );
                    }}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? isNightActive
                            ? 'bg-[#e6855e] border-[#e6855e]'
                            : 'bg-[#8ba88f] border-[#8ba88f]'
                          : 'border-[#aba595]'
                      }`}
                    >
                      {task.completed && <Check size={12} className="text-white stroke-[3px]" />}
                    </div>
                    <span className={`text-xs font-semibold break-words leading-snug ${task.completed ? 'line-through opacity-70' : ''}`}>
                      {task.text}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    {!task.completed && onStartInitiation && (
                      <button
                        type="button"
                        onClick={() => onStartInitiation({ id: task.id, text: task.text, isChore: false })}
                        className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-lg flex items-center gap-0.5 border transition-colors cursor-pointer ${
                          isNightActive
                            ? 'bg-[#32201d] text-[#e3ccb8] border-[#3a2825] hover:bg-[#8c4627] hover:text-white'
                            : 'bg-white text-[#5a6a59] border-[#f0ede4] hover:border-[#8ba88f] hover:bg-[#dbf3e1]'
                        }`}
                        title="Click to break down task and start"
                      >
                        <Play size={8} />
                        <span>Just Start</span>
                      </button>
                    )}

                    {/* Move to Not Now Button */}
                    <button
                      type="button"
                      onClick={() => handleMoveToNotNow(task)}
                      className={`text-[9.5px] font-bold px-2 py-0.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                        isNightActive
                          ? 'bg-[#281815] text-[#d9a882] border-[#3a2825] hover:bg-[#3d241f]'
                          : 'bg-[#f7f5f0] text-[#786b59] border-[#e2dec9] hover:bg-[#eae6d8]'
                      }`}
                      title="Move task to Not Now"
                    >
                      <span>Not Now</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onUpdateTodaysTasks(prev => prev.filter(t => t.id !== task.id));
                      }}
                      className={`p-1 rounded-lg cursor-pointer ${
                        isNightActive ? 'text-[#7c6359] hover:text-red-400' : 'text-[#aba595] hover:text-[#c27052]'
                      }`}
                      title="Delete item"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add to Now input */}
          <div className="flex gap-1.5 pt-1">
            <input
              type="text"
              value={newNowTaskText}
              onChange={e => setNewNowTaskText(e.target.value)}
              placeholder="Intend for right now..."
              className={`flex-1 p-2.5 px-4 rounded-full border text-xs focus:outline-hidden ${
                isNightActive
                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#e3ccb8] placeholder-[#7c6359] focus:border-[#e6855e]'
                  : 'bg-white border-[#f1ede4] text-[#2c3e2b] placeholder-[#aba595] focus:border-[#8ba88f]'
              }`}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  handleAddNowTask();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddNowTask}
              className={`px-4 text-xs font-bold rounded-full transition-all cursor-pointer ${
                isNightActive
                  ? 'bg-[#8c4627] hover:bg-[#e6855e] text-white'
                  : 'bg-[#8ba88f] hover:bg-[#58735c] text-white'
              }`}
            >
              +
            </button>
          </div>
        </div>

        {/* NOT NOW SECTION */}
        <div className={`space-y-3 w-full pt-6 border-t ${isNightActive ? 'border-[#2d1e1b]' : 'border-[#edeae1]'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className={`text-xs font-black uppercase tracking-wider ${isNightActive ? 'text-[#d9a882]' : 'text-[#5a6a59]'}`}>
                Not Now
              </span>
              <span className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                (Parked for later)
              </span>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--color-surface-base,#F4F6F6)] text-[var(--color-text-body,#0D2B45)] border border-[var(--color-surface-outline-border,#94B6C3)]">
              {tomorrowsTasks.length} Parked
            </span>
          </div>

          <div className="space-y-2">
            {tomorrowsTasks.length === 0 ? (
              <p
                className={`text-xs italic p-4 text-center border border-dashed rounded-xl ${
                  isNightActive ? 'border-[#2d1e1b] text-[#7c6359]' : 'border-[#edeae1] text-[#aba595]'
                }`}
              >
                Nothing parked in Not Now. Park future intentions here whenever you choose.
              </p>
            ) : (
              tomorrowsTasks.map(task => {
                const isEditing = editingTaskId === task.id;
                const dateLabel = formatScheduledDateTime(task.notNowDate, task.notNowTime);

                return (
                  <div
                    key={task.id}
                    className={`p-2.5 px-3 rounded-xl border transition-all ${
                      isNightActive
                        ? 'bg-[#251917] border-[#3a2825] text-[#e3ccb8]'
                        : 'bg-[#fbfaf5]/60 border-[#edeae1] hover:border-[#8ba88f] text-[#2c3e2b]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-xs font-semibold break-words leading-snug">
                          {task.text}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {/* Move to Now Button */}
                        <button
                          type="button"
                          onClick={() => handleMoveToNow(task)}
                          className={`text-[9.5px] font-bold px-2 py-0.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                            isNightActive
                              ? 'bg-[#32201d] text-[#e6855e] border-[#422a27] hover:bg-[#4d302c]'
                              : 'bg-[#eef5ee] text-[#2c6e3b] border-[#d2e4d2] hover:bg-[#dbf3e1]'
                          }`}
                          title="Move task up into Now"
                        >
                          <ArrowUpRight size={10} />
                          <span>Move to Now</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditSchedule(task)}
                          className={`p-1 rounded-lg cursor-pointer ${
                            task.notNowDate
                              ? isNightActive ? 'text-[#e6855e]' : 'text-[#2c6e3b]'
                              : isNightActive ? 'text-[#7c6359] hover:text-[#e3ccb8]' : 'text-[#aba595] hover:text-[#5a6a59]'
                          }`}
                          title="Set or change scheduled date/time"
                        >
                          <Clock size={12} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onUpdateTomorrowsTasks(prev => prev.filter(t => t.id !== task.id));
                          }}
                          className={`p-1 rounded-lg cursor-pointer ${
                            isNightActive ? 'text-[#7c6359] hover:text-red-400' : 'text-[#aba595] hover:text-[#c27052]'
                          }`}
                          title="Delete item"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Schedule Badge */}
                    {dateLabel && !isEditing && (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border ${
                          isNightActive
                            ? 'bg-[#32201d] text-[#e3ccb8] border-[#4a322e]'
                            : 'bg-[#f4f7f4] text-[#3e5e40] border-[#d8e5d8]'
                        }`}>
                          <Clock size={10} />
                          <span>Moves to Now: {dateLabel}</span>
                        </span>
                      </div>
                    )}

                    {/* Inline Schedule Editor for task */}
                    {isEditing && (
                      <div className={`mt-2 p-2.5 rounded-lg border text-xs space-y-2 ${
                        isNightActive ? 'bg-[#180e0c] border-[#3a2825]' : 'bg-white border-[#e6e2d5]'
                      }`}>
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span>Set Auto-Promote Date/Time (Optional)</span>
                          <button
                            type="button"
                            onClick={() => setEditingTaskId(null)}
                            className="text-[#aba595] hover:text-red-500"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2 items-center">
                          <input
                            type="date"
                            value={editDate}
                            onChange={e => setEditDate(e.target.value)}
                            className={`p-1 px-2 text-[11px] rounded-md border ${
                              isNightActive ? 'bg-[#2a1d1b] border-[#3a2825] text-[#e3ccb8]' : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
                            }`}
                          />
                          <input
                            type="time"
                            value={editTime}
                            onChange={e => setEditTime(e.target.value)}
                            className={`p-1 px-2 text-[11px] rounded-md border ${
                              isNightActive ? 'bg-[#2a1d1b] border-[#3a2825] text-[#e3ccb8]' : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
                            }`}
                          />
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditDate('');
                              setEditTime('');
                            }}
                            className="text-[10px] text-[#aba595] hover:underline"
                          >
                            Clear date & time
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEditSchedule(task.id)}
                            className={`px-3 py-1 text-[11px] font-bold rounded-full ${
                              isNightActive ? 'bg-[#8c4627] text-white' : 'bg-[#8ba88f] text-white'
                            }`}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Add to Not Now input */}
          <div className="space-y-2 pt-1">
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newNotNowText}
                onChange={e => setNewNotNowText(e.target.value)}
                placeholder="Park in Not Now..."
                className={`flex-1 p-2.5 px-4 rounded-full border text-xs focus:outline-hidden ${
                  isNightActive
                    ? 'bg-[#120a08] border-[#2d1e1b] text-[#e3ccb8] placeholder-[#7c6359] focus:border-[#e6855e]'
                    : 'bg-white border-[#f1ede4] text-[#2c3e2b] placeholder-[#aba595] focus:border-[#8ba88f]'
                }`}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    handleAddNotNowTask();
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setShowNotNowScheduleOptions(!showNotNowScheduleOptions)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                  newNotNowDate || showNotNowScheduleOptions
                    ? isNightActive
                      ? 'bg-[#32201d] text-[#e6855e] border-[#4a322e]'
                      : 'bg-[#eef5ee] text-[#2c6e3b] border-[#c2d7c5]'
                    : isNightActive
                    ? 'bg-[#1e1412] text-[#a89284] border-[#2d1e1b]'
                    : 'bg-white text-[#7e8c7d] border-[#f1ede4]'
                }`}
                title="Attach optional date/time"
              >
                <Clock size={13} />
                <span className="hidden sm:inline">
                  {newNotNowDate ? formatScheduledDateTime(newNotNowDate, newNotNowTime) : 'Date/Time'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleAddNotNowTask}
                className={`px-4 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  isNightActive
                    ? 'bg-[#8c4627] hover:bg-[#e6855e] text-white'
                    : 'bg-[#8ba88f] hover:bg-[#58735c] text-white'
                }`}
              >
                +
              </button>
            </div>

            {/* Optional Date & Time Picker Accordion */}
            {showNotNowScheduleOptions && (
              <div className={`p-3 rounded-2xl border text-xs space-y-2.5 ${
                isNightActive ? 'bg-[#140b09] border-[#2d1e1b]' : 'bg-[#fcfbf7] border-[#f0ede4]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#7e8c7d]">
                    Optional Auto-Promote Date & Time
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNotNowScheduleOptions(false)}
                    className="text-[#aba595] hover:text-red-500 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-[#aba595]">Date</label>
                    <input
                      type="date"
                      value={newNotNowDate}
                      onChange={e => setNewNotNowDate(e.target.value)}
                      className={`p-1.5 px-3 text-xs rounded-xl border ${
                        isNightActive
                          ? 'bg-[#2a1d1b] border-[#3a2825] text-[#e3ccb8]'
                          : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                      }`}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-[#aba595]">Time (optional)</label>
                    <input
                      type="time"
                      value={newNotNowTime}
                      onChange={e => setNewNotNowTime(e.target.value)}
                      className={`p-1.5 px-3 text-xs rounded-xl border ${
                        isNightActive
                          ? 'bg-[#2a1d1b] border-[#3a2825] text-[#e3ccb8]'
                          : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleQuickSetTomorrow}
                    className={`px-2.5 py-1 text-[10.5px] font-semibold rounded-full border cursor-pointer ${
                      isNightActive
                        ? 'bg-[#2a1d1b] border-[#3a2825] text-[#e3ccb8]'
                        : 'bg-white border-[#edeae1] text-[#5a6a59] hover:bg-[#f5f2e9]'
                    }`}
                  >
                    Set for Tomorrow
                  </button>

                  {(newNotNowDate || newNotNowTime) && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewNotNowDate('');
                        setNewNotNowTime('');
                      }}
                      className="text-[10.5px] text-[#aba595] hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
