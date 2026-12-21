import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MemoryItem, 
  AppTone, 
  Chore, 
  ChoreFrequency, 
  Routine, 
  RoutineId, 
  RoutineStep, 
  MoodCheckIn, 
  PlannerTask, 
  GentleCommunicationSettings, 
  GentleCommunicationLog, 
  HouseholdCircumstances,
  HouseholdReferenceInfo 
} from '../types';
import { 
  Anchor, 
  Brain, 
  Calendar, 
  PauseCircle, 
  MessageSquare, 
  Sparkles, 
  Moon, 
  Heart, 
  Layers, 
  Check, 
  ChevronUp, 
  ChevronDown, 
  CheckSquare, 
  Compass, 
  Clock, 
  Zap, 
  Smile, 
  TrendingUp, 
  Sun, 
  Bell, 
  Wrench,
  HelpCircle
} from 'lucide-react';
import { MEMORY_COPY, getToneHeartColor } from '../toneData';
import CollapsibleSection from './CollapsibleSection';
import DailyPlanner from './DailyPlanner';
import BodyBasicsCheckIn, { DailyWellnessLog } from './BodyBasicsCheckIn';
import BodyScanTool from './BodyScanTool';
import CountdownPlanner from './CountdownPlanner';
import GentleCommunicationTool from './GentleCommunicationTool';
import ToolkitModule from './ToolkitModule';
import RoutinesView from './RoutinesView';
import AppointmentReminderModule from './AppointmentReminderModule';
import { useAllFavoritedTools, toggleToolFavorite, isToolFavorited } from '../utils/sectionState';

interface MemoryScreenProps {
  memories: MemoryItem[];
  appTone: AppTone;
  onAddMemory: (text: string, source: string) => void;
  onDeleteMemory: (id: string) => void;
  onToggleMemoryPin?: (id: string) => void;
  isNightActive: boolean;
  onOpenBrainDump: (mode: 'general' | 'nighttime' | 'nightmare') => void;
  onAcknowledgeMemory?: (id: string) => void;
  onConvertMemoryToOpenLoop?: (memory: MemoryItem) => void;
  onReorderMemories?: (newMemories: MemoryItem[]) => void;
  onNavigateToSettingsSubTab?: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info', dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips') => void;
  chores?: Chore[];
  onToggleChore?: (id: string) => void;
  onUpdateChore?: (id: string, updates: Partial<Chore>) => void;
  onAddChore?: (text: string, frequency: ChoreFrequency, enableBeforeAfterPhoto?: boolean) => void;
  onResetChores?: (frequency?: ChoreFrequency) => void;
  onDeleteChore?: (id: string) => void;
  onToggleChorePin?: (id: string) => void;
  routines?: Routine[];
  onToggleRoutineStep?: (routineId: RoutineId, stepId: string) => void;
  onToggleRoutinePin?: (id: RoutineId) => void;
  onToggleRoutineEnabled?: (routineId: RoutineId) => void;
  onUpdateRoutineTime?: (routineId: RoutineId, time: string) => void;
  onUpdateRoutineSteps?: (routineId: RoutineId, steps: RoutineStep[]) => void;
  onAddRoutine?: (routine: Routine) => void;
  onDeleteRoutine?: (routineId: string) => void;
  onUpdateRoutine?: (routineId: string, updates: Partial<Routine>) => void;
  onReorderRoutines?: (newRoutines: Routine[]) => void;
  todaysTasks?: PlannerTask[];
  onUpdateTodaysTasks?: React.Dispatch<React.SetStateAction<PlannerTask[]>>;
  tomorrowsTasks?: PlannerTask[];
  onUpdateTomorrowsTasks?: React.Dispatch<React.SetStateAction<PlannerTask[]>>;
  dailyWellnessLog?: DailyWellnessLog;
  onUpdateWellnessLog?: (updates: Partial<DailyWellnessLog>) => void;
  onAddPlannerTask?: (text: string) => void;
  onStartInitiation?: (item: { id: string; text: string; isChore: boolean }) => void;
  moodCheckIns?: MoodCheckIn[];
  onAddMoodCheckIn?: (newCheckIn: MoodCheckIn) => void;
  gentleCommSettings?: GentleCommunicationSettings;
  onUpdateGentleCommSettings?: (settings: GentleCommunicationSettings) => void;
  gentleCommLogs?: GentleCommunicationLog[];
  onAddGentleCommLog?: (log: GentleCommunicationLog) => void;
  onOpenSparkMenu?: () => void;
  onOpenHouseholdSetup?: () => void;
  householdCircumstances?: HouseholdCircumstances;
  onUpdateHouseholdCircumstances?: (circumstances: HouseholdCircumstances) => void;
  householdReferenceInfo?: HouseholdReferenceInfo;
  onUpdateHouseholdReferenceInfo?: (info: HouseholdReferenceInfo) => void;
  onNavigate?: (tab: string) => void;
}

export default function MemoryScreen({ 
  memories, 
  appTone, 
  onAddMemory, 
  onDeleteMemory, 
  onToggleMemoryPin, 
  isNightActive, 
  onOpenBrainDump,
  onAcknowledgeMemory,
  onConvertMemoryToOpenLoop,
  onReorderMemories,
  chores = [],
  onToggleChore = () => {},
  onUpdateChore,
  onAddChore,
  onResetChores,
  onDeleteChore,
  onToggleChorePin,
  routines = [],
  onToggleRoutineStep = () => {},
  onToggleRoutinePin,
  onToggleRoutineEnabled,
  onUpdateRoutineTime,
  onUpdateRoutineSteps,
  onAddRoutine,
  onDeleteRoutine,
  onUpdateRoutine,
  onReorderRoutines,
  todaysTasks = [],
  onUpdateTodaysTasks = () => {},
  tomorrowsTasks = [],
  onUpdateTomorrowsTasks = () => {},
  dailyWellnessLog,
  onUpdateWellnessLog,
  onAddPlannerTask,
  onStartInitiation,
  moodCheckIns = [],
  onAddMoodCheckIn,
  gentleCommSettings,
  onUpdateGentleCommSettings,
  gentleCommLogs = [],
  onAddGentleCommLog,
  onOpenSparkMenu,
  onOpenHouseholdSetup,
  householdCircumstances,
  onUpdateHouseholdCircumstances,
  householdReferenceInfo,
  onUpdateHouseholdReferenceInfo,
  onNavigate
}: MemoryScreenProps) {
  const toneHeartColor = getToneHeartColor(appTone);
  const [focusTaskInput, setFocusTaskInput] = useState('');
  const [focusDurationInput, setFocusDurationInput] = useState(25);
  const [focusBuddyStatus, setFocusBuddyStatus] = useState<'idle' | 'running' | 'completed'>('idle');

  // Grounding prompts list for rotating grounding prompt
  const GENTLE_PROMPTS = [
    "Notice 3 things in your room that are a shade of green.",
    "Feel the physical support of your seat beneath you right now.",
    "Take one slow breath. You don't have to fix everything right this second.",
    "Drop your shoulders gently down away from your ears.",
    "Unclench your jaw and rest your tongue softly in your mouth.",
    "Place a hand on your heart or belly and feel the steady rhythm."
  ];
  const [promptIndex, setPromptIndex] = useState(0);

  // Get real-time favorited tool IDs across the application
  const favoritedToolIds = useAllFavoritedTools();

  const formatRelativeTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.round(diffMs / 60000);
    const diffHours = Math.round(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const copy = MEMORY_COPY[appTone];

  // Helper to unfavorite a tool
  const handleUnfavoriteTool = (toolId: string) => {
    toggleToolFavorite(toolId, true);
  };

  // Pinned items from collections
  const pinnedMemories = memories.filter(m => m.isPinned);
  const pinnedChores = chores.filter(c => c.isPinned);
  const pinnedRoutines = routines.filter(r => r.isPinned);

  // Total count of favorited items
  const totalFavoritedCount = favoritedToolIds.length + pinnedMemories.length + pinnedChores.length + pinnedRoutines.length;

  // Section order for the Anchors tab (Mind Dump and Your Anchors)
  const ALL_ANCHOR_SECTIONS = ['mind-dump', 'your-anchors'];
  const [anchorsSectionOrder, setAnchorsSectionOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem('gentle_anchors_section_order');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 2 && parsed.every(k => ALL_ANCHOR_SECTIONS.includes(k))) {
          return parsed;
        }
      } catch (e) {}
    }
    return ALL_ANCHOR_SECTIONS;
  });

  useEffect(() => {
    localStorage.setItem('gentle_anchors_section_order', JSON.stringify(anchorsSectionOrder));
  }, [anchorsSectionOrder]);

  const moveAnchorSectionUp = (index: number) => {
    if (index <= 0) return;
    const updated = [...anchorsSectionOrder];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setAnchorsSectionOrder(updated);
  };

  const moveAnchorSectionDown = (index: number) => {
    if (index >= anchorsSectionOrder.length - 1) return;
    const updated = [...anchorsSectionOrder];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setAnchorsSectionOrder(updated);
  };

  const renderMindDumpSection = (index: number) => (
    <CollapsibleSection
      key="mind-dump"
      id="my-mind-mind-dump"
      title="Mind Dump"
      description="Spill late-night worries, racing thoughts, or scary nightmares unstructured onto a raw canvas."
      icon={Brain}
      iconColor={isNightActive ? "text-[#e6855e]" : "text-[#c27052]"}
      defaultExpanded={true}
      isNightActive={isNightActive}
      appTone={appTone}
      onMoveUp={() => moveAnchorSectionUp(index)}
      onMoveDown={() => moveAnchorSectionDown(index)}
      isMoveUpDisabled={index === 0}
      isMoveDownDisabled={index === anchorsSectionOrder.length - 1}
    >
      <div className="space-y-3.5 pt-1" id="memory-brain-dump-launcher">
        <div className="space-y-1">
          <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
            Overloaded? Do a Mind Dump
          </h4>
          <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7c6359]'}`}>
            Spill late-night worries, racing thoughts, or scary nightmares unstructured onto a raw canvas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onOpenBrainDump('general')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border shadow-3xs ${
              isNightActive
                ? 'bg-[#1c291e] border-[#293c2c] text-[#8ba88f] hover:bg-[#26382a]'
                : 'bg-[#eef5f0] border-[#d8e8dc] text-[#3d6549] hover:bg-[#e2eee5]'
            }`}
            id="btn-launch-dump-general"
          >
            <Brain size={13} />
            <span>General Dump</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenBrainDump('nighttime')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border shadow-3xs ${
              isNightActive
                ? 'bg-[#251829] border-[#39223e] text-[#c29fe3] hover:bg-[#322038]'
                : 'bg-[#f6f2fc] border-[#e8ddf7] text-[#6e4ea8] hover:bg-[#ede5f8]'
            }`}
            id="btn-launch-dump-nighttime"
          >
            <Moon size={13} />
            <span>Nighttime Notes</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenBrainDump('nightmare')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border shadow-3xs ${
              isNightActive
                ? 'bg-[#291714] border-[#3e221d] text-[#e87f65] hover:bg-[#361e1a]'
                : 'bg-[#fdf2ee] border-[#fcded5] text-[#b94a30] hover:bg-[#fbe5dc]'
            }`}
            id="btn-launch-dump-nightmare"
          >
            <Sparkles size={13} />
            <span>Nightmare Release</span>
          </button>
        </div>
      </div>
    </CollapsibleSection>
  );

  const renderYourAnchorsSection = (index: number) => (
    <CollapsibleSection
      key="your-anchors"
      id="my-mind-your-anchors"
      title="Your Anchors"
      description="A quiet landing space to return to what matters — whether favorited across your day or caught gently before scrolling away."
      icon={Anchor}
      iconColor={isNightActive ? "text-[#e6855e]" : "text-[#d98a6c]"}
      defaultExpanded={true}
      isNightActive={isNightActive}
      appTone={appTone}
      onMoveUp={() => moveAnchorSectionUp(index)}
      onMoveDown={() => moveAnchorSectionDown(index)}
      isMoveUpDisabled={index === 0}
      isMoveDownDisabled={index === anchorsSectionOrder.length - 1}
    >
      <div className="space-y-4 pt-1" id="anchors-main-section">
        {/* Header Description */}
        <div className="space-y-1">
          <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
            Return to Your Intentions & Favorites
          </h4>
          <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7c6359]'}`}>
            A quiet landing space to return to what matters — whether favorited across your day or caught gently before scrolling away.
          </p>
        </div>

        {/* Surfaced Interrupt-Logged Anchors */}
        {memories.length > 0 && (
          <div className="space-y-2.5" id="interrupt-logged-anchors-list">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold flex items-center gap-1.5 ${isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}`}>
                <PauseCircle size={14} className="text-[#d98a6c]" />
                <span>Interrupt-Logged Anchors ({memories.length})</span>
              </span>
              <span className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7c6359]'}`}>
                Saved from gentle pause prompts
              </span>
            </div>

            <div className="space-y-2.5" id="interrupt-anchors-items">
              <AnimatePresence initial={false}>
                {memories.map((item, mIdx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.2 }}
                    className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-start justify-between gap-3 shadow-2xs transition-colors ${
                      isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fcfaf7] border-[#f1ede4] hover:border-[#e2dcce]'
                    }`}
                    id={`interrupt-anchor-${item.id}`}
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-start gap-2.5">
                        <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                          isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#faece6] text-[#c27052]'
                        }`}>
                          <PauseCircle size={15} />
                        </div>
                        <p className={`text-sm sm:text-base font-semibold leading-relaxed break-words ${
                          isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                        }`}>
                          {item.text}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#7c6359] pl-8">
                        <span className="flex items-center gap-1 bg-[#f7f4ed] dark:bg-[#1f1513] px-2 py-0.5 rounded-md font-medium text-[#7c6359] dark:text-[#e3ccb8]">
                          <MessageSquare size={11} className="text-[#d98a6c]" />
                          {item.sourceApp}
                        </span>
                        <span className="flex items-center gap-1 text-[#8c7467] dark:text-[#a89284]">
                          <Calendar size={11} />
                          {formatRelativeTime(item.timestamp)}
                        </span>
                        {item.acknowledged && (
                          <span className="flex items-center gap-1 bg-[#dbf3e1] text-[#2c3e2b] px-2 py-0.5 rounded-md font-bold text-[10px]">
                            <Check size={11} />
                            Acknowledged
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-col items-center justify-end gap-2 shrink-0 border-t border-dashed border-[#edeae1]/30 pt-3 sm:pt-0 sm:border-t-0 pl-8 sm:pl-0">
                      {onReorderMemories && memories.length > 1 && (
                        <div className="flex items-center gap-0.5 border border-[#f1ede4] dark:border-[#2d1e1b] rounded-full p-0.5 bg-[#fbfaf5] dark:bg-[#120a08]">
                          <button
                            type="button"
                            onClick={() => {
                              if (mIdx === 0) return;
                              const updated = [...memories];
                              const temp = updated[mIdx];
                              updated[mIdx] = updated[mIdx - 1];
                              updated[mIdx - 1] = temp;
                              onReorderMemories(updated);
                            }}
                            disabled={mIdx === 0}
                            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                              mIdx === 0
                                ? 'opacity-20 cursor-not-allowed'
                                : 'hover:bg-[#fbf0eb] text-[#7c6359]'
                            }`}
                            title="Move anchor up"
                            aria-label="Move anchor up"
                          >
                            <ChevronUp size={12} strokeWidth={2.2} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (mIdx === memories.length - 1) return;
                              const updated = [...memories];
                              const temp = updated[mIdx];
                              updated[mIdx] = updated[mIdx + 1];
                              updated[mIdx + 1] = temp;
                              onReorderMemories(updated);
                            }}
                            disabled={mIdx === memories.length - 1}
                            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                              mIdx === memories.length - 1
                                ? 'opacity-20 cursor-not-allowed'
                                : 'hover:bg-[#fbf0eb] text-[#7c6359]'
                            }`}
                            title="Move anchor down"
                            aria-label="Move anchor down"
                          >
                            <ChevronDown size={12} strokeWidth={2.2} />
                          </button>
                        </div>
                      )}

                      {item.linkedTabId ? (
                        <span className="text-xs text-[#2c6e3b] font-bold bg-[#eef5ee] p-1.5 px-3 rounded-full border border-[#d2e4d2] flex items-center gap-1">
                          <Layers size={11} className="text-[#2c6e3b]" />
                          <span>✓ Moved to Open Loops</span>
                        </span>
                      ) : onConvertMemoryToOpenLoop ? (
                        <button
                          type="button"
                          onClick={() => onConvertMemoryToOpenLoop(item)}
                          className="text-xs text-[#2c3e2b] dark:text-[#f4e2c6] hover:text-[#c27052] font-semibold bg-[#f1ede4] dark:bg-[#2d1e1b] hover:bg-[#e6e0d2] p-1.5 px-3 rounded-full border border-[#ede9dc] dark:border-[#3a2825] transition-colors flex items-center gap-1 cursor-pointer"
                          title="Categorize & Send to Open Loops"
                        >
                          <Layers size={11} className="text-[#c27052]" />
                          <span>Move to Open Loops</span>
                        </button>
                      ) : null}

                      {!item.acknowledged && onAcknowledgeMemory && (
                        <button
                          type="button"
                          onClick={() => onAcknowledgeMemory(item.id)}
                          className="text-xs text-white font-semibold bg-[#c27052] hover:bg-[#a65d43] p-1.5 px-3 rounded-full transition-colors flex items-center gap-1 cursor-pointer shadow-3xs"
                          title="Acknowledge Anchor"
                        >
                          <Check size={11} />
                          <span>Acknowledge</span>
                        </button>
                      )}
                      {onToggleMemoryPin && (
                        <button
                          type="button"
                          onClick={() => onToggleMemoryPin(item.id)}
                          className={`p-2 rounded-full border transition-colors cursor-pointer flex items-center justify-center ${
                            item.isPinned
                              ? 'bg-[#fbf0eb] border-[#fbe5db] dark:bg-[#2d1e1b] dark:border-[#3a2825]'
                              : 'border-[#f1ede4] dark:border-[#2d1e1b] hover:bg-[#fbfaf5]'
                          }`}
                          title={item.isPinned ? "Unpin from Anchors" : "Pin to Anchors"}
                        >
                          <Heart
                            size={14}
                            style={
                              item.isPinned
                                ? { fill: toneHeartColor, color: toneHeartColor }
                                : { fill: 'none', color: '#aba595' }
                            }
                          />
                        </button>
                      )}

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onDeleteMemory(item.id)}
                        className={`text-xs font-semibold p-2 px-4 rounded-full border transition-colors flex items-center gap-1.5 justify-center cursor-pointer ${
                          isNightActive 
                            ? 'bg-[#251816] border-[#3a2825] text-[#a89284] hover:text-[#e6855e]' 
                            : 'bg-[#fbfaf5] border-[#f1ede4] hover:border-[#f3e9da] text-[#7c6359] hover:text-[#c27052]'
                        }`}
                        title="Let this go"
                        id={`btn-delete-memory-${item.id}`}
                      >
                        <Sparkles size={11} className="text-[#d98a6c]" />
                        <span>{copy.letGoBtn}</span>
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Dynamically populated favorited items feed */}
        <div className="space-y-4" id="anchors-feed-container">
          {totalFavoritedCount === 0 && memories.length === 0 ? (
            /* Gentle empty state */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`p-10 text-center rounded-3xl border border-dashed text-[#7c6359] space-y-3 ${
                isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4]'
              }`}
              id="anchors-empty-state"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
                isNightActive ? 'bg-[#2d1e1b] text-[#aba595]' : 'bg-[#fbfaf5] text-[#aba595]'
              }`}>
                <Anchor size={20} />
              </div>
              <p className={`text-sm font-semibold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                No anchors yet
              </p>
              <p className={`text-xs max-w-xs mx-auto ${isNightActive ? 'text-[#a89284]' : 'text-[#7c6359]'}`}>
                Heart any tool across the app or log an intention during gentle interrupt pauses to anchor it here.
              </p>
            </motion.div>
          ) : (
            /* Active Feed of Favorited Items */
            <div className="space-y-4">
            {/* Favorited Planner */}
            {favoritedToolIds.includes('planner') && (
              <CollapsibleSection
                id="planner"
                title="Now & Not Now Planner"
                description="Carry tasks forward peacefully across Today and Tomorrow."
                icon={CheckSquare}
                iconColor="text-[#8ba88f]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('planner')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <DailyPlanner
                  todaysTasks={todaysTasks}
                  onUpdateTodaysTasks={onUpdateTodaysTasks}
                  tomorrowsTasks={tomorrowsTasks}
                  onUpdateTomorrowsTasks={onUpdateTomorrowsTasks}
                  appTone={appTone}
                  isNightActive={isNightActive}
                  isPlannerPinned={true}
                  onTogglePlannerPin={() => handleUnfavoriteTool('planner')}
                  onStartInitiation={onStartInitiation}
                />
              </CollapsibleSection>
            )}

            {/* Favorited Focus Mode */}
            {favoritedToolIds.includes('focus-mode') && (
              <CollapsibleSection
                id="focus-mode"
                title="Focus Buddy Mode"
                description="A gentle, non-punitive focus companion with customizable timer intervals."
                icon={Clock}
                iconColor="text-[#c27052]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('focus-mode')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <div className={`p-5 rounded-3xl border space-y-4 ${
                  isNightActive ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] shadow-3xs'
                }`}>
                  <div className="space-y-1">
                    <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#fceee0]' : 'text-[#2c3e2b]'}`}>
                      Focus Companion Session
                    </h4>
                    <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7c6359]'}`}>
                      Set a gentle goal and work at your own natural pace.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      value={focusTaskInput}
                      onChange={(e) => setFocusTaskInput(e.target.value)}
                      placeholder="What single thing would you like to gently focus on?"
                      className={`w-full p-3 rounded-2xl border text-xs font-medium focus:outline-hidden ${
                        isNightActive 
                          ? 'bg-[#120a08] border-[#2d1e1b] text-[#e3ccb8] placeholder-[#7c6359]' 
                          : 'bg-[#fbfaf5] border-[#ede9dc] text-[#2c3e2b] placeholder-[#aba595]'
                      }`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        {[5, 15, 25, 45].map((mins) => (
                          <button
                            key={mins}
                            onClick={() => setFocusDurationInput(mins)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                              focusDurationInput === mins
                                ? 'bg-[#c27052] border-[#c27052] text-white'
                                : isNightActive ? 'bg-[#120a08] border-[#2d1e1b] text-[#a89284]' : 'bg-[#fbfaf5] border-[#ede9dc] text-[#7c6359]'
                            }`}
                          >
                            {mins}m
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => {
                          setFocusBuddyStatus(focusBuddyStatus === 'running' ? 'idle' : 'running');
                        }}
                        className={`px-5 py-2 text-white text-xs font-extrabold rounded-full transition-colors cursor-pointer ${
                          focusBuddyStatus === 'running' ? 'bg-[#c27052]' : 'bg-[#8ba88f]'
                        }`}
                      >
                        {focusBuddyStatus === 'running' ? 'Pause Session' : 'Start Focus Flow'}
                      </button>
                    </div>
                  </div>
                </div>
              </CollapsibleSection>
            )}

            {/* Favorited Body Basics */}
            {favoritedToolIds.includes('body-basics') && dailyWellnessLog && onUpdateWellnessLog && (
              <CollapsibleSection
                id="body-basics"
                title="Body Basics Check-In"
                description="A gentle pause to check on water, food, movement, and physical comfort."
                icon={Sun}
                iconColor="text-amber-500"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('body-basics')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <BodyBasicsCheckIn
                  isNightActive={isNightActive}
                  appTone={appTone}
                  dailyWellnessLog={dailyWellnessLog}
                  onUpdateWellnessLog={onUpdateWellnessLog}
                  isPinned={true}
                  onTogglePin={() => handleUnfavoriteTool('body-basics')}
                  onAddPlannerTask={(text) => onAddPlannerTask?.(text)}
                  showTitleHeader={false}
                />
              </CollapsibleSection>
            )}

            {/* Favorited Body Scan */}
            {favoritedToolIds.includes('body-scan') && (
              <CollapsibleSection
                id="body-scan"
                title="Body Scan Walkthrough"
                description="Step-by-step physical awareness to release tension in shoulders, jaw, and breath."
                icon={Compass}
                iconColor="text-[#8ba88f]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('body-scan')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <BodyScanTool
                  isNightActive={isNightActive}
                  appTone={appTone}
                  isPinned={true}
                  onTogglePin={() => handleUnfavoriteTool('body-scan')}
                />
              </CollapsibleSection>
            )}

            {/* Favorited Countdown Planner */}
            {favoritedToolIds.includes('countdown-planner') && (
              <CollapsibleSection
                id="countdown-planner"
                title="Countdown Planner"
                description="Visual countdowns to upcoming moments and gentle transition buffers."
                icon={Clock}
                iconColor="text-[#c27052]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('countdown-planner')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <CountdownPlanner
                  isNightActive={isNightActive}
                  appTone={appTone}
                  isPinned={true}
                  onTogglePin={() => handleUnfavoriteTool('countdown-planner')}
                />
              </CollapsibleSection>
            )}

            {/* Favorited Feelings / Daily Mind Check-In */}
            {favoritedToolIds.includes('feelings-tab') && (
              <CollapsibleSection
                id="feelings-tab"
                title="Daily Mind Check-In"
                description="A simple log of how you are navigating your focus & physical state right now."
                icon={Heart}
                iconColor="text-[#c27052]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('feelings-tab')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <div className={`p-5 rounded-3xl border space-y-4 ${
                  isNightActive ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] shadow-3xs'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#fceee0]' : 'text-[#2c3e2b]'}`}>
                        Daily Mind State
                      </h4>
                      <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7c6359]'}`}>
                        Quickly log how you are feeling right in this moment.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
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
                        }}
                        className={`p-3 rounded-2xl border text-left hover:border-[#8ba88f] transition-all cursor-pointer ${
                          isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#f1ede4]'
                        }`}
                      >
                        <span className="text-xs font-bold block">{item.value}</span>
                        <span className="text-[10px] text-[#8c7467] dark:text-[#a89284] block mt-0.5">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </CollapsibleSection>
            )}

            {/* Favorited Gentle Communication */}
            {favoritedToolIds.includes('gentle-communication') && (
              <CollapsibleSection
                id="gentle-communication"
                title="Gentle Communication Scripting"
                description="Pressure-free scripts for replying to texts, emails, and tough conversations."
                icon={MessageSquare}
                iconColor="text-[#8ba88f]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('gentle-communication')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <GentleCommunicationTool
                  isNightActive={isNightActive}
                  appTone={appTone}
                  gentleCommSettings={gentleCommSettings}
                  onUpdateSettings={onUpdateGentleCommSettings}
                  gentleCommLogs={gentleCommLogs}
                  onAddLog={onAddGentleCommLog}
                />
              </CollapsibleSection>
            )}

            {/* Favorited Routines */}
            {favoritedToolIds.includes('routines') && (
              <CollapsibleSection
                id="routines"
                title="Daily Routines"
                description="Low-demand Morning and Bedtime routines to guide your natural daily rhythm."
                icon={Compass}
                iconColor="text-[#8ba88f]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('routines')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <RoutinesView
                  routines={routines}
                  appTone={appTone}
                  isNightActive={isNightActive}
                  onToggleRoutineStep={onToggleRoutineStep}
                  onToggleRoutinePin={onToggleRoutinePin}
                  onToggleRoutineEnabled={onToggleRoutineEnabled}
                  onUpdateRoutineTime={onUpdateRoutineTime}
                  onUpdateRoutineSteps={onUpdateRoutineSteps}
                  onAddRoutine={onAddRoutine}
                  onDeleteRoutine={onDeleteRoutine}
                  onUpdateRoutine={onUpdateRoutine}
                  onReorderRoutines={onReorderRoutines}
                />
              </CollapsibleSection>
            )}

            {/* Favorited Open Loops / Tabs */}
            {favoritedToolIds.includes('tabs-widget') && (
              <CollapsibleSection
                id="tabs-widget"
                title="Open Loops"
                description="Capture loose thoughts, open browser tabs, and ideas to return to later."
                icon={Layers}
                iconColor="text-[#c27052]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('tabs-widget')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <div className={`p-5 rounded-3xl border flex items-center justify-between ${
                  isNightActive ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] shadow-3xs'
                }`}>
                  <div className="space-y-1">
                    <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#fceee0]' : 'text-[#2c3e2b]'}`}>
                      Open Loops Space
                    </h4>
                    <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7c6359]'}`}>
                      Keep ideas and loose ends safe without overloading your working memory.
                    </p>
                  </div>
                  {onNavigate && (
                    <button
                      onClick={() => onNavigate('tabs')}
                      className="px-4 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all cursor-pointer"
                    >
                      View Loops &rarr;
                    </button>
                  )}
                </div>
              </CollapsibleSection>
            )}

            {/* Favorited Appointment Reminders */}
            {favoritedToolIds.includes('appointment-reminders') && (
              <CollapsibleSection
                id="appointment-reminders"
                title="Appointment Reminders"
                description="Gentle buffers and step-by-step preparation for upcoming appointments."
                icon={Bell}
                iconColor="text-amber-500"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('appointment-reminders')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <AppointmentReminderModule
                  householdReferenceInfo={householdReferenceInfo || { medications: [], supplements: [], allergies: [], dietaryRestrictions: '', otherMedicalNotes: '', appointments: [] }}
                  onUpdateHouseholdReferenceInfo={onUpdateHouseholdReferenceInfo || (() => {})}
                  householdCircumstances={householdCircumstances}
                  onUpdateHouseholdCircumstances={onUpdateHouseholdCircumstances}
                  isNightActive={isNightActive}
                />
              </CollapsibleSection>
            )}

            {/* Favorited Toolkit */}
            {favoritedToolIds.includes('toolkit') && (
              <CollapsibleSection
                id="toolkit"
                title="Neurodivergent Toolkit"
                description="Quick cognitive and regulation micro-tools whenever you need a pause."
                icon={Wrench}
                iconColor="text-[#8ba88f]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('toolkit')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <ToolkitModule
                  chores={chores}
                  todaysTasks={todaysTasks}
                  isNightActive={isNightActive}
                  householdCircumstances={householdCircumstances}
                  onUpdateHouseholdCircumstances={onUpdateHouseholdCircumstances}
                  onOpenHouseholdSetup={onOpenHouseholdSetup}
                  onAddPlannerTask={onAddPlannerTask}
                  onAddChore={onAddChore}
                />
              </CollapsibleSection>
            )}

            {/* Favorited Grounding Prompt */}
            {favoritedToolIds.includes('grounding') && (
              <CollapsibleSection
                id="grounding"
                title="Grounding Prompt"
                description="A moment of grounding to pause and reconnect with your senses."
                icon={Sparkles}
                iconColor="text-[#8ba88f]"
                isFavorited={true}
                onToggleFavorite={() => handleUnfavoriteTool('grounding')}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <div
                  onClick={() => setPromptIndex((prev) => (prev + 1) % GENTLE_PROMPTS.length)}
                  className={`p-5 rounded-3xl border cursor-pointer ${
                    isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#e6ede8] border-[#d6e2d8]'
                  }`}
                >
                  <span className={`text-[10px] font-bold uppercase tracking-wider block mb-1 ${
                    isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'
                  }`}>
                    Grounding • tap to change
                  </span>
                  <p className={`text-sm font-medium italic ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    "{GENTLE_PROMPTS[promptIndex]}"
                  </p>
                </div>
              </CollapsibleSection>
            )}

            {/* Individual Pinned Memories */}
            {pinnedMemories.length > 0 && (
              <CollapsibleSection
                id="pinned-memories"
                title="Favorited Memory Anchors"
                description="Individual anchor memories you've favorited across the app."
                icon={Anchor}
                iconColor="text-[#d98a6c]"
                hideHeart={true}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
                noOuterBox={true}
              >
                <div className="space-y-3">
                  {pinnedMemories.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 sm:p-5 rounded-3xl border flex flex-col sm:flex-row sm:items-start justify-between gap-3 shadow-2xs ${
                        isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4]'
                      }`}
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <p className={`text-sm sm:text-base font-semibold leading-relaxed break-words ${
                          isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                        }`}>
                          {item.text}
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#7c6359]">
                          <span className="flex items-center gap-1 bg-[#f7f5f0] dark:bg-[#2d1e1b] px-2 py-0.5 rounded-md font-medium text-[#7c6359] dark:text-[#e3ccb8]">
                            <MessageSquare size={11} className="text-[#d98a6c]" />
                            {item.sourceApp}
                          </span>
                          <span className="flex items-center gap-1 text-[#8c7467] dark:text-[#a89284]">
                            <Calendar size={11} />
                            {formatRelativeTime(item.timestamp)}
                          </span>
                          {item.acknowledged && (
                            <span className="flex items-center gap-1 bg-[#dbf3e1] text-[#2c3e2b] px-2 py-0.5 rounded-md font-bold text-[10px]">
                              <Check size={11} />
                              Acknowledged
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        {onToggleMemoryPin && (
                          <button
                            type="button"
                            onClick={() => onToggleMemoryPin(item.id)}
                            className="p-1.5 rounded-full border border-[#fbe5db] bg-[#fbf0eb] dark:bg-[#2d1e1b] dark:border-[#3a2825] cursor-pointer"
                            title="Unfavorite Anchor"
                          >
                            <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                          </button>
                        )}
                        {!item.acknowledged && onAcknowledgeMemory && (
                          <button
                            type="button"
                            onClick={() => onAcknowledgeMemory(item.id)}
                            className="text-xs text-white font-semibold bg-[#c27052] hover:bg-[#a65d43] px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Check size={12} />
                            <span>Acknowledge</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteMemory(item.id)}
                          className="text-xs text-[#7c6359] hover:text-[#c27052] px-3 py-1.5 rounded-full border border-[#f1ede4] dark:border-[#2d1e1b] transition-colors cursor-pointer"
                        >
                          {copy.letGoBtn}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </CollapsibleSection>
            )}

            {/* Individual Pinned Chores */}
            {pinnedChores.length > 0 && (
              <CollapsibleSection
                id="pinned-chores"
                title="Favorited Chores"
                description="Individual home tasks you've favorited to keep anchored."
                icon={CheckSquare}
                iconColor="text-[#8ba88f]"
                hideHeart={true}
                isNightActive={isNightActive}
                appTone={appTone}
                defaultExpanded={true}
              >
                <div className="space-y-2">
                  {pinnedChores.map((chore) => (
                    <div
                      key={chore.id}
                      className={`p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                        isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4]'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleChore(chore.id)}
                          className={`w-5 h-5 rounded-lg border flex items-center justify-center cursor-pointer ${
                            chore.completed
                              ? 'bg-[#8ba88f] border-[#8ba88f] text-white'
                              : isNightActive ? 'border-[#3a2825]' : 'border-[#edeae1]'
                          }`}
                        >
                          {chore.completed && <Check size={13} />}
                        </button>
                        <span className={`text-xs font-semibold ${chore.completed ? 'line-through opacity-50' : ''}`}>
                          {chore.text}
                        </span>
                      </div>

                      {onToggleChorePin && (
                        <button
                          type="button"
                          onClick={() => onToggleChorePin(chore.id)}
                          className="p-1.5 rounded-full border border-[#fbe5db] bg-[#fbf0eb] dark:bg-[#2d1e1b] dark:border-[#3a2825] cursor-pointer"
                          title="Unfavorite Chore"
                        >
                          <Heart size={14} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </CollapsibleSection>
            )}
          </div>
        )}
      </div>
      </div>
    </CollapsibleSection>
  );

  return (
    <div className="space-y-6">
      {anchorsSectionOrder.map((sectionId, index) => {
        if (sectionId === 'mind-dump') {
          return renderMindDumpSection(index);
        }
        if (sectionId === 'your-anchors') {
          return renderYourAnchorsSection(index);
        }
        return null;
      })}
    </div>
  );
}
