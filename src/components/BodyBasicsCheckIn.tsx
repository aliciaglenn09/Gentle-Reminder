import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Droplet, Utensils, Moon, Coffee, Eye, Activity, Wind, 
  Check, Plus, Minus, Heart, Info, X, Clock, Sparkles, 
  Sun, CloudSun, RotateCcw, ChevronDown
} from 'lucide-react';
import { AppTone } from '../types';
import { getToneHeartColor } from '../toneData';
import { isToolFavorited, toggleToolFavorite, FAVORITES_CHANGED_EVENT } from '../utils/sectionState';

export interface DailyWellnessLog {
  date: string; // YYYY-MM-DD
  waterGlasses: number;
  caffeineCups: number;
  lastMealTime?: string;
  sleepNotes?: string;
  checkedItems?: string[]; // IDs of checked items for today
  sunlightStatus?: 'yes' | 'not_yet' | 'no' | null;
}

interface BodyBasicsCheckInProps {
  isNightActive: boolean;
  appTone?: AppTone;
  dailyWellnessLog: DailyWellnessLog;
  onUpdateWellnessLog: (updates: Partial<DailyWellnessLog>) => void;
  onAddPlannerTask?: (text: string, targetList?: 'now' | 'not_now') => void;
  isPinned?: boolean;
  onTogglePin?: () => void;
  onCloseModal?: () => void;
  isModal?: boolean;
  reorderControls?: React.ReactNode;
  showTitleHeader?: boolean;
  singleItemId?: 'sunlight' | 'water' | 'meal' | 'protein' | 'sleep' | 'caffeine' | 'screens' | 'movement' | 'stress';
  hideItemHeader?: boolean;
}

const BODY_BASICS_COLLAPSED_STORAGE_KEY = 'gentle_reminder_body_basics_item_collapsed';

export default function BodyBasicsCheckIn({
  isNightActive,
  appTone = 'warm',
  dailyWellnessLog,
  onUpdateWellnessLog,
  onAddPlannerTask,
  isPinned,
  onTogglePin,
  onCloseModal,
  isModal = false,
  reorderControls,
  showTitleHeader = true,
  singleItemId,
  hideItemHeader = false,
}: BodyBasicsCheckInProps) {
  const toneHeartColor = getToneHeartColor(appTone);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // Checked items state
  const checkedItems = dailyWellnessLog.checkedItems || [];

  const toggleItemChecked = (itemId: string) => {
    const isChecked = checkedItems.includes(itemId);
    const newChecked = isChecked 
      ? checkedItems.filter(id => id !== itemId) 
      : [...checkedItems, itemId];
    onUpdateWellnessLog({ checkedItems: newChecked });
  };

  // Independent Expand/Collapse state per item
  const [collapsedItems, setCollapsedItems] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem(BODY_BASICS_COLLAPSED_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const toggleItemCollapse = (itemId: string) => {
    setCollapsedItems(prev => {
      const next = { ...prev, [itemId]: !prev[itemId] };
      try {
        localStorage.setItem(BODY_BASICS_COLLAPSED_STORAGE_KEY, JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  // Independent Favorite/Heart state per item (mirrored to My Space)
  const [favoritedItems, setFavoritedItems] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    ['sunlight', 'water', 'meal', 'protein', 'sleep', 'caffeine', 'screens', 'movement', 'stress'].forEach(id => {
      map[id] = isToolFavorited(`body-basics-${id}`);
    });
    return map;
  });

  useEffect(() => {
    const handleFavoritesChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.toolId && customEvent.detail.toolId.startsWith('body-basics-')) {
        const subId = customEvent.detail.toolId.replace('body-basics-', '');
        setFavoritedItems(prev => ({ ...prev, [subId]: customEvent.detail.isFavorited }));
      }
    };
    const handleStorageChange = () => {
      const map: Record<string, boolean> = {};
      ['sunlight', 'water', 'meal', 'protein', 'sleep', 'caffeine', 'screens', 'movement', 'stress'].forEach(id => {
        map[id] = isToolFavorited(`body-basics-${id}`);
      });
      setFavoritedItems(map);
    };
    window.addEventListener(FAVORITES_CHANGED_EVENT, handleFavoritesChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener(FAVORITES_CHANGED_EVENT, handleFavoritesChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleToggleItemFavorite = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const toolKey = `body-basics-${itemId}`;
    const next = toggleToolFavorite(toolKey);
    setFavoritedItems(prev => ({ ...prev, [itemId]: next }));
  };

  // Interactive Mini-Tools (Eye rest timer, 3-breath visualizer, Stretch guide, Quiet rest timer, Outdoor sunlight timer)
  const [activeAction, setActiveAction] = useState<'eye' | 'breath' | 'stretch' | 'rest' | 'sunlight' | null>(null);

  // Outdoor Sunlight timer state (2 mins = 120s)
  const [sunlightTimer, setSunlightTimer] = useState<number>(120);
  const [isSunlightTimerRunning, setIsSunlightTimerRunning] = useState<boolean>(false);

  // Outdoor sunlight timer effect
  useEffect(() => {
    let interval: any;
    if (isSunlightTimerRunning && sunlightTimer > 0) {
      interval = setInterval(() => setSunlightTimer(prev => prev - 1), 1000);
    } else if (isSunlightTimerRunning && sunlightTimer === 0) {
      setIsSunlightTimerRunning(false);
      onUpdateWellnessLog({ sunlightStatus: 'yes' });
      triggerActionCompletion(() => setSunlightTimer(120));
    }
    return () => clearInterval(interval);
  }, [isSunlightTimerRunning, sunlightTimer, onUpdateWellnessLog]);

  // Eye rest timer state (20s)
  const [eyeTimer, setEyeTimer] = useState<number>(20);
  const [isEyeTimerRunning, setIsEyeTimerRunning] = useState<boolean>(false);

  // 3-Breath guide state
  const [breathCount, setBreathCount] = useState<number>(0);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');

  // Stretch guide state
  const [stretchStep, setStretchStep] = useState<number>(0);

  // Quiet Rest timer state (5 mins = 300s)
  const [restTimer, setRestTimer] = useState<number>(300);
  const [isRestTimerRunning, setIsRestTimerRunning] = useState<boolean>(false);

  // Auto-close notice state for activity completion
  const [actionFinishedNotice, setActionFinishedNotice] = useState<boolean>(false);

  // Map for item-specific "Why this helps" toggles
  const [expandedWhyHelps, setExpandedWhyHelps] = useState<Record<string, boolean>>({});

  const toggleWhyHelps = (key: string) => {
    setExpandedWhyHelps(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Added notification
  const [snackAddedNotice, setSnackAddedNotice] = useState<boolean>(false);
  const [addedNoticeText, setAddedNoticeText] = useState<string>('');

  const triggerActionCompletion = (resetFn?: () => void) => {
    setActionFinishedNotice(true);
    setTimeout(() => {
      setActionFinishedNotice(false);
      setActiveAction(null);
      if (resetFn) resetFn();
    }, 2800);
  };

  // Eye rest timer effect
  useEffect(() => {
    let interval: any;
    if (isEyeTimerRunning && eyeTimer > 0) {
      interval = setInterval(() => setEyeTimer(prev => prev - 1), 1000);
    } else if (isEyeTimerRunning && eyeTimer === 0) {
      setIsEyeTimerRunning(false);
      triggerActionCompletion(() => setEyeTimer(20));
    }
    return () => clearInterval(interval);
  }, [isEyeTimerRunning, eyeTimer]);

  // Rest timer effect
  useEffect(() => {
    let interval: any;
    if (isRestTimerRunning && restTimer > 0) {
      interval = setInterval(() => setRestTimer(prev => prev - 1), 1000);
    } else if (isRestTimerRunning && restTimer === 0) {
      setIsRestTimerRunning(false);
      triggerActionCompletion(() => setRestTimer(300));
    }
    return () => clearInterval(interval);
  }, [isRestTimerRunning, restTimer]);

  // Breathing phase animation loop
  useEffect(() => {
    let interval: any;
    if (activeAction === 'breath' && breathCount < 3 && !actionFinishedNotice) {
      interval = setInterval(() => {
        setBreathPhase(prev => {
          if (prev === 'inhale') return 'hold';
          if (prev === 'hold') return 'exhale';
          // exhale finished -> next breath
          setBreathCount(c => {
            const next = c + 1;
            if (next >= 3) {
              triggerActionCompletion(() => {
                setBreathCount(0);
                setBreathPhase('inhale');
              });
            }
            return next;
          });
          return 'inhale';
        });
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [activeAction, breathCount, actionFinishedNotice]);

  const handleLogWater = (delta: number) => {
    const next = Math.max(0, (dailyWellnessLog.waterGlasses || 0) + delta);
    onUpdateWellnessLog({ waterGlasses: next });
  };

  const handleLogCaffeine = (delta: number) => {
    const next = Math.max(0, (dailyWellnessLog.caffeineCups || 0) + delta);
    onUpdateWellnessLog({ caffeineCups: next });
  };

  // Track temporary "just added" flash state (2.5 seconds)
  const [justAddedTaskKey, setJustAddedTaskKey] = useState<string | null>(null);

  // Track tasks added today
  const remindersPersistedKey = `gentle_reminder_body_basics_reminders_${dailyWellnessLog.date || 'today'}`;
  const [persistedAddedTasks, setPersistedAddedTasks] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem(`gentle_reminder_body_basics_reminders_${dailyWellnessLog.date || 'today'}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const handleTriggerTaskAdd = (key: string, taskTitle: string, targetList: 'now' | 'not_now' = 'now') => {
    if (persistedAddedTasks[key]) {
      setAddedNoticeText(`"${taskTitle}" is already on your list.`);
      setSnackAddedNotice(true);
      setTimeout(() => setSnackAddedNotice(false), 2500);
      return;
    }
    if (onAddPlannerTask) {
      onAddPlannerTask(taskTitle, targetList);
    }
    const destinationName = targetList === 'now' ? 'Worth Doing' : 'Not Now';
    setAddedNoticeText(`Added "${taskTitle}" to ${destinationName}!`);
    setSnackAddedNotice(true);
    setTimeout(() => setSnackAddedNotice(false), 3000);

    // Trigger immediate button confirmation state
    setJustAddedTaskKey(key);
    setTimeout(() => {
      setJustAddedTaskKey(current => (current === key ? null : current));
    }, 2500);

    // Persist confirmation style for today
    setPersistedAddedTasks(prev => {
      const next = { ...prev, [key]: true };
      try {
        localStorage.setItem(remindersPersistedKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleAddSnackTask = () => {
    handleTriggerTaskAdd('snack', 'Grab a nourishing snack or water break', 'now');
  };

  const handleAddFoodTask = () => {
    handleTriggerTaskAdd('protein', 'Have protein or substantial food', 'now');
  };

  const stretches = [
    { title: 'Shoulder Rolls', desc: 'Roll your shoulders backward 5 times in slow, continuous circles.' },
    { title: 'Gentle Neck Release', desc: 'Tilt your left ear gently toward your left shoulder for 10 seconds, then repeat on the right.' },
    { title: 'Seated Reach', desc: 'Interlace your fingers, reach your arms straight up, and take a long, deep breath.' }
  ];

  const formatSeconds = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const waterCount = dailyWellnessLog.waterGlasses || 0;
  const caffeineCount = dailyWellnessLog.caffeineCups || 0;

  // Base button styles for pale/light cards with dark, crisp readable text and specific accent tints
  const baseBtnClass = "px-3 py-1.5 text-xs font-bold rounded-xl border active:scale-[0.98] transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-3xs";
  
  // Mint / Sage Accent (Reference for correct contrast, e.g. Finish Rest ✓, Short stretch, + Cup, Add to Now)
  const mintBtnClass = `${baseBtnClass} bg-emerald-50 hover:bg-emerald-100 border-emerald-200/90 text-emerald-950`;
  const mintIconBtnClass = "p-1.5 rounded-lg border bg-emerald-50 hover:bg-emerald-100 border-emerald-200/90 text-emerald-950 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center shadow-3xs";

  // Coral / Peach Accent (Set snack reminder, Set food reminder)
  const coralBtnClass = `${baseBtnClass} bg-rose-50 hover:bg-rose-100 border-rose-200/90 text-rose-950`;

  // Lavender / Violet Accent (5-min quiet rest, 3 deep breaths, Start 5m Rest)
  const lavenderBtnClass = `${baseBtnClass} bg-purple-50 hover:bg-purple-100 border-purple-200/90 text-purple-950`;

  // Amber / Sun Accent (Step outside for a moment, Start 2m Pause) - lightened pale sun tint with high contrast
  const amberBtnClass = `${baseBtnClass} bg-amber-50 hover:bg-amber-100 border-amber-200/90 text-amber-950`;
  const amberIconBtnClass = "p-1.5 rounded-lg border bg-amber-50 hover:bg-amber-100 border-amber-200/90 text-amber-950 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center shadow-3xs";

  // Sky / Water Accent (+ Glass, water stepper) - pale blue fill with dark readable text
  const skyBtnClass = `${baseBtnClass} bg-sky-50 hover:bg-sky-100 border-sky-200/90 text-sky-950`;
  const skyIconBtnClass = "p-1.5 rounded-lg border bg-sky-50 hover:bg-sky-100 border-sky-200/90 text-sky-950 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center shadow-3xs";

  // Pale Outlined / Sand Accent (Add to Not Now, Pause buttons) - pale outlined style with dark readable text
  const sandBtnClass = `${baseBtnClass} bg-white hover:bg-[#f6f4ee] border-[#d8d2c4] text-[#2c3e2b]`;

  // Teal / Eye Accent (Reference for correct contrast, e.g. 20s eye rest, Start 20s)
  const tealBtnClass = `${baseBtnClass} bg-teal-50 hover:bg-teal-100 border-teal-200/90 text-teal-950`;

  return (
    <div 
      className="space-y-2 select-none"
      id="body-basics-checkin-wrapper"
    >
      {/* Separate Header Row: Left (Icon + Small-caps title), Right (Chevron, Heart, Reorder) */}
      {showTitleHeader && !singleItemId && (
        <div className="flex justify-between items-center px-1 select-none" id="body-basics-header">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <div className="shrink-0 flex items-center justify-center">
              <Activity size={13} className="text-[#2c6e3b] dark:text-[#8ba88f]" />
            </div>
            <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase text-[#7e8c7d] dark:text-[#fceee0] truncate">
              Body Basics Check-In
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* 1. Expand/Collapse Chevron */}
            <button
              type="button"
              onClick={() => setIsExpanded(prev => !prev)}
              className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
              title={isExpanded ? "Collapse Body Basics" : "Expand Body Basics"}
              aria-label={isExpanded ? "Collapse Body Basics" : "Expand Body Basics"}
              id="btn-toggle-expand-body-basics"
            >
              <ChevronDown
                size={13}
                strokeWidth={2.2}
                className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
              />
            </button>

            {/* 2. Heart icon (Mirror to My Space) */}
            {onTogglePin && (
              <button
                type="button"
                onClick={onTogglePin}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center transition-all"
                title={isPinned ? 'Unmirror Body Basics from My Space' : 'Heart & Mirror Body Basics to My Space'}
                aria-label={isPinned ? 'Unmirror Body Basics from My Space' : 'Heart & Mirror Body Basics to My Space'}
                id="btn-pin-body-basics"
              >
                <Heart
                  size={14}
                  style={
                    isPinned
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>
            )}

            {/* 3. Reorder Controls */}
            {reorderControls}

            {/* Modal Close Button */}
            {isModal && onCloseModal && (
              <button
                type="button"
                onClick={onCloseModal}
                className="p-1 hover:bg-gray-100 dark:hover:bg-[#2d1e1b] text-gray-400 rounded-full transition-colors cursor-pointer flex items-center justify-center"
                id="btn-close-body-basics-modal"
                title="Close Body Basics"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content Box (White content card below header row) */}
      <AnimatePresence initial={false}>
        {(!showTitleHeader || isExpanded) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div 
              className={!singleItemId ? `rounded-3xl border p-5 sm:p-6 transition-all relative ${
                isNightActive 
                  ? 'bg-[#1a1210] border-[#3a2825] text-[#e3ccb8]' 
                  : 'bg-[#faf9f5] border-[#edeae1] text-[#2c3e2b] shadow-3xs'
              }` : 'space-y-2'}
              id={!singleItemId ? "body-basics-card-content" : `body-basics-single-${singleItemId}`}
            >
              {/* Description inside top of the card */}
              {!singleItemId && (
                <div className="pb-3.5 border-b border-dashed border-[#edeae1]/60 dark:border-[#3a2825]/60">
                  <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed max-w-lg">
                    When something feels physically off (foggy, tired, tense, or irritable), check the simple basics first. No diagnoses — just gentle care.
                  </p>
                </div>
              )}

              {/* Notification Toast */}
              {snackAddedNotice && (
                <div className="my-2 p-2.5 bg-[#eef5ee] dark:bg-[#1f2d20] border border-[#d2e4d2] dark:border-[#2e4530] rounded-xl text-xs font-bold text-[#2c6e3b] dark:text-[#8ba88f] flex items-center justify-between shadow-3xs">
                  <span>{addedNoticeText || 'Added item to Worth Doing!'}</span>
                  <Check size={14} />
                </div>
              )}

      {/* Checklist of Body Basics & Environment */}
      <div className={!singleItemId ? "space-y-4 my-4" : "space-y-2"}>
        {/* =========================================================
            ITEM 1: Sunlight & Outdoors
           ========================================================= */}
        {(!singleItemId || singleItemId === 'sunlight') && (
        <div className="space-y-1.5" id="item-container-sunlight">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sun size={14} className="text-amber-500 shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Sunlight & Outdoors
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {dailyWellnessLog.sunlightStatus && (
                <button
                  type="button"
                  onClick={() => onUpdateWellnessLog({ sunlightStatus: null })}
                  className="text-[10.5px] text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] flex items-center gap-1 cursor-pointer mr-1"
                  title="Reset response"
                  id="btn-reset-body-sunlight"
                >
                  <RotateCcw size={11} />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}

              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('sunlight', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['sunlight'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Sunlight to My Space"
                id="btn-favorite-item-sunlight"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['sunlight']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('sunlight')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['sunlight'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Sunlight"
                id="btn-collapse-item-sunlight"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['sunlight'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['sunlight']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-sunlight"
                >
                  {/* Top of Box: Question */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      Have you been outside or gotten any sunlight today?
                    </p>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('sunlight')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-sunlight-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['sunlight'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['sunlight'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed space-y-1">
                          <div className="font-bold flex items-center gap-1.5 text-amber-950 dark:text-amber-100">
                            <Sun size={12} className="text-amber-600 dark:text-amber-400" />
                            <span>Light & Circadian Rhythm</span>
                          </div>
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Light exposure to the eyes helps regulate your body's internal clock (circadian rhythm), making it easier to feel alert during the day and sleepy at night.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Response Options */}
                  <div className="grid grid-cols-3 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateWellnessLog({ sunlightStatus: 'yes' });
                      }}
                      className={`py-1.5 px-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        dailyWellnessLog.sunlightStatus === 'yes'
                          ? 'bg-amber-100/90 dark:bg-amber-950/80 border-amber-400 dark:border-amber-700 text-amber-900 dark:text-amber-200 ring-1 ring-amber-400/40'
                          : isNightActive
                          ? 'bg-[#1a1210] border-[#3a2825] text-[#e3ccb8] hover:border-amber-700/60'
                          : 'bg-[#faf9f5] border-[#edeae1] text-[#2c3e2b] hover:border-amber-300'
                      }`}
                      id="btn-body-sunlight-yes"
                    >
                      <Sun size={13} className="text-amber-500" />
                      <span>Yes</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpdateWellnessLog({ sunlightStatus: 'not_yet' })}
                      className={`py-1.5 px-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        dailyWellnessLog.sunlightStatus === 'not_yet'
                          ? 'bg-emerald-100/90 dark:bg-emerald-950/80 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-400/40'
                          : isNightActive
                          ? 'bg-[#1a1210] border-[#3a2825] text-[#e3ccb8] hover:border-emerald-700/60'
                          : 'bg-[#faf9f5] border-[#edeae1] text-[#2c3e2b] hover:border-emerald-300'
                      }`}
                      id="btn-body-sunlight-not-yet"
                    >
                      <Clock size={13} className="text-emerald-600" />
                      <span>Not yet</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpdateWellnessLog({ sunlightStatus: 'no' })}
                      className={`py-1.5 px-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        dailyWellnessLog.sunlightStatus === 'no'
                          ? 'bg-blue-100/90 dark:bg-blue-950/80 border-blue-400 dark:border-blue-700 text-blue-900 dark:text-blue-200 ring-1 ring-blue-400/40'
                          : isNightActive
                          ? 'bg-[#1a1210] border-[#3a2825] text-[#e3ccb8] hover:border-blue-700/60'
                          : 'bg-[#faf9f5] border-[#edeae1] text-[#2c3e2b] hover:border-blue-300'
                      }`}
                      id="btn-body-sunlight-no"
                    >
                      <CloudSun size={13} className="text-blue-500" />
                      <span>No</span>
                    </button>
                  </div>

                  {/* Feedback Note */}
                  {dailyWellnessLog.sunlightStatus === 'yes' && (
                    <p className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/50 p-2.5 rounded-xl border border-emerald-200/60 dark:border-emerald-900/40 leading-relaxed font-medium">
                      ✓ Glad you were able to step outside or catch some sunlight today. Natural light supports gentle mental clarity.
                    </p>
                  )}

                  {(dailyWellnessLog.sunlightStatus === 'not_yet' || dailyWellnessLog.sunlightStatus === 'no') && (
                    <p className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50/60 dark:bg-amber-950/30 p-2.5 rounded-xl border border-amber-200/60 dark:border-amber-900/40 leading-relaxed">
                      Even a few minutes on a porch, opening a window, or looking out at the sky counts. No pressure, no guilt — completely okay if indoors is where you need to be today.
                    </p>
                  )}

                  {/* Right-Aligned Action Buttons at Bottom */}
                  <div className="flex justify-end items-center gap-2 pt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => { setActiveAction('sunlight'); setSunlightTimer(120); setIsSunlightTimerRunning(true); }}
                      className={amberBtnClass}
                      id="btn-action-step-outside"
                    >
                      <Sun size={13} className="text-amber-700" />
                      <span>Step outside for a moment</span>
                    </button>

                    {onAddPlannerTask && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleTriggerTaskAdd('sunlight-now', 'Step outside or by a window for 2 minutes', 'now')}
                          className={
                            justAddedTaskKey === 'sunlight-now'
                              ? "px-3 py-1.5 text-xs font-extrabold rounded-xl border bg-emerald-100/95 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 shadow-3xs inline-flex items-center gap-1.5 transition-all"
                              : persistedAddedTasks['sunlight-now']
                              ? "px-3 py-1.5 text-xs font-semibold rounded-xl border bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/70 dark:border-emerald-900/40 text-emerald-900/90 dark:text-emerald-300/90 hover:bg-emerald-100/50 shadow-3xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                              : mintBtnClass
                          }
                          id="btn-action-sunlight-add-now"
                          title="Add to Now"
                        >
                          {justAddedTaskKey === 'sunlight-now' ? (
                            <>
                              <Check size={13} strokeWidth={2.5} className="text-emerald-700 dark:text-emerald-400" />
                              <span>Added to Worth Doing ✓</span>
                            </>
                          ) : persistedAddedTasks['sunlight-now'] ? (
                            <>
                              <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                              <span>In Worth Doing ✓</span>
                            </>
                          ) : (
                            <>
                              <Plus size={13} className="text-emerald-700" />
                              <span>Add to Now</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleTriggerTaskAdd('sunlight-not-now', 'Step outside or by a window for 2 minutes', 'not_now')}
                          className={
                            justAddedTaskKey === 'sunlight-not-now'
                              ? "px-3 py-1.5 text-xs font-extrabold rounded-xl border bg-emerald-100/95 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 shadow-3xs inline-flex items-center gap-1.5 transition-all"
                              : persistedAddedTasks['sunlight-not-now']
                              ? "px-3 py-1.5 text-xs font-semibold rounded-xl border bg-neutral-50/80 dark:bg-neutral-900/40 border-neutral-200/70 dark:border-neutral-800/60 text-neutral-800 dark:text-neutral-300 hover:bg-neutral-100/50 shadow-3xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                              : sandBtnClass
                          }
                          id="btn-action-sunlight-add-not-now"
                          title="Add to Not Now"
                        >
                          {justAddedTaskKey === 'sunlight-not-now' ? (
                            <>
                              <Check size={13} strokeWidth={2.5} className="text-emerald-700 dark:text-emerald-400" />
                              <span>Added to Not Now ✓</span>
                            </>
                          ) : persistedAddedTasks['sunlight-not-now'] ? (
                            <>
                              <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                              <span>In Not Now ✓</span>
                            </>
                          ) : (
                            <>
                              <Clock size={12} className="text-[#5a6a59]" />
                              <span>Add to Not Now</span>
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* =========================================================
            ITEM 2: Water Intake (Consolidated Tracker)
           ========================================================= */}
        {(!singleItemId || singleItemId === 'water') && (
        <div className="space-y-1.5" id="item-container-water">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Droplet size={14} className="text-blue-500 shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Water Intake
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('water', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['water'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Water Intake to My Space"
                id="btn-favorite-item-water"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['water']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('water')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['water'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Water Intake"
                id="btn-collapse-item-water"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['water'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['water']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-water"
                >
                  {/* Top of Box: Question + Running Tally on right */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      Have you had water recently?
                    </p>
                    <span className="text-[10px] text-sky-950 font-bold bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200/80 shrink-0 whitespace-nowrap">
                      {waterCount} logged today
                    </span>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('water')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-water-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['water'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['water'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Even mild dehydration can make it harder to focus and can affect mood and energy. A glass of water is a small, easy reset.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right-Aligned Stepper: Compact side-by-side controls (same style as reorder chevron pairing) */}
                  <div className="flex justify-end items-center pt-1">
                    <div 
                      className="flex items-center gap-0.5 bg-[#fbfaf5] dark:bg-[#1e1412] border border-[#edeae1] dark:border-[#2d1e1b] rounded-full px-1.5 py-0.5 shadow-2xs shrink-0"
                      id="stepper-water"
                    >
                      <button
                        type="button"
                        onClick={() => handleLogWater(-1)}
                        disabled={waterCount === 0}
                        className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
                        title="Decrease water count"
                        aria-label="Decrease water count"
                        id="btn-decrement-water"
                      >
                        <Minus size={12} strokeWidth={2.2} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLogWater(1)}
                        className="py-0.5 px-2 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-sky-950 dark:text-sky-200 hover:text-sky-900 transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
                        title="Add glass of water"
                        aria-label="Add glass of water"
                        id="btn-increment-water"
                      >
                        <Plus size={12} strokeWidth={2.2} className="text-sky-700 dark:text-sky-400" />
                        <span>+ Glass</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* =========================================================
            ITEM 3: Last Meal / Snack
           ========================================================= */}
        {(!singleItemId || singleItemId === 'meal') && (
        <div className="space-y-1.5" id="item-container-meal">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Utensils size={14} className="text-[#c27052] shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Last Meal / Snack
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('meal', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['meal'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Last Meal to My Space"
                id="btn-favorite-item-meal"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['meal']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('meal')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['meal'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Last Meal"
                id="btn-collapse-item-meal"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['meal'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['meal']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-meal"
                >
                  {/* Top of Box: Question */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      When did you last eat something nourishing?
                    </p>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('meal')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-meal-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['meal'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['meal'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Going a long stretch without eating can affect focus, mood, and energy — sometimes what feels like restlessness or irritability is just your body asking for fuel.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right-Aligned Action Button at Bottom */}
                  <div className="flex justify-end items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleAddSnackTask}
                      disabled={Boolean(persistedAddedTasks['snack'] && justAddedTaskKey !== 'snack')}
                      className={
                        justAddedTaskKey === 'snack'
                          ? "px-3 py-1.5 text-xs font-extrabold rounded-xl border bg-emerald-100/95 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 shadow-3xs inline-flex items-center gap-1.5 transition-all"
                          : persistedAddedTasks['snack']
                          ? "px-3 py-1.5 text-xs font-semibold rounded-xl border bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/70 dark:border-emerald-900/40 text-emerald-900/90 dark:text-emerald-300/90 opacity-80 shadow-3xs inline-flex items-center gap-1.5 transition-all cursor-default"
                          : coralBtnClass
                      }
                      id="btn-action-snack"
                    >
                      {justAddedTaskKey === 'snack' ? (
                        <>
                          <Check size={13} strokeWidth={2.5} className="text-emerald-700 dark:text-emerald-400" />
                          <span>Added to Worth Doing ✓</span>
                        </>
                      ) : persistedAddedTasks['snack'] ? (
                        <>
                          <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                          <span>Snack reminder added ✓</span>
                        </>
                      ) : (
                        <>
                          <Utensils size={13} className="text-rose-700" />
                          <span>Set snack reminder</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* =========================================================
            ITEM 4: Protein & Nourishing Food
           ========================================================= */}
        {(!singleItemId || singleItemId === 'protein') && (
        <div className="space-y-1.5" id="item-container-protein">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Utensils size={14} className="text-amber-700 dark:text-amber-400 shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Protein & Nourishing Food
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('protein', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['protein'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Protein to My Space"
                id="btn-favorite-item-protein"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['protein']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('protein')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['protein'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Protein"
                id="btn-collapse-item-protein"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['protein'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['protein']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-protein"
                >
                  {/* Top of Box: Question */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      Have you had any protein or substantial food today?
                    </p>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('protein')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-protein-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['protein'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['protein'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Protein and more substantial food tend to keep energy steadier over time compared to something light or sugary — worth noticing what feels different depending on what you've eaten.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right-Aligned Action Button at Bottom */}
                  <div className="flex justify-end items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleAddFoodTask}
                      className={
                        justAddedTaskKey === 'protein'
                          ? "px-3 py-1.5 text-xs font-extrabold rounded-xl border bg-emerald-100/95 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200 shadow-3xs inline-flex items-center gap-1.5 transition-all"
                          : persistedAddedTasks['protein']
                          ? "px-3 py-1.5 text-xs font-semibold rounded-xl border bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/70 dark:border-emerald-900/40 text-emerald-900/90 dark:text-emerald-300/90 hover:bg-emerald-100/50 shadow-3xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                          : coralBtnClass
                      }
                      id="btn-action-protein"
                    >
                      {justAddedTaskKey === 'protein' ? (
                        <>
                          <Check size={13} strokeWidth={2.5} className="text-emerald-700 dark:text-emerald-400" />
                          <span>Added to Worth Doing ✓</span>
                        </>
                      ) : persistedAddedTasks['protein'] ? (
                        <>
                          <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                          <span>Food reminder added ✓</span>
                        </>
                      ) : (
                        <>
                          <Utensils size={13} className="text-rose-700" />
                          <span>Set food reminder</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* =========================================================
            ITEM 5: Sleep & Quiet Rest
           ========================================================= */}
        {(!singleItemId || singleItemId === 'sleep') && (
        <div className="space-y-1.5" id="item-container-sleep">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Moon size={14} className="text-[#7d5bb5] shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Sleep & Quiet Rest
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('sleep', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['sleep'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Sleep to My Space"
                id="btn-favorite-item-sleep"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['sleep']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('sleep')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['sleep'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Sleep"
                id="btn-collapse-item-sleep"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['sleep'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['sleep']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-sleep"
                >
                  {/* Top of Box: Question */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      How did you sleep last night, or have you had a moment to lie back?
                    </p>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('sleep')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-sleep-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['sleep'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['sleep'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Sleep affects focus, mood regulation, and how much bandwidth you have for the day. Noticing your sleep patterns can help you understand rougher days.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right-Aligned Action Button at Bottom */}
                  <div className="flex justify-end items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setActiveAction('rest'); setRestTimer(300); }}
                      className={lavenderBtnClass}
                      id="btn-action-rest"
                    >
                      <Moon size={13} className="text-purple-600 dark:text-purple-400" />
                      <span>5-min quiet rest</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* =========================================================
            ITEM 6: Caffeine Intake (Consolidated Tracker)
           ========================================================= */}
        {(!singleItemId || singleItemId === 'caffeine') && (
        <div className="space-y-1.5" id="item-container-caffeine">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Coffee size={14} className="text-amber-600 shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Caffeine Intake
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('caffeine', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['caffeine'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Caffeine to My Space"
                id="btn-favorite-item-caffeine"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['caffeine']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('caffeine')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['caffeine'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Caffeine"
                id="btn-collapse-item-caffeine"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['caffeine'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['caffeine']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-caffeine"
                >
                  {/* Top of Box: Question + Running Tally on right */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      How much caffeine or coffee have you had today?
                    </p>
                    <span className="text-[10px] text-emerald-950 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/80 shrink-0 whitespace-nowrap">
                      {caffeineCount} logged today
                    </span>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('caffeine')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-caffeine-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['caffeine'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['caffeine'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Caffeine can boost focus short-term but too much, or too late in the day, can affect sleep and sometimes increase restlessness or anxiety. Just something worth being aware of.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right-Aligned Stepper & Action Buttons at Bottom */}
                  <div className="flex justify-end items-center gap-2 pt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleLogCaffeine(-1)}
                      disabled={caffeineCount === 0}
                      className={mintIconBtnClass}
                      title="Decrease caffeine count"
                      id="btn-decrement-caffeine"
                    >
                      <Minus size={12} />
                    </button>

                    <span className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] px-1">
                      {caffeineCount} cup{caffeineCount === 1 ? '' : 's'}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleLogCaffeine(1)}
                      className={mintBtnClass}
                      id="btn-increment-caffeine"
                    >
                      <Plus size={13} className="text-emerald-700" />
                      <span>+ Cup</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* =========================================================
            ITEM 7: Screen Time & Eye Strain
           ========================================================= */}
        {(!singleItemId || singleItemId === 'screens') && (
        <div className="space-y-1.5" id="item-container-screens">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Eye size={14} className="text-teal-600 dark:text-teal-400 shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Screen Time & Eye Strain
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('screens', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['screens'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Screen Time to My Space"
                id="btn-favorite-item-screens"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['screens']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('screens')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['screens'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Screens"
                id="btn-collapse-item-screens"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['screens'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['screens']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-screens"
                >
                  {/* Top of Box: Question */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      Have your eyes been staring at bright screens for a while?
                    </p>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('screens')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-screens-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['screens'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['screens'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Extended screen time without breaks can contribute to eye strain, mental fatigue, and can make it harder to transition to other tasks. Short breaks can help reset focus.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right-Aligned Action Button at Bottom */}
                  <div className="flex justify-end items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setActiveAction('eye'); setEyeTimer(20); setIsEyeTimerRunning(true); }}
                      className={tealBtnClass}
                      id="btn-action-eye-rest"
                    >
                      <Eye size={13} className="text-teal-600 dark:text-teal-400" />
                      <span>20s eye rest</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* =========================================================
            ITEM 8: Time Spent Stationary & Movement
           ========================================================= */}
        {(!singleItemId || singleItemId === 'movement') && (
        <div className="space-y-1.5" id="item-container-movement">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Activity size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Time Spent Stationary & Movement
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('movement', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['movement'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Movement to My Space"
                id="btn-favorite-item-movement"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['movement']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('movement')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['movement'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Movement"
                id="btn-collapse-item-movement"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['movement'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['movement']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-movement"
                >
                  {/* Top of Box: Question */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      Have you been sitting or frozen in one position for long?
                    </p>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('movement')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-movement-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['movement'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['movement'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Movement — even brief — can help with focus and energy, especially after long stretches of sitting still. It doesn't need to be exercise, just a change in position or a short walk.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right-Aligned Action Button at Bottom */}
                  <div className="flex justify-end items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setActiveAction('stretch'); setStretchStep(0); }}
                      className={mintBtnClass}
                      id="btn-action-stretch"
                    >
                      <Activity size={13} className="text-emerald-600 dark:text-emerald-400" />
                      <span>Short stretch</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* =========================================================
            ITEM 9: Stress, Environment & Overstimulation
           ========================================================= */}
        {(!singleItemId || singleItemId === 'stress') && (
        <div className="space-y-1.5" id="item-container-stress">
          {/* Header Row: Icon + Full Small-caps Label | Actions (Heart + Chevron) */}
          {!hideItemHeader && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Wind size={14} className="text-purple-600 dark:text-purple-400 shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#7e8c7d] dark:text-[#fceee0] whitespace-normal">
                Stress / Environment / Overstimulation
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => handleToggleItemFavorite('stress', e)}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer flex items-center justify-center"
                title={favoritedItems['stress'] ? "Unmirror from My Space" : "Mirror to My Space"}
                aria-label="Mirror Stress to My Space"
                id="btn-favorite-item-stress"
              >
                <Heart
                  size={14}
                  style={
                    favoritedItems['stress']
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => toggleItemCollapse('stress')}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={collapsedItems['stress'] ? "Expand section" : "Collapse section"}
                aria-label="Toggle expand/collapse Stress"
                id="btn-collapse-item-stress"
              >
                <ChevronDown size={14} className={`transition-transform duration-200 ${collapsedItems['stress'] ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>
          )}

          {/* Expandable Content Box */}
          <AnimatePresence initial={false}>
            {(hideItemHeader || !collapsedItems['stress']) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                    isNightActive 
                      ? 'bg-[#221714] border-[#3a2825] text-[#e3ccb8]' 
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs'
                  }`}
                  id="item-card-stress"
                >
                  {/* Top of Box: Question */}
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                      Is your environment noisy, bright, or high-pressure right now?
                    </p>
                  </div>

                  {/* "Why this helps" link */}
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleWhyHelps('stress')}
                      className="text-[11px] font-semibold text-[#8ba88f] hover:text-[#2c6e3b] dark:text-[#8ba88f] dark:hover:text-[#a8c9ac] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      id="btn-stress-why-helps-toggle"
                    >
                      <Sparkles size={11} className="text-amber-500" />
                      <span>Why this helps</span>
                      <ChevronDown size={11} className={`transition-transform ${expandedWhyHelps['stress'] ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedWhyHelps['stress'] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                          <p className="text-[#5c4a28] dark:text-[#f2deb8]">
                            Your surroundings affect how your brain and body feel — noise, harsh lighting, or a high-pressure moment can all add to overwhelm without you necessarily noticing why. Naming it can help.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Right-Aligned Action Button at Bottom */}
                  <div className="flex justify-end items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setActiveAction('breath'); setBreathCount(0); setBreathPhase('inhale'); }}
                      className={lavenderBtnClass}
                      id="btn-action-breath"
                    >
                      <Wind size={13} className="text-purple-600 dark:text-purple-400" />
                      <span>3 deep breaths</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}
      </div>

              {/* Quiet Disclaimer Note at Bottom */}
              {!singleItemId && (
                <div className="pt-3.5 mt-4 border-t border-[#edeae1] dark:border-[#3a2825] flex items-start gap-2 text-xs leading-relaxed text-[#2c3e2b] dark:text-[#f4e2c6] font-medium" id="body-basics-disclaimer">
                  <Info size={15} className="shrink-0 mt-0.5 text-[#2c6e3b] dark:text-[#8ba88f]" />
                  <span>
                    If something feels off often, or gets worse, it's worth checking with a doctor — this tool is just a gentle nudge to check the basics, not medical advice.
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-screen Modal Overlay for Timed Guided Exercises */}
      <AnimatePresence>
        {activeAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            onClick={() => setActiveAction(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md p-6 rounded-3xl border border-[#edeae1] shadow-2xl space-y-4 relative overflow-hidden bg-[#fbfaf5] text-[#2c3e2b]"
            >
              {actionFinishedNotice ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center py-8 px-5 space-y-3 rounded-2xl border shadow-xs bg-[#e8f2ea] border-[#c0d8c4] text-[#1b3820]"
                >
                  <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-[#d2e6d5] border border-[#a3cca8] text-[#1b3820]">
                    <Sparkles size={22} />
                  </div>
                  <h4 className="text-base font-extrabold tracking-tight text-[#1b3820]">
                    Nicely done — return to what feels comfortable.
                  </h4>
                  <p className="text-xs font-medium text-[#385c3f]">
                    Closing gently...
                  </p>
                </motion.div>
              ) : (
                <>
                  <div className="flex justify-between items-center pb-2 border-b border-[#edeae1]">
                    <span className="text-xs font-extrabold flex items-center gap-2 text-[#2c6e3b]">
                      {activeAction === 'eye' && <Eye size={16} className="text-teal-700" />}
                      {activeAction === 'breath' && <Wind size={16} className="text-purple-700" />}
                      {activeAction === 'stretch' && <Activity size={16} className="text-emerald-700" />}
                      {activeAction === 'rest' && <Clock size={16} className="text-purple-700" />}
                      {activeAction === 'sunlight' && <Sun size={16} className="text-amber-600" />}
                      {activeAction === 'eye' && '20-20-20 Eye Rest Guide'}
                      {activeAction === 'breath' && '3 Grounding Breaths'}
                      {activeAction === 'stretch' && '1-Minute Gentle Stretch'}
                      {activeAction === 'rest' && 'Quiet Pause Timer'}
                      {activeAction === 'sunlight' && '2-Minute Outdoor Breather'}
                    </span>
                    <button
                      onClick={() => setActiveAction(null)}
                      className="p-1.5 rounded-full hover:bg-neutral-500/10 text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer"
                      aria-label="Close modal"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* 20-20-20 Eye Rest */}
                  {activeAction === 'eye' && (
                    <div className="text-center space-y-5 py-4">
                      <p className="text-xs text-[#5a6a59] leading-relaxed max-w-xs mx-auto">
                        Look away from your screen at an object roughly 20 feet away for 20 seconds. Calming tones minimize eye fatigue.
                      </p>
                      <div className="text-5xl font-extrabold text-[#2c3e2b] font-mono tracking-wider">
                        {eyeTimer}s
                      </div>
                      <div className="flex justify-center gap-2 flex-wrap pt-2">
                        {!isEyeTimerRunning ? (
                          <button
                            onClick={() => setIsEyeTimerRunning(true)}
                            className={tealBtnClass}
                          >
                            <Eye size={13} className="text-teal-700" />
                            <span>Start 20s</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => setIsEyeTimerRunning(false)}
                            className={sandBtnClass}
                          >
                            <span>Pause</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setIsEyeTimerRunning(false);
                            triggerActionCompletion(() => setEyeTimer(20));
                          }}
                          className={mintBtnClass}
                        >
                          <Check size={13} className="text-emerald-700" />
                          <span>Finish Eye Rest ✓</span>
                        </button>
                        <button
                          onClick={() => { setEyeTimer(20); setIsEyeTimerRunning(false); }}
                          className="px-3 py-1.5 text-xs font-semibold rounded-xl text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-neutral-100/60 cursor-pointer transition-colors"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 3 Grounding Breaths */}
                  {activeAction === 'breath' && (
                    <div className="text-center space-y-5 py-4">
                      <p className="text-xs font-medium text-[#5a6a59]">
                        Breath {Math.min(3, breathCount + 1)} of 3
                      </p>
                      <motion.div 
                        animate={{ scale: breathPhase === 'inhale' ? 1.3 : breathPhase === 'hold' ? 1.3 : 1 }}
                        transition={{ duration: 3.5, ease: 'easeInOut' }}
                        className="w-24 h-24 rounded-full bg-purple-50 border-2 border-purple-200 mx-auto flex items-center justify-center text-xs font-bold text-purple-950 uppercase tracking-wider shadow-inner"
                      >
                        {breathPhase}
                      </motion.div>
                      <div className="flex justify-center items-center gap-2 pt-2">
                        <button
                          onClick={() => {
                            setBreathCount(3);
                            triggerActionCompletion(() => {
                              setBreathCount(0);
                              setBreathPhase('inhale');
                            });
                          }}
                          className={lavenderBtnClass}
                        >
                          <Check size={14} className="text-purple-700" />
                          <span>Complete 3 Breaths</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Stretch Guide */}
                  {activeAction === 'stretch' && (
                    <div className="space-y-4 py-2">
                      <div className="p-4 bg-[#f8fbf8] rounded-2xl border border-[#cde2cf] space-y-2 shadow-3xs">
                        <span className="text-[10.5px] font-extrabold text-emerald-900 uppercase tracking-wider block">
                          Stretch {stretchStep + 1} of 3 — {stretches[stretchStep].title}
                        </span>
                        <p className="text-xs font-medium text-[#2c3e2b] leading-relaxed">
                          {stretches[stretchStep].desc}
                        </p>
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <button
                          onClick={() => setStretchStep(prev => (prev > 0 ? prev - 1 : 2))}
                          className="px-3 py-1.5 text-xs font-semibold rounded-xl text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-neutral-100/60 cursor-pointer transition-colors"
                        >
                          ← Previous stretch
                        </button>
                        <button
                          onClick={() => {
                            if (stretchStep < 2) {
                              setStretchStep(prev => prev + 1);
                            } else {
                              triggerActionCompletion(() => setStretchStep(0));
                            }
                          }}
                          className={mintBtnClass}
                        >
                          <span>{stretchStep < 2 ? 'Next stretch →' : 'Finish stretch ✓'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quiet Rest Timer */}
                  {activeAction === 'rest' && (
                    <div className="text-center space-y-5 py-4">
                      <p className="text-xs text-[#5a6a59]">
                        Rest quietly or lie down for a short pause.
                      </p>
                      <div className="text-5xl font-extrabold text-[#2c3e2b] font-mono tracking-wider">
                        {formatSeconds(restTimer)}
                      </div>
                      <div className="flex justify-center gap-2 flex-wrap pt-2">
                        {!isRestTimerRunning ? (
                          <button
                            onClick={() => setIsRestTimerRunning(true)}
                            className={lavenderBtnClass}
                          >
                            <Clock size={13} className="text-purple-700" />
                            <span>Start 5m Rest</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => setIsRestTimerRunning(false)}
                            className={sandBtnClass}
                          >
                            <span>Pause</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setIsRestTimerRunning(false);
                            triggerActionCompletion(() => setRestTimer(300));
                          }}
                          className={mintBtnClass}
                        >
                          <Check size={13} className="text-emerald-700" />
                          <span>Finish Rest ✓</span>
                        </button>
                        <button
                          onClick={() => { setRestTimer(300); setIsRestTimerRunning(false); }}
                          className="px-3 py-1.5 text-xs font-semibold rounded-xl text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-neutral-100/60 cursor-pointer transition-colors"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Outdoor Sunlight Timer */}
                  {activeAction === 'sunlight' && (
                    <div className="text-center space-y-5 py-4">
                      <p className="text-xs text-[#5a6a59]">
                        Step outside onto a porch, balcony, or open a window. Feel the fresh air and natural light.
                      </p>
                      <div className="text-5xl font-extrabold text-[#2c3e2b] font-mono tracking-wider">
                        {formatSeconds(sunlightTimer)}
                      </div>
                      <div className="flex justify-center gap-2 flex-wrap pt-2">
                        {!isSunlightTimerRunning ? (
                          <button
                            onClick={() => setIsSunlightTimerRunning(true)}
                            className={amberBtnClass}
                          >
                            <Sun size={13} className="text-amber-700" />
                            <span>Start 2m Pause</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => setIsSunlightTimerRunning(false)}
                            className={sandBtnClass}
                          >
                            <span>Pause</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setIsSunlightTimerRunning(false);
                            onUpdateWellnessLog({ sunlightStatus: 'yes' });
                            triggerActionCompletion(() => setSunlightTimer(120));
                          }}
                          className={mintBtnClass}
                        >
                          <Check size={13} className="text-emerald-700" />
                          <span>Finish Breather ✓</span>
                        </button>
                        <button
                          onClick={() => { setSunlightTimer(120); setIsSunlightTimerRunning(false); }}
                          className="px-3 py-1.5 text-xs font-semibold rounded-xl text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-neutral-100/60 cursor-pointer transition-colors"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
