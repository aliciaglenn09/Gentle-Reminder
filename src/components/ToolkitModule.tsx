import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Wrench, Dices, Ticket, HeartHandshake, Hourglass, ShieldCheck, Sparkles, Package, GraduationCap, Clock, Heart, ChevronUp, ChevronDown, ChevronRight, ArrowLeft, Scale, SunMedium, Compass, Activity, Utensils, Lightbulb, Eye } from 'lucide-react';
import CollapsibleSection from './CollapsibleSection';
import DecideForMeModule from './DecideForMeModule';
import ProsAndConsModule from './ProsAndConsModule';
import PermissionSlipModule from './PermissionSlipModule';
import RsdGroundingModule from './RsdGroundingModule';
import ImpulseTimerModule from './ImpulseTimerModule';
import HyperfocusGuardrailsModule from './HyperfocusGuardrailsModule';
import SensoryReplacementModule from './SensoryReplacementModule';
import ReturnWindowTrackerModule from './ReturnWindowTrackerModule';
import SchoolAssignmentsModule from './SchoolAssignmentsModule';
import FocusForStudyModule from './FocusForStudyModule';
import GratitudeJournalModule from './GratitudeJournalModule';
import BoundariesModule from './BoundariesModule';
import DeclutterBuddyModule from './DeclutterBuddyModule';
import BriefWorkoutSelectorModule from './BriefWorkoutSelectorModule';
import FoodFriendModule from './FoodFriendModule';
import LifeHackToolModule from './LifeHackToolModule';
import BehaviorReductionHelperModule from './BehaviorReductionHelperModule';
import { Chore, PlannerTask, HouseholdCircumstances, ChoreFrequency, AppTone } from '../types';

type ToolId = 'life_hack' | 'boundaries' | 'workout' | 'food_friend' | 'behavior_reduction' | 'declutter' | 'gratitude' | 'decide' | 'pros_cons' | 'study_focus' | 'assignments' | 'returns' | 'sensory' | 'permission' | 'reaction' | 'impulse' | 'hyperfocus';

interface ToolDef {
  id: ToolId;
  name: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBg: string;
  iconColor: string;
}

const STORAGE_ORDER_KEY = 'gentle_reminder_toolkit_order';
const STORAGE_FAVS_KEY = 'gentle_reminder_toolkit_favorites';

const DEFAULT_TOOL_IDS: ToolId[] = [
  'life_hack',
  'boundaries',
  'workout',
  'food_friend',
  'behavior_reduction',
  'declutter',
  'gratitude',
  'decide',
  'pros_cons',
  'study_focus',
  'assignments',
  'returns',
  'sensory',
  'permission',
  'reaction',
  'impulse',
  'hyperfocus',
];

const TOOLS_MAP: Record<ToolId, ToolDef> = {
  life_hack: {
    id: 'life_hack',
    name: 'Life Hack Tool',
    description: 'Friction-reducing strategies, permission shortcuts, and executive function workarounds.',
    icon: Lightbulb,
    iconBg: 'bg-[#fcf7e8] dark:bg-[#292317]',
    iconColor: 'text-[#b88523]',
  },
  boundaries: {
    id: 'boundaries',
    name: 'Boundary Buddy',
    description: 'Sort feelings, responsibilities, relationships, and reactions, and explore boundary types.',
    icon: Compass,
    iconBg: 'bg-[#eef3f8] dark:bg-[#1a2530]',
    iconColor: 'text-[#5a7b9c]',
  },
  workout: {
    id: 'workout',
    name: 'Brief Workout Selector',
    description: 'Gentle bodyweight movement rounds in plain language, with or without a timer.',
    icon: Activity,
    iconBg: 'bg-[#eef5f0] dark:bg-[#1e2a20]',
    iconColor: 'text-[#5e8c61]',
  },
  food_friend: {
    id: 'food_friend',
    name: 'Food Friend',
    description: 'Gentle check-ins, sensory food alignment, and low-pressure permissions around nourishment.',
    icon: Utensils,
    iconBg: 'bg-[#f8f0eb] dark:bg-[#2b201d]',
    iconColor: 'text-[#c27052]',
  },
  behavior_reduction: {
    id: 'behavior_reduction',
    name: 'Behavior Reflection Helper',
    description: 'A gentle noticing space to reflect on habits you’d like less of, with zero counts or judgment.',
    icon: Eye,
    iconBg: 'bg-[#f5eef0] dark:bg-[#2b1f23]',
    iconColor: 'text-[#ba6b7c]',
  },
  declutter: {
    id: 'declutter',
    name: 'Declutter Decider',
    description: 'Work through physical items step-by-step to decide what to keep, let go, or review without pressure.',
    icon: Package,
    iconBg: 'bg-[#f4efe8] dark:bg-[#28211b]',
    iconColor: 'text-[#8c6d52]',
  },
  gratitude: {
    id: 'gratitude',
    name: 'Gratitude Journal',
    description: 'Quick, low-pressure entries to notice small moments that feel good.',
    icon: SunMedium,
    iconBg: 'bg-[#fcf7e8] dark:bg-[#2b251a]',
    iconColor: 'text-[#d99b26]',
  },
  decide: {
    id: 'decide',
    name: 'Decide For Me',
    description: 'Unstick decision fatigue with randomized choice picks, chore options, or custom choices.',
    icon: Dices,
    iconBg: 'bg-[#eef5f0] dark:bg-[#202f23]',
    iconColor: 'text-[#8ba88f]',
  },
  pros_cons: {
    id: 'pros_cons',
    name: 'Pros & Cons',
    description: 'Evaluate choices with a simple Pros/Cons list or a 4-quadrant DBT dialectical framework.',
    icon: Scale,
    iconBg: 'bg-[#f0f4f8] dark:bg-[#1f2833]',
    iconColor: 'text-[#4e79a7]',
  },
  study_focus: {
    id: 'study_focus',
    name: 'Focus for Study',
    description: 'Structure study sessions, overcome starting anxiety, and take gentle study breaks.',
    icon: GraduationCap,
    iconBg: 'bg-[#f0eef5] dark:bg-[#25202f]',
    iconColor: 'text-[#9b8caf]',
  },
  assignments: {
    id: 'assignments',
    name: 'School Assignments',
    description: 'Track coursework with opt-in start prompts and manageable breakdown steps.',
    icon: Clock,
    iconBg: 'bg-[#f7f0e8] dark:bg-[#2f241d]',
    iconColor: 'text-[#c27052]',
  },
  returns: {
    id: 'returns',
    name: 'Return Window Tracker',
    description: 'Track return deadlines for online purchases before return windows close.',
    icon: Package,
    iconBg: 'bg-[#edf3f7] dark:bg-[#1d262f]',
    iconColor: 'text-[#628b9f]',
  },
  sensory: {
    id: 'sensory',
    name: 'Sensory Needs',
    description: 'Explore tactile, auditory, and visual replacement alternatives when overwhelmed.',
    icon: Sparkles,
    iconBg: 'bg-[#f7f4e9] dark:bg-[#2b271d]',
    iconColor: 'text-[#b89c52]',
  },
  permission: {
    id: 'permission',
    name: 'Permission Slips',
    description: 'Write or generate self-compassionate permission slips to grant yourself grace.',
    icon: Ticket,
    iconBg: 'bg-[#f5eef0] dark:bg-[#2b1f23]',
    iconColor: 'text-[#ba6b7c]',
  },
  reaction: {
    id: 'reaction',
    name: 'Reaction Pause',
    description: 'Ground emotional stings, RSD flare-ups, and take a gentle breather.',
    icon: HeartHandshake,
    iconBg: 'bg-[#f7ebe8] dark:bg-[#301e1a]',
    iconColor: 'text-[#e6855e]',
  },
  impulse: {
    id: 'impulse',
    name: 'Pause Timer',
    description: 'Set a temporary wait timer before making impulse purchases or reactive actions.',
    icon: Hourglass,
    iconBg: 'bg-[#eef5f4] dark:bg-[#1d2b29]',
    iconColor: 'text-[#529b92]',
  },
  hyperfocus: {
    id: 'hyperfocus',
    name: 'Hyperfocus Guardrails',
    description: 'Set gentle boundary checks, water reminders, and exit plans during deep focus.',
    icon: ShieldCheck,
    iconBg: 'bg-[#f0f5ee] dark:bg-[#202c1e]',
    iconColor: 'text-[#6b9c62]',
  },
};

interface ToolkitModuleProps {
  chores?: Chore[];
  todaysTasks?: PlannerTask[];
  isNightActive?: boolean;
  appTone?: AppTone;
  householdCircumstances?: HouseholdCircumstances;
  onUpdateHouseholdCircumstances?: (updated: HouseholdCircumstances) => void;
  onOpenHouseholdSetup?: () => void;
  onAddPlannerTask?: (taskTitle: string) => void;
  onAddChore?: (text: string, frequency: ChoreFrequency, enableBeforeAfterPhoto?: boolean) => void;
  onNavigateToSettingsSubTab?: (
    subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info',
    dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude' | 'boundary_history' | 'workout_selector' | 'food_friend' | 'behavior_reduction'
  ) => void;
}

export default function ToolkitModule({
  chores = [],
  todaysTasks = [],
  isNightActive = false,
  appTone = 'warm',
  householdCircumstances,
  onUpdateHouseholdCircumstances,
  onOpenHouseholdSetup,
  onAddPlannerTask,
  onAddChore,
  onNavigateToSettingsSubTab,
}: ToolkitModuleProps) {
  const [prefilledPermission, setPrefilledPermission] = useState<string | null>(null);
  const [prefilledReturnItem, setPrefilledReturnItem] = useState<string | null>(null);

  const [toolOrder, setToolOrder] = useState<ToolId[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDER_KEY);
      if (saved) {
        const parsed: ToolId[] = JSON.parse(saved);
        const validParsed = parsed.filter(id => DEFAULT_TOOL_IDS.includes(id));
        const missing = DEFAULT_TOOL_IDS.filter(id => !validParsed.includes(id));
        return [...missing, ...validParsed];
      }
    } catch {}
    return DEFAULT_TOOL_IDS;
  });

  const moveToolUp = (index: number) => {
    if (index <= 0) return;
    const next = [...toolOrder];
    const temp = next[index - 1];
    next[index - 1] = next[index];
    next[index] = temp;
    setToolOrder(next);
    localStorage.setItem(STORAGE_ORDER_KEY, JSON.stringify(next));
  };

  const moveToolDown = (index: number) => {
    if (index >= toolOrder.length - 1) return;
    const next = [...toolOrder];
    const temp = next[index + 1];
    next[index + 1] = next[index];
    next[index] = temp;
    setToolOrder(next);
    localStorage.setItem(STORAGE_ORDER_KEY, JSON.stringify(next));
  };

  const renderToolBody = (toolId: ToolId) => {
    switch (toolId) {
      case 'life_hack':
        return (
          <LifeHackToolModule
            isNightActive={isNightActive}
            onAddChore={onAddChore}
          />
        );
      case 'boundaries':
        return (
          <BoundariesModule
            isNightActive={isNightActive}
          />
        );
      case 'workout':
        return (
          <BriefWorkoutSelectorModule
            isNightActive={isNightActive}
          />
        );
      case 'food_friend':
        return (
          <FoodFriendModule
            isNightActive={isNightActive}
            onAddChore={onAddChore}
            onNavigateToDataTab={() => onNavigateToSettingsSubTab?.('data', 'food_friend')}
          />
        );
      case 'behavior_reduction':
        return (
          <BehaviorReductionHelperModule
            isNightActive={isNightActive}
            onNavigateToDataTab={() => onNavigateToSettingsSubTab?.('data', 'behavior_reduction')}
          />
        );
      case 'declutter':
        return (
          <DeclutterBuddyModule
            isNightActive={isNightActive}
            onOpenReturnTracker={(itemName) => {
              setPrefilledReturnItem(itemName || null);
            }}
          />
        );
      case 'gratitude':
        return (
          <GratitudeJournalModule
            isNightActive={isNightActive}
            onNavigateToSettingsSubTab={onNavigateToSettingsSubTab}
          />
        );
      case 'decide':
        return (
          <DecideForMeModule
            chores={chores}
            todaysTasks={todaysTasks}
            isNightActive={isNightActive}
          />
        );
      case 'pros_cons':
        return (
          <ProsAndConsModule
            isNightActive={isNightActive}
          />
        );
      case 'study_focus':
        return (
          <FocusForStudyModule
            onAddPlannerTask={onAddPlannerTask}
            onOpenPermissionSlip={(permText) => {
              setPrefilledPermission(permText);
            }}
            isNightActive={isNightActive}
          />
        );
      case 'assignments':
        return (
          <SchoolAssignmentsModule
            householdCircumstances={householdCircumstances}
            onUpdateHouseholdCircumstances={onUpdateHouseholdCircumstances}
            onOpenHouseholdSetup={onOpenHouseholdSetup}
            onAddPlannerTask={onAddPlannerTask}
            onOpenPermissionSlip={(permText) => {
              setPrefilledPermission(permText);
            }}
            isNightActive={isNightActive}
          />
        );
      case 'returns':
        return (
          <ReturnWindowTrackerModule
            isNightActive={isNightActive}
            prefilledItemName={prefilledReturnItem}
          />
        );
      case 'sensory':
        return (
          <SensoryReplacementModule
            isNightActive={isNightActive}
          />
        );
      case 'permission':
        return (
          <PermissionSlipModule
            isNightActive={isNightActive}
          />
        );
      case 'reaction':
        return (
          <RsdGroundingModule
            isNightActive={isNightActive}
          />
        );
      case 'impulse':
        return (
          <ImpulseTimerModule
            isNightActive={isNightActive}
          />
        );
      case 'hyperfocus':
        return (
          <HyperfocusGuardrailsModule
            isNightActive={isNightActive}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4" id="mymind-toolkit-tab">
      {/* Toolkit Intro Header */}
      <div className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
        isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f]">
              <Wrench size={18} />
            </div>
            <h3 className="font-extrabold text-sm sm:text-base tracking-tight">Supportive Toolkit</h3>
          </div>
          <p className="text-xs opacity-80 leading-relaxed max-w-xl">
            A gentle collection of interactive tools designed to ease cognitive load, unstick decision fatigue, track coursework, track return windows, and support grounding.
          </p>
        </div>
      </div>

      {/* Standardized Collapsible Tool Sections */}
      <div className="space-y-3.5" id="toolkit-sections-container">
        {toolOrder.map((toolId, index) => {
          const tool = TOOLS_MAP[toolId];
          if (!tool) return null;

          return (
            <CollapsibleSection
              key={toolId}
              id={`toolkit-${tool.id}`}
              title={tool.name}
              description={tool.description}
              icon={tool.icon}
              iconColor={tool.iconColor}
              iconBg={tool.iconBg}
              isNightActive={isNightActive}
              appTone={appTone}
              defaultExpanded={false}
              onMoveUp={() => moveToolUp(index)}
              onMoveDown={() => moveToolDown(index)}
              isMoveUpDisabled={index === 0}
              isMoveDownDisabled={index === toolOrder.length - 1}
            >
              <div className="pt-2">
                {renderToolBody(toolId)}
              </div>
            </CollapsibleSection>
          );
        })}
      </div>
    </div>
  );
}


