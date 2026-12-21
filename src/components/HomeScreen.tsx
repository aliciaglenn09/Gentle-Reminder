import { motion, AnimatePresence } from 'motion/react';
import { MemoryItem, Chore, Routine, RoutineStep, AppTone, FocusModeState, RoutineId, PlannerTask, NighttimeNote, HomeTile, MoodCheckIn, TabItem, BehaviorStats, HouseholdCircumstances, HouseholdReferenceInfo } from '../types';
import { 
  Brain, CheckSquare, Sparkles, Heart, ChevronRight, Sun, Moon, Check, 
  ChevronLeft, Star, Calendar, Clock, Compass, Zap, Pill, Utensils, 
  Briefcase, FileText, Play, RotateCcw, Hourglass, Trash2, Bell, Volume2,
  Smile, Sliders, X, TrendingUp, ChevronUp, ChevronDown, BookOpen, Layers,
  HelpCircle, Plus, Dumbbell, GraduationCap, Droplets, Wind, Shirt, ShieldCheck, Camera,
  Anchor, MessageSquare, SunMedium, Activity, Coffee, Eye
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import DailyPlanner from './DailyPlanner';
import BodyBasicsCheckIn, { DailyWellnessLog } from './BodyBasicsCheckIn';
import BodyScanTool from './BodyScanTool';
import CountdownPlanner from './CountdownPlanner';
import AppointmentReminderModule from './AppointmentReminderModule';
import { ROUTINE_COPY, PLANNER_COPY, getToneHeartColor } from '../toneData';
import { RITUAL_IDEAS } from './TransitionsScreen';
import { isSchoolActive } from '../utils/householdSuggestions';
import SemesterProgressCard from './SemesterProgressCard';
import { useAllFavoritedTools, isToolFavorited, toggleToolFavorite, CANONICAL_TOOL_ID_MAP } from '../utils/sectionState';

interface HomeScreenProps {
  memories: MemoryItem[];
  chores: Chore[];
  routines: Routine[];
  tabs: TabItem[];
  appTone: AppTone;
  focusMode: FocusModeState;
  onUpdateFocusMode: (state: FocusModeState) => void;
  onToggleRoutineStep: (routineId: RoutineId, stepId: string) => void;
  onNavigate: (tab: any) => void;
  userName?: string;
  isNightActive: boolean;
  todaysTasks: PlannerTask[];
  onUpdateTodaysTasks: React.Dispatch<React.SetStateAction<PlannerTask[]>>;
  tomorrowsTasks: PlannerTask[];
  onUpdateTomorrowsTasks: React.Dispatch<React.SetStateAction<PlannerTask[]>>;
  nighttimeNotes: NighttimeNote[];
  onUpdateNighttimeNotes: React.Dispatch<React.SetStateAction<NighttimeNote[]>>;
  onToggleRoutineEnabled: (routineId: RoutineId) => void;
  onUpdateRoutineTime: (routineId: RoutineId, time: string) => void;
  onUpdateRoutineSteps?: (routineId: string, steps: RoutineStep[]) => void;
  onToggleChore?: (id: string) => void;
  onOpenBrainDump: (mode: 'general' | 'nighttime' | 'nightmare') => void;
  // Customizable Tiles, Mood Logging & Rough Day
  homeTiles: HomeTile[];
  onUpdateHomeTiles: React.Dispatch<React.SetStateAction<HomeTile[]>>;
  moodCheckIns: MoodCheckIn[];
  onAddMoodCheckIn: (mood: MoodCheckIn) => void;
  roughDayMode: boolean;
  onUpdateTab?: (id: string, updates: Partial<TabItem>) => void;
  onToggleChorePin?: (id: string) => void;
  onToggleMemoryPin?: (id: string) => void;
  onToggleRoutinePin?: (id: string) => void;
  isFeelingsTabPinned?: boolean;
  onToggleFeelingsPin?: () => void;
  isDailyFlowPinned?: boolean;
  onToggleDailyFlowPin?: () => void;
  isWeeklyFlowPinned?: boolean;
  onToggleWeeklyFlowPin?: () => void;
  isEstimatorPinned?: boolean;
  onToggleEstimatorPin?: () => void;
  isDataDashboardPinned?: boolean;
  onToggleDataDashboardPin?: () => void;
  isTimeCompanionPinned?: boolean;
  onToggleTimeCompanionPin?: () => void;
  favoriteRitualIds?: string[];
  onToggleFavoriteRitual?: (id: string) => void;
  todayMode?: 'standard' | 'rough_day' | 'focus_push';
  onUpdateTodayMode?: (mode: 'standard' | 'rough_day' | 'focus_push') => void;
  onSetMyMindSubTab?: (subTab: 'captured' | 'todo' | 'routines' | 'feelings' | 'worthdoing' | 'toolkit') => void;
  onSetInitialChoreFrequency?: (freq: any) => void;
  onSetSettingsSubTab?: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info') => void;
  onNavigateToSettingsSubTab?: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info', dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips') => void;
  behaviorStats: BehaviorStats;
  onOpenHouseholdSetup?: () => void;
  hasOptedInHousehold?: boolean;
  isTabsWidgetPinned?: boolean;
  onToggleTabsWidgetPin?: () => void;
  isFocusModePinned?: boolean;
  onToggleFocusModePin?: () => void;
  showCustomizeTiles?: boolean;
  setShowCustomizeTiles?: (show: boolean) => void;
  onOpenSparkMenu?: () => void;
  onAcknowledgeMemory?: (id: string) => void;
  onConvertMemoryToOpenLoop?: (memory: MemoryItem) => void;
  dailyWellnessLog?: DailyWellnessLog;
  onUpdateWellnessLog?: (updates: Partial<DailyWellnessLog>) => void;
  isBodyBasicsPinned?: boolean;
  onToggleBodyBasicsPin?: () => void;
  isBodyScanPinned?: boolean;
  onToggleBodyScanPin?: () => void;
  isSunlightPinned?: boolean;
  onToggleSunlightPin?: () => void;
  isCountdownPlannerPinned?: boolean;
  onToggleCountdownPlannerPin?: () => void;
  onOpenBodyBasicsModal?: () => void;
  householdCircumstances?: HouseholdCircumstances;
  onUpdateHouseholdCircumstances?: (circumstances: HouseholdCircumstances) => void;
  householdReferenceInfo?: HouseholdReferenceInfo;
  onUpdateHouseholdReferenceInfo?: (info: HouseholdReferenceInfo) => void;
}

const GENTLE_PROMPTS = [
  "Notice the weight of your body resting where you are. You are here, and that is enough.",
  "Look around and spot three things that are a soothing shade of green or brown.",
  "Unclench your jaw, drop your shoulders, and take one full, deep breath.",
  "No rush. The things that need to get done will wait. Your peace comes first.",
  "If your mind is racing, that's okay. Let the thoughts pass like fluffy clouds."
];

const NIGHTTIME_COPY: Record<AppTone, { title: string; description: string }> = {
  warm: {
    title: 'Cozy Bedtime Brain Dump',
    description: "Is your mind racing? Scribble down any thoughts, worries, or plans so you can let them go and sleep peacefully."
  },
  friendly: {
    title: 'Nighttime Thoughts',
    description: "Got a million thoughts? Type them all out here to get them out of your head and onto the page."
  },
  direct: {
    title: 'Night Notes',
    description: "Free-write notes. Clear your mind of active thoughts before sleeping."
  },
  straightforward: {
    title: 'Nighttime Journal',
    description: "Jot down anything keeping you awake. No order, no pressure."
  },
  witty: {
    title: 'Insomnia Scribbles',
    description: "Brain won't shut up? Vent here so you can finally get those Zs."
  },
  hype: {
    title: 'NIGHTTIME POWER VENT!',
    description: "RAW MIND DUMP! GET IT OUT OF YOUR HEAD SO YOU CAN REST UP AND DOMINATE TOMORROW!"
  },
  zen: {
    title: 'Peaceful Release',
    description: "Breathe. Let your thoughts flow onto the page, then let them drift away in quiet presence."
  },
  coach: {
    title: 'End of Day Log',
    description: "File all unresolved thoughts. Clear mental memory for overnight rest."
  },
  minimalist: {
    title: 'Notes.',
    description: "Type thoughts. Clear mind."
  }
};

const RITUAL_DETAILS: Record<string, { bg: string; text: string; icon: any; colorClass: string; label: string; desc: string }> = {
  morning: { bg: 'bg-[#fff9db]', text: 'text-[#d9a406]', icon: Sun, colorClass: 'text-[#d9a406]', label: 'Morning Routine', desc: 'Set a gentle intention for your day.' },
  bedtime: { bg: 'bg-[#f4f0fa]', text: 'text-[#7d5bb5]', icon: Moon, colorClass: 'text-[#7d5bb5]', label: 'Bedtime Routine', desc: 'Wind down comfortably for a deep sleep.' },
  skincare: { bg: 'bg-[#fcefe9]', text: 'text-[#e07a5f]', icon: Sparkles, colorClass: 'text-[#e07a5f]', label: 'Skincare Routine', desc: 'Brief, refreshing 5-step skincare moment.' },
  workout: { bg: 'bg-[#eef5ee]', text: 'text-[#2c6e3b]', icon: Dumbbell, colorClass: 'text-[#2c6e3b]', label: 'Quick Workout Routine', desc: '5 brief body movement & stretch steps.' },
  mealtime: { bg: 'bg-[#eef9f2]', text: 'text-[#2a9d8f]', icon: Utensils, colorClass: 'text-[#2a9d8f]', label: 'Meal-time Ritual', desc: 'Pause to nourish your body and screen-free mind.' },
  medication: { bg: 'bg-[#e8f1f5]', text: 'text-[#3a86c8]', icon: Pill, colorClass: 'text-[#3a86c8]', label: 'Medication Reminder', desc: 'A quick, supportive moment for your health.' },
  leaving_work: { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Briefcase, colorClass: 'text-[#e76f51]', label: 'Leaving Work Buffer', desc: 'Transition gently from work into personal space.' }
};

const getTinyFirstStep = (taskText: string): string => {
  const text = taskText.toLowerCase();
  if (text.includes('plant') || text.includes('water')) {
    return "Just walk over and touch the watering can or plant soil. You don't need to pour water yet";
  }
  if (text.includes('dish') || text.includes('kitchen') || text.includes('plate')) {
    return "Just stand by the sink and rinse ONE spoon. No need to wash any plates";
  }
  if (text.includes('vacuum') || text.includes('sweep') || text.includes('floor') || text.includes('clean')) {
    return "Just pick up the broom or stand next to the vacuum. You don't have to turn it on yet";
  }
  if (text.includes('stretch') || text.includes('breath') || text.includes('med')) {
    return "Just close your eyes and take ONE slow deep breath. No timer required";
  }
  if (text.includes('fridge') || text.includes('trash') || text.includes('bin')) {
    return "Just open the container door or pick up a single empty item";
  }
  if (text.includes('bed') || text.includes('sheet') || text.includes('pillow')) {
    return "Just smooth out the pillow or pull up one side of the blanket";
  }
  if (text.includes('clothes') || text.includes('laundry') || text.includes('wardrobe')) {
    return "Just select ONE sock or shirt and place it in the bin";
  }
  if (text.includes('battery') || text.includes('alarm') || text.includes('smoke') || text.includes('phone')) {
    return "Just look at the device screen or pick it up for 3 seconds";
  }
  return "Just pick up or stand next to the tool you need for 10 seconds. No pressure to start the actual chore";
};

export default function HomeScreen({
  memories,
  chores,
  routines,
  tabs,
  appTone,
  focusMode,
  onUpdateFocusMode,
  onToggleRoutineStep,
  onUpdateRoutineSteps,
  onNavigate,
  userName = "friend",
  isNightActive,
  todaysTasks,
  onUpdateTodaysTasks,
  tomorrowsTasks,
  onUpdateTomorrowsTasks,
  nighttimeNotes,
  onUpdateNighttimeNotes,
  onToggleChore,
  onOpenBrainDump,
  homeTiles,
  onUpdateHomeTiles,
  moodCheckIns,
  onAddMoodCheckIn,
  roughDayMode,
  onUpdateTab,
  onToggleChorePin,
  onToggleMemoryPin,
  onToggleRoutinePin,
  isFeelingsTabPinned,
  onToggleFeelingsPin,
  isDailyFlowPinned,
  onToggleDailyFlowPin,
  isWeeklyFlowPinned,
  onToggleWeeklyFlowPin,
  isEstimatorPinned,
  onToggleEstimatorPin,
  isDataDashboardPinned,
  onToggleDataDashboardPin,
  isTimeCompanionPinned,
  onToggleTimeCompanionPin,
  favoriteRitualIds,
  onToggleFavoriteRitual,
  todayMode = 'standard',
  onUpdateTodayMode,
  onSetMyMindSubTab,
  onSetInitialChoreFrequency,
  onSetSettingsSubTab,
  behaviorStats,
  isTabsWidgetPinned = false,
  onToggleTabsWidgetPin,
  isFocusModePinned = true,
  onToggleFocusModePin,
  showCustomizeTiles: showCustomizeTilesProp,
  setShowCustomizeTiles: setShowCustomizeTilesProp,
  onOpenSparkMenu,
  onAcknowledgeMemory,
  onConvertMemoryToOpenLoop,
  dailyWellnessLog,
  onUpdateWellnessLog,
  isBodyBasicsPinned = false,
  onToggleBodyBasicsPin,
  isBodyScanPinned = false,
  onToggleBodyScanPin,
  isSunlightPinned = false,
  onToggleSunlightPin,
  isCountdownPlannerPinned = false,
  onToggleCountdownPlannerPin,
  onOpenBodyBasicsModal,
  onOpenHouseholdSetup,
  hasOptedInHousehold = false,
  householdCircumstances,
  onUpdateHouseholdCircumstances,
  householdReferenceInfo,
  onUpdateHouseholdReferenceInfo,
}: HomeScreenProps) {
  const toneHeartColor = getToneHeartColor(appTone);

  // Active School Assignment Prompts calculation
  const inSchool = householdCircumstances?.school?.inSchool ?? false;
  const isSemesterActive = isSchoolActive(householdCircumstances);
  const activeSchoolAssignments = (householdCircumstances?.school?.assignments || []).filter((a) => {
    if (!inSchool || !a.enableStartPrompts || a.status === 'completed') return false;
    if (!isSemesterActive) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(a.dueDate + 'T00:00:00');
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const windowDays = a.promptDaysAhead || 5;
    return diffDays >= 0 && diffDays <= windowDays;
  });
  const [promptIndex, setPromptIndex] = useState(0);
  const [hasSeenOnboardingNote, setHasSeenOnboardingNote] = useState(() => {
    return localStorage.getItem('gentle_reminder_seen_onboarding_note') === 'true';
  });
  const [hasDismissedHouseholdBanner, setHasDismissedHouseholdBanner] = useState(() => {
    return localStorage.getItem('gentle_reminder_dismissed_household_banner') === 'true';
  });
  const [focusTaskInput, setFocusTaskInput] = useState('');
  const [focusDurationInput, setFocusDurationInput] = useState(15);
  const [showCustomizeTilesLocal, setShowCustomizeTilesLocal] = useState(false);
  const showCustomizeTiles = showCustomizeTilesProp !== undefined ? showCustomizeTilesProp : showCustomizeTilesLocal;
  const setShowCustomizeTiles = setShowCustomizeTilesProp !== undefined ? setShowCustomizeTilesProp : setShowCustomizeTilesLocal;
  const [showMoodCheckInModal, setShowMoodCheckInModal] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState<{ id: string; name: string; onConfirm: () => void } | null>(null);

  const requestRemoveSection = (name: string, onConfirm: () => void) => {
    setPendingRemoval({
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name,
      onConfirm
    });
  };

  // Grounding Prompt expanded/collapsed & pinned state with local persistence
  const [isGroundingExpanded, setIsGroundingExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_grounding_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_grounding_expanded', String(isGroundingExpanded));
  }, [isGroundingExpanded]);

  const [isGroundingPinned, setIsGroundingPinned] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_grounding_pinned');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_grounding_pinned', String(isGroundingPinned));
  }, [isGroundingPinned]);

  // Daily Pace Selector expanded/collapsed & pinned state with local persistence
  const [isDailyPaceExpanded, setIsDailyPaceExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_daily_pace_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_daily_pace_expanded', String(isDailyPaceExpanded));
  }, [isDailyPaceExpanded]);

  const [isDailyPacePinned, setIsDailyPacePinned] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_daily_pace_pinned');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_daily_pace_pinned', String(isDailyPacePinned));
  }, [isDailyPacePinned]);

  // Reflections Log expanded/collapsed & pinned state with local persistence
  const [isReflectionsLogExpanded, setIsReflectionsLogExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_reflections_log_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_reflections_log_expanded', String(isReflectionsLogExpanded));
  }, [isReflectionsLogExpanded]);

  const [isReflectionsLogPinned, setIsReflectionsLogPinned] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_reflections_log_pinned');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_reflections_log_pinned', String(isReflectionsLogPinned));
  }, [isReflectionsLogPinned]);

  // Memory Reminders expanded/collapsed state with local persistence
  const [isMemoryRemindersExpanded, setIsMemoryRemindersExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_memory_reminders_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_memory_reminders_expanded', String(isMemoryRemindersExpanded));
  }, [isMemoryRemindersExpanded]);

  // Worth Doing expanded/collapsed state with local persistence
  const [isWorthDoingExpanded, setIsWorthDoingExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_worth_doing_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_worth_doing_expanded', String(isWorthDoingExpanded));
  }, [isWorthDoingExpanded]);

  // Planner expanded/collapsed state with local persistence
  const [isPlannerExpanded, setIsPlannerExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_planner_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_planner_expanded', String(isPlannerExpanded));
  }, [isPlannerExpanded]);

  // Routines expanded/collapsed state with local persistence
  const [isRoutinesExpanded, setIsRoutinesExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_routines_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_routines_expanded', String(isRoutinesExpanded));
  }, [isRoutinesExpanded]);

  // Focus Mode expanded/collapsed state with local persistence
  const [isFocusModeExpanded, setIsFocusModeExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_focus_mode_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_focus_mode_expanded', String(isFocusModeExpanded));
  }, [isFocusModeExpanded]);

  // Tabs Widget expanded/collapsed state with local persistence
  const [isTabsWidgetExpanded, setIsTabsWidgetExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_tabs_widget_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_tabs_widget_expanded', String(isTabsWidgetExpanded));
  }, [isTabsWidgetExpanded]);

  // Body Basics expanded/collapsed state with local persistence
  const [isBodyBasicsExpanded, setIsBodyBasicsExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_body_basics_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_body_basics_expanded', String(isBodyBasicsExpanded));
  }, [isBodyBasicsExpanded]);

  // Body Scan expanded/collapsed state with local persistence
  const [isBodyScanExpanded, setIsBodyScanExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_body_scan_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_body_scan_expanded', String(isBodyScanExpanded));
  }, [isBodyScanExpanded]);

  // Countdown Planner expanded/collapsed state with local persistence
  const [isCountdownPlannerExpanded, setIsCountdownPlannerExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_countdown_planner_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_countdown_planner_expanded', String(isCountdownPlannerExpanded));
  }, [isCountdownPlannerExpanded]);

  // Data Dashboard expanded/collapsed state with local persistence
  const [isDataDashboardExpanded, setIsDataDashboardExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_data_dashboard_expanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('gentle_home_data_dashboard_expanded', String(isDataDashboardExpanded));
  }, [isDataDashboardExpanded]);

  // Mind Dump expanded state
  const [isMindDumpExpanded, setIsMindDumpExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_mind_dump_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_mind_dump_expanded', String(isMindDumpExpanded));
  }, [isMindDumpExpanded]);

  // Your Anchors expanded state
  const [isYourAnchorsExpanded, setIsYourAnchorsExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_your_anchors_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_your_anchors_expanded', String(isYourAnchorsExpanded));
  }, [isYourAnchorsExpanded]);

  // Estimator expanded state
  const [isEstimatorExpanded, setIsEstimatorExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_estimator_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_estimator_expanded', String(isEstimatorExpanded));
  }, [isEstimatorExpanded]);

  // Time Companion expanded state
  const [isTimeCompanionExpanded, setIsTimeCompanionExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_time_companion_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_time_companion_expanded', String(isTimeCompanionExpanded));
  }, [isTimeCompanionExpanded]);

  // Feelings Tab expanded state
  const [isFeelingsTabExpanded, setIsFeelingsTabExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_feelings_tab_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_feelings_tab_expanded', String(isFeelingsTabExpanded));
  }, [isFeelingsTabExpanded]);

  // Gentle Communication expanded state
  const [isGentleCommExpanded, setIsGentleCommExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_gentle_comm_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_gentle_comm_expanded', String(isGentleCommExpanded));
  }, [isGentleCommExpanded]);

  // Transition Rituals expanded state
  const [isTransitionRitualsExpanded, setIsTransitionRitualsExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_transition_rituals_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_transition_rituals_expanded', String(isTransitionRitualsExpanded));
  }, [isTransitionRitualsExpanded]);

  // Sunlight expanded state
  const [isSunlightExpanded, setIsSunlightExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_sunlight_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_sunlight_expanded', String(isSunlightExpanded));
  }, [isSunlightExpanded]);

  // Appointment Reminders expanded state
  const [isAppointmentRemindersExpanded, setIsAppointmentRemindersExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('gentle_home_appointment_reminders_expanded');
    return saved !== null ? saved === 'true' : true;
  });
  useEffect(() => {
    localStorage.setItem('gentle_home_appointment_reminders_expanded', String(isAppointmentRemindersExpanded));
  }, [isAppointmentRemindersExpanded]);

  // Global favorited tools reactive hook
  const allFavoritedToolIds = useAllFavoritedTools();

  const isMindDumpPinned = allFavoritedToolIds.includes('mind-dump') || isToolFavorited('mind-dump') || isToolFavorited('my-mind-mind-dump');
  const isYourAnchorsPinned = allFavoritedToolIds.includes('your-anchors') || isToolFavorited('your-anchors') || isToolFavorited('my-mind-your-anchors');
  const isEstimatorPinnedEffective = (isEstimatorPinned ?? false) || allFavoritedToolIds.includes('estimator') || isToolFavorited('estimator');
  const isTimeCompanionPinnedEffective = (isTimeCompanionPinned ?? false) || allFavoritedToolIds.includes('time-companion') || isToolFavorited('time-companion');
  const isFeelingsTabPinnedEffective = (isFeelingsTabPinned ?? false) || allFavoritedToolIds.includes('feelings-tab') || isToolFavorited('feelings-tab');
  const isGentleCommPinnedEffective = allFavoritedToolIds.includes('gentle-communication') || isToolFavorited('gentle-communication');
  const isTransitionRitualsPinnedEffective = allFavoritedToolIds.includes('transition-rituals') || isToolFavorited('transition-rituals');
  const isSunlightPinnedEffective = (isSunlightPinned ?? false) || allFavoritedToolIds.includes('sunlight-checkin') || isToolFavorited('sunlight-checkin');

  const isPlannerPinned = allFavoritedToolIds.includes('planner') || 
    allFavoritedToolIds.includes('now-or-not-now') || 
    isToolFavorited('planner') || 
    isToolFavorited('now-or-not-now') || 
    (homeTiles.find(t => t.id === 'planner')?.enabled !== false);

  const isWorthDoingVisible = (isDailyFlowPinned ?? false) || 
    allFavoritedToolIds.includes('worth-doing') || 
    allFavoritedToolIds.includes('household-chores') || 
    allFavoritedToolIds.includes('chores') || 
    allFavoritedToolIds.includes('daily-flow') ||
    isToolFavorited('household-chores') || 
    isToolFavorited('worth-doing') || 
    isToolFavorited('chores') || 
    (homeTiles.find(t => t.id === 'worth-doing')?.enabled ?? false);

  const isAppointmentRemindersPinned = allFavoritedToolIds.includes('appointment-reminders') || 
    allFavoritedToolIds.includes('appointments') || 
    isToolFavorited('appointment-reminders') || 
    isToolFavorited('appointments') || 
    (homeTiles.find(t => t.id === 'appointment-reminders')?.enabled === true);

  // Individual Body Basics items pinned check
  const isBodyBasicsSubItemPinned = (id: string) => {
    return allFavoritedToolIds.includes(`body-basics-${id}`) || 
           isToolFavorited(`body-basics-${id}`) ||
           (typeof window !== 'undefined' && localStorage.getItem(`gentle_favorite_body_item_${id}`) === 'true');
  };

  type BodyBasicsSubId = 'sunlight' | 'water' | 'meal' | 'protein' | 'sleep' | 'caffeine' | 'screens' | 'movement' | 'stress';

  const BODY_BASICS_MIRROR_ITEMS: Array<{
    id: BodyBasicsSubId;
    fullId: string;
    title: string;
    icon: any;
    iconColor: string;
  }> = [
    {
      id: 'sunlight',
      fullId: 'body-basics-sunlight',
      title: 'Sunlight & Outdoors',
      icon: Sun,
      iconColor: 'text-amber-500 dark:text-amber-400'
    },
    {
      id: 'water',
      fullId: 'body-basics-water',
      title: 'Water Intake',
      icon: Droplets,
      iconColor: 'text-sky-600 dark:text-sky-400'
    },
    {
      id: 'meal',
      fullId: 'body-basics-meal',
      title: 'Last Meal / Snack',
      icon: Utensils,
      iconColor: 'text-orange-600 dark:text-orange-400'
    },
    {
      id: 'protein',
      fullId: 'body-basics-protein',
      title: 'Protein & Nourishing Food',
      icon: Utensils,
      iconColor: 'text-amber-600 dark:text-amber-400'
    },
    {
      id: 'sleep',
      fullId: 'body-basics-sleep',
      title: 'Sleep & Quiet Rest',
      icon: Moon,
      iconColor: 'text-indigo-600 dark:text-indigo-400'
    },
    {
      id: 'caffeine',
      fullId: 'body-basics-caffeine',
      title: 'Caffeine Intake',
      icon: Coffee,
      iconColor: 'text-amber-700 dark:text-amber-500'
    },
    {
      id: 'screens',
      fullId: 'body-basics-screens',
      title: 'Screen Time & Eye Strain',
      icon: Eye,
      iconColor: 'text-teal-600 dark:text-teal-400'
    },
    {
      id: 'movement',
      fullId: 'body-basics-movement',
      title: 'Time Spent Stationary & Movement',
      icon: Activity,
      iconColor: 'text-emerald-600 dark:text-emerald-400'
    },
    {
      id: 'stress',
      fullId: 'body-basics-stress',
      title: 'Stress / Environment / Overstimulation',
      icon: Wind,
      iconColor: 'text-purple-600 dark:text-purple-400'
    },
  ];

  const [expandedBodyBasicsItems, setExpandedBodyBasicsItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('gentle_home_body_basics_items_expanded');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const toggleBodyBasicsSubItemExpanded = (itemId: string) => {
    setExpandedBodyBasicsItems(prev => {
      const current = prev[itemId] !== undefined ? prev[itemId] : true;
      const next = { ...prev, [itemId]: !current };
      try {
        localStorage.setItem('gentle_home_body_basics_items_expanded', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const defaultDailyWellnessLog: DailyWellnessLog = {
    date: new Date().toISOString().split('T')[0],
    waterGlasses: 0,
    caffeineCups: 0,
    checkedItems: []
  };
  const activeWellnessLog = dailyWellnessLog || defaultDailyWellnessLog;
  const handleWellnessUpdate = onUpdateWellnessLog || ((updates: Partial<DailyWellnessLog>) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const key = `gentle_wellness_log_${today}`;
      const cur = JSON.parse(localStorage.getItem(key) || '{}');
      localStorage.setItem(key, JSON.stringify({ ...cur, ...updates }));
    } catch (e) {}
  });

  // Reorderable layout state
  const [layoutOrder, setLayoutOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem('gentle_home_layout_order');
    const allKeys = [
      'pinned-section', 'sunlight-checkin', 'body-basics', 
      'body-basics-sunlight', 'body-basics-water', 'body-basics-meal',
      'body-basics-protein', 'body-basics-sleep', 'body-basics-caffeine',
      'body-basics-screens', 'body-basics-movement', 'body-basics-stress',
      'body-scan', 
      'countdown-planner', 'grounding', 'planner', 
      'routines-section', 'memory-reminders', 'worth-doing', 
      'appointment-reminders',
      'mind-dump', 'your-anchors', 'estimator', 'time-companion',
      'feelings-tab', 'gentle-communication', 'transition-rituals',
      'focus-mode', 'reflections-log', 'todays-mode', 'tabs-widget'
    ];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // If 'quick-bento' was saved in legacy order, replace it with 'memory-reminders' and 'worth-doing'
          const expanded = parsed.flatMap(k => k === 'quick-bento' ? ['memory-reminders', 'worth-doing'] : [k]);
          const filtered = expanded.filter(key => allKeys.includes(key));
          const missing = allKeys.filter(key => !filtered.includes(key));
          return [...filtered, ...missing];
        }
      } catch (e) {
        // ignore
      }
    }
    return [
      'pinned-section', 'sunlight-checkin', 'body-basics', 
      'body-basics-sunlight', 'body-basics-water', 'body-basics-meal',
      'body-basics-protein', 'body-basics-sleep', 'body-basics-caffeine',
      'body-basics-screens', 'body-basics-movement', 'body-basics-stress',
      'body-scan', 
      'countdown-planner', 'grounding', 'planner', 
      'routines-section', 'memory-reminders', 'worth-doing', 
      'appointment-reminders',
      'mind-dump', 'your-anchors', 'estimator', 'time-companion',
      'feelings-tab', 'gentle-communication', 'transition-rituals',
      'focus-mode', 'reflections-log', 'todays-mode', 'tabs-widget'
    ];
  });

  const renderReorderControls = (sectionId: string) => {
    const visibleSectionIds = layoutOrder.filter(id => {
      if (id === 'pinned-section') return isDataDashboardPinned;
      if (id === 'sunlight-checkin') return isSunlightPinnedEffective;
      if (id === 'body-basics') return isBodyBasicsPinned && dailyWellnessLog && onUpdateWellnessLog;
      if (id === 'body-basics-sunlight') return isBodyBasicsSubItemPinned('sunlight');
      if (id === 'body-basics-water') return isBodyBasicsSubItemPinned('water');
      if (id === 'body-basics-meal') return isBodyBasicsSubItemPinned('meal');
      if (id === 'body-basics-protein') return isBodyBasicsSubItemPinned('protein');
      if (id === 'body-basics-sleep') return isBodyBasicsSubItemPinned('sleep');
      if (id === 'body-basics-caffeine') return isBodyBasicsSubItemPinned('caffeine');
      if (id === 'body-basics-screens') return isBodyBasicsSubItemPinned('screens');
      if (id === 'body-basics-movement') return isBodyBasicsSubItemPinned('movement');
      if (id === 'body-basics-stress') return isBodyBasicsSubItemPinned('stress');
      if (id === 'body-scan') return isBodyScanPinned;
      if (id === 'countdown-planner') return isCountdownPlannerPinned;
      if (id === 'grounding') return isGroundingPinned;
      if (id === 'planner') return isPlannerPinned;
      if (id === 'routines-section') return isRoutinesPinned;
      if (id === 'memory-reminders') return isMemoryRemindersVisible;
      if (id === 'worth-doing') return isWorthDoingVisible;
      if (id === 'appointment-reminders') return isAppointmentRemindersPinned;
      if (id === 'mind-dump') return isMindDumpPinned;
      if (id === 'your-anchors') return isYourAnchorsPinned;
      if (id === 'estimator') return isEstimatorPinnedEffective;
      if (id === 'time-companion') return isTimeCompanionPinnedEffective;
      if (id === 'feelings-tab') return isFeelingsTabPinnedEffective;
      if (id === 'gentle-communication') return isGentleCommPinnedEffective;
      if (id === 'transition-rituals') return isTransitionRitualsPinnedEffective;
      if (id === 'focus-mode') return isFocusModePinned;
      if (id === 'reflections-log') return isReflectionsLogPinned;
      if (id === 'todays-mode') return isDailyPacePinned;
      if (id === 'tabs-widget') return isTabsWidgetPinned;
      return false;
    });

    const visibleIndex = visibleSectionIds.indexOf(sectionId);
    if (visibleIndex === -1) return null;

    const isFirst = visibleIndex === 0;
    const isLast = visibleIndex === visibleSectionIds.length - 1;

    const handleMove = (direction: 'up' | 'down', e: React.MouseEvent) => {
      e.stopPropagation(); // prevent click-through
      const targetVisibleIndex = direction === 'up' ? visibleIndex - 1 : visibleIndex + 1;
      if (targetVisibleIndex < 0 || targetVisibleIndex >= visibleSectionIds.length) return;

      const targetSectionId = visibleSectionIds[targetVisibleIndex];
      const currentIndexInFull = layoutOrder.indexOf(sectionId);
      const targetIndexInFull = layoutOrder.indexOf(targetSectionId);

      if (currentIndexInFull === -1 || targetIndexInFull === -1) return;

      const newOrder = [...layoutOrder];
      newOrder[currentIndexInFull] = targetSectionId;
      newOrder[targetIndexInFull] = sectionId;
      setLayoutOrder(newOrder);
      localStorage.setItem('gentle_home_layout_order', JSON.stringify(newOrder));
    };

    return (
      <div className="reorder-arrows-container flex items-center gap-0.5 bg-[#fbfaf5] dark:bg-[#1e1412] border border-[#edeae1] dark:border-[#2d1e1b] rounded-full px-1.5 py-0.5 shadow-2xs shrink-0 z-25">
        <button
          type="button"
          onClick={(e) => handleMove('up', e)}
          disabled={isFirst}
          className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
          title="Move Section Up"
          aria-label="Move Section Up"
        >
          <ChevronUp size={12} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          onClick={(e) => handleMove('down', e)}
          disabled={isLast}
          className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
          title="Move Section Down"
          aria-label="Move Section Down"
        >
          <ChevronDown size={12} strokeWidth={2.2} />
        </button>
      </div>
    );
  };

  // Planner task additions
  const [newTodayTaskText, setNewTodayTaskText] = useState('');
  const [newTomorrowTaskText, setNewTomorrowTaskText] = useState('');

  // Task initiation state
  const [initiationItem, setInitiationItem] = useState<{ id: string; text: string; isChore: boolean } | null>(null);
  const [initiationMode, setInitiationMode] = useState<'options' | 'timer' | 'tinyStep'>('options');
  const [timerSeconds, setTimerSeconds] = useState(120);
  const [timerIsActive, setTimerIsActive] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);

  // Today's Activity Glance Stats
  const isToday = (isoString?: string) => {
    if (!isoString) return false;
    const d = new Date(isoString);
    const today = new Date();
    return d.getFullYear() === today.getFullYear() &&
           d.getMonth() === today.getMonth() &&
           d.getDate() === today.getDate();
  };
  const todayKey = new Date().toISOString().split('T')[0];
  const interruptsToday = behaviorStats?.dailyLog?.[todayKey]?.interrupts || 0;
  const completedChoresToday = chores.filter(c => c.completed && isToday(c.completedAt)).length;
  const completedPlannerTasksToday = todaysTasks.filter(t => t.completed).length;
  const moodCheckInsToday = moodCheckIns.filter(m => isToday(m.timestamp));

  // Timer runner
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerIsActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setTimerIsActive(false);
            setTimerCompleted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerIsActive, timerSeconds]);

  // Time of Day Reminder settings
  const [reminderInterval, setReminderInterval] = useState<'off' | '15' | '30' | '60'>(() => {
    return (localStorage.getItem('gentle_time_reminder_interval') as any) || 'off';
  });
  const [reminderStyle, setReminderStyle] = useState<'chime' | 'pulse' | 'popup'>(() => {
    return (localStorage.getItem('gentle_time_reminder_style') as any) || 'chime';
  });

  const [currentTime, setCurrentTime] = useState(new Date());
  const [showVisualPulse, setShowVisualPulse] = useState(false);
  const [showReminderPopup, setShowReminderPopup] = useState(false);
  const [activeReminderText, setActiveReminderText] = useState('');

  // Pre-configured dreaded tasks for Time Estimator
  const DEFAULT_ESTIMATOR_TASKS = [
    { id: 'dishes', name: 'Wash the Dishes', typical: 6, perceived: 35, tip: 'Wash just 1 spoon first. Put on your favorite upbeat song!' },
    { id: 'laundry', name: 'Fold Laundry', typical: 8, perceived: 50, tip: 'Grab just 5 pieces. The rest can wait. Fold while watching a cozy show.' },
    { id: 'mail', name: 'Sort Mail/Papers', typical: 4, perceived: 25, tip: 'Just separate into "Keep" and "Recycle" piles without reading them yet.' },
    { id: 'email', name: 'Reply to an Email', typical: 5, perceived: 40, tip: 'Write just the greeting and 1 short sentence. Done is better than perfect.' },
    { id: 'trash', name: 'Take out the Trash', typical: 2, perceived: 15, tip: 'Just lift the bag out and tie it. No pressure to walk it outside immediately.' },
    { id: 'brush', name: 'Brush Teeth / Wash Face', typical: 3, perceived: 15, tip: 'Use warm water, it feels soothing. You only need to do 1 minute.' }
  ];

  const [customEstimatorTasks, setCustomEstimatorTasks] = useState<Array<{ id: string, name: string, typical: number, perceived: number, tip: string }>>(() => {
    const saved = localStorage.getItem('gentle_custom_estimator_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const allEstimatorTasks = [...DEFAULT_ESTIMATOR_TASKS, ...customEstimatorTasks];

  const [selectedEstimatorTaskId, setSelectedEstimatorTaskId] = useState<string>(allEstimatorTasks[0].id);
  const [estimatorFriction, setEstimatorFriction] = useState<'stuck' | 'heavy' | 'flow'>(() => {
    return (localStorage.getItem('gentle_estimator_friction') as any) || 'heavy';
  });

  const [showAddCustomEstimator, setShowAddCustomEstimator] = useState(false);
  const [customTaskName, setCustomTaskName] = useState('');
  const [customTaskTypical, setCustomTaskTypical] = useState(5);
  const [customTaskPerceived, setCustomTaskPerceived] = useState(30);
  const [customTaskTip, setCustomTaskTip] = useState('');

  // Sync settings to localStorage
  useEffect(() => {
    localStorage.setItem('gentle_time_reminder_interval', reminderInterval);
    localStorage.setItem('gentle_time_reminder_style', reminderStyle);
  }, [reminderInterval, reminderStyle]);

  useEffect(() => {
    localStorage.setItem('gentle_custom_estimator_tasks', JSON.stringify(customEstimatorTasks));
  }, [customEstimatorTasks]);

  useEffect(() => {
    localStorage.setItem('gentle_estimator_friction', estimatorFriction);
  }, [estimatorFriction]);

  const activeEstimatorTask = allEstimatorTasks.find(t => t.id === selectedEstimatorTaskId) || allEstimatorTasks[0];

  const handleAddCustomTask = () => {
    if (!customTaskName.trim()) return;
    const newTask = {
      id: `custom-est-${Date.now()}`,
      name: customTaskName.trim(),
      typical: Math.max(1, customTaskTypical),
      perceived: Math.max(1, customTaskPerceived),
      tip: customTaskTip.trim() || 'Focus on the physical sensation of the first movement.'
    };
    setCustomEstimatorTasks(prev => [...prev, newTask]);
    setSelectedEstimatorTaskId(newTask.id);
    setCustomTaskName('');
    setCustomTaskTypical(5);
    setCustomTaskPerceived(30);
    setCustomTaskTip('');
    setShowAddCustomEstimator(false);
  };

  const playGentleChime = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      const now = ctx.currentTime;
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
      
      osc.frequency.setValueAtTime(523.25, now); // C5
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      gain2.gain.setValueAtTime(0, now);
      gain2.gain.linearRampToValueAtTime(0.08, now + 0.2);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc2.frequency.setValueAtTime(659.25, now + 0.15); // E5
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 2.0);
      osc2.start(now + 0.15);
      osc2.stop(now + 2.2);
    } catch (e) {
      console.warn('AudioContext not allowed or supported', e);
    }
  };

  const triggerReminder = (date: Date) => {
    const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const prompt = `It is now ${timeString}. Take a gentle moment to look up from your screen, notice your surroundings, and take a slow breath.`;
    setActiveReminderText(prompt);

    if (reminderStyle === 'chime') {
      playGentleChime();
    } else if (reminderStyle === 'pulse') {
      setShowVisualPulse(true);
      setTimeout(() => setShowVisualPulse(false), 4000);
    } else if (reminderStyle === 'popup') {
      playGentleChime();
      setShowReminderPopup(true);
    }
  };

  const handleTestReminder = () => {
    triggerReminder(new Date());
  };

  // Clock runner & auto trigger for Time of Day Reminders
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // Trigger reminder exactly on the selected minute boundary
      if (reminderInterval !== 'off' && now.getSeconds() === 0) {
        const mins = now.getMinutes();
        const intMins = parseInt(reminderInterval);
        if (mins % intMins === 0) {
          triggerReminder(now);
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [reminderInterval, reminderStyle]);

  const FOCUS_MODE_COPY: Record<AppTone, {
    title: string;
    description: string;
    placeholder: string;
    startBtn: string;
    activeTitle: string;
    cancelBtn: string;
    presetText: string;
  }> = {
    warm: {
      title: 'Warm Focus Sanctuary',
      description: 'Dedicate a quiet, pressure-free window to one single task. During this time, your simulated distractions will check in much faster and more firmly to shield your peace.',
      placeholder: 'What are you gently turning your mind to?',
      startBtn: 'Begin mindful focus',
      activeTitle: 'Focus Session Active',
      cancelBtn: 'Finish session early without guilt',
      presetText: 'How much space do you need?'
    },
    friendly: {
      title: 'Focus Buddy Mode',
      description: 'Need to get something done? Set a focus window! We will help keep you on track by checking in much more frequently to guide you back.',
      placeholder: 'What are we working on together?',
      startBtn: 'Let\'s do this!',
      activeTitle: 'We are in the zone!',
      cancelBtn: 'Take an early break',
      presetText: 'Set your timer:'
    },
    direct: {
      title: 'High-Focus Mode',
      description: 'Enforce faster interrupts on social apps for a set period. Stay on task.',
      placeholder: 'Define your main task:',
      startBtn: 'Activate Focus',
      activeTitle: 'Focus Active',
      cancelBtn: 'End Session',
      presetText: 'Duration:'
    },
    straightforward: {
      title: 'Focus Window',
      description: 'Choose a task and time. Distracting apps will interrupt you sooner to keep you on track.',
      placeholder: 'What is your task?',
      startBtn: 'Start Focus',
      activeTitle: 'Focus Window Active',
      cancelBtn: 'Stop Focus',
      presetText: 'Select minutes:'
    },
    witty: {
      title: 'Focus-Shield Activation',
      description: 'Lock in a goal. We will turn up the interrupt-o-matic speed so you cannot accidentally fall into the infinite scroll vortex.',
      placeholder: 'What is the actual thing you should be doing?',
      startBtn: 'Engage Shield',
      activeTitle: 'Shield is Active!',
      cancelBtn: 'Lower shields (I promise I\'m good)',
      presetText: 'How long can you hold out?'
    },
    hype: {
      title: 'ULTRA FOCUS LOCK-IN!',
      description: 'LOCK IT IN! Fire up a high-performance window where social apps check you IMMEDIATELY. Time to win!',
      placeholder: 'WHAT IS THE TARGET GOAL?!',
      startBtn: 'LAUNCH SESSION!',
      activeTitle: 'CRUSHING IT! ACTIVE!',
      cancelBtn: 'Pause Action Gently',
      presetText: 'LOCK IN MINUTES:'
    },
    zen: {
      title: 'Quiet Awareness Session',
      description: 'Allocate a defined flow space. Distractions will dissolve quickly with prompt alerts, protecting your clear awareness.',
      placeholder: 'What intention is filling your space?',
      startBtn: 'Enter stillness flow',
      activeTitle: 'In the Flow of Presence',
      cancelBtn: 'Quietly step away',
      presetText: 'Time frame:'
    },
    coach: {
      title: 'Focus Objective Lock',
      description: 'Define key task. Social app interrupts will engage at rapid intervals to prevent drift. Execute now.',
      placeholder: 'Enter objective:',
      startBtn: 'Start Objective',
      activeTitle: 'Objective In Progress',
      cancelBtn: 'Abort Session',
      presetText: 'Duration window:'
    },
    minimalist: {
      title: 'Focus.',
      description: 'Pick a task. Faster blocks.',
      placeholder: 'Task...',
      startBtn: 'Start',
      activeTitle: 'Active.',
      cancelBtn: 'Stop',
      presetText: 'Min:'
    }
  };

  const currentFocusCopy = FOCUS_MODE_COPY[appTone];

  const handleStartFocus = () => {
    const finalTask = focusTaskInput.trim() || 'Mindful Session';
    onUpdateFocusMode({
      isActive: true,
      task: finalTask,
      durationMinutes: focusDurationInput,
      secondsRemaining: focusDurationInput * 60,
      totalDurationSeconds: focusDurationInput * 60
    });
  };

  const handleCancelFocus = () => {
    onUpdateFocusMode({
      isActive: false,
      task: '',
      durationMinutes: 15,
      secondsRemaining: 0,
      totalDurationSeconds: 0
    });
  };

  const formatFocusTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Routine Wizard state
  const [activeRoutineId, setActiveRoutineId] = useState<string | null>(null);
  const [routineStepIndex, setRoutineStepIndex] = useState<number>(-1); // -1 = Yes/No prompt, >=0 step indices, steps.length = Celebration
  const [showRecallHelp, setShowRecallHelp] = useState(false);
  const [showAddWizardStep, setShowAddWizardStep] = useState(false);
  const [newWizardStepText, setNewWizardStepText] = useState('');

  // Rotate grounding prompts
  useEffect(() => {
    const timer = setInterval(() => {
      setPromptIndex((prev) => (prev + 1) % GENTLE_PROMPTS.length);
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const completedChoresCount = chores.filter(c => c.completed).length;
  const totalChoresCount = chores.length;

  const upcomingLongCycleCount = chores.filter((c) => {
    if (!['monthly', 'quarterly', 'bi-annual', 'annual'].includes(c.frequency)) return false;
    if (!c.completed) return true;
    const baseDateStr = c.lastCompletedAt || c.completedAt || c.createdAt;
    if (!baseDateStr && !c.nextReminderAt) return false;
    const dueDate = c.nextReminderAt ? new Date(c.nextReminderAt) : new Date(baseDateStr!);
    if (!c.nextReminderAt) {
      if (c.frequency === 'monthly') dueDate.setDate(dueDate.getDate() + 30);
      else if (c.frequency === 'quarterly') dueDate.setDate(dueDate.getDate() + 90);
      else if (c.frequency === 'bi-annual') dueDate.setDate(dueDate.getDate() + 180);
      else if (c.frequency === 'annual') dueDate.setDate(dueDate.getDate() + 365);
    }
    const diffDays = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  }).length;

  const upcomingSummaryText = upcomingLongCycleCount === 0 
    ? "Nothing due yet" 
    : `${upcomingLongCycleCount} ${upcomingLongCycleCount === 1 ? "thing" : "things"} coming up`;

  const dailyChores = chores.filter(c => c.frequency === 'daily' || !c.frequency);
  const completedDailyChoresCount = dailyChores.filter(c => c.completed).length;
  const totalDailyChoresCount = dailyChores.length;

  const isMemoryRemindersVisible = homeTiles.find(t => t.id === 'memory-reminders')?.enabled !== false;

  const openMemoryReminders = () => {
    if (onSetMyMindSubTab) {
      onSetMyMindSubTab('captured');
    }
    if (onNavigate) {
      onNavigate('mymind');
    }
  };

  const openWorthDoing = (frequency?: any) => {
    if (frequency && onSetInitialChoreFrequency) {
      onSetInitialChoreFrequency(frequency);
    }
    if (onSetMyMindSubTab) {
      onSetMyMindSubTab('worthdoing');
    }
    if (onNavigate) {
      onNavigate('mymind');
    }
  };

  const handleToggleMemoryRemindersPin = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = homeTiles.map(t => t.id === 'memory-reminders' ? { ...t, enabled: !t.enabled } : t);
    if (!updated.some(t => t.id === 'memory-reminders')) {
      updated.push({ id: 'memory-reminders', label: 'Memory Reminders', enabled: false });
    }
    onUpdateHomeTiles(updated);
  };

  const handleToggleWorthDoingPin = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (onToggleDailyFlowPin) {
      onToggleDailyFlowPin();
    }
    toggleToolFavorite('household-chores');
    toggleToolFavorite('worth-doing');
    toggleToolFavorite('chores');
    const updated = homeTiles.map(t => t.id === 'worth-doing' ? { ...t, enabled: !t.enabled } : t);
    if (!updated.some(t => t.id === 'worth-doing')) {
      updated.push({ id: 'worth-doing', label: 'Household Chores', enabled: false });
    }
    onUpdateHomeTiles(updated);
  };

  const handleTogglePlannerPin = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    toggleToolFavorite('planner');
    toggleToolFavorite('now-or-not-now');
    const updated = homeTiles.map(t => t.id === 'planner' ? { ...t, enabled: !t.enabled } : t);
    if (!updated.some(t => t.id === 'planner')) {
      updated.push({ id: 'planner', label: 'Now & Not Now Planner', enabled: false });
    }
    onUpdateHomeTiles(updated);
  };

  const handleToggleAppointmentRemindersPin = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    toggleToolFavorite('appointment-reminders');
    toggleToolFavorite('appointments');
    const updated = homeTiles.map(t => t.id === 'appointment-reminders' ? { ...t, enabled: !t.enabled } : t);
    if (!updated.some(t => t.id === 'appointment-reminders')) {
      updated.push({ id: 'appointment-reminders', label: 'Appointment Reminders', enabled: false });
    }
    onUpdateHomeTiles(updated);
  };

  const isRoutinesPinned = routines.some(r => r.enabled && r.isPinned);
  const handleToggleRoutinesPin = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (onToggleRoutinePin) {
      const pinned = routines.filter(r => r.enabled && r.isPinned);
      if (pinned.length > 0) {
        pinned.forEach(r => onToggleRoutinePin(r.id));
      } else {
        ['morning', 'bedtime'].forEach(id => {
          const r = routines.find(item => item.id === id);
          if (r && !r.isPinned) onToggleRoutinePin(id);
        });
      }
    }
  };

  const getChoreIcon = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('dish') || lower.includes('counter') || lower.includes('kitchen') || lower.includes('plate') || lower.includes('meal') || lower.includes('fridge')) return Utensils;
    if (lower.includes('water') || lower.includes('plant') || lower.includes('soil') || lower.includes('rinse')) return Droplets;
    if (lower.includes('breath') || lower.includes('stretch') || lower.includes('meditat')) return Wind;
    if (lower.includes('vacuum') || lower.includes('sweep') || lower.includes('floor') || lower.includes('window') || lower.includes('mirror') || lower.includes('clean')) return Sparkles;
    if (lower.includes('bed') || lower.includes('sheet') || lower.includes('pillow') || lower.includes('mattress')) return Moon;
    if (lower.includes('trash') || lower.includes('recycling') || lower.includes('bin')) return Trash2;
    if (lower.includes('filter') || lower.includes('battery') || lower.includes('detector') || lower.includes('smoke')) return ShieldCheck;
    if (lower.includes('clothes') || lower.includes('laundry') || lower.includes('wardrobe')) return Shirt;
    return CheckSquare;
  };

  const morningRoutine = routines.find(r => r.id === 'morning') || {
    id: 'morning',
    name: 'Morning Routine',
    enabled: true,
    time: '08:00',
    promptText: 'Good morning — ready to start your day?',
    steps: []
  } as Routine;

  const bedtimeRoutine = routines.find(r => r.id === 'bedtime') || {
    id: 'bedtime',
    name: 'Bedtime Routine',
    enabled: true,
    time: '22:00',
    promptText: 'Good evening — ready to wind down for sleep?',
    steps: []
  } as Routine;

  const startRoutine = (id: string) => {
    setActiveRoutineId(id);
    setRoutineStepIndex(-1); // Start with Yes/No prompt
    setShowRecallHelp(false);
    setShowAddWizardStep(false);
  };

  const activeRoutine = activeRoutineId ? routines.find(r => r.id === activeRoutineId) : null;

  // Calculate routine completions
  const morningCompletedSteps = morningRoutine.steps.filter(s => s.completed).length;
  const morningTotalSteps = morningRoutine.steps.length;
  const morningIsDone = morningTotalSteps > 0 && morningCompletedSteps === morningTotalSteps;

  const bedtimeCompletedSteps = bedtimeRoutine.steps.filter(s => s.completed).length;
  const bedtimeTotalSteps = bedtimeRoutine.steps.length;
  const bedtimeIsDone = bedtimeTotalSteps > 0 && bedtimeCompletedSteps === bedtimeTotalSteps;

  // Determine next/upcoming routine based on current hour of the day
  const currentHour = currentTime.getHours();
  const isMorningUpcoming = currentHour >= 4 && currentHour < 16;

  // Render transition routines
  const transitionRoutines = routines.filter(r => ['mealtime', 'medication', 'leaving_work'].includes(r.id));



  return (
    <div className="flex flex-col gap-6">
      {/* Rough Day Mode Banner */}
      {(roughDayMode || todayMode === 'rough_day') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ order: -3 }}
          className={`p-3.5 px-4 rounded-2xl border flex items-center gap-3 transition-all duration-300 bg-amber-50/95 dark:bg-[#251813] border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 shadow-2xs`}
          id="rough-day-banner"
        >
          <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 shrink-0">
            <Heart size={15} className="fill-amber-500 text-amber-500 animate-pulse" />
          </div>
          <div className="space-y-0.5 flex-1 min-w-0">
            <h2 className="text-xs font-extrabold tracking-tight">Rough Day Mode Active</h2>
            <p className="text-[11px] leading-snug opacity-90">
              Low batteries are completely okay. Today, tone is softened, check-ins are gentle, and expectations are kept super light.
            </p>
          </div>
        </motion.div>
      )}

      {/* Semester Progress Card on Home Screen */}
      {inSchool && (
        <div style={{ order: -3.5 }}>
          <SemesterProgressCard
            householdCircumstances={householdCircumstances}
            onUpdateHouseholdCircumstances={onUpdateHouseholdCircumstances}
            onAddPlannerTask={(taskText) => {
              onUpdateTodaysTasks?.((prev) => [
                {
                  id: `task-${Date.now()}`,
                  text: taskText,
                  completed: false,
                  carriedForward: false,
                  createdAt: new Date().toISOString(),
                },
                ...prev,
              ]);
            }}
            onOpenFocusForStudy={() => onNavigate?.('toolkit')}
            isNightActive={isNightActive}
            compactMode={true}
          />
        </div>
      )}

      {/* Gentle Assignment Start Invitation Banner */}
      {activeSchoolAssignments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ order: -3 }}
          className={`p-4 rounded-3xl border space-y-3 bg-[#f3f7f4] dark:bg-[#1f1513] border-[#d3e3d6] dark:border-[#3d2a26] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-2xs`}
          id="gentle-assignment-start-banner"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f]">
                <GraduationCap size={16} />
              </div>
              <h3 className="text-xs sm:text-sm font-extrabold tracking-tight">
                Gentle Assignment Start Invitation
              </h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8ba88f]/20 text-[#2c3e2b] dark:text-[#a5d6a7]">
              {activeSchoolAssignments.length} active
            </span>
          </div>

          <div className="space-y-2">
            {activeSchoolAssignments.slice(0, 2).map((assignment) => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const due = new Date(assignment.dueDate + 'T00:00:00');
              const daysLeft = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
              const stepText = assignment.suggestedFirstStep || `Open blank document & title for ${assignment.title}`;

              return (
                <div key={`home-assign-${assignment.id}`} className="p-3 bg-white dark:bg-[#251816] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                      {assignment.title} {assignment.course ? `(${assignment.course})` : ''}
                    </span>
                    <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full shrink-0">
                      Due in {daysLeft === 0 ? 'today' : `${daysLeft} days`}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5a6a59] dark:text-[#e3ccb8] italic">
                    🌿 "Your {assignment.type || 'assignment'} is due in {daysLeft} days. Want a small first step to get started?"
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
                    <span className="text-[11px] font-medium text-[#2c3e2b] dark:text-[#f4e2c6]">
                      💡 <span className="font-bold">First step:</span> {stepText}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateTodaysTasks?.((prev) => [
                          {
                            id: `task-${Date.now()}`,
                            text: stepText,
                            completed: false,
                            carriedForward: false,
                            createdAt: new Date().toISOString(),
                          },
                          ...prev,
                        ]);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 shadow-3xs"
                    >
                      <Plus size={11} />
                      <span>Add to Today</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => {
                onSetMyMindSubTab?.('toolkit');
                onNavigate?.('mymind');
              }}
              className="text-[11px] font-bold text-[#8ba88f] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View Assignment Tracker in Toolkit</span>
              <ChevronRight size={12} />
            </button>
          </div>
        </motion.div>
      )}

      {/* Onboarding Care & Support Note */}
      {!hasSeenOnboardingNote && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ order: -3 }}
          className={`p-5 rounded-3xl border transition-all space-y-3 relative ${
            isNightActive
              ? 'bg-[#1e1412] border-[#3a2825] text-[#e3ccb8]'
              : 'bg-[#f6fbf7] border-[#d6e2d8] text-[#2c3e2b]'
          }`}
          id="onboarding-support-note"
        >
          <div className="flex gap-3 items-start pr-6">
            <Heart size={16} className="text-[#c27052] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#c27052]">A Gentle Care & Support Note</p>
              <p className="text-xs leading-relaxed opacity-90">
                Quick note: Gentle Reminder is a support tool, not a replacement for professional care. If you're ever in crisis, help is available —{' '}
                <button
                  onClick={() => {
                    onSetSettingsSubTab?.('info');
                    onNavigate('settings');
                  }}
                  className="underline hover:text-[#c27052] font-semibold cursor-pointer"
                  style={{ background: 'none', border: 'none', padding: 0 }}
                >
                  see Settings for resources anytime.
                </button>
              </p>
            </div>
          </div>
          <div className="flex justify-end pt-1">
            <button
              onClick={() => {
                localStorage.setItem('gentle_reminder_seen_onboarding_note', 'true');
                setHasSeenOnboardingNote(true);
              }}
              className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                isNightActive ? 'bg-[#2d1e1b] text-[#e3ccb8] hover:bg-[#3d2925]' : 'bg-[#eef3ef] text-[#2c3e2b] hover:bg-[#dee8e0]'
              }`}
            >
              I understand
            </button>
          </div>
        </motion.div>
      )}

      {/* Onboarding Optional Household Suggestions Mention */}
      {!hasDismissedHouseholdBanner && !hasOptedInHousehold && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ order: -2.5 }}
          className={`p-4 sm:p-5 rounded-3xl border transition-all space-y-3 relative ${
            isNightActive
              ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]'
              : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
          }`}
          id="onboarding-household-banner"
        >
          <div className="flex gap-3 items-start pr-6">
            <Sparkles size={18} className="text-[#8ba88f] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8ba88f]">
                Optional Household Suggestions
              </p>
              <p className="text-xs leading-relaxed opacity-90">
                Want personalized chore suggestions based on your household? You can set this up now or find it anytime in Settings.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              onClick={() => {
                localStorage.setItem('gentle_reminder_dismissed_household_banner', 'true');
                setHasDismissedHouseholdBanner(true);
              }}
              className="px-3 py-1.5 text-[10.5px] font-semibold text-[#7e8c7d] dark:text-[#fceee0] hover:underline cursor-pointer"
            >
              Maybe later
            </button>
            <button
              onClick={() => {
                if (onOpenHouseholdSetup) onOpenHouseholdSetup();
              }}
              className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white shadow-xs transition-all cursor-pointer flex items-center gap-1"
            >
              <span>Set Up Now</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </motion.div>
      )}

      {/* Friendly, compassionate header (Decreased Size) */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ order: -2 }}
        className={`p-3.5 px-4 rounded-2xl border transition-colors duration-500 ${
          isNightActive 
            ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
            : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
        }`}
        id="home-welcome-card"
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl shrink-0 transition-colors ${
            isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#f0ede4] text-[#c27052]'
          }`}>
            <Heart size={16} className="animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className={`text-sm font-bold tracking-tight transition-colors ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              Hello, {userName}
            </h1>
            <p className={`text-[11.5px] leading-snug transition-colors ${
              isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'
            }`}>
              Take a gentle breath. Let's navigate today together, one step at a time.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Persistent Non-Removable Memory Anchors List */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ order: -1 }}
        className={`p-4 rounded-2xl border transition-colors duration-500 space-y-3 ${
          isNightActive 
            ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
            : 'bg-[#fffcf7] border-[#f1ede4] shadow-3xs'
        }`}
        id="home-active-anchors-section"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#fff5f2] text-[#c27052] flex items-center justify-center">
              <Brain size={15} />
            </div>
            <div>
              <h3 className={`font-bold text-xs ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                Active Memory Anchors
              </h3>
              <p className={`text-[10px] ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#7e8c7d]'}`}>
                Cannot be removed until acknowledged
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
            isNightActive ? 'bg-[#32201d] text-[#f4e2c6] border border-[#3a2825]' : 'bg-[#fbf0eb] text-[#c27052] border border-[#fbe4db]'
          }`}>
            {memories ? memories.filter(m => !m.acknowledged).length : 0} Pending
          </span>
        </div>

        {(!memories || memories.filter(m => !m.acknowledged).length === 0) ? (
          <div className={`p-3 rounded-xl border border-dashed text-center text-xs italic ${
            isNightActive ? 'border-[#3a2825] bg-[#221614]/20 text-[#d0c0b4]' : 'border-[#edeae1] bg-stone-50/50 text-[#7e8c7d]'
          }`}>
            All memory anchors acknowledged! No pending anchors on your mind.
          </div>
        ) : (
          <div className="space-y-2">
            {memories.filter(m => !m.acknowledged && !m.linkedTabId).map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 transition-all ${
                  isNightActive 
                    ? 'bg-[#2a1d1b] border-[#3a2825]' 
                    : 'bg-[#fbfaf5] border-[#edeae1] hover:border-[#c27052]'
                }`}
              >
                <div className="space-y-0.5 flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#c27052] uppercase tracking-wider">
                    <Brain size={11} />
                    <span>{m.sourceApp || 'Working Memory'} Anchor</span>
                  </div>
                  <p className={`text-xs font-semibold break-words ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                    {m.text}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                  {onConvertMemoryToOpenLoop && (
                    <button
                      onClick={() => onConvertMemoryToOpenLoop(m)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#f1ede4] hover:bg-[#e6e0d2] text-[#2c3e2b] flex items-center gap-1 transition-all cursor-pointer"
                      title="Convert to Open Loop & Acknowledge"
                    >
                      <Layers size={11} className="text-[#c27052]" />
                      <span>Send to Open Loops</span>
                    </button>
                  )}
                  {onAcknowledgeMemory && (
                    <button
                      onClick={() => onAcknowledgeMemory(m.id)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#c27052] hover:bg-[#a65d43] text-white flex items-center gap-1 transition-all cursor-pointer shadow-3xs"
                      title="Acknowledge Anchor"
                    >
                      <Check size={11} />
                      <span>Acknowledge</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>



      {/* Body Basics Check-In Card */}
      {isBodyBasicsPinned && dailyWellnessLog && onUpdateWellnessLog && (
        <div style={{ order: layoutOrder.indexOf('body-basics') }} className="space-y-2" id="home-section-body-basics-wrapper">
          <div className="flex justify-between items-center px-1" id="home-body-basics-header">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <Activity size={13} className="text-[#2c6e3b] dark:text-[#8ba88f] shrink-0" />
              <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase text-[#7e8c7d] dark:text-[#fceee0] truncate">
                Body Basics Check-In
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsBodyBasicsExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isBodyBasicsExpanded ? "Collapse Body Basics" : "Expand Body Basics"}
                aria-label={isBodyBasicsExpanded ? "Collapse Body Basics" : "Expand Body Basics"}
                id="btn-toggle-expand-body-basics"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isBodyBasicsExpanded ? 'rotate-180' : ''}`} />
              </button>
              {onToggleBodyBasicsPin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    requestRemoveSection('Body Basics Check-In', () => {
                      if (onToggleBodyBasicsPin) onToggleBodyBasicsPin();
                    });
                  }}
                  className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center transition-all"
                  title="Hide Body Basics from My Space"
                  aria-label="Hide Body Basics from My Space"
                  id="btn-pin-body-basics"
                >
                  <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                </button>
              )}
              {renderReorderControls('body-basics')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isBodyBasicsExpanded && (
              <BodyBasicsCheckIn
                isNightActive={isNightActive}
                appTone={appTone}
                dailyWellnessLog={dailyWellnessLog}
                onUpdateWellnessLog={onUpdateWellnessLog}
                isPinned={isBodyBasicsPinned}
                onTogglePin={undefined}
                reorderControls={null}
                showTitleHeader={false}
                onAddPlannerTask={(text, targetList = 'now') => {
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
                    onUpdateTomorrowsTasks(prev => {
                      if (prev.some(t => !t.completed && t.text.trim().toLowerCase() === trimmed.toLowerCase())) {
                        return prev;
                      }
                      return [newTask, ...prev];
                    });
                  } else {
                    onUpdateTodaysTasks(prev => {
                      if (prev.some(t => !t.completed && t.text.trim().toLowerCase() === trimmed.toLowerCase())) {
                        return prev;
                      }
                      return [newTask, ...prev];
                    });
                  }
                }}
              />
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Individual Body Basics Mirrored Cards */}
      {BODY_BASICS_MIRROR_ITEMS.map((item) => {
        if (!isBodyBasicsSubItemPinned(item.id)) return null;
        const isItemExpanded = expandedBodyBasicsItems[item.id] !== false;
        const IconComponent = item.icon;

        return (
          <div 
            key={item.fullId}
            style={{ order: layoutOrder.indexOf(item.fullId) }} 
            className="space-y-2" 
            id={`home-section-${item.fullId}-wrapper`}
          >
            <div className="flex justify-between items-center px-1" id={`home-${item.fullId}-header`}>
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <IconComponent size={13} className={`${item.iconColor} shrink-0`} />
                <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase text-[#7e8c7d] dark:text-[#fceee0] truncate">
                  {item.title}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleBodyBasicsSubItemExpanded(item.id)}
                  className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                  title={isItemExpanded ? `Collapse ${item.title}` : `Expand ${item.title}`}
                  aria-label={isItemExpanded ? `Collapse ${item.title}` : `Expand ${item.title}`}
                  id={`btn-toggle-expand-${item.fullId}`}
                >
                  <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isItemExpanded ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    requestRemoveSection(item.title, () => {
                      toggleToolFavorite(item.fullId, true);
                      localStorage.setItem(`gentle_favorite_body_item_${item.id}`, 'false');
                      window.dispatchEvent(new Event('storage'));
                    });
                  }}
                  className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center transition-all"
                  title={`Hide ${item.title} from My Space`}
                  aria-label={`Hide ${item.title} from My Space`}
                  id={`btn-pin-${item.fullId}`}
                >
                  <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                </button>
                {renderReorderControls(item.fullId)}
              </div>
            </div>

            <AnimatePresence initial={false}>
              {isItemExpanded && (
                <BodyBasicsCheckIn
                  isNightActive={isNightActive}
                  appTone={appTone}
                  dailyWellnessLog={activeWellnessLog}
                  onUpdateWellnessLog={handleWellnessUpdate}
                  isPinned={true}
                  onTogglePin={undefined}
                  reorderControls={null}
                  showTitleHeader={false}
                  singleItemId={item.id}
                  hideItemHeader={true}
                  onAddPlannerTask={(text, targetList = 'now') => {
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
                      onUpdateTomorrowsTasks(prev => {
                        if (prev.some(t => !t.completed && t.text.trim().toLowerCase() === trimmed.toLowerCase())) {
                          return prev;
                        }
                        return [newTask, ...prev];
                      });
                    } else {
                      onUpdateTodaysTasks(prev => {
                        if (prev.some(t => !t.completed && t.text.trim().toLowerCase() === trimmed.toLowerCase())) {
                          return prev;
                        }
                        return [newTask, ...prev];
                      });
                    }
                  }}
                />
              )}
            </AnimatePresence>
          </div>
        );
      })}

      {/* Body Scan Walkthrough Card */}
      {isBodyScanPinned && (
        <div style={{ order: layoutOrder.indexOf('body-scan') }} className="space-y-2" id="home-section-body-scan-wrapper">
          <div className="flex justify-between items-center px-1" id="home-body-scan-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">
              Body Scan Walkthrough
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsBodyScanExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isBodyScanExpanded ? "Collapse Body Scan" : "Expand Body Scan"}
                aria-label={isBodyScanExpanded ? "Collapse Body Scan" : "Expand Body Scan"}
                id="btn-toggle-expand-body-scan"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isBodyScanExpanded ? 'rotate-180' : ''}`} />
              </button>
              {onToggleBodyScanPin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    requestRemoveSection('Body Scan Walkthrough', () => {
                      if (onToggleBodyScanPin) onToggleBodyScanPin();
                    });
                  }}
                  className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                  title="Hide Body Scan from My Space"
                  aria-label="Hide Body Scan from My Space"
                  id="btn-pin-body-scan"
                >
                  <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                </button>
              )}
              {renderReorderControls('body-scan')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isBodyScanExpanded && (
              <BodyScanTool
                isNightActive={isNightActive}
                appTone={appTone}
                isPinned={isBodyScanPinned}
                onTogglePin={undefined}
                reorderControls={null}
              />
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Countdown Planner Card */}
      {isCountdownPlannerPinned && (
        <div style={{ order: layoutOrder.indexOf('countdown-planner') }} className="space-y-2" id="home-section-countdown-planner-wrapper">
          <div className="flex justify-between items-center px-1" id="home-countdown-planner-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">
              Countdown Planner
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsCountdownPlannerExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isCountdownPlannerExpanded ? "Collapse Countdown Planner" : "Expand Countdown Planner"}
                aria-label={isCountdownPlannerExpanded ? "Collapse Countdown Planner" : "Expand Countdown Planner"}
                id="btn-toggle-expand-countdown-planner"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isCountdownPlannerExpanded ? 'rotate-180' : ''}`} />
              </button>
              {onToggleCountdownPlannerPin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    requestRemoveSection('Countdown Planner', () => {
                      if (onToggleCountdownPlannerPin) onToggleCountdownPlannerPin();
                    });
                  }}
                  className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                  title="Hide Countdown Planner from My Space"
                  aria-label="Hide Countdown Planner from My Space"
                  id="btn-pin-countdown-planner"
                >
                  <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                </button>
              )}
              {renderReorderControls('countdown-planner')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isCountdownPlannerExpanded && (
              <CountdownPlanner
                isNightActive={isNightActive}
                appTone={appTone}
                isPinned={isCountdownPlannerPinned}
                onTogglePin={undefined}
                reorderControls={null}
              />
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Mind Dump Mirrored Section */}
      {isMindDumpPinned && (
        <div style={{ order: layoutOrder.indexOf('mind-dump') }} className="space-y-2" id="home-section-mind-dump-wrapper">
          <div className="flex justify-between items-center px-1" id="home-mind-dump-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Mind Dump</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsMindDumpExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isMindDumpExpanded ? "Collapse Mind Dump" : "Expand Mind Dump"}
                aria-label={isMindDumpExpanded ? "Collapse Mind Dump" : "Expand Mind Dump"}
                id="btn-toggle-expand-mind-dump"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isMindDumpExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Mind Dump', () => {
                    toggleToolFavorite('mind-dump');
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Mind Dump from My Space"
                aria-label="Hide Mind Dump from My Space"
                id="btn-pin-mind-dump"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('mind-dump')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isMindDumpExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-3xs transition-all space-y-3.5 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-mind-dump-section"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f2] text-[#c27052]'}`}>
                        <Brain size={16} />
                      </div>
                      <div>
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Overloaded? Do a Mind Dump
                        </h4>
                        <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Spill late-night worries, racing thoughts, or scary nightmares unstructured onto a raw canvas.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenBrainDump('general')}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border shadow-3xs ${
                        isNightActive
                          ? 'bg-[#1c291e] border-[#293c2c] text-[#8ba88f] hover:bg-[#26382a]'
                          : 'bg-[#eef5f0] border-[#d8e8dc] text-[#3d6549] hover:bg-[#e2eee5]'
                      }`}
                      id="btn-home-launch-dump-general"
                    >
                      <Brain size={13} />
                      <span>General Dump</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenBrainDump('nighttime')}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border shadow-3xs ${
                        isNightActive
                          ? 'bg-[#251829] border-[#39223e] text-[#c29fe3] hover:bg-[#322038]'
                          : 'bg-[#f6f2fc] border-[#e8ddf7] text-[#6e4ea8] hover:bg-[#ede5f8]'
                      }`}
                      id="btn-home-launch-dump-nighttime"
                    >
                      <Moon size={13} />
                      <span>Nighttime Notes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenBrainDump('nightmare')}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border shadow-3xs ${
                        isNightActive
                          ? 'bg-[#291714] border-[#3e221d] text-[#e87f65] hover:bg-[#361e1a]'
                          : 'bg-[#fdf2ee] border-[#fcded5] text-[#b94a30] hover:bg-[#fbe5dc]'
                      }`}
                      id="btn-home-launch-dump-nightmare"
                    >
                      <Sparkles size={13} />
                      <span>Nightmare Release</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Your Anchors Mirrored Section */}
      {isYourAnchorsPinned && (
        <div style={{ order: layoutOrder.indexOf('your-anchors') }} className="space-y-2" id="home-section-your-anchors-wrapper">
          <div className="flex justify-between items-center px-1" id="home-your-anchors-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Your Anchors</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsYourAnchorsExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isYourAnchorsExpanded ? "Collapse Your Anchors" : "Expand Your Anchors"}
                aria-label={isYourAnchorsExpanded ? "Collapse Your Anchors" : "Expand Your Anchors"}
                id="btn-toggle-expand-your-anchors"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isYourAnchorsExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Your Anchors', () => {
                    toggleToolFavorite('your-anchors');
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Your Anchors from My Space"
                aria-label="Hide Your Anchors from My Space"
                id="btn-pin-your-anchors"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('your-anchors')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isYourAnchorsExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-3xs transition-all space-y-3.5 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-your-anchors-section"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fbf0eb] text-[#d98a6c]'}`}>
                        <Anchor size={16} />
                      </div>
                      <div>
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Return to Your Intentions & Favorites
                        </h4>
                        <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          A quiet landing space to return to what matters across your day.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSetMyMindSubTab) onSetMyMindSubTab('captured');
                        onNavigate('mymind');
                      }}
                      className="text-[11px] font-bold text-[#c27052] hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
                    >
                      <span>Open Anchors</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  {memories && memories.length > 0 ? (
                    <div className="space-y-2">
                      {memories.slice(0, 3).map((m) => (
                        <div
                          key={`home-anchor-${m.id}`}
                          className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 text-xs ${
                            isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#edeae1]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-bold text-[#c27052] uppercase block tracking-wider">
                              {m.sourceApp || 'Anchor'}
                            </span>
                            <p className="font-semibold truncate">{m.text}</p>
                          </div>
                          {onAcknowledgeMemory && (
                            <button
                              type="button"
                              onClick={() => onAcknowledgeMemory(m.id)}
                              className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#c27052] text-white hover:bg-[#a65d43] transition-all cursor-pointer shrink-0 shadow-3xs"
                            >
                              Acknowledge
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={`p-3 rounded-2xl border border-dashed text-center text-xs italic ${
                      isNightActive ? 'border-[#3a2825] bg-[#221614]/20 text-[#a89284]' : 'border-[#edeae1] bg-stone-50/50 text-[#7e8c7d]'
                    }`}>
                      No active anchors pending. You're all clear!
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Dread vs Reality Estimator Mirrored Section */}
      {isEstimatorPinnedEffective && (
        <div style={{ order: layoutOrder.indexOf('estimator') }} className="space-y-2" id="home-section-estimator-wrapper">
          <div className="flex justify-between items-center px-1" id="home-estimator-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Dread vs. Reality Estimator</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsEstimatorExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isEstimatorExpanded ? "Collapse Estimator" : "Expand Estimator"}
                aria-label={isEstimatorExpanded ? "Collapse Estimator" : "Expand Estimator"}
                id="btn-toggle-expand-estimator"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isEstimatorExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Dread vs. Reality Estimator', () => {
                    if (onToggleEstimatorPin) onToggleEstimatorPin();
                    toggleToolFavorite('estimator');
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Estimator from My Space"
                aria-label="Hide Estimator from My Space"
                id="btn-pin-estimator"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('estimator')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isEstimatorExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-3xs transition-all space-y-3.5 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-estimator-section"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f2] text-[#c27052]'}`}>
                        <Hourglass size={16} />
                      </div>
                      <div>
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Dread vs. Reality Estimator
                        </h4>
                        <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Dread stretches time in our heads. See what tasks actually take.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('transitions')}
                      className="text-[11px] font-bold text-[#c27052] hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
                    >
                      <span>Open in My Time</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  <div className={`p-4 rounded-2xl border space-y-3 ${
                    isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#edeae1]'
                  }`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs">Replying to overwhelming email/text</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8ba88f]/20 text-[#2c3e2b] dark:text-[#a5d6a7]">
                        Actual: ~5 min
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                        <span>Actual: 5 min</span>
                        <span>Felt Dread: 30 min</span>
                      </div>
                      <div className="w-full bg-[#ede9dc] dark:bg-[#3d2a26] h-2 rounded-full overflow-hidden flex">
                        <div 
                          className="bg-[#8ba88f] h-full rounded-full transition-all"
                          style={{ width: '16%' }}
                        />
                      </div>
                    </div>

                    <p className="text-[11px] italic text-[#5a6a59] dark:text-[#e3ccb8]">
                      💡 Our brain estimates dread, not actual time. Draft just 1 sentence.
                    </p>

                    <div className="flex items-center justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => onNavigate('transitions')}
                        className="px-3 py-1.5 text-xs font-bold rounded-xl bg-[#c27052] text-white hover:bg-[#a65d43] transition-all cursor-pointer shadow-3xs"
                      >
                        Try with 2-Minute Timer
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Time Awareness Companion Mirrored Section */}
      {isTimeCompanionPinnedEffective && (
        <div style={{ order: layoutOrder.indexOf('time-companion') }} className="space-y-2" id="home-section-time-companion-wrapper">
          <div className="flex justify-between items-center px-1" id="home-time-companion-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Time Awareness Companion</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsTimeCompanionExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isTimeCompanionExpanded ? "Collapse Time Companion" : "Expand Time Companion"}
                aria-label={isTimeCompanionExpanded ? "Collapse Time Companion" : "Expand Time Companion"}
                id="btn-toggle-expand-time-companion"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isTimeCompanionExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Time Awareness Companion', () => {
                    if (onToggleTimeCompanionPin) onToggleTimeCompanionPin();
                    toggleToolFavorite('time-companion');
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Time Companion from My Space"
                aria-label="Hide Time Companion from My Space"
                id="btn-pin-time-companion"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('time-companion')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isTimeCompanionExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-3xs transition-all space-y-3.5 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-time-companion-section"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f2] text-[#c27052]'}`}>
                        <Clock size={16} />
                      </div>
                      <div>
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Time Awareness Companion
                        </h4>
                        <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Visual passage of time with gentle periodic notice.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('transitions')}
                      className="text-[11px] font-bold text-[#c27052] hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
                    >
                      <span>Open in My Time</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  <div className={`p-4 rounded-2xl border space-y-2 ${
                    isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#edeae1]'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                        Current Time: {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-[10px] font-bold text-[#8ba88f] px-2 py-0.5 rounded-full bg-[#8ba88f]/10">
                        Gentle Pace
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#7e8c7d] dark:text-[#a89284]">
                      Time is a river, not a cage. You are right on time for your life.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Feelings & Grounding Mirrored Section */}
      {isFeelingsTabPinnedEffective && (
        <div style={{ order: layoutOrder.indexOf('feelings-tab') }} className="space-y-2" id="home-section-feelings-tab-wrapper">
          <div className="flex justify-between items-center px-1" id="home-feelings-tab-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Feelings & Grounding</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsFeelingsTabExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isFeelingsTabExpanded ? "Collapse Feelings" : "Expand Feelings"}
                aria-label={isFeelingsTabExpanded ? "Collapse Feelings" : "Expand Feelings"}
                id="btn-toggle-expand-feelings-tab"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isFeelingsTabExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Feelings & Grounding', () => {
                    if (onToggleFeelingsPin) onToggleFeelingsPin();
                    toggleToolFavorite('feelings-tab');
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Feelings from My Space"
                aria-label="Hide Feelings from My Space"
                id="btn-pin-feelings-tab"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('feelings-tab')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isFeelingsTabExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-3xs transition-all space-y-3.5 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-feelings-tab-section"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f2] text-[#c27052]'}`}>
                        <Heart size={16} />
                      </div>
                      <div>
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Feelings & Grounding
                        </h4>
                        <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          A compassionate space to check in with your internal state without pressure.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSetMyMindSubTab) onSetMyMindSubTab('feelings');
                        onNavigate('mymind');
                      }}
                      className="text-[11px] font-bold text-[#c27052] hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
                    >
                      <span>Open Feelings</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {['Calm', 'Overwhelmed', 'Scattered', 'Grounded', 'Foggy', 'Tired'].map((mood) => (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => {
                          onAddMoodCheckIn({
                            id: `mood-${Date.now()}`,
                            vibe: mood,
                            rating: 3,
                            timestamp: new Date().toISOString()
                          });
                        }}
                        className={`p-2.5 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                          isNightActive
                            ? 'bg-[#251816] border-[#3a2825] hover:border-[#e6855e] text-[#f4e2c6]'
                            : 'bg-[#fbfaf5] border-[#edeae1] hover:border-[#c27052] text-[#2c3e2b]'
                        }`}
                      >
                        {mood}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Gentle Communication Mirrored Section */}
      {isGentleCommPinnedEffective && (
        <div style={{ order: layoutOrder.indexOf('gentle-communication') }} className="space-y-2" id="home-section-gentle-communication-wrapper">
          <div className="flex justify-between items-center px-1" id="home-gentle-communication-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Gentle Communication Helper</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsGentleCommExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isGentleCommExpanded ? "Collapse Communication" : "Expand Communication"}
                aria-label={isGentleCommExpanded ? "Collapse Communication" : "Expand Communication"}
                id="btn-toggle-expand-gentle-comm"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isGentleCommExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Gentle Communication Helper', () => {
                    toggleToolFavorite('gentle-communication');
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Communication from My Space"
                aria-label="Hide Communication from My Space"
                id="btn-pin-gentle-comm"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('gentle-communication')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isGentleCommExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-3xs transition-all space-y-3.5 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-gentle-communication-section"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f2] text-[#c27052]'}`}>
                        <MessageSquare size={16} />
                      </div>
                      <div>
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Gentle Communication Helper
                        </h4>
                        <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Kind, pre-written templates for text and email responses when overwhelmed.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSetMyMindSubTab) onSetMyMindSubTab('toolkit');
                        onNavigate('mymind');
                      }}
                      className="text-[11px] font-bold text-[#c27052] hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
                    >
                      <span>Open in My Mind</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  <div className={`p-3.5 rounded-2xl border space-y-2 ${
                    isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#edeae1]'
                  }`}>
                    <span className="text-[10px] font-bold text-[#c27052] uppercase tracking-wider block">
                      Quick Template: Low Energy Delay
                    </span>
                    <p className="text-xs italic text-[#5a6a59] dark:text-[#e3ccb8]">
                      "Hey! Received this, but I'm running low on energy right now. I'll take a close look and reply tomorrow morning!"
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Transition Ritual Ideas Mirrored Section */}
      {isTransitionRitualsPinnedEffective && (
        <div style={{ order: layoutOrder.indexOf('transition-rituals') }} className="space-y-2" id="home-section-transition-rituals-wrapper">
          <div className="flex justify-between items-center px-1" id="home-transition-rituals-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Transition Ritual Ideas</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsTransitionRitualsExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isTransitionRitualsExpanded ? "Collapse Transition Rituals" : "Expand Transition Rituals"}
                aria-label={isTransitionRitualsExpanded ? "Collapse Transition Rituals" : "Expand Transition Rituals"}
                id="btn-toggle-expand-transition-rituals"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isTransitionRitualsExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Transition Ritual Ideas', () => {
                    toggleToolFavorite('transition-rituals');
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Transition Rituals from My Space"
                aria-label="Hide Transition Rituals from My Space"
                id="btn-pin-transition-rituals"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('transition-rituals')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isTransitionRitualsExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-3xs transition-all space-y-3.5 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-transition-rituals-section"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f2] text-[#c27052]'}`}>
                        <Sparkles size={16} />
                      </div>
                      <div>
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Transition Ritual Ideas
                        </h4>
                        <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Gentle physical micro-rituals to mark the shift between tasks or spaces.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('transitions')}
                      className="text-[11px] font-bold text-[#c27052] hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
                    >
                      <span>Open in My Time</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {[
                      { title: 'Tea & Cleanse', desc: 'Brew warm herbal tea to mark the start of quiet focus.' },
                      { title: 'Step Outside', desc: 'Take 3 breaths of outdoor air to transition from work mode.' },
                      { title: 'Screen Darken', desc: 'Lower screen brightness 30 minutes before sleep.' },
                    ].map((ritual, idx) => (
                      <div
                        key={`home-ritual-${idx}`}
                        className={`p-3 rounded-2xl border text-xs space-y-0.5 ${
                          isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#edeae1]'
                        }`}
                      >
                        <span className="font-bold block text-[#2c3e2b] dark:text-[#f4e2c6]">{ritual.title}</span>
                        <span className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">{ritual.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Sunlight & Fresh Air Mirrored Section */}
      {isSunlightPinnedEffective && (
        <div style={{ order: layoutOrder.indexOf('sunlight-checkin') }} className="space-y-2" id="home-section-sunlight-checkin-wrapper">
          <div className="flex justify-between items-center px-1" id="home-sunlight-checkin-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Sunlight & Fresh Air</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsSunlightExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isSunlightExpanded ? "Collapse Sunlight" : "Expand Sunlight"}
                aria-label={isSunlightExpanded ? "Collapse Sunlight" : "Expand Sunlight"}
                id="btn-toggle-expand-sunlight"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isSunlightExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Sunlight & Fresh Air', () => {
                    if (onToggleSunlightPin) onToggleSunlightPin();
                    toggleToolFavorite('sunlight-checkin');
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Sunlight from My Space"
                aria-label="Hide Sunlight from My Space"
                id="btn-pin-sunlight"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('sunlight-checkin')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isSunlightExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-3xs transition-all space-y-3.5 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-sunlight-checkin-section"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fef8e8] text-[#d4972e]'}`}>
                        <SunMedium size={16} />
                      </div>
                      <div>
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Sunlight & Fresh Air
                        </h4>
                        <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Natural light sets your circadian rhythm and resets nervous system tension.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={`p-4 rounded-2xl border text-center space-y-2 ${
                    isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#edeae1]'
                  }`}>
                    <p className="text-xs text-[#5a6a59] dark:text-[#e3ccb8]">
                      Even 2 to 5 minutes by an open window or stepping onto the porch gives your eyes and brain the natural light cue they need.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Rotating Mindfulness Grounding Prompt */}
      {isGroundingPinned && (
        <div style={{ order: layoutOrder.indexOf('grounding') }} className="space-y-2" id="home-section-grounding-wrapper">
          <div className="flex justify-between items-center px-1" id="home-grounding-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Grounding Prompt</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsGroundingExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isGroundingExpanded ? "Collapse Grounding Prompt" : "Expand Grounding Prompt"}
                aria-label={isGroundingExpanded ? "Collapse Grounding Prompt" : "Expand Grounding Prompt"}
                id="btn-toggle-expand-grounding"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isGroundingExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Grounding Prompt', () => {
                    setIsGroundingPinned(false);
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                title="Hide Grounding Prompt from My Space"
                aria-label="Hide Grounding Prompt from My Space"
                id="btn-pin-grounding"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('grounding')}
            </div>
          </div>
          <AnimatePresence initial={false}>
            {isGroundingExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <motion.div
                  layout
                  className={`transition-all duration-500 p-5 rounded-2xl border relative overflow-hidden group cursor-pointer ${
                    isNightActive 
                      ? 'bg-[#251816] border-[#3a2825] hover:bg-[#2d1e1b]' 
                      : 'bg-[#e6ede8] hover:bg-[#deebdf] border-[#d6e2d8]'
                  }`}
                  onClick={() => setPromptIndex((prev) => (prev + 1) % GENTLE_PROMPTS.length)}
                  id="home-grounding-prompt"
                >
                  <div className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-2 transition-colors ${
                    isNightActive ? 'text-[#e6855e]' : 'text-[#58735c]'
                  }`}>
                    <Sparkles size={14} />
                    <span>A moment of grounding • tap to change</span>
                  </div>
                  <p className={`text-sm font-medium leading-relaxed italic transition-colors ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#3c4f3e]'
                  }`}>
                    "{GENTLE_PROMPTS[promptIndex]}"
                  </p>
                  <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-transparent rounded-full filter blur-xl opacity-60 pointer-events-none group-hover:scale-125 transition-transform" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Today's Focus & Flow Glance Card */}
      {isDataDashboardPinned && (
        <div style={{ order: layoutOrder.indexOf('pinned-section') + 1 }} className="space-y-2" id="home-section-pinned-section-wrapper">
          <div className="flex justify-between items-center px-1" id="home-pinned-section-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Today's Focus & Flow Glance</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsDataDashboardExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isDataDashboardExpanded ? "Collapse Focus & Flow Glance" : "Expand Focus & Flow Glance"}
                aria-label={isDataDashboardExpanded ? "Collapse Focus & Flow Glance" : "Expand Focus & Flow Glance"}
                id="btn-toggle-expand-data-dashboard"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isDataDashboardExpanded ? 'rotate-180' : ''}`} />
              </button>
              {onToggleDataDashboardPin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    requestRemoveSection("Today's Focus & Flow Glance", () => {
                      if (onToggleDataDashboardPin) onToggleDataDashboardPin();
                    });
                  }}
                  className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                  title="Hide Focus & Flow Glance from My Space"
                  aria-label="Hide Focus & Flow Glance from My Space"
                  id="btn-pin-data-dashboard"
                >
                  <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                </button>
              )}
              {renderReorderControls('pinned-section')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isDataDashboardExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className={`p-5 rounded-3xl border transition-all duration-500 space-y-3.5 ${
                  isNightActive 
                    ? 'bg-[#1e1412] border-[#2d1e1b]' 
                    : 'bg-white border-[#f1ede4] shadow-3xs'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp size={16} className="text-[#8ba88f]" />
                      <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#fceee0]' : 'text-[#2c3e2b]'}`}>Today's Focus & Flow Glance</h4>
                    </div>
                    <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                      isNightActive ? 'bg-[#32201d] text-[#fceee0]' : 'bg-[#f0ede4] text-[#5a6a59]'
                    }`}>
                      {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {/* Nudges Stat */}
                    <div className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center transition-colors ${
                      isNightActive ? 'bg-[#251816]/60' : 'bg-[#fff5f0]'
                    }`}>
                      <Zap size={14} className="text-[#c27052] mb-1" />
                      <span className={`text-[9px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#fceee0]' : 'text-[#5a6a59]'}`}>Nudges</span>
                      <span className={`text-base font-black mt-0.5 ${isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}`}>{interruptsToday}</span>
                    </div>

                    {/* Checked Off Stat */}
                    <div className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center transition-colors ${
                      isNightActive ? 'bg-[#251816]/60' : 'bg-[#e6ede8]'
                    }`}>
                      <CheckSquare size={14} className="text-[#8ba88f] mb-1" />
                      <span className={`text-[9px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#fceee0]' : 'text-[#5a6a59]'}`}>Checked Off</span>
                      <span className={`text-base font-black mt-0.5 ${isNightActive ? 'text-[#8ba88f]' : 'text-[#2c3e2b]'}`}>{completedChoresToday + completedPlannerTasksToday}</span>
                    </div>

                    {/* Mood Stat */}
                    <div className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center transition-colors ${
                      isNightActive ? 'bg-[#251816]/60' : 'bg-[#fdfaf2]'
                    }`}>
                      <Heart size={14} className="text-[#e29e4b] mb-1" />
                      <span className={`text-[9px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#fceee0]' : 'text-[#5a6a59]'}`}>Reflections</span>
                      <span className={`text-base font-black mt-0.5 ${isNightActive ? 'text-[#e29e4b]' : 'text-[#c27052]'}`}>{moodCheckInsToday.length}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Customizable Tiles Panel */}
      <AnimatePresence>
        {showCustomizeTiles && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`rounded-3xl border p-5 space-y-4 transition-all duration-500 ${
              isNightActive ? 'bg-[#1e1412] border-[#523832] text-[#fceee0]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}
            id="customize-tiles-panel"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-[#c27052]">Configure Your My Space Widgets</h4>
                <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#fceee0]' : 'text-[#aba595]'}`}>Toggle widgets on or off based on your energy level & focus needs today.</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowCustomizeTiles(false)}
                  className="px-4 py-1.5 bg-[#2c3e2b] dark:bg-[#3d2925] text-white hover:bg-black dark:hover:bg-[#4d332e] text-xs font-black rounded-full transition-all cursor-pointer shadow-2xs"
                >
                  Done
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {homeTiles.map((tile) => (
                <button
                  key={tile.id}
                  onClick={() => {
                    const updated = homeTiles.map(t => t.id === tile.id ? { ...t, enabled: !t.enabled } : t);
                    onUpdateHomeTiles(updated);
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                    tile.enabled
                      ? 'bg-[#8ba88f]/10 border-[#8ba88f]/40 text-[#2c3e2b] dark:text-[#f4e2c6]'
                      : 'opacity-50 border-gray-200 dark:border-gray-800 text-gray-500'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    tile.enabled 
                      ? 'bg-[#8ba88f]/20 text-[#8ba88f]' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                  }`}>
                    <Check size={14} className={tile.enabled ? 'stroke-[3.5px]' : ''} />
                  </div>
                  <div>
                    <span className="text-xs font-bold block">{tile.label}</span>
                    <span className="text-[10px] text-[#aba595]">{tile.enabled ? 'Active on My Space' : 'Resting/Hidden'}</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today & Tomorrow Planner (Carrying Forward for a wandering mind) */}
      {isPlannerPinned && (
        <div style={{ order: layoutOrder.indexOf('planner') }} className="space-y-2" id="home-section-planner-wrapper">
          <div className="flex justify-between items-center px-1 select-none" id="home-planner-header">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <div className="shrink-0 flex items-center justify-center">
                <Calendar size={13} className="text-[#c27052]" />
              </div>
              <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase text-[#7e8c7d] truncate">
                {PLANNER_COPY[appTone]?.title || 'Now & Not Now'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPlannerExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isPlannerExpanded ? "Collapse Daily Planner" : "Expand Daily Planner"}
                aria-label={isPlannerExpanded ? "Collapse Daily Planner" : "Expand Daily Planner"}
                id="btn-toggle-expand-planner"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isPlannerExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection(PLANNER_COPY[appTone]?.title || 'Daily Planner', () => {
                    handleTogglePlannerPin();
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Daily Planner from My Space"
                aria-label="Hide Daily Planner from My Space"
                id="btn-pin-planner"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('planner')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isPlannerExpanded && (
              <DailyPlanner
                todaysTasks={todaysTasks}
                onUpdateTodaysTasks={onUpdateTodaysTasks}
                tomorrowsTasks={tomorrowsTasks}
                onUpdateTomorrowsTasks={onUpdateTomorrowsTasks}
                appTone={appTone}
                isNightActive={isNightActive}
                isPlannerPinned={isPlannerPinned}
                onTogglePlannerPin={undefined}
                reorderControls={null}
                showTitleHeader={false}
                onStartInitiation={(item) => {
                  setInitiationItem(item);
                  setInitiationMode('options');
                  setTimerSeconds(120);
                  setTimerIsActive(false);
                  setTimerCompleted(false);
                }}
              />
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Routines Section */}
      {isRoutinesPinned && (
        <div style={{ order: layoutOrder.indexOf('routines-section') }} className="space-y-2" id="home-section-routines-wrapper">
          <div className="flex justify-between items-center px-1" id="home-routines-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">
              Your Routines
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsRoutinesExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isRoutinesExpanded ? "Collapse Routines" : "Expand Routines"}
                aria-label={isRoutinesExpanded ? "Collapse Routines" : "Expand Routines"}
                id="btn-toggle-expand-routines"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isRoutinesExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Your Routines', () => {
                    handleToggleRoutinesPin();
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                title="Hide Routines from My Space"
                aria-label="Hide Routines from My Space"
                id="btn-pin-routines"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('routines-section')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isRoutinesExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  {routines.filter(r => r.enabled && r.isPinned && !['mealtime', 'medication', 'leaving_work'].includes(r.id)).map((routine) => {
                    const completedSteps = routine.steps.filter(s => s.completed).length;
                    const totalSteps = routine.steps.length;
                    const isDone = totalSteps > 0 && completedSteps === totalSteps;
                    const ritualDetails = RITUAL_DETAILS[routine.id] || {
                      bg: 'bg-[#fff9db]',
                      text: 'text-[#8ba88f]',
                      icon: Sparkles,
                      colorClass: 'text-[#8ba88f]',
                      label: routine.name,
                      desc: routine.promptText || '5-step routine.'
                    };
                    const IconComp = ritualDetails.icon;

                    return (
                      <motion.div
                        key={routine.id}
                        whileHover={{ y: -2 }}
                        className={`p-4 rounded-3xl border transition-colors duration-500 flex flex-col justify-between ${
                          isNightActive 
                            ? 'bg-[#1e1412] border-[#2d1e1b]' 
                            : 'bg-white border-[#f1ede4] shadow-3xs'
                        }`}
                        id={`routine-card-${routine.id}`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <IconComp size={18} className={ritualDetails.text} />
                              <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                                {routine.name}
                              </h4>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                isNightActive ? 'bg-[#2d1e1b] text-[#a89284]' : 'bg-[#fbfaf5] text-[#aba595]'
                              }`}>
                                {routine.time}
                              </span>
                              {onToggleRoutinePin && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (routine.isPinned) {
                                      requestRemoveSection(routine.name, () => onToggleRoutinePin(routine.id));
                                    } else {
                                      onToggleRoutinePin(routine.id);
                                    }
                                  }}
                                  className="heart-pin-btn p-1 hover:bg-[#fbf0eb] rounded-full shrink-0 transition-all cursor-pointer"
                                  title={routine.isPinned ? "Unmirror routine from My Space" : "Heart & Mirror routine to My Space"}
                                >
                                  <Heart
                                    size={14}
                                    style={
                                      routine.isPinned
                                        ? { fill: toneHeartColor, color: toneHeartColor }
                                        : { fill: 'none', color: '#aba595' }
                                    }
                                  />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className={`text-[11px] leading-relaxed line-clamp-2 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                            {routine.promptText || ritualDetails.desc}
                          </p>
                        </div>

                        {/* Direct Brain Dump shortcut on bedtime card */}
                        {routine.id === 'bedtime' && (
                          <div className="mt-2">
                            <button
                              onClick={() => onOpenBrainDump('nighttime')}
                              className={`w-full py-1.5 px-3 border border-dashed rounded-full text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors ${
                                isNightActive 
                                  ? 'border-[#3a2825] bg-[#221614] text-[#e6855e] hover:bg-[#8c4627] hover:text-white' 
                                  : 'border-[#edeae1] bg-[#fbfaf5] text-[#7d5bb5] hover:bg-[#f4f0fa]'
                              }`}
                            >
                              <Moon size={11} />
                              <span>Struggling to sleep? Dump your mind</span>
                            </button>
                          </div>
                        )}

                        <div className="mt-3 pt-2.5 border-t border-dashed border-[#edeae1]/30 flex items-center justify-between">
                          <span className={`text-xs font-semibold ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#5a6a59]'}`}>
                            {isDone ? (
                              <span className="text-[#8ba88f] flex items-center gap-1">
                                <Star size={12} className="fill-[#8ba88f]" /> Done for today!
                              </span>
                            ) : (
                              `${completedSteps} of ${totalSteps} steps`
                            )}
                          </span>
                          <button
                            onClick={() => startRoutine(routine.id)}
                            className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                              routine.id === 'bedtime'
                                ? 'bg-[#fbf0eb] hover:bg-[#d98a6c] hover:text-white text-[#c27052]'
                                : 'bg-[#dbf3e1] hover:bg-[#8ba88f] hover:text-white text-[#2c3e2b]'
                            }`}
                            id={`btn-start-routine-${routine.id}`}
                          >
                            {isDone ? 'Redo' : 'Begin'}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Transition Rituals Row */}
                {routines.some(r => r.enabled && r.isPinned && ['mealtime', 'medication', 'leaving_work'].includes(r.id)) && (
                  <div className="space-y-2.5 pt-2">
                    <h4 className={`text-[10px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                      Mid-day Buffers & Transition Rituals
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {transitionRoutines.map((routine) => {
                        if (!routine.enabled || !routine.isPinned) return null;
                        const details = RITUAL_DETAILS[routine.id] || RITUAL_DETAILS.mealtime;
                        const completedCount = routine.steps.filter(s => s.completed).length;
                        const totalCount = routine.steps.length;
                        const isDone = totalCount > 0 && completedCount === totalCount;
                        const IconComp = details.icon;

                        return (
                          <div
                            key={routine.id}
                            className={`p-4 rounded-2xl border flex flex-col justify-between transition-colors duration-500 ${
                              isNightActive 
                                ? 'bg-[#1e1412] border-[#2d1e1b]' 
                                : 'bg-[#fbfaf5]/50 border-[#edeae1] hover:border-[#8ba88f]'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <IconComp size={13} className={`${details.text} shrink-0`} />
                                  <h5 className={`font-extrabold text-xs break-words ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                                    {details.label}
                                  </h5>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className={`text-[9px] font-bold ${isNightActive ? 'text-[#7c6359]' : 'text-[#aba595]'}`}>
                                    {routine.time}
                                  </span>
                                  {onToggleRoutinePin && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (routine.isPinned) {
                                          requestRemoveSection(details.label, () => onToggleRoutinePin(routine.id));
                                        } else {
                                          onToggleRoutinePin(routine.id);
                                        }
                                      }}
                                      className="heart-pin-btn p-1 hover:bg-[#fbf0eb] rounded-full shrink-0 transition-all cursor-pointer"
                                      title={routine.isPinned ? "Unmirror routine from My Space" : "Heart & Mirror routine to My Space"}
                                    >
                                      <Heart
                                        size={12}
                                        style={
                                          routine.isPinned
                                            ? { fill: toneHeartColor, color: toneHeartColor }
                                            : { fill: 'none', color: '#aba595' }
                                        }
                                      />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 pt-2 border-t border-dashed border-[#edeae1]/30 flex items-center justify-between">
                              <span className={`text-[10px] font-bold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                                {isDone ? 'Complete ✓' : `${completedCount}/${totalCount} steps`}
                              </span>
                              <button
                                onClick={() => startRoutine(routine.id)}
                                className={`px-3 py-1 rounded-full text-[10px] font-extrabold transition-all cursor-pointer ${
                                  isDone 
                                    ? 'bg-[#dbf3e1] text-[#2c3e2b]' 
                                    : 'bg-white border border-[#f1ede4] hover:bg-[#f0ede4]'
                                }`}
                              >
                                {isDone ? 'Redo' : 'Begin'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Memory Reminders Independent Section */}
      {isMemoryRemindersVisible && (
        <div style={{ order: layoutOrder.indexOf('memory-reminders') }} className="space-y-2" id="home-section-memory-reminders-wrapper">
          <div className="flex justify-between items-center px-1" id="home-memory-reminders-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Memory Reminders</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsMemoryRemindersExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isMemoryRemindersExpanded ? "Collapse Memory Reminders" : "Expand Memory Reminders"}
                aria-label={isMemoryRemindersExpanded ? "Collapse Memory Reminders" : "Expand Memory Reminders"}
                id="btn-toggle-expand-memory-reminders"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isMemoryRemindersExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Memory Reminders', () => {
                    handleToggleMemoryRemindersPin();
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                title="Hide Memory Reminders from My Space"
                aria-label="Hide Memory Reminders from My Space"
                id="btn-hide-memory-reminders"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('memory-reminders')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isMemoryRemindersExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-xs transition-all space-y-4 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                  id="card-memory-reminders-section"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-2xl shrink-0 ${
                        isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f2] text-[#c27052]'
                      }`}>
                        <Brain size={20} />
                      </div>
                      <div>
                        <h3 className={`font-bold text-xs sm:text-sm md:text-base leading-snug tracking-tight ${
                          isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                        }`}>
                          Memory Reminders
                        </h3>
                        <p className={`text-xs font-medium leading-relaxed ${
                          isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                        }`}>
                          Things you meant to get back to, whenever you're ready.
                        </p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 border ${
                      isNightActive 
                        ? 'bg-[#32201d] text-[#f4e2c6] border-[#3a2825]' 
                        : 'bg-[#fff5f2] text-[#c27052] border-[#fbe4db]'
                    }`}>
                      {memories.length === 0 ? '0 items' : `${memories.length} ${memories.length === 1 ? 'item' : 'items'}`}
                    </span>
                  </div>

                  {/* Live Mirrored Items */}
                  {memories.length === 0 ? (
                    <div className={`p-4 rounded-2xl border border-dashed text-center space-y-2.5 ${
                      isNightActive ? 'border-[#3a2825] bg-[#221614]/30 text-[#d0c0b4]' : 'border-[#edeae1] bg-[#fbfaf5] text-[#7e8c7d]'
                    }`}>
                      <p className="text-xs font-medium italic">
                        No memory reminders saved yet. Thoughts or anchors captured during focus breaks or brain dumps will mirror here.
                      </p>
                      <button
                        type="button"
                        onClick={openMemoryReminders}
                        className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#c27052] hover:bg-[#a65d43] text-white transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-3xs"
                      >
                        <Plus size={13} />
                        <span>Open Memory Reminders</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="space-y-2">
                        {memories.slice(0, 4).map((m) => (
                          <div
                            key={m.id}
                            className={`p-3 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 transition-all ${
                              isNightActive 
                                ? 'bg-[#2a1d1b] border-[#3a2825]' 
                                : 'bg-[#fbfaf5] border-[#edeae1] hover:border-[#c27052]/40'
                            }`}
                          >
                            <div className="space-y-1 flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#c27052] uppercase tracking-wider">
                                <Brain size={11} />
                                <span>{m.sourceApp || 'Captured Thought'}</span>
                                {m.timestamp && (
                                  <>
                                    <span>•</span>
                                    <span className="text-[#aba595] font-medium lowercase">
                                      {new Date(m.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                    </span>
                                  </>
                                )}
                              </div>
                              <p className={`text-xs font-semibold break-words leading-relaxed ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                                {m.text}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                              {onConvertMemoryToOpenLoop && (
                                <button
                                  type="button"
                                  onClick={() => onConvertMemoryToOpenLoop(m)}
                                  className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#f1ede4] hover:bg-[#e6e0d2] dark:bg-[#32201d] dark:hover:bg-[#3d2925] text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1 transition-all cursor-pointer"
                                  title="Send to Open Loops"
                                >
                                  <Layers size={11} className="text-[#c27052]" />
                                  <span>Send to Loops</span>
                                </button>
                              )}
                              {onAcknowledgeMemory && (
                                <button
                                  type="button"
                                  onClick={() => onAcknowledgeMemory(m.id)}
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                    m.acknowledged
                                      ? 'bg-[#eef5f0] text-[#3d6549] border border-[#d6e2d8]'
                                      : 'bg-[#c27052] hover:bg-[#a65d43] text-white shadow-3xs'
                                  }`}
                                  title={m.acknowledged ? "Acknowledged" : "Acknowledge"}
                                >
                                  <Check size={11} />
                                  <span>{m.acknowledged ? 'Done' : 'Acknowledge'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825] text-xs">
                        <span className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                          {memories.length > 4 ? `+ ${memories.length - 4} more in My Mind` : `${memories.length} total saved`}
                        </span>
                        <button
                          type="button"
                          onClick={openMemoryReminders}
                          className="inline-flex items-center gap-1 font-bold text-[#c27052] hover:underline cursor-pointer text-xs"
                        >
                          <span>Open All in Memory Reminders</span>
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Household Chores Independent Section */}
      {isWorthDoingVisible && (
        <div style={{ order: layoutOrder.indexOf('worth-doing') }} className="space-y-2" id="home-section-worth-doing-wrapper">
          <div className="flex justify-between items-center px-1 select-none" id="home-worth-doing-header">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <div className="shrink-0 flex items-center justify-center">
                <CheckSquare size={13} className="text-[#5a8c69]" />
              </div>
              <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase text-[#7e8c7d] truncate">
                Household Chores
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsWorthDoingExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isWorthDoingExpanded ? "Collapse Household Chores" : "Expand Household Chores"}
                aria-label={isWorthDoingExpanded ? "Collapse Household Chores" : "Expand Household Chores"}
                id="btn-toggle-expand-worth-doing"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isWorthDoingExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Household Chores', () => {
                    handleToggleWorthDoingPin();
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Household Chores from My Space"
                aria-label="Hide Household Chores from My Space"
                id="btn-hide-worth-doing"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('worth-doing')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isWorthDoingExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-5 rounded-3xl border shadow-xs transition-all space-y-4 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                  id="card-worth-doing-section"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-2xl shrink-0 ${
                        isNightActive ? 'bg-[#1e2a20] text-[#8ba88f]' : 'bg-[#eef5f0] text-[#5a8c69]'
                      }`}>
                        <CheckSquare size={20} />
                      </div>
                      <div>
                        <h3 className={`font-bold text-xs sm:text-sm md:text-base leading-snug tracking-tight ${
                          isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                        }`}>
                          Worth Doing
                        </h3>
                        <p className={`text-xs font-medium leading-relaxed ${
                          isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                        }`}>
                          The everyday things worth doing, whenever you get to them.
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap border inline-block ${
                        isNightActive 
                          ? 'bg-[#1e2a20] text-[#8ba88f] border-[#2c3e2b]' 
                          : 'bg-[#eef5f0] text-[#5a8c69] border-[#d6e2d8]'
                      }`}>
                        {totalDailyChoresCount === 0 
                          ? `${chores.length} total tasks` 
                          : `${completedDailyChoresCount} of ${totalDailyChoresCount} today`
                        }
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  {totalDailyChoresCount > 0 && (
                    <div className="space-y-1.5">
                      <div className="w-full bg-[#eef5f0] dark:bg-[#2d1e1b] h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-[#5a8c69] h-full transition-all duration-500 rounded-full"
                          style={{ width: `${(completedDailyChoresCount / totalDailyChoresCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Live Mirrored Chores */}
                  {chores.length === 0 ? (
                    <div className={`p-4 rounded-2xl border border-dashed text-center space-y-2.5 ${
                      isNightActive ? 'border-[#3a2825] bg-[#221614]/30 text-[#d0c0b4]' : 'border-[#edeae1] bg-[#fbfaf5] text-[#7e8c7d]'
                    }`}>
                      <p className="text-xs font-medium italic">
                        No chores listed yet. Add daily habits or longer-cycle chores in Worth Doing to track them gently.
                      </p>
                      <button
                        type="button"
                        onClick={() => openWorthDoing()}
                        className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#5a8c69] hover:bg-[#487254] text-white transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-3xs"
                      >
                        <Plus size={13} />
                        <span>Open Worth Doing</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {/* Daily Chores Interactive List */}
                      <div className="space-y-1.5">
                        {(dailyChores.length > 0 ? dailyChores.slice(0, 5) : chores.slice(0, 5)).map((c) => {
                          return (
                            <div
                              key={c.id}
                              onClick={() => onToggleChore && onToggleChore(c.id)}
                              className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                                c.completed
                                  ? isNightActive 
                                    ? 'bg-[#1b1514] border-[#2d1e1b] opacity-60' 
                                    : 'bg-[#fbfaf5] border-[#edeae1] opacity-65'
                                  : isNightActive
                                    ? 'bg-[#2a1d1b] border-[#3a2825] hover:border-[#8ba88f]/50'
                                    : 'bg-[#fbfaf5] border-[#edeae1] hover:border-[#5a8c69]/50'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-all ${
                                  c.completed
                                    ? 'bg-[#5a8c69] border-[#5a8c69] text-white'
                                    : 'bg-white border-[#dcd6c6] group-hover:border-[#5a8c69] text-transparent'
                                }`}>
                                  <Check size={14} className={c.completed ? 'stroke-[3px]' : ''} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className={`text-xs font-semibold break-words leading-tight ${
                                    c.completed
                                      ? 'line-through text-[#7e8c7d] dark:text-[#8d7c75]'
                                      : isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'
                                  }`}>
                                    {c.text}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                                  c.frequency === 'daily' || !c.frequency
                                    ? 'bg-[#eef5f0] text-[#3d6549] dark:bg-[#253227] dark:text-[#8ba88f]'
                                    : 'bg-[#f3effa] text-[#4b356f] dark:bg-[#2c223b] dark:text-[#b8a7dc]'
                                }`}>
                                  {c.frequency || 'Daily'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Upcoming Tasks Glance Sub-card */}
                      {upcomingLongCycleCount > 0 && (
                        <div 
                          onClick={() => openWorthDoing('upcoming')}
                          className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            isNightActive 
                              ? 'bg-[#231b2e] border-[#382b4a] hover:border-[#8e7cb5]' 
                              : 'bg-[#f8f6fc] border-[#ede8f5] hover:border-[#8e7cb5]/50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="p-1.5 rounded-xl bg-[#ede7f6] text-[#8e7cb5] shrink-0">
                              <Calendar size={15} />
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] font-bold text-[#8e7cb5] uppercase tracking-wider block">Upcoming Long-Cycle</span>
                              <span className={`text-xs font-semibold truncate block ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                                {upcomingSummaryText}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center text-[#8e7cb5] shrink-0">
                            <ChevronRight size={15} />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825] text-xs">
                        <span className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                          {dailyChores.length > 5 ? `+ ${dailyChores.length - 5} more in My Mind` : `${chores.length} total tasks`}
                        </span>
                        <button
                          type="button"
                          onClick={() => openWorthDoing()}
                          className="inline-flex items-center gap-1 font-bold text-[#5a8c69] hover:underline cursor-pointer text-xs"
                        >
                          <span>Open All in Worth Doing</span>
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Appointment Reminders Mirrored Section */}
      {isAppointmentRemindersPinned && (
        <div style={{ order: layoutOrder.indexOf('appointment-reminders') }} className="space-y-2" id="home-section-appointment-reminders-wrapper">
          <div className="flex justify-between items-center px-1 select-none" id="home-appointment-reminders-header">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <div className="shrink-0 flex items-center justify-center">
                <Bell size={13} className="text-amber-600" />
              </div>
              <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase text-[#7e8c7d] truncate">
                Appointment Reminders
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsAppointmentRemindersExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                title={isAppointmentRemindersExpanded ? "Collapse Appointment Reminders" : "Expand Appointment Reminders"}
                aria-label={isAppointmentRemindersExpanded ? "Collapse Appointment Reminders" : "Expand Appointment Reminders"}
                id="btn-toggle-expand-appointment-reminders"
              >
                <ChevronDown size={13} strokeWidth={2.2} className={`transition-transform duration-200 ${isAppointmentRemindersExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Appointment Reminders', () => {
                    handleToggleAppointmentRemindersPin();
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
                title="Hide Appointment Reminders from My Space"
                aria-label="Hide Appointment Reminders from My Space"
                id="btn-pin-appointment-reminders"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('appointment-reminders')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isAppointmentRemindersExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div 
                  className={`p-4 sm:p-5 rounded-3xl border shadow-3xs transition-all space-y-4 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`} 
                  id="card-appointment-reminders-section"
                >
                  <AppointmentReminderModule
                    householdReferenceInfo={householdReferenceInfo || {
                      medications: [],
                      supplements: [],
                      allergies: [],
                      dietaryRestrictions: '',
                      otherMedicalNotes: '',
                      appointments: []
                    }}
                    onUpdateHouseholdReferenceInfo={(info) => {
                      onUpdateHouseholdReferenceInfo?.(info);
                    }}
                    householdCircumstances={householdCircumstances}
                    onUpdateHouseholdCircumstances={onUpdateHouseholdCircumstances}
                    isNightActive={isNightActive}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Focus Mode Bento-style Card */}
      {isFocusModePinned && (
        <div style={{ order: layoutOrder.indexOf('focus-mode') }} className="space-y-2" id="home-section-focus-mode-wrapper">
          <div className="flex justify-between items-center px-1" id="home-focus-mode-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">
              {currentFocusCopy.title}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsFocusModeExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isFocusModeExpanded ? "Collapse Focus Mode" : "Expand Focus Mode"}
                aria-label={isFocusModeExpanded ? "Collapse Focus Mode" : "Expand Focus Mode"}
                id="btn-toggle-expand-focus-mode"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isFocusModeExpanded ? 'rotate-180' : ''}`} />
              </button>
              {onToggleFocusModePin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    requestRemoveSection(currentFocusCopy.title || 'Focus Mode', () => {
                      if (onToggleFocusModePin) onToggleFocusModePin();
                    });
                  }}
                  className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                  title="Hide Focus Mode from My Space"
                  aria-label="Hide Focus Mode from My Space"
                  id="btn-pin-focus-mode"
                >
                  <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                </button>
              )}
              {renderReorderControls('focus-mode')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isFocusModeExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <motion.div
                  layout
                  className={`rounded-3xl border shadow-xs p-6 space-y-4 transition-colors duration-500 ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b]' 
                      : 'bg-white border-[#f1ede4]'
                  }`}
                  id="home-focus-mode-card"
                >
                  {focusMode.isActive ? (
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Compass size={18} className={`animate-spin ${isNightActive ? 'text-[#e6855e]' : 'text-[#58735c]'}`} style={{ animationDuration: '20s' }} />
                            <h4 className={`font-bold text-base ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>{currentFocusCopy.activeTitle}</h4>
                          </div>
                          <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>Working on: <span className="font-semibold">{focusMode.task}</span></p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right shrink-0">
                            <span className="font-mono text-xl font-bold text-[#c27052]">{formatFocusTime(focusMode.secondsRemaining)}</span>
                            <p className="text-[10px] text-[#aba595] font-semibold">REMAINING</p>
                          </div>
                        </div>
                      </div>

                      {/* Custom progress bar */}
                      <div className="space-y-1">
                        <div className="w-full bg-[#f1ede4] h-2.5 rounded-full overflow-hidden">
                          <div
                            className="bg-[#c27052] h-full transition-all duration-1000 rounded-full"
                            style={{
                              width: `${
                                focusMode.totalDurationSeconds > 0
                                  ? (focusMode.secondsRemaining / focusMode.totalDurationSeconds) * 100
                                  : 0
                              }%`
                            }}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={handleCancelFocus}
                          className="text-xs text-[#aba595] hover:text-[#c27052] hover:bg-[#fff5f2] border border-[#f1ede4] hover:border-[#fbe4db] px-5 py-2 rounded-full font-bold transition-all cursor-pointer"
                          id="btn-cancel-focus"
                        >
                          {currentFocusCopy.cancelBtn}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Zap size={18} className={isNightActive ? 'text-[#e6855e]' : 'text-[#d98a6c]'} />
                          <h4 className={`font-bold text-base ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>{currentFocusCopy.title}</h4>
                        </div>
                        <p className={`text-xs leading-normal ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>{currentFocusCopy.description}</p>
                      </div>

                      <div className="space-y-3 pt-1">
                        {/* Task Goal Input */}
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={focusTaskInput}
                            onChange={(e) => setFocusTaskInput(e.target.value)}
                            placeholder={currentFocusCopy.placeholder}
                            className="w-full p-3 rounded-2xl border text-sm transition-colors font-medium focus:outline-hidden bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)] text-[var(--color-text-heading)] placeholder-[var(--color-text-heading)]/40 focus:border-[var(--color-surface-selected)]"
                            id="input-focus-task-goal"
                          />
                        </div>

                        {/* Optional Spark Menu Pre-session Suggestion */}
                        <div className="p-3 rounded-2xl border border-[var(--color-surface-outline-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] font-bold bg-[var(--color-surface-highlight)] text-[var(--color-surface-highlight-text)]">
                          <div className="space-y-0.5">
                            <p className="font-extrabold flex items-center gap-1">
                              <span>Want a quick boost before starting?</span>
                            </p>
                            <p className="text-[10px] font-medium leading-normal text-[var(--color-surface-highlight-text)]/80">
                              Try a quick, gentle option from the Spark Menu.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={onOpenSparkMenu}
                            className="px-3 py-1.5 bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] rounded-full text-[10px] font-extrabold cursor-pointer transition-all shrink-0 whitespace-nowrap self-stretch sm:self-auto text-center"
                          >
                            Open Spark Menu
                          </button>
                        </div>

                        {/* Presets Grid and Submit */}
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                          <div className="flex flex-col gap-1.5 flex-1 min-w-0 w-full">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-body)]">
                              {currentFocusCopy.presetText}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5 w-full">
                              {[5, 15, 30, 45, 60].map((minutes) => (
                                <button
                                  key={minutes}
                                  type="button"
                                  onClick={() => setFocusDurationInput(minutes)}
                                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border flex-1 text-center min-w-[50px] ${
                                    focusDurationInput === minutes
                                      ? 'bg-[var(--color-surface-selected)] border-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] shadow-3xs'
                                      : 'bg-[var(--color-surface-card)] border-[var(--color-surface-outline-border)] text-[var(--color-text-heading)] hover:bg-[var(--color-surface-selected)]/20'
                                  }`}
                                  id={`btn-preset-duration-${minutes}`}
                                >
                                  {minutes}m
                                </button>
                              ))}
                            </div>
                          </div>

                          <button
                            onClick={handleStartFocus}
                            className="px-6 py-2.5 bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] text-xs font-extrabold rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap self-stretch sm:self-auto text-center"
                            id="btn-start-focus-session"
                          >
                            {currentFocusCopy.startBtn}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Reflections Log Link/Tile Section */}
      {isReflectionsLogPinned && (
        <div style={{ order: layoutOrder.indexOf('reflections-log') }} className="space-y-2" id="home-section-reflections-log-wrapper">
          <div className="flex justify-between items-center px-1" id="home-reflections-log-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Reflections Log Quick Access</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsReflectionsLogExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isReflectionsLogExpanded ? "Collapse Reflections Log" : "Expand Reflections Log"}
                aria-label={isReflectionsLogExpanded ? "Collapse Reflections Log" : "Expand Reflections Log"}
                id="btn-toggle-expand-reflections-log"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isReflectionsLogExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Reflections Log', () => {
                    setIsReflectionsLogPinned(false);
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                title="Hide Reflections Log from My Space"
                aria-label="Hide Reflections Log from My Space"
                id="btn-pin-reflections-log"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('reflections-log')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isReflectionsLogExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <motion.div
                  whileHover={{ scale: 1.01, y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => {
                    onNavigate && onNavigate('memory');
                    onSetMyMindSubTab && onSetMyMindSubTab('feelings');
                  }}
                  className={`p-5 rounded-3xl border shadow-xs transition-all flex items-center justify-between group cursor-pointer ${
                    isNightActive 
                      ? 'bg-[#1e1412] border-[#2d1e1b] hover:border-[#8ba88f]/55' 
                      : 'bg-white border-[#f1ede4] hover:border-[#edeae1]'
                  }`}
                  id="tile-reflections-log"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl shrink-0 ${
                      isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff9f0] text-[#e29e4b]'
                    }`}>
                      <BookOpen size={20} />
                    </div>
                    <div className="space-y-1">
                      <h3 className={`font-bold text-xs sm:text-sm md:text-base leading-snug tracking-tight break-words ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                        Reflections Log
                      </h3>
                      <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                        Direct access to past mind dumps, mood check-ins, and anchor points.
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} className={`text-[#aba595] transition-transform group-hover:translate-x-1`} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Today's Mode Selector Section (Daily Pace Selector) */}
      {isDailyPacePinned && (
        <div style={{ order: layoutOrder.indexOf('todays-mode') }} className="space-y-1.5" id="home-section-todays-mode-wrapper">
          <div className="flex justify-between items-center px-1" id="home-todays-mode-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Daily Pace Selector</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsDailyPaceExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isDailyPaceExpanded ? "Collapse Daily Pace Selector" : "Expand Daily Pace Selector"}
                aria-label={isDailyPaceExpanded ? "Collapse Daily Pace Selector" : "Expand Daily Pace Selector"}
                id="btn-toggle-expand-daily-pace"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isDailyPaceExpanded ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  requestRemoveSection('Daily Pace Selector', () => {
                    setIsDailyPacePinned(false);
                  });
                }}
                className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                title="Hide Daily Pace Selector from My Space"
                aria-label="Hide Daily Pace Selector from My Space"
                id="btn-pin-daily-pace"
              >
                <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
              </button>
              {renderReorderControls('todays-mode')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isDailyPaceExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="p-4 sm:p-4.5 rounded-3xl border border-[#edeae1] bg-[#faf9f5] shadow-2xs space-y-3">
                  <div className="flex items-center gap-2">
                    <Sliders size={15} className="text-[#c27052] shrink-0" />
                    <h4 className="font-extrabold text-xs text-[#2c3e2b]">Today's Pace & Energy</h4>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    <button
                      onClick={() => onUpdateTodayMode && onUpdateTodayMode('rough_day')}
                      className={`p-3 sm:py-3.5 sm:px-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer font-bold min-h-[74px] sm:min-h-[80px] ${
                        todayMode === 'rough_day'
                          ? 'bg-[var(--color-surface-highlight)] border-[var(--color-surface-outline-border)] text-[var(--color-surface-highlight-text)] shadow-xs'
                          : 'bg-[var(--color-surface-card)] hover:bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)] text-[var(--color-text-body)] hover:text-[var(--color-text-heading)]'
                      }`}
                    >
                      <Heart size={20} className={todayMode === 'rough_day' ? 'fill-[var(--color-surface-highlight-text)] text-[var(--color-surface-highlight-text)]' : 'text-[var(--color-text-body)]'} />
                      <span className="text-xs tracking-tight leading-none whitespace-nowrap">Rough Day</span>
                    </button>
                    <button
                      onClick={() => onUpdateTodayMode && onUpdateTodayMode('standard')}
                      className={`p-3 sm:py-3.5 sm:px-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer font-bold min-h-[74px] sm:min-h-[80px] ${
                        todayMode === 'standard' || !todayMode
                          ? 'bg-[var(--color-surface-selected)] border-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] shadow-xs'
                          : 'bg-[var(--color-surface-card)] hover:bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)] text-[var(--color-text-body)] hover:text-[var(--color-text-heading)]'
                      }`}
                    >
                      <Smile size={20} className={todayMode === 'standard' || !todayMode ? 'text-[var(--color-surface-selected-text)]' : 'text-[var(--color-text-body)]'} />
                      <span className="text-xs tracking-tight leading-none whitespace-nowrap">Gentle Flow</span>
                    </button>
                    <button
                      onClick={() => onUpdateTodayMode && onUpdateTodayMode('focus_push')}
                      className={`p-3 sm:py-3.5 sm:px-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer font-bold min-h-[74px] sm:min-h-[80px] ${
                        todayMode === 'focus_push'
                          ? 'bg-[var(--color-surface-card-warm)] border-[var(--color-surface-outline-border)] text-[var(--color-text-heading)] shadow-xs'
                          : 'bg-[var(--color-surface-card)] hover:bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)] text-[var(--color-text-body)] hover:text-[var(--color-text-heading)]'
                      }`}
                    >
                      <Zap size={20} className={todayMode === 'focus_push' ? 'fill-[var(--color-text-heading)] text-[var(--color-text-heading)]' : 'text-[var(--color-text-body)]'} />
                      <span className="text-xs tracking-tight leading-none whitespace-nowrap">Focus Push</span>
                    </button>
                  </div>

                  {/* Description shown ONLY when selected */}
                  {todayMode === 'rough_day' && (
                    <div className="p-3 px-3.5 rounded-2xl border border-[var(--color-surface-outline-border)] bg-[var(--color-surface-highlight)] text-[var(--color-surface-highlight-text)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs">
                      <p className="font-medium leading-relaxed">
                        <strong>Rough Day:</strong> Reminders are softened, expectations lightened, and extra grace is extended.
                      </p>
                      <button
                        onClick={onOpenSparkMenu}
                        className="px-3 py-1 bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] rounded-full text-[11px] font-bold cursor-pointer transition-all shrink-0 whitespace-nowrap self-end sm:self-auto shadow-3xs"
                      >
                        Spark Menu
                      </button>
                    </div>
                  )}

                  {(todayMode === 'standard' || !todayMode) && (
                    <div className="p-3 px-3.5 rounded-2xl border border-[var(--color-surface-outline-border)] bg-[var(--color-surface-card)] text-[var(--color-text-heading)] text-xs leading-relaxed">
                      <p className="font-medium">
                        <strong>Gentle Flow:</strong> Balanced reminders and steady progress at your own natural rhythm.
                      </p>
                    </div>
                  )}

                  {todayMode === 'focus_push' && (
                    <div className="p-3 px-3.5 rounded-2xl border border-[var(--color-surface-outline-border)] bg-[var(--color-surface-card-warm)] text-[var(--color-text-heading)] text-xs leading-relaxed">
                      <p className="font-medium">
                        <strong>Focus Push:</strong> High energy mode. Structured prompts and extra momentum for when you're ready to dive in.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Tabs Widget Section */}
      {isTabsWidgetPinned && (
        <div style={{ order: layoutOrder.indexOf('tabs-widget') }} className="space-y-2" id="home-section-tabs-widget-wrapper">
          <div className="flex justify-between items-center px-1" id="home-tabs-widget-header">
            <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider">Open Loops</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsTabsWidgetExpanded(prev => !prev)}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] transition-all cursor-pointer flex items-center justify-center"
                title={isTabsWidgetExpanded ? "Collapse Open Loops" : "Expand Open Loops"}
                aria-label={isTabsWidgetExpanded ? "Collapse Open Loops" : "Expand Open Loops"}
                id="btn-toggle-expand-tabs-widget"
              >
                <ChevronDown size={13} className={`transition-transform duration-200 ${isTabsWidgetExpanded ? 'rotate-180' : ''}`} />
              </button>
              {onToggleTabsWidgetPin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    requestRemoveSection('Open Loops', () => {
                      if (onToggleTabsWidgetPin) onToggleTabsWidgetPin();
                    });
                  }}
                  className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer"
                  title="Hide Open Loops from My Space"
                  aria-label="Hide Open Loops from My Space"
                  id="btn-unmirror-tabs-widget"
                >
                  <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                </button>
              )}
              {renderReorderControls('tabs-widget')}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isTabsWidgetExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className={`p-5 rounded-3xl border transition-all duration-500 relative ${
                  isNightActive 
                    ? 'bg-[#1e1412] border-[#2d1e1b]' 
                    : 'bg-[#fffdf9] border-[#fdecd5] shadow-3xs hover:border-[#c27052]'
                }`}>
                  <div className="flex items-start justify-between gap-3">
                    <div 
                      onClick={() => onNavigate && onNavigate('tabs')}
                      className="flex items-start gap-3 cursor-pointer flex-1"
                      id="btn-navigate-to-tabs"
                    >
                      <div className={`p-2.5 rounded-2xl shrink-0 ${
                        isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fbf0eb] text-[#c27052]'
                      }`}>
                        <Layers size={20} />
                      </div>
                      <div className="space-y-1">
                        <h3 className={`font-bold text-xs sm:text-sm md:text-base leading-snug tracking-tight break-words ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          Open Loops
                        </h3>
                        <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          {(() => {
                            const count = tabs.filter(t => !t.isArchived).length;
                            if (count === 0) {
                              return "Your open loops space is completely clear. Catch any stray thoughts whenever they arrive.";
                            }
                            if (count === 1) {
                              return "You have 1 open loop waiting whenever you're ready.";
                            }
                            return `You have ${count} open loops waiting whenever you're ready.`;
                          })()}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#c27052] hover:underline mt-2">
                          View open loops <ChevronRight size={12} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}



      {/* Routine Wizard Overlay Modal */}
      <AnimatePresence>
        {activeRoutineId && activeRoutine && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#2c3e2b]/60 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none"
            id="routine-wizard-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`w-full max-w-md rounded-[32px] border shadow-2xl p-6 sm:p-7 space-y-6 relative overflow-hidden text-center transition-colors duration-500 ${
                isNightActive 
                  ? 'bg-[#1c1210] border-[#2d1e1b] text-[#e3ccb8]' 
                  : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
              }`}
            >
              {/* Absolute Close X Button */}
              <button
                onClick={() => setActiveRoutineId(null)}
                className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors cursor-pointer z-10 ${
                  isNightActive 
                    ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2d1e1b]' 
                    : 'text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]'
                }`}
                title="Close wizard"
                id="btn-close-routine-wizard"
              >
                <X size={18} />
              </button>

              {/* Soothing background blob */}
              <div className={`absolute -right-12 -top-12 w-32 h-32 rounded-full filter blur-2xl opacity-40 ${
                activeRoutineId === 'morning' ? 'bg-[#fff9db]' : 'bg-[#f4f0fa]'
              }`} />

              {/* Wizard Prompt State: YES/NO Prompt */}
              {routineStepIndex === -1 && (
                <div className="space-y-6 py-4" id="routine-wizard-prompt-step">
                  <div className="flex justify-center">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center animate-bounce-slow ${
                      activeRoutineId === 'morning' ? 'bg-[#fff9db] text-[#d9a406]' : 'bg-[#f4f0fa] text-[#7d5bb5]'
                    }`}>
                      {activeRoutineId === 'morning' ? <Sun size={28} /> : <Moon size={28} />}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold leading-tight">
                      {activeRoutine.promptText}
                    </h3>
                    <p className="text-xs text-[#5a6a59] leading-relaxed max-w-xs mx-auto">
                      Let's take a peaceful, pressure-free moment to complete your routine steps together. No rush.
                    </p>
                  </div>

                  {/* Bedtime notes shortcut inside Bedtime wizard */}
                  {activeRoutineId === 'bedtime' && (
                    <div className="p-1">
                      <button
                        onClick={() => {
                          onOpenBrainDump('nighttime');
                        }}
                        className="text-xs text-[#7d5bb5] font-bold hover:underline"
                      >
                        Struggling to sleep? Dump your mind
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      onClick={() => setRoutineStepIndex(0)}
                      className={`w-full py-3 text-white text-xs font-bold rounded-full shadow-xs hover:opacity-90 transition-all cursor-pointer ${
                        activeRoutineId === 'morning' ? 'bg-[#8ba88f]' : 'bg-[#d98a6c]'
                      }`}
                      id="btn-routine-yes"
                    >
                      Yes, I'm ready
                    </button>
                    <button
                      onClick={() => setActiveRoutineId(null)}
                      className="w-full py-2.5 bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59] text-xs font-bold rounded-full transition-all cursor-pointer"
                      id="btn-routine-no"
                    >
                      Not yet, ask me later
                    </button>
                  </div>
                </div>
              )}

              {/* Wizard Steps State */}
              {routineStepIndex >= 0 && routineStepIndex < activeRoutine.steps.length && (
                <div className="space-y-5 py-2 text-left" id="routine-wizard-action-step">
                  {/* Step Header */}
                  <div className="flex items-center justify-between text-xs font-bold border-b border-[#f1ede4]/40 pb-3">
                    <span className="flex items-center gap-1.5">
                      <Sparkles size={14} className="text-[#8ba88f]" />
                      {activeRoutine.name}
                    </span>
                    <span>Step {routineStepIndex + 1} of {activeRoutine.steps.length}</span>
                  </div>

                  {/* Step Content */}
                  <div className="py-2 space-y-4 text-center">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={routineStepIndex}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <h4 className="text-xl font-extrabold tracking-tight leading-snug">
                          {activeRoutine.steps[routineStepIndex].text}
                        </h4>

                        {/* Interactive Large Check Circle */}
                        <div className="flex justify-center">
                          <button
                            onClick={() => onToggleRoutineStep(activeRoutine.id, activeRoutine.steps[routineStepIndex].id)}
                            className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer ${
                              activeRoutine.steps[routineStepIndex].completed
                                ? 'bg-[#8ba88f] border-[#8ba88f] text-white scale-105 shadow-md'
                                : (isNightActive
                                    ? 'bg-[#2a1d1a] border-[#8ba88f] text-[#fceee0] hover:bg-[#382622] shadow-3xs'
                                    : 'bg-[#f4f8f4] border-[#8ba88f] text-[#2c3e2b] hover:bg-[#e6ede8] shadow-3xs')
                            }`}
                            id={`btn-toggle-wizard-step-${activeRoutine.steps[routineStepIndex].id}`}
                          >
                            {activeRoutine.steps[routineStepIndex].completed ? (
                              <Check size={36} className="stroke-[3.5px] text-white" />
                            ) : (
                              <span className="text-xs font-extrabold uppercase tracking-wider">Check</span>
                            )}
                          </button>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Gentle "Forgot what's next? / Lost your spot?" helper toggle */}
                  <div className="pt-1">
                    <button
                      onClick={() => setShowRecallHelp(!showRecallHelp)}
                      className={`w-full py-2 px-3 rounded-2xl border border-dashed text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        showRecallHelp
                          ? 'bg-[#e8f1f5] border-[#3a86c8] text-[#205583]'
                          : 'bg-[#fbfaf5] border-[#edeae1] text-[#7e8c7d] hover:bg-[#f4ede4] hover:text-[#2c3e2b]'
                      }`}
                      id="btn-toggle-routine-recall-help"
                    >
                      <HelpCircle size={14} className="text-[#3a86c8]" />
                      <span>{showRecallHelp ? "Hide step recall suggestions" : "Forgot what's next or got distracted?"}</span>
                    </button>

                    {/* Grounding & Step Recall Panel */}
                    {showRecallHelp && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-2.5 p-3.5 rounded-2xl bg-[#e8f1f5]/60 border border-[#b8d4e3] text-left text-xs space-y-3"
                      >
                        <div className="flex items-start gap-2">
                          <Compass size={16} className="text-[#3a86c8] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold text-[#205583]">Grounding Prompt:</p>
                            <p className="text-[11px] text-[#335d79] leading-relaxed mt-0.5">
                              No stress! ADHD working memory pauses all the time. Look at your hands or room right now — what were you holding or touching 30 seconds ago?
                            </p>
                          </div>
                        </div>

                        <div className="pt-1 border-t border-[#b8d4e3]/50">
                          <p className="font-bold text-[#205583] text-[11px] mb-1">Tiny step anchor for current step:</p>
                          <p className="text-[11px] italic text-[#2c4d63] bg-white/70 p-2 rounded-xl border border-[#b8d4e3]">
                            "{getTinyFirstStep(activeRoutine.steps[routineStepIndex].text)}"
                          </p>
                        </div>

                        <div className="pt-1 border-t border-[#b8d4e3]/50">
                          <p className="font-bold text-[#205583] text-[11px] mb-1.5">Jump directly to where you left off:</p>
                          <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                            {activeRoutine.steps.map((st, idx) => (
                              <button
                                key={st.id}
                                onClick={() => {
                                  setRoutineStepIndex(idx);
                                  setShowRecallHelp(false);
                                }}
                                className={`w-full p-2 rounded-xl text-left text-[11px] font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                                  idx === routineStepIndex
                                    ? 'bg-[#3a86c8] text-white'
                                    : st.completed
                                    ? 'bg-[#dbf3e1] text-[#2c3e2b]'
                                    : 'bg-white hover:bg-[#d9eaee] text-[#205583]'
                                }`}
                              >
                                <span>{idx + 1}. {st.text}</span>
                                {st.completed && <Check size={12} className="shrink-0" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Add Custom Step On-the-Fly Button */}
                  <div className="pt-1">
                    {!showAddWizardStep ? (
                      <button
                        onClick={() => setShowAddWizardStep(true)}
                        className="text-[11px] font-bold text-[#7e8c7d] hover:text-[#2c3e2b] flex items-center gap-1 mx-auto transition-colors cursor-pointer"
                      >
                        <Plus size={13} /> Add a step to this routine
                      </button>
                    ) : (
                      <div className="p-3 bg-white border border-[#edeae1] rounded-2xl space-y-2 text-left">
                        <label className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider block">
                          Add custom step to {activeRoutine.name}
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. Apply lip balm or hydration"
                            value={newWizardStepText}
                            onChange={(e) => setNewWizardStepText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && newWizardStepText.trim()) {
                                const newStep: RoutineStep = {
                                  id: `custom-step-${Date.now()}`,
                                  text: newWizardStepText.trim(),
                                  completed: false
                                };
                                const updatedSteps = [...activeRoutine.steps, newStep];
                                onUpdateRoutineSteps?.(activeRoutine.id, updatedSteps);
                                setNewWizardStepText('');
                                setShowAddWizardStep(false);
                              }
                            }}
                            className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-[#edeae1] bg-[#fbfaf5] focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                          />
                          <button
                            onClick={() => {
                              if (!newWizardStepText.trim()) return;
                              const newStep: RoutineStep = {
                                id: `custom-step-${Date.now()}`,
                                text: newWizardStepText.trim(),
                                completed: false
                              };
                              const updatedSteps = [...activeRoutine.steps, newStep];
                              onUpdateRoutineSteps?.(activeRoutine.id, updatedSteps);
                              setNewWizardStepText('');
                              setShowAddWizardStep(false);
                            }}
                            className="px-3 py-1.5 bg-[#8ba88f] text-white text-xs font-bold rounded-xl hover:bg-[#78967c] cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Progress Dot Indicator */}
                  <div className="flex justify-center gap-1.5 py-1">
                    {activeRoutine.steps.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 rounded-full transition-all ${
                          i === routineStepIndex
                            ? 'w-6 bg-[#8ba88f]'
                            : activeRoutine.steps[i].completed
                            ? 'w-2 bg-[#dbf3e1] border border-[#8ba88f]'
                            : 'w-1.5 bg-[#f0ede4]'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Step Navigation Controls */}
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#f1ede4]/40">
                    <button
                      onClick={() => {
                        setRoutineStepIndex(prev => Math.max(0, prev - 1));
                        setShowRecallHelp(false);
                      }}
                      disabled={routineStepIndex === 0}
                      className="flex items-center gap-1 text-xs font-bold text-[#7e8c7d] disabled:opacity-30 p-2 hover:text-white transition-all cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                      Back
                    </button>

                    <button
                      onClick={() => {
                        setRoutineStepIndex(prev => prev + 1);
                        setShowRecallHelp(false);
                      }}
                      className={`flex items-center gap-1 text-xs font-bold py-2 px-5 rounded-full transition-all cursor-pointer text-white ${
                        activeRoutineId === 'morning' ? 'bg-[#8ba88f]' : 'bg-[#d98a6c]'
                      }`}
                      id="btn-wizard-next"
                    >
                      {routineStepIndex === activeRoutine.steps.length - 1 ? 'Finish' : 'Next'}
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Wizard Celebration State */}
              {routineStepIndex === activeRoutine.steps.length && (
                <div className="space-y-6 py-4" id="routine-wizard-celebration-step">
                  <div className="flex justify-center">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1] }}
                      transition={{ duration: 1, repeat: Infinity, repeatDelay: 1 }}
                      className="w-16 h-16 bg-[#e6ede8] text-[#8ba88f] rounded-full flex items-center justify-center"
                    >
                      <Star size={32} className="fill-[#8ba88f]" />
                    </motion.div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-extrabold">
                      {activeRoutineId === 'morning' ? ROUTINE_COPY[appTone].morningFinishTitle : ROUTINE_COPY[appTone].bedtimeFinishTitle}
                    </h3>
                    <p className="text-xs text-[#5a6a59] leading-relaxed max-w-xs mx-auto">
                      {activeRoutineId === 'morning' ? ROUTINE_COPY[appTone].morningFinishDesc : ROUTINE_COPY[appTone].bedtimeFinishDesc}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setActiveRoutineId(null)}
                      className="w-full py-3 bg-[#2c3e2b] hover:bg-black text-white text-xs font-bold rounded-full transition-all cursor-pointer shadow-xs"
                      id="btn-close-wizard"
                    >
                      Close and return
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Initiation / Just Start Modal Overlay */}
      <AnimatePresence>
        {initiationItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none"
            id="task-initiation-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`w-full max-w-md rounded-[32px] border shadow-2xl p-6 sm:p-7 space-y-6 relative overflow-hidden text-center transition-colors duration-500 ${
                isNightActive 
                  ? 'bg-[#1c1210] border-[#2d1e1b] text-[#e3ccb8]' 
                  : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
              }`}
            >
              {/* Absolute Close X Button */}
              <button
                onClick={() => setInitiationItem(null)}
                className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors cursor-pointer z-10 ${
                  isNightActive 
                    ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2d1e1b]' 
                    : 'text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]'
                }`}
                title="Close"
                id="btn-close-task-initiation"
              >
                <X size={18} />
              </button>

              {/* Soothing decorative glow */}
              <div className="absolute -left-12 -top-12 w-32 h-32 rounded-full filter blur-2xl opacity-30 bg-[#d98a6c]" />

              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f0] text-[#c27052]'
                  }`}>
                    <Zap size={22} className="animate-pulse" />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Task Initiation Helper
                  </span>
                  <h3 className="text-base font-extrabold tracking-tight leading-snug">
                    "{initiationItem.text}"
                  </h3>
                </div>
              </div>

              {/* Mode: Selection Options */}
              {initiationMode === 'options' && (
                <div className="space-y-4 pt-2">
                  <p className="text-xs text-[#7e8c7d] max-w-xs mx-auto leading-relaxed">
                    Starting can be the hardest part. Let's make it small and pressure-free. How would you like to begin?
                  </p>

                  <div className="flex flex-col gap-2.5">
                    <button
                      onClick={() => setInitiationMode('tinyStep')}
                      className={`w-full p-3.5 text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                        isNightActive 
                          ? 'bg-[#2d1e1b] border-[#3a2825] text-[#e3ccb8] hover:bg-[#8c4627] hover:border-transparent' 
                          : 'bg-white border-[#f1ede4] hover:border-[#8ba88f] text-[#2c3e2b] hover:bg-[#eefcf0]'
                      }`}
                    >
                      <Sparkles size={14} className="text-[#8ba88f]" />
                      <span>Take One Tiny First Step</span>
                    </button>

                    <button
                      onClick={() => {
                        setInitiationMode('timer');
                        setTimerSeconds(120);
                        setTimerIsActive(true);
                        setTimerCompleted(false);
                      }}
                      className={`w-full p-3.5 text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 text-white cursor-pointer ${
                        isNightActive ? 'bg-[#8c4627] hover:bg-[#e6855e]' : 'bg-[#d98a6c] hover:bg-[#c27052]'
                      }`}
                    >
                      <Clock size={14} />
                      <span>Try a 2-Minute Preview</span>
                    </button>

                    <button
                      onClick={() => setInitiationItem(null)}
                      className={`w-full py-2.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                        isNightActive ? 'bg-[#2d1e1b] hover:bg-[#32201d]' : 'bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59]'
                      }`}
                    >
                      Never mind, close
                    </button>
                  </div>
                </div>
              )}

              {/* Mode: Tiny Step */}
              {initiationMode === 'tinyStep' && (
                <div className="space-y-5 pt-1">
                  <div className={`p-4 rounded-2xl text-xs font-medium leading-relaxed ${
                    isNightActive ? 'bg-[#2d1e1b] border border-[#3a2825]' : 'bg-[#fffcf7] border border-[#f5ece1]'
                  }`}>
                    <p className="font-bold text-[#c27052] mb-1">Your micro-step:</p>
                    <p className="text-base font-semibold leading-snug">
                      {getTinyFirstStep(initiationItem.text)}
                    </p>
                  </div>

                  <p className="text-[11px] text-[#7e8c7d] italic">
                    "Just do this one small thing. There is absolutely no obligation to do anything more."
                  </p>

                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      onClick={() => {
                        if (initiationItem.isChore) {
                          onToggleChore && onToggleChore(initiationItem.id);
                        } else {
                          onUpdateTodaysTasks(prev => prev.map(t => t.id === initiationItem.id ? { ...t, completed: true } : t));
                        }
                        setInitiationItem(null);
                      }}
                      className="w-full py-3 bg-[#8ba88f] text-white text-xs font-bold rounded-full cursor-pointer"
                    >
                      I did it! Mark completed ✓
                    </button>
                    <button
                      onClick={() => setInitiationItem(null)}
                      className="w-full py-2 text-xs font-semibold text-[#aba595] hover:text-[#7e8c7d] cursor-pointer"
                    >
                      Stop without guilt
                    </button>
                  </div>
                </div>
              )}

              {/* Mode: 2-Minute Preview Timer */}
              {initiationMode === 'timer' && (
                <div className="space-y-5 py-2">
                  <div className="flex justify-center flex-col items-center">
                    <div className="text-3xl font-mono font-extrabold text-[#c27052] p-4 bg-black/10 rounded-2xl w-28 tracking-wider">
                      {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                    </div>
                    <p className="text-[10px] text-[#aba595] font-extrabold tracking-widest mt-1.5 uppercase">
                      Preview Timer
                    </p>
                  </div>

                  {!timerCompleted ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold leading-relaxed">
                        Commit to just 2 minutes. When the time is up, you are fully permitted to stop without any guilt!
                      </p>
                      <button
                        onClick={() => setTimerIsActive(!timerIsActive)}
                        className={`text-xs font-bold px-3 py-1 rounded-lg border cursor-pointer ${
                          isNightActive ? 'border-[#3a2825] text-[#e3ccb8]' : 'border-[#edeae1] text-[#5a6a59]'
                        }`}
                      >
                        {timerIsActive ? 'Pause' : 'Resume'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs font-extrabold text-green-500">
                        Time's up! You did the 2-minute preview!
                      </p>
                      <p className="text-xs leading-relaxed">
                        You showed up. Would you like to check this off, or stop without any guilt? Either choice is a massive victory.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-2">
                    {timerCompleted ? (
                      <>
                        <button
                          onClick={() => {
                            if (initiationItem.isChore) {
                              onToggleChore && onToggleChore(initiationItem.id);
                            } else {
                              onUpdateTodaysTasks(prev => prev.map(t => t.id === initiationItem.id ? { ...t, completed: true } : t));
                            }
                            setInitiationItem(null);
                          }}
                          className="w-full py-3 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full cursor-pointer"
                        >
                          Check it off! ✓
                        </button>
                        <button
                          onClick={() => setInitiationItem(null)}
                          className="w-full py-2.5 bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59] text-xs font-bold rounded-full cursor-pointer"
                        >
                          Stop without guilt
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setInitiationItem(null)}
                        className="w-full py-2 text-xs font-semibold text-[#aba595] hover:text-red-400 cursor-pointer"
                      >
                        Cancel preview early
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>



      {/* Grounding Reminder Prompt Popup Overlay Modal */}
      <AnimatePresence>
        {showReminderPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#2c3e2b]/50 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none"
            id="grounding-reminder-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`w-full max-w-md rounded-[32px] border shadow-2xl p-6 sm:p-7 space-y-5 relative overflow-hidden text-center transition-colors duration-500 ${
                isNightActive 
                  ? 'bg-[#1c1210] border-[#2d1e1b] text-[#e3ccb8]' 
                  : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
              }`}
            >
              {/* Soothing decorative glow */}
              <div className="absolute -left-12 -top-12 w-32 h-32 rounded-full filter blur-2xl opacity-40 bg-[#8ba88f]/30" />
              <div className="absolute -right-12 -bottom-12 w-32 h-32 rounded-full filter blur-2xl opacity-40 bg-[#d98a6c]/20" />

              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#eef5f0] text-[#58735c]'
                  }`}>
                    <Bell size={26} className="animate-pulse" />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Time of Day Grounding Companion
                  </span>
                  <h3 className="text-lg font-extrabold tracking-tight leading-snug">
                    {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </h3>
                  <p className="text-sm font-medium leading-relaxed max-w-xs mx-auto">
                    {activeReminderText}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#7e8c7d] italic">
                No rush, no requirements. Just a brief moment to breathe and notice where your attention is.
              </p>

              <div className="pt-2">
                <button
                  onClick={() => setShowReminderPopup(false)}
                  className="w-full py-3 bg-[#2c3e2b] hover:bg-black text-white text-xs font-bold rounded-full transition-all cursor-pointer shadow-xs"
                  id="btn-close-grounding-popup"
                >
                  I'm present • return
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal for Removing Section from My Space */}
      <AnimatePresence>
        {pendingRemoval && (
          <div 
            className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none"
            onClick={() => setPendingRemoval(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-sm rounded-3xl p-5 sm:p-6 shadow-2xl border relative overflow-hidden text-left space-y-4 ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#2d1e1b] text-[#f4e2c6]'
                  : 'bg-white border-[#edeae1] text-[#2c3e2b]'
              }`}
              id={`modal-confirm-remove-${pendingRemoval.id}`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    isNightActive ? 'bg-[#2a1d1b] text-[#e6855e]' : 'bg-[#fff5f2] text-[#c27052]'
                  }`}
                >
                  <Heart size={20} className="fill-none stroke-[2.2px]" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <h3 className="font-bold text-base leading-snug break-words">
                    Remove {pendingRemoval.name} from My Space?
                  </h3>
                  <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    This will hide the section from your home screen. You can mirror it back anytime from My Mind or your settings.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
                <button
                  type="button"
                  onClick={() => setPendingRemoval(null)}
                  className={`px-4 py-2 rounded-2xl font-bold text-xs border transition-all cursor-pointer ${
                    isNightActive
                      ? 'border-[#382622] hover:bg-[#221715] text-[#d4bead]'
                      : 'border-[#e5e0d4] hover:bg-[#faf8f5] text-[#5a6a59]'
                  }`}
                  id="btn-cancel-remove-section"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const action = pendingRemoval.onConfirm;
                    setPendingRemoval(null);
                    action();
                  }}
                  className="px-4.5 py-2 rounded-2xl font-bold text-xs bg-[#c27052] hover:bg-[#a65d43] text-white transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1.5"
                  id="btn-confirm-remove-section"
                >
                  <span>Remove</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mood Check-in Modal Overlay */}
      <AnimatePresence>
        {showMoodCheckInModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none"
            id="mood-checkin-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`w-full max-w-md rounded-[32px] border shadow-2xl p-6 sm:p-7 space-y-5 relative overflow-hidden transition-colors duration-500 ${
                isNightActive 
                  ? 'bg-[#1c1210] border-[#2d1e1b] text-[#e3ccb8]' 
                  : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-[#c27052]">Daily Mind Check-In</h3>
                  <p className="text-xs text-[#aba595]">How are you navigating your focus & physical state right now?</p>
                </div>
                <button
                  onClick={() => setShowMoodCheckInModal(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Mood list */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'Sparkling Flow', desc: 'Wired, ready, highly focused' },
                  { value: 'Misty/Foggy', desc: 'Daydreamy, hard to start' },
                  { value: 'Wired but Tired', desc: 'Physical energy, low focus' },
                  { value: 'Low Battery', desc: 'Exhausted, resting' },
                  { value: 'Busy Bee', desc: 'Cleaning, chore-focused' },
                  { value: 'Resting/Cozy', desc: 'Quiet, calm, peaceful' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => {
                      onAddMoodCheckIn({
                        id: String(Date.now()),
                        vibe: item.value,
                        rating: 5,
                        timestamp: new Date().toISOString(),
                        notes: item.desc
                      });
                      setShowMoodCheckInModal(false);
                    }}
                    className={`p-3 rounded-2xl border text-left hover:border-[#8ba88f] transition-all cursor-pointer ${
                      isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-white border-[#f1ede4]'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold block">{item.value}</span>
                    </div>
                    <span className="text-[10px] text-[#aba595] block leading-normal">{item.desc}</span>
                  </button>
                ))}
              </div>

              {/* Show recent check-ins if available */}
              {moodCheckIns && moodCheckIns.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-dashed border-[#edeae1]/30">
                  <span className="text-[10px] font-bold text-[#7e8c7d] uppercase tracking-wider block">Today's Check-ins:</span>
                  <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
                    {moodCheckIns.slice().reverse().map((chk) => (
                      <div key={chk.id} className="flex items-center justify-between text-xs p-2 rounded-xl bg-gray-50/50 dark:bg-gray-900/30">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-[#c27052]">{chk.vibe}</span>
                          <span className="text-[10px] text-[#aba595]">({chk.notes})</span>
                        </div>
                        <span className="text-[9px] text-[#aba595]">
                          {new Date(chk.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
