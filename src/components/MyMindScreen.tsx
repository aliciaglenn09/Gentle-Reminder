import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MemoryItem, Chore, ChoreFrequency, AppTone, Routine, RoutineId, RoutineStep, MoodCheckIn, PlannerTask, HouseholdReferenceInfo, HouseholdCircumstances, GentleCommunicationSettings, GentleCommunicationLog } from '../types';
import MemoryScreen from './MemoryScreen';
import ChoresScreen from './ChoresScreen';
import AppointmentReminderModule from './AppointmentReminderModule';
import DailyPlanner from './DailyPlanner';
import RoutinesView from './RoutinesView';
import BodyBasicsCheckIn, { DailyWellnessLog } from './BodyBasicsCheckIn';
import BodyScanTool from './BodyScanTool';
import ToolkitModule from './ToolkitModule';
import GentleCommunicationTool from './GentleCommunicationTool';
import CollapsibleSection from './CollapsibleSection';
import { Brain, CheckSquare, Heart, Sparkles, Plus, Clock, Compass, ChevronRight, ChevronLeft, ChevronUp, ChevronDown, Check, Copy, Download, RefreshCw, FileText, Calendar, Smile, X, MessageSquare, Wrench, Anchor, Bell } from 'lucide-react';
import { getToneHeartColor, PLANNER_COPY } from '../toneData';
import { isToolFavorited, toggleToolFavorite } from '../utils/sectionState';

interface MyMindScreenProps {
  memories: MemoryItem[];
  chores: Chore[];
  routines?: Routine[];
  appTone: AppTone;
  onAddMemory: (text: string, source: string) => void;
  onDeleteMemory: (id: string) => void;
  onToggleMemoryPin?: (id: string) => void;
  isNightActive: boolean;
  onOpenBrainDump: (mode: 'general' | 'nighttime' | 'nightmare') => void;
  onToggleChore: (id: string) => void;
  onUpdateChore?: (id: string, updates: Partial<Chore>) => void;
  onAddChore: (text: string, frequency: ChoreFrequency, enableBeforeAfterPhoto?: boolean) => void;
  onResetChores: (frequency?: ChoreFrequency) => void;
  onDeleteChore: (id: string) => void;
  onToggleChorePin?: (id: string) => void;
  cameraPermissionEnabled?: boolean;
  setCameraPermissionEnabled?: (enabled: boolean) => void;
  galleryPermissionEnabled?: boolean;
  setGalleryPermissionEnabled?: (enabled: boolean) => void;
  onToggleRoutineStep?: (routineId: RoutineId, stepId: string) => void;
  onToggleRoutinePin?: (id: RoutineId) => void;
  onToggleRoutineEnabled?: (routineId: RoutineId) => void;
  onUpdateRoutineTime?: (routineId: RoutineId, time: string) => void;
  onUpdateRoutineSteps?: (routineId: RoutineId, steps: RoutineStep[]) => void;
  onAddRoutine?: (routine: Routine) => void;
  onDeleteRoutine?: (routineId: string) => void;
  onUpdateRoutine?: (routineId: string, updates: Partial<Routine>) => void;
  onPickForMe?: () => void; // Option for Choose For Me action
  moodCheckIns?: MoodCheckIn[];
  onAddMoodCheckIn?: (newCheckIn: MoodCheckIn) => void;
  activeSubTab?: MyMindSubTab;
  onActiveSubTabChange?: (subTab: MyMindSubTab) => void;
  isFeelingsTabPinned?: boolean;
  onToggleFeelingsPin?: () => void;
  isDailyFlowPinned?: boolean;
  onToggleDailyFlowPin?: () => void;
  isWeeklyFlowPinned?: boolean;
  onToggleWeeklyFlowPin?: () => void;
  isEstimatorPinned?: boolean;
  onToggleEstimatorPin?: () => void;
  onNavigateToSettingsSubTab?: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info', dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips') => void;
  onOpenSparkMenu?: () => void;
  onAcknowledgeMemory?: (id: string) => void;
  onConvertMemoryToOpenLoop?: (memory: MemoryItem) => void;
  todaysTasks?: PlannerTask[];
  onUpdateTodaysTasks?: React.Dispatch<React.SetStateAction<PlannerTask[]>>;
  tomorrowsTasks?: PlannerTask[];
  onUpdateTomorrowsTasks?: React.Dispatch<React.SetStateAction<PlannerTask[]>>;
  isPlannerPinned?: boolean;
  onTogglePlannerPin?: () => void;
  onReorderMemories?: (newMemories: MemoryItem[]) => void;
  onReorderRoutines?: (newRoutines: Routine[]) => void;
  dailyWellnessLog?: DailyWellnessLog;
  onUpdateWellnessLog?: (updates: Partial<DailyWellnessLog>) => void;
  isBodyBasicsPinned?: boolean;
  onToggleBodyBasicsPin?: () => void;
  isBodyScanPinned?: boolean;
  onToggleBodyScanPin?: () => void;
  isSunlightPinned?: boolean;
  onToggleSunlightPin?: () => void;
  onOpenBodyBasicsModal?: () => void;
  onAddPlannerTask?: (text: string) => void;
  onStartInitiation?: (item: { id: string; text: string; isChore: boolean }) => void;
  householdReferenceInfo?: HouseholdReferenceInfo;
  onUpdateHouseholdReferenceInfo?: (info: HouseholdReferenceInfo) => void;
  householdCircumstances?: HouseholdCircumstances;
  onUpdateHouseholdCircumstances?: (circumstances: HouseholdCircumstances) => void;
  onOpenHouseholdSetup?: () => void;
  initialChoreFrequency?: ChoreFrequency | 'upcoming';
  gentleCommSettings?: GentleCommunicationSettings;
  onUpdateGentleCommSettings?: (settings: GentleCommunicationSettings) => void;
  gentleCommLogs?: GentleCommunicationLog[];
  onAddGentleCommLog?: (log: GentleCommunicationLog) => void;
  isGentleCommPinned?: boolean;
  onToggleGentleCommPin?: () => void;
}

type MyMindSubTab = 'anchors' | 'memory' | 'worthdoing' | 'routines' | 'feelings' | 'toolkit' | 'captured' | 'todo';

// --- Data Constants for the 6-step guided feelings reflection tool ---

const STEP_1_CATEGORIES = {
  protective: {
    title: "Protective states",
    subtitle: "States that often appear during discomfort, conflict, or vulnerability",
    items: [
      { name: 'Avoidant', desc: 'Seeking distance or distraction to bypass discomfort' },
      { name: 'Controlling', desc: 'Trying to manage surroundings or details to feel secure' },
      { name: 'Reactive', desc: 'Quick to respond with intensity when triggered' },
      { name: 'Defensive', desc: 'Feeling a need to justify or guard your actions' },
      { name: 'Clingy', desc: 'Desiring extra closeness or reassurance to ease worry' },
      { name: 'Irritated', desc: 'An edgy, easily frustrated feeling towards things' },
      { name: 'Numb', desc: 'A muted or detached state where feelings are dialed down' },
      { name: 'Overwhelm', desc: 'A flood of input or emotion that feels too heavy' }
    ]
  },
  activated: {
    title: "Activated states",
    subtitle: "States that pull attention strongly toward something",
    items: [
      { name: 'Hyperfocused', desc: 'Intense, singular absorption in one topic or task' },
      { name: 'Anticipating', desc: 'Waiting or preparing for what might happen next' },
      { name: 'Consumed', desc: 'Feeling entirely taken over by a thought or feeling' },
      { name: 'Energized', desc: 'A vibrant, active physical or mental presence' },
      { name: 'Impulsive', desc: 'An urge to act quickly without pause' },
      { name: 'Chasing', desc: 'Seeking the next high, distraction, or achievement' },
      { name: 'Excited', desc: 'Positive anticipation or high-energy eagerness' },
      { name: 'Attached', desc: 'Deeply bound to a specific outcome or connection' }
    ]
  },
  shutdown: {
    title: "Shut down states",
    subtitle: "States connected to low energy or disconnection",
    items: [
      { name: 'Foggy', desc: 'A hazy, daydreamy state where focus feels distant' },
      { name: 'Frozen', desc: 'Feeling stuck, paralyzed, or unable to choose a next step' },
      { name: 'Detached', desc: 'Feeling separated from yourself or the world around you' },
      { name: 'Exhausted', desc: 'Deep fatigue of the mind, body, or spirit' },
      { name: 'Heavy', desc: 'A weighted, sluggish physical or emotional sensation' },
      { name: 'Hopeless', desc: 'Feeling like things won\'t shift or get easier' },
      { name: 'Withdrawn', desc: 'Pulling inward, away from interaction or output' },
      { name: 'Slowed down', desc: 'A quiet, low-energy pacing for body and mind' }
    ]
  }
};

const STEP_2_FEELINGS = [
  { name: 'Lonely', desc: 'Feeling apart, separated, or without resonant connection' },
  { name: 'Hurt', desc: 'A tender, aching wound from an interaction or expectation' },
  { name: 'Insecure', desc: 'Unsure of your footing, safety, or value in this moment' },
  { name: 'Ashamed', desc: 'Feeling like you are wrong, bad, or failing at something' },
  { name: 'Misunderstood', desc: 'Feeling like others don\'t see or interpret you correctly' },
  { name: 'Disconnected', desc: 'Separated from your own heart, body, or loved ones' },
  { name: 'Unseen', desc: 'Feeling invisible, unacknowledged, or unimportant' },
  { name: 'Overwhelmed', desc: 'Sensing that current challenges exceed your active capacity' }
];

const STEP_3_NEEDS = [
  { name: 'Connection', desc: 'A desire to share presence, empathy, or touch' },
  { name: 'Structure', desc: 'A need for clear paths, routines, or boundaries' },
  { name: 'Safety', desc: 'A physical or emotional state of being secure and calm' },
  { name: 'Reassurance', desc: 'Gentle reminders that things are okay and you are valued' },
  { name: 'Purpose', desc: 'Connecting actions to meaning, hope, or impact' },
  { name: 'Predictability', desc: 'A sense of order, knowing what to expect' },
  { name: 'Understanding', desc: 'A need to be listened to and accurately received' },
  { name: 'Stimulation', desc: 'Novelty, engagement, or creative focus' },
  { name: 'Rest', desc: 'Unplugging, sleeping, or letting go of all demands' },
  { name: 'Boundaries', desc: 'Clear lines of what is okay and what is not okay' },
  { name: 'Validation', desc: 'Acknowledgement of your experience as real and fair' },
  { name: 'Space', desc: 'Room to breathe, be alone, and process without pressure' }
];

const STEP_5_RESPONSES = [
  "Pause before reacting",
  "Ask for what I need",
  "Move my body",
  "Practice self-compassion",
  "Eat a snack or drink water",
  "Set a boundary",
  "Ground myself",
  "Redirect or refocus",
  "Reach out to someone I trust",
  "Give myself permission to rest"
];

export default function MyMindScreen({
  memories,
  chores,
  routines = [],
  appTone,
  onAddMemory,
  onDeleteMemory,
  onToggleMemoryPin,
  isNightActive,
  onOpenBrainDump,
  onToggleChore,
  onUpdateChore,
  onAddChore,
  onResetChores,
  onDeleteChore,
  onToggleChorePin,
  cameraPermissionEnabled,
  setCameraPermissionEnabled,
  galleryPermissionEnabled,
  setGalleryPermissionEnabled,
  onToggleRoutineStep = () => {},
  onToggleRoutinePin,
  onToggleRoutineEnabled,
  onUpdateRoutineTime,
  onUpdateRoutineSteps,
  onAddRoutine,
  onDeleteRoutine,
  onUpdateRoutine,
  onReorderRoutines,
  onPickForMe,
  moodCheckIns = [],
  onAddMoodCheckIn,
  activeSubTab: propActiveSubTab,
  onActiveSubTabChange: propOnActiveSubTabChange,
  isFeelingsTabPinned,
  onToggleFeelingsPin,
  isDailyFlowPinned,
  onToggleDailyFlowPin,
  isWeeklyFlowPinned,
  onToggleWeeklyFlowPin,
  isEstimatorPinned,
  onToggleEstimatorPin,
  onNavigateToSettingsSubTab,
  onOpenSparkMenu,
  onAcknowledgeMemory,
  onConvertMemoryToOpenLoop,
  todaysTasks = [],
  onUpdateTodaysTasks = () => {},
  tomorrowsTasks = [],
  onUpdateTomorrowsTasks = () => {},
  isPlannerPinned,
  onTogglePlannerPin,
  onReorderMemories,
  dailyWellnessLog,
  onUpdateWellnessLog,
  isBodyBasicsPinned = false,
  onToggleBodyBasicsPin,
  isBodyScanPinned = false,
  onToggleBodyScanPin,
  isSunlightPinned = false,
  onToggleSunlightPin,
  onOpenBodyBasicsModal,
  onAddPlannerTask,
  onStartInitiation,
  householdReferenceInfo,
  onUpdateHouseholdReferenceInfo,
  householdCircumstances,
  onUpdateHouseholdCircumstances,
  onOpenHouseholdSetup,
  initialChoreFrequency,
  gentleCommSettings,
  onUpdateGentleCommSettings,
  gentleCommLogs,
  onAddGentleCommLog,
  isGentleCommPinned = false,
  onToggleGentleCommPin,
}: MyMindScreenProps) {
  const toneHeartColor = getToneHeartColor(appTone);
  const [localActiveSubTab, setLocalActiveSubTab] = useState<MyMindSubTab>('anchors');
  const rawSubTab = propActiveSubTab !== undefined ? propActiveSubTab : localActiveSubTab;
  const activeSubTab = rawSubTab === 'captured' ? 'anchors' : rawSubTab === 'memory' ? 'anchors' : rawSubTab === 'todo' ? 'worthdoing' : rawSubTab;
  const setActiveSubTab = propOnActiveSubTabChange !== undefined ? propOnActiveSubTabChange : setLocalActiveSubTab;
  const [showMoodCheckInModal, setShowMoodCheckInModal] = useState(false);

  // --- Worth Doing Section Reordering State ---
  const ALL_WORTH_DOING_SECTIONS = ['planner', 'chores', 'appointments'];
  const [worthDoingOrder, setWorthDoingOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem('gentle_worthdoing_section_order');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // migrate legacy 'recurring' to ['chores', 'appointments']
          const expanded = parsed.flatMap(k => k === 'recurring' ? ['chores', 'appointments'] : [k]);
          const valid = expanded.filter(k => ALL_WORTH_DOING_SECTIONS.includes(k));
          ALL_WORTH_DOING_SECTIONS.forEach(k => {
            if (!valid.includes(k)) valid.push(k);
          });
          if (valid.length === ALL_WORTH_DOING_SECTIONS.length) return valid;
        }
      } catch (e) {}
    }
    return ALL_WORTH_DOING_SECTIONS;
  });

  useEffect(() => {
    localStorage.setItem('gentle_worthdoing_section_order', JSON.stringify(worthDoingOrder));
  }, [worthDoingOrder]);

  const moveWorthDoingSectionUp = (index: number) => {
    if (index <= 0) return;
    const updated = [...worthDoingOrder];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setWorthDoingOrder(updated);
  };

  const moveWorthDoingSectionDown = (index: number) => {
    if (index >= worthDoingOrder.length - 1) return;
    const updated = [...worthDoingOrder];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setWorthDoingOrder(updated);
  };

  // --- 6-Step Feelings Reflection Form State ---
  const [reflectionStep, setReflectionStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);

  // Feelings cards reordering state
  const ALL_FEELINGS_CARDS = ['gentle-communication', 'body-basics', 'body-scan', 'daily-mind', 'mood-checkin'];

  const [feelingsCardOrder, setFeelingsCardOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem('gentle_feelings_card_order');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(k => ALL_FEELINGS_CARDS.includes(k));
          ALL_FEELINGS_CARDS.forEach(k => {
            if (!valid.includes(k)) valid.push(k);
          });
          if (valid.length === ALL_FEELINGS_CARDS.length) return valid;
        }
      } catch (e) {}
    }
    return ALL_FEELINGS_CARDS;
  });

  useEffect(() => {
    localStorage.setItem('gentle_feelings_card_order', JSON.stringify(feelingsCardOrder));
  }, [feelingsCardOrder]);

  const moveFeelingsCardUp = (cardKey: string) => {
    const visibleCards = feelingsCardOrder.filter(k => {
      if (k === 'body-basics') return !!(dailyWellnessLog && onUpdateWellnessLog);
      return true;
    });
    const visibleIndex = visibleCards.indexOf(cardKey);
    if (visibleIndex <= 0) return;
    const targetKey = visibleCards[visibleIndex - 1];
    const currentIndex = feelingsCardOrder.indexOf(cardKey);
    const targetIndex = feelingsCardOrder.indexOf(targetKey);
    if (currentIndex === -1 || targetIndex === -1) return;

    const updated = [...feelingsCardOrder];
    updated[currentIndex] = targetKey;
    updated[targetIndex] = cardKey;
    setFeelingsCardOrder(updated);
  };

  const moveFeelingsCardDown = (cardKey: string) => {
    const visibleCards = feelingsCardOrder.filter(k => {
      if (k === 'body-basics') return !!(dailyWellnessLog && onUpdateWellnessLog);
      return true;
    });
    const visibleIndex = visibleCards.indexOf(cardKey);
    if (visibleIndex === -1 || visibleIndex >= visibleCards.length - 1) return;
    const targetKey = visibleCards[visibleIndex + 1];
    const currentIndex = feelingsCardOrder.indexOf(cardKey);
    const targetIndex = feelingsCardOrder.indexOf(targetKey);
    if (currentIndex === -1 || targetIndex === -1) return;

    const updated = [...feelingsCardOrder];
    updated[currentIndex] = targetKey;
    updated[targetIndex] = cardKey;
    setFeelingsCardOrder(updated);
  };

  const getFeelingsReorderControls = (cardKey: string) => {
    const visibleCards = feelingsCardOrder.filter(k => {
      if (k === 'body-basics') return !!(dailyWellnessLog && onUpdateWellnessLog);
      return true;
    });
    const visibleIndex = visibleCards.indexOf(cardKey);
    if (visibleIndex === -1) return null;
    const isFirst = visibleIndex === 0;
    const isLast = visibleIndex === visibleCards.length - 1;

    return (
      <div className="reorder-arrows-container flex items-center gap-0.5 bg-[#fbfaf5] border border-[#edeae1] rounded-full px-1.5 py-0.5 shadow-2xs shrink-0 z-20">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            moveFeelingsCardUp(cardKey);
          }}
          disabled={isFirst}
          className="p-1 hover:bg-[#ede9dc] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
          title="Move card up"
          aria-label="Move card up"
        >
          <ChevronUp size={12} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            moveFeelingsCardDown(cardKey);
          }}
          disabled={isLast}
          className="p-1 hover:bg-[#ede9dc] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
          title="Move card down"
          aria-label="Move card down"
        >
          <ChevronDown size={12} strokeWidth={2.2} />
        </button>
      </div>
    );
  };
  
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [feelingNotes, setFeelingNotes] = useState<string>('');
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);
  const [needNotes, setNeedNotes] = useState<string>('');
  const [senseReflection, setSenseReflection] = useState<string>('');
  const [selectedResponses, setSelectedResponses] = useState<string[]>([]);

  // Clipboard & Export notification flags
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  // Keep track of maximum reached step to allow back-and-forth clicking
  useEffect(() => {
    setMaxStepReached(prev => Math.max(prev, reflectionStep));
  }, [reflectionStep]);

  const handleToggleState = (stateName: string) => {
    setSelectedStates(prev =>
      prev.includes(stateName) ? prev.filter(s => s !== stateName) : [...prev, stateName]
    );
  };

  const handleToggleFeeling = (feelingName: string) => {
    setSelectedFeelings(prev =>
      prev.includes(feelingName) ? prev.filter(f => f !== feelingName) : [...prev, feelingName]
    );
  };

  const handleToggleNeed = (needName: string) => {
    setSelectedNeeds(prev =>
      prev.includes(needName) ? prev.filter(n => n !== needName) : [...prev, needName]
    );
  };

  const handleToggleResponse = (responseOption: string) => {
    setSelectedResponses(prev =>
      prev.includes(responseOption) ? prev.filter(r => r !== responseOption) : [...prev, responseOption]
    );
  };

  // Helper to construct printable format text of the reflection
  const generateReflectionText = () => {
    return `GENTLE REMINDER — FEELINGS REFLECTION
Date: ${new Date().toLocaleDateString()}

1. NOTICED EMOTIONAL STATES:
${selectedStates.join(', ') || 'None selected'}

2. CORE UNDERLYING FEELINGS:
${selectedFeelings.join(', ') || 'None selected'}
${feelingNotes ? `Additional Notes: "${feelingNotes}"` : ''}

3. IDENTIFIED NEEDS:
${selectedNeeds.join(', ') || 'None selected'}
${needNotes ? `How it would help: "${needNotes}"` : ''}

4. MAKE SENSE REFLECTION:
"${senseReflection || 'No written reflection'}"

5. HELPFUL RESPONSES:
${selectedResponses.join(', ') || 'None selected'}

Closing reminder: There are no bad feelings. Every emotion and state is information. You are not too much. You are human.`;
  };

  const handleCopyText = () => {
    const text = generateReflectionText();
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopiedSuccess(true);
        setTimeout(() => setCopiedSuccess(false), 2000);
      })
      .catch(() => {
        // Fallback for restricted frames
        alert("Reflection copied to clip:");
      });
  };

  const handleDownloadFile = () => {
    const text = generateReflectionText();
    const dataUri = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
    const exportFileDefaultName = 'gentle_feelings_reflection.txt';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleSaveAndComplete = () => {
    if (onAddMoodCheckIn) {
      onAddMoodCheckIn({
        id: `reflection-${Date.now()}`,
        timestamp: new Date().toISOString(),
        vibe: selectedStates[0] ? `Reflected: ${selectedStates[0]}` : 'Reflection',
        rating: 5,
        notes: `Selected states: ${selectedStates.join(', ')}`,
        states: selectedStates,
        feelings: selectedFeelings,
        needs: selectedNeeds,
        needNotes: feelingNotes || needNotes,
        senseReflection: senseReflection,
        responseOptions: selectedResponses,
        isReflection: true
      });
    }
    setReflectionStep(6);
  };

  const handleResetReflection = () => {
    setReflectionStep(1);
    setMaxStepReached(1);
    setSelectedStates([]);
    setSelectedFeelings([]);
    setFeelingNotes('');
    setSelectedNeeds([]);
    setNeedNotes('');
    setSenseReflection('');
    setSelectedResponses([]);
  };

  // Filter reflections history specifically for display in MyMind feelings tab
  const pastReflections = moodCheckIns.filter(c => c.isReflection || c.states);

  return (
    <div className="space-y-6">
      {/* Intro info box */}
      <div className="space-y-1">
        <h2 className={`text-xl font-bold flex items-center gap-2 ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
          <Brain className="text-[#8ba88f]" size={22} />
          My Mind
        </h2>
        <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>
          A supportive, non-punitive space to hold what matters. View reminders, check off things worth doing, or sit with your feelings.
        </p>
      </div>

      {/* Internal Sub-Tabs Navigation */}
      <div className={`flex p-1 rounded-full gap-1 overflow-x-auto no-scrollbar transition-colors max-w-full ${
        isNightActive ? 'bg-[#120a08]' : 'bg-[#f1ede4]'
      }`}>
        <button
          onClick={() => setActiveSubTab('anchors')}
          className={`px-3 sm:px-4 py-2 text-[10.5px] sm:text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 sm:shrink sm:flex-1 ${
            (activeSubTab === 'anchors' || activeSubTab === 'memory' || activeSubTab === 'captured')
              ? (isNightActive ? 'bg-[#2d1e1b] text-[#f4e2c6]' : 'bg-white text-[#2c3e2b] shadow-3xs')
              : (isNightActive ? 'text-[#7c6359] hover:text-[#e3ccb8]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]')
          }`}
          id="mymind-tab-anchors"
        >
          <Anchor size={14} className="shrink-0" />
          <span>Anchors</span>
        </button>
        <button
          onClick={() => setActiveSubTab('worthdoing')}
          className={`px-3 sm:px-4 py-2 text-[10.5px] sm:text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 sm:shrink sm:flex-1 ${
            activeSubTab === 'worthdoing'
              ? (isNightActive ? 'bg-[#2d1e1b] text-[#f4e2c6]' : 'bg-white text-[#2c3e2b] shadow-3xs')
              : (isNightActive ? 'text-[#7c6359] hover:text-[#e3ccb8]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]')
          }`}
          id="mymind-tab-worthdoing"
        >
          <CheckSquare size={14} className="shrink-0" />
          <span>Worth Doing</span>
        </button>
        <button
          onClick={() => setActiveSubTab('routines')}
          className={`px-3 sm:px-4 py-2 text-[10.5px] sm:text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 sm:shrink sm:flex-1 ${
            activeSubTab === 'routines'
              ? (isNightActive ? 'bg-[#2d1e1b] text-[#f4e2c6]' : 'bg-white text-[#2c3e2b] shadow-3xs')
              : (isNightActive ? 'text-[#7c6359] hover:text-[#e3ccb8]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]')
          }`}
          id="mymind-tab-routines"
        >
          <Compass size={14} className="shrink-0" />
          <span>Routines</span>
        </button>
        <button
          onClick={() => setActiveSubTab('feelings')}
          className={`px-3 sm:px-4 py-2 text-[10.5px] sm:text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 sm:shrink sm:flex-1 ${
            activeSubTab === 'feelings'
              ? (isNightActive ? 'bg-[#2d1e1b] text-[#f4e2c6]' : 'bg-white text-[#2c3e2b] shadow-3xs')
              : (isNightActive ? 'text-[#7c6359] hover:text-[#e3ccb8]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]')
          }`}
          id="mymind-tab-feelings"
        >
          <Heart size={14} className="shrink-0" />
          <span>Feelings</span>
        </button>
        <button
          onClick={() => setActiveSubTab('toolkit')}
          className={`px-3 sm:px-4 py-2 text-[10.5px] sm:text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 sm:shrink sm:flex-1 ${
            activeSubTab === 'toolkit'
              ? (isNightActive ? 'bg-[#2d1e1b] text-[#f4e2c6]' : 'bg-white text-[#2c3e2b] shadow-3xs')
              : (isNightActive ? 'text-[#7c6359] hover:text-[#e3ccb8]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]')
          }`}
          id="mymind-tab-toolkit"
        >
          <Wrench size={14} className="shrink-0" />
          <span>Toolkit</span>
        </button>
      </div>

      {/* Tab Workspaces */}
      <div className="transition-all duration-300">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSubTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            {(activeSubTab === 'anchors' || activeSubTab === 'memory' || activeSubTab === 'captured') && (
              <div className="space-y-4">
                <MemoryScreen
                  memories={memories}
                  appTone={appTone}
                  onAddMemory={onAddMemory}
                  onDeleteMemory={onDeleteMemory}
                  onToggleMemoryPin={onToggleMemoryPin}
                  isNightActive={isNightActive}
                  onOpenBrainDump={onOpenBrainDump}
                  onAcknowledgeMemory={onAcknowledgeMemory}
                  onConvertMemoryToOpenLoop={onConvertMemoryToOpenLoop}
                  onReorderMemories={onReorderMemories}
                  onNavigateToSettingsSubTab={onNavigateToSettingsSubTab}
                  chores={chores}
                  onToggleChore={onToggleChore}
                  onUpdateChore={onUpdateChore}
                  onAddChore={onAddChore}
                  onResetChores={onResetChores}
                  onDeleteChore={onDeleteChore}
                  onToggleChorePin={onToggleChorePin}
                  routines={routines}
                  onToggleRoutineStep={onToggleRoutineStep}
                  onToggleRoutinePin={onToggleRoutinePin}
                  onToggleRoutineEnabled={onToggleRoutineEnabled}
                  onUpdateRoutineTime={onUpdateRoutineTime}
                  onUpdateRoutineSteps={onUpdateRoutineSteps}
                  onAddRoutine={onAddRoutine}
                  onDeleteRoutine={onDeleteRoutine}
                  onUpdateRoutine={onUpdateRoutine}
                  onReorderRoutines={onReorderRoutines}
                  todaysTasks={todaysTasks}
                  onUpdateTodaysTasks={onUpdateTodaysTasks}
                  tomorrowsTasks={tomorrowsTasks}
                  onUpdateTomorrowsTasks={onUpdateTomorrowsTasks}
                  dailyWellnessLog={dailyWellnessLog}
                  onUpdateWellnessLog={onUpdateWellnessLog}
                  onAddPlannerTask={onAddPlannerTask}
                  onStartInitiation={onStartInitiation}
                  moodCheckIns={moodCheckIns}
                  onAddMoodCheckIn={onAddMoodCheckIn}
                  gentleCommSettings={gentleCommSettings}
                  onUpdateGentleCommSettings={onUpdateGentleCommSettings}
                  gentleCommLogs={gentleCommLogs}
                  onAddGentleCommLog={onAddGentleCommLog}
                  onOpenSparkMenu={onOpenSparkMenu}
                  onOpenHouseholdSetup={onOpenHouseholdSetup}
                  householdCircumstances={householdCircumstances}
                  onUpdateHouseholdCircumstances={onUpdateHouseholdCircumstances}
                  householdReferenceInfo={householdReferenceInfo}
                  onUpdateHouseholdReferenceInfo={onUpdateHouseholdReferenceInfo}
                />
              </div>
            )}

            {(activeSubTab === 'worthdoing' || activeSubTab === 'todo') && (
              <div className="space-y-6">
                {worthDoingOrder.map((sectionKey, index) => {
                  if (sectionKey === 'planner') {
                    return (
                      <div key={sectionKey} id="worthdoing-section-planner">
                        <CollapsibleSection
                          id="planner"
                          title={PLANNER_COPY[appTone]?.title || 'Now & Not Now'}
                          description={PLANNER_COPY[appTone]?.description || "Focus on what's for right now, or park items in 'Not Now' until you're ready."}
                          icon={Calendar}
                          iconColor="text-[#c27052]"
                          isFavorited={isPlannerPinned !== undefined ? isPlannerPinned : isToolFavorited('planner')}
                          onToggleFavorite={onTogglePlannerPin ? onTogglePlannerPin : () => toggleToolFavorite('planner')}
                          onMoveUp={() => moveWorthDoingSectionUp(index)}
                          onMoveDown={() => moveWorthDoingSectionDown(index)}
                          isMoveUpDisabled={index === 0}
                          isMoveDownDisabled={index === worthDoingOrder.length - 1}
                          isNightActive={isNightActive}
                          appTone={appTone}
                          defaultExpanded={true}
                          noOuterBox={true}
                        >
                          <DailyPlanner
                            todaysTasks={todaysTasks || []}
                            onUpdateTodaysTasks={onUpdateTodaysTasks || (() => {})}
                            tomorrowsTasks={tomorrowsTasks || []}
                            onUpdateTomorrowsTasks={onUpdateTomorrowsTasks || (() => {})}
                            appTone={appTone}
                            isNightActive={isNightActive}
                            isPlannerPinned={isPlannerPinned}
                            onTogglePlannerPin={onTogglePlannerPin}
                            onStartInitiation={onStartInitiation}
                            showTitleHeader={false}
                          />
                        </CollapsibleSection>
                      </div>
                    );
                  }

                  if (sectionKey === 'chores') {
                    return (
                      <div key={sectionKey} id="worthdoing-section-chores">
                        <CollapsibleSection
                          id="household-chores"
                          title="Household Chores"
                          description="The everyday things worth doing, organized by your natural daily and weekly rhythms."
                          icon={CheckSquare}
                          iconColor="text-[#5a8c69]"
                          isFavorited={isDailyFlowPinned !== undefined ? isDailyFlowPinned : isToolFavorited('household-chores')}
                          onToggleFavorite={onToggleDailyFlowPin ? onToggleDailyFlowPin : () => toggleToolFavorite('household-chores')}
                          onMoveUp={() => moveWorthDoingSectionUp(index)}
                          onMoveDown={() => moveWorthDoingSectionDown(index)}
                          isMoveUpDisabled={index === 0}
                          isMoveDownDisabled={index === worthDoingOrder.length - 1}
                          isNightActive={isNightActive}
                          appTone={appTone}
                          defaultExpanded={true}
                          noOuterBox={true}
                          extraControls={
                            onPickForMe && chores.filter(c => !c.completed).length > 0 ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onPickForMe();
                                }}
                                className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full flex items-center gap-1 cursor-pointer transition-all mr-1 ${
                                  isNightActive 
                                    ? 'bg-[#32201d] text-[#e6855e] hover:bg-[#8ba88f] hover:text-white' 
                                    : 'bg-[#fff5f0] border border-[#fbe4db] text-[#c27052] hover:bg-[#c27052] hover:text-white'
                                }`}
                                id="btn-pick-for-me-chores"
                              >
                                <Sparkles size={10} className="animate-pulse" />
                                <span>Pick for me</span>
                              </button>
                            ) : null
                          }
                        >
                          <ChoresScreen
                            chores={chores}
                            appTone={appTone}
                            onToggleChore={onToggleChore}
                            onUpdateChore={onUpdateChore}
                            onAddChore={onAddChore}
                            onResetChores={onResetChores}
                            onDeleteChore={onDeleteChore}
                            onToggleChorePin={onToggleChorePin}
                            cameraPermissionEnabled={cameraPermissionEnabled}
                            setCameraPermissionEnabled={setCameraPermissionEnabled}
                            galleryPermissionEnabled={galleryPermissionEnabled}
                            setGalleryPermissionEnabled={setGalleryPermissionEnabled}
                            isNightActive={isNightActive}
                            isDailyFlowPinned={isDailyFlowPinned}
                            onToggleDailyFlowPin={onToggleDailyFlowPin}
                            isWeeklyFlowPinned={isWeeklyFlowPinned}
                            onToggleWeeklyFlowPin={onToggleWeeklyFlowPin}
                            householdCircumstances={householdCircumstances}
                            initialFrequency={initialChoreFrequency}
                            showTitleHeader={false}
                          />
                        </CollapsibleSection>
                      </div>
                    );
                  }

                  if (sectionKey === 'appointments') {
                    return (
                      <div key={sectionKey} id="worthdoing-section-appointments">
                        <CollapsibleSection
                          id="appointment-reminders"
                          title="Appointment Reminders"
                          description="Gentle preparation timelines, departure buffers, and checklist reminders for upcoming appointments."
                          icon={Bell}
                          iconColor="text-amber-600"
                          isFavorited={isToolFavorited('appointment-reminders')}
                          onToggleFavorite={() => toggleToolFavorite('appointment-reminders')}
                          onMoveUp={() => moveWorthDoingSectionUp(index)}
                          onMoveDown={() => moveWorthDoingSectionDown(index)}
                          isMoveUpDisabled={index === 0}
                          isMoveDownDisabled={index === worthDoingOrder.length - 1}
                          isNightActive={isNightActive}
                          appTone={appTone}
                          defaultExpanded={true}
                          noOuterBox={true}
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
                        </CollapsibleSection>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            )}

            {activeSubTab === 'routines' && (
              <RoutinesView
                routines={routines}
                onToggleRoutineStep={onToggleRoutineStep}
                onToggleRoutinePin={onToggleRoutinePin}
                onToggleRoutineEnabled={onToggleRoutineEnabled}
                onUpdateRoutineTime={onUpdateRoutineTime}
                onUpdateRoutineSteps={onUpdateRoutineSteps}
                onAddRoutine={onAddRoutine}
                onDeleteRoutine={onDeleteRoutine}
                onUpdateRoutine={onUpdateRoutine}
                onReorderRoutines={onReorderRoutines}
                onNavigateToSettingsSubTab={onNavigateToSettingsSubTab}
                appTone={appTone}
                isNightActive={isNightActive}
                householdReferenceInfo={householdReferenceInfo}
                householdCircumstances={householdCircumstances}
              />
            )}

            {activeSubTab === 'feelings' && (
              <div className="space-y-6">
                <div className="space-y-6 flex flex-col">
                  {/* Gentle Communication Tool */}
                  <div style={{ order: feelingsCardOrder.indexOf('gentle-communication') }} id="feelings-card-gentle-communication">
                    <GentleCommunicationTool
                      isNightActive={isNightActive}
                      appTone={appTone}
                      gentleCommSettings={gentleCommSettings}
                      onUpdateSettings={onUpdateGentleCommSettings}
                      gentleCommLogs={gentleCommLogs}
                      onAddLog={onAddGentleCommLog}
                      onNavigateToSettingsSubTab={onNavigateToSettingsSubTab}
                      isPinned={isGentleCommPinned}
                      onTogglePin={onToggleGentleCommPin}
                      reorderControls={getFeelingsReorderControls('gentle-communication')}
                    />
                  </div>

                  {/* Body Basics Check-In Component */}
                  {dailyWellnessLog && onUpdateWellnessLog && (
                    <div style={{ order: feelingsCardOrder.indexOf('body-basics') }} id="feelings-card-body-basics">
                      <BodyBasicsCheckIn
                        isNightActive={isNightActive}
                        appTone={appTone}
                        dailyWellnessLog={dailyWellnessLog}
                        onUpdateWellnessLog={onUpdateWellnessLog}
                        isPinned={isBodyBasicsPinned}
                        onTogglePin={onToggleBodyBasicsPin}
                        onAddPlannerTask={onAddPlannerTask}
                        reorderControls={getFeelingsReorderControls('body-basics')}
                      />
                    </div>
                  )}

                  {/* Body Scan Walkthrough Tool */}
                  <div style={{ order: feelingsCardOrder.indexOf('body-scan') }} id="feelings-card-body-scan">
                    <BodyScanTool
                      isNightActive={isNightActive}
                      appTone={appTone}
                      isPinned={isBodyScanPinned}
                      onTogglePin={onToggleBodyScanPin}
                      reorderControls={getFeelingsReorderControls('body-scan')}
                    />
                  </div>

                  {/* Daily Mind Check-In Section */}
                  <div
                    style={{ order: feelingsCardOrder.indexOf('daily-mind') }}
                    id="feelings-card-daily-mind"
                  >
                    <CollapsibleSection
                      id="daily-mind"
                      title="Daily Mind Check-In"
                      description="A simple log of how you are navigating your focus & physical state right now."
                      isFavorited={isFeelingsTabPinned}
                      onToggleFavorite={onToggleFeelingsPin}
                      extraControls={getFeelingsReorderControls('daily-mind')}
                      isNightActive={isNightActive}
                      appTone={appTone}
                      noOuterBox={true}
                    >
                    <div
                      className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors relative ${
                        isNightActive ? 'bg-[#1a0e0c] border-[#2d1e1b]' : 'bg-[#fffcf7] border-[#edeae1] shadow-3xs'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-2xl ${
                          isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-amber-50 text-amber-700'
                        }`}>
                          <Smile size={20} />
                        </div>
                        <div>
                          <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                            Daily Mind Check-In
                          </h4>
                          <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                            A simple log of how you are navigating your focus & physical state right now.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                        <button
                          onClick={() => setShowMoodCheckInModal(true)}
                          className="px-5 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/50 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-3xs"
                          id="btn-mymind-mood-checkin-trigger"
                        >
                          <Smile size={14} />
                          <span>Check In Mood</span>
                        </button>
                      </div>
                    </div>
                    </CollapsibleSection>
                  </div>
                  
                  {/* Mood Check-In (6-STEP GUIDED EMOTION REFLECTION TOOL) */}
                  <div
                    style={{ order: feelingsCardOrder.indexOf('mood-checkin') }}
                    id="feelings-card-mood-checkin"
                  >
                    <CollapsibleSection
                      id="mood-guided-reflection"
                      title="Mood Check-In — Guided Reflection"
                      description="A compassionate 6-step guided emotion reflection tool to honor your feelings without judgment."
                      extraControls={getFeelingsReorderControls('mood-checkin')}
                      isNightActive={isNightActive}
                      appTone={appTone}
                      noOuterBox={true}
                    >
                    <div
                      className={`p-5 sm:p-6 rounded-3xl border transition-colors relative ${
                        isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-xs'
                      }`}
                    >
                  
                  {/* Step Progress Indicator */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between max-w-sm mx-auto px-1">
                      {[1, 2, 3, 4, 5, 6].map((stepNum) => {
                        const isCompleted = stepNum < reflectionStep;
                        const isActive = stepNum === reflectionStep;
                        const isClickable = stepNum <= maxStepReached;

                        return (
                          <div key={stepNum} className="flex items-center flex-1 last:flex-initial">
                            <button
                              onClick={() => {
                                if (isClickable) {
                                  setReflectionStep(stepNum as any);
                                }
                              }}
                              disabled={!isClickable}
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold transition-all relative z-10 ${
                                isActive
                                  ? 'bg-[#c27052] text-white ring-4 ring-[#fff5f0] dark:ring-[#3a201d]'
                                  : isCompleted
                                  ? 'bg-[#8ba88f] text-white hover:bg-[#6b846f]'
                                  : 'bg-[#f1ede4] dark:bg-[#2d1e1b] text-[#aba595] cursor-not-allowed'
                              } ${isClickable && !isActive ? 'cursor-pointer hover:scale-110' : ''}`}
                              title={`Step ${stepNum}`}
                              id={`feelings-step-dot-${stepNum}`}
                            >
                              {stepNum}
                            </button>
                            {stepNum < 6 && (
                              <div className="flex-1 h-0.5 mx-1 relative bg-[#f1ede4] dark:bg-[#2d1e1b]">
                                <div
                                  className="absolute left-0 top-0 h-full bg-[#8ba88f] transition-all duration-300"
                                  style={{ width: isCompleted ? '100%' : '0%' }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="text-center">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}`}>
                        {reflectionStep === 1 && "Step 1: Notice Your State"}
                        {reflectionStep === 2 && "Step 2: Look Deeper"}
                        {reflectionStep === 3 && "Step 3: Identify Needs"}
                        {reflectionStep === 4 && "Step 4: Make Sense"}
                        {reflectionStep === 5 && "Step 5: Respond Gently"}
                        {reflectionStep === 6 && "Step 6: Reflection Summary"}
                      </span>
                    </div>
                  </div>

                  {/* ACTIVE FORM STEP CONTENT */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={reflectionStep}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-4"
                    >
                      
                      {/* STEP 1: NOTICE */}
                      {reflectionStep === 1 && (
                        <div className="space-y-5" id="reflection-step-1">
                          <div className="space-y-1">
                            <h3 className={`text-sm font-bold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                              Notice: What states are you experiencing right now?
                            </h3>
                            <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Our minds navigate different modes of safety and engagement. Select all states present right now. (Select at least 1)
                            </p>
                          </div>

                          <div className="space-y-6">
                            {Object.entries(STEP_1_CATEGORIES).map(([catKey, category]) => (
                              <div key={catKey} className="space-y-2">
                                <div className="space-y-0.5">
                                  <span className={`text-xs font-extrabold ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                                    {category.title}
                                  </span>
                                  <p className={`text-[10px] ${isNightActive ? 'text-[#a89284]' : 'text-[#aba595]'}`}>
                                    {category.subtitle}
                                  </p>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {category.items.map((item) => {
                                    const isSelected = selectedStates.includes(item.name);
                                    return (
                                      <button
                                        key={item.name}
                                        onClick={() => handleToggleState(item.name)}
                                        className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                                          isSelected
                                            ? (isNightActive 
                                                ? 'bg-[#32201d] border-[#e6855e] text-[#f4e2c6]' 
                                                : 'bg-[#fff5f0] border-[#c27052] text-[#2c3e2b]')
                                            : (isNightActive 
                                                ? 'bg-[#251816]/30 border-[#2d1e1b] text-[#a89284] hover:border-[#3a2825]' 
                                                : 'bg-[#fbfaf5]/50 border-[#ede9dc]/60 text-[#7e8c7d] hover:border-[#ede9dc]')
                                        }`}
                                        id={`state-chip-${item.name.toLowerCase()}`}
                                      >
                                        <div className="flex items-center justify-between w-full mb-1">
                                          <span className="text-xs font-bold">{item.name}</span>
                                          {isSelected && <Check size={12} className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'} />}
                                        </div>
                                        <span className={`text-[9.5px] leading-normal opacity-90`}>
                                          {item.desc}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="flex justify-end pt-2 border-t border-[#f7f5f0]/30">
                            <button
                              disabled={selectedStates.length === 0}
                              onClick={() => setReflectionStep(2)}
                              className={`px-5 py-2 text-xs font-bold rounded-full flex items-center gap-1 transition-all ${
                                selectedStates.length > 0
                                  ? 'bg-[#8ba88f] hover:bg-[#6b846f] text-white cursor-pointer'
                                  : 'bg-[#f1ede4] dark:bg-[#2d1e1b] text-[#aba595] cursor-not-allowed'
                              }`}
                              id="btn-step-1-next"
                            >
                              <span>Look Deeper</span>
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 2: LOOK DEEPER */}
                      {reflectionStep === 2 && (
                        <div className="space-y-5" id="reflection-step-2">
                          <div className="space-y-1">
                            <h3 className={`text-sm font-bold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                              Look Deeper: What core feelings lie underneath?
                            </h3>
                            <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Often, our defensive or protective states shield softer, tender feelings. Select any that resonate, or write your own.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {STEP_2_FEELINGS.map((item) => {
                              const isSelected = selectedFeelings.includes(item.name);
                              return (
                                <button
                                  key={item.name}
                                  onClick={() => handleToggleFeeling(item.name)}
                                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                                    isSelected
                                      ? (isNightActive 
                                          ? 'bg-[#32201d] border-[#e6855e] text-[#f4e2c6]' 
                                          : 'bg-[#fff5f0] border-[#c27052] text-[#2c3e2b]')
                                      : (isNightActive 
                                          ? 'bg-[#251816]/30 border-[#2d1e1b] text-[#a89284] hover:border-[#3a2825]' 
                                          : 'bg-[#fbfaf5]/50 border-[#ede9dc]/60 text-[#7e8c7d] hover:border-[#ede9dc]')
                                  }`}
                                  id={`feeling-chip-${item.name.toLowerCase()}`}
                                >
                                  <div className="flex items-center justify-between w-full mb-1">
                                    <span className="text-xs font-bold">{item.name}</span>
                                    {isSelected && <Check size={12} className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'} />}
                                  </div>
                                  <span className="text-[9.5px] leading-normal opacity-90">{item.desc}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Free text field */}
                          <div className="space-y-1">
                            <label className={`text-[10px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Anything else underneath? (Optional)
                            </label>
                            <textarea
                              value={feelingNotes}
                              onChange={(e) => setFeelingNotes(e.target.value)}
                              placeholder="Write about other feelings, sensations, or thoughts..."
                              rows={2}
                              className={`w-full p-3 rounded-2xl text-xs border focus:outline-hidden focus:border-[#c27052] transition-colors leading-relaxed ${
                                isNightActive ? 'bg-[#120a08]/50 border-[#2d1e1b] text-[#f4e2c6] placeholder-[#7c6359]' : 'bg-white border-[#f1ede4] text-[#2c3e2b] placeholder-[#aba595]'
                              }`}
                              id="feeling-freetext"
                            />
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[#f7f5f0]/30">
                            <button
                              onClick={() => setReflectionStep(1)}
                              className={`px-4 py-2 text-xs font-bold rounded-full flex items-center gap-1 border transition-colors cursor-pointer ${
                                isNightActive ? 'border-[#2d1e1b] text-[#a89284] hover:bg-[#251816]' : 'border-[#f1ede4] text-[#7e8c7d] hover:bg-[#fbfaf5]'
                              }`}
                              id="btn-step-2-back"
                            >
                              <ChevronLeft size={14} />
                              <span>Back</span>
                            </button>
                            <button
                              onClick={() => setReflectionStep(3)}
                              className="px-5 py-2 text-xs font-bold rounded-full flex items-center gap-1 bg-[#8ba88f] hover:bg-[#6b846f] text-white cursor-pointer transition-all"
                              id="btn-step-2-next"
                            >
                              <span>Identify Needs</span>
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 3: IDENTIFY NEED */}
                      {reflectionStep === 3 && (
                        <div className="space-y-5" id="reflection-step-3">
                          <div className="space-y-1">
                            <h3 className={`text-sm font-bold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                              Identify Need: What would help support you right now?
                            </h3>
                            <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Every difficult feeling holds an unfulfilled need trying to communicate. What do you need most right now?
                            </p>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {STEP_3_NEEDS.map((item) => {
                              const isSelected = selectedNeeds.includes(item.name);
                              return (
                                <button
                                  key={item.name}
                                  onClick={() => handleToggleNeed(item.name)}
                                  className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                                    isSelected
                                      ? (isNightActive 
                                          ? 'bg-[#32201d] border-[#e6855e] text-[#f4e2c6]' 
                                          : 'bg-[#fff5f0] border-[#c27052] text-[#2c3e2b]')
                                      : (isNightActive 
                                          ? 'bg-[#251816]/30 border-[#2d1e1b] text-[#a89284] hover:border-[#3a2825]' 
                                          : 'bg-[#fbfaf5]/50 border-[#ede9dc]/60 text-[#7e8c7d] hover:border-[#ede9dc]')
                                  }`}
                                  id={`need-chip-${item.name.toLowerCase()}`}
                                >
                                  <div className="flex items-center justify-between w-full mb-0.5">
                                    <span className="text-[11.5px] font-bold">{item.name}</span>
                                    {isSelected && <Check size={10} className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'} />}
                                  </div>
                                  <span className="text-[8.5px] leading-tight opacity-80">{item.desc}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Free text field */}
                          <div className="space-y-1">
                            <label className={`text-[10px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Describe what else would help (Optional)
                            </label>
                            <textarea
                              value={needNotes}
                              onChange={(e) => setNeedNotes(e.target.value)}
                              placeholder="Write about what kind of space, comforting words, or active safety you need..."
                              rows={2}
                              className={`w-full p-3 rounded-2xl text-xs border focus:outline-hidden focus:border-[#c27052] transition-colors leading-relaxed ${
                                isNightActive ? 'bg-[#120a08]/50 border-[#2d1e1b] text-[#f4e2c6] placeholder-[#7c6359]' : 'bg-white border-[#f1ede4] text-[#2c3e2b] placeholder-[#aba595]'
                              }`}
                              id="need-freetext"
                            />
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[#f7f5f0]/30">
                            <button
                              onClick={() => setReflectionStep(2)}
                              className={`px-4 py-2 text-xs font-bold rounded-full flex items-center gap-1 border transition-colors cursor-pointer ${
                                isNightActive ? 'border-[#2d1e1b] text-[#a89284] hover:bg-[#251816]' : 'border-[#f1ede4] text-[#7e8c7d] hover:bg-[#fbfaf5]'
                              }`}
                              id="btn-step-3-back"
                            >
                              <ChevronLeft size={14} />
                              <span>Back</span>
                            </button>
                            <button
                              onClick={() => setReflectionStep(4)}
                              className="px-5 py-2 text-xs font-bold rounded-full flex items-center gap-1 bg-[#8ba88f] hover:bg-[#6b846f] text-white cursor-pointer transition-all"
                              id="btn-step-3-next"
                            >
                              <span>Make Sense</span>
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 4: MAKE SENSE */}
                      {reflectionStep === 4 && (
                        <div className="space-y-5" id="reflection-step-4">
                          <div className="space-y-1">
                            <h3 className={`text-sm font-bold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                              Make Sense: Honoring Your Response
                            </h3>
                            <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Why does this response make sense given what you've been through, what matters to you, and what you've experienced?
                            </p>
                          </div>

                          <div className="space-y-1">
                            <textarea
                              value={senseReflection}
                              onChange={(e) => setSenseReflection(e.target.value)}
                              placeholder="It makes sense that I feel this way because..."
                              rows={4}
                              className={`w-full p-4 rounded-2xl text-xs border focus:outline-hidden focus:border-[#c27052] transition-colors leading-relaxed ${
                                isNightActive ? 'bg-[#120a08]/50 border-[#2d1e1b] text-[#f4e2c6] placeholder-[#7c6359]' : 'bg-white border-[#f1ede4] text-[#2c3e2b] placeholder-[#aba595]'
                              }`}
                              autoFocus
                              id="sense-freetext"
                            />
                          </div>

                          {/* Soothing Reminder Box */}
                          <div className={`p-4 rounded-2xl text-xs leading-relaxed space-y-1 transition-colors ${
                            isNightActive ? 'bg-[#251816]/50 text-[#e3ccb8]' : 'bg-[#fff5f0]/70 text-[#2c3e2b]'
                          }`}>
                            <span className="font-extrabold text-[#c27052] block text-[10px] uppercase tracking-wider">A Gentle Reminder</span>
                            <p className="opacity-95">
                              All states have a purpose. Even the ones that feel uncomfortable are trying to protect something important. You are not broken. You are responding to something that matters.
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[#f7f5f0]/30">
                            <button
                              onClick={() => setReflectionStep(3)}
                              className={`px-4 py-2 text-xs font-bold rounded-full flex items-center gap-1 border transition-colors cursor-pointer ${
                                isNightActive ? 'border-[#2d1e1b] text-[#a89284] hover:bg-[#251816]' : 'border-[#f1ede4] text-[#7e8c7d] hover:bg-[#fbfaf5]'
                              }`}
                              id="btn-step-4-back"
                            >
                              <ChevronLeft size={14} />
                              <span>Back</span>
                            </button>
                            <button
                              onClick={() => setReflectionStep(5)}
                              className="px-5 py-2 text-xs font-bold rounded-full flex items-center gap-1 bg-[#8ba88f] hover:bg-[#6b846f] text-white cursor-pointer transition-all"
                              id="btn-step-4-next"
                            >
                              <span>Choose Responses</span>
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 5: RESPOND */}
                      {reflectionStep === 5 && (
                        <div className="space-y-5" id="reflection-step-5">
                          <div className="space-y-1">
                            <h3 className={`text-sm font-bold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                              Respond: Supporting yourself moving forward
                            </h3>
                            <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              What gentle, supportive actions would feel nurturing for your nervous system right now?
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {(() => {
                              const isShutDownSelected = selectedStates.some(state => 
                                ['Foggy', 'Frozen', 'Detached', 'Exhausted', 'Heavy', 'Hopeless', 'Withdrawn', 'Slowed down', 'Numb'].includes(state)
                              );
                              const responsesList = isShutDownSelected 
                                ? [...STEP_5_RESPONSES, "Try a gentle option from the Spark Menu"]
                                : STEP_5_RESPONSES;

                              return responsesList.map((option) => {
                                const isSelected = selectedResponses.includes(option);
                                const isSparkOption = option === "Try a gentle option from the Spark Menu";

                                return (
                                  <button
                                    key={option}
                                    onClick={() => {
                                      handleToggleResponse(option);
                                      if (isSparkOption) {
                                        onOpenSparkMenu?.();
                                      }
                                    }}
                                    className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                                      isSelected
                                        ? (isNightActive 
                                            ? 'bg-[#32201d] border-[#e6855e] text-[#f4e2c6]' 
                                            : 'bg-[#fff5f0] border-[#c27052] text-[#2c3e2b]')
                                        : (isNightActive 
                                            ? (isSparkOption ? 'bg-[#c27052]/10 border-[#c27052]/30 text-[#e6855e] hover:border-[#e6855e]' : 'bg-[#251816]/30 border-[#2d1e1b] text-[#a89284] hover:border-[#3a2825]')
                                            : (isSparkOption ? 'bg-[#fff5f0]/50 border-[#c27052]/30 text-[#c27052] hover:border-[#c27052]' : 'bg-[#fbfaf5]/50 border-[#ede9dc]/60 text-[#7e8c7d] hover:border-[#ede9dc]')
                                          )
                                    }`}
                                    id={`response-chip-${option.toLowerCase().replace(/ /g, '-').replace(/[\u2728]/g, '')}`}
                                  >
                                    <span className="text-xs font-bold">{option}</span>
                                    {isSelected && <Check size={12} className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'} />}
                                  </button>
                                );
                              });
                            })()}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-[#f7f5f0]/30">
                            <button
                              onClick={() => setReflectionStep(4)}
                              className={`px-4 py-2 text-xs font-bold rounded-full flex items-center gap-1 border transition-colors cursor-pointer ${
                                isNightActive ? 'border-[#2d1e1b] text-[#a89284] hover:bg-[#251816]' : 'border-[#f1ede4] text-[#7e8c7d] hover:bg-[#fbfaf5]'
                              }`}
                              id="btn-step-5-back"
                            >
                              <ChevronLeft size={14} />
                              <span>Back</span>
                            </button>
                            <button
                              onClick={handleSaveAndComplete}
                              className="px-6 py-2.5 text-xs font-extrabold rounded-full flex items-center gap-1.5 bg-[#8ba88f] hover:bg-[#6b846f] text-white cursor-pointer transition-all shadow-3xs"
                              id="btn-save-reflection"
                            >
                              <Check size={14} className="stroke-[3px]" />
                              <span>Complete & Save Reflection</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 6: SUMMARY */}
                      {reflectionStep === 6 && (
                        <div className="space-y-5" id="reflection-step-6">
                          
                          {/* Closing Soothing Header */}
                          <div className={`p-4 rounded-2xl text-center space-y-1 transition-colors ${
                            isNightActive ? 'bg-[#251816]/50 text-[#e3ccb8]' : 'bg-[#fff5f0]/70 text-[#2c3e2b]'
                          }`}>
                            <Heart size={20} className="text-[#c27052] mx-auto animate-pulse" />
                            <h4 className="text-sm font-extrabold text-[#c27052]">Reflection Completed</h4>
                            <p className="text-[11px] opacity-95">
                              Thank you for taking this moment to honor yourself.
                            </p>
                          </div>

                          {/* Print summary layout */}
                          <div className={`p-4 rounded-2xl border text-xs space-y-3.5 leading-relaxed transition-colors ${
                            isNightActive ? 'bg-[#120a08]/60 border-[#2d1e1b] text-[#f4e2c6]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                          }`}>
                            <div className="border-b border-[#f1ede4]/40 pb-1.5 flex justify-between items-center text-[10px] text-[#aba595] font-semibold">
                              <span>YOUR REFLECTION SUMMARY</span>
                              <span>{new Date().toLocaleDateString()}</span>
                            </div>

                            <div className="space-y-1">
                              <span className="font-extrabold text-[#c27052] text-[10px] uppercase tracking-wider block">1. Noticed States</span>
                              <div className="flex flex-wrap gap-1">
                                {selectedStates.map(s => (
                                  <span key={s} className="px-2 py-0.5 rounded-full bg-[#8ba88f]/10 text-[#8ba88f] font-bold text-[9.5px]">
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="font-extrabold text-[#c27052] text-[10px] uppercase tracking-wider block">2. Core Underlying Feelings</span>
                              <div className="flex flex-wrap gap-1">
                                {selectedFeelings.map(f => (
                                  <span key={f} className="px-2 py-0.5 rounded-full bg-[#c27052]/10 text-[#c27052] font-bold text-[9.5px]">
                                    {f}
                                  </span>
                                ))}
                                {feelingNotes && <span className="italic block mt-1 text-[10.5px]">"{feelingNotes}"</span>}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="font-extrabold text-[#c27052] text-[10px] uppercase tracking-wider block">3. Identified Needs</span>
                              <div className="flex flex-wrap gap-1">
                                {selectedNeeds.map(n => (
                                  <span key={n} className="px-2 py-0.5 rounded-full bg-amber-600/10 text-amber-600 font-bold text-[9.5px]">
                                    {n}
                                  </span>
                                ))}
                                {needNotes && <span className="italic block mt-1 text-[10.5px]">"{needNotes}"</span>}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="font-extrabold text-[#c27052] text-[10px] uppercase tracking-wider block">4. Make Sense Reflection</span>
                              <p className="italic text-[11px] leading-relaxed">
                                {senseReflection ? `"${senseReflection}"` : 'No written notes.'}
                              </p>
                            </div>

                            <div className="space-y-1">
                              <span className="font-extrabold text-[#c27052] text-[10px] uppercase tracking-wider block">5. Selected Response Actions</span>
                              <ul className="list-disc list-inside space-y-0.5 pl-1">
                                {selectedResponses.map(r => (
                                  <li key={r} className="font-semibold text-[10.5px]">{r}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Export & Action Buttons */}
                          <div className="flex flex-wrap gap-2 justify-center">
                            <button
                              onClick={handleCopyText}
                              className={`px-4 py-2 rounded-full text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-all ${
                                copiedSuccess
                                  ? 'bg-[#dbf3e1] border-[#8ba88f] text-[#2c3e2b]'
                                  : isNightActive 
                                  ? 'border-[#2d1e1b] text-[#f4e2c6] hover:bg-[#251816]' 
                                  : 'border-[#f1ede4] text-[#2c3e2b] hover:bg-[#fbfaf5]'
                              }`}
                              id="btn-copy-reflection"
                            >
                              <Copy size={13} />
                              <span>{copiedSuccess ? 'Copied!' : 'Copy Reflection'}</span>
                            </button>
                            <button
                              onClick={handleDownloadFile}
                              className={`px-4 py-2 rounded-full text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-all ${
                                isNightActive 
                                  ? 'border-[#2d1e1b] text-[#f4e2c6] hover:bg-[#251816]' 
                                  : 'border-[#f1ede4] text-[#2c3e2b] hover:bg-[#fbfaf5]'
                              }`}
                              id="btn-download-reflection"
                            >
                              <Download size={13} />
                              <span>Download .txt</span>
                            </button>
                            <button
                              onClick={handleResetReflection}
                              className="px-5 py-2 rounded-full text-xs font-extrabold bg-[#8ba88f] text-white hover:bg-[#6b846f] cursor-pointer transition-all flex items-center gap-1.5 shadow-3xs"
                              id="btn-start-over-reflection"
                            >
                              <RefreshCw size={13} />
                              <span>Start New Reflection</span>
                            </button>
                          </div>

                          {/* Closing Affirming Reminder */}
                          <div className={`p-4 rounded-2xl text-center text-[10.5px] italic leading-relaxed ${
                            isNightActive ? 'bg-[#2a1d1b] text-[#f4e2c6]' : 'bg-[#fbfaf5] text-[#7e8c7d]'
                          }`}>
                            "There are no bad feelings. Every emotion and state is information. You are not too much. You are human."
                          </div>

                          {/* Unobtrusive support/crisis info line */}
                          <div className="text-center pt-1.5 pb-1">
                            <p className={`text-[10.5px] leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              If these feelings feel like too much to carry alone, support is available —{' '}
                              <button
                                onClick={() => onNavigateToSettingsSubTab?.('info')}
                                className="underline hover:text-[#c27052] font-semibold cursor-pointer"
                                style={{ background: 'none', border: 'none', padding: 0 }}
                                id="btn-reflection-crisis-link"
                              >
                                see Crisis Resources in Settings.
                              </button>
                            </p>
                          </div>
                        </div>
                      )}

                    </motion.div>
                  </AnimatePresence>
                </div>
                </CollapsibleSection>
              </div>
            </div>

                {/* HISTORICAL REFLECTION LOGS (PLAIN AND COMFORTING) */}
                {pastReflections.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2">
                      <Clock size={13} className={isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'} />
                      <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                        isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                      }`}>
                        Your Previous Reflection Logs:
                      </span>
                    </div>

                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {pastReflections.slice().reverse().map((chk) => (
                        <div
                          key={chk.id}
                          className={`p-4 rounded-2xl border text-xs space-y-2.5 transition-colors ${
                            isNightActive 
                              ? 'bg-[#120a08]/50 border-[#2d1e1b] text-[#f4e2c6]' 
                              : 'bg-white border-[#f1ede4]/60 text-[#2c3e2b] shadow-3xs'
                          }`}
                        >
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-extrabold text-[#c27052] flex items-center gap-1">
                              <Heart size={11} className="text-[#c27052]" />
                              {chk.isReflection ? 'Guided Reflection' : 'Quick Check-in'}
                            </span>
                            <span className={`font-mono ${isNightActive ? 'text-[#7c6359]' : 'text-[#aba595]'}`}>
                              {new Date(chk.timestamp).toLocaleDateString()} at {new Date(chk.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          {chk.states && chk.states.length > 0 && (
                            <div className="space-y-1">
                              <span className={`text-[9.5px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#7c6359]' : 'text-[#aba595]'}`}>
                                States Logged:
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {chk.states.map(s => (
                                  <span key={s} className="px-2 py-0.5 rounded-full bg-[#8ba88f]/10 text-[#8ba88f] text-[9.5px] font-bold">
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {chk.feelings && chk.feelings.length > 0 && (
                            <div className="space-y-1">
                              <span className={`text-[9.5px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#7c6359]' : 'text-[#aba595]'}`}>
                                Underlying Feelings:
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {chk.feelings.map(f => (
                                  <span key={f} className="px-2 py-0.5 rounded-full bg-[#c27052]/10 text-[#c27052] text-[9.5px] font-bold">
                                    {f}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {chk.needs && chk.needs.length > 0 && (
                            <div className="space-y-1">
                              <span className={`text-[9.5px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#7c6359]' : 'text-[#aba595]'}`}>
                                Needs Identified:
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {chk.needs.map(n => (
                                  <span key={n} className="px-2 py-0.5 rounded-full bg-amber-600/10 text-amber-600 text-[9.5px] font-bold">
                                    {n}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {chk.senseReflection && (
                            <div className="space-y-1 pt-1 border-t border-[#f7f5f0]/10">
                              <span className={`text-[9.5px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#7c6359]' : 'text-[#aba595]'}`}>
                                Making Sense:
                              </span>
                              <p className="italic leading-relaxed text-[10.5px]">"{chk.senseReflection}"</p>
                            </div>
                          )}

                          {chk.responseOptions && chk.responseOptions.length > 0 && (
                            <div className="space-y-1">
                              <span className={`text-[9.5px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#7c6359]' : 'text-[#aba595]'}`}>
                                Gentle Response Commitments:
                              </span>
                              <p className="text-[10.5px] font-semibold leading-relaxed">
                                {chk.responseOptions.join(', ')}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 mt-6 border-t border-[#edeae1] dark:border-[#2d1e1b] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#7e8c7d] dark:text-[#a89284]">Looking for your logged feelings, mood check-ins & communication scripts?</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigateToSettingsSubTab?.('data', 'mood_feelings')}
                      className="px-3.5 py-1.5 bg-[#8ba88f]/10 hover:bg-[#8ba88f]/20 text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border border-[#8ba88f]/30"
                      id="btn-link-my-mood-history"
                    >
                      <Heart size={13} className="text-[#8ba88f]" />
                      <span>My Mood History &rarr;</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateToSettingsSubTab?.('data', 'communication')}
                      className="px-3.5 py-1.5 bg-[#8ba88f]/10 hover:bg-[#8ba88f]/20 text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border border-[#8ba88f]/30"
                      id="btn-link-my-communication-history"
                    >
                      <MessageSquare size={13} className="text-[#8ba88f]" />
                      <span>My Communication History &rarr;</span>
                    </button>
                  </div>
                </div>

              </div>
            )}

            {activeSubTab === 'toolkit' && (
              <ToolkitModule
                chores={chores}
                todaysTasks={todaysTasks}
                isNightActive={isNightActive}
                householdCircumstances={householdCircumstances}
                onUpdateHouseholdCircumstances={onUpdateHouseholdCircumstances}
                onOpenHouseholdSetup={onOpenHouseholdSetup}
                onAddPlannerTask={onAddPlannerTask}
                onAddChore={onAddChore}
                onNavigateToSettingsSubTab={onNavigateToSettingsSubTab}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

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
                      if (onAddMoodCheckIn) {
                        onAddMoodCheckIn({
                          id: String(Date.now()),
                          vibe: item.value,
                          rating: 5,
                          timestamp: new Date().toISOString(),
                          notes: item.desc
                        });
                      }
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

