import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Eye,
  Heart,
  ChevronRight,
  ArrowLeft,
  X,
  Sparkles,
  Check,
  Edit2,
  Trash2,
  ExternalLink,
  Hourglass,
  Scale,
  Utensils,
  Ticket,
  HeartHandshake,
  Compass,
  Package,
  SunMedium,
  Activity,
  Dices,
  GraduationCap,
  Clock,
  ShieldCheck,
  Lightbulb,
  MessageSquare,
  Smile,
  Calendar
} from 'lucide-react';
import { ChoreFrequency } from '../types';

export type ToolId =
  | 'mood_checkin'
  | 'body_scan'
  | 'guided_reflection'
  | 'impulse'
  | 'pros_cons'
  | 'food_friend'
  | 'permission'
  | 'reaction'
  | 'boundaries'
  | 'declutter'
  | 'gratitude'
  | 'workout'
  | 'decide'
  | 'study_focus'
  | 'hyperfocus'
  | 'sensory'
  | 'life_hack'
  | 'returns'
  | 'assignments';

export type FollowUpCadence = 'weekly' | 'monthly' | 'none';

export interface BehaviorItem {
  id: string;
  name: string;
  whyMatters?: string;
  linkedToolIds: ToolId[];
  followUpCadence: FollowUpCadence;
  createdAt: string;
}

export interface BehaviorCheckInEntry {
  id: string;
  behaviorId: string;
  behaviorName: string;
  timestamp: string;
  reflectionText?: string;
  feelings?: string[];
  openedToolId?: ToolId;
  openedToolName?: string;
  isScheduledFollowUp?: boolean;
}

interface BehaviorReductionHelperModuleProps {
  isNightActive?: boolean;
  onNavigateToTool?: (toolId: string) => void;
  onNavigateToDataTab?: () => void;
  onAddChore?: (text: string, frequency: ChoreFrequency, enableBeforeAfterPhoto?: boolean) => void;
}

const LOCAL_STORAGE_ITEMS_KEY = 'gentle_reminder_behavior_reduction_items';
const LOCAL_STORAGE_ENTRIES_KEY = 'gentle_reminder_behavior_reduction_entries';

export const LINKABLE_TOOLS: {
  id: ToolId;
  name: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}[] = [
  { id: 'mood_checkin', name: 'Mood Check-In', description: '6-step guided emotion reflection and mood check-in.', icon: Smile },
  { id: 'body_scan', name: 'Body Scan Walkthrough', description: 'Notice and release physical tension with a soft body scan.', icon: Activity },
  { id: 'guided_reflection', name: 'Guided Reflection', description: 'Reflect on mind seasons and emotional patterns.', icon: Compass },
  { id: 'impulse', name: 'Delayed Gratification Timer', description: 'Set a temporary pause timer before reactive purchases or actions.', icon: Hourglass },
  { id: 'pros_cons', name: 'Pros & Cons', description: 'Evaluate choices with a simple Pros/Cons list or 4-quadrant framework.', icon: Scale },
  { id: 'food_friend', name: "Food Friend's Mindful Pause", description: 'Gentle check-ins and low-pressure permissions around nourishment.', icon: Utensils },
  { id: 'permission', name: 'Permission Slips', description: 'Write or generate self-compassionate permission slips.', icon: Ticket },
  { id: 'reaction', name: 'Reaction Pause', description: 'Ground emotional stings, RSD flare-ups, and take a gentle breather.', icon: HeartHandshake },
  { id: 'boundaries', name: 'Boundary Buddy', description: 'Sort feelings, responsibilities, relationships, and reactions.', icon: Compass },
  { id: 'declutter', name: 'Declutter Decider', description: 'Step-by-step guidance on keeping, letting go, or reviewing items.', icon: Package },
  { id: 'gratitude', name: 'Gratitude Journal', description: 'Notice small moments that feel good.', icon: SunMedium },
  { id: 'workout', name: 'Brief Workout Selector', description: 'Gentle bodyweight movement rounds in plain language.', icon: Activity },
  { id: 'decide', name: 'Decide For Me', description: 'Unstick decision fatigue with randomized choice picks.', icon: Dices },
  { id: 'study_focus', name: 'Focus for Study', description: 'Structure study sessions and manage starting anxiety.', icon: GraduationCap },
  { id: 'hyperfocus', name: 'Hyperfocus Guardrails', description: 'Set gentle boundary checks and exit plans during deep focus.', icon: ShieldCheck },
  { id: 'sensory', name: 'Sensory Needs', description: 'Explore tactile, auditory, and visual replacement alternatives.', icon: Sparkles },
  { id: 'life_hack', name: 'Life Hack Tool', description: 'Friction-reducing strategies and executive function workarounds.', icon: Lightbulb },
  { id: 'returns', name: 'Return Window Tracker', description: 'Track return deadlines for online purchases.', icon: Package },
  { id: 'assignments', name: 'School Assignments', description: 'Break down coursework into manageable steps.', icon: Clock },
];

export function getSuggestedToolIds(text: string): ToolId[] {
  // Mood Check-In and Body Scan should always appear as default suggested options regardless of keyword match
  const suggested: ToolId[] = ['mood_checkin', 'body_scan'];
  
  if (!text || !text.trim()) return suggested;
  
  const lower = text.toLowerCase();

  // Spending / Shopping
  if (/\b(spend|spending|buy|buying|purchase|purchasing|shopping|store|money|cart|checkout|credit card|impulse|order|ordering)\b/.test(lower)) {
    if (!suggested.includes('impulse')) suggested.push('impulse');
    if (!suggested.includes('pros_cons')) suggested.push('pros_cons');
  }

  // Food / Snack / Binge / Eating
  if (/\b(eat|eating|snack|snacking|food|binge|bingeing|sugar|candy|chips|junk|graze|grazing|munchies|taste|overeating|fast food)\b/.test(lower)) {
    if (!suggested.includes('food_friend')) suggested.push('food_friend');
  }

  // Critical self-talk / Guilt / Shame / Spiral
  if (/\b(hard on myself|critical|spiral|beat myself up|guilt|guilty|shame|shameful|failure|harsh|ruminating|rumination|self-talk|hate myself)\b/.test(lower)) {
    if (!suggested.includes('permission')) suggested.push('permission');
  }

  // Phone / Scrolling / Social Media
  if (/\b(phone|scroll|scrolling|doomscroll|doomscrolling|social media|screen|tiktok|instagram|youtube|twitter|reddit|reels|shorts|facebook)\b/.test(lower)) {
    if (!suggested.includes('impulse')) suggested.push('impulse');
  }

  // Arguing / Reactions / Snapping
  if (/\b(argue|arguing|yell|yelling|snap|snapping|react|reactive|angry|temper|frustrated|fight|sting)\b/.test(lower)) {
    if (!suggested.includes('reaction')) suggested.push('reaction');
  }

  // Clutter / Buying items
  if (/\b(clutter|cluttered|hoard|collecting|mess|buying things|buying stuff)\b/.test(lower)) {
    if (!suggested.includes('declutter')) suggested.push('declutter');
    if (!suggested.includes('impulse')) suggested.push('impulse');
  }

  // Overworking / Burnout
  if (/\b(overwork|overworking|burnout|no breaks|working late|workaholic)\b/.test(lower)) {
    if (!suggested.includes('hyperfocus')) suggested.push('hyperfocus');
  }

  // Boundaries / People-pleasing
  if (/\b(boundary|boundaries|people pleasing|saying yes|overcommitting|overcommit)\b/.test(lower)) {
    if (!suggested.includes('boundaries')) suggested.push('boundaries');
  }

  return Array.from(new Set(suggested));
}

export function formatFollowUpPromptText(whyMatters?: string): string {
  if (whyMatters && whyMatters.trim()) {
    const trimmed = whyMatters.trim();
    // Clean leading common phrases if any
    const cleanWhy = trimmed.replace(/^(i want to|i want|to)\s+/i, '');
    return `Checking in on ${cleanWhy} — how's that been going?`;
  }
  return "A gentle check-in on how things are going.";
}

const COMMON_FEELINGS = [
  'Seeking comfort',
  'Restless',
  'Bored',
  'Anxious',
  'Stressed',
  'Tired',
  'Habitual',
  'Overwhelmed',
  'Seeking dopamine',
  'Mind wandering',
  'Frustrated',
  'Lonely',
];

export default function BehaviorReductionHelperModule({
  isNightActive = false,
  onNavigateToTool,
  onNavigateToDataTab,
  onAddChore,
}: BehaviorReductionHelperModuleProps) {
  // Behaviors List State
  const [behaviors, setBehaviors] = useState<BehaviorItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ITEMS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Check-ins Entries State
  const [entries, setEntries] = useState<BehaviorCheckInEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ENTRIES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active Detail Behavior View
  const [activeBehaviorId, setActiveBehaviorId] = useState<string | null>(null);

  // Add / Edit Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBehavior, setEditingBehavior] = useState<BehaviorItem | null>(null);
  const [formName, setFormName] = useState('');
  const [formWhy, setFormWhy] = useState('');
  const [formLinkedToolIds, setFormLinkedToolIds] = useState<ToolId[]>(['mood_checkin', 'body_scan']);
  const [formCadence, setFormCadence] = useState<FollowUpCadence>('none');
  const [showFullToolsSelector, setShowFullToolsSelector] = useState(false);

  // Check-in Modal State
  const [checkInBehavior, setCheckInBehavior] = useState<BehaviorItem | null>(null);
  const [checkInReflection, setCheckInReflection] = useState('');
  const [checkInFeelings, setCheckInFeelings] = useState<string[]>([]);
  const [isCheckInScheduled, setIsCheckInScheduled] = useState(false);

  // Auto-sync localStorage
  const saveBehaviors = (updated: BehaviorItem[]) => {
    setBehaviors(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_ITEMS_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save behaviors:', err);
    }
  };

  const saveEntries = (updated: BehaviorCheckInEntry[]) => {
    setEntries(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_ENTRIES_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('behavior_reduction_entries_updated'));
    } catch (err) {
      console.error('Failed to save check-in entry:', err);
    }
  };

  // Open Create Modal
  const handleOpenAddModal = () => {
    setEditingBehavior(null);
    setFormName('');
    setFormWhy('');
    // Mood Check-In and Body Scan are default suggested pre-highlighted options
    setFormLinkedToolIds(['mood_checkin', 'body_scan']);
    setFormCadence('none');
    setShowFullToolsSelector(false);
    setShowAddModal(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (behavior: BehaviorItem) => {
    setEditingBehavior(behavior);
    setFormName(behavior.name);
    setFormWhy(behavior.whyMatters || '');
    setFormLinkedToolIds(behavior.linkedToolIds || ['mood_checkin', 'body_scan']);
    setFormCadence(behavior.followUpCadence || 'none');
    setShowFullToolsSelector(false);
    setShowAddModal(true);
  };

  // Helper to sync cadence to Worth Doing
  const scheduleWorthDoingFollowUp = (whyText: string, cadence: FollowUpCadence) => {
    if (cadence === 'none') return;
    const choreText = formatFollowUpPromptText(whyText);
    const frequency: ChoreFrequency = cadence === 'weekly' ? 'weekly' : 'monthly';

    if (onAddChore) {
      onAddChore(choreText, frequency);
    } else {
      // Direct LocalStorage fallback if onAddChore not directly available
      try {
        const saved = localStorage.getItem('gentle_reminder_chores');
        const existing = saved ? JSON.parse(saved) : [];
        const newChore = {
          id: `chore-${Date.now()}`,
          text: choreText,
          completed: false,
          createdAt: new Date().toISOString(),
          frequency,
        };
        localStorage.setItem('gentle_reminder_chores', JSON.stringify([...existing, newChore]));
      } catch (e) {
        console.error('Failed to save follow-up to Worth Doing:', e);
      }
    }
  };

  // Save Behavior
  const handleSaveBehavior = () => {
    if (!formName.trim()) return;

    if (editingBehavior) {
      const updated = behaviors.map((b) =>
        b.id === editingBehavior.id
          ? {
              ...b,
              name: formName.trim(),
              whyMatters: formWhy.trim() || undefined,
              linkedToolIds: formLinkedToolIds,
              followUpCadence: formCadence,
            }
          : b
      );
      saveBehaviors(updated);

      // Schedule Worth Doing follow-up if user enabled/changed cadence
      if (formCadence !== 'none' && formCadence !== editingBehavior.followUpCadence) {
        scheduleWorthDoingFollowUp(formWhy, formCadence);
      }
    } else {
      const newBehavior: BehaviorItem = {
        id: 'br_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        name: formName.trim(),
        whyMatters: formWhy.trim() || undefined,
        linkedToolIds: formLinkedToolIds,
        followUpCadence: formCadence,
        createdAt: new Date().toISOString(),
      };
      saveBehaviors([...behaviors, newBehavior]);

      // Schedule Worth Doing follow-up if user selected weekly or monthly
      if (formCadence !== 'none') {
        scheduleWorthDoingFollowUp(formWhy, formCadence);
      }
    }

    setShowAddModal(false);
    setEditingBehavior(null);
    setFormName('');
    setFormWhy('');
    setFormLinkedToolIds(['mood_checkin', 'body_scan']);
    setFormCadence('none');
  };

  // Delete Behavior
  const handleDeleteBehavior = (id: string) => {
    const updated = behaviors.filter((b) => b.id !== id);
    saveBehaviors(updated);
    if (activeBehaviorId === id) {
      setActiveBehaviorId(null);
    }
  };

  // Toggle Linked Tool in Form
  const toggleFormLinkedTool = (toolId: ToolId) => {
    setFormLinkedToolIds((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId]
    );
  };

  // Keyword Suggestions for current form values (includes Mood Check-In & Body Scan default)
  const suggestedToolIds = getSuggestedToolIds(formName + ' ' + formWhy);

  // Open Check-in Flow
  const handleOpenCheckIn = (behavior: BehaviorItem, isScheduled = false) => {
    setCheckInBehavior(behavior);
    setCheckInReflection('');
    setCheckInFeelings([]);
    setIsCheckInScheduled(isScheduled);
  };

  // Submit Check-In
  const handleCompleteCheckIn = (openedToolId?: ToolId, openedToolName?: string) => {
    if (!checkInBehavior) return;

    const newEntry: BehaviorCheckInEntry = {
      id: 'br_entry_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      behaviorId: checkInBehavior.id,
      behaviorName: checkInBehavior.name,
      timestamp: new Date().toISOString(),
      reflectionText: checkInReflection.trim() || undefined,
      feelings: checkInFeelings.length > 0 ? checkInFeelings : undefined,
      openedToolId,
      openedToolName,
      isScheduledFollowUp: isCheckInScheduled,
    };

    saveEntries([newEntry, ...entries]);
    setCheckInBehavior(null);
    setCheckInReflection('');
    setCheckInFeelings([]);
    setIsCheckInScheduled(false);

    if (openedToolId && onNavigateToTool) {
      onNavigateToTool(openedToolId);
    }
  };

  // Toggle Feeling Selection
  const toggleFeeling = (feeling: string) => {
    setCheckInFeelings((prev) =>
      prev.includes(feeling) ? prev.filter((f) => f !== feeling) : [...prev, feeling]
    );
  };

  // Quick change cadence from detail view
  const handleChangeCadenceInDetail = (behavior: BehaviorItem, newCadence: FollowUpCadence) => {
    const updated = behaviors.map((b) => (b.id === behavior.id ? { ...b, followUpCadence: newCadence } : b));
    saveBehaviors(updated);
    if (newCadence !== 'none' && newCadence !== behavior.followUpCadence) {
      scheduleWorthDoingFollowUp(behavior.whyMatters || '', newCadence);
    }
  };

  const activeBehavior = behaviors.find((b) => b.id === activeBehaviorId);
  const activeBehaviorEntries = entries.filter((e) => e.behaviorId === activeBehaviorId);

  return (
    <div className="space-y-6" id="behavior-reduction-helper-module">
      {/* Overview Banner */}
      <div
        className={`p-4 sm:p-5 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
          isNightActive
            ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]'
            : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-[#ba6b7c]/15 text-[#ba6b7c]">
              <Eye size={18} />
            </div>
            <h3 className="font-extrabold text-base tracking-tight">Pattern Helper — Behavior Reflection</h3>
          </div>
          <p className="text-xs opacity-80 leading-relaxed max-w-xl">
            A gentle noticing space to reflect on habits you'd like less of. Zero counts, zero streaks, and zero judgment — just quiet self-awareness, optional Worth Doing follow-ups, and direct links to supportive tools.
          </p>
        </div>

        {onNavigateToDataTab && (
          <button
            type="button"
            onClick={onNavigateToDataTab}
            className={`px-3.5 py-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              isNightActive
                ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4e2c6] hover:bg-[#322320]'
                : 'bg-white border-[#f1ede4] text-[#2c3e2b] hover:bg-[#f5f2e9] shadow-3xs'
            }`}
            id="btn-behavior-view-data-log"
          >
            <MessageSquare size={14} className="text-[#ba6b7c]" />
            <span>View Timeline Log</span>
          </button>
        )}
      </div>

      {/* Main Content Area */}
      {activeBehaviorId === null ? (
        /* MAIN SCREEN: Behavior Cards List */
        <div className="space-y-4" id="behavior-list-view">
          <div className="flex items-center justify-between gap-2">
            <h4 className={`text-xs font-extrabold uppercase tracking-wider ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
              Habits & Behaviors ({behaviors.length})
            </h4>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="px-3.5 py-2 bg-[#ba6b7c] hover:bg-[#a65b6b] text-white text-xs font-bold rounded-2xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
              id="btn-add-behavior-top"
            >
              <Plus size={15} />
              <span>Add a Behavior</span>
            </button>
          </div>

          {behaviors.length === 0 ? (
            /* Empty State */
            <div
              className={`p-8 text-center rounded-3xl border space-y-3 ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#f1ede4]'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#ba6b7c]/10 text-[#ba6b7c] flex items-center justify-center mx-auto">
                <Sparkles size={24} />
              </div>
              <div className="space-y-1">
                <p className={`font-extrabold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  No behaviors added yet
                </p>
                <p className={`text-xs max-w-md mx-auto leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  Add a habit or impulse you'd like less of (e.g., late-night online shopping, doomscrolling, harsh self-talk). You can add multiple behaviors and link them to supportive toolkit tools.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="px-4 py-2.5 bg-[#ba6b7c] hover:bg-[#a65b6b] text-white text-xs font-bold rounded-2xl transition-all shadow-2xs inline-flex items-center gap-2 cursor-pointer mt-2"
                id="btn-add-behavior-empty"
              >
                <Plus size={16} />
                <span>Add Your First Behavior</span>
              </button>
            </div>
          ) : (
            /* Behaviors Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {behaviors.map((behavior) => {
                const linkedTools = LINKABLE_TOOLS.filter((t) => behavior.linkedToolIds?.includes(t.id));

                return (
                  <motion.div
                    key={behavior.id}
                    layout
                    onClick={() => setActiveBehaviorId(behavior.id)}
                    className={`p-4 sm:p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between gap-4 group ${
                      isNightActive
                        ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#523832]'
                        : 'bg-[#fbfaf5] border-[#f1ede4] hover:border-[#dcd6c8] shadow-3xs'
                    }`}
                    id={`behavior-card-${behavior.id}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`font-extrabold text-base tracking-tight group-hover:text-[#ba6b7c] transition-colors ${
                          isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                        }`}>
                          {behavior.name}
                        </h3>
                        <ChevronRight size={18} className="text-stone-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </div>

                      {behavior.whyMatters && (
                        <p className={`text-xs leading-relaxed italic line-clamp-2 ${
                          isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                        }`}>
                          "{behavior.whyMatters}"
                        </p>
                      )}

                      {/* Cadence badge if set */}
                      {behavior.followUpCadence && behavior.followUpCadence !== 'none' && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#ba6b7c]/10 text-[#ba6b7c]">
                          <Calendar size={11} />
                          <span className="capitalize">{behavior.followUpCadence} Worth Doing Check-In</span>
                        </div>
                      )}

                      {/* Linked Tools Chips */}
                      {linkedTools.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {linkedTools.map((tool) => {
                            const IconC = tool.icon;
                            return (
                              <span
                                key={tool.id}
                                className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold flex items-center gap-1 ${
                                  isNightActive
                                    ? 'bg-[#2b1f23] text-[#f4e2c6] border border-[#3a2825]'
                                    : 'bg-white text-[#2c3e2b] border border-[#f1ede4]'
                                }`}
                              >
                                <IconC size={12} className="text-[#ba6b7c]" />
                                <span>{tool.name}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Quick Actions Bar */}
                    <div className="flex items-center justify-between pt-3 border-t border-stone-200/60 dark:border-stone-800/60">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenCheckIn(behavior);
                        }}
                        className="px-3.5 py-1.5 bg-[#ba6b7c] hover:bg-[#a65b6b] text-white text-xs font-bold rounded-xl transition-all shadow-3xs flex items-center gap-1.5 cursor-pointer"
                        id={`btn-card-checkin-${behavior.id}`}
                      >
                        <Eye size={13} />
                        <span>Check In</span>
                      </button>

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(behavior)}
                          className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                          title="Edit behavior"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBehavior(behavior.id)}
                          className="p-1.5 text-stone-400 hover:text-red-500 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Delete behavior"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* BEHAVIOR DETAIL VIEW */
        activeBehavior && (
          <div className="space-y-5" id="behavior-detail-view">
            {/* Top Back Navigation */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveBehaviorId(null)}
                className={`px-3.5 py-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isNightActive
                    ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4e2c6] hover:bg-[#322320]'
                    : 'bg-white border-[#f1ede4] text-[#2c3e2b] hover:bg-[#f5f2e9] shadow-3xs'
                }`}
                id="btn-back-to-behaviors"
              >
                <ArrowLeft size={15} />
                <span>Back to All Behaviors</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(activeBehavior)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isNightActive
                      ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4e2c6] hover:bg-[#322320]'
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b] hover:bg-[#f5f2e9]'
                  }`}
                  id="btn-edit-active-behavior"
                >
                  <Edit2 size={13} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteBehavior(activeBehavior.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/10 transition-all cursor-pointer"
                  id="btn-delete-active-behavior"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Main Header Card */}
            <div
              className={`p-5 rounded-3xl border space-y-4 ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#f1ede4]'
              }`}
            >
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#ba6b7c]">
                  Selected Habit / Behavior
                </span>
                <h2 className={`text-lg font-extrabold tracking-tight ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  {activeBehavior.name}
                </h2>
              </div>

              {activeBehavior.whyMatters && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs leading-relaxed italic ${
                    isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#a89284]' : 'bg-white border-[#f1ede4] text-[#5e6c5d]'
                  }`}
                >
                  <span className="font-bold not-italic text-[#ba6b7c]">Why less of this matters: </span>
                  "{activeBehavior.whyMatters}"
                </div>
              )}

              {/* Follow-Up Cadence Setting Card */}
              <div
                className={`p-4 rounded-2xl border space-y-2 ${
                  isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-white border-[#f1ede4]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                    <Calendar size={14} className="text-[#ba6b7c]" />
                    <span>Follow-Up Cadence:</span>
                  </span>
                  <span className="text-xs font-bold text-[#ba6b7c] capitalize">
                    {activeBehavior.followUpCadence === 'none' ? "Self-directed (No scheduled follow-up)" : activeBehavior.followUpCadence}
                  </span>
                </div>

                <p className="text-[11px] text-stone-400">
                  {activeBehavior.whyMatters
                    ? `Worth Doing prompt: "${formatFollowUpPromptText(activeBehavior.whyMatters)}"`
                    : `Worth Doing prompt: "${formatFollowUpPromptText()}"`}
                </p>

                <div className="flex items-center gap-2 pt-1">
                  {(['none', 'weekly', 'monthly'] as FollowUpCadence[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleChangeCadenceInDetail(activeBehavior, c)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        activeBehavior.followUpCadence === c
                          ? 'bg-[#ba6b7c] text-white shadow-2xs'
                          : isNightActive
                          ? 'bg-[#2a1d1b] text-[#a89284] border border-[#3a2825]'
                          : 'bg-[#fbfaf5] text-stone-600 border border-[#f1ede4]'
                      }`}
                    >
                      {c === 'none' ? "Self-directed" : c === 'weekly' ? 'Weekly' : 'Monthly'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Check-In CTA Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleOpenCheckIn(activeBehavior)}
                  className="w-full sm:w-auto px-6 py-3 bg-[#ba6b7c] hover:bg-[#a65b6b] text-white text-xs font-extrabold rounded-2xl transition-all shadow-2xs flex items-center justify-center gap-2 cursor-pointer"
                  id="btn-detail-checkin-action"
                >
                  <Eye size={16} />
                  <span>Check In Right Now</span>
                </button>
              </div>
            </div>

            {/* Linked Tools Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className={`text-xs font-extrabold uppercase tracking-wider ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  Linked Supportive Tools
                </h3>
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(activeBehavior)}
                  className="text-xs text-[#ba6b7c] hover:underline font-bold cursor-pointer"
                  id="btn-manage-linked-tools"
                >
                  Manage Tools
                </button>
              </div>

              {activeBehavior.linkedToolIds.length === 0 ? (
                <div
                  className={`p-4 rounded-2xl border text-xs text-center ${
                    isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#a89284]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#7e8c7d]'
                  }`}
                >
                  No tools linked yet. Click "Manage Tools" to link helpful tools like Delayed Gratification Timer, Food Friend, Mood Check-In, or Permission Slips.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {LINKABLE_TOOLS.filter((t) => activeBehavior.linkedToolIds.includes(t.id)).map((tool) => {
                    const IconC = tool.icon;
                    return (
                      <div
                        key={tool.id}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                          isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#ba6b7c]/15 text-[#ba6b7c] flex items-center justify-center shrink-0">
                            <IconC size={18} />
                          </div>
                          <div className="min-w-0">
                            <h4 className={`text-xs font-bold truncate ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                              {tool.name}
                            </h4>
                            <p className="text-[11px] text-stone-400 truncate">{tool.description}</p>
                          </div>
                        </div>

                        {onNavigateToTool && (
                          <button
                            type="button"
                            onClick={() => onNavigateToTool(tool.id)}
                            className="p-2 rounded-xl bg-[#ba6b7c]/10 text-[#ba6b7c] hover:bg-[#ba6b7c] hover:text-white transition-colors cursor-pointer shrink-0"
                            title={`Open ${tool.name}`}
                          >
                            <ExternalLink size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Soft Timeline for this behavior */}
            <div className="space-y-3 pt-2">
              <h3 className={`text-xs font-extrabold uppercase tracking-wider ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                Recent Reflections & Check-Ins
              </h3>

              {activeBehaviorEntries.length === 0 ? (
                <div
                  className={`p-6 text-center rounded-2xl border text-xs ${
                    isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#a89284]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#7e8c7d]'
                  }`}
                >
                  No check-ins logged for this behavior yet. Tap "Check In Right Now" above whenever you want to pause and reflect.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeBehaviorEntries.map((entry) => {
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
                      <div
                        key={entry.id}
                        className={`p-4 rounded-2xl border space-y-2.5 ${
                          isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-700 dark:text-stone-300">{formattedDate} at {formattedTime}</span>
                            {entry.isScheduledFollowUp && (
                              <span className="px-2 py-0.5 rounded-md bg-[#ba6b7c]/10 text-[#ba6b7c] text-[10px] font-bold">
                                Scheduled Follow-Up
                              </span>
                            )}
                          </div>
                          {entry.openedToolName && (
                            <span className="text-[10.5px] font-semibold text-[#ba6b7c] flex items-center gap-1">
                              <ExternalLink size={11} />
                              {entry.openedToolName}
                            </span>
                          )}
                        </div>

                        {entry.feelings && entry.feelings.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {entry.feelings.map((f) => (
                              <span
                                key={f}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isNightActive ? 'bg-[#2b1f23] text-[#ba6b7c]' : 'bg-[#f5eef0] text-[#ba6b7c]'
                                }`}
                              >
                                {f}
                              </span>
                            ))}
                          </div>
                        )}

                        {entry.reflectionText && (
                          <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#e3ccb8]' : 'text-stone-800'}`}>
                            "{entry.reflectionText}"
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )
      )}

      {/* ADD / EDIT BEHAVIOR MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg p-5 sm:p-6 rounded-3xl border shadow-xl space-y-5 max-h-[90vh] overflow-y-auto ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
              id="modal-add-behavior"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
                <h3 className="font-extrabold text-base">
                  {editingBehavior ? 'Edit Behavior' : 'Add a Behavior'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-xl transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Behavior Name Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 dark:text-stone-300">
                  Behavior or habit you'd like less of <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g., Late night online shopping, Doomscrolling, Binge snacking..."
                  className={`w-full p-3 rounded-2xl border text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-[#ba6b7c] ${
                    isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                  }`}
                  id="input-behavior-name"
                />
              </div>

              {/* Why Matters Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 dark:text-stone-300 flex items-center justify-between">
                  <span>Why less of this matters to me</span>
                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                </label>
                <textarea
                  value={formWhy}
                  onChange={(e) => setFormWhy(e.target.value)}
                  placeholder="e.g., better sleep, save money for travel, feel calmer in the evenings..."
                  rows={2}
                  className={`w-full p-3 rounded-2xl border text-xs font-medium resize-none focus:outline-hidden focus:ring-2 focus:ring-[#ba6b7c] ${
                    isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                  }`}
                  id="input-behavior-why"
                />
              </div>

              {/* Follow-up Cadence Prompt */}
              <div
                className={`p-3.5 rounded-2xl border space-y-2 ${
                  isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#f1ede4]'
                }`}
              >
                <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block">
                  Would you like an occasional check-in on this?
                </label>
                <p className="text-[11px] text-stone-400">
                  {formWhy.trim()
                    ? `Follow-up prompt: "${formatFollowUpPromptText(formWhy)}"`
                    : `Follow-up prompt: "${formatFollowUpPromptText()}"`}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { id: 'weekly', label: 'Weekly' },
                    { id: 'monthly', label: 'Monthly' },
                    { id: 'none', label: "No, I'll check in myself" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFormCadence(item.id as FollowUpCadence)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        formCadence === item.id
                          ? 'bg-[#ba6b7c] text-white shadow-2xs'
                          : isNightActive
                          ? 'bg-[#2a1d1b] text-[#a89284] border border-[#3a2825]'
                          : 'bg-white text-stone-700 border border-[#f1ede4]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gentle Keyword Suggestions Section */}
              {suggestedToolIds.length > 0 && (
                <div
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    isNightActive ? 'bg-[#2b1f23]/60 border-[#3a2825]' : 'bg-[#f5eef0]/60 border-[#f1ede4]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#ba6b7c]">
                    <Sparkles size={14} />
                    <span>Suggested Shortcuts (Mood & Body Scan pre-highlighted):</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {suggestedToolIds.map((toolId) => {
                      const tool = LINKABLE_TOOLS.find((t) => t.id === toolId);
                      if (!tool) return null;
                      const isLinked = formLinkedToolIds.includes(toolId);
                      const IconC = tool.icon;

                      return (
                        <button
                          key={toolId}
                          type="button"
                          onClick={() => toggleFormLinkedTool(toolId)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            isLinked
                              ? 'bg-[#ba6b7c] text-white shadow-2xs'
                              : 'bg-white dark:bg-[#18100e] text-[#ba6b7c] border border-[#ba6b7c]/30 hover:border-[#ba6b7c]'
                          }`}
                        >
                          <IconC size={13} />
                          <span>{tool.name}</span>
                          {isLinked ? <Check size={13} /> : <Plus size={13} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Linked Tools Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-300">
                    Linked Supportive Tools ({formLinkedToolIds.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowFullToolsSelector(!showFullToolsSelector)}
                    className="text-xs font-bold text-[#ba6b7c] hover:underline cursor-pointer"
                  >
                    {showFullToolsSelector ? 'Collapse Tool Picker' : 'Choose From All Tools'}
                  </button>
                </div>

                {/* Selected Tools Preview Chips */}
                {formLinkedToolIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formLinkedToolIds.map((toolId) => {
                      const tool = LINKABLE_TOOLS.find((t) => t.id === toolId);
                      if (!tool) return null;

                      return (
                        <span
                          key={toolId}
                          className="px-2.5 py-1 rounded-xl bg-[#ba6b7c]/15 text-[#ba6b7c] text-xs font-bold flex items-center gap-1.5"
                        >
                          <span>{tool.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleFormLinkedTool(toolId)}
                            className="p-0.5 hover:bg-[#ba6b7c]/20 rounded-md transition-colors cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Full Tools Selector Grid */}
                {showFullToolsSelector && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 max-h-52 overflow-y-auto">
                    {LINKABLE_TOOLS.map((tool) => {
                      const isSelected = formLinkedToolIds.includes(tool.id);
                      const IconC = tool.icon;

                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => toggleFormLinkedTool(tool.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-[#ba6b7c]/10 border-[#ba6b7c] text-[#ba6b7c]'
                              : isNightActive
                              ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]'
                              : 'bg-white border-[#f1ede4] text-stone-800'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <IconC size={15} className="shrink-0" />
                            <span className="text-xs font-bold truncate">{tool.name}</span>
                          </div>
                          {isSelected && <Check size={14} className="shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-2xl border text-xs font-bold text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveBehavior}
                  disabled={!formName.trim()}
                  className="px-5 py-2 bg-[#ba6b7c] hover:bg-[#a65b6b] text-white text-xs font-bold rounded-2xl transition-all shadow-2xs disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  id="btn-save-behavior"
                >
                  Save Behavior
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CHECK-IN MODAL / SHEET */}
      <AnimatePresence>
        {checkInBehavior && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg p-5 sm:p-6 rounded-3xl border shadow-xl space-y-5 max-h-[90vh] overflow-y-auto ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
              id="modal-checkin-behavior"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-stone-100 dark:border-stone-800">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#ba6b7c]">
                    Gentle Check-In
                  </span>
                  <h3 className="font-extrabold text-base tracking-tight">{checkInBehavior.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckInBehavior(null)}
                  className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-xl transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Prompt */}
              <div className="space-y-1">
                <p className={`text-xs font-bold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  What's going on right now?
                </p>
                <p className="text-[11px] text-stone-400">
                  Take a breath. Simply noticing is a complete, valid act of self-awareness.
                </p>
              </div>

              {/* Feelings Chips Selection */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-stone-500">Tap feelings if helpful:</label>
                <div className="flex flex-wrap gap-1.5">
                  {COMMON_FEELINGS.map((feeling) => {
                    const isSelected = checkInFeelings.includes(feeling);
                    return (
                      <button
                        key={feeling}
                        type="button"
                        onClick={() => toggleFeeling(feeling)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#ba6b7c] text-white shadow-2xs'
                            : isNightActive
                            ? 'bg-[#18100e] text-[#a89284] border border-[#2d1e1b]'
                            : 'bg-[#fbfaf5] text-stone-700 border border-[#f1ede4]'
                        }`}
                      >
                        {feeling}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reflection Open Text Area */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-stone-500">Notes or context (optional):</label>
                <textarea
                  value={checkInReflection}
                  onChange={(e) => setCheckInReflection(e.target.value)}
                  placeholder="e.g., Feeling restless after a long work call, impulse to browse online sales..."
                  rows={3}
                  className={`w-full p-3 rounded-2xl border text-xs font-medium resize-none focus:outline-hidden focus:ring-2 focus:ring-[#ba6b7c] ${
                    isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                  }`}
                  id="textarea-checkin-reflection"
                />
              </div>

              {/* Linked Tools One-Tap Options */}
              {checkInBehavior.linkedToolIds.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-[#ba6b7c] flex items-center gap-1.5">
                    <Sparkles size={14} />
                    <span>Open a supportive tool for this behavior:</span>
                  </p>
                  <div className="space-y-2">
                    {LINKABLE_TOOLS.filter((t) => checkInBehavior.linkedToolIds.includes(t.id)).map((tool) => {
                      const IconC = tool.icon;
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => handleCompleteCheckIn(tool.id, tool.name)}
                          className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isNightActive
                              ? 'bg-[#18100e] border-[#2d1e1b] hover:border-[#ba6b7c]'
                              : 'bg-[#fbfaf5] border-[#f1ede4] hover:border-[#ba6b7c] shadow-3xs'
                          }`}
                          id={`btn-open-linked-tool-${tool.id}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-[#ba6b7c]/15 text-[#ba6b7c] flex items-center justify-center shrink-0">
                              <IconC size={16} />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#ba6b7c]">{tool.name}</h4>
                              <p className="text-[11px] text-stone-400 truncate">{tool.description}</p>
                            </div>
                          </div>
                          <ExternalLink size={14} className="text-[#ba6b7c] shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Action Buttons: Equal Visual Weight for Submit vs Skip */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => handleCompleteCheckIn()}
                  className={`px-5 py-2.5 rounded-2xl border text-xs font-bold transition-all text-center cursor-pointer ${
                    isNightActive
                      ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4e2c6] hover:bg-[#322320]'
                      : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b] hover:bg-[#f5f2e9]'
                  }`}
                  id="btn-checkin-skip-text"
                >
                  Just Check In (Skip Notes)
                </button>

                <button
                  type="button"
                  onClick={() => handleCompleteCheckIn()}
                  className="px-5 py-2.5 bg-[#ba6b7c] hover:bg-[#a65b6b] text-white text-xs font-bold rounded-2xl transition-all shadow-2xs text-center cursor-pointer"
                  id="btn-checkin-save-reflection"
                >
                  Save Reflection & Complete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
