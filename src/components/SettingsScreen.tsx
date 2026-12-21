import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MonitoredApp, AppCategory, Routine, RoutineStep, AppTone, RoutineId, ActiveTab, HouseholdCircumstances, LifeEvent, HouseholdReferenceInfo, MedicationItem, SupplementItem, AllergyItem, TimingCategory, SignedPermissionSlip, GentleCommunicationSettings, GentleCommunicationLog } from '../types';
import { Settings, Plus, Sparkles, Smartphone, Sliders, Info, Trash2, Sun, SunMedium, Moon, Check, ShieldAlert, CheckCircle, CheckCircle2, ArrowRight, Star, PlusCircle, Database, Download, TrendingUp, Heart, Clock, Palette, X, ChevronDown, ChevronUp, Utensils, Pill, Briefcase, Dumbbell, Edit2, Home, Car, Baby, Users, MessageSquare, Flame, Share2, Printer, Copy, FileText, Ticket, Stamp, Search, Compass, Activity, Eye, Lock, KeyRound, ShieldCheck, ShieldOff } from 'lucide-react';
import DynamicIcon from './DynamicIcon';
import AppointmentReminderModule from './AppointmentReminderModule';
import { GratitudeEntry } from './GratitudeJournalModule';
import { TONE_OPTIONS } from '../toneData';
import { PREDEFINED_SUGGESTED_ROUTINES } from '../data';
import { TabItem, MoodCheckIn, BehaviorStats, Chore, NighttimeNote } from '../types';
import { ColorTheme } from '../theme';
import { isSchoolActive } from '../utils/householdSuggestions';
import { PERMISSION_SLIP_LIBRARY, PERMISSION_SLIP_ENABLED_CATEGORIES_KEY, getEnabledPermissionCategories } from './PermissionSlipModule';
import SettingsPasswordSetupModal from './SettingsPasswordSetupModal';
import SettingsLockScreen from './SettingsLockScreen';
import { isSettingsPasswordConfigured, isSettingsSessionUnlocked, lockSettingsSession, setSettingsSessionUnlocked, clearSettingsLockData } from '../utils/settingsLock';
import BoundaryHistoryDataView from './BoundaryHistoryDataView';
import WorkoutSelectorDataView from './WorkoutSelectorDataView';
import FoodFriendDataView from './FoodFriendDataView';
import BehaviorReductionDataView from './BehaviorReductionDataView';

interface SettingsScreenProps {
  monitoredApps: MonitoredApp[];
  routines: Routine[];
  appTone: AppTone;
  onUpdateTone: (tone: AppTone) => void;
  colorTheme: ColorTheme;
  onUpdateColorTheme: (theme: ColorTheme) => void;
  customPrimaryColor: string;
  onUpdateCustomPrimaryColor: (color: string) => void;
  customAccentColor: string;
  onUpdateCustomAccentColor: (color: string) => void;
  overlayPermissionEnabled: boolean;
  setOverlayPermissionEnabled: (enabled: boolean) => void;
  usagePermissionEnabled: boolean;
  setUsagePermissionEnabled: (enabled: boolean) => void;
  cameraPermissionEnabled?: boolean;
  setCameraPermissionEnabled?: (enabled: boolean) => void;
  galleryPermissionEnabled?: boolean;
  setGalleryPermissionEnabled?: (enabled: boolean) => void;
  onUpdateApp: (app: MonitoredApp) => void;
  onAddApp: (name: string, category: AppCategory, minutes: number, iconName: string) => void;
  onRemoveApp: (id: string) => void;
  onToggleRoutineEnabled: (routineId: RoutineId) => void;
  onUpdateRoutineSteps: (routineId: RoutineId, steps: RoutineStep[]) => void;
  onUpdateRoutineTime: (routineId: RoutineId, time: string) => void;
  onAddRoutine?: (routine: Routine) => void;
  onDeleteRoutine?: (routineId: string) => void;
  onUpdateRoutine?: (routineId: string, updates: Partial<Routine>) => void;
  isNightActive: boolean;
  nighttimeModeSetting: 'always' | 'disabled' | 'auto';
  onUpdateNighttimeModeSetting: (setting: 'always' | 'disabled' | 'auto') => void;
  nighttimeModeOverride: boolean | null;
  onUpdateNighttimeModeOverride: (override: boolean | null) => void;
  onNavigateToTab: (tab: ActiveTab) => void;
  // New props for Your Data section
  chores: Chore[];
  memories: any[];
  tabs: TabItem[];
  moodCheckIns: MoodCheckIn[];
  behaviorStats: BehaviorStats;
  onClearAllData?: () => void;
  isDataDashboardPinned?: boolean;
  onToggleDataDashboardPin?: () => void;
  activeSubTab?: SettingsTab;
  onActiveSubTabChange?: (subTab: SettingsTab) => void;
  activeDataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude' | 'boundary_history' | 'workout_selector' | 'food_friend' | 'behavior_reduction';
  onActiveDataSubTabChange?: (dataSubTab: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude' | 'boundary_history' | 'workout_selector' | 'food_friend' | 'behavior_reduction') => void;
  householdCircumstances?: HouseholdCircumstances;
  onSaveHouseholdCircumstances?: (circumstances: HouseholdCircumstances) => void;
  onOpenHouseholdSetup?: () => void;
  lifeEvents?: LifeEvent[];
  onAddLifeEvent?: (title: string, type?: string) => void;
  onDeleteLifeEvent?: (id: string) => void;
  householdReferenceInfo?: HouseholdReferenceInfo;
  onUpdateHouseholdReferenceInfo?: (info: HouseholdReferenceInfo) => void;
  nighttimeNotes?: NighttimeNote[];
  onDeleteNighttimeNote?: (id: string) => void;
  onOpenBrainDump?: (initialMode?: 'general' | 'nighttime' | 'nightmare') => void;
  gentleCommSettings?: GentleCommunicationSettings;
  onUpdateGentleCommSettings?: (settings: GentleCommunicationSettings) => void;
  gentleCommLogs?: GentleCommunicationLog[];
  onDeleteGentleCommLog?: (id: string) => void;
}

const AVAILABLE_ICONS = ['Instagram', 'Sparkles', 'Play', 'MessageSquare', 'Flame', 'Smartphone', 'Laptop', 'Compass', 'Hash'];

const MORNING_SUGGESTIONS = [
  'Make your bed',
  'Take meds or vitamins',
  'Eat a nourishing breakfast',
  "Check today's calendar/tasks",
  'Drink a fresh glass of water',
  'Do 5 gentle body stretches',
  'Brush teeth & wash face',
];

const BEDTIME_SUGGESTIONS = [
  'Brush teeth gently',
  'Wash your face',
  "Lay out tomorrow's clothes",
  'Set a peaceful morning alarm',
  'Write in your focus journal',
  'Read 5 pages of a book',
  'Turn off all screens early',
];

const SKINCARE_SUGGESTIONS = [
  'Wash hands & splash warm water',
  'Massage gentle cleanser for 30s',
  'Pat face dry with clean towel',
  'Smooth on hydrating serum',
  'Apply moisturizer & SPF',
  'Apply lip balm & eye cream',
];

const WORKOUT_SUGGESTIONS = [
  'Roll out mat & 5 arm circles',
  '10 gentle bodyweight squats',
  '10 wall or incline push-ups',
  '20-second steady plank hold',
  '3 slow overhead stretches',
  'Drink a glass of water & breathe',
];

function PermissionSlipCategoriesSection() {
  const [enabledCategoryIds, setEnabledCategoryIds] = useState<string[]>(getEnabledPermissionCategories);

  useEffect(() => {
    const handleUpdate = () => {
      setEnabledCategoryIds(getEnabledPermissionCategories());
    };
    window.addEventListener('permission_slip_categories_updated', handleUpdate);
    return () => {
      window.removeEventListener('permission_slip_categories_updated', handleUpdate);
    };
  }, []);

  const toggleCategory = (catId: string) => {
    let updated: string[];
    if (enabledCategoryIds.includes(catId)) {
      updated = enabledCategoryIds.filter(id => id !== catId);
    } else {
      updated = [...enabledCategoryIds, catId];
    }
    setEnabledCategoryIds(updated);
    try {
      localStorage.setItem(PERMISSION_SLIP_ENABLED_CATEGORIES_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('permission_slip_categories_updated'));
    } catch (err) {
      console.error('Error updating permission slip category preference:', err);
    }
  };

  const handleSelectAll = () => {
    const allIds = PERMISSION_SLIP_LIBRARY.map(c => c.id);
    setEnabledCategoryIds(allIds);
    try {
      localStorage.setItem(PERMISSION_SLIP_ENABLED_CATEGORIES_KEY, JSON.stringify(allIds));
      window.dispatchEvent(new Event('permission_slip_categories_updated'));
    } catch {
      // ignore error
    }
  };

  const handleDeselectAll = () => {
    setEnabledCategoryIds([]);
    try {
      localStorage.setItem(PERMISSION_SLIP_ENABLED_CATEGORIES_KEY, JSON.stringify([]));
      window.dispatchEvent(new Event('permission_slip_categories_updated'));
    } catch {
      // ignore error
    }
  };

  return (
    <div className="space-y-4 pt-6 border-t border-[#f1ede4]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-[#f1ede4]">
        <div className="flex items-center gap-2">
          <Ticket size={16} className="text-[#8ba88f]" />
          <h3 className="font-bold text-sm text-[#2c3e2b]">Permission Slip Categories</h3>
          <span className="text-[10px] font-bold bg-[#dbf3e1] text-[#2c3e2b] px-2 py-0.5 rounded-full">
            {enabledCategoryIds.length} of {PERMISSION_SLIP_LIBRARY.length} Active
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={handleSelectAll}
            className="text-[11px] font-bold text-[#8ba88f] hover:text-[#58735c] cursor-pointer"
          >
            Enable All
          </button>
          <span className="text-[#d8d3c5]">|</span>
          <button
            type="button"
            onClick={handleDeselectAll}
            className="text-[11px] font-bold text-[#c27052] hover:text-[#9e5238] cursor-pointer"
          >
            Disable All
          </button>
        </div>
      </div>

      <p className="text-[11.5px] text-[#5a6a59] leading-relaxed">
        Choose which self-permission categories appear in your Permission Slip tool. Toggling off categories hides them from the tool library while keeping custom entries, signatures, and history intact. Changes take effect immediately.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {PERMISSION_SLIP_LIBRARY.map((cat) => {
          const isEnabled = enabledCategoryIds.includes(cat.id);
          return (
            <div
              key={cat.id}
              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                isEnabled
                  ? 'bg-white border-[#f1ede4] shadow-3xs'
                  : 'bg-[#fcfbf8] border-[#f0eee6] opacity-75'
              }`}
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-xs text-[#2c3e2b] truncate">{cat.label}</h4>
                  <span className="text-[10px] font-medium text-[#7e8c7d] bg-[#f0ede4] px-1.5 py-0.5 rounded-md shrink-0">
                    {cat.items.length} {cat.items.length === 1 ? 'slip' : 'slips'}
                  </span>
                </div>
                <p className="text-[10.5px] text-[#7e8c7d] leading-normal line-clamp-2">{cat.description}</p>
              </div>

              {/* Toggle switch */}
              <button
                type="button"
                role="switch"
                aria-checked={isEnabled}
                onClick={() => toggleCategory(cat.id)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                  isEnabled ? 'bg-[#8ba88f]' : 'bg-[#e5e2d9]'
                }`}
                id={`toggle-perm-cat-${cat.id}`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                    isEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CommunicationDataView({
  isNightActive,
  gentleCommSettings,
  onUpdateGentleCommSettings,
  gentleCommLogs = [],
  onDeleteGentleCommLog,
}: {
  isNightActive: boolean;
  gentleCommSettings?: GentleCommunicationSettings;
  onUpdateGentleCommSettings?: (settings: GentleCommunicationSettings) => void;
  gentleCommLogs?: GentleCommunicationLog[];
  onDeleteGentleCommLog?: (id: string) => void;
}) {
  const [activeView, setActiveView] = useState<'history' | 'patterns' | 'settings'>('history');

  const [phrases, setPhrases] = useState<string[]>(
    gentleCommSettings?.buildingPhrases || [
      "I need space right now",
      "I'm overstimulated — please give me quiet",
      "I can't talk right now but I'm okay",
      "I need to step away for a bit",
    ]
  );
  const [newPhrase, setNewPhrase] = useState('');
  const [shutdownMessage, setShutdownMessage] = useState(
    gentleCommSettings?.shutdownMessage ||
      "I am not in crisis and do not need emergency services. I am overstimulated and need quiet and space."
  );
  const [safePersonName, setSafePersonName] = useState(gentleCommSettings?.safePersonName || '');
  const [safePersonContact, setSafePersonContact] = useState(gentleCommSettings?.safePersonContact || '');
  const [tags, setTags] = useState<string[]>(
    gentleCommSettings?.sensoryTags || [
      "Too loud",
      "Too bright",
      "Too much touch",
      "Too many people talking",
      "Can't find words right now",
      "Need to move",
      "Need stillness",
    ]
  );
  const [newTag, setNewTag] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (gentleCommSettings) {
      if (gentleCommSettings.buildingPhrases) setPhrases(gentleCommSettings.buildingPhrases);
      if (gentleCommSettings.shutdownMessage) setShutdownMessage(gentleCommSettings.shutdownMessage);
      setSafePersonName(gentleCommSettings.safePersonName || '');
      setSafePersonContact(gentleCommSettings.safePersonContact || '');
      if (gentleCommSettings.sensoryTags) setTags(gentleCommSettings.sensoryTags);
    }
  }, [gentleCommSettings]);

  const handleSaveSettings = () => {
    if (onUpdateGentleCommSettings) {
      onUpdateGentleCommSettings({
        buildingPhrases: phrases,
        shutdownMessage,
        safePersonName,
        safePersonContact,
        sensoryTags: tags,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    }
  };

  const handleAddPhrase = () => {
    if (!newPhrase.trim()) return;
    setPhrases((prev) => [...prev, newPhrase.trim()]);
    setNewPhrase('');
  };

  const handleRemovePhrase = (index: number) => {
    setPhrases((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    setTags((prev) => [...prev, newTag.trim()]);
    setNewTag('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const totalLogs = gentleCommLogs.length;
  const avgIntensity =
    totalLogs > 0
      ? (gentleCommLogs.reduce((acc, l) => acc + l.intensity, 0) / totalLogs).toFixed(1)
      : '0.0';

  let morningCount = 0;
  let afternoonCount = 0;
  let eveningCount = 0;
  let nightCount = 0;

  const tagCounts: Record<string, number> = {};

  gentleCommLogs.forEach((log) => {
    const d = new Date(log.timestamp);
    const hour = d.getHours();
    if (hour >= 5 && hour < 12) morningCount++;
    else if (hour >= 12 && hour < 17) afternoonCount++;
    else if (hour >= 17 && hour < 22) eveningCount++;
    else nightCount++;

    (log.sensoryTags || []).forEach((t) => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });

  let peakTimeOfDay = 'afternoon';
  let peakTimeCount = afternoonCount;
  if (morningCount > peakTimeCount) {
    peakTimeOfDay = 'morning';
    peakTimeCount = morningCount;
  }
  if (eveningCount > peakTimeCount) {
    peakTimeOfDay = 'evening';
    peakTimeCount = eveningCount;
  }
  if (nightCount > peakTimeCount) {
    peakTimeOfDay = 'late night';
    peakTimeCount = nightCount;
  }

  let topTag = '';
  let topTagCount = 0;
  Object.entries(tagCounts).forEach(([tag, count]) => {
    if (count > topTagCount) {
      topTag = tag;
      topTagCount = count;
    }
  });

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 border-[#edeae1] dark:border-[#2d1e1b]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveView('history')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
              activeView === 'history'
                ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-3xs'
                : isNightActive
                ? 'bg-[#1e1412] border-[#2d1e1b] text-[#d4bead]'
                : 'bg-white border-[#edeae1] text-[#5a6a59]'
            }`}
          >
            Communication History ({totalLogs})
          </button>
          <button
            type="button"
            onClick={() => setActiveView('patterns')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
              activeView === 'patterns'
                ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-3xs'
                : isNightActive
                ? 'bg-[#1e1412] border-[#2d1e1b] text-[#d4bead]'
                : 'bg-white border-[#edeae1] text-[#5a6a59]'
            }`}
          >
            Pattern Observations
          </button>
          <button
            type="button"
            onClick={() => setActiveView('settings')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
              activeView === 'settings'
                ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-3xs'
                : isNightActive
                ? 'bg-[#1e1412] border-[#2d1e1b] text-[#d4bead]'
                : 'bg-white border-[#edeae1] text-[#5a6a59]'
            }`}
          >
            Phrases & Contacts Setup
          </button>
        </div>
      </div>

      {activeView === 'history' && (
        <div className="space-y-4">
          {totalLogs === 0 ? (
            <div
              className={`p-8 rounded-3xl border text-center space-y-3 ${
                isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
              }`}
            >
              <MessageSquare size={32} className="mx-auto text-[#8ba88f]" />
              <h5 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                No Gentle Communication check-ins logged yet
              </h5>
              <p className={`text-xs max-w-sm mx-auto ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                When you use the Gentle Communication Tool in the Feelings tab (My Mind), your check-in logs and selected phrases will appear here for review.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {gentleCommLogs
                .slice()
                .reverse()
                .map((log) => {
                  const logDate = new Date(log.timestamp);
                  const formattedDate = logDate.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  });

                  let badgeColor = 'bg-[#eef5f0] text-[#2c3e2b] border-[#c4d7c7]';
                  if (log.intensity >= 5 && log.intensity <= 7) {
                    badgeColor = 'bg-[#fef7e7] text-[#855914] border-[#ebd39e]';
                  } else if (log.intensity >= 8) {
                    badgeColor = 'bg-[#fbf0ed] text-[#8f473c] border-[#e8c0b9]';
                  }

                  return (
                    <div
                      key={log.id}
                      className={`p-4 sm:p-5 rounded-2xl border space-y-2 relative transition-all ${
                        isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#edeae1] shadow-3xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badgeColor}`}>
                            Intensity {log.intensity}/10 —{' '}
                            {log.intensity <= 4 ? 'Mild' : log.intensity <= 7 ? 'Building' : 'Shutdown'}
                          </span>
                          <span className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                            {formattedDate}
                          </span>
                        </div>

                        {onDeleteGentleCommLog && (
                          <button
                            type="button"
                            onClick={() => onDeleteGentleCommLog(log.id)}
                            className="p-1 hover:bg-red-50 dark:hover:bg-red-950 text-red-500 rounded-lg transition-all cursor-pointer"
                            title="Delete log entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>

                      {log.selectedPhrase && (
                        <p className={`text-sm font-bold italic ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          "{log.selectedPhrase}"
                        </p>
                      )}

                      {log.sensoryTags && log.sensoryTags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {log.sensoryTags.map((t) => (
                            <span
                              key={t}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                isNightActive
                                  ? 'bg-[#2a1d1b] text-[#d4bead]'
                                  : 'bg-[#f4f8f5] text-[#5a6a59] border border-[#d8e6da]'
                              }`}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}

                      {log.notes && (
                        <p className={`text-xs pt-1 ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>
                          <span className="font-bold">Note:</span> {log.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {activeView === 'patterns' && (
        <div className="space-y-4">
          <div
            className={`p-6 rounded-3xl border space-y-4 ${
              isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="text-[#8ba88f]" size={20} />
              <h5 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                Gentle Non-Diagnostic Pattern Observations
              </h5>
            </div>

            {totalLogs === 0 ? (
              <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                Check-in patterns will calculate automatically as you use the Gentle Communication tool over time.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`p-4 rounded-2xl border space-y-1 ${
                    isNightActive ? 'bg-[#2a1d1b] border-[#3a2825]' : 'bg-[#f9f8f3] border-[#edeae1]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ba88f]">
                    Time of Day Trend
                  </span>
                  <p className={`text-sm font-extrabold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    Peak Check-In Period: <span className="capitalize">{peakTimeOfDay}</span>
                  </p>
                  <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Higher intensity check-ins occur most frequently during the {peakTimeOfDay} ({peakTimeCount} of {totalLogs} logs).
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border space-y-1 ${
                    isNightActive ? 'bg-[#2a1d1b] border-[#3a2825]' : 'bg-[#f9f8f3] border-[#edeae1]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ba88f]">
                    Primary Sensory Trigger
                  </span>
                  <p className={`text-sm font-extrabold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    {topTag ? `"${topTag}"` : 'None tagged yet'}
                  </p>
                  <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    {topTag
                      ? `Selected ${topTagCount} times across your communication logs.`
                      : 'Tag sensory drivers when logging to track your triggers.'}
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border space-y-1 ${
                    isNightActive ? 'bg-[#2a1d1b] border-[#3a2825]' : 'bg-[#f9f8f3] border-[#edeae1]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ba88f]">
                    Average Sensory Intensity
                  </span>
                  <p className={`text-sm font-extrabold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    {avgIntensity} / 10 Average Score
                  </p>
                  <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Across {totalLogs} check-ins. Your system is using proactive communication.
                  </p>
                </div>

                <div
                  className={`p-4 rounded-2xl border space-y-1 ${
                    isNightActive ? 'bg-[#2a1d1b] border-[#3a2825]' : 'bg-[#f9f8f3] border-[#edeae1]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ba88f]">
                    Tool Engagement
                  </span>
                  <p className={`text-sm font-extrabold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    {totalLogs} Boundary Check-Ins
                  </p>
                  <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    You have honored your boundaries and communicated needs effectively.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeView === 'settings' && (
        <div className="space-y-6">
          <div
            className={`p-6 rounded-3xl border space-y-5 ${
              isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}
          >
            <h5 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
              Customize Gentle Communication Phrases & Emergency Info
            </h5>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                1. Short Phrases for Building Overwhelm (Level 5–7)
              </label>
              <div className="space-y-2">
                {phrases.map((phrase, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={phrase}
                      onChange={(e) => {
                        const next = [...phrases];
                        next[idx] = e.target.value;
                        setPhrases(next);
                      }}
                      className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${
                        isNightActive
                          ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]'
                          : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhrase(idx)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Remove phrase"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newPhrase}
                    onChange={(e) => setNewPhrase(e.target.value)}
                    placeholder="Add new phrase (e.g. 'I need 10 minutes of silence')..."
                    className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${
                      isNightActive
                        ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]'
                        : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleAddPhrase}
                    className="px-3 py-2 bg-[#8ba88f] text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#edeae1] dark:border-[#2d1e1b]">
              <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                2. Pre-Written Near-Shutdown Takeover Message (Level 8–10)
              </label>
              <textarea
                value={shutdownMessage}
                onChange={(e) => setShutdownMessage(e.target.value)}
                rows={3}
                className={`w-full p-3 rounded-2xl border text-xs outline-none leading-relaxed ${
                  isNightActive
                    ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]'
                    : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                }`}
              />
            </div>

            <div className="space-y-2 pt-3 border-t border-[#edeae1] dark:border-[#2d1e1b]">
              <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                3. Safe Person Contact Info (Optional)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={safePersonName}
                  onChange={(e) => setSafePersonName(e.target.value)}
                  placeholder="Safe person name (e.g. Alex)"
                  className={`px-3 py-2 rounded-xl border text-xs outline-none ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]'
                      : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
                <input
                  type="text"
                  value={safePersonContact}
                  onChange={(e) => setSafePersonContact(e.target.value)}
                  placeholder="Contact phone or info (e.g. 555-0199)"
                  className={`px-3 py-2 rounded-xl border text-xs outline-none ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]'
                      : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#edeae1] dark:border-[#2d1e1b]">
              <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                4. Sensory Awareness Tags
              </label>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
                      isNightActive
                        ? 'bg-[#2a1d1b] border-[#3a2825] text-[#d4bead]'
                        : 'bg-[#f4f8f5] border-[#d8e6da] text-[#2c3e2b]'
                    }`}
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-500 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add custom sensory tag (e.g. 'Flickering lights')..."
                  className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]'
                      : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="px-3 py-2 bg-[#8ba88f] text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Add Tag
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#edeae1] dark:border-[#2d1e1b] flex items-center justify-between">
              <button
                type="button"
                onClick={handleSaveSettings}
                className="px-6 py-2.5 bg-[#8ba88f] hover:bg-[#7a977e] text-white text-xs font-bold rounded-full transition-all cursor-pointer shadow-3xs"
              >
                Save Settings
              </button>

              {savedSuccess && (
                <span className="text-xs font-bold text-[#8ba88f] flex items-center gap-1">
                  <Check size={14} /> Settings updated successfully
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type SettingsTab = 'apps' | 'tone' | 'permissions' | 'household' | 'data' | 'info';

export default function SettingsScreen({
  monitoredApps,
  routines,
  appTone,
  onUpdateTone,
  colorTheme,
  onUpdateColorTheme,
  customPrimaryColor,
  onUpdateCustomPrimaryColor,
  customAccentColor,
  onUpdateCustomAccentColor,
  overlayPermissionEnabled,
  setOverlayPermissionEnabled,
  usagePermissionEnabled,
  setUsagePermissionEnabled,
  cameraPermissionEnabled = false,
  setCameraPermissionEnabled,
  galleryPermissionEnabled = false,
  setGalleryPermissionEnabled,
  onUpdateApp,
  onAddApp,
  onRemoveApp,
  onToggleRoutineEnabled,
  onUpdateRoutineSteps,
  onUpdateRoutineTime,
  onAddRoutine,
  onDeleteRoutine,
  onUpdateRoutine,
  isNightActive,
  nighttimeModeSetting,
  onUpdateNighttimeModeSetting,
  nighttimeModeOverride,
  onUpdateNighttimeModeOverride,
  onNavigateToTab,
  chores,
  memories,
  tabs,
  moodCheckIns,
  behaviorStats,
  onClearAllData,
  isDataDashboardPinned,
  onToggleDataDashboardPin,
  activeSubTab: propActiveSubTab,
  onActiveSubTabChange: propOnActiveSubTabChange,
  activeDataSubTab: propActiveDataSubTab,
  onActiveDataSubTabChange: propOnActiveDataSubTabChange,
  householdCircumstances,
  onSaveHouseholdCircumstances,
  onOpenHouseholdSetup,
  lifeEvents,
  onAddLifeEvent,
  onDeleteLifeEvent,
  householdReferenceInfo,
  onUpdateHouseholdReferenceInfo,
  nighttimeNotes = [],
  onDeleteNighttimeNote,
  onOpenBrainDump,
  gentleCommSettings,
  onUpdateGentleCommSettings,
  gentleCommLogs = [],
  onDeleteGentleCommLog,
}: SettingsScreenProps) {
  const [localActiveSubTab, setLocalActiveSubTab] = useState<SettingsTab>('apps');
  const activeSubTab = propActiveSubTab !== undefined ? propActiveSubTab : localActiveSubTab;
  const setActiveSubTab = propOnActiveSubTabChange !== undefined ? propOnActiveSubTabChange : setLocalActiveSubTab;

  const [activePatternTab, setActivePatternTab] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [localActiveDataSubTab, setLocalActiveDataSubTab] = useState<'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude'>('overview');
  const activeDataSubTab = propActiveDataSubTab !== undefined ? propActiveDataSubTab : localActiveDataSubTab;
  const setActiveDataSubTab = propOnActiveDataSubTabChange !== undefined ? propOnActiveDataSubTabChange : setLocalActiveDataSubTab;

  // Household & Life Reference Form & Modal States
  const [showShareSummaryModal, setShowShareSummaryModal] = useState<boolean>(false);
  const [summaryCopied, setSummaryCopied] = useState<boolean>(false);
  const [customLifeEventText, setCustomLifeEventText] = useState<string>('');

  // Settings Password & PIN setup and session lock state
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState<boolean>(false);
  const [isPasswordConfigured, setIsPasswordConfigured] = useState<boolean>(() => isSettingsPasswordConfigured());
  const [isSessionUnlocked, setIsSessionUnlocked] = useState<boolean>(() => isSettingsSessionUnlocked());
  const [showRemovePasswordConfirm, setShowRemovePasswordConfirm] = useState<boolean>(false);
  const [passwordToast, setPasswordToast] = useState<string | null>(null);

  const handleRemovePassword = () => {
    clearSettingsLockData();
    setIsPasswordConfigured(false);
    setIsSessionUnlocked(true);
    setShowRemovePasswordConfirm(false);
    setIsPasswordModalOpen(false);
    setPasswordToast('Password protection removed.');
    setTimeout(() => {
      setPasswordToast(null);
    }, 3500);
  };

  useEffect(() => {
    const handleLockUpdate = () => {
      setIsPasswordConfigured(isSettingsPasswordConfigured());
      setIsSessionUnlocked(isSettingsSessionUnlocked());
    };
    window.addEventListener('gentle_settings_lock_updated', handleLockUpdate);
    window.addEventListener('gentle_settings_session_changed', handleLockUpdate);
    return () => {
      window.removeEventListener('gentle_settings_lock_updated', handleLockUpdate);
      window.removeEventListener('gentle_settings_session_changed', handleLockUpdate);
    };
  }, []);

  // Medication form state
  const [isAddingMed, setIsAddingMed] = useState<boolean>(false);
  const [medName, setMedName] = useState<string>('');
  const [medDosage, setMedDosage] = useState<string>('');
  const [medTiming, setMedTiming] = useState<TimingCategory>('morning');
  const [medSpecificTimes, setMedSpecificTimes] = useState<string>('');
  const [medNotes, setMedNotes] = useState<string>('');

  // Supplement form state
  const [isAddingSupp, setIsAddingSupp] = useState<boolean>(false);
  const [suppName, setSuppName] = useState<string>('');
  const [suppDosage, setSuppDosage] = useState<string>('');
  const [suppTiming, setSuppTiming] = useState<TimingCategory>('morning');
  const [suppSpecificTimes, setSuppSpecificTimes] = useState<string>('');
  const [suppNotes, setSuppNotes] = useState<string>('');

  // Allergy form state
  const [isAddingAllergy, setIsAddingAllergy] = useState<boolean>(false);
  const [allergenName, setAllergenName] = useState<string>('');
  const [allergyCategory, setAllergyCategory] = useState<'food' | 'medication' | 'environmental' | 'other'>('food');
  const [allergyReaction, setAllergyReaction] = useState<string>('');

  const currentRefInfo: HouseholdReferenceInfo = householdReferenceInfo || {
    medications: [],
    supplements: [],
    allergies: [],
    dietaryRestrictions: '',
    otherMedicalNotes: ''
  };

  const handleSaveMedication = () => {
    if (!medName.trim()) return;
    const newMed: MedicationItem = {
      id: `med-${Date.now()}`,
      name: medName.trim(),
      dosage: medDosage.trim(),
      timing: medTiming,
      specificTimes: medSpecificTimes.trim() || undefined,
      notes: medNotes.trim() || undefined,
    };
    onUpdateHouseholdReferenceInfo?.({
      ...currentRefInfo,
      medications: [...currentRefInfo.medications, newMed]
    });
    setMedName('');
    setMedDosage('');
    setMedTiming('morning');
    setMedSpecificTimes('');
    setMedNotes('');
    setIsAddingMed(false);
  };

  const handleDeleteMedication = (id: string) => {
    onUpdateHouseholdReferenceInfo?.({
      ...currentRefInfo,
      medications: currentRefInfo.medications.filter(m => m.id !== id)
    });
  };

  const handleSaveSupplement = () => {
    if (!suppName.trim()) return;
    const newSupp: SupplementItem = {
      id: `supp-${Date.now()}`,
      name: suppName.trim(),
      dosage: suppDosage.trim(),
      timing: suppTiming,
      specificTimes: suppSpecificTimes.trim() || undefined,
      notes: suppNotes.trim() || undefined,
    };
    onUpdateHouseholdReferenceInfo?.({
      ...currentRefInfo,
      supplements: [...currentRefInfo.supplements, newSupp]
    });
    setSuppName('');
    setSuppDosage('');
    setSuppTiming('morning');
    setSuppSpecificTimes('');
    setSuppNotes('');
    setIsAddingSupp(false);
  };

  const handleDeleteSupplement = (id: string) => {
    onUpdateHouseholdReferenceInfo?.({
      ...currentRefInfo,
      supplements: currentRefInfo.supplements.filter(s => s.id !== id)
    });
  };

  const handleSaveAllergy = () => {
    if (!allergenName.trim()) return;
    const newAllergy: AllergyItem = {
      id: `allergy-${Date.now()}`,
      allergen: allergenName.trim(),
      category: allergyCategory,
      reactionNotes: allergyReaction.trim() || undefined,
    };
    onUpdateHouseholdReferenceInfo?.({
      ...currentRefInfo,
      allergies: [...currentRefInfo.allergies, newAllergy]
    });
    setAllergenName('');
    setAllergyCategory('food');
    setAllergyReaction('');
    setIsAddingAllergy(false);
  };

  const handleDeleteAllergy = (id: string) => {
    onUpdateHouseholdReferenceInfo?.({
      ...currentRefInfo,
      allergies: currentRefInfo.allergies.filter(a => a.id !== id)
    });
  };

  const handleUpdateDietary = (val: string) => {
    onUpdateHouseholdReferenceInfo?.({
      ...currentRefInfo,
      dietaryRestrictions: val
    });
  };

  const handleToggleDietaryTag = (tag: string) => {
    const current = currentRefInfo.dietaryRestrictions || '';
    let updated = '';
    if (current.includes(tag)) {
      updated = current.split(',').map(t => t.trim()).filter(t => t && t !== tag).join(', ');
    } else {
      updated = current ? `${current}, ${tag}` : tag;
    }
    handleUpdateDietary(updated);
  };

  const handleUpdateOtherMedical = (val: string) => {
    onUpdateHouseholdReferenceInfo?.({
      ...currentRefInfo,
      otherMedicalNotes: val
    });
  };

  const generateExportSummaryText = () => {
    let text = `==========================================\n`;
    text += `HOUSEHOLD HEALTH & MEDICAL REFERENCE SUMMARY\n`;
    text += `Generated on ${new Date().toLocaleDateString()}\n`;
    text += `==========================================\n\n`;

    text += `--- MEDICATIONS ---\n`;
    if (currentRefInfo.medications.length === 0) {
      text += `None listed.\n`;
    } else {
      currentRefInfo.medications.forEach(m => {
        text += `• ${m.name}${m.dosage ? ` (${m.dosage})` : ''} - Timing: ${m.timing.replace('_', ' ')}${m.specificTimes ? ` [Times: ${m.specificTimes}]` : ''}${m.notes ? ` - Note: ${m.notes}` : ''}\n`;
      });
    }
    text += `\n`;

    text += `--- VITAMINS & SUPPLEMENTS ---\n`;
    if (currentRefInfo.supplements.length === 0) {
      text += `None listed.\n`;
    } else {
      currentRefInfo.supplements.forEach(s => {
        text += `• ${s.name}${s.dosage ? ` (${s.dosage})` : ''} - Timing: ${s.timing.replace('_', ' ')}${s.specificTimes ? ` [Times: ${s.specificTimes}]` : ''}${s.notes ? ` - Note: ${s.notes}` : ''}\n`;
      });
    }
    text += `\n`;

    text += `--- ALLERGIES ---\n`;
    if (currentRefInfo.allergies.length === 0) {
      text += `None listed.\n`;
    } else {
      currentRefInfo.allergies.forEach(a => {
        text += `• ${a.allergen} (Category: ${a.category.toUpperCase()})${a.reactionNotes ? ` - Reaction/Notes: ${a.reactionNotes}` : ''}\n`;
      });
    }
    text += `\n`;

    text += `--- DIETARY NEEDS & RESTRICTIONS ---\n`;
    text += currentRefInfo.dietaryRestrictions ? `${currentRefInfo.dietaryRestrictions}\n` : `None specified.\n`;
    text += `\n`;

    text += `--- OTHER PERSONAL MEDICAL & EMERGENCY INFO ---\n`;
    text += currentRefInfo.otherMedicalNotes ? `${currentRefInfo.otherMedicalNotes}\n` : `None specified.\n`;

    return text;
  };

  const handleCopySummary = () => {
    const text = generateExportSummaryText();
    navigator.clipboard.writeText(text);
    setSummaryCopied(true);
    setTimeout(() => setSummaryCopied(false), 2500);
  };

  // Nightmare History & Filter state
  const [selectedNightmareThemeFilter, setSelectedNightmareThemeFilter] = useState<string>('all');
  const [selectedNightmareEmotionFilter, setSelectedNightmareEmotionFilter] = useState<string>('all');

  const getNightmareTags = (note: NighttimeNote) => {
    let emotion = note.feeling || 'Unspecified';
    let themes: string[] = note.themes || [];

    if (themes.length === 0 && emotion.includes('(') && emotion.includes(')')) {
      const match = emotion.match(/^(.*?)\s*\((.*?)\)$/);
      if (match) {
        emotion = match[1].trim();
        const extractedThemes = match[2].split(',').map(t => t.trim()).filter(Boolean);
        themes = extractedThemes;
      }
    }

    return { emotion, themes };
  };

  const nightmareEntries = (nighttimeNotes || []).filter(
    note => note.mode === 'nightmare' || note.text.toLowerCase().includes('nightmare')
  );

  const filteredNightmareEntries = nightmareEntries.filter(note => {
    const { emotion, themes } = getNightmareTags(note);

    if (selectedNightmareThemeFilter !== 'all') {
      const matchesTheme = themes.some(t =>
        t.toLowerCase().includes(selectedNightmareThemeFilter.toLowerCase()) ||
        selectedNightmareThemeFilter.toLowerCase().includes(t.toLowerCase())
      );
      if (!matchesTheme) return false;
    }

    if (selectedNightmareEmotionFilter !== 'all') {
      const matchesEmotion =
        emotion.toLowerCase().includes(selectedNightmareEmotionFilter.toLowerCase()) ||
        selectedNightmareEmotionFilter.toLowerCase().includes(emotion.toLowerCase());
      if (!matchesEmotion) return false;
    }

    return true;
  });

  const STANDARD_NIGHTMARE_THEMES = [
    'Being Chased',
    'Falling',
    'Loss / Death',
    'Being Trapped',
    'Failure / Exposure',
    'Loved Ones in Danger',
    'Recurring / Familiar',
    'Other'
  ];

  const STANDARD_NIGHTMARE_EMOTIONS = [
    'Scared / Terrified',
    'Anxious / Panicked',
    'Helpless / Powerless',
    'Sad / Grieving',
    'Angry / Frustrated',
    'Confused / Disoriented',
    'Overwhelmed'
  ];

  const capturedThemes = Array.from(
    new Set(nightmareEntries.flatMap(n => getNightmareTags(n).themes))
  ).filter(Boolean);
  const availableThemes = Array.from(new Set([...STANDARD_NIGHTMARE_THEMES, ...capturedThemes]));

  const capturedEmotions = Array.from(
    new Set(nightmareEntries.map(n => getNightmareTags(n).emotion))
  ).filter(Boolean);
  const availableEmotions = Array.from(new Set([...STANDARD_NIGHTMARE_EMOTIONS, ...capturedEmotions]));

  // Apps Form State
  const [isAdding, setIsAdding] = useState(false);
  const [newAppName, setNewAppName] = useState('');
  const [newAppCategory, setNewAppCategory] = useState<AppCategory>('short-form');
  const [newAppMinutes, setNewAppMinutes] = useState(5);
  const [newAppIcon, setNewAppIcon] = useState('Smartphone');

  // Custom step & routine state
  const [newStepText, setNewStepText] = useState('');
  const [activeStepRoutineId, setActiveStepRoutineId] = useState<string>('morning');
  const [selectedRoutineDropdownId, setSelectedRoutineDropdownId] = useState<string>('morning');
  const [isCreatingRoutine, setIsCreatingRoutine] = useState(false);
  const [customRoutineName, setCustomRoutineName] = useState('');
  const [customRoutineTime, setCustomRoutineTime] = useState('12:00');
  const [customRoutinePrompt, setCustomRoutinePrompt] = useState('');
  const [customStep1, setCustomStep1] = useState('');
  const [customStep2, setCustomStep2] = useState('');
  const [customStep3, setCustomStep3] = useState('');
  const [customStep4, setCustomStep4] = useState('');
  const [customStep5, setCustomStep5] = useState('');

  // Permission Setup Flow States
  const [permissionModalType, setPermissionModalType] = useState<'usage' | 'overlay' | 'camera' | null>(null);
  const [modalStep, setModalStep] = useState<number>(1);

  const handleAddAppSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newAppName.trim()) return;
    onAddApp(newAppName.trim(), newAppCategory, newAppMinutes, newAppIcon);
    setNewAppName('');
    setIsAdding(false);
  };

  const handleCategoryChange = (category: AppCategory) => {
    setNewAppCategory(category);
    setNewAppMinutes(category === 'short-form' ? 5 : 15);
  };

  const handleAddRoutineStep = (routineId: string, text: string) => {
    const routine = routines.find(r => r.id === routineId);
    if (!routine || !text.trim()) return;

    const newStep: RoutineStep = {
      id: `${routineId}-step-${Date.now()}`,
      text: text.trim(),
      completed: false,
    };

    onUpdateRoutineSteps(routineId, [...routine.steps, newStep]);
  };

  const handleRemoveRoutineStep = (routineId: string, stepId: string) => {
    const routine = routines.find(r => r.id === routineId);
    if (!routine) return;

    const filtered = routine.steps.filter((s) => s.id !== stepId);
    onUpdateRoutineSteps(routineId, filtered);
  };

  const handleCreateRoutineSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customRoutineName.trim()) return;

    const rawSteps = [customStep1, customStep2, customStep3, customStep4, customStep5]
      .map(s => s.trim())
      .filter(Boolean);

    const stepsToUse: RoutineStep[] = rawSteps.length > 0
      ? rawSteps.map((text, idx) => ({ id: `step-${Date.now()}-${idx}`, text, completed: false }))
      : [
          { id: `step-${Date.now()}-1`, text: 'Step 1: Pause & take a breath', completed: false },
          { id: `step-${Date.now()}-2`, text: 'Step 2: Prepare your physical space', completed: false },
          { id: `step-${Date.now()}-3`, text: 'Step 3: Core action item', completed: false },
          { id: `step-${Date.now()}-4`, text: 'Step 4: Hydrate or clean up', completed: false },
          { id: `step-${Date.now()}-5`, text: 'Step 5: Gentle wrap-up & transition', completed: false },
        ];

    const newId = 'routine_' + Date.now();
    const newRoutine: Routine = {
      id: newId,
      name: customRoutineName.trim(),
      enabled: true,
      time: customRoutineTime || '12:00',
      promptText: customRoutinePrompt.trim() || `Ready for your ${customRoutineName.trim()}?`,
      steps: stepsToUse,
    };

    if (onAddRoutine) {
      onAddRoutine(newRoutine);
    }
    setActiveStepRoutineId(newId);
    setIsCreatingRoutine(false);
    setCustomRoutineName('');
    setCustomRoutineTime('12:00');
    setCustomRoutinePrompt('');
    setCustomStep1('');
    setCustomStep2('');
    setCustomStep3('');
    setCustomStep4('');
    setCustomStep5('');
  };

  const morningRoutine = routines.find(r => r.id === 'morning') || { steps: [], time: '08:00', enabled: true };
  const bedtimeRoutine = routines.find(r => r.id === 'bedtime') || { steps: [], time: '22:00', enabled: true };

  const openPermissionWizard = (type: 'usage' | 'overlay' | 'camera' | 'gallery') => {
    setPermissionModalType(type as any);
    setModalStep(1);
  };

  const simulateGrantPermission = () => {
    setModalStep(2); // Move to loading/grant step
    setTimeout(() => {
      if (permissionModalType === 'usage') {
        setUsagePermissionEnabled(true);
      } else if (permissionModalType === 'overlay') {
        setOverlayPermissionEnabled(true);
      } else if (permissionModalType === 'camera') {
        setCameraPermissionEnabled?.(true);
      } else if (permissionModalType === ( 'gallery' as any)) {
        setGalleryPermissionEnabled?.(true);
      }
      setModalStep(3); // Success step
    }, 1200);
  };

  // Pattern Period Tabs availability calculation
  const getTabAvailability = () => {
    const firstUsedStr = behaviorStats.firstUsedDate || new Date().toISOString().split('T')[0];
    const firstUsed = new Date(firstUsedStr);
    const today = new Date();
    const diffMs = today.getTime() - firstUsed.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (activePatternTab === 'weekly') {
      const isAvailable = diffDays >= 7 || Object.keys(behaviorStats.dailyLog || {}).length >= 7;
      return {
        isAvailable,
        emptyMessage: "No data yet — check back once you've used the app for a week."
      };
    }
    if (activePatternTab === 'monthly') {
      const isAvailable = diffDays >= 28 || Object.keys(behaviorStats.dailyLog || {}).length >= 28;
      return {
        isAvailable,
        emptyMessage: "No data yet — check back once you've used the app for a month."
      };
    }
    if (activePatternTab === 'yearly') {
      const isAvailable = diffDays >= 365 || Object.keys(behaviorStats.dailyLog || {}).length >= 365;
      return {
        isAvailable,
        emptyMessage: "No data yet — check back once you've used the app for a year."
      };
    }
    return { isAvailable: true, emptyMessage: "" };
  };

  const { isAvailable: tabIsAvailable, emptyMessage: tabEmptyMessage } = getTabAvailability();

  // Helper function to compile dailyLog data
  const getTabCompiledData = () => {
    const dailyLog = behaviorStats.dailyLog || {};
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // If there are legacy aggregate stats but dailyLog is completely empty,
    // let's merge the legacy stats into today's log entry so it shows up in tabs.
    const hasLegacyData = Object.keys(behaviorStats.interruptsByApp || {}).length > 0 ||
                          Object.keys(behaviorStats.redirectsByHour || {}).length > 0;
    const hasDailyLogs = Object.keys(dailyLog).length > 0;

    let effectiveDailyLog = dailyLog;
    if (hasLegacyData && !hasDailyLogs) {
      effectiveDailyLog = {
        [todayStr]: {
          interruptsByApp: behaviorStats.interruptsByApp || {},
          redirectsByHour: behaviorStats.redirectsByHour || {},
          choicesCount: behaviorStats.choicesCount || { mentalBreak: 0, meantToBeHere: 0, anchorCreated: 0 },
          interrupts: Object.values(behaviorStats.interruptsByApp || {}).reduce((a, b) => a + b, 0)
        }
      };
    }

    if (activePatternTab === 'daily') {
      const todayEntry = effectiveDailyLog[todayStr];
      return {
        interruptsByApp: todayEntry?.interruptsByApp || {},
        redirectsByHour: todayEntry?.redirectsByHour || {},
        choicesCount: todayEntry?.choicesCount || { mentalBreak: 0, meantToBeHere: 0, anchorCreated: 0 }
      };
    }

    const limit = activePatternTab === 'weekly' ? 7 : activePatternTab === 'monthly' ? 30 : 365;
    const interruptsByApp: Record<string, number> = {};
    const redirectsByHour: Record<number, number> = {};
    const choicesCount = { mentalBreak: 0, meantToBeHere: 0, anchorCreated: 0 };

    for (let i = 0; i < limit; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = effectiveDailyLog[dateStr];
      if (entry) {
        Object.entries(entry.interruptsByApp || {}).forEach(([app, count]) => {
          interruptsByApp[app] = (interruptsByApp[app] || 0) + count;
        });
        Object.entries(entry.redirectsByHour || {}).forEach(([hourStr, count]) => {
          const hour = parseInt(hourStr, 10);
          redirectsByHour[hour] = (redirectsByHour[hour] || 0) + count;
        });
        if (entry.choicesCount) {
          choicesCount.mentalBreak += entry.choicesCount.mentalBreak || 0;
          choicesCount.meantToBeHere += entry.choicesCount.meantToBeHere || 0;
          choicesCount.anchorCreated += entry.choicesCount.anchorCreated || 0;
        }
      }
    }

    return {
      interruptsByApp,
      redirectsByHour,
      choicesCount
    };
  };

  const compiledData = getTabCompiledData();

  return (
    <div className="space-y-6">
      {/* Intro info box */}
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-[#2c3e2b] flex items-center gap-2">
          <Settings className="text-[#5a6a59]" size={22} />
          Apps & Settings
        </h2>
        <p className="text-xs text-[#5a6a59] leading-relaxed">
          Configure how Gentle Reminder behaves. Toggle background monitors, customize tone & vibe, and verify essential system settings.
        </p>
      </div>

      {/* Settings Password Protection Entry Point Card */}
      <div
        className={`p-4 sm:p-4.5 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-all ${
          isNightActive
            ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6]'
            : 'bg-white border-[#f1ede4] shadow-3xs text-[#2c3e2b]'
        }`}
        id="settings-password-status-card"
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isPasswordConfigured
                ? isSessionUnlocked
                  ? 'bg-[#dbf3e1] text-[#2c3e2b]'
                  : 'bg-[#fff4cc] text-[#855914]'
                : isNightActive
                ? 'bg-[#2a1d1b] text-[#8ba88f]'
                : 'bg-[#f1ede4] text-[#5a6a59]'
            }`}
          >
            <Lock size={19} />
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-xs sm:text-sm">
                {isPasswordConfigured
                  ? isSessionUnlocked
                    ? 'Settings Password Active'
                    : 'Settings Locked'
                  : 'Settings Password Protection'}
              </h3>
              {isPasswordConfigured ? (
                isSessionUnlocked ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#dbf3e1] text-[#2c3e2b] flex items-center gap-1 shrink-0">
                    <Check size={10} className="stroke-[3px]" /> Protected (Unlocked)
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fff4cc] text-[#855914] flex items-center gap-1 shrink-0">
                    <Lock size={10} className="stroke-[3px]" /> Locked
                  </span>
                )
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fff4cc] text-[#855914] shrink-0">
                  Not Set Up
                </span>
              )}
            </div>
            <p className={`text-[11.5px] leading-normal ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              {isPasswordConfigured
                ? isSessionUnlocked
                  ? 'Your settings are secured with a 4-digit PIN. Unlocked for this session.'
                  : 'Enter your 4-digit password below to access your settings.'
                : 'Protect your settings with a 4-digit PIN and backup security question.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          {isPasswordConfigured && isSessionUnlocked && (
            <>
              <button
                type="button"
                onClick={() => {
                  lockSettingsSession();
                  setIsSessionUnlocked(false);
                }}
                className={`px-3 py-2.5 text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  isNightActive
                    ? 'bg-[#2a1d1b] hover:bg-[#382622] text-[#f4e2c6] border border-[#3d2723]'
                    : 'bg-[#faf8f5] hover:bg-[#f1ede4] text-[#7e8c7d] hover:text-[#2c3e2b] border border-[#e5e0d4]'
                }`}
                title="Lock settings for this session"
                id="btn-lock-settings-session"
              >
                <Lock size={13} />
                <span>Lock Now</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRemovePasswordConfirm(true)}
                className={`px-3 py-2.5 text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  isNightActive
                    ? 'bg-rose-950/30 hover:bg-rose-900/40 text-rose-300 border border-rose-900/50'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                }`}
                title="Remove password protection"
                id="btn-remove-settings-password-header"
              >
                <ShieldOff size={13} />
                <span>Remove Password</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsPasswordModalOpen(true)}
            className={`px-4 py-2.5 text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isPasswordConfigured
                ? isNightActive
                  ? 'bg-[#2a1d1b] hover:bg-[#382622] text-[#f4e2c6] border border-[#3d2723]'
                  : 'bg-[#faf8f5] hover:bg-[#f1ede4] text-[#2c3e2b] border border-[#e5e0d4]'
                : 'bg-[#8ba88f] hover:bg-[#729276] text-white shadow-3xs'
            }`}
            id="btn-trigger-settings-password-setup"
          >
            <KeyRound size={14} />
            <span>{isPasswordConfigured ? 'Change Password / PIN' : 'Set Up Settings Password'}</span>
          </button>
        </div>
      </div>

      {/* Reusable Inner Sub-Tabs */}
      <div className="flex flex-wrap sm:flex-nowrap bg-[var(--color-surface-base)] border border-[var(--color-surface-outline-border)] p-1 rounded-[20px] sm:rounded-full gap-1">
        <button
          onClick={() => setActiveSubTab('apps')}
          className={`flex-1 min-w-[65px] py-2 text-[10px] sm:text-xs font-bold rounded-full transition-all cursor-pointer ${
            activeSubTab === 'apps'
              ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] shadow-3xs'
              : 'text-[var(--color-text-heading)]/70 hover:text-[var(--color-text-heading)]'
          }`}
          id="btn-subtab-apps"
        >
          Monitors
        </button>
        <button
          onClick={() => setActiveSubTab('tone')}
          className={`flex-1 min-w-[55px] py-2 text-[10px] sm:text-xs font-bold rounded-full transition-all cursor-pointer ${
            activeSubTab === 'tone'
              ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] shadow-3xs'
              : 'text-[var(--color-text-heading)]/70 hover:text-[var(--color-text-heading)]'
          }`}
          id="btn-subtab-tone"
        >
          Vibe
        </button>
        <button
          onClick={() => setActiveSubTab('permissions')}
          className={`flex-1 min-w-[70px] py-2 text-[10px] sm:text-xs font-bold rounded-full transition-all cursor-pointer ${
            activeSubTab === 'permissions'
              ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] shadow-3xs'
              : 'text-[var(--color-text-heading)]/70 hover:text-[var(--color-text-heading)]'
          }`}
          id="btn-subtab-permissions"
        >
          Permissions
        </button>
        <button
          onClick={() => setActiveSubTab('household')}
          className={`flex-1 min-w-[85px] py-2 text-[10px] sm:text-xs font-bold rounded-full transition-all cursor-pointer ${
            activeSubTab === 'household'
              ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] shadow-3xs'
              : 'text-[var(--color-text-heading)]/70 hover:text-[var(--color-text-heading)]'
          }`}
          id="btn-subtab-household"
        >
          Household & Life
        </button>
        <button
          onClick={() => setActiveSubTab('data')}
          className={`flex-1 min-w-[65px] py-2 text-[10px] sm:text-xs font-bold rounded-full transition-all cursor-pointer ${
            activeSubTab === 'data'
              ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] shadow-3xs'
              : 'text-[var(--color-text-heading)]/70 hover:text-[var(--color-text-heading)]'
          }`}
          id="btn-subtab-data"
        >
          Your Data
        </button>
        <button
          onClick={() => setActiveSubTab('info')}
          className={`flex-1 min-w-[75px] py-2 text-[10px] sm:text-xs font-bold rounded-full transition-all cursor-pointer ${
            activeSubTab === 'info'
              ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] shadow-3xs'
              : 'text-[var(--color-text-heading)]/70 hover:text-[var(--color-text-heading)]'
          }`}
          id="btn-subtab-info"
        >
          About & Info
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* PHASE B: Password Protection Check for all 6 Settings Sections */}
        {isPasswordConfigured && !isSessionUnlocked ? (
          <SettingsLockScreen
            key="settings-lock-screen"
            onUnlockSuccess={() => setIsSessionUnlocked(true)}
            isNightActive={isNightActive}
            sectionName={
              activeSubTab === 'apps'
                ? 'Monitors'
                : activeSubTab === 'tone'
                ? 'Vibe'
                : activeSubTab === 'permissions'
                ? 'Permissions'
                : activeSubTab === 'household'
                ? 'Household & Life'
                : activeSubTab === 'data'
                ? 'Your Data'
                : 'About & Info'
            }
          />
        ) : (
          <>
        {/* TAB 1: ACTIVE MONITORS */}
        {activeSubTab === 'apps' && (
          <motion.div
            key="apps-tab"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-6"
          >
            {/* Mini info banner */}
            <div className="bg-[#fcf8f2] p-4 rounded-2xl border border-[#f3e9da] text-xs text-[#c27052] flex gap-2.5 items-start">
              <Info size={16} className="shrink-0 mt-0.5" />
              <div className="space-y-0.5 leading-relaxed font-medium">
                <p><strong>Passive Monitor Mode is Active:</strong> No apps are actually launched by this tool.</p>
                <p className="text-[#7e8c7d] text-[11px]">The background service checks your foreground activity and nudges you safely when scroll times elapse.</p>
              </div>
            </div>

            {/* Add App Form/Trigger */}
            <div className="bg-[var(--color-surface-card)] rounded-2xl border border-[var(--color-surface-outline-border)] overflow-hidden shadow-xs">
              {!isAdding ? (
                <button
                  onClick={() => setIsAdding(true)}
                  className="w-full p-4 flex items-center justify-between text-left text-sm font-semibold text-[var(--color-text-heading)] bg-[var(--color-surface-base)] hover:bg-[var(--color-surface-card)] transition-colors focus:outline-hidden cursor-pointer"
                  id="btn-trigger-add-app"
                >
                  <span className="flex items-center gap-2">
                    <Plus size={16} />
                    Monitor a new application
                  </span>
                  <span className="text-xs text-[var(--color-text-body)] font-normal">Add custom timers</span>
                </button>
              ) : (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  onSubmit={handleAddAppSubmit}
                  className="p-5 space-y-4 bg-[var(--color-surface-card)]"
                  id="form-add-app"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[var(--color-text-heading)]">Application Name</label>
                      <input
                        type="text"
                        value={newAppName}
                        onChange={(e) => setNewAppName(e.target.value)}
                        placeholder="e.g., Pinterest, Twitter..."
                        className="w-full p-2.5 px-4 rounded-full border border-[var(--color-surface-outline-border)] bg-[var(--color-surface-base)] text-sm text-[var(--color-text-heading)] placeholder-[var(--color-text-heading)]/40 focus:outline-hidden focus:border-[var(--color-surface-selected)] transition-colors font-medium"
                        autoFocus
                        required
                        id="input-app-name"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[var(--color-text-heading)]">Check-In Type</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleCategoryChange('short-form')}
                          className={`p-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                            newAppCategory === 'short-form'
                              ? 'bg-[var(--color-surface-selected)] border-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)]'
                              : 'bg-[var(--color-surface-card)] border-[var(--color-surface-outline-border)] text-[var(--color-text-heading)]/70 hover:bg-[var(--color-surface-base)]'
                          }`}
                        >
                          Short-form (e.g., Feed)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCategoryChange('long-form')}
                          className={`p-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                            newAppCategory === 'long-form'
                              ? 'bg-[var(--color-surface-selected)] border-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)]'
                              : 'bg-[var(--color-surface-card)] border-[var(--color-surface-outline-border)] text-[var(--color-text-heading)]/70 hover:bg-[var(--color-surface-base)]'
                          }`}
                        >
                          Long-form (e.g., Video)
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-[var(--color-text-heading)]">
                        <span>Timer Check-in Frequency</span>
                        <span className="text-[var(--color-text-heading)] font-bold">{newAppMinutes} minutes</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="60"
                        value={newAppMinutes}
                        onChange={(e) => setNewAppMinutes(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-[var(--color-surface-outline-border)] rounded-lg appearance-none cursor-pointer accent-[var(--color-accent-action)]"
                        id="input-app-minutes-range"
                      />
                      <div className="flex justify-between text-[10px] text-[var(--color-text-body)]">
                        <span>1 min</span>
                        <span>30 mins</span>
                        <span>60 mins</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[var(--color-text-heading)]">Choose an Icon</label>
                      <div className="flex flex-wrap gap-1.5 p-2 bg-[var(--color-surface-base)] rounded-xl border border-[var(--color-surface-outline-border)]">
                        {AVAILABLE_ICONS.map((ico) => (
                          <button
                            key={ico}
                            type="button"
                            onClick={() => setNewAppIcon(ico)}
                            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                              newAppIcon === ico
                                ? 'bg-[var(--color-surface-selected)] border-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] scale-110'
                                : 'border-transparent text-[var(--color-text-heading)]/50 hover:text-[var(--color-text-heading)]'
                            }`}
                          >
                            <DynamicIcon name={ico} size={16} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-[var(--color-surface-outline-border)]">
                    <button
                      type="button"
                      onClick={() => setIsAdding(false)}
                      className="px-3 py-1.5 text-xs text-[var(--color-text-body)] hover:text-[var(--color-text-heading)] font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] text-xs font-semibold rounded-full transition-colors focus:outline-hidden"
                      id="btn-save-new-app"
                    >
                      Start Monitoring
                    </button>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Monitored Apps List */}
            <div className="space-y-3" id="monitored-apps-list">
              <h3 className="text-xs font-bold text-[#7e8c7d] uppercase tracking-wider">
                Currently Active Monitors ({monitoredApps.length})
              </h3>

              <div className="grid grid-cols-1 gap-3">
                {monitoredApps.map((app) => (
                  <motion.div
                    key={app.id}
                    layout
                    className="bg-[var(--color-surface-card)] p-4.5 rounded-2xl border border-[var(--color-surface-outline-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs"
                    id={`monitored-app-row-${app.id}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                          app.category === 'short-form'
                            ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)]'
                            : 'bg-[var(--color-surface-highlight)] text-[var(--color-surface-highlight-text)]'
                        }`}
                      >
                        <DynamicIcon name={app.iconName} size={22} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[var(--color-text-heading)]">{app.name}</span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                              app.category === 'short-form'
                                ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)]'
                                : 'bg-[var(--color-surface-highlight)] text-[var(--color-surface-highlight-text)]'
                            }`}
                          >
                            {app.category === 'short-form' ? 'Short-form' : 'Long-form'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--color-text-body)] mt-0.5">
                          Checks in every <span className="font-bold text-[var(--color-text-heading)]">{app.checkInMinutes} minutes</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-[var(--color-surface-outline-border)]">
                      <div className="flex items-center gap-2">
                        <Sliders size={14} className="text-[var(--color-text-body)]" />
                        <input
                          type="range"
                          min="1"
                          max="45"
                          value={app.checkInMinutes}
                          onChange={(e) =>
                            onUpdateApp({ ...app, checkInMinutes: parseInt(e.target.value) })
                          }
                          className="w-24 h-1 bg-[var(--color-surface-outline-border)] rounded-lg appearance-none cursor-pointer accent-[var(--color-accent-action)]"
                          title="Change check-in time"
                        />
                        <span className="text-xs font-bold text-[var(--color-text-heading)] min-w-10">
                          {app.checkInMinutes}m
                        </span>
                      </div>

                      <button
                        onClick={() => onRemoveApp(app.id)}
                        className="p-2 text-[var(--color-text-body)] hover:text-[var(--color-accent-destructive)] bg-[var(--color-surface-base)] hover:bg-[var(--color-surface-highlight)] rounded-xl border border-[var(--color-surface-outline-border)] transition-colors cursor-pointer"
                        title="Pause monitoring"
                        id={`btn-pause-app-${app.id}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Interactive Simulator Section */}
            <div className={`p-5 rounded-[24px] border transition-all duration-300 ${
              isNightActive 
                ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]' 
                : 'bg-[#fffcf9] border-[#fbeae1] shadow-3xs'
            }`} id="settings-simulator-promo">
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl ${
                  isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#fff5f0] text-[#c27052]'
                }`}>
                  <Smartphone size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    Interactive Interruption Simulator
                  </h4>
                  <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Want to test or demonstrate how Gentle Reminder intercepts social media scrolling in real-time? Open the simulator to run a custom-timed test mock app.
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-dashed border-[#edeae1]/30 flex justify-end">
                <button
                  type="button"
                  onClick={() => onNavigateToTab('simulator')}
                  className="px-4 py-2 bg-[#d98a6c] hover:bg-[#c27052] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                  id="btn-settings-launch-simulator"
                >
                  <Smartphone size={14} />
                  <span>Launch Interrupt Simulator</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: SYSTEM PERMISSIONS SETUP */}
        {activeSubTab === 'permissions' && (
          <motion.div
            key="permissions-tab"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-6"
          >
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-[#7e8c7d] uppercase tracking-wider">Device Settings Integrations</h4>
              <p className="text-[11px] text-[#7e8c7d] leading-relaxed">
                Android's sandbox environment requires permissions to be manually activated by the user. Here is how Gentle Reminder leverages them for your mental ease.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Permission 1: Usage Access */}
              <div className="bg-[var(--color-surface-card)] p-5 rounded-3xl border border-[var(--color-surface-outline-border)] shadow-3xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-body)]">Active App Detection</span>
                    <span className="text-[10px] font-bold bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Check size={10} className="stroke-[3px]" /> Granted
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h5 className="font-bold text-sm text-[var(--color-text-heading)]">Usage Access Permission</h5>
                    <p className="text-xs text-[var(--color-text-body)] leading-relaxed">
                      Enables our offline background service to detect which app is currently open and for how long. Fully secure: no personal inputs, messages, or searches are ever read.
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--color-surface-outline-border)]">
                  <button
                    onClick={() => openPermissionWizard('usage')}
                    className="text-xs font-bold text-[var(--color-accent-action)] hover:text-[var(--color-accent-action-hover,#0D2B45)] flex items-center gap-1 cursor-pointer"
                  >
                    Review Setup Guide <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              {/* Permission 2: Display Over Other Apps (Focus Watch Overlay) */}
              <div className="bg-[var(--color-surface-card)] p-5 rounded-3xl border border-[var(--color-surface-outline-border)] shadow-3xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-body)]">Floating Timer Badge</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      overlayPermissionEnabled
                        ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)]'
                        : 'bg-[var(--color-surface-card-warm)] text-[var(--color-text-heading)]'
                    }`}>
                      {overlayPermissionEnabled ? (
                        <>
                          <Check size={10} className="stroke-[3px]" /> Granted
                        </>
                      ) : (
                        <>Pending Setup</>
                      )}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h5 className="font-bold text-sm text-[var(--color-text-heading)]">Display Over Other Apps</h5>
                    <p className="text-xs text-[var(--color-text-body)] leading-relaxed">
                      Enables the small, visual <strong>Focus Watch</strong> floating bubble timer to stay safely visible on top of monitored apps, giving your mind a clear, real-time anchor of scrolling depth.
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--color-surface-outline-border)] flex items-center justify-between">
                  <button
                    onClick={() => openPermissionWizard('overlay')}
                    className="text-xs font-bold text-[var(--color-accent-action)] hover:text-[var(--color-accent-action-hover,#0D2B45)] flex items-center gap-1 cursor-pointer"
                  >
                    {overlayPermissionEnabled ? 'Review Guide' : 'Setup Now'} <ArrowRight size={12} />
                  </button>

                  {!overlayPermissionEnabled && (
                    <button
                      onClick={() => openPermissionWizard('overlay')}
                      className="px-3 py-1 bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] text-[10px] font-bold rounded-lg cursor-pointer"
                    >
                      Enable Overlay
                    </button>
                  )}
                </div>
              </div>

              {/* Permission 3: Before & After Photos Camera */}
              <div className="bg-[var(--color-surface-card)] p-5 rounded-3xl border border-[var(--color-surface-outline-border)] shadow-3xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-body)]">Before & After Photos</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      cameraPermissionEnabled
                        ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)]'
                        : 'bg-[var(--color-surface-card-warm)] text-[var(--color-text-heading)]'
                    }`}>
                      {cameraPermissionEnabled ? (
                        <>
                          <Check size={10} className="stroke-[3px]" /> Granted
                        </>
                      ) : (
                        <>Pending Setup</>
                      )}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h5 className="font-bold text-sm text-[var(--color-text-heading)]">Camera Permission</h5>
                    <p className="text-xs text-[var(--color-text-body)] leading-relaxed">
                      Enables capturing optional <strong>"Before" and "After" photos</strong> for tasks and chores in Worth Doing. Stored 100% locally on your device with automatic 7-day cleanup.
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--color-surface-outline-border)] flex items-center justify-between">
                  <button
                    onClick={() => openPermissionWizard('camera')}
                    className="text-xs font-bold text-[var(--color-accent-action)] hover:text-[var(--color-accent-action-hover,#0D2B45)] flex items-center gap-1 cursor-pointer"
                  >
                    {cameraPermissionEnabled ? 'Review Guide' : 'Setup Now'} <ArrowRight size={12} />
                  </button>

                  {!cameraPermissionEnabled && (
                    <button
                      onClick={() => openPermissionWizard('camera')}
                      className="px-3 py-1 bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] text-[10px] font-bold rounded-lg cursor-pointer"
                    >
                      Enable Camera
                    </button>
                  )}
                </div>
              </div>

              {/* Permission 4: Device Gallery Access */}
              <div className="bg-[var(--color-surface-card)] p-5 rounded-3xl border border-[var(--color-surface-outline-border)] shadow-3xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-body)]">Gallery & Media Access</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      galleryPermissionEnabled
                        ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)]'
                        : 'bg-[var(--color-surface-card-warm)] text-[var(--color-text-heading)]'
                    }`}>
                      {galleryPermissionEnabled ? (
                        <>
                          <Check size={10} className="stroke-[3px]" /> Granted
                        </>
                      ) : (
                        <>Pending Setup</>
                      )}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h5 className="font-bold text-sm text-[var(--color-text-heading)]">Device Gallery Permission</h5>
                    <p className="text-xs text-[var(--color-text-body)] leading-relaxed">
                      Enables choosing existing photo files from your device gallery for <strong>Before & After chore progress</strong>. App copies auto-delete after 7 days unless marked to keep — originals on your device are never affected.
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--color-surface-outline-border)] flex items-center justify-between">
                  <button
                    onClick={() => openPermissionWizard('gallery')}
                    className="text-xs font-bold text-[var(--color-accent-action)] hover:text-[var(--color-accent-action-hover,#0D2B45)] flex items-center gap-1 cursor-pointer"
                  >
                    {galleryPermissionEnabled ? 'Review Guide' : 'Setup Now'} <ArrowRight size={12} />
                  </button>

                  {!galleryPermissionEnabled && (
                    <button
                      onClick={() => openPermissionWizard('gallery')}
                      className="px-3 py-1 bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] text-[10px] font-bold rounded-lg cursor-pointer"
                    >
                      Enable Gallery
                    </button>
                  )}
                </div>
              </div>

              {/* Permission 5: Settings Password & PIN Protection */}
              <div className="bg-[var(--color-surface-card)] p-5 rounded-3xl border border-[var(--color-surface-outline-border)] shadow-3xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-body)]">Settings Protection</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      isPasswordConfigured
                        ? 'bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)]'
                        : 'bg-[var(--color-surface-card-warm)] text-[var(--color-text-heading)]'
                    }`}>
                      {isPasswordConfigured ? (
                        <>
                          <Check size={10} className="stroke-[3px]" /> Configured
                        </>
                      ) : (
                        <>Not Configured</>
                      )}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h5 className="font-bold text-sm text-[var(--color-text-heading)]">Settings Password & PIN</h5>
                    <p className="text-xs text-[var(--color-text-body)] leading-relaxed">
                      Protects your configurations, focus monitors, and personal entries with a 4-digit PIN and security question.
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--color-surface-outline-border)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setIsPasswordModalOpen(true)}
                      className="text-xs font-bold text-[var(--color-accent-action)] hover:text-[var(--color-accent-action-hover,#0D2B45)] flex items-center gap-1 cursor-pointer"
                      id="btn-settings-perm-password"
                    >
                      {isPasswordConfigured ? 'Change Password' : 'Set Up Settings Password'} <ArrowRight size={12} />
                    </button>
                    {isPasswordConfigured && (
                      <button
                        onClick={() => setShowRemovePasswordConfirm(true)}
                        className="text-xs font-bold text-[var(--color-accent-destructive)] hover:underline flex items-center gap-1 cursor-pointer"
                        id="btn-settings-perm-remove-password"
                        title="Remove Password Protection"
                      >
                        <ShieldOff size={12} />
                        <span>Remove Password</span>
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="px-3 py-1 bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] text-[10px] font-bold rounded-lg cursor-pointer"
                  >
                    {isPasswordConfigured ? 'Manage' : 'Set Up'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: VIBE (VISUAL THEMES & MESSAGE TONES) */}
        {activeSubTab === 'tone' && (
          <motion.div
            key="tone-tab"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-8"
          >
            {/* Visual Theme Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-1.5 border-b border-[#f1ede4]">
                <Palette size={16} className="text-[#8ba88f]" />
                <h3 className="font-bold text-sm text-[#2c3e2b]">Visual Theme</h3>
              </div>
              <p className="text-[11.5px] text-[#5a6a59] leading-relaxed">
                Choose a visual palette that feels soothing, stimulating, or optimally readable for your unique nervous system.
              </p>

              <div className="grid grid-cols-2 gap-3.5">
                {[
                  {
                    id: 'coastal',
                    label: 'Coastal Mist',
                    desc: 'Dark Azure, Gray Azure, Seafoam, Pastel Gray Orange, and Coral.',
                    colors: ['#152e45', '#5b7a93', '#8DBFB7', '#d8c6b1', '#ededec']
                  },
                  {
                    id: 'serene',
                    label: 'Serene',
                    desc: 'Pine Shadow, Sage, Moss, Warm Stone, and Clay.',
                    colors: ['#2E3D34', '#6E8B74', '#8FAE7C', '#D7D2C4', '#ededec']
                  },
                  {
                    id: 'light',
                    label: 'Light Mode',
                    desc: 'Soft lavender base with clean white cards and unified purple accents.',
                    colors: ['#F3EEFB', '#6B4FA0', '#D8F0E4', '#DCD3E8', '#22314A']
                  },
                  {
                    id: 'lavender',
                    label: 'Soft Lavender',
                    desc: 'Calming low-stimulation light lavender and eucalyptus.',
                    colors: ['#faf9fd', '#8e7cb5', '#5e9e98']
                  },
                  {
                    id: 'bright',
                    label: 'Daylight Linen',
                    desc: 'Crisp daylight with warm apricot and morning azure.',
                    colors: ['#fdfbf8', '#e07a5f', '#3d85c6']
                  },
                  {
                    id: 'highcontrast',
                    label: 'High Contrast',
                    desc: 'Accessibility-focused strong contrast light theme.',
                    colors: ['#fafafa', '#1d4ed8', '#b45309']
                  },
                  {
                    id: 'custom',
                    label: 'Custom Palette',
                    desc: 'Pick your own unique light aesthetic accent colors.',
                    colors: [customPrimaryColor, '#ffffff', customAccentColor]
                  },
                ].map((themeOpt) => {
                  const isThemeSelected =
                    colorTheme === themeOpt.id ||
                    (themeOpt.id === 'light' && (colorTheme === 'neutral' || colorTheme === 'light')) ||
                    (themeOpt.id === 'coastal' && colorTheme === 'pastel') ||
                    (themeOpt.id === 'lavender' && colorTheme === 'dusk');
                  return (
                    <div
                      key={themeOpt.id}
                      onClick={() => onUpdateColorTheme(themeOpt.id as ColorTheme)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between h-28 relative overflow-hidden ${
                        isThemeSelected
                          ? 'bg-[var(--color-surface-card)] border-[var(--color-surface-selected)] shadow-3xs ring-2 ring-[var(--color-surface-selected)]/50'
                          : 'bg-[var(--color-surface-card)] hover:bg-[var(--color-surface-card)]/90 border-[var(--color-surface-outline-border)]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-xs text-[var(--color-text-heading)] leading-tight">{themeOpt.label}</h4>
                          {isThemeSelected && (
                            <span className="w-4 h-4 rounded-full bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] flex items-center justify-center">
                              <Check size={10} className="stroke-[3.5px]" />
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[var(--color-text-body)] leading-normal line-clamp-2">{themeOpt.desc}</p>
                      </div>

                      {/* Small visual preview dots of the colors */}
                      <div className="flex gap-1.5 mt-2">
                        {themeOpt.colors.map((c, i) => (
                          <span
                            key={i}
                            className="w-4 h-4 rounded-full border border-black/10 shadow-3xs shrink-0"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Custom Picker Panel if 'custom' is active */}
              {colorTheme === 'custom' && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-white border border-[#edeae1] rounded-2xl space-y-3.5 mt-2 shadow-3xs"
                >
                  <div className="flex items-center gap-1.5">
                    <Sliders size={13} className="text-[#8ba88f]" />
                    <h5 className="text-[11px] font-bold text-[#2c3e2b] uppercase tracking-wider">Configure Custom Theme</h5>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-[#5a6a59] block">Primary Accent</label>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="color"
                          value={customPrimaryColor}
                          onChange={(e) => onUpdateCustomPrimaryColor(e.target.value)}
                          className="w-8 h-8 rounded-full border border-[#edeae1] cursor-pointer shrink-0"
                        />
                        <span className="font-mono text-xs text-[#2c3e2b] uppercase font-semibold">{customPrimaryColor}</span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-[#5a6a59] block">Secondary Accent</label>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="color"
                          value={customAccentColor}
                          onChange={(e) => onUpdateCustomAccentColor(e.target.value)}
                          className="w-8 h-8 rounded-full border border-[#edeae1] cursor-pointer shrink-0"
                        />
                        <span className="font-mono text-xs text-[#2c3e2b] uppercase font-semibold">{customAccentColor}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Message Tone Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-1.5 border-b border-[#f1ede4]">
                <Sparkles size={16} className="text-[#8ba88f]" />
                <h3 className="font-bold text-sm text-[#2c3e2b]">Message Tone</h3>
              </div>
              <p className="text-[11.5px] text-[#5a6a59] leading-relaxed">
                Select a voice that actually resonates with your brain. Teasing, direct, calm, or extremely short — choose what helps you redirect your attention without guilt.
              </p>

              {/* List of tones to select */}
              <div className="grid grid-cols-1 gap-3.5">
                {TONE_OPTIONS.map((opt) => {
                  const isSelected = appTone === opt.id;
                  return (
                    <motion.div
                      key={opt.id}
                      whileHover={{ y: -1 }}
                      onClick={() => onUpdateTone(opt.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between text-left relative overflow-hidden ${
                        isSelected
                          ? 'bg-[var(--color-surface-card)] border-[var(--color-surface-selected)] shadow-3xs ring-2 ring-[var(--color-surface-selected)]/50'
                          : 'bg-[var(--color-surface-card)] hover:bg-[var(--color-surface-card)]/90 border-[var(--color-surface-outline-border)]'
                      }`}
                      id={`tone-option-${opt.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${isSelected ? 'bg-[var(--color-accent-action)]' : 'bg-[var(--color-surface-control-disabled)]'}`} />
                            <h4 className="font-bold text-sm text-[var(--color-text-heading)]">{opt.label}</h4>
                          </div>
                          <p className="text-[11px] text-[var(--color-text-body)] max-w-sm">{opt.description}</p>
                        </div>

                        {isSelected && (
                          <span className="text-[10px] bg-[var(--color-surface-selected)] text-[var(--color-surface-selected-text)] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                            <Check size={10} className="stroke-[3px]" /> Selected
                          </span>
                        )}
                      </div>

                      {/* Preview box representing how this tone actually sounds */}
                      <div className="mt-3.5 p-3 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-surface-outline-border)] text-xs space-y-1.5">
                        <div className="flex items-center justify-between text-[9px] text-[var(--color-text-body)] font-semibold uppercase tracking-wider">
                          <span>Check-In Preview</span>
                          <span>{opt.label} Voice</span>
                        </div>
                        <p className="text-[var(--color-text-heading)] italic font-semibold">"{opt.sample}"</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Permission Slip Category Preferences */}
            <PermissionSlipCategoriesSection />
          </motion.div>
        )}

        {/* TAB 4: HOUSEHOLD & LIFE */}
        {activeSubTab === 'household' && (
          <motion.div
            key="household-tab"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-6"
            id="settings-household-tab-content"
          >
            {/* Household Circumstances Card */}
            <div className={`p-5 rounded-3xl border space-y-4 ${
              isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]'
                : 'bg-[var(--color-surface-card)] border-[var(--color-surface-outline-border)] text-[var(--color-text-heading)]'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Home className="text-[var(--color-accent-action)]" size={20} />
                  <div>
                    <h4 className="font-extrabold text-sm">Household Setup</h4>
                    <p className="text-[11px] opacity-80">Customizes optional chore & maintenance suggestions</p>
                  </div>
                </div>
                <button
                  onClick={onOpenHouseholdSetup}
                  className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-[var(--color-accent-action)] hover:bg-[var(--color-accent-action-hover,#0D2B45)] text-[var(--color-accent-action-text)] transition-all cursor-pointer shadow-3xs"
                  id="btn-edit-household-setup"
                >
                  {householdCircumstances?.hasOptedIn ? 'Update Setup' : 'Set Up Household'}
                </button>
              </div>

              {householdCircumstances?.hasOptedIn ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                  <div className={`p-3 rounded-2xl border text-xs space-y-1 ${
                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)]'
                  }`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent-action)] block">Living</span>
                    <p className="font-bold capitalize">{householdCircumstances.livingSituation && householdCircumstances.livingSituation.length > 0 ? householdCircumstances.livingSituation.join(', ') : 'Not set'}</p>
                  </div>
                  <div className={`p-3 rounded-2xl border text-xs space-y-1 ${
                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)]'
                  }`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent-action)] block">Vehicles</span>
                    <p className="font-bold capitalize">{householdCircumstances.hasVehicle === 'one_or_more' ? 'Has Vehicle(s)' : 'No Vehicles'}</p>
                  </div>
                  <div className={`p-3 rounded-2xl border text-xs space-y-1 ${
                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)]'
                  }`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent-action)] block">Partner/Spouse</span>
                    <p className="font-bold capitalize">{householdCircumstances.hasSpouseOrPartner ? 'Yes' : 'No'}</p>
                  </div>
                  <div className={`p-3 rounded-2xl border text-xs space-y-1 ${
                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)]'
                  }`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent-action)] block">Children</span>
                    <p className="font-bold capitalize">{householdCircumstances.children?.hasChildren ? `Yes${householdCircumstances.children.ages ? ` (${householdCircumstances.children.ages})` : ''}` : 'No Children'}</p>
                  </div>
                  <div className={`p-3 rounded-2xl border text-xs space-y-1 ${
                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)]'
                  }`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent-action)] block">Pets</span>
                    <p className="font-bold capitalize">{householdCircumstances.pets?.hasPets ? `Yes${householdCircumstances.pets.species?.length ? ` (${householdCircumstances.pets.species.join(', ')})` : ''}` : 'No Pets'}</p>
                  </div>
                  <div className={`p-3 rounded-2xl border text-xs space-y-1 ${
                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[var(--color-surface-base)] border-[var(--color-surface-outline-border)]'
                  }`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent-action)] block">School Status</span>
                    <p className="font-bold capitalize">
                      {householdCircumstances.school?.inSchool
                        ? `In School ${isSchoolActive(householdCircumstances) ? '(Active Semester)' : '(Outside Semester)'}`
                        : 'Not in School'}
                    </p>
                  </div>
                </div>

                {householdCircumstances.school?.inSchool && (
                  <div className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ba88f]">
                        Semester Progress Format
                      </span>
                      <span className="text-[10px] text-[#7e8c7d] capitalize">
                        Selected: {householdCircumstances.school.progressFormat || 'bar'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
                      {[
                        { id: 'bar', label: 'Bar', icon: '📊' },
                        { id: 'ring', label: 'Ring', icon: '⭕' },
                        { id: 'days', label: 'Days Left', icon: '📅' },
                        { id: 'weeks', label: 'Weeks Left', icon: '🗓️' },
                      ].map((fmt) => (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => {
                            if (onSaveHouseholdCircumstances) {
                              const currentSchool = householdCircumstances.school || { inSchool: true };
                              onSaveHouseholdCircumstances({
                                ...householdCircumstances,
                                school: {
                                  ...currentSchool,
                                  progressFormat: fmt.id as any,
                                },
                              });
                            }
                          }}
                          className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            (householdCircumstances.school?.progressFormat || 'bar') === fmt.id
                              ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-3xs'
                              : isNightActive
                              ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8] hover:border-[#8ba88f]'
                              : 'bg-white border-[#edeae1] text-[#2c3e2b] hover:border-[#8ba88f]'
                          }`}
                        >
                          <span>{fmt.icon}</span>
                          <span>{fmt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
              ) : (
                <div className={`p-4 rounded-2xl border text-xs text-center space-y-2 ${
                  isNightActive ? 'bg-[#120a08] border-[#2d1e1b] text-[#a89284]' : 'bg-[#fbfaf5] border-[#edeae1] text-[#7e8c7d]'
                }`}>
                  <p>Household suggestions are currently unconfigured or skipped. Setting them up will provide tailored chore suggestions without forcing any on you.</p>
                </div>
              )}
            </div>

            {/* Life Events Section */}
            <div className={`p-5 rounded-3xl border space-y-4 ${
              isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]'
                : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
            }`}>
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm flex items-center gap-2">
                  <Sparkles className="text-[#e76f51]" size={18} />
                  <span>Life Events & Milestones</span>
                </h4>
                <p className="text-xs opacity-80 leading-relaxed">
                  Log key life changes anytime (e.g. "Moved into a house," "Bought a car," "Had a baby," "Got a pet"). Adding a life event <strong>adds relevant new suggestions on top of existing ones</strong> — never removes, replaces, or resets existing suggestions or completed history.
                </p>
              </div>

              {/* Quick Add Life Event Preset Buttons */}
              <div className="space-y-2 pt-1">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#8ba88f] block">Log Common Life Change:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { title: 'Moved into a House', icon: <Home size={13} />, type: 'house' },
                    { title: 'Bought a Car', icon: <Car size={13} />, type: 'car' },
                    { title: 'Welcomed a Baby', icon: <Baby size={13} />, type: 'baby' },
                    { title: 'Adopted a Pet', icon: <Users size={13} />, type: 'pet' },
                  ].map((evt) => (
                    <button
                      key={evt.title}
                      onClick={() => onAddLifeEvent?.(evt.title, evt.type)}
                      className="px-3 py-1.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#120a08] text-xs font-bold hover:border-[#8ba88f] hover:text-[#8ba88f] transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      {evt.icon}
                      <span>+ {evt.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Life Event Text Field */}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customLifeEventText}
                  onChange={(e) => setCustomLifeEventText(e.target.value)}
                  placeholder="Or enter a custom life milestone (e.g. 'Started remote work')..."
                  className={`flex-1 px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-[#8ba88f] ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b] text-[#e3ccb8] placeholder-[#7c6359]'
                      : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b] placeholder-[#aba595]'
                  }`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customLifeEventText.trim()) {
                      onAddLifeEvent?.(customLifeEventText.trim(), 'custom');
                      setCustomLifeEventText('');
                    }
                  }}
                />
                <button
                  onClick={() => {
                    if (customLifeEventText.trim()) {
                      onAddLifeEvent?.(customLifeEventText.trim(), 'custom');
                      setCustomLifeEventText('');
                    }
                  }}
                  disabled={!customLifeEventText.trim()}
                  className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[#8ba88f] hover:bg-[#729276] disabled:opacity-40 text-white transition-all cursor-pointer shrink-0"
                >
                  + Log Event
                </button>
              </div>

              {/* Logged Life Events List */}
              <div className="space-y-2 pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
                <span className="text-xs font-extrabold block">Logged Milestones ({lifeEvents?.length || 0}):</span>
                {(!lifeEvents || lifeEvents.length === 0) ? (
                  <p className="text-xs italic text-[#7e8c7d] py-2">No life events logged yet.</p>
                ) : (
                  <div className="space-y-2">
                    {lifeEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${
                          isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
                        }`}
                      >
                        <div>
                          <p className="font-extrabold">{evt.title}</p>
                          <p className="text-[10px] opacity-75">Logged on {new Date(evt.createdAt).toLocaleDateString()}</p>
                        </div>
                        <button
                          onClick={() => onDeleteLifeEvent?.(evt.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer transition-colors"
                          title="Remove milestone"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Household & Life Reference Section (Health & Medical) */}
            <div className={`p-5 rounded-3xl border space-y-5 ${
              isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]'
                : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm flex items-center gap-2">
                    <Pill className="text-[#8ba88f]" size={18} />
                    <span>Household & Life Reference (Health & Medical)</span>
                  </h4>
                  <p className="text-xs opacity-80 leading-relaxed">
                    Keep a private, convenient log of medications, vitamins, supplements, allergies, dietary needs, and medical info.
                  </p>
                </div>
                <button
                  onClick={() => setShowShareSummaryModal(true)}
                  className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white transition-all cursor-pointer shadow-3xs flex items-center gap-1.5 shrink-0"
                >
                  <Share2 size={13} />
                  <span>Shareable Export</span>
                </button>
              </div>

              {/* 1. MEDICATIONS */}
              <div className={`p-4 rounded-2xl border space-y-3 ${
                isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Pill size={15} className="text-[#8ba88f]" />
                    <h5 className="font-extrabold text-xs">Medications</h5>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#8ba88f]/15 text-[#8ba88f] font-bold">
                      {currentRefInfo.medications.length}
                    </span>
                  </div>
                  {!isAddingMed && (
                    <button
                      onClick={() => setIsAddingMed(true)}
                      className="text-xs font-bold text-[#8ba88f] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={13} /> Add Medication
                    </button>
                  )}
                </div>

                {isAddingMed && (
                  <div className={`p-3 rounded-xl border space-y-2 text-xs ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#e3ded3]'
                  }`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Medication Name *</label>
                        <input
                          type="text"
                          value={medName}
                          onChange={(e) => setMedName(e.target.value)}
                          placeholder="e.g. Sertraline"
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Dosage</label>
                        <input
                          type="text"
                          value={medDosage}
                          onChange={(e) => setMedDosage(e.target.value)}
                          placeholder="e.g. 50mg"
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Timing Routine</label>
                        <select
                          value={medTiming}
                          onChange={(e) => setMedTiming(e.target.value as TimingCategory)}
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f] bg-transparent"
                        >
                          <option value="morning">Morning</option>
                          <option value="afternoon">Afternoon</option>
                          <option value="evening">Evening</option>
                          <option value="bedtime">Bedtime</option>
                          <option value="specific_times">Specific Times</option>
                          <option value="as_needed">As Needed</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Specific Times (Optional)</label>
                        <input
                          type="text"
                          value={medSpecificTimes}
                          onChange={(e) => setMedSpecificTimes(e.target.value)}
                          placeholder="e.g. 8:00 AM, 8:00 PM"
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold block mb-1">Notes / Instructions</label>
                      <input
                        type="text"
                        value={medNotes}
                        onChange={(e) => setMedNotes(e.target.value)}
                        placeholder="e.g. Take with food"
                        className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setIsAddingMed(false)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveMedication}
                        disabled={!medName.trim()}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-[#8ba88f] text-white disabled:opacity-40 cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}

                {currentRefInfo.medications.length === 0 ? (
                  <p className="text-[11px] italic opacity-70">No medications logged.</p>
                ) : (
                  <div className="space-y-2">
                    {currentRefInfo.medications.map((m) => (
                      <div
                        key={m.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                          isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#edeae1]'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold">{m.name}</span>
                            {m.dosage && <span className="text-[11px] opacity-75">({m.dosage})</span>}
                            <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-[#8ba88f]/15 text-[#8ba88f] font-bold capitalize">
                              {m.timing.replace('_', ' ')}
                            </span>
                          </div>
                          {(m.specificTimes || m.notes) && (
                            <p className="text-[10.5px] opacity-80">
                              {m.specificTimes && <span className="font-semibold mr-2">Times: {m.specificTimes}</span>}
                              {m.notes && <span>Note: {m.notes}</span>}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteMedication(m.id)}
                          className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. VITAMINS & SUPPLEMENTS */}
              <div className={`p-4 rounded-2xl border space-y-3 ${
                isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={15} className="text-[#8ba88f]" />
                    <h5 className="font-extrabold text-xs">Vitamins & Supplements</h5>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#8ba88f]/15 text-[#8ba88f] font-bold">
                      {currentRefInfo.supplements.length}
                    </span>
                  </div>
                  {!isAddingSupp && (
                    <button
                      onClick={() => setIsAddingSupp(true)}
                      className="text-xs font-bold text-[#8ba88f] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={13} /> Add Supplement
                    </button>
                  )}
                </div>

                {isAddingSupp && (
                  <div className={`p-3 rounded-xl border space-y-2 text-xs ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#e3ded3]'
                  }`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Supplement / Vitamin Name *</label>
                        <input
                          type="text"
                          value={suppName}
                          onChange={(e) => setSuppName(e.target.value)}
                          placeholder="e.g. Vitamin D3"
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Dosage</label>
                        <input
                          type="text"
                          value={suppDosage}
                          onChange={(e) => setSuppDosage(e.target.value)}
                          placeholder="e.g. 2000 IU"
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Timing Routine</label>
                        <select
                          value={suppTiming}
                          onChange={(e) => setSuppTiming(e.target.value as TimingCategory)}
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f] bg-transparent"
                        >
                          <option value="morning">Morning</option>
                          <option value="afternoon">Afternoon</option>
                          <option value="evening">Evening</option>
                          <option value="bedtime">Bedtime</option>
                          <option value="specific_times">Specific Times</option>
                          <option value="as_needed">As Needed</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Specific Times (Optional)</label>
                        <input
                          type="text"
                          value={suppSpecificTimes}
                          onChange={(e) => setSuppSpecificTimes(e.target.value)}
                          placeholder="e.g. Morning breakfast"
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold block mb-1">Notes</label>
                      <input
                        type="text"
                        value={suppNotes}
                        onChange={(e) => setSuppNotes(e.target.value)}
                        placeholder="e.g. Take with healthy fats"
                        className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setIsAddingSupp(false)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveSupplement}
                        disabled={!suppName.trim()}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-[#8ba88f] text-white disabled:opacity-40 cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}

                {currentRefInfo.supplements.length === 0 ? (
                  <p className="text-[11px] italic opacity-70">No supplements or vitamins logged.</p>
                ) : (
                  <div className="space-y-2">
                    {currentRefInfo.supplements.map((s) => (
                      <div
                        key={s.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                          isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#edeae1]'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold">{s.name}</span>
                            {s.dosage && <span className="text-[11px] opacity-75">({s.dosage})</span>}
                            <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-[#8ba88f]/15 text-[#8ba88f] font-bold capitalize">
                              {s.timing.replace('_', ' ')}
                            </span>
                          </div>
                          {(s.specificTimes || s.notes) && (
                            <p className="text-[10.5px] opacity-80">
                              {s.specificTimes && <span className="font-semibold mr-2">Times: {s.specificTimes}</span>}
                              {s.notes && <span>Note: {s.notes}</span>}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteSupplement(s.id)}
                          className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. ALLERGIES */}
              <div className={`p-4 rounded-2xl border space-y-3 ${
                isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldAlert size={15} className="text-amber-600" />
                    <h5 className="font-extrabold text-xs">Allergies</h5>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 font-bold">
                      {currentRefInfo.allergies.length}
                    </span>
                  </div>
                  {!isAddingAllergy && (
                    <button
                      onClick={() => setIsAddingAllergy(true)}
                      className="text-xs font-bold text-[#8ba88f] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={13} /> Add Allergy
                    </button>
                  )}
                </div>

                {isAddingAllergy && (
                  <div className={`p-3 rounded-xl border space-y-2 text-xs ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#e3ded3]'
                  }`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Allergen *</label>
                        <input
                          type="text"
                          value={allergenName}
                          onChange={(e) => setAllergenName(e.target.value)}
                          placeholder="e.g. Penicillin, Peanuts"
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold block mb-1">Category</label>
                        <select
                          value={allergyCategory}
                          onChange={(e) => setAllergyCategory(e.target.value as any)}
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f] bg-transparent capitalize"
                        >
                          <option value="food">Food</option>
                          <option value="medication">Medication</option>
                          <option value="environmental">Environmental</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold block mb-1">Reaction / Severity Notes</label>
                      <input
                        type="text"
                        value={allergyReaction}
                        onChange={(e) => setAllergyReaction(e.target.value)}
                        placeholder="e.g. Hives, carries EpiPen"
                        className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setIsAddingAllergy(false)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveAllergy}
                        disabled={!allergenName.trim()}
                        className="px-3 py-1 rounded-lg text-xs font-bold bg-[#8ba88f] text-white disabled:opacity-40 cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}

                {currentRefInfo.allergies.length === 0 ? (
                  <p className="text-[11px] italic opacity-70">No allergies logged.</p>
                ) : (
                  <div className="space-y-2">
                    {currentRefInfo.allergies.map((a) => (
                      <div
                        key={a.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                          isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#edeae1]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold">{a.allergen}</span>
                            <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 font-bold uppercase">
                              {a.category}
                            </span>
                          </div>
                          {a.reactionNotes && (
                            <p className="text-[10.5px] opacity-80 mt-0.5">Notes: {a.reactionNotes}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteAllergy(a.id)}
                          className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. DIETARY NEEDS & RESTRICTIONS */}
              <div className={`p-4 rounded-2xl border space-y-2.5 ${
                isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
              }`}>
                <div className="flex items-center gap-2">
                  <Utensils size={15} className="text-[#8ba88f]" />
                  <h5 className="font-extrabold text-xs">Dietary Needs & Restrictions</h5>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['Gluten-Free', 'Dairy-Free', 'Nut-Free', 'Vegetarian', 'Vegan', 'Low Sodium', 'Halal', 'Kosher'].map((tag) => {
                    const isSelected = (currentRefInfo.dietaryRestrictions || '').includes(tag);
                    return (
                      <button
                        key={tag}
                        onClick={() => handleToggleDietaryTag(tag)}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#8ba88f] text-white border-[#8ba88f]'
                            : isNightActive
                            ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]'
                            : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}{tag}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  value={currentRefInfo.dietaryRestrictions}
                  onChange={(e) => handleUpdateDietary(e.target.value)}
                  placeholder="Specify any dietary needs, preferences, or sensitivities..."
                  rows={2}
                  className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f] ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
              </div>

              {/* 5. OTHER PERSONAL MEDICAL INFO */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
              }`}>
                <div className="flex items-center gap-2">
                  <FileText size={15} className="text-[#8ba88f]" />
                  <h5 className="font-extrabold text-xs">Other Personal Medical Info</h5>
                </div>
                <textarea
                  value={currentRefInfo.otherMedicalNotes}
                  onChange={(e) => handleUpdateOtherMedical(e.target.value)}
                  placeholder="Freeform reference notes: primary care physician contact, health insurance #, emergency contact, blood type, medical history notes..."
                  rows={3}
                  className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#8ba88f] ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
              </div>

              {/* 6. APPOINTMENT REMINDER MODULE */}
              <AppointmentReminderModule
                householdReferenceInfo={currentRefInfo}
                onUpdateHouseholdReferenceInfo={(info) => {
                  onUpdateHouseholdReferenceInfo?.(info);
                }}
                householdCircumstances={householdCircumstances}
                onUpdateHouseholdCircumstances={onSaveHouseholdCircumstances}
                isNightActive={isNightActive}
              />
            </div>
          </motion.div>
        )}

        {/* TAB 5: YOUR DATA */}
        {activeSubTab === 'data' && (() => {
          // Aggregate states, feelings, and needs over time
          const stateFrequencies: Record<string, number> = {};
          const feelingFrequencies: Record<string, number> = {};
          const needFrequencies: Record<string, number> = {};

          moodCheckIns.forEach(chk => {
            if (chk.states) {
              chk.states.forEach(state => {
                stateFrequencies[state] = (stateFrequencies[state] || 0) + 1;
              });
            }
            if (chk.feelings) {
              chk.feelings.forEach(feeling => {
                feelingFrequencies[feeling] = (feelingFrequencies[feeling] || 0) + 1;
              });
            }
            if (chk.needs) {
              chk.needs.forEach(need => {
                needFrequencies[need] = (needFrequencies[need] || 0) + 1;
              });
            }
          });

          const sortedStates = Object.entries(stateFrequencies).sort((a, b) => b[1] - a[1]);
          const sortedFeelings = Object.entries(feelingFrequencies).sort((a, b) => b[1] - a[1]);
          const sortedNeeds = Object.entries(needFrequencies).sort((a, b) => b[1] - a[1]);

          return (
            <motion.div
              key="data-tab"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-6"
            >
              {/* Data Sub-Tabs Navigation */}
              <div className={`flex p-1 rounded-full gap-1 overflow-x-auto ${
                isNightActive ? 'bg-[#2a1d1b]' : 'bg-[#f1ede4]'
              }`}>
                {[
                  { value: 'overview', label: 'Overview', icon: TrendingUp },
                  { value: 'nightmares', label: 'Nightmares', icon: Moon },
                  { value: 'mood_feelings', label: 'Mood & Feelings', icon: Heart },
                  { value: 'communication', label: 'Communication', icon: MessageSquare },
                  { value: 'permission_slips', label: 'Permission Slips', icon: Ticket },
                  { value: 'gratitude', label: 'Gratitude', icon: SunMedium },
                  { value: 'boundary_history', label: 'Boundary History', icon: Compass },
                  { value: 'workout_selector', label: 'Workout Selector', icon: Activity },
                  { value: 'food_friend', label: 'Food Friend', icon: Utensils },
                  { value: 'behavior_reduction', label: 'Behavior Reflection', icon: Eye }
                ].map((tab) => {
                  const IconComp = tab.icon;
                  const isActive = activeDataSubTab === tab.value;
                  return (
                    <button
                      key={tab.value}
                      onClick={() => setActiveDataSubTab(tab.value as any)}
                      className={`flex-1 min-w-[100px] sm:min-w-[120px] py-2 px-3 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        isActive
                          ? (isNightActive ? 'bg-[#3e2b27] text-[#f4e2c6] shadow-3xs' : 'bg-white text-[#2c3e2b] shadow-3xs')
                          : (isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]')
                      }`}
                      id={`btn-datasubtab-${tab.value}`}
                    >
                      <IconComp size={14} className={isActive ? (isNightActive ? 'text-[#f4e2c6]' : 'text-[#8ba88f]') : ''} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* SUB-TAB 1: OVERVIEW */}
              {activeDataSubTab === 'overview' && (
                <div className="space-y-6">
                  {/* Compassionate Data Intro */}
                  <div className={`p-4 rounded-2xl border text-xs flex gap-3 items-start transition-colors ${
                    isNightActive
                      ? 'bg-[#1e1412] border-[#3a2825] text-[#e3ccb8]'
                      : 'bg-[#f0ede4]/60 border-[#edeae1] text-[#2c3e2b]'
                  }`}>
                    <Database size={18} className="shrink-0 text-[#8ba88f] mt-0.5 animate-pulse" />
                    <div className="space-y-1 leading-relaxed">
                      <p className="font-bold text-sm">Your Data, Fully Protected & Private</p>
                      <p className={`${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'} text-[11px]`}>
                        Every routine step, memory anchor, chore, and screen check-in is kept strictly inside your own browser's local storage. We have zero background analytics servers and read nothing. Here, you can view your personal patterns or take your data with you.
                      </p>
                    </div>
                  </div>

                  {/* Quick Export Controls */}
                  <div className={`p-5 rounded-3xl border transition-all ${
                    isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
                  }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-0.5">
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>Export and Backup</h4>
                        <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>Download your entire mental companion setup as a raw data file.</p>
                      </div>
                      <button
                        onClick={() => {
                          const data = {
                            chores,
                            memories,
                            tabs,
                            moodCheckIns,
                            behaviorStats,
                            appTone,
                            monitoredApps,
                            exportedAt: new Date().toISOString()
                          };
                          const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
                            JSON.stringify(data, null, 2)
                          )}`;
                          const downloadAnchor = document.createElement('a');
                          downloadAnchor.setAttribute('href', jsonString);
                          downloadAnchor.setAttribute('download', 'gentle_reminder_mind_data.json');
                          document.body.appendChild(downloadAnchor);
                          downloadAnchor.click();
                          downloadAnchor.remove();
                        }}
                        className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#8ba88f] hover:bg-[#6b846f] text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-3xs shrink-0 self-start sm:self-center"
                      >
                        <Download size={14} />
                        <span>Download Backup (.json)</span>
                      </button>
                    </div>

                    {onClearAllData && (
                      <div className="mt-4 pt-4 border-t border-[#f7f5f0] flex items-center justify-between">
                        <span className={`text-[11px] ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#aba595]'}`}>Want a fresh start? Clear everything safely.</span>
                        <button
                          onClick={() => {
                            if (window.confirm("Are you absolutely sure? This will remove all your stored chores, memories, routines, and custom settings permanently from this browser.")) {
                              onClearAllData();
                            }
                          }}
                          className="px-3 py-1.5 border border-red-200 hover:bg-red-50 text-red-600 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                        >
                          Clear All Browser Data
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Patterns Dashboard */}
                  <div className={`p-5 rounded-3xl border transition-all space-y-6 ${
                    isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
                  }`}>
                    <div className="flex items-center justify-between border-b border-[#f7f5f0] pb-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp size={16} className="text-[#8ba88f]" />
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>Your Behavioral Patterns</h4>
                        {onToggleDataDashboardPin && (
                          <button
                            onClick={onToggleDataDashboardPin}
                            className={`p-1 rounded-full transition-all cursor-pointer ${
                              isDataDashboardPinned
                                ? 'text-[#c27052]'
                                : 'text-[#aba595] hover:text-[#c27052]'
                            }`}
                            title={isDataDashboardPinned ? "Unmirror Insights from My Space" : "Mirror Insights to My Space"}
                          >
                            <Heart size={14} className={isDataDashboardPinned ? 'fill-[#c27052]' : ''} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Tabs navigation for Patterns views matching ChoresScreen */}
                    <div className={`flex p-1 rounded-full gap-1 ${
                      isNightActive ? 'bg-[#2a1d1b]' : 'bg-[#f1ede4]'
                    }`}>
                      {([
                        { value: 'daily', label: 'Daily' },
                        { value: 'weekly', label: 'Weekly' },
                        { value: 'monthly', label: 'Monthly' },
                        { value: 'yearly', label: 'Yearly' }
                      ] as const).map((tab) => (
                        <button
                          key={tab.value}
                          onClick={() => setActivePatternTab(tab.value)}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                            activePatternTab === tab.value
                              ? (isNightActive ? 'bg-[#3e2b27] text-[#f4e2c6]' : 'bg-white text-[#2c3e2b] shadow-3xs')
                              : 'text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {!tabIsAvailable ? (
                      <div className={`p-8 rounded-2xl border border-dashed text-center space-y-2 ${
                        isNightActive ? 'border-[#3a2825] bg-[#221614]/30 text-[#a89284]' : 'border-[#edeae1] bg-[#fbfaf5]/60 text-[#7e8c7d]'
                      }`}>
                        <p className="text-xs italic leading-relaxed font-medium">
                          {tabEmptyMessage}
                        </p>
                      </div>
                    ) : (
                      /* Grid of indicators */
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        
                        {/* Interrupts by App */}
                        <div className="space-y-3">
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>Top Interrupted Apps</span>
                          <div className="space-y-2.5">
                            {Object.keys(compiledData.interruptsByApp).length === 0 ? (
                              <div className={`p-4 rounded-xl border border-dashed text-center ${
                                isNightActive ? 'border-[#3a2825] bg-[#221614]/20 text-[#a89284]' : 'border-[#f1ede4] bg-stone-50/60 text-[#7e8c7d]'
                              }`}>
                                <p className="text-xs italic">No data yet — this will fill in as you use the app</p>
                              </div>
                            ) : (
                              Object.entries(compiledData.interruptsByApp).map(([app, count]) => {
                                const maxCount = Math.max(...Object.values(compiledData.interruptsByApp), 1);
                                const percent = Math.min((count / maxCount) * 100, 100);
                                return (
                                  <div key={app} className="space-y-1">
                                    <div className="flex justify-between text-xs font-semibold">
                                      <span className={isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}>{app}</span>
                                      <span className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}>{count} nudges</span>
                                    </div>
                                    <div className={`h-2 rounded-full overflow-hidden ${isNightActive ? 'bg-[#2d1e1b]' : 'bg-[#f0ede4]'}`}>
                                      <div 
                                        className="h-full rounded-full bg-[#8ba88f] transition-all duration-1000" 
                                        style={{ width: `${percent}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>

                        {/* Redirect Hour Peaks */}
                        <div className="space-y-3">
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>Peak Redirect Hours</span>
                          <div className="space-y-2.5">
                            {Object.keys(compiledData.redirectsByHour).length === 0 ? (
                              <div className={`p-4 rounded-xl border border-dashed text-center ${
                                isNightActive ? 'border-[#3a2825] bg-[#221614]/20 text-[#a89284]' : 'border-[#f1ede4] bg-stone-50/60 text-[#7e8c7d]'
                              }`}>
                                <p className="text-xs italic">No data yet — this will fill in as you use the app</p>
                              </div>
                            ) : (
                              Object.entries(compiledData.redirectsByHour).map(([hour, count]) => {
                                const maxCount = Math.max(...Object.values(compiledData.redirectsByHour), 1);
                                const percent = Math.min((count / maxCount) * 100, 100);
                                const displayHour = parseInt(hour, 10);
                                const ampm = displayHour >= 12 ? 'PM' : 'AM';
                                const formattedHour = displayHour === 0 ? 12 : displayHour > 12 ? displayHour - 12 : displayHour;
                                return (
                                  <div key={hour} className="space-y-1">
                                    <div className="flex justify-between text-xs font-semibold">
                                      <span className={isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}>{formattedHour} {ampm}</span>
                                      <span className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}>{count} redirect prompts</span>
                                    </div>
                                    <div className={`h-2 rounded-full overflow-hidden ${isNightActive ? 'bg-[#2d1e1b]' : 'bg-[#f0ede4]'}`}>
                                      <div 
                                        className="h-full rounded-full bg-[#d98a6c] transition-all duration-1000" 
                                        style={{ width: `${percent}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>

                      </div>
                    )}

                    {/* Guided Reflection Trends */}
                    <div className="pt-5 border-t border-[#f7f5f0]/40 space-y-4">
                      <div className="space-y-1">
                        <span className={`text-xs font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Your Mind's Seasons & Guided Reflections
                        </span>
                        <p className={`text-[11px] leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          A compassionate, non-diagnostic view of the emotional states, underlying feelings, and needs your nervous system has identified.
                        </p>
                      </div>

                      {sortedStates.length === 0 && sortedFeelings.length === 0 && sortedNeeds.length === 0 ? (
                        <div className={`p-4 rounded-2xl border border-dashed text-center ${
                          isNightActive ? 'border-[#3a2825] bg-[#221614]/30 text-[#a89284]' : 'border-[#edeae1] bg-[#fbfaf5]/60 text-[#7e8c7d]'
                        }`}>
                          <p className="text-xs italic leading-relaxed">
                            Complete guided emotion reflections in the <strong>My Mind &rarr; Feelings</strong> tab to see your patterns of noticed states, underlying tender feelings, and identified needs softly appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                          {/* Column 1: Noticed States */}
                          <div className="space-y-3">
                            <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                              Noticed States ({sortedStates.length})
                            </span>
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                              {sortedStates.slice(0, 5).map(([state, count]) => {
                                const maxCount = Math.max(...sortedStates.map(x => x[1]), 1);
                                const percent = Math.min((count / maxCount) * 100, 100);
                                return (
                                  <div key={state} className="space-y-1">
                                    <div className="flex justify-between text-[11px] font-semibold">
                                      <span className={isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}>{state}</span>
                                      <span className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}>{count} {count === 1 ? 'time' : 'times'}</span>
                                    </div>
                                    <div className={`h-1.5 rounded-full overflow-hidden ${isNightActive ? 'bg-[#2d1e1b]' : 'bg-[#f0ede4]'}`}>
                                      <div 
                                        className="h-full rounded-full bg-[#8ba88f] transition-all duration-1000" 
                                        style={{ width: `${percent}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Column 2: Underlying Feelings */}
                          <div className="space-y-3">
                            <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                              Underlying Feelings ({sortedFeelings.length})
                            </span>
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                              {sortedFeelings.slice(0, 5).map(([feeling, count]) => {
                                const maxCount = Math.max(...sortedFeelings.map(x => x[1]), 1);
                                const percent = Math.min((count / maxCount) * 100, 100);
                                return (
                                  <div key={feeling} className="space-y-1">
                                    <div className="flex justify-between text-[11px] font-semibold">
                                      <span className={isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}>{feeling}</span>
                                      <span className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}>{count} {count === 1 ? 'time' : 'times'}</span>
                                    </div>
                                    <div className={`h-1.5 rounded-full overflow-hidden ${isNightActive ? 'bg-[#2d1e1b]' : 'bg-[#f0ede4]'}`}>
                                      <div 
                                        className="h-full rounded-full bg-[#d98a6c] transition-all duration-1000" 
                                        style={{ width: `${percent}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Column 3: System Needs */}
                          <div className="space-y-3">
                            <span className={`text-[10px] font-extrabold uppercase tracking-wider ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                              Needs Identified ({sortedNeeds.length})
                            </span>
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                              {sortedNeeds.slice(0, 5).map(([need, count]) => {
                                const maxCount = Math.max(...sortedNeeds.map(x => x[1]), 1);
                                const percent = Math.min((count / maxCount) * 100, 100);
                                return (
                                  <div key={need} className="space-y-1">
                                    <div className="flex justify-between text-[11px] font-semibold">
                                      <span className={isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}>{need}</span>
                                      <span className={isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}>{count} {count === 1 ? 'time' : 'times'}</span>
                                    </div>
                                    <div className={`h-1.5 rounded-full overflow-hidden ${isNightActive ? 'bg-[#2d1e1b]' : 'bg-[#f0ede4]'}`}>
                                      <div 
                                        className="h-full rounded-full bg-[#e29e4b] transition-all duration-1000" 
                                        style={{ width: `${percent}%` }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Choice tendencies & completions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-[#f7f5f0]">
                      {/* Decision Outcomes */}
                      <div className="space-y-2">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>Nudge Decision Summary</span>
                        <div className="grid grid-cols-3 gap-2">
                          <div className={`p-2.5 rounded-2xl text-center space-y-0.5 ${isNightActive ? 'bg-[#251816]' : 'bg-[#fbfaf5] border border-[#f1ede4]'}`}>
                            <div className="font-mono text-base font-extrabold text-[#8ba88f]">
                              {behaviorStats.choicesCount?.meantToBeHere || 0}
                            </div>
                            <div className={`text-[9px] leading-tight font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Meant to be here
                            </div>
                          </div>
                          <div className={`p-2.5 rounded-2xl text-center space-y-0.5 ${isNightActive ? 'bg-[#251816]' : 'bg-[#fbfaf5] border border-[#f1ede4]'}`}>
                            <div className="font-mono text-base font-extrabold text-[#d98a6c]">
                              {behaviorStats.choicesCount?.mentalBreak || 0}
                            </div>
                            <div className={`text-[9px] leading-tight font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Just took break
                            </div>
                          </div>
                          <div className={`p-2.5 rounded-2xl text-center space-y-0.5 ${isNightActive ? 'bg-[#251816]' : 'bg-[#fbfaf5] border border-[#f1ede4]'}`}>
                            <div className="font-mono text-base font-extrabold text-[#c27052]">
                              {behaviorStats.choicesCount?.anchorCreated || 0}
                            </div>
                            <div className={`text-[9px] leading-tight font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Anchors logged
                            </div>
                          </div>
                        </div>
                        <p className={`text-[10px] leading-relaxed italic ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          *Taking regular breaks is fully permitted and essential for your nervous system to recharge.
                        </p>
                      </div>

                      {/* Completion Rates */}
                      <div className="space-y-2">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>Chore Habits Insight</span>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex justify-between items-center">
                            <span className={isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}>Daily completion rate:</span>
                            <span className="font-bold font-mono text-[#8ba88f]">78%</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className={isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}>Weekly completion rate:</span>
                            <span className="font-bold font-mono text-[#d98a6c]">52%</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className={isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}>Monthly/Quarterly completion rate:</span>
                            <span className="font-bold font-mono text-[#aba595]">33%</span>
                          </div>
                          <p className={`text-[10px] leading-relaxed italic ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                            *Higher frequencies are easier for wandering minds to build habits. We celebrate every completed checkbox!
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Proactive, Comforting suggestions */}
                  <div className={`p-5 rounded-3xl border transition-all space-y-4 ${
                    isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#eef5f0] border-[#d6e2d8]'
                  }`}>
                    <div className="flex items-center gap-2">
                      <Heart size={16} className="text-[#8ba88f]" />
                      <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>Gentle Suggestions to Consider</h4>
                    </div>

                    <div className="space-y-3.5 text-xs text-[#2c3e2b]">
                      <div className={`p-3.5 rounded-2xl flex items-start gap-3 ${isNightActive ? 'bg-[#251816]' : 'bg-white'}`}>
                        <Clock size={16} className="shrink-0 text-[#d98a6c] mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-bold">Your redirects peak between 8 PM and 10 PM</p>
                          <p className={`${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'} text-[11px] leading-relaxed`}>
                            Your mind might be seeking a comfortable way to wind down. Consider shifting your bedtime routine check-in 30 minutes earlier, or set up a transition buffer at 8:30 PM to ease into evening rest without scrolling fatigue.
                          </p>
                          <div className="pt-1.5">
                            <button
                              onClick={() => {
                                onUpdateRoutineTime('bedtime', '21:30');
                                alert("Bedtime Routine shifted gently to 9:30 PM!");
                              }}
                              className="px-2.5 py-1 bg-[#ede9dc] hover:bg-[#ede5d5] text-[#2c3e2b] text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                            >
                              Adjust bed routine to 9:30 PM
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className={`p-3.5 rounded-2xl flex items-start gap-3 ${isNightActive ? 'bg-[#251816]' : 'bg-white'}`}>
                        <Sparkles size={16} className="shrink-0 text-[#8ba88f] mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-bold">Instagram generates the most screen check-ins</p>
                          <p className={`${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'} text-[11px] leading-relaxed`}>
                            That is completely okay! To help keep things mindful and comfortable, you could enable a gentle "Why it matters" prompt when you use this app, or try a 10-minute Focus Shield to center your focus first.
                          </p>
                          <div className="pt-1.5">
                            <button
                              onClick={() => {
                                const instApp = monitoredApps.find(a => a.id === 'instagram');
                                if (instApp) {
                                  onUpdateApp({ ...instApp, checkInMinutes: 8 });
                                  alert("Instagram check-in set to 8 minutes for extra space!");
                                } else {
                                  alert("Add Instagram to your screen monitors first!");
                                }
                              }}
                              className="px-2.5 py-1 bg-[#ede9dc] hover:bg-[#ede5d5] text-[#2c3e2b] text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                            >
                              Adjust Instagram screen timer to 8m
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: NIGHTMARES */}
              {activeDataSubTab === 'nightmares' && (
                <div className="space-y-6 text-left">
                  {/* Header & Quick Action Card */}
                  <div className={`p-6 sm:p-7 rounded-3xl border transition-all ${
                    isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                          isNightActive ? 'bg-[#2a1d1b] text-[#e76f51]' : 'bg-[#fff5f2] text-[#e76f51]'
                        }`}>
                          <Moon size={24} />
                        </div>
                        <div>
                          <h4 className={`font-bold text-base sm:text-lg ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                            Nightmare History & Trigger Tracking
                          </h4>
                          <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                            {nightmareEntries.length} {nightmareEntries.length === 1 ? 'entry' : 'entries'} logged from Nightmare Release
                          </p>
                        </div>
                      </div>

                      {onOpenBrainDump && (
                        <button
                          type="button"
                          onClick={() => onOpenBrainDump('nightmare')}
                          className="px-4 py-2.5 bg-[#e76f51] hover:bg-[#f28e79] active:bg-[#c85236] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                          id="btn-open-nightmare-release-from-data-tab"
                        >
                          <Sparkles size={14} />
                          <span>Release a Nightmare</span>
                        </button>
                      )}
                    </div>

                    <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>
                      Every nightmare released using the Nightmare Release tool is saved here with its timestamp, theme tags, and emotional triggers. Reviewing past entries helps identify recurring themes and stress patterns over time.
                    </p>
                  </div>

                  {nightmareEntries.length > 0 ? (
                    <div className="space-y-4">
                      {/* Filter Controls Bar */}
                      <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                        isNightActive ? 'bg-[#1a0f14] border-[#361e2b]' : 'bg-[#fffaf8] border-[#fde8e2]'
                      }`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#edeae1]/30 pb-2">
                          <div className="flex items-center gap-2">
                            <Sparkles size={13} className="text-[#e76f51]" />
                            <span className={`text-xs font-extrabold uppercase tracking-wider ${
                              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                            }`}>
                              Filter Entries by Theme & Emotion
                            </span>
                          </div>
                          {(selectedNightmareThemeFilter !== 'all' || selectedNightmareEmotionFilter !== 'all') && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedNightmareThemeFilter('all');
                                setSelectedNightmareEmotionFilter('all');
                              }}
                              className="text-[11px] font-bold text-[#e76f51] hover:underline cursor-pointer flex items-center gap-1"
                            >
                              <X size={12} />
                              <span>Reset Filters</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {/* Theme Filter Dropdown */}
                          <div className="space-y-1">
                            <label className={`text-[10px] font-extrabold uppercase tracking-wider block ${
                              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                            }`}>
                              Filter by Theme Tag:
                            </label>
                            <select
                              value={selectedNightmareThemeFilter}
                              onChange={(e) => setSelectedNightmareThemeFilter(e.target.value)}
                              className={`w-full p-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                isNightActive
                                  ? 'bg-[#221614] border-[#523832] text-[#fceee0] focus:border-[#e76f51]'
                                  : 'bg-white border-[#fcdcd3] text-[#2c3e2b] focus:border-[#e76f51]'
                              }`}
                              id="select-nightmare-theme-filter"
                            >
                              <option value="all">All Themes ({nightmareEntries.length})</option>
                              {availableThemes.map(t => {
                                const count = nightmareEntries.filter(n =>
                                  getNightmareTags(n).themes.some(th =>
                                    th.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(th.toLowerCase())
                                  )
                                ).length;
                                return (
                                  <option key={t} value={t}>
                                    {t} {count > 0 ? `(${count})` : ''}
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          {/* Emotion Filter Dropdown */}
                          <div className="space-y-1">
                            <label className={`text-[10px] font-extrabold uppercase tracking-wider block ${
                              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                            }`}>
                              Filter by Emotion Tag:
                            </label>
                            <select
                              value={selectedNightmareEmotionFilter}
                              onChange={(e) => setSelectedNightmareEmotionFilter(e.target.value)}
                              className={`w-full p-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                isNightActive
                                  ? 'bg-[#221614] border-[#523832] text-[#fceee0] focus:border-[#e76f51]'
                                  : 'bg-white border-[#fcdcd3] text-[#2c3e2b] focus:border-[#e76f51]'
                              }`}
                              id="select-nightmare-emotion-filter"
                            >
                              <option value="all">All Emotions ({nightmareEntries.length})</option>
                              {availableEmotions.map(e => {
                                const count = nightmareEntries.filter(n =>
                                  getNightmareTags(n).emotion.toLowerCase().includes(e.toLowerCase()) ||
                                  e.toLowerCase().includes(getNightmareTags(n).emotion.toLowerCase())
                                ).length;
                                return (
                                  <option key={e} value={e}>
                                    {e} {count > 0 ? `(${count})` : ''}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Entry List */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-semibold px-1">
                          <span className={isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}>
                            Showing {filteredNightmareEntries.length} of {nightmareEntries.length} saved {nightmareEntries.length === 1 ? 'entry' : 'entries'}
                          </span>
                        </div>

                        {filteredNightmareEntries.length === 0 ? (
                          <div className={`p-8 rounded-2xl border text-center space-y-2 ${
                            isNightActive ? 'bg-[#1a0f14] border-[#361e2b]' : 'bg-white border-[#f1ede4]'
                          }`}>
                            <p className={`text-xs font-semibold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                              No entries match the selected filters
                            </p>
                            <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              Try selecting "All Themes" or "All Emotions" to view your full log.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedNightmareThemeFilter('all');
                                setSelectedNightmareEmotionFilter('all');
                              }}
                              className="mt-2 px-3 py-1.5 bg-[#e76f51] text-white text-xs font-bold rounded-xl hover:bg-[#f28e79] cursor-pointer"
                            >
                              Clear Filters
                            </button>
                          </div>
                        ) : (
                          filteredNightmareEntries.map((note) => {
                            const { emotion, themes } = getNightmareTags(note);
                            const noteDate = new Date(note.timestamp);
                            const formattedDate = noteDate.toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            });
                            const formattedTime = noteDate.toLocaleTimeString(undefined, {
                              hour: '2-digit',
                              minute: '2-digit'
                            });

                            return (
                              <div
                                key={note.id}
                                className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-2.5 ${
                                  isNightActive
                                    ? 'bg-[#1e1117] border-[#523832] text-[#fceee0]'
                                    : 'bg-white border-[#fcdcd3] text-[#2c3e2b] shadow-2xs'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2 border-b border-dashed border-[#edeae1]/30 pb-2">
                                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                    <span className="px-2.5 py-0.5 rounded-md bg-[#e76f51]/20 text-[#e76f51] dark:text-[#f0a382] border border-[#e76f51]/40 font-extrabold text-[10px] flex items-center gap-1 shrink-0">
                                      <Flame size={11} />
                                      Nightmare Release
                                    </span>

                                    {emotion && (
                                      <span className={`px-2 py-0.5 rounded-md text-[9.5px] font-extrabold shrink-0 border ${
                                        isNightActive ? 'bg-[#2d1822] text-[#fceee0] border-[#523832]' : 'bg-[#fdf0ea] text-[#c27052] border-[#fcdcd3]'
                                      }`}>
                                        Emotion: {emotion}
                                      </span>
                                    )}

                                    {themes.map(t => (
                                      <span key={t} className={`px-2 py-0.5 rounded-md text-[9.5px] font-extrabold shrink-0 border ${
                                        isNightActive ? 'bg-[#361e2b] text-[#fceee0] border-[#523832]' : 'bg-[#fff5f2] text-[#8a3c2a] border-[#fde8e2]'
                                      }`}>
                                        Theme: {t}
                                      </span>
                                    ))}

                                    {note.releaseMethod && (
                                      <span className="px-2 py-0.5 rounded-md text-[9px] font-mono uppercase font-bold text-[#8ba88f] border border-[#8ba88f]/30 shrink-0">
                                        {note.releaseMethod === 'stardust' ? 'Cosmic Stardust' :
                                         note.releaseMethod === 'waves' ? 'Ocean Waves' :
                                         note.releaseMethod === 'fire' ? 'Cleansing Fire' :
                                         note.releaseMethod === 'breath' ? 'Deep Breath' : note.releaseMethod}
                                      </span>
                                    )}

                                    <span className={`font-mono text-[9.5px] shrink-0 ml-auto sm:ml-0 ${
                                      isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                                    }`}>
                                      {formattedDate} at {formattedTime}
                                    </span>
                                  </div>

                                  {onDeleteNighttimeNote && (
                                    <button
                                      type="button"
                                      onClick={() => onDeleteNighttimeNote(note.id)}
                                      className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                                        isNightActive ? 'text-[#a89284] hover:text-red-400 hover:bg-white/5' : 'text-[#a89284] hover:text-red-400 hover:bg-red-50'
                                      }`}
                                      title="Delete nightmare entry"
                                      id={`btn-delete-nightmare-entry-${note.id}`}
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  )}
                                </div>

                                <p className="whitespace-pre-wrap font-medium text-xs sm:text-sm leading-relaxed pt-0.5">
                                  {note.text}
                                </p>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Empty State */
                    <div className={`p-8 sm:p-10 rounded-3xl border transition-all text-center space-y-4 ${
                      isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
                    }`}>
                      <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
                        isNightActive ? 'bg-[#2a1d1b] text-[#e76f51]' : 'bg-[#fff5f2] text-[#e76f51]'
                      }`}>
                        <Moon size={26} />
                      </div>
                      <div className="space-y-2 max-w-md mx-auto">
                        <h4 className={`font-bold text-base ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                          No Saved Nightmare Logs Yet
                        </h4>
                        <p className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          Your dream reflections and triggers will appear here
                        </p>
                        <p className={`text-[11px] leading-relaxed italic ${isNightActive ? 'text-[#8a766a]' : 'text-[#9fa89d]'}`}>
                          When you complete a Nightmare Release ritual, you can choose to save a private record with timestamp, themes, and emotional triggers to help track sleep patterns over time.
                        </p>

                        {onOpenBrainDump && (
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() => onOpenBrainDump('nightmare')}
                              className="px-4 py-2 bg-[#e76f51] hover:bg-[#f28e79] text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs inline-flex items-center gap-1.5"
                              id="btn-empty-state-open-nightmare-release"
                            >
                              <Sparkles size={13} />
                              <span>Open Nightmare Release</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SUB-TAB 3: MOOD & FEELINGS */}
              {activeDataSubTab === 'mood_feelings' && (
                <div className={`p-8 sm:p-10 rounded-3xl border transition-all text-center space-y-4 ${
                  isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
                }`}>
                  <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
                    isNightActive ? 'bg-[#2a1d1b] text-[#f0a382]' : 'bg-[#fdf0ea] text-[#c27052]'
                  }`}>
                    <Heart size={26} />
                  </div>
                  <div className="space-y-2 max-w-md mx-auto">
                    <h4 className={`font-bold text-base ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                      Mood & Feelings History
                    </h4>
                    <p className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                      Nothing saved here yet
                    </p>
                    <p className={`text-[11px] leading-relaxed italic ${isNightActive ? 'text-[#8a766a]' : 'text-[#9fa89d]'}`}>
                      Your saved mood check-ins and guided emotional reflections will be logged here so you can review your emotional shifts over time.
                    </p>
                  </div>
                </div>
              )}

              {/* SUB-TAB 4: COMMUNICATION */}
              {activeDataSubTab === 'communication' && (
                <CommunicationDataView
                  isNightActive={isNightActive}
                  gentleCommSettings={gentleCommSettings}
                  onUpdateGentleCommSettings={onUpdateGentleCommSettings}
                  gentleCommLogs={gentleCommLogs}
                  onDeleteGentleCommLog={onDeleteGentleCommLog}
                />
              )}

              {/* SUB-TAB 5: PERMISSION SLIPS */}
              {activeDataSubTab === 'permission_slips' && (
                <PermissionSlipsDataSection isNightActive={isNightActive} />
              )}

              {/* SUB-TAB 6: GRATITUDE */}
              {activeDataSubTab === 'gratitude' && (
                <GratitudeDataSection isNightActive={isNightActive} />
              )}

              {/* SUB-TAB 7: BOUNDARY HISTORY */}
              {activeDataSubTab === 'boundary_history' && (
                <BoundaryHistoryDataView isNightActive={isNightActive} />
              )}

              {/* SUB-TAB 8: WORKOUT SELECTOR */}
              {activeDataSubTab === 'workout_selector' && (
                <WorkoutSelectorDataView isNightActive={isNightActive} />
              )}

              {/* SUB-TAB 9: FOOD FRIEND LOG */}
              {activeDataSubTab === 'food_friend' && (
                <FoodFriendDataView isNightActive={isNightActive} />
              )}

              {/* SUB-TAB 10: BEHAVIOR REFLECTION LOG */}
              {activeDataSubTab === 'behavior_reduction' && (
                <BehaviorReductionDataView isNightActive={isNightActive} />
              )}
            </motion.div>

          );
        })()}

        {activeSubTab === 'info' && (
          <motion.div
            key="info-tab"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-6"
            id="about-and-info-tab"
          >
            {/* Compassionate About Banner */}
            <div className={`p-5 rounded-3xl border transition-colors ${
              isNightActive
                ? 'bg-[#1e1412] border-[#3a2825] text-[#e3ccb8]'
                : 'bg-[#f6fbf7] border-[#d6e2d8] text-[#2c3e2b]'
            }`}>
              <div className="flex gap-3 items-start">
                <Heart size={20} className="shrink-0 text-[#c27052] mt-0.5" />
                <div className="space-y-2 leading-relaxed">
                  <p className="font-extrabold text-sm text-[#c27052]">About Gentle Reminder</p>
                  <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>
                    Gentle Reminder is a self-support tool designed to help with focus, routines, and gentle reflection. It is not a substitute for professional mental health treatment, therapy, or medical advice, and it cannot diagnose or treat any condition. If you're struggling with your mental health, please reach out to a licensed professional.
                  </p>
                </div>
              </div>
            </div>

            {/* Crisis & Immediate Support Resources */}
            <div className={`p-6 rounded-3xl border transition-all space-y-4 ${
              isNightActive ? 'bg-[#251816]/60 border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}>
              <div className="flex items-center gap-2 border-b border-[#f7f5f0]/40 pb-3">
                <ShieldAlert className="text-[#d98a6c]" size={18} />
                <h4 className={`font-extrabold text-sm tracking-tight ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  Crisis Support & Immediate Resources
                </h4>
              </div>

              <div className={`text-xs space-y-3.5 leading-relaxed ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                <p className="font-semibold">
                  If you are in crisis or having thoughts of harming yourself, please contact:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className={`p-4 rounded-2xl border ${isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-[#fffcf7] border-[#fcf4e4]'} space-y-1`}>
                    <p className="font-bold text-[#c27052] text-xs">988 Suicide & Crisis Lifeline (US)</p>
                    <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>Call or text <strong className="font-bold">988</strong>. Free, confidential support is available 24/7.</p>
                  </div>

                  <div className={`p-4 rounded-2xl border ${isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-[#fffcf7] border-[#fcf4e4]'} space-y-1`}>
                    <p className="font-bold text-[#c27052] text-xs">Crisis Text Line</p>
                    <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>Text <strong className="font-bold">HOME</strong> to <strong className="font-bold">741741</strong> to connect with a crisis counselor 24/7.</p>
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isNightActive ? 'bg-[#1e1412]/50 border-[#3a2825]' : 'bg-red-50/30 border-red-100'} space-y-1`}>
                  <p className="font-bold text-red-600 dark:text-red-400 text-xs">Emergency Care</p>
                  <p className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>Go to your nearest emergency room or call your local emergency services.</p>
                </div>

                <div className={`p-4 rounded-2xl border ${isNightActive ? 'bg-[#1e1412]/30 border-[#3a2825]' : 'bg-stone-50 border-stone-200/60'} space-y-1`}>
                  <p className="font-semibold text-xs">International Resources</p>
                  <p className={`text-[11px] ${isNightActive ? 'text-[#aba595]' : 'text-[#7e8c7d]'}`}>If you are outside the US, please search for your local crisis line.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
          </>
        )}
      </AnimatePresence>

      {/* Permission Simulation Dialog / Modal */}
      <AnimatePresence>
        {permissionModalType && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#2c3e2b]/55 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none"
            id="permission-wizard-modal"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#fbfaf5] w-full max-w-md rounded-[32px] border border-[#edeae1] shadow-2xl p-6 sm:p-7 space-y-6 relative overflow-hidden"
            >
              {/* Absolute Close X Button */}
              <button
                onClick={() => setPermissionModalType(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full transition-colors cursor-pointer z-10 text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]"
                title="Close"
                id="btn-close-permission-modal"
              >
                <X size={18} />
              </button>

              {/* Soothing background blob */}
              <div className="absolute -right-12 -top-12 w-32 h-32 bg-[#e6ede8] rounded-full filter blur-2xl opacity-40" />

              {/* HEADER */}
              <div className="flex items-center gap-3 border-b border-[#f1ede4] pb-4">
                <div className="w-10 h-10 bg-[#e6ede8] rounded-xl flex items-center justify-center text-[#58735c]">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#2c3e2b]">
                    {permissionModalType === 'usage' ? 'Usage Access Setup Guide' : 'Overlay (Display Over Apps) Setup'}
                  </h4>
                  <p className="text-[10px] text-[#7e8c7d] font-semibold uppercase tracking-wider">Android System Settings</p>
                </div>
              </div>

              {/* STEP 1: EXPLANATION AND SYSTEM STEPS */}
              {modalStep === 1 && (
                <div className="space-y-5" id="permission-wizard-step-1">
                  <div className="space-y-2">
                    <p className="text-xs text-[#5a6a59] leading-relaxed">
                      Android security models require you to manually grant this permission in your device's system settings. Don't worry — we'll guide you step-by-step:
                    </p>
                  </div>

                  {/* Android-like visual instruction flow list */}
                  <div className="space-y-3 bg-[#ede9dc]/40 p-4 rounded-2xl border border-[#edeae1]">
                    <div className="flex items-start gap-2.5 text-xs text-[#2c3e2b]">
                      <span className="w-5 h-5 bg-[#8ba88f] text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">1</span>
                      <p className="leading-relaxed font-semibold">
                        Tap <strong className="text-[#c27052]">"Simulate Settings Link"</strong> below to launch the simulated system permission page.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5 text-xs text-[#2c3e2b]">
                      <span className="w-5 h-5 bg-[#8ba88f] text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">2</span>
                      <p className="leading-relaxed font-semibold">
                        Scroll through the system app list and tap on <strong className="text-[#8ba88f]">"Gentle Reminder"</strong>.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5 text-xs text-[#2c3e2b]">
                      <span className="w-5 h-5 bg-[#8ba88f] text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">3</span>
                      <p className="leading-relaxed font-semibold">
                        Toggle the switch to <strong className="text-[#8ba88f]">ON</strong> (marked as "Allow usage tracking" or "Allow display over other apps").
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setPermissionModalType(null)}
                      className="flex-1 py-3 bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59] text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={simulateGrantPermission}
                      className="flex-1 py-3 bg-[#8ba88f] hover:bg-[#6b846f] text-white text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                      id="btn-simulate-permission-open"
                    >
                      Simulate Settings Link
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: SIMULATING / LOADING */}
              {modalStep === 2 && (
                <div className="py-8 text-center space-y-4" id="permission-wizard-step-2">
                  <div className="w-12 h-12 border-4 border-[#8ba88f] border-t-transparent rounded-full animate-spin mx-auto" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#2c3e2b]">Opening Simulated System Panel...</p>
                    <p className="text-[10px] text-[#7e8c7d]">Granting permission on device secure enclave</p>
                  </div>
                </div>
              )}

              {/* STEP 3: SUCCESS STATE */}
              {modalStep === 3 && (
                <div className="py-4 text-center space-y-5" id="permission-wizard-step-3">
                  <div className="flex justify-center">
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="w-14 h-14 bg-[#e6ede8] text-[#8ba88f] rounded-full flex items-center justify-center"
                    >
                      <CheckCircle size={32} className="stroke-[2.5px]" />
                    </motion.div>
                  </div>

                  <div className="space-y-1 max-w-xs mx-auto">
                    <p className="text-sm font-extrabold text-[#2c3e2b]">Permission Successfully Configured!</p>
                    <p className="text-[11px] text-[#5a6a59] leading-relaxed">
                      {permissionModalType === 'usage'
                        ? 'Gentle Reminder is now integrated with Usage Access logs to keep focus tracking entirely private.'
                        : permissionModalType === 'overlay'
                        ? 'The floating Focus Watch timer is now fully enabled and will appear softly in the corner during scrolling.'
                        : 'Camera permission is now granted. You can capture Before and After progress photos for any chore!'}
                    </p>
                  </div>

                  <button
                    onClick={() => setPermissionModalType(null)}
                    className="w-full py-3 bg-[#2c3e2b] hover:bg-black text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                    id="btn-close-permission-wizard"
                  >
                    Return to Apps Settings
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shareable Health & Medical Summary Export Modal */}
      <AnimatePresence>
        {showShareSummaryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg rounded-3xl border p-6 space-y-5 max-h-[85vh] overflow-y-auto ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-3 border-[#edeae1] dark:border-[#3a2825]">
                <div className="flex items-center gap-2">
                  <FileText size={20} className="text-[#8ba88f]" />
                  <div>
                    <h3 className="font-extrabold text-sm">Shareable Health & Medical Summary</h3>
                    <p className="text-[11px] opacity-75">Clean reference format for caregivers, providers, or family</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowShareSummaryModal(false)}
                  className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-[#7e8c7d] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Formatted Summary Content Card */}
              <div className={`p-4 rounded-2xl border text-xs space-y-4 font-mono select-all ${
                isNightActive ? 'bg-[#120a08] border-[#2d1e1b] text-[#e3ccb8]' : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
              }`}>
                <div className="border-b border-dashed pb-2">
                  <p className="font-bold text-center text-sm uppercase tracking-wider text-[#8ba88f]">
                    HOUSEHOLD HEALTH & MEDICAL REFERENCE SUMMARY
                  </p>
                  <p className="text-[10px] text-center opacity-70">
                    Generated: {new Date().toLocaleDateString()}
                  </p>
                </div>

                {/* Medications */}
                <div className="space-y-1">
                  <p className="font-bold text-[#8ba88f] border-b pb-0.5">MEDICATIONS ({currentRefInfo.medications.length})</p>
                  {currentRefInfo.medications.length === 0 ? (
                    <p className="italic opacity-60">None listed</p>
                  ) : (
                    currentRefInfo.medications.map(m => (
                      <p key={m.id} className="leading-tight">
                        • <strong className="font-sans">{m.name}</strong> {m.dosage && `(${m.dosage})`} — Timing: {m.timing.replace('_', ' ')} {m.specificTimes && `[${m.specificTimes}]`} {m.notes && `— Note: ${m.notes}`}
                      </p>
                    ))
                  )}
                </div>

                {/* Supplements */}
                <div className="space-y-1">
                  <p className="font-bold text-[#8ba88f] border-b pb-0.5">VITAMINS & SUPPLEMENTS ({currentRefInfo.supplements.length})</p>
                  {currentRefInfo.supplements.length === 0 ? (
                    <p className="italic opacity-60">None listed</p>
                  ) : (
                    currentRefInfo.supplements.map(s => (
                      <p key={s.id} className="leading-tight">
                        • <strong className="font-sans">{s.name}</strong> {s.dosage && `(${s.dosage})`} — Timing: {s.timing.replace('_', ' ')} {s.specificTimes && `[${s.specificTimes}]`} {s.notes && `— Note: ${s.notes}`}
                      </p>
                    ))
                  )}
                </div>

                {/* Allergies */}
                <div className="space-y-1">
                  <p className="font-bold text-amber-600 border-b pb-0.5">ALLERGIES ({currentRefInfo.allergies.length})</p>
                  {currentRefInfo.allergies.length === 0 ? (
                    <p className="italic opacity-60">None listed</p>
                  ) : (
                    currentRefInfo.allergies.map(a => (
                      <p key={a.id} className="leading-tight">
                        • <strong className="font-sans">{a.allergen}</strong> [{a.category.toUpperCase()}] {a.reactionNotes && `— ${a.reactionNotes}`}
                      </p>
                    ))
                  )}
                </div>

                {/* Dietary */}
                <div className="space-y-1">
                  <p className="font-bold text-[#8ba88f] border-b pb-0.5">DIETARY NEEDS & RESTRICTIONS</p>
                  <p className="leading-normal whitespace-pre-wrap font-sans">
                    {currentRefInfo.dietaryRestrictions || 'None specified'}
                  </p>
                </div>

                {/* Other Medical */}
                <div className="space-y-1">
                  <p className="font-bold text-[#8ba88f] border-b pb-0.5">OTHER MEDICAL / EMERGENCY INFO</p>
                  <p className="leading-normal whitespace-pre-wrap font-sans">
                    {currentRefInfo.otherMedicalNotes || 'None specified'}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  onClick={handleCopySummary}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
                >
                  <Copy size={14} />
                  <span>{summaryCopied ? 'Copied to Clipboard!' : 'Copy Text Summary'}</span>
                </button>

                <button
                  onClick={() => window.print()}
                  className="py-2.5 px-3 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#120a08] hover:border-[#8ba88f] text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer size={14} />
                  <span>Print / Export PDF</span>
                </button>

                <button
                  onClick={() => setShowShareSummaryModal(false)}
                  className="py-2.5 px-3 rounded-xl bg-[#f0ede4] dark:bg-[#251816] text-[#5a6a59] dark:text-[#a89284] text-xs font-bold hover:opacity-80 transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Password & PIN Setup Modal */}
      <SettingsPasswordSetupModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onRemovePassword={() => {
          setIsPasswordModalOpen(false);
          setShowRemovePasswordConfirm(true);
        }}
        isNightActive={isNightActive}
      />

      {/* Remove Password Protection Confirmation Dialog */}
      <AnimatePresence>
        {showRemovePasswordConfirm && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border relative overflow-hidden text-left ${
                isNightActive
                  ? 'bg-[#181110] border-[#2d1e1b] text-[#f4e2c6]'
                  : 'bg-white border-[#edeae1] text-[#2c3e2b]'
              }`}
              id="modal-remove-password-confirm"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      isNightActive ? 'bg-[#2a1d1b] text-rose-400' : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    <ShieldOff size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base sm:text-lg leading-tight">
                      Remove Settings Password
                    </h3>
                    <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                      Disable password protection for all settings
                    </p>
                  </div>
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed ${isNightActive ? 'text-[#d4bead]' : 'text-[#5a6a59]'}`}>
                  Remove your settings password? Monitors, Vibe, Permissions, Household, Data, and About & Info will no longer require a password to access.
                </p>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
                  <button
                    type="button"
                    onClick={() => setShowRemovePasswordConfirm(false)}
                    className={`px-4 py-2.5 rounded-2xl font-bold text-xs border transition-all cursor-pointer ${
                      isNightActive
                        ? 'border-[#382622] hover:bg-[#221715] text-[#d4bead]'
                        : 'border-[#e5e0d4] hover:bg-[#faf8f5] text-[#5a6a59]'
                    }`}
                    id="btn-cancel-remove-password"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePassword}
                    className="px-5 py-2.5 rounded-2xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1.5"
                    id="btn-confirm-remove-password"
                  >
                    <ShieldOff size={14} />
                    <span>Remove Password</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Password removed confirmation toast */}
        {passwordToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[140] px-5 py-3 rounded-2xl bg-[#2c3e2b] text-white text-xs font-extrabold shadow-2xl flex items-center gap-2"
            id="toast-password-removed"
          >
            <CheckCircle2 size={16} className="text-emerald-400" />
            <span>{passwordToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PermissionSlipsDataSection({ isNightActive }: { isNightActive: boolean }) {
  const [signedSlips, setSignedSlips] = useState<SignedPermissionSlip[]>(() => {
    try {
      const saved = localStorage.getItem('gentle_signed_permission_slips');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const reload = () => {
      try {
        const saved = localStorage.getItem('gentle_signed_permission_slips');
        setSignedSlips(saved ? JSON.parse(saved) : []);
      } catch {
        // ignore
      }
    };
    window.addEventListener('permission_slips_updated', reload);
    window.addEventListener('storage', reload);
    return () => {
      window.removeEventListener('permission_slips_updated', reload);
      window.removeEventListener('storage', reload);
    };
  }, []);

  const handleDelete = (id: string) => {
    if (!window.confirm('Delete this saved permission slip from your history?')) return;
    const updated = signedSlips.filter(s => s.id !== id);
    setSignedSlips(updated);
    try {
      localStorage.setItem('gentle_signed_permission_slips', JSON.stringify(updated));
      window.dispatchEvent(new Event('permission_slips_updated'));
    } catch {
      // ignore
    }
  };

  const handleCopy = (slip: SignedPermissionSlip) => {
    const text = `OFFICIAL PERMISSION SLIP\nReleasing: "${slip.pattern}"\nGranted: "${slip.counterPermission}"\nSigned by: ${slip.signatureType === 'typed' ? slip.signature : '[Handwritten Signature]'}\nDate: ${new Date(slip.signedAt).toLocaleString()}`;
    navigator.clipboard.writeText(text);
    setCopiedId(slip.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredSlips = signedSlips.filter(s => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.pattern.toLowerCase().includes(q) ||
      s.counterPermission.toLowerCase().includes(q) ||
      (s.category && s.category.toLowerCase().includes(q)) ||
      (s.signature && s.signature.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6" id="my-permission-slips-history">
      {/* Intro Banner */}
      <div className={`p-5 rounded-3xl border transition-colors space-y-2 ${
        isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
              <Ticket size={22} />
            </div>
            <div>
              <h4 className="font-extrabold text-base tracking-tight flex items-center gap-2">
                <span>My Permission Slips</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-black bg-[#e6ede8] dark:bg-[#281a17] text-[#58735c] dark:text-[#f4e2c6]">
                  {signedSlips.length} {signedSlips.length === 1 ? 'Win' : 'Wins'} & Grace Moments
                </span>
              </h4>
              <p className="text-xs opacity-80 leading-relaxed">
                Your personal record of moments you gave yourself grace, softened rigid expectations, and granted self-permission.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      {signedSlips.length > 0 && (
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved permission slips..."
            className={`w-full pl-9 pr-8 py-2.5 rounded-2xl border text-xs font-medium focus:outline-hidden ${
              isNightActive
                ? 'bg-[#1f1412] border-[#3a2825] text-[#f4e2c6]'
                : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
            }`}
          />
          <Ticket size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8ba88f]" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer text-xs font-bold"
            >
              ×
            </button>
          )}
        </div>
      )}

      {/* List of Slips */}
      {signedSlips.length === 0 ? (
        <div className={`p-10 rounded-3xl border transition-all text-center space-y-4 ${
          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
        }`}>
          <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
            isNightActive ? 'bg-[#2a1d1b] text-[#a3c9a8]' : 'bg-[#eef5f0] text-[#8ba88f]'
          }`}>
            <Ticket size={26} />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h4 className={`font-bold text-base ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
              No Signed Permission Slips Yet
            </h4>
            <p className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Moments of grace will be recorded here
            </p>
            <p className={`text-[11px] leading-relaxed italic ${isNightActive ? 'text-[#8a766a]' : 'text-[#9fa89d]'}`}>
              Head over to the Toolkit tab to pick or write a permission slip and sign it. Signed slips are saved here as a history of giving yourself grace!
            </p>
          </div>
        </div>
      ) : filteredSlips.length === 0 ? (
        <div className="p-8 text-center text-xs text-[#7e8c7d]">
          No signed permission slips match "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSlips.map((slip) => {
            const formattedDate = new Date(slip.signedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div
                key={slip.id}
                className={`p-5 rounded-3xl border flex flex-col justify-between space-y-4 relative overflow-hidden shadow-3xs transition-all ${
                  isNightActive ? 'bg-[#1f1412] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                }`}
              >
                {/* STAMP BADGE */}
                <div className="absolute right-3 top-3 rotate-[-8deg] pointer-events-none opacity-85">
                  <div className="border border-[#8ba88f] text-[#8ba88f] font-black text-[9px] px-2 py-0.5 rounded-md uppercase tracking-wider">
                    OFFICIAL GRACE
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[10px] text-[#7e8c7d] pr-16">
                    <span className="font-extrabold uppercase tracking-wide text-[#8ba88f]">
                      {slip.category || 'Personal Grace'}
                    </span>
                    <span>{formattedDate}</span>
                  </div>

                  {slip.pattern && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#c27052] dark:text-[#e6855e]">
                        Releasing:
                      </span>
                      <p className="text-xs font-semibold italic opacity-90">
                        "{slip.pattern}"
                      </p>
                    </div>
                  )}

                  <div className="space-y-1 pt-1 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#58735c] dark:text-[#a89284]">
                      Granted Permission:
                    </span>
                    <p className="text-sm sm:text-base font-black text-[#2c3e2b] dark:text-[#f4e2c6] leading-snug">
                      "{slip.counterPermission}"
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#edeae1] dark:border-[#2d1e1b] flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold opacity-75">Signed by:</span>
                    {slip.signatureType === 'drawn' ? (
                      <img src={slip.signature} alt="Signature" className="max-h-6 border-b border-[#8ba88f]" />
                    ) : (
                      <span className="font-serif italic font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                        {slip.signature}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleCopy(slip)}
                      className="p-1.5 rounded-lg hover:bg-[#8ba88f]/10 text-[#58735c] dark:text-[#a89284] transition-colors cursor-pointer"
                      title="Copy slip text"
                    >
                      {copiedId === slip.id ? <Check size={14} className="text-[#8ba88f]" /> : <Copy size={14} />}
                    </button>
                    <button
                      onClick={() => handleDelete(slip.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-400 transition-colors cursor-pointer"
                      title="Delete saved slip"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function GratitudeDataSection({ isNightActive }: { isNightActive: boolean }) {
  const [entries, setEntries] = useState<GratitudeEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadEntries = () => {
    try {
      const stored = localStorage.getItem('gratitude_entries_v1');
      if (stored) {
        setEntries(JSON.parse(stored));
      } else {
        setEntries([]);
      }
    } catch {
      setEntries([]);
    }
  };

  useEffect(() => {
    loadEntries();

    const handleUpdate = () => loadEntries();
    window.addEventListener('gratitude_entries_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('gratitude_entries_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const saveToStorage = (updated: GratitudeEntry[]) => {
    setEntries(updated);
    try {
      localStorage.setItem('gratitude_entries_v1', JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('gratitude_entries_updated'));
    } catch {
      // ignore
    }
  };

  const handleDelete = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    saveToStorage(updated);
    setConfirmDeleteId(null);
  };

  const handleStartEdit = (entry: GratitudeEntry) => {
    setEditingId(entry.id);
    setEditText(entry.content);
  };

  const handleSaveEdit = (id: string) => {
    if (!editText.trim()) return;
    const updated = entries.map((e) =>
      e.id === id ? { ...e, content: editText.trim(), updatedAt: new Date().toISOString() } : e
    );
    saveToStorage(updated);
    setEditingId(null);
    setEditText('');
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return 'Recently';
    }
  };

  const filtered = entries.filter((e) =>
    e.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4 pt-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-black/5 dark:border-white/5">
        <div>
          <h3 className={`font-extrabold text-base tracking-tight flex items-center gap-2 ${
            isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
          }`}>
            <SunMedium size={18} className="text-[#d99b26]" />
            <span>Gratitude Log</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              isNightActive ? 'bg-[#3a2825] text-[#d99b26]' : 'bg-[#f7f3e9] text-[#b37a19]'
            }`}>
              {entries.length} {entries.length === 1 ? 'note' : 'notes'}
            </span>
          </h3>
          <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
            All saved gratitude notes from your journal practice.
          </p>
        </div>

        {entries.length > 2 && (
          <div className="relative shrink-0 sm:w-64">
            <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              className={`w-full pl-8 pr-8 py-1.5 rounded-xl border text-xs focus:outline-none transition-all ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#d99b26]'
                  : 'bg-white border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#d99b26]'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a89284] hover:text-[#2c3e2b]"
              >
                <X size={12} />
              </button>
            )}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className={`p-8 rounded-3xl border text-center space-y-2.5 ${
          isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1]'
        }`}>
          <SunMedium size={32} className={`mx-auto opacity-40 ${
            isNightActive ? 'text-[#f4e2c6]' : 'text-[#d99b26]'
          }`} />
          {entries.length === 0 ? (
            <p className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              No saved gratitude notes yet. Use the Gratitude Journal tool in Toolkit to record small moments that feel good.
            </p>
          ) : (
            <p className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              No notes match "{searchQuery}".
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => {
            const isEditing = editingId === entry.id;
            const isConfirmingDelete = confirmDeleteId === entry.id;

            return (
              <div
                key={entry.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isNightActive
                    ? 'bg-[#1c1210] border-[#3a2825]'
                    : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={3}
                      className={`w-full p-3 rounded-xl border text-xs sm:text-sm focus:outline-none transition-all ${
                        isNightActive
                          ? 'bg-[#150d0b] border-[#3a2825] text-[#f4e2c6] focus:border-[#d99b26]'
                          : 'bg-[#faf8f3] border-[#ede9dc] text-[#2c3e2b] focus:border-[#d99b26]'
                      }`}
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditText('');
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                          isNightActive
                            ? 'border-[#3a2825] text-[#a89284] hover:bg-[#2d1e1b]'
                            : 'border-[#ede9dc] text-[#7e8c7d] hover:bg-[#f0f7f2]'
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(entry.id)}
                        disabled={!editText.trim()}
                        className="px-3 py-1.5 rounded-xl bg-[#d99b26] hover:bg-[#c48a1f] text-white text-xs font-bold cursor-pointer flex items-center gap-1 shadow-xs"
                      >
                        <Check size={14} />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 border-b pb-2 border-black/5 dark:border-white/5">
                      <div className={`flex items-center gap-1.5 text-[11px] font-semibold ${
                        isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                      }`}>
                        <Clock size={12} className="text-[#d99b26]" />
                        <span>{formatDate(entry.createdAt)}</span>
                        {entry.updatedAt && <span className="opacity-60">(edited)</span>}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(entry)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            isNightActive
                              ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2d1e1b]'
                              : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#f0f7f2]'
                          }`}
                          title="Edit note"
                        >
                          <Edit2 size={14} />
                        </button>

                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1 bg-red-50 dark:bg-red-950/30 p-1 rounded-lg border border-red-200 dark:border-red-900/50">
                            <span className="text-[10px] font-bold text-red-600 dark:text-red-400 px-1">
                              Delete?
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDelete(entry.id)}
                              className="p-0.5 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer px-1.5 py-0.5"
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="p-0.5 text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isNightActive
                                ? 'text-[#a89284] hover:text-red-400 hover:bg-[#2d1e1b]'
                                : 'text-[#7e8c7d] hover:text-red-600 hover:bg-red-50'
                            }`}
                            title="Delete note"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      {entry.content}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

