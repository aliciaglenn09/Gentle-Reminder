import { useState, useEffect, useRef, useCallback, CSSProperties } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ActiveTab, MonitoredApp, MemoryItem, Chore, Routine, RoutineStep, ChoreFrequency, AppTone, FocusModeState, RoutineId, PlannerTask, NighttimeNote, HomeTile, MoodCheckIn, TabItem, BehaviorStats, HouseholdCircumstances, LifeEvent, HouseholdReferenceInfo, GentleCommunicationSettings, GentleCommunicationLog } from './types';
import { INITIAL_MONITORED_APPS, INITIAL_CHORES, INITIAL_MEMORIES, INITIAL_ROUTINES } from './data';
import { ColorTheme, getThemeVariables } from './theme';
import HomeScreen from './components/HomeScreen';
import MyMindScreen from './components/MyMindScreen';
import TabsScreen from './components/TabsScreen';
import SettingsScreen from './components/SettingsScreen';
import SimulatorScreen from './components/SimulatorScreen';
import TransitionsScreen from './components/TransitionsScreen';
import BrainDumpModal from './components/BrainDumpModal';
import SparkMenu from './components/SparkMenu';
import AppShortcutMenu from './components/AppShortcutMenu';
import AppTourModal from './components/AppTourModal';
import CategorizeMemoryModal from './components/CategorizeMemoryModal';
import BodyBasicsCheckIn, { DailyWellnessLog } from './components/BodyBasicsCheckIn';
import ActiveCountdownOverlay from './components/ActiveCountdownOverlay';
import OpenLoopReminderAlert from './components/OpenLoopReminderAlert';
import { isTabReminderDue, calculateNextRecurringDateAfterDismiss } from './utils/openLoopReminders';
import HouseholdSetupModal from './components/HouseholdSetupModal';
import { DEFAULT_GENTLE_COMM_SETTINGS } from './components/GentleCommunicationTool';
import { getHouseholdDynamicSuggestions } from './utils/householdSuggestions';
import { toggleToolFavorite } from './utils/sectionState';
import { Brain, CheckSquare, Settings, Smartphone, Home, Compass, Sparkles, Heart, Sliders } from 'lucide-react';

const STORAGE_KEY_PREFIX = 'gentle_reminder_';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Reference for main scrollable workspace container
  const mainContentRef = useRef<HTMLElement>(null);

  // Load state from localStorage or fallback to initial data
  const [monitoredApps, setMonitoredApps] = useState<MonitoredApp[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}apps`);
    return saved ? JSON.parse(saved) : INITIAL_MONITORED_APPS;
  });

  const cleanEmojiText = (str: string): string => {
    if (!str) return str;
    return str
      .replace(/[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D]+/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}memories`);
    const parsed: MemoryItem[] = saved ? JSON.parse(saved) : INITIAL_MEMORIES;
    return parsed.map((m: MemoryItem) => ({ ...m, text: cleanEmojiText(m.text) }));
  });

  const [chores, setChores] = useState<Chore[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}chores`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((chore: any) => ({
          ...chore,
          text: cleanEmojiText(chore.text),
          frequency: chore.frequency || 'daily',
        }));
      } catch (e) {
        return INITIAL_CHORES.map(c => ({ ...c, text: cleanEmojiText(c.text) }));
      }
    }
    return INITIAL_CHORES.map(c => ({ ...c, text: cleanEmojiText(c.text) }));
  });

  const [routines, setRoutines] = useState<Routine[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}routines`);
    const parsed: Routine[] = saved ? JSON.parse(saved) : INITIAL_ROUTINES;
    return parsed.map((r: Routine) => ({
      ...r,
      name: cleanEmojiText(r.name),
      promptText: cleanEmojiText(r.promptText),
      steps: (r.steps || []).map(s => ({
        ...s,
        text: cleanEmojiText(s.text)
      }))
    }));
  });

  const [overlayPermissionEnabled, setOverlayPermissionEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}overlay_permission`);
    return saved === 'true';
  });

  const [usagePermissionEnabled, setUsagePermissionEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}usage_permission`);
    return saved !== 'false'; // Default to true for simulated experience
  });

  const [cameraPermissionEnabled, setCameraPermissionEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}camera_permission`);
    return saved === 'true';
  });

  const [galleryPermissionEnabled, setGalleryPermissionEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}gallery_permission`);
    return saved === 'true';
  });

  const [appTone, setAppTone] = useState<AppTone>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}app_tone`);
    return (saved as AppTone) || 'warm';
  });

  const [colorTheme, setColorTheme] = useState<ColorTheme>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}color_theme`);
    return (saved as ColorTheme) || 'neutral';
  });

  const [customPrimaryColor, setCustomPrimaryColor] = useState<string>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}custom_primary_color`);
    return saved || '#8ba88f';
  });

  const [customAccentColor, setCustomAccentColor] = useState<string>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}custom_accent_color`);
    return saved || '#d98a6c';
  });

  const [focusMode, setFocusMode] = useState<FocusModeState>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}focus_mode`);
    return saved ? JSON.parse(saved) : {
      isActive: false,
      task: '',
      durationMinutes: 15,
      secondsRemaining: 0,
      totalDurationSeconds: 0
    };
  });

  // Planner states for Today's and Tomorrow's Tasks (ADHD-friendly carrying forward)
  const [todaysTasks, setTodaysTasks] = useState<PlannerTask[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}todays_tasks`);
    const parsed: PlannerTask[] = saved ? JSON.parse(saved) : [
      { id: 'today-t1', text: "Prepare a cozy, warm evening tea", completed: false, createdAt: new Date().toISOString(), carriedForward: false }
    ];
    // Guard against duplicate uncompleted tasks (e.g. repeated reminder additions)
    const seen = new Set<string>();
    const deduplicated = parsed.filter((t: PlannerTask) => {
      const key = t.text.trim().toLowerCase();
      if (!t.completed && seen.has(key)) return false;
      if (!t.completed) seen.add(key);
      return true;
    });
    return deduplicated.map((t: PlannerTask) => ({ ...t, text: cleanEmojiText(t.text) }));
  });

  const [tomorrowsTasks, setTomorrowsTasks] = useState<PlannerTask[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}tomorrows_tasks`);
    const parsed: PlannerTask[] = saved ? JSON.parse(saved) : [
      { id: 'tomorrow-t1', text: "Lay out comfortable bedtime clothes", completed: false, createdAt: new Date().toISOString(), carriedForward: false },
      { id: 'tomorrow-t2', text: "Put phone charger away from the bed", completed: false, createdAt: new Date().toISOString(), carriedForward: false }
    ];
    const seen = new Set<string>();
    const deduplicated = parsed.filter((t: PlannerTask) => {
      const key = t.text.trim().toLowerCase();
      if (!t.completed && seen.has(key)) return false;
      if (!t.completed) seen.add(key);
      return true;
    });
    return deduplicated.map((t: PlannerTask) => ({ ...t, text: cleanEmojiText(t.text) }));
  });

  // Nighttime notes brain dump (unstructured, raw venting / notes)
  const [nighttimeNotes, setNighttimeNotes] = useState<NighttimeNote[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}nighttime_notes`);
    if (saved) {
      try {
        const parsed: NighttimeNote[] = JSON.parse(saved);
        return parsed.map((n: NighttimeNote) => ({
          ...n,
          text: cleanEmojiText(n.text),
          feeling: n.feeling ? cleanEmojiText(n.feeling) : undefined,
          releaseMethod: n.releaseMethod ? cleanEmojiText(n.releaseMethod) : undefined
        }));
      } catch (e) {}
    }
    return [];
  });

  // Customizable Home Widget Tiles
  const [homeTiles, setHomeTiles] = useState<HomeTile[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}home_tiles`);
    const defaultTiles: HomeTile[] = [
      { id: 'planner', label: 'Now & Not Now Planner', enabled: true },
      { id: 'memory-reminders', label: 'Memory Reminders', enabled: true },
      { id: 'worth-doing', label: 'Worth Doing', enabled: true }
    ];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validIds = ['planner', 'memory-reminders', 'worth-doing'];
          const existing = parsed.filter((t: any) => validIds.includes(t.id));
          const missing = defaultTiles.filter(dt => !existing.some((t: any) => t.id === dt.id));
          return [...existing, ...missing];
        }
      } catch (e) {
        console.warn("Error parsing home_tiles:", e);
      }
    }
    return defaultTiles;
  });

  // Mood Check-Ins
  const [moodCheckIns, setMoodCheckIns] = useState<MoodCheckIn[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}mood_check_ins`);
    return saved ? JSON.parse(saved) : [];
  });

  // Creative/brain-dump space "Tabs"
  const [tabs, setTabs] = useState<TabItem[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}tabs`);
    return saved ? JSON.parse(saved) : [];
  });

  // Behavior stats
  const [behaviorStats, setBehaviorStats] = useState<BehaviorStats>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}behavior_stats`);
    return saved ? JSON.parse(saved) : {
      interruptsByApp: {},
      redirectsByHour: {},
      choicesCount: { mentalBreak: 0, meantToBeHere: 0, anchorCreated: 0 }
    };
  });

  // Controlled subtab states for deep-linking
  const [mymindActiveSubTab, setMymindActiveSubTab] = useState<'memory' | 'worthdoing' | 'routines' | 'feelings' | 'toolkit' | 'captured' | 'todo'>('memory');
  const [initialChoreFrequency, setInitialChoreFrequency] = useState<ChoreFrequency | 'upcoming' | undefined>(undefined);
  const [settingsActiveSubTab, setSettingsActiveSubTab] = useState<'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info'>('apps');
  const [settingsDataSubTab, setSettingsDataSubTab] = useState<'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude' | 'boundary_history' | 'workout_selector' | 'food_friend' | 'behavior_reduction'>('overview');

  // Auto-scroll main workspace and window to top whenever active tab or subtabs change
  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as any });
  }, [activeTab, mymindActiveSubTab, settingsActiveSubTab, settingsDataSubTab]);
  const [showCustomizeTiles, setShowCustomizeTiles] = useState<boolean>(false);
  const [convertingMemory, setConvertingMemory] = useState<MemoryItem | null>(null);

  // Shortcut dropdown & App Tour state
  const [showShortcutMenu, setShowShortcutMenu] = useState<boolean>(false);
  const [showTourModal, setShowTourModal] = useState<boolean>(() => {
    return localStorage.getItem('gentle_reminder_has_seen_tour') !== 'true';
  });

  // Expanded Feature Pinning States
  const [isFeelingsTabPinned, setIsFeelingsTabPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_feelings_tab`) === 'true';
  });
  const [isTabsWidgetPinned, setIsTabsWidgetPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_tabs_widget`) === 'true';
  });
  const [isDailyFlowPinned, setIsDailyFlowPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_daily_flow`) === 'true';
  });
  const [isWeeklyFlowPinned, setIsWeeklyFlowPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_weekly_flow`) === 'true';
  });
  const [isEstimatorPinned, setIsEstimatorPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_estimator`) === 'true';
  });
  const [isDataDashboardPinned, setIsDataDashboardPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_data_dashboard`) === 'true';
  });

  // Time awareness companion, individual transition rituals, and today's mode state
  const [isTimeCompanionPinned, setIsTimeCompanionPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_time_companion`) === 'true';
  });

  const [isFocusModePinned, setIsFocusModePinned] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_focus_mode`);
    return saved === null ? true : saved === 'true';
  });

  const [favoriteRitualIds, setFavoriteRitualIds] = useState<string[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}favorite_ritual_ids`);
    return saved ? JSON.parse(saved) : [];
  });

  const [todayMode, setTodayMode] = useState<'standard' | 'rough_day' | 'focus_push'>(() => {
    return (localStorage.getItem(`${STORAGE_KEY_PREFIX}today_mode`) as any) || 'standard';
  });

  // Daily Wellness & Body Basics Tracking State
  const [dailyWellnessLog, setDailyWellnessLog] = useState<DailyWellnessLog>(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}wellness_${today}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return { date: today, waterGlasses: 0, caffeineCups: 0, checkedItems: [] };
  });

  const [isBodyBasicsPinned, setIsBodyBasicsPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_body_basics`) === 'true';
  });

  const [isBodyScanPinned, setIsBodyScanPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_body_scan`) === 'true';
  });

  const [isSunlightPinned, setIsSunlightPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_sunlight`) === 'true';
  });

  const [isCountdownPlannerPinned, setIsCountdownPlannerPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_countdown_planner`) === 'true';
  });

  const [showBodyBasicsModal, setShowBodyBasicsModal] = useState<boolean>(false);

  // Scheduled Open Loop Reminder Alert State
  const [activeDueOpenLoopTab, setActiveDueOpenLoopTab] = useState<TabItem | null>(null);
  const [dismissedOpenLoopAlertIds, setDismissedOpenLoopAlertIds] = useState<Record<string, number>>({});

  // Regular check for scheduled open loop reminders
  useEffect(() => {
    const checkOpenLoopReminders = () => {
      const now = new Date();
      const nowMs = now.getTime();

      // Don't interrupt if an alert is already actively displayed
      if (activeDueOpenLoopTab) return;

      const due = tabs.find(t => {
        if (!isTabReminderDue(t, now)) return false;
        const lastDismissedAt = dismissedOpenLoopAlertIds[t.id];
        // 10s cooldown after dismissing/snoozing to prevent immediate re-popup
        if (lastDismissedAt && nowMs - lastDismissedAt < 10000) return false;
        return true;
      });

      if (due) {
        setActiveDueOpenLoopTab(due);
      }
    };

    checkOpenLoopReminders();
    const interval = setInterval(checkOpenLoopReminders, 3000);
    return () => clearInterval(interval);
  }, [tabs, activeDueOpenLoopTab, dismissedOpenLoopAlertIds]);

  const handleDismissOpenLoopAlert = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab && tab.reminderSchedule) {
      const nextRecurring = calculateNextRecurringDateAfterDismiss(tab.reminderSchedule);
      handleUpdateTab(tabId, {
        reminderSchedule: {
          ...tab.reminderSchedule,
          nextReminderAt: nextRecurring,
          snoozeUntil: undefined,
          lastDismissedAt: new Date().toISOString(),
        }
      });
    }
    setDismissedOpenLoopAlertIds(prev => ({ ...prev, [tabId]: Date.now() }));
    setActiveDueOpenLoopTab(null);
  };

  const handleSnoozeOpenLoopAlert = (tabId: string, minutes: number) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab && tab.reminderSchedule) {
      const snoozeUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
      handleUpdateTab(tabId, {
        reminderSchedule: {
          ...tab.reminderSchedule,
          snoozeUntil,
        }
      });
    }
    setDismissedOpenLoopAlertIds(prev => ({ ...prev, [tabId]: Date.now() }));
    setActiveDueOpenLoopTab(null);
  };

  // Household Circumstances State
  const [householdCircumstances, setHouseholdCircumstances] = useState<HouseholdCircumstances>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}household_circumstances`);
    return saved ? JSON.parse(saved) : { hasOptedIn: false };
  });

  const [showHouseholdSetupModal, setShowHouseholdSetupModal] = useState<boolean>(false);

  const handleSaveHouseholdCircumstances = (newCircumstances: HouseholdCircumstances) => {
    setHouseholdCircumstances(newCircumstances);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}household_circumstances`, JSON.stringify(newCircumstances));
  };

  // Life Events & Milestones State
  const [lifeEvents, setLifeEvents] = useState<LifeEvent[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}life_events`);
    return saved ? JSON.parse(saved) : [];
  });

  const handleAddLifeEvent = (title: string, type: string = 'custom') => {
    if (!title.trim()) return;
    const cleanedTitle = cleanEmojiText(title.trim());
    const newEvent: LifeEvent = {
      id: `life-event-${Date.now()}`,
      title: cleanedTitle,
      type,
      createdAt: new Date().toISOString()
    };
    const updated = [newEvent, ...lifeEvents];
    setLifeEvents(updated);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}life_events`, JSON.stringify(updated));

    // Dynamically generate and append new maintenance suggestions on top of existing ones without overwriting or resetting anything
    const frequencies: ChoreFrequency[] = ['daily', 'weekly', 'monthly', 'quarterly', 'bi-annual', 'annual'];
    const newSuggestions: string[] = [];

    frequencies.forEach(freq => {
      const suggestions = getHouseholdDynamicSuggestions(freq, householdCircumstances, [newEvent]);
      suggestions.forEach(s => {
        if (!chores.some(c => c.text.toLowerCase() === s.toLowerCase())) {
          newSuggestions.push(s);
        }
      });
    });

    if (newSuggestions.length > 0) {
      const createdChores: Chore[] = newSuggestions.slice(0, 4).map((s, idx) => ({
        id: `chore-life-event-${Date.now()}-${idx}`,
        text: s,
        completed: false,
        createdAt: new Date(Date.now() + idx).toISOString(),
        frequency: 'monthly',
        sourceTag: `Life Event: ${cleanedTitle}`
      }));
      setChores(prev => [...createdChores, ...prev]);
    }
  };

  const handleDeleteLifeEvent = (id: string) => {
    const updated = lifeEvents.filter(e => e.id !== id);
    setLifeEvents(updated);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}life_events`, JSON.stringify(updated));
  };

  // Household & Life Medical/Health Reference Info State
  const [householdReferenceInfo, setHouseholdReferenceInfo] = useState<HouseholdReferenceInfo>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}household_reference_info`);
    return saved ? JSON.parse(saved) : {
      medications: [
        { id: 'med-1', name: 'Multivitamin', dosage: '1 tablet', timing: 'morning', notes: 'Take with morning glass of water' }
      ],
      supplements: [
        { id: 'supp-1', name: 'Vitamin D3', dosage: '2000 IU', timing: 'morning', notes: 'Daily morning supplement' }
      ],
      allergies: [],
      dietaryRestrictions: '',
      otherMedicalNotes: ''
    };
  });

  const handleUpdateHouseholdReferenceInfo = (info: HouseholdReferenceInfo) => {
    setHouseholdReferenceInfo(info);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}household_reference_info`, JSON.stringify(info));
  };

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (dailyWellnessLog.date !== today) {
      setDailyWellnessLog({ date: today, waterGlasses: 0, caffeineCups: 0, checkedItems: [] });
    } else {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}wellness_${today}`, JSON.stringify(dailyWellnessLog));
    }
  }, [dailyWellnessLog]);

  const handleUpdateWellnessLog = (updates: Partial<DailyWellnessLog>) => {
    setDailyWellnessLog(prev => ({ ...prev, ...updates }));
  };

  const handleToggleBodyBasicsPin = () => {
    setIsBodyBasicsPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_body_basics`, String(next));
      return next;
    });
  };

  const handleToggleBodyScanPin = () => {
    setIsBodyScanPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_body_scan`, String(next));
      return next;
    });
  };

  const handleToggleSunlightPin = () => {
    setIsSunlightPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_sunlight`, String(next));
      return next;
    });
  };

  const handleToggleCountdownPlannerPin = () => {
    setIsCountdownPlannerPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_countdown_planner`, String(next));
      return next;
    });
  };

  const handleToggleFeelingsPin = () => {
    setIsFeelingsTabPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_feelings_tab`, String(next));
      return next;
    });
  };

  // Gentle Communication Settings & Logs
  const [gentleCommSettings, setGentleCommSettings] = useState<GentleCommunicationSettings>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}gentle_comm_settings`);
    return saved ? JSON.parse(saved) : DEFAULT_GENTLE_COMM_SETTINGS;
  });

  const [gentleCommLogs, setGentleCommLogs] = useState<GentleCommunicationLog[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}gentle_comm_logs`);
    return saved ? JSON.parse(saved) : [];
  });

  const [isGentleCommPinned, setIsGentleCommPinned] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}pin_gentle_comm`) === 'true';
  });

  const handleUpdateGentleCommSettings = (settings: GentleCommunicationSettings) => {
    setGentleCommSettings(settings);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}gentle_comm_settings`, JSON.stringify(settings));
  };

  const handleAddGentleCommLog = (log: GentleCommunicationLog) => {
    setGentleCommLogs(prev => {
      const updated = [log, ...prev];
      localStorage.setItem(`${STORAGE_KEY_PREFIX}gentle_comm_logs`, JSON.stringify(updated));
      return updated;
    });
  };

  const handleDeleteGentleCommLog = (id: string) => {
    setGentleCommLogs(prev => {
      const updated = prev.filter(l => l.id !== id);
      localStorage.setItem(`${STORAGE_KEY_PREFIX}gentle_comm_logs`, JSON.stringify(updated));
      return updated;
    });
  };

  const handleToggleGentleCommPin = () => {
    setIsGentleCommPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_gentle_comm`, String(next));
      return next;
    });
  };

  const handleToggleTabsWidgetPin = () => {
    setIsTabsWidgetPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_tabs_widget`, String(next));
      return next;
    });
  };

  const handleToggleTimeCompanionPin = () => {
    setIsTimeCompanionPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_time_companion`, String(next));
      return next;
    });
  };

  const handleToggleFocusModePin = () => {
    setIsFocusModePinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_focus_mode`, String(next));
      return next;
    });
  };

  const handleToggleFavoriteRitual = (id: string) => {
    setFavoriteRitualIds(prev => {
      const next = prev.includes(id) ? prev.filter(rId => rId !== id) : [...prev, id];
      localStorage.setItem(`${STORAGE_KEY_PREFIX}favorite_ritual_ids`, JSON.stringify(next));
      return next;
    });
  };

  const handleUpdateTodayMode = (mode: 'standard' | 'rough_day' | 'focus_push') => {
    setTodayMode(mode);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}today_mode`, mode);
  };

  const handleReorderRoutines = (newRoutines: Routine[]) => {
    setRoutines(newRoutines);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}routines`, JSON.stringify(newRoutines));
  };

  const handleToggleDailyFlowPin = () => {
    setIsDailyFlowPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_daily_flow`, String(next));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_chores`, String(next));
      return next;
    });
    setHomeTiles(prev => {
      const exists = prev.find(t => t.id === 'worth-doing' || t.id === 'household-chores');
      if (exists) {
        return prev.map(t => (t.id === 'worth-doing' || t.id === 'household-chores') ? { ...t, enabled: !t.enabled } : t);
      }
      return [...prev, { id: 'worth-doing', label: 'Household Chores', enabled: true }];
    });
    toggleToolFavorite('household-chores');
  };

  const isPlannerPinned = homeTiles.find(t => t.id === 'planner')?.enabled !== false;
  const handleTogglePlannerPin = () => {
    setHomeTiles(prev => {
      const exists = prev.find(t => t.id === 'planner');
      if (exists) {
        return prev.map(t => (t.id === 'planner' ? { ...t, enabled: !t.enabled } : t));
      }
      return [...prev, { id: 'planner', label: 'Today & Tomorrow Planner', enabled: true }];
    });
    toggleToolFavorite('planner');
  };

  const handleToggleWeeklyFlowPin = () => {
    setIsWeeklyFlowPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_weekly_flow`, String(next));
      return next;
    });
  };

  const handleToggleEstimatorPin = () => {
    setIsEstimatorPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_estimator`, String(next));
      return next;
    });
  };

  const handleToggleDataDashboardPin = () => {
    setIsDataDashboardPinned(prev => {
      const next = !prev;
      localStorage.setItem(`${STORAGE_KEY_PREFIX}pin_data_dashboard`, String(next));
      return next;
    });
  };

  // Nighttime color palette configurations
  const [nighttimeModeSetting, setNighttimeModeSetting] = useState<'auto' | 'always' | 'disabled'>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}nighttime_setting`);
    return (saved as any) || 'auto';
  });

  const [nighttimeModeOverride, setNighttimeModeOverride] = useState<boolean | null>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}nighttime_override`);
    return saved ? JSON.parse(saved) : null;
  });

  // Combined Brain Dump & Nighttime Notes states
  const [showBrainDumpModal, setShowBrainDumpModal] = useState(false);
  const [showSparkMenu, setShowSparkMenu] = useState(false);
  const [brainDumpModalMode, setBrainDumpModalMode] = useState<'general' | 'nighttime' | 'nightmare'>('general');
  const [originalNighttimeOverride, setOriginalNighttimeOverride] = useState<boolean | null>(null);

  const handleOpenBrainDump = (initialMode: 'general' | 'nighttime' | 'nightmare' = 'general') => {
    setOriginalNighttimeOverride(nighttimeModeOverride);
    setBrainDumpModalMode(initialMode);
    setShowBrainDumpModal(true);
    if (initialMode === 'nighttime' || initialMode === 'nightmare') {
      setNighttimeModeOverride(true);
    }
  };

  const handleBrainDumpModeChange = (newMode: 'general' | 'nighttime' | 'nightmare') => {
    setBrainDumpModalMode(newMode);
    if (newMode === 'nighttime' || newMode === 'nightmare') {
      setNighttimeModeOverride(true);
    } else {
      setNighttimeModeOverride(originalNighttimeOverride);
    }
  };

  const handleCloseBrainDump = () => {
    setShowBrainDumpModal(false);
    setNighttimeModeOverride(originalNighttimeOverride);
  };

  const handleNavigateToSettingsSubTab = (
    subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info',
    dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude' | 'boundary_history' | 'workout_selector' | 'food_friend' | 'behavior_reduction'
  ) => {
    setShowBrainDumpModal(false);
    setActiveTab('settings');
    setSettingsActiveSubTab(subTab);
    if (dataSubTab) {
      setSettingsDataSubTab(dataSubTab);
    }
  };

  const handleSaveBrainDumpNote = (
    text: string,
    mode: 'general' | 'nighttime' | 'nightmare',
    feeling?: string,
    releaseMethod?: string,
    destination?: 'open_loops' | 'not_now',
    themes?: string[]
  ) => {
    const cleanedText = cleanEmojiText(text);
    if (mode === 'general' || (mode === 'nighttime' && destination === 'open_loops')) {
      const lines = cleanedText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length > 0) {
        lines.forEach((line, index) => {
          handleAddTab(cleanEmojiText(line), {
            category: mode === 'nighttime' ? 'Nighttime Note' : 'Brain Dump',
            createdAt: new Date(Date.now() + index).toISOString(),
            lastTouchedAt: new Date(Date.now() + index).toISOString(),
            isArchived: false
          });
        });
      }
      if (mode === 'nighttime') {
        const newNote: NighttimeNote = {
          id: `dump-${Date.now()}`,
          timestamp: new Date().toISOString(),
          text: cleanedText,
          mode,
          feeling: 'Open Loops',
          releaseMethod
        };
        const updated = [newNote, ...nighttimeNotes];
        setNighttimeNotes(updated);
        localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_notes`, JSON.stringify(updated));
      }
      handleCloseBrainDump();
    } else if (mode === 'nighttime' && destination === 'not_now') {
      const lines = cleanedText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length > 0) {
        const newTasks: PlannerTask[] = lines.map((line, idx) => ({
          id: `task-nighttime-${Date.now()}-${idx}`,
          text: cleanEmojiText(line),
          completed: false,
          createdAt: new Date(Date.now() + idx).toISOString(),
          carriedForward: false
        }));
        setTomorrowsTasks(prev => [...newTasks, ...prev]);
      }
      const newNote: NighttimeNote = {
        id: `dump-${Date.now()}`,
        timestamp: new Date().toISOString(),
        text: cleanedText,
        mode,
        feeling: 'Not Now (Tomorrow)',
        releaseMethod
      };
      const updated = [newNote, ...nighttimeNotes];
      setNighttimeNotes(updated);
      localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_notes`, JSON.stringify(updated));
      handleCloseBrainDump();
    } else {
      const newNote: NighttimeNote = {
        id: `dump-${Date.now()}`,
        timestamp: new Date().toISOString(),
        text: cleanedText,
        mode,
        feeling: feeling ? cleanEmojiText(feeling) : undefined,
        releaseMethod: releaseMethod ? cleanEmojiText(releaseMethod) : undefined,
        themes: themes && themes.length > 0 ? themes : undefined
      };
      const updated = [newNote, ...nighttimeNotes];
      setNighttimeNotes(updated);
      localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_notes`, JSON.stringify(updated));
      if (mode !== 'nightmare') {
        handleCloseBrainDump();
      }
    }
  };

  const handleSortExistingNighttimeNote = (
    id: string,
    destination: 'open_loops' | 'not_now'
  ) => {
    const note = nighttimeNotes.find(n => n.id === id);
    if (!note) return;
    const lines = note.text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) return;

    if (destination === 'open_loops') {
      lines.forEach((line, index) => {
        handleAddTab(cleanEmojiText(line), {
          category: 'Nighttime Note',
          createdAt: new Date(Date.now() + index).toISOString(),
          lastTouchedAt: new Date(Date.now() + index).toISOString(),
          isArchived: false
        });
      });
    } else {
      const newTasks: PlannerTask[] = lines.map((line, idx) => ({
        id: `task-nighttime-${Date.now()}-${idx}`,
        text: cleanEmojiText(line),
        completed: false,
        createdAt: new Date(Date.now() + idx).toISOString(),
        carriedForward: false
      }));
      setTomorrowsTasks(prev => [...newTasks, ...prev]);
    }

    const updated = nighttimeNotes.map(n =>
      n.id === id
        ? { ...n, feeling: destination === 'not_now' ? 'Not Now (Tomorrow)' : 'Open Loops' }
        : n
    );
    setNighttimeNotes(updated);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_notes`, JSON.stringify(updated));
  };

  const handleDeleteSingleNighttimeNote = (id: string) => {
    const updated = nighttimeNotes.filter(n => n.id !== id);
    setNighttimeNotes(updated);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_notes`, JSON.stringify(updated));
  };

  const handleClearBrainDumps = () => {
    setNighttimeNotes([]);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_notes`, JSON.stringify([]));
  };

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}app_tone`, appTone);
  }, [appTone]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}color_theme`, colorTheme);
  }, [colorTheme]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}custom_primary_color`, customPrimaryColor);
  }, [customPrimaryColor]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}custom_accent_color`, customAccentColor);
  }, [customAccentColor]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}focus_mode`, JSON.stringify(focusMode));
  }, [focusMode]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (focusMode.isActive && focusMode.secondsRemaining > 0) {
      interval = setInterval(() => {
        setFocusMode(prev => {
          if (prev.secondsRemaining <= 1) {
            if (interval) clearInterval(interval);
            return {
              ...prev,
              isActive: false,
              secondsRemaining: 0
            };
          }
          return {
            ...prev,
            secondsRemaining: prev.secondsRemaining - 1
          };
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [focusMode.isActive, focusMode.secondsRemaining]);

  // Track the last opened date for daily resetting
  useEffect(() => {
    const todayStr = new Date().toDateString();
    const lastOpened = localStorage.getItem(`${STORAGE_KEY_PREFIX}last_opened`);

    if (lastOpened && lastOpened !== todayStr) {
      // It's a brand new day!
      // Reset completed status of all daily chores gently
      setChores((prevChores) => {
        const reset = prevChores.map((chore) => {
          if (chore.frequency === 'daily') {
            return {
              ...chore,
              completed: false,
              completedAt: undefined,
            };
          }
          return chore;
        });
        localStorage.setItem(`${STORAGE_KEY_PREFIX}chores`, JSON.stringify(reset));
        return reset;
      });

      // Reset routines for a new day
      setRoutines((prevRoutines) => {
        const reset = prevRoutines.map((routine) => ({
          ...routine,
          steps: routine.steps.map((step) => ({
            ...step,
            completed: false,
          })),
        }));
        localStorage.setItem(`${STORAGE_KEY_PREFIX}routines`, JSON.stringify(reset));
        return reset;
      });

      // ADHD-friendly carry forward of uncompleted today's tasks, and move tomorrow's tasks to today
      setTodaysTasks((prevTodays) => {
        const uncompletedToday = prevTodays
          .filter((t) => !t.completed)
          .map((t) => ({
            ...t,
            carriedForward: true,
            carriedCount: (t.carriedCount || 0) + 1,
          }));

        const savedTomorrows = localStorage.getItem(`${STORAGE_KEY_PREFIX}tomorrows_tasks`);
        const tomorrows = savedTomorrows ? JSON.parse(savedTomorrows) : [];

        const combined = [...uncompletedToday, ...tomorrows];
        localStorage.setItem(`${STORAGE_KEY_PREFIX}todays_tasks`, JSON.stringify(combined));
        return combined;
      });

      setTomorrowsTasks(() => {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}tomorrows_tasks`, JSON.stringify([]));
        return [];
      });
    }

    // Update last opened date
    localStorage.setItem(`${STORAGE_KEY_PREFIX}last_opened`, todayStr);
  }, []);

  // Save states to local storage on changes
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}apps`, JSON.stringify(monitoredApps));
  }, [monitoredApps]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}memories`, JSON.stringify(memories));
  }, [memories]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}chores`, JSON.stringify(chores));
  }, [chores]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}routines`, JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}overlay_permission`, String(overlayPermissionEnabled));
  }, [overlayPermissionEnabled]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}usage_permission`, String(usagePermissionEnabled));
  }, [usagePermissionEnabled]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}camera_permission`, String(cameraPermissionEnabled));
  }, [cameraPermissionEnabled]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}gallery_permission`, String(galleryPermissionEnabled));
  }, [galleryPermissionEnabled]);

  // Check actual system/browser camera permission state on app mount
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions.query({ name: 'camera' as any })
        .then((permissionStatus) => {
          if (permissionStatus.state === 'granted') {
            setCameraPermissionEnabled(true);
            localStorage.setItem(`${STORAGE_KEY_PREFIX}camera_permission`, 'true');
          }
          permissionStatus.onchange = () => {
            if (permissionStatus.state === 'granted') {
              setCameraPermissionEnabled(true);
              localStorage.setItem(`${STORAGE_KEY_PREFIX}camera_permission`, 'true');
            } else if (permissionStatus.state === 'denied') {
              setCameraPermissionEnabled(false);
              localStorage.setItem(`${STORAGE_KEY_PREFIX}camera_permission`, 'false');
            }
          };
        })
        .catch(() => {
          // Ignore if permission query name not supported in browser
        });
    }
  }, []);

  // Weekly cleanup cycle for un-kept photos
  useEffect(() => {
    const now = new Date();
    setChores((prevChores) => {
      let modified = false;
      const updated = prevChores.map((chore) => {
        if ((chore.beforePhoto || chore.afterPhoto) && !chore.keepPhotoPair) {
          const refDate = new Date(chore.completedAt || chore.createdAt);
          const ageInDays = (now.getTime() - refDate.getTime()) / (1000 * 60 * 60 * 24);
          if (ageInDays > 7) {
            modified = true;
            return {
              ...chore,
              beforePhoto: undefined,
              afterPhoto: undefined,
              beforePhotoTakenAt: undefined,
              afterPhotoTakenAt: undefined,
            };
          }
        }
        return chore;
      });
      if (modified) {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}chores`, JSON.stringify(updated));
        return updated;
      }
      return prevChores;
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}todays_tasks`, JSON.stringify(todaysTasks));
  }, [todaysTasks]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}tomorrows_tasks`, JSON.stringify(tomorrowsTasks));
  }, [tomorrowsTasks]);

  // Auto-promote tasks from "Not Now" (tomorrowsTasks) to "Now" (todaysTasks) when scheduled date/time arrives
  useEffect(() => {
    const checkAutoPromote = () => {
      const now = new Date();
      setTomorrowsTasks(prevNotNow => {
        const toPromote: PlannerTask[] = [];
        const remaining: PlannerTask[] = [];

        prevNotNow.forEach(task => {
          let shouldPromote = false;
          if (task.notNowDate) {
            const timePart = task.notNowTime || '00:00';
            const target = new Date(`${task.notNowDate}T${timePart}:00`);
            if (!isNaN(target.getTime()) && now >= target) {
              shouldPromote = true;
            }
          } else if (task.scheduledAt) {
            const target = new Date(task.scheduledAt);
            if (!isNaN(target.getTime()) && now >= target) {
              shouldPromote = true;
            }
          }

          if (shouldPromote) {
            toPromote.push({
              ...task,
              notNowDate: undefined,
              notNowTime: undefined,
              scheduledAt: undefined,
              carriedForward: true
            });
          } else {
            remaining.push(task);
          }
        });

        if (toPromote.length > 0) {
          setTodaysTasks(prevNow => [...prevNow, ...toPromote]);
        }

        return remaining;
      });
    };

    checkAutoPromote();
    const interval = setInterval(checkAutoPromote, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAddPlannerTaskSafely = useCallback((text: string, targetList: 'now' | 'not_now' = 'now') => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const newTask: PlannerTask = {
      id: `planner-${Date.now()}`,
      text: trimmed,
      completed: false,
      carriedForward: false,
      createdAt: new Date().toISOString()
    };
    if (targetList === 'not_now') {
      setTomorrowsTasks(prev => {
        if (prev.some(t => !t.completed && t.text.trim().toLowerCase() === trimmed.toLowerCase())) {
          return prev;
        }
        return [newTask, ...prev];
      });
    } else {
      setTodaysTasks(prev => {
        if (prev.some(t => !t.completed && t.text.trim().toLowerCase() === trimmed.toLowerCase())) {
          return prev;
        }
        return [newTask, ...prev];
      });
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_notes`, JSON.stringify(nighttimeNotes));
  }, [nighttimeNotes]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_setting`, nighttimeModeSetting);
  }, [nighttimeModeSetting]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}nighttime_override`, JSON.stringify(nighttimeModeOverride));
  }, [nighttimeModeOverride]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}home_tiles`, JSON.stringify(homeTiles));
  }, [homeTiles]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}mood_check_ins`, JSON.stringify(moodCheckIns));
  }, [moodCheckIns]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}tabs`, JSON.stringify(tabs));
  }, [tabs]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}behavior_stats`, JSON.stringify(behaviorStats));
  }, [behaviorStats]);

  // Global actions
  const handleAddMemory = (text: string, sourceApp: string) => {
    const newItem: MemoryItem = {
      id: `mem-${Date.now()}`,
      timestamp: new Date().toISOString(),
      text: cleanEmojiText(text),
      sourceApp,
      acknowledged: false,
    };
    setMemories((prev) => [newItem, ...prev]);
  };

  const handleAcknowledgeMemory = (id: string) => {
    setMemories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, acknowledged: true } : item))
    );
  };

  const handleConvertMemoryToOpenLoop = (memory: MemoryItem) => {
    // Open categorization modal for user to select or enter custom category & notes
    setConvertingMemory(memory);
  };

  const handleConfirmCategorizeMemory = ({
    category,
    notes,
    whyItMatters,
  }: {
    category: string;
    notes?: string;
    whyItMatters?: string;
  }) => {
    if (!convertingMemory) return;

    const existingTab = convertingMemory.linkedTabId
      ? tabs.find((t) => t.id === convertingMemory.linkedTabId)
      : null;

    let tabId = convertingMemory.linkedTabId;

    if (!existingTab) {
      const newTabId = `tab-${Date.now()}`;
      tabId = newTabId;
      const nowIso = new Date().toISOString();
      const newTab: TabItem = {
        id: newTabId,
        text: convertingMemory.text,
        createdAt: nowIso,
        lastTouchedAt: nowIso,
        category: category || 'Miscellaneous',
        whyItMatters: whyItMatters || `Captured anchor from ${convertingMemory.sourceApp || 'Working Memory'}`,
        notes: notes,
        noteLastUpdatedAt: notes ? nowIso : undefined,
        isArchived: false,
      };
      setTabs((prev) => [newTab, ...prev]);
    } else {
      setTabs((prev) =>
        prev.map((t) =>
          t.id === tabId
            ? {
                ...t,
                category: category || t.category,
                notes: notes ?? t.notes,
                whyItMatters: whyItMatters ?? t.whyItMatters,
              }
            : t
        )
      );
    }

    setMemories((prev) =>
      prev.map((item) =>
        item.id === convertingMemory.id ? { ...item, linkedTabId: tabId, acknowledged: true } : item
      )
    );

    setConvertingMemory(null);
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((item) => item.id !== id));
  };

  const handleTrackBehavior = (type: 'interrupt' | 'meantToBeHere' | 'mentalBreak' | 'anchorCreated', appName?: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const hour = new Date().getHours();

    setBehaviorStats((prev) => {
      const interruptsByApp = { ...prev.interruptsByApp };
      const redirectsByHour = { ...prev.redirectsByHour };
      const choicesCount = { ...prev.choicesCount };
      const dailyLog = { ...(prev.dailyLog || {}) };
      const firstUsedDate = prev.firstUsedDate || todayStr;

      if (!dailyLog[todayStr]) {
        dailyLog[todayStr] = {
          interruptsByApp: {},
          redirectsByHour: {},
          choicesCount: { mentalBreak: 0, meantToBeHere: 0, anchorCreated: 0 },
          interrupts: 0
        };
      }

      const todayEntry = { ...dailyLog[todayStr] };
      todayEntry.interruptsByApp = { ...todayEntry.interruptsByApp };
      todayEntry.redirectsByHour = { ...todayEntry.redirectsByHour };
      todayEntry.choicesCount = { ...todayEntry.choicesCount };

      if (type === 'interrupt') {
        if (appName) {
          interruptsByApp[appName] = (interruptsByApp[appName] || 0) + 1;
          todayEntry.interruptsByApp[appName] = (todayEntry.interruptsByApp[appName] || 0) + 1;
        }
        redirectsByHour[hour] = (redirectsByHour[hour] || 0) + 1;
        todayEntry.redirectsByHour[hour] = (todayEntry.redirectsByHour[hour] || 0) + 1;
        todayEntry.interrupts = (todayEntry.interrupts || 0) + 1;
      } else {
        choicesCount[type] = (choicesCount[type] || 0) + 1;
        todayEntry.choicesCount[type] = (todayEntry.choicesCount[type] || 0) + 1;
      }

      dailyLog[todayStr] = todayEntry;

      return {
        interruptsByApp,
        redirectsByHour,
        choicesCount,
        dailyLog,
        firstUsedDate
      };
    });
  };

  const handleToggleChore = (id: string) => {
    setChores((prev) =>
      prev.map((chore) =>
        chore.id === id
          ? {
              ...chore,
              completed: !chore.completed,
              completedAt: !chore.completed ? new Date().toISOString() : undefined,
            }
          : chore
      )
    );
  };

  const handleUpdateChore = (id: string, updates: Partial<Chore>) => {
    setChores((prev) =>
      prev.map((chore) =>
        chore.id === id ? { ...chore, ...updates } : chore
      )
    );
  };

  const handleAddChore = (text: string, frequency: ChoreFrequency = 'daily', enableBeforeAfterPhoto?: boolean) => {
    const newChore: Chore = {
      id: `chore-${Date.now()}`,
      text: cleanEmojiText(text),
      completed: false,
      createdAt: new Date().toISOString(),
      frequency,
      enableBeforeAfterPhoto: !!enableBeforeAfterPhoto,
    };
    setChores((prev) => [...prev, newChore]);
  };

  const handleDeleteChore = (id: string) => {
    setChores((prev) => prev.filter((chore) => chore.id !== id));
  };

  const handleResetChores = (frequency?: ChoreFrequency) => {
    setChores((prev) =>
      prev.map((chore) => {
        if (!frequency || chore.frequency === frequency) {
          return {
            ...chore,
            completed: false,
            completedAt: undefined,
          };
        }
        return chore;
      })
    );
  };

  const handleToggleChorePin = (id: string) => {
    setChores((prev) =>
      prev.map((chore) =>
        chore.id === id ? { ...chore, isPinned: !chore.isPinned } : chore
      )
    );
  };

  const handleToggleMemoryPin = (id: string) => {
    setMemories((prev) =>
      prev.map((memory) =>
        memory.id === id ? { ...memory, isPinned: !memory.isPinned } : memory
      )
    );
  };

  const handleToggleRoutinePin = (id: RoutineId) => {
    setRoutines((prev) =>
      prev.map((routine) =>
        routine.id === id ? { ...routine, isPinned: !routine.isPinned } : routine
      )
    );
  };

  const handleUpdateApp = (updatedApp: MonitoredApp) => {
    setMonitoredApps((prev) =>
      prev.map((app) => (app.id === updatedApp.id ? updatedApp : app))
    );
  };

  const handleAddApp = (name: string, category: 'short-form' | 'long-form', minutes: number, iconName: string) => {
    const newApp: MonitoredApp = {
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      category,
      checkInMinutes: minutes,
      iconName,
    };
    setMonitoredApps((prev) => [...prev, newApp]);
  };

  const handleRemoveApp = (id: string) => {
    setMonitoredApps((prev) => prev.filter((app) => app.id !== id));
  };

  const handleToggleRoutineStep = (routineId: RoutineId, stepId: string) => {
    setRoutines((prev) =>
      prev.map((routine) => {
        if (routine.id === routineId) {
          return {
            ...routine,
            steps: routine.steps.map((step) =>
              step.id === stepId ? { ...step, completed: !step.completed } : step
            ),
          };
        }
        return routine;
      })
    );
  };

  const handleUpdateRoutineSteps = (routineId: RoutineId, steps: RoutineStep[]) => {
    setRoutines((prev) =>
      prev.map((routine) => {
        if (routine.id === routineId) {
          return {
            ...routine,
            steps,
          };
        }
        return routine;
      })
    );
  };

  const handleToggleRoutineEnabled = (routineId: RoutineId) => {
    setRoutines((prev) =>
      prev.map((routine) => {
        if (routine.id === routineId) {
          return {
            ...routine,
            enabled: !routine.enabled,
          };
        }
        return routine;
      })
    );
  };

  const handleUpdateRoutineTime = (routineId: RoutineId, time: string) => {
    setRoutines((prev) =>
      prev.map((routine) => {
        if (routine.id === routineId) {
          return {
            ...routine,
            time,
          };
        }
        return routine;
      })
    );
  };

  const handleAddRoutine = (routine: Routine) => {
    const cleaned: Routine = {
      ...routine,
      name: cleanEmojiText(routine.name),
      promptText: cleanEmojiText(routine.promptText),
      steps: (routine.steps || []).map(s => ({ ...s, text: cleanEmojiText(s.text) }))
    };
    setRoutines((prev) => [...prev, cleaned]);
  };

  const handleDeleteRoutine = (routineId: string) => {
    setRoutines((prev) => prev.filter((r) => r.id !== routineId));
  };

  const handleUpdateRoutine = (routineId: string, updates: Partial<Routine>) => {
    setRoutines((prev) =>
      prev.map((r) => (r.id === routineId ? {
        ...r,
        ...updates,
        name: updates.name ? cleanEmojiText(updates.name) : r.name,
        promptText: updates.promptText ? cleanEmojiText(updates.promptText) : r.promptText
      } : r))
    );
  };

  const handleAddRoutineStep = (routineId: string, text: string) => {
    const trimmed = cleanEmojiText(text);
    if (!trimmed) return;
    setRoutines((prev) =>
      prev.map((r) => {
        if (r.id === routineId) {
          const newStep: RoutineStep = {
            id: `${routineId}-step-${Date.now()}`,
            text: trimmed,
            completed: false,
          };
          return { ...r, steps: [...r.steps, newStep] };
        }
        return r;
      })
    );
  };

  // Tab management handlers
  const handleAddTab = (text: string, options?: Partial<TabItem>) => {
    const newTab: TabItem = {
      id: `tab-${Date.now()}`,
      text: cleanEmojiText(text),
      createdAt: new Date().toISOString(),
      lastTouchedAt: new Date().toISOString(),
      isArchived: false,
      ...options
    };
    setTabs(prev => [newTab, ...prev]);
  };

  const handleUpdateTab = (id: string, updates: Partial<TabItem>) => {
    setTabs(prev => prev.map(t => t.id === id ? { ...t, ...updates, lastTouchedAt: new Date().toISOString() } : t));
  };

  const handleDeleteTab = (id: string) => {
    setTabs(prev => prev.filter(t => t.id !== id));
  };

  const handleEnterSingleTask = (taskText: string) => {
    setFocusMode({
      isActive: true,
      task: taskText,
      durationMinutes: 15,
      secondsRemaining: 15 * 60,
      totalDurationSeconds: 15 * 60
    });
    setActiveTab('home');
  };

  const handlePickForMe = () => {
    const activeTabs = tabs.filter(t => !t.isArchived);
    if (activeTabs.length === 0) return;
    const randomIndex = Math.floor(Math.random() * activeTabs.length);
    const chosen = activeTabs[randomIndex];
    handleEnterSingleTask(chosen.text);
  };

  const handleAddMoodCheckIn = (newCheckIn: MoodCheckIn) => {
    setMoodCheckIns(prev => [...prev, newCheckIn]);
  };

  const roughDayMode = todayMode === 'rough_day';

  const getIsNightActive = () => {
    if (nighttimeModeOverride !== null) return nighttimeModeOverride;
    if (nighttimeModeSetting === 'always') return true;
    if (nighttimeModeSetting === 'disabled') return false;
    
    // Auto mode
    const currentHour = new Date().getHours();
    const bedtime = routines.find(r => r.id === 'bedtime');
    let bedtimeHour = 22; // default
    if (bedtime && bedtime.time) {
      const parts = bedtime.time.split(':');
      if (parts.length > 0) {
        const h = parseInt(parts[0], 10);
        if (!isNaN(h)) bedtimeHour = h;
      }
    }
    
    return currentHour >= bedtimeHour || currentHour < 6;
  };

  const isNightActive = false;
  const isNightWithDusk = false;
  const themeVariables = getThemeVariables(colorTheme, false, customPrimaryColor, customAccentColor);

  // Auto-scroll-to-top on tab or subtab change
  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
  }, [activeTab, mymindActiveSubTab, settingsActiveSubTab]);

  const getActiveViewTitle = (): string => {
    switch (activeTab) {
      case 'home':
        return 'My Space';
      case 'mymind': {
        const subNames: Record<string, string> = {
          anchors: 'Anchors',
          memory: 'Memory',
          worthdoing: 'Worth Doing',
          routines: 'Routines',
          feelings: 'Feelings',
          toolkit: 'Toolkit',
          captured: 'Captured',
          todo: 'To-Do',
        };
        const sub = subNames[mymindActiveSubTab] || 'Anchors';
        return `My Mind • ${sub}`;
      }
      case 'transitions':
        return 'My Time';
      case 'tabs':
        return 'Open Loops';
      case 'settings': {
        const subNames: Record<string, string> = {
          apps: 'Monitors',
          tone: 'Vibe',
          permissions: 'Permissions',
          household: 'Household',
          data: 'Data Dashboard',
          info: 'App Info',
        };
        const sub = subNames[settingsActiveSubTab] || 'Monitors';
        return `Settings • ${sub}`;
      }
      case 'simulator':
        return 'Simulator';
      default:
        return 'My Space';
    }
  };

  return (
    <div 
      className={`min-h-screen w-full flex flex-col items-center p-4 sm:p-6 select-none md:justify-center transition-colors duration-500 theme-customized ${
        isNightWithDusk 
          ? 'bg-[#110907] text-[#e3ccb8]' 
          : 'bg-[#f7f5f0] text-[#2c3e2b]'
      }`}
      style={themeVariables as CSSProperties}
    >
      
      {/* Outer framing wrapper (makes it look like an elegant tablet/device frame on larger desktops) */}
      <div className={`w-full max-w-2xl rounded-[28px] sm:rounded-[36px] border shadow-lg flex flex-col overflow-hidden h-[100dvh] max-h-[100dvh] sm:h-[88vh] sm:max-h-[850px] transition-all duration-500 device-container relative ${
        isNightWithDusk 
          ? 'bg-[#1c1210] border-[#2d1e1b] shadow-[#000]/60' 
          : 'bg-[#fbfaf5] border-[#edeae1]'
      }`}>
        
        {/* Soft, low-stimulation, brand title bar */}
        <header className="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-[#f1ede4] bg-[#fbfaf5] flex items-center justify-between gap-4 transition-colors duration-500 sticky top-0 z-30 shrink-0 shadow-2xs backdrop-blur-md">
          {/* 1. App Title */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 bg-[#e6ede8] text-[#8ba88f] shadow-3xs">
              <Sparkles size={16} className="animate-spin-slow shrink-0" />
            </div>
            <h1 className="font-extrabold tracking-tight text-sm sm:text-base leading-none text-[#2c3e2b] whitespace-nowrap shrink-0">
              Gentle Reminder
            </h1>
          </div>

          {/* 2. Top Header Controls: Settings Gear & Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Top-corner Settings/Control center gear button */}
            <button
              onClick={() => setActiveTab('settings')}
              className={`p-1.5 sm:p-2 rounded-full transition-all cursor-pointer shrink-0 flex items-center justify-center border border-transparent ${
                activeTab === 'settings'
                  ? 'text-[#8ba88f] bg-[#e6ede8] shadow-3xs border-[#8ba88f]/30'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#ede9dc]'
              }`}
              title="Settings Control Center"
              id="header-control-center"
              aria-label="Settings Control Center"
            >
              <Settings size={18} />
            </button>

            {/* Top-right App Shortcut & Guided Tour Dropdown Menu Pill */}
            <AppShortcutMenu
              isOpen={showShortcutMenu}
              onToggle={() => setShowShortcutMenu(prev => !prev)}
              onClose={() => setShowShortcutMenu(false)}
              isNightActive={false}
              onStartTour={() => setShowTourModal(true)}
              onNavigate={(tab) => setActiveTab(tab)}
              onSetMyMindSubTab={(sub) => { setActiveTab('mymind'); setMymindActiveSubTab(sub); }}
              onSetSettingsSubTab={handleNavigateToSettingsSubTab}
              onOpenBrainDump={(mode) => handleOpenBrainDump(mode)}
              onOpenSparkMenu={() => setShowSparkMenu(true)}
              onToggleCustomizeTiles={() => setShowCustomizeTiles(prev => !prev)}
              onUpdateTodayMode={handleUpdateTodayMode}
            />
          </div>
        </header>

        {/* Main interactive screen workspace container */}
        <main ref={mainContentRef} className="flex-1 p-5 sm:p-7 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'home' && (
                <HomeScreen
                  memories={memories}
                  chores={chores}
                  routines={routines}
                  tabs={tabs}
                  onUpdateTab={handleUpdateTab}
                  onToggleChorePin={handleToggleChorePin}
                  onToggleMemoryPin={handleToggleMemoryPin}
                  onToggleRoutinePin={handleToggleRoutinePin}
                  appTone={appTone}
                  focusMode={focusMode}
                  onUpdateFocusMode={setFocusMode}
                  onToggleRoutineStep={handleToggleRoutineStep}
                  onNavigate={(tab) => {
                    if (tab === 'mind' || tab === 'mymind') {
                      setActiveTab('mymind');
                    } else if (tab === 'memory' || tab === 'anchors' || tab === 'captured') {
                      setActiveTab('mymind');
                      setMymindActiveSubTab('memory');
                    } else if (tab === 'chores' || tab === 'worthdoing') {
                      setActiveTab('mymind');
                      setMymindActiveSubTab('worthdoing');
                    } else {
                      setActiveTab(tab as any);
                    }
                  }}
                  onNavigateToSettingsSubTab={handleNavigateToSettingsSubTab}
                  isNightActive={isNightActive}
                  todaysTasks={todaysTasks}
                  onUpdateTodaysTasks={setTodaysTasks}
                  tomorrowsTasks={tomorrowsTasks}
                  onUpdateTomorrowsTasks={setTomorrowsTasks}
                  nighttimeNotes={nighttimeNotes}
                  onUpdateNighttimeNotes={setNighttimeNotes}
                  onToggleRoutineEnabled={handleToggleRoutineEnabled}
                  onUpdateRoutineTime={handleUpdateRoutineTime}
                  onUpdateRoutineSteps={handleUpdateRoutineSteps}
                  onToggleChore={handleToggleChore}
                  onOpenBrainDump={handleOpenBrainDump}
                  homeTiles={homeTiles}
                  onUpdateHomeTiles={setHomeTiles}
                  moodCheckIns={moodCheckIns}
                  onAddMoodCheckIn={handleAddMoodCheckIn}
                  roughDayMode={roughDayMode}
                  isFeelingsTabPinned={isFeelingsTabPinned}
                  onToggleFeelingsPin={handleToggleFeelingsPin}
                  isDailyFlowPinned={isDailyFlowPinned}
                  onToggleDailyFlowPin={handleToggleDailyFlowPin}
                  isWeeklyFlowPinned={isWeeklyFlowPinned}
                  onToggleWeeklyFlowPin={handleToggleWeeklyFlowPin}
                  isEstimatorPinned={isEstimatorPinned}
                  onToggleEstimatorPin={handleToggleEstimatorPin}
                  isDataDashboardPinned={isDataDashboardPinned}
                  onToggleDataDashboardPin={handleToggleDataDashboardPin}
                  isTimeCompanionPinned={isTimeCompanionPinned}
                  onToggleTimeCompanionPin={handleToggleTimeCompanionPin}
                  isFocusModePinned={isFocusModePinned}
                  onToggleFocusModePin={handleToggleFocusModePin}
                  favoriteRitualIds={favoriteRitualIds}
                  onToggleFavoriteRitual={handleToggleFavoriteRitual}
                  todayMode={todayMode}
                  onUpdateTodayMode={handleUpdateTodayMode}
                  onSetMyMindSubTab={(sub) => { setActiveTab('mymind'); setMymindActiveSubTab(sub as any); }}
                  onSetInitialChoreFrequency={(freq) => setInitialChoreFrequency(freq)}
                  onSetSettingsSubTab={(sub) => { setActiveTab('settings'); setSettingsActiveSubTab(sub); }}
                  behaviorStats={behaviorStats}
                  isTabsWidgetPinned={isTabsWidgetPinned}
                  onToggleTabsWidgetPin={handleToggleTabsWidgetPin}
                  showCustomizeTiles={showCustomizeTiles}
                  setShowCustomizeTiles={setShowCustomizeTiles}
                  onOpenSparkMenu={() => setShowSparkMenu(true)}
                  onAcknowledgeMemory={handleAcknowledgeMemory}
                  onConvertMemoryToOpenLoop={handleConvertMemoryToOpenLoop}
                  dailyWellnessLog={dailyWellnessLog}
                  onUpdateWellnessLog={handleUpdateWellnessLog}
                  isBodyBasicsPinned={isBodyBasicsPinned}
                  onToggleBodyBasicsPin={handleToggleBodyBasicsPin}
                  isBodyScanPinned={isBodyScanPinned}
                  onToggleBodyScanPin={handleToggleBodyScanPin}
                  isSunlightPinned={isSunlightPinned}
                  onToggleSunlightPin={handleToggleSunlightPin}
                  isCountdownPlannerPinned={isCountdownPlannerPinned}
                  onToggleCountdownPlannerPin={handleToggleCountdownPlannerPin}
                  onOpenBodyBasicsModal={() => setShowBodyBasicsModal(true)}
                  onOpenHouseholdSetup={() => setShowHouseholdSetupModal(true)}
                  hasOptedInHousehold={householdCircumstances.hasOptedIn}
                  householdCircumstances={householdCircumstances}
                  onUpdateHouseholdCircumstances={handleSaveHouseholdCircumstances}
                  householdReferenceInfo={householdReferenceInfo}
                  onUpdateHouseholdReferenceInfo={handleUpdateHouseholdReferenceInfo}
                />
              )}
              {activeTab === 'mymind' && (
                <MyMindScreen
                  memories={memories}
                  chores={chores}
                  routines={routines}
                  onToggleRoutineStep={handleToggleRoutineStep}
                  onToggleRoutinePin={handleToggleRoutinePin}
                  onToggleRoutineEnabled={handleToggleRoutineEnabled}
                  onUpdateRoutineTime={handleUpdateRoutineTime}
                  onUpdateRoutineSteps={handleUpdateRoutineSteps}
                  onAddRoutine={handleAddRoutine}
                  onDeleteRoutine={handleDeleteRoutine}
                  onUpdateRoutine={handleUpdateRoutine}
                  onReorderRoutines={handleReorderRoutines}
                  appTone={appTone}
                  isNightActive={isNightActive}
                  onAddMemory={handleAddMemory}
                  onDeleteMemory={handleDeleteMemory}
                  onToggleMemoryPin={handleToggleMemoryPin}
                  onAcknowledgeMemory={handleAcknowledgeMemory}
                  onConvertMemoryToOpenLoop={handleConvertMemoryToOpenLoop}
                  onAddChore={handleAddChore}
                  onToggleChore={handleToggleChore}
                  onUpdateChore={handleUpdateChore}
                  onToggleChorePin={handleToggleChorePin}
                  onDeleteChore={handleDeleteChore}
                  onResetChores={handleResetChores}
                  cameraPermissionEnabled={cameraPermissionEnabled}
                  setCameraPermissionEnabled={setCameraPermissionEnabled}
                  galleryPermissionEnabled={galleryPermissionEnabled}
                  setGalleryPermissionEnabled={setGalleryPermissionEnabled}
                  onOpenBrainDump={handleOpenBrainDump}
                  moodCheckIns={moodCheckIns}
                  onAddMoodCheckIn={handleAddMoodCheckIn}
                  activeSubTab={mymindActiveSubTab}
                  onActiveSubTabChange={setMymindActiveSubTab}
                  isFeelingsTabPinned={isFeelingsTabPinned}
                  onToggleFeelingsPin={handleToggleFeelingsPin}
                  isDailyFlowPinned={isDailyFlowPinned}
                  onToggleDailyFlowPin={handleToggleDailyFlowPin}
                  isWeeklyFlowPinned={isWeeklyFlowPinned}
                  onToggleWeeklyFlowPin={handleToggleWeeklyFlowPin}
                  isEstimatorPinned={isEstimatorPinned}
                  onToggleEstimatorPin={handleToggleEstimatorPin}
                  onNavigateToSettingsSubTab={handleNavigateToSettingsSubTab}
                  onOpenSparkMenu={() => setShowSparkMenu(true)}
                  todaysTasks={todaysTasks}
                  onUpdateTodaysTasks={setTodaysTasks}
                  tomorrowsTasks={tomorrowsTasks}
                  onUpdateTomorrowsTasks={setTomorrowsTasks}
                  isPlannerPinned={isPlannerPinned}
                  onTogglePlannerPin={handleTogglePlannerPin}
                  dailyWellnessLog={dailyWellnessLog}
                  onUpdateWellnessLog={handleUpdateWellnessLog}
                  isBodyBasicsPinned={isBodyBasicsPinned}
                  onToggleBodyBasicsPin={handleToggleBodyBasicsPin}
                  isBodyScanPinned={isBodyScanPinned}
                  onToggleBodyScanPin={handleToggleBodyScanPin}
                  isSunlightPinned={isSunlightPinned}
                  onToggleSunlightPin={handleToggleSunlightPin}
                  onOpenBodyBasicsModal={() => setShowBodyBasicsModal(true)}
                  onAddPlannerTask={handleAddPlannerTaskSafely}
                  householdReferenceInfo={householdReferenceInfo}
                  onUpdateHouseholdReferenceInfo={handleUpdateHouseholdReferenceInfo}
                  householdCircumstances={householdCircumstances}
                  onUpdateHouseholdCircumstances={handleSaveHouseholdCircumstances}
                  onOpenHouseholdSetup={() => setShowHouseholdSetupModal(true)}
                  initialChoreFrequency={initialChoreFrequency}
                  gentleCommSettings={gentleCommSettings}
                  onUpdateGentleCommSettings={handleUpdateGentleCommSettings}
                  gentleCommLogs={gentleCommLogs}
                  onAddGentleCommLog={handleAddGentleCommLog}
                  isGentleCommPinned={isGentleCommPinned}
                  onToggleGentleCommPin={handleToggleGentleCommPin}
                />
              )}
              {activeTab === 'tabs' && (
                <TabsScreen
                  tabs={tabs}
                  memories={memories}
                  appTone={appTone}
                  isNightActive={isNightActive}
                  onAddTab={handleAddTab}
                  onUpdateTab={handleUpdateTab}
                  onDeleteTab={handleDeleteTab}
                  onPickForMe={handlePickForMe}
                  onEnterSingleTask={handleEnterSingleTask}
                  isTabsWidgetPinned={isTabsWidgetPinned}
                  onToggleTabsWidgetPin={handleToggleTabsWidgetPin}
                  onReorderTabs={setTabs}
                  onAcknowledgeMemory={handleAcknowledgeMemory}
                  onConvertMemoryToOpenLoop={handleConvertMemoryToOpenLoop}
                  onAddChore={handleAddChore}
                />
              )}
              {activeTab === 'transitions' && (
                <TransitionsScreen
                  routines={routines}
                  onToggleRoutineStep={handleToggleRoutineStep}
                  onToggleRoutinePin={handleToggleRoutinePin}
                  isNightActive={isNightActive}
                  appTone={appTone}
                  onOpenBrainDump={handleOpenBrainDump}
                  isTimeCompanionPinned={isTimeCompanionPinned}
                  onToggleTimeCompanionPin={handleToggleTimeCompanionPin}
                  favoriteRitualIds={favoriteRitualIds}
                  onToggleFavoriteRitual={handleToggleFavoriteRitual}
                  focusMode={focusMode}
                  onUpdateFocusMode={setFocusMode}
                  isFocusModePinned={isFocusModePinned}
                  onToggleFocusModePin={handleToggleFocusModePin}
                  isEstimatorPinned={isEstimatorPinned}
                  onToggleEstimatorPin={handleToggleEstimatorPin}
                  isCountdownPlannerPinned={isCountdownPlannerPinned}
                  onToggleCountdownPlannerPin={handleToggleCountdownPlannerPin}
                  onOpenSparkMenu={() => setShowSparkMenu(true)}
                  onNavigateToSettingsSubTab={handleNavigateToSettingsSubTab}
                />
              )}
              {activeTab === 'settings' && (
                <SettingsScreen
                  monitoredApps={monitoredApps}
                  routines={routines}
                  appTone={appTone}
                  onUpdateTone={setAppTone}
                  colorTheme={colorTheme}
                  onUpdateColorTheme={setColorTheme}
                  customPrimaryColor={customPrimaryColor}
                  onUpdateCustomPrimaryColor={setCustomPrimaryColor}
                  customAccentColor={customAccentColor}
                  onUpdateCustomAccentColor={setCustomAccentColor}
                  overlayPermissionEnabled={overlayPermissionEnabled}
                  setOverlayPermissionEnabled={setOverlayPermissionEnabled}
                  usagePermissionEnabled={usagePermissionEnabled}
                  setUsagePermissionEnabled={setUsagePermissionEnabled}
                  cameraPermissionEnabled={cameraPermissionEnabled}
                  setCameraPermissionEnabled={setCameraPermissionEnabled}
                  galleryPermissionEnabled={galleryPermissionEnabled}
                  setGalleryPermissionEnabled={setGalleryPermissionEnabled}
                  onUpdateApp={handleUpdateApp}
                  onAddApp={handleAddApp}
                  onRemoveApp={handleRemoveApp}
                  onToggleRoutineEnabled={handleToggleRoutineEnabled}
                  onUpdateRoutineSteps={handleUpdateRoutineSteps}
                  onUpdateRoutineTime={handleUpdateRoutineTime}
                  onAddRoutine={handleAddRoutine}
                  onDeleteRoutine={handleDeleteRoutine}
                  onUpdateRoutine={handleUpdateRoutine}
                  isNightActive={isNightWithDusk}
                  nighttimeModeSetting={nighttimeModeSetting}
                  onUpdateNighttimeModeSetting={setNighttimeModeSetting}
                  nighttimeModeOverride={nighttimeModeOverride}
                  onUpdateNighttimeModeOverride={setNighttimeModeOverride}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                  chores={chores}
                  memories={memories}
                  tabs={tabs}
                  moodCheckIns={moodCheckIns}
                  behaviorStats={behaviorStats}
                  isDataDashboardPinned={isDataDashboardPinned}
                  onToggleDataDashboardPin={handleToggleDataDashboardPin}
                  activeSubTab={settingsActiveSubTab}
                  onActiveSubTabChange={setSettingsActiveSubTab}
                  activeDataSubTab={settingsDataSubTab}
                  onActiveDataSubTabChange={setSettingsDataSubTab}
                  nighttimeNotes={nighttimeNotes}
                  onDeleteNighttimeNote={handleDeleteSingleNighttimeNote}
                  onOpenBrainDump={handleOpenBrainDump}
                  householdCircumstances={householdCircumstances}
                  onSaveHouseholdCircumstances={handleSaveHouseholdCircumstances}
                  onOpenHouseholdSetup={() => setShowHouseholdSetupModal(true)}
                  lifeEvents={lifeEvents}
                  onAddLifeEvent={handleAddLifeEvent}
                  onDeleteLifeEvent={handleDeleteLifeEvent}
                  householdReferenceInfo={householdReferenceInfo}
                  onUpdateHouseholdReferenceInfo={handleUpdateHouseholdReferenceInfo}
                  gentleCommSettings={gentleCommSettings}
                  onUpdateGentleCommSettings={handleUpdateGentleCommSettings}
                  gentleCommLogs={gentleCommLogs}
                  onDeleteGentleCommLog={handleDeleteGentleCommLog}
                />
              )}
              {activeTab === 'simulator' && (
                <SimulatorScreen
                  monitoredApps={monitoredApps}
                  appTone={appTone}
                  focusMode={focusMode}
                  overlayPermissionEnabled={overlayPermissionEnabled}
                  onAddMemory={handleAddMemory}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                  isNightActive={isNightActive}
                  onTrackBehavior={handleTrackBehavior}
                  onNavigateToSettingsSubTab={handleNavigateToSettingsSubTab}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom tab bar navigation interface formatted for Material 3 Bottom Navigation */}
        <nav className="border-t border-[#f1ede4] bg-[#fbfaf5] py-2 pb-3 flex justify-around items-center z-30 shrink-0 transition-all duration-500 min-h-[76px] sticky bottom-0 shadow-2xs backdrop-blur-md">
          {[
            { id: 'home', label: 'My Space', icon: Home },
            { id: 'mymind', label: 'My Mind', icon: Brain },
            { id: 'transitions', label: 'My Time', icon: Compass },
            { id: 'tabs', label: 'Open Loops', icon: Sliders }
          ].map((item) => {
            const isActive = activeTab === item.id;
            const IconComponent = item.icon;
            
            // Text colors based on current active tab
            let activeTextClass = 'text-[#8ba88f]';
            if (item.id === 'mymind') activeTextClass = 'text-[#d98a6c]';
            if (item.id === 'transitions') activeTextClass = 'text-[#e76f51]';

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  if (mainContentRef.current) {
                    mainContentRef.current.scrollTop = 0;
                  }
                }}
                className="flex flex-col items-center flex-1 py-1 text-center transition-all cursor-pointer relative group focus:outline-hidden"
                title={`${item.label} Screen`}
                id={`nav-tab-${item.id}`}
              >
                {/* Active Pill Indicator in Material 3 */}
                <div className={`w-14 h-8 rounded-full flex items-center justify-center mb-1.5 transition-all duration-200 relative ${
                  isActive 
                    ? 'bg-[#e6ede8] text-[#8ba88f] dark:bg-[#2d1e1b] dark:text-[#e6855e] theme-customized' 
                    : 'text-stone-400 hover:text-stone-600 dark:text-[#fceee0] dark:hover:text-white'
                }`}
                style={
                  isActive 
                    ? { 
                        backgroundColor: 'var(--theme-accent-primary-light)', 
                        color: 'var(--theme-accent-primary)' 
                      }
                    : undefined
                }>
                  <IconComponent size={20} className={`transition-transform duration-200 ${isActive ? 'scale-105 stroke-[2.5px]' : 'stroke-[2px] group-hover:scale-105'}`} />
                </div>
                
                {/* Text Label */}
                <span className={`text-[11px] tracking-wide transition-colors duration-200 font-sans ${
                  isActive 
                    ? 'font-bold text-stone-800 dark:text-[#f4e2c6] theme-customized' 
                    : 'font-medium text-stone-400 dark:text-[#fceee0]'
                }`}
                style={
                  isActive 
                    ? { color: 'var(--theme-text-main)' } 
                    : { color: 'var(--theme-text-muted)' }
                }>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Unified Brain Dump & Nighttime Notes Modal */}
      <BrainDumpModal
        isOpen={showBrainDumpModal}
        onClose={handleCloseBrainDump}
        appTone={appTone}
        isNightActive={isNightWithDusk}
        onSaveNote={handleSaveBrainDumpNote}
        recentNotes={nighttimeNotes}
        onClearNotes={handleClearBrainDumps}
        onDeleteSingleNote={handleDeleteSingleNighttimeNote}
        onSortExistingNote={handleSortExistingNighttimeNote}
        initialMode={brainDumpModalMode}
        onModeChange={handleBrainDumpModeChange}
        onNavigateToSettingsSubTab={handleNavigateToSettingsSubTab}
        onNavigateToOpenTabs={() => {
          handleCloseBrainDump();
          setActiveTab('tabs');
        }}
      />

      {/* Spark Menu Modal Overlay */}
      <SparkMenu
        isOpen={showSparkMenu}
        onClose={() => setShowSparkMenu(false)}
        isNightActive={isNightActive}
      />

      {/* Body Basics Check-In Standalone Modal */}
      <AnimatePresence>
        {showBodyBasicsModal && (
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-[999] overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="w-full max-w-lg my-8"
            >
              <BodyBasicsCheckIn
                isNightActive={isNightActive}
                appTone={appTone}
                dailyWellnessLog={dailyWellnessLog}
                onUpdateWellnessLog={handleUpdateWellnessLog}
                isPinned={isBodyBasicsPinned}
                onTogglePin={handleToggleBodyBasicsPin}
                onCloseModal={() => setShowBodyBasicsModal(false)}
                isModal={true}
                onAddPlannerTask={handleAddPlannerTaskSafely}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Guided App Tour Modal Overlay */}
      <AppTourModal
        isOpen={showTourModal}
        onClose={() => setShowTourModal(false)}
        isNightActive={isNightWithDusk}
        onNavigate={(tab) => setActiveTab(tab)}
        onSetSettingsSubTab={handleNavigateToSettingsSubTab}
        onToggleCustomizeTiles={() => setShowCustomizeTiles(true)}
        onUpdateTodayMode={handleUpdateTodayMode}
        onOpenBrainDump={(mode) => handleOpenBrainDump(mode)}
        onOpenSparkMenu={() => setShowSparkMenu(true)}
      />

      {/* Memory Anchor to Open Loops Categorization Modal */}
      <CategorizeMemoryModal
        isOpen={!!convertingMemory}
        memory={convertingMemory}
        existingTabs={tabs}
        onClose={() => setConvertingMemory(null)}
        onConfirm={handleConfirmCategorizeMemory}
        isNightActive={isNightWithDusk}
      />

      {/* Household Circumstances Setup Modal */}
      <HouseholdSetupModal
        isOpen={showHouseholdSetupModal}
        onClose={() => setShowHouseholdSetupModal(false)}
        currentCircumstances={householdCircumstances}
        onSaveCircumstances={handleSaveHouseholdCircumstances}
      />

      {/* Persistent On-Screen Countdown Reminder Overlay */}
      <ActiveCountdownOverlay onNavigateToTransitions={() => setActiveTab('transitions')} />

      {/* Gentle In-App Open Loop Reminder Alert Banner */}
      <OpenLoopReminderAlert
        dueTab={activeDueOpenLoopTab}
        onDismiss={handleDismissOpenLoopAlert}
        onSnooze={handleSnoozeOpenLoopAlert}
        onOpenLoop={(tabId) => {
          setActiveTab('tabs');
          handleDismissOpenLoopAlert(tabId);
        }}
        isNightActive={isNightWithDusk}
      />

      {/* Gentle, sensor-safe footer note */}
      <footer className={`text-center text-[10.5px] mt-4 max-w-md leading-relaxed select-none transition-colors duration-500 ${
        isNightWithDusk ? 'text-[#a89284]' : 'text-[#7e8c7d]'
      }`}>
        <p className="font-semibold flex items-center justify-center gap-1">
          Made with <Heart size={10} className="fill-[#d98a6c] text-[#d98a6c]" /> to protect your focus and mental comfort.
        </p>
        <p className={`mt-0.5 transition-colors ${isNightWithDusk ? 'text-[#7c6359]' : 'text-[#aba595]'}`}>
          All settings and entries are stored locally and privately on your browser.
        </p>
      </footer>
    </div>
  );
}
