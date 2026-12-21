import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Routine, RoutineId, RoutineStep, AppTone, HouseholdReferenceInfo, HouseholdCircumstances } from '../types';
import { getToneHeartColor } from '../toneData';
import { PREDEFINED_SUGGESTED_ROUTINES } from '../data';
import { getRoutineAutoPullSuggestions } from '../utils/householdSuggestions';
import {
  Sun,
  Moon,
  Sparkles,
  Dumbbell,
  Utensils,
  Pill,
  Briefcase,
  Heart,
  Check,
  Compass,
  RotateCcw,
  Sliders,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Star,
  CheckCircle2,
  X,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

interface RoutinesViewProps {
  routines?: Routine[];
  onToggleRoutineStep: (routineId: RoutineId, stepId: string) => void;
  onToggleRoutinePin?: (id: RoutineId) => void;
  onToggleRoutineEnabled?: (routineId: RoutineId) => void;
  onUpdateRoutineTime?: (routineId: RoutineId, time: string) => void;
  onUpdateRoutineSteps?: (routineId: RoutineId, steps: RoutineStep[]) => void;
  onAddRoutine?: (routine: Routine) => void;
  onDeleteRoutine?: (routineId: string) => void;
  onUpdateRoutine?: (routineId: string, updates: Partial<Routine>) => void;
  onReorderRoutines?: (newRoutines: Routine[]) => void;
  onNavigateToSettingsSubTab?: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info') => void;
  appTone: AppTone;
  isNightActive: boolean;
  householdReferenceInfo?: HouseholdReferenceInfo;
  householdCircumstances?: HouseholdCircumstances;
}

const RITUAL_DETAILS: Record<string, { bg: string; text: string; icon: any; colorClass: string; label: string; desc: string }> = {
  morning: { bg: 'bg-[#fff9db]', text: 'text-[#d9a406]', icon: Sun, colorClass: 'text-[#d9a406]', label: 'Morning Routine', desc: 'Set an intention for your day.' },
  bedtime: { bg: 'bg-[#f4f0fa]', text: 'text-[#7d5bb5]', icon: Moon, colorClass: 'text-[#7d5bb5]', label: 'Bedtime Routine', desc: 'Wind down comfortably for a deep sleep.' },
  skincare: { bg: 'bg-[#fcefe9]', text: 'text-[#e07a5f]', icon: Sparkles, colorClass: 'text-[#e07a5f]', label: 'Skincare Routine', desc: 'Brief, refreshing 5-step skincare moment.' },
  workout: { bg: 'bg-[#eef5ee]', text: 'text-[#2c6e3b]', icon: Dumbbell, colorClass: 'text-[#2c6e3b]', label: 'Quick Workout Routine', desc: '5 brief body movement & stretch steps.' },
  mealtime: { bg: 'bg-[#eef9f2]', text: 'text-[#2a9d8f]', icon: Utensils, colorClass: 'text-[#2a9d8f]', label: 'Meal-time Ritual', desc: 'Pause to nourish your body and screen-free mind.' },
  medication: { bg: 'bg-[#e8f1f5]', text: 'text-[#3a86c8]', icon: Pill, colorClass: 'text-[#3a86c8]', label: 'Medication Reminder', desc: 'A quick, supportive moment for your health.' },
  leaving_work: { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Briefcase, colorClass: 'text-[#e76f51]', label: 'Leaving Work Buffer', desc: 'Transition from work into personal space.' },
  hydration_reset: { bg: 'bg-[#e8f1f5]', text: 'text-[#2b6cb0]', icon: Sparkles, colorClass: 'text-[#2b6cb0]', label: 'Hydration Reset', desc: 'Midday hydration & shoulder reset.' },
  wash_dog_routine: { bg: 'bg-[#eef5ee]', text: 'text-[#487053]', icon: Heart, colorClass: 'text-[#487053]', label: 'Washing the Dog', desc: 'Gentle step-by-step dog bath routine.' },
  walk_dog_routine: { bg: 'bg-[#fdf3e7]', text: 'text-[#d97706]', icon: Compass, colorClass: 'text-[#d97706]', label: 'Walking the Dog', desc: 'Mindful dog walk and paw care routine.' },
  wash_cat_routine: { bg: 'bg-[#f4f0fa]', text: 'text-[#9333ea]', icon: Heart, colorClass: 'text-[#9333ea]', label: 'Washing the Cat', desc: 'Calm and stress-free cat bath routine.' },
  other_pet_routine: { bg: 'bg-[#eef9f2]', text: 'text-[#0d9488]', icon: Sparkles, colorClass: 'text-[#0d9488]', label: 'Other Pet Habitat Care', desc: 'Generic care routine for fish, birds, reptiles & small mammals.' },
  getting_home_school: { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Briefcase, colorClass: 'text-[#e76f51]', label: 'Getting Home from School', desc: 'Unwind and transition smoothly after the school day.' },
  getting_home_work: { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Briefcase, colorClass: 'text-[#e76f51]', label: 'Getting Home from Work', desc: 'Transition gently from work into your personal evening.' },
  starting_homework: { bg: 'bg-[#e8f1f5]', text: 'text-[#3a86c8]', icon: Compass, colorClass: 'text-[#3a86c8]', label: 'Starting Homework', desc: 'Set up a calm, focused workspace before homework.' },
  getting_ready_school: { bg: 'bg-[#fff9db]', text: 'text-[#d9a406]', icon: Sun, colorClass: 'text-[#d9a406]', label: 'Getting Ready for School', desc: 'Smooth, stress-free morning prep for school.' },
};

const SUCCESS_QUOTES: Record<AppTone, string> = {
  warm: "Softly done. Take a moment to feel refreshed.",
  friendly: "Wonderful progress! You completed this routine.",
  direct: "Routine completed. Excellent work.",
  straightforward: "Routine steps done.",
  witty: "And just like that, another ritual completed effortlessly!",
  hype: "Boom! Ritual smashed. Look at you go!",
  zen: "Mind clear, steps finished. Peace in this moment.",
  coach: "Great discipline! Building habits step by step.",
  minimalist: "Done."
};

function AutoResizeStepTextarea({
  value,
  onChange,
  onBlur,
  isNightActive,
  placeholder,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  onBlur?: () => void;
  isNightActive: boolean;
  placeholder?: string;
  className?: string;
}) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(28, textareaRef.current.scrollHeight)}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      rows={1}
      value={value}
      placeholder={placeholder}
      onChange={(e) => {
        onChange(e.target.value);
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height = `${Math.max(28, textareaRef.current.scrollHeight)}px`;
        }
      }}
      onBlur={onBlur}
      className={className || `flex-1 min-w-0 font-medium py-1 px-2.5 rounded-xl border border-transparent hover:border-[#edeae1] dark:hover:border-[#3a2825] focus:border-[#8ba88f] focus:outline-hidden transition-colors resize-none overflow-hidden leading-relaxed text-xs break-words bg-transparent ${
        isNightActive ? 'text-[#f4e2c6] focus:bg-[#1e1412]' : 'text-[#2c3e2b] focus:bg-[#fbfaf5]'
      }`}
    />
  );
}

export default function RoutinesView({
  routines = [],
  onToggleRoutineStep,
  onToggleRoutinePin,
  onToggleRoutineEnabled,
  onUpdateRoutineTime,
  onUpdateRoutineSteps,
  onAddRoutine,
  onDeleteRoutine,
  onUpdateRoutine,
  onReorderRoutines,
  appTone,
  isNightActive,
  householdReferenceInfo,
  householdCircumstances,
}: RoutinesViewProps) {
  const toneHeartColor = getToneHeartColor(appTone);
  const [activeRoutineId, setActiveRoutineId] = useState<RoutineId | null>(null);
  const [routineStepIndex, setRoutineStepIndex] = useState<number>(-1);

  const handleMoveRoutine = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= routines.length) return;
    const newRoutines = [...routines];
    const temp = newRoutines[index];
    newRoutines[index] = newRoutines[targetIndex];
    newRoutines[targetIndex] = temp;
    if (onReorderRoutines) {
      onReorderRoutines(newRoutines);
    }
  };

  // Customization state
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [selectedRoutineDropdownId, setSelectedRoutineDropdownId] = useState<string>('morning');
  const [isCreatingRoutine, setIsCreatingRoutine] = useState(false);
  const [newStepTextInput, setNewStepTextInput] = useState('');

  // Form states for custom routine creation
  const [customRoutineName, setCustomRoutineName] = useState('');
  const [customRoutineTime, setCustomRoutineTime] = useState('12:00');
  const [customRoutinePrompt, setCustomRoutinePrompt] = useState('');
  const [customStep1, setCustomStep1] = useState('');
  const [customStep2, setCustomStep2] = useState('');
  const [customStep3, setCustomStep3] = useState('');
  const [customStep4, setCustomStep4] = useState('');
  const [customStep5, setCustomStep5] = useState('');

  const activeRoutine = routines.find((r) => r.id === activeRoutineId);

  // Individual Routine Expanded State (defaults to true)
  const [expandedRoutinesMap, setExpandedRoutinesMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('gentle_routine_expanded_map');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      // ignore
    }
    return {};
  });

  const isRoutineExpanded = (routineId: string) => {
    return expandedRoutinesMap[routineId] !== false;
  };

  const toggleRoutineExpanded = (routineId: string) => {
    setExpandedRoutinesMap(prev => {
      const current = prev[routineId] !== false;
      const next = { ...prev, [routineId]: !current };
      try {
        localStorage.setItem('gentle_routine_expanded_map', JSON.stringify(next));
      } catch (e) {
        // ignore
      }
      return next;
    });
  };

  const autoAdvanceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Clean up any pending auto-advance timer on unmount
  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  // When step index or active routine changes, cancel any pending timer
  useEffect(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, [routineStepIndex, activeRoutineId]);

  const startRoutine = (routineId: RoutineId) => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setActiveRoutineId(routineId);
    setRoutineStepIndex(-1);
  };

  const handleToggleWizardStep = (stepId: string) => {
    if (!activeRoutineId || !activeRoutine) return;
    const currentStep = activeRoutine.steps.find((s) => s.id === stepId);
    const wasCompleted = Boolean(currentStep?.completed);

    onToggleRoutineStep(activeRoutineId, stepId);

    // If step was not completed and is now marked done, auto-advance after a brief moment (~550ms)
    if (!wasCompleted) {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
      autoAdvanceTimerRef.current = setTimeout(() => {
        setRoutineStepIndex((prev) => {
          if (prev >= 0 && prev < activeRoutine.steps.length) {
            return prev + 1;
          }
          return prev;
        });
      }, 550);
    } else {
      // If toggled off, cancel pending auto-advance
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    }
  };

  const handleResetRoutineSteps = (routine: Routine) => {
    routine.steps.forEach((step) => {
      if (step.completed) {
        onToggleRoutineStep(routine.id, step.id);
      }
    });
  };

  const handleCreateRoutineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customRoutineName.trim()) return;

    const newId = `custom_${Date.now()}`;
    const rawSteps = [customStep1, customStep2, customStep3, customStep4, customStep5].filter(s => s.trim());
    const finalSteps: RoutineStep[] = rawSteps.map((st, idx) => ({
      id: `${newId}_step_${idx + 1}`,
      text: st.trim(),
      completed: false
    }));

    const newRoutine: Routine = {
      id: newId as RoutineId,
      name: customRoutineName.trim(),
      enabled: true,
      isPinned: true,
      time: customRoutineTime || '12:00',
      promptText: customRoutinePrompt.trim() || 'Ready for your routine steps?',
      steps: finalSteps.length > 0 ? finalSteps : [{ id: `${newId}_step_1`, text: 'Take a deep breath and begin', completed: false }]
    };

    if (onAddRoutine) {
      onAddRoutine(newRoutine);
    }
    setCustomRoutineName('');
    setCustomRoutinePrompt('');
    setCustomStep1('');
    setCustomStep2('');
    setCustomStep3('');
    setCustomStep4('');
    setCustomStep5('');
    setIsCreatingRoutine(false);
    setSelectedRoutineDropdownId(newId);
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className={`p-6 rounded-3xl border transition-colors ${
        isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className={`text-base font-bold flex items-center gap-2 ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              <Compass className="text-[#8ba88f]" size={20} />
              Routines & Rituals
            </h3>
            <p className={`text-xs leading-relaxed max-w-xl ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}>
              Click the <Heart size={12} className="inline mx-0.5 fill-[#c27052] text-[#c27052]" /> <strong>Heart icon</strong> on any routine to mirror it to your My Space screen. Unheart a routine to keep it tucked neatly in My Mind.
            </p>
          </div>

          <button
            onClick={() => setShowCustomizer(!showCustomizer)}
            className={`px-4 py-2 text-xs font-bold rounded-full border transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showCustomizer
                ? 'bg-[#8ba88f] border-[#8ba88f] text-white shadow-3xs'
                : (isNightActive 
                    ? 'bg-[#2d1e1b] border-[#3a2825] text-[#f4e2c6] hover:bg-[#3e2b27]' 
                    : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b] hover:bg-[#f1ede4]')
            }`}
            id="btn-customize-routines-inline"
          >
            <Sliders size={13} />
            <span>{showCustomizer ? 'Close Customizer' : 'Customize Routines'}</span>
          </button>
        </div>
      </div>

      {/* INLINE ROUTINE CUSTOMIZATION & EDITING PANEL */}
      <AnimatePresence>
        {showCustomizer && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-5 sm:p-6 rounded-3xl border space-y-6 ${
              isNightActive ? 'bg-[#1a0e0c] border-[#2d1e1b]' : 'bg-[#fcfaf5] border-[#ede9dc] shadow-3xs'
            }`}
          >
            {/* Header & Routine Selector */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 border-b border-[#ede9dc] dark:border-[#2d1e1b] pb-4">
              <div className="min-w-0 flex-1">
                <h4 className={`font-extrabold text-sm flex items-center gap-2 ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  <Sliders size={16} className="text-[#8ba88f] shrink-0" />
                  <span>Routine Editor & Management</span>
                </h4>
                <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  Customize step text, reorder actions, set trigger times, or add custom routines.
                </p>
              </div>

              {/* Routine Selector Dropdown */}
              <div className="relative w-full lg:w-auto lg:min-w-[320px] max-w-full shrink-0">
                <select
                  value={isCreatingRoutine ? 'custom' : selectedRoutineDropdownId}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      setIsCreatingRoutine(true);
                      setSelectedRoutineDropdownId('custom');
                    } else {
                      setIsCreatingRoutine(false);
                      setSelectedRoutineDropdownId(val);
                    }
                  }}
                  className={`w-full text-xs font-bold py-2.5 pl-3.5 pr-9 rounded-2xl border transition-colors cursor-pointer appearance-none ${
                    isNightActive
                      ? 'bg-[#2d1e1b] border-[#3a2825] text-[#f4e2c6]'
                      : 'bg-white border-[#ede9dc] text-[#2c3e2b]'
                  }`}
                >
                  <optgroup label="Suggested Routines">
                    {PREDEFINED_SUGGESTED_ROUTINES
                      .filter((sug) => !sug.isSchoolOnly || Boolean(householdCircumstances?.school?.inSchool))
                      .map((sug) => {
                        const isActive = routines.some(r => r.id === sug.id);
                        return (
                          <option key={sug.id} value={sug.id}>
                            {sug.name} ({sug.time}) {isActive ? '✓ Active' : '— View/Add'}
                          </option>
                        );
                      })}
                  </optgroup>

                  {routines.some(r => !PREDEFINED_SUGGESTED_ROUTINES.some(s => s.id === r.id)) && (
                    <optgroup label="Your Custom Routines">
                      {routines
                        .filter(r => !PREDEFINED_SUGGESTED_ROUTINES.some(s => s.id === r.id))
                        .map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.time}) ✓ Active
                          </option>
                        ))}
                    </optgroup>
                  )}

                  <optgroup label="Create Custom">
                    <option value="custom">+ Create Custom Routine...</option>
                  </optgroup>
                </select>
                <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7e8c7d] pointer-events-none" />
              </div>
            </div>

            {/* CREATE CUSTOM ROUTINE FORM */}
            {(isCreatingRoutine || selectedRoutineDropdownId === 'custom') && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`p-5 rounded-3xl border space-y-4 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-white border-[#f1ede4]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className={`font-extrabold text-sm flex items-center gap-2 ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    <Sparkles size={16} className="text-[#8ba88f]" />
                    Create a New Custom 5-Step Routine
                  </h4>
                  <span className="text-[10px] font-bold bg-[#dbf3e1] text-[#2c3e2b] px-2 py-0.5 rounded-full">
                    Custom Routine
                  </span>
                </div>

                <form onSubmit={handleCreateRoutineSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-[#5a6a59] dark:text-[#fceee0] block mb-1">Routine Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Midday Hydration Break"
                        value={customRoutineName}
                        onChange={(e) => setCustomRoutineName(e.target.value)}
                        required
                        className="w-full text-xs p-2.5 rounded-xl border border-[#ede9dc] dark:border-[#523832] bg-white dark:bg-[#1e1412] text-[#2c3e2b] dark:text-white dark:placeholder-[#d8c5b8] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-[#5a6a59] dark:text-[#fceee0] block mb-1">Trigger Hour</label>
                      <input
                        type="time"
                        value={customRoutineTime}
                        onChange={(e) => setCustomRoutineTime(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-xl border border-[#ede9dc] dark:border-[#523832] bg-white dark:bg-[#1e1412] text-[#2c3e2b] dark:text-white focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#5a6a59] dark:text-[#fceee0] block mb-1">Encouraging Prompt</label>
                    <input
                      type="text"
                      placeholder="e.g. Ready for a quick 5-step reset?"
                      value={customRoutinePrompt}
                      onChange={(e) => setCustomRoutinePrompt(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#ede9dc] dark:border-[#523832] bg-white dark:bg-[#1e1412] text-[#2c3e2b] dark:text-white dark:placeholder-[#d8c5b8] focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="text-[11px] font-bold text-[#5a6a59] dark:text-[#fceee0] block">
                      5 Brief Steps (Clear & Low Effort)
                    </label>
                    <AutoResizeStepTextarea
                      placeholder="Step 1: e.g., Stand up and stretch arms overhead"
                      value={customStep1}
                      onChange={(val) => setCustomStep1(val)}
                      isNightActive={isNightActive}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#ede9dc] dark:border-[#3a2825] bg-white dark:bg-[#1e1412] text-[#2c3e2b] dark:text-[#f4e2c6] resize-none leading-relaxed"
                    />
                    <AutoResizeStepTextarea
                      placeholder="Step 2: e.g., Drink half a glass of fresh water"
                      value={customStep2}
                      onChange={(val) => setCustomStep2(val)}
                      isNightActive={isNightActive}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#ede9dc] dark:border-[#3a2825] bg-white dark:bg-[#1e1412] text-[#2c3e2b] dark:text-[#f4e2c6] resize-none leading-relaxed"
                    />
                    <AutoResizeStepTextarea
                      placeholder="Step 3: e.g., Wash or splash face with cool water"
                      value={customStep3}
                      onChange={(val) => setCustomStep3(val)}
                      isNightActive={isNightActive}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#ede9dc] dark:border-[#3a2825] bg-white dark:bg-[#1e1412] text-[#2c3e2b] dark:text-[#f4e2c6] resize-none leading-relaxed"
                    />
                    <AutoResizeStepTextarea
                      placeholder="Step 4: e.g., Clear off immediate workspace"
                      value={customStep4}
                      onChange={(val) => setCustomStep4(val)}
                      isNightActive={isNightActive}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#ede9dc] dark:border-[#3a2825] bg-white dark:bg-[#1e1412] text-[#2c3e2b] dark:text-[#f4e2c6] resize-none leading-relaxed"
                    />
                    <AutoResizeStepTextarea
                      placeholder="Step 5: e.g., Take 3 slow deep breaths"
                      value={customStep5}
                      onChange={(val) => setCustomStep5(val)}
                      isNightActive={isNightActive}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#ede9dc] dark:border-[#3a2825] bg-white dark:bg-[#1e1412] text-[#2c3e2b] dark:text-[#f4e2c6] resize-none leading-relaxed"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="bg-[#2c3e2b] hover:bg-[#3f573e] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                    >
                      Save New Routine ✓
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* CONFIGURED / SELECTED ROUTINE PANEL */}
            {!isCreatingRoutine && selectedRoutineDropdownId !== 'custom' && (() => {
              const activeRoutineItem = routines.find(r => r.id === selectedRoutineDropdownId);
              const predefinedRoutine = PREDEFINED_SUGGESTED_ROUTINES.find(r => r.id === selectedRoutineDropdownId);
              const selectedRoutine = activeRoutineItem || predefinedRoutine || routines[0];

              if (!selectedRoutine) return null;

              const isAlreadyInActive = routines.some(r => r.id === selectedRoutine.id);

              return (
                <div className="space-y-5" id={`routine-customizer-panel-${selectedRoutine.id}`}>
                  {!isAlreadyInActive && (
                    <div className="p-4 rounded-2xl bg-[#eef5ee] dark:bg-[#1f2e21] border border-[#b8e0bc] dark:border-[#2e4c31] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 text-[#2c6e3b] dark:text-[#8ba88f]">
                        <Sparkles size={16} className="shrink-0" />
                        <span>
                          <strong>"{selectedRoutine.name}"</strong> is available as a suggested routine! Add it to your active dashboard to track it daily.
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          onAddRoutine?.(selectedRoutine);
                        }}
                        className="px-4 py-2 bg-[#2c6e3b] text-white font-bold rounded-xl hover:bg-[#23582f] transition-colors cursor-pointer shrink-0"
                      >
                        Add Routine to Dashboard ✓
                      </button>
                    </div>
                  )}

                  {/* Routine Controls Header */}
                  <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-white border-[#f1ede4]'
                  }`}>
                    <div className="space-y-1 min-w-0 flex-1">
                      <h4 className={`font-extrabold flex items-center gap-2 text-sm uppercase tracking-wide break-words ${
                        isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                      }`}>
                        <Sparkles size={18} className="text-[#8ba88f] shrink-0" />
                        <span>{selectedRoutine.name}</span>
                      </h4>
                      <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                        {selectedRoutine.promptText || 'Modify steps and set trigger time for this routine.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 flex-wrap shrink-0 w-full sm:w-auto sm:ml-auto">
                      {/* Trigger Time */}
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-bold ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>Trigger at</span>
                        <input
                          type="time"
                          value={selectedRoutine.time}
                          onChange={(e) => {
                            if (isAlreadyInActive) {
                              onUpdateRoutineTime?.(selectedRoutine.id as RoutineId, e.target.value);
                            } else if (onAddRoutine) {
                              onAddRoutine({ ...selectedRoutine, time: e.target.value });
                            }
                          }}
                          className={`text-xs font-bold p-1.5 px-2 rounded-lg border border-transparent focus:border-[#8ba88f] focus:outline-hidden ${
                            isNightActive ? 'bg-[#1e1412] text-[#f4e2c6]' : 'bg-[#f0ede4] text-[#2c3e2b]'
                          }`}
                        />
                      </div>

                      {/* Enable Toggle & Actions */}
                      <div className="flex items-center gap-2 ml-auto sm:ml-0">
                        {/* Enable Toggle */}
                        <button
                          onClick={() => {
                            if (isAlreadyInActive) {
                              onToggleRoutineEnabled?.(selectedRoutine.id as RoutineId);
                            } else if (onAddRoutine) {
                              onAddRoutine({ ...selectedRoutine, enabled: true });
                            }
                          }}
                          className={`text-xs font-bold py-1.5 px-3 rounded-lg border transition-all cursor-pointer ${
                            selectedRoutine.enabled
                              ? 'bg-[#dbf3e1] border-[#8ba88f] text-[#2c3e2b]'
                              : (isNightActive ? 'bg-[#1e1412] border-[#2d1e1b] text-[#7c6359]' : 'bg-white border-[#f1ede4] text-[#aba595]')
                          }`}
                        >
                          {selectedRoutine.enabled ? 'Enabled' : 'Disabled'}
                        </button>

                        {/* Delete Custom Routine */}
                        {onDeleteRoutine && isAlreadyInActive && !['morning', 'bedtime'].includes(selectedRoutine.id) && (
                          <button
                            onClick={() => {
                              onDeleteRoutine(selectedRoutine.id);
                              setSelectedRoutineDropdownId('morning');
                            }}
                            className="text-xs font-bold py-1.5 px-2.5 rounded-lg border border-[#f3e9da] bg-[#fbf0eb] text-[#c27052] hover:bg-[#c27052] hover:text-white transition-all cursor-pointer flex items-center gap-1"
                            title="Delete custom routine"
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Steps Editor Section */}
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <h5 className={`text-xs font-bold uppercase tracking-wider ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#7e8c7d]'}`}>
                        {selectedRoutine.name} Steps
                      </h5>
                      <p className={`text-[11px] ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#7e8c7d]'}`}>
                        Edit text directly, reorder steps, or add new steps.
                      </p>
                      <div>
                        <span className="inline-flex items-center text-[10px] font-bold text-[#2c3e2b] bg-[#dbf3e1] px-2.5 py-0.5 rounded-full whitespace-nowrap shadow-3xs">
                          {selectedRoutine.steps.length} {selectedRoutine.steps.length === 1 ? 'Step' : 'Steps'}
                        </span>
                      </div>
                    </div>

                    {/* Auto-Pull Suggested Steps from Household Info / Pet Care */}
                    {(() => {
                      const autoPullSuggestions = getRoutineAutoPullSuggestions(selectedRoutine.id, householdReferenceInfo, householdCircumstances);
                      const unadded = autoPullSuggestions.filter(sug => 
                        !selectedRoutine.steps.some(step => step.text.trim().toLowerCase() === sug.text.trim().toLowerCase())
                      );
                      if (unadded.length === 0) return null;

                      return (
                        <div className={`p-3.5 rounded-2xl border space-y-2.5 ${
                          isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-[#f4f8f4] border-[#d3e5d5]'
                        }`}>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#2c6e3b] dark:text-[#8ba88f]">
                            <Sparkles size={14} />
                            <span>Auto-Pull Suggested Steps (from Household & Health Reference)</span>
                          </div>
                          <p className="text-[11px] opacity-80 leading-relaxed">
                            Tap to accept any suggested step into your routine — never force-added.
                          </p>
                          <div className="space-y-2.5 pt-0.5">
                            {unadded.map((sug) => (
                              <div
                                key={sug.id}
                                className={`p-3 rounded-2xl border flex flex-col gap-2 ${
                                  isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-white border-[#e3ded3] shadow-3xs'
                                }`}
                              >
                                {/* Top Row: Source tag on its own line */}
                                <div className="flex items-center">
                                  <span className="inline-flex items-center text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[#8ba88f]/20 text-[#2c6e3b] dark:text-[#8ba88f] whitespace-nowrap">
                                    {sug.badge}
                                  </span>
                                </div>

                                {/* Middle Row: Full step description on its own line, wrapping naturally */}
                                <p className={`font-semibold text-xs leading-relaxed break-words ${
                                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                                }`}>
                                  {sug.text}
                                </p>

                                {/* Bottom Row: + Add Step button right-aligned in bottom-right corner */}
                                <div className="flex items-center justify-end pt-0.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newStep: RoutineStep = {
                                        id: `${selectedRoutine.id}_autopull_${Date.now()}`,
                                        text: sug.text,
                                        completed: false
                                      };
                                      const updatedSteps = [...selectedRoutine.steps, newStep];
                                      if (isAlreadyInActive) {
                                        onUpdateRoutineSteps?.(selectedRoutine.id as RoutineId, updatedSteps);
                                      } else if (onAddRoutine) {
                                        onAddRoutine({ ...selectedRoutine, steps: updatedSteps });
                                      }
                                    }}
                                    className="px-3.5 py-1.5 text-[11px] font-bold rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white cursor-pointer shadow-3xs flex items-center justify-center gap-1 transition-colors"
                                  >
                                    + Add Step
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Editable Steps List */}
                    <div className="space-y-2">
                      {selectedRoutine.steps.length === 0 ? (
                        <p className={`text-xs italic p-4 text-center rounded-2xl border border-dashed ${
                          isNightActive ? 'text-[#d0c0b4] bg-[#1e1412] border-[#2d1e1b]' : 'text-[#aba595] bg-white border-[#edeae1]'
                        }`}>
                          No steps defined yet. Use the input below to add a step.
                        </p>
                      ) : (
                        selectedRoutine.steps.map((step, idx) => (
                          <div
                            key={step.id}
                            className={`p-2.5 sm:p-3 rounded-2xl border flex items-start gap-2 sm:gap-2.5 text-xs w-full min-w-0 ${
                              isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
                            }`}
                          >
                            <span className={`font-bold shrink-0 text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full border transition-colors mt-0.5 ${
                              isNightActive
                                ? 'bg-[#281a17] border-[#3d2723] text-[#f4e2c6]'
                                : 'bg-[#e6ede8] border-[#d8e3da] text-[#335338]'
                            }`}>
                              Step {idx + 1}
                            </span>

                            {/* Step Editable Input - Auto Expanding & Multiline */}
                            <AutoResizeStepTextarea
                              value={step.text}
                              isNightActive={isNightActive}
                              placeholder="Enter step description..."
                              onChange={(newText) => {
                                const updatedSteps = selectedRoutine.steps.map(s => s.id === step.id ? { ...s, text: newText } : s);
                                if (isAlreadyInActive) {
                                  onUpdateRoutineSteps?.(selectedRoutine.id as RoutineId, updatedSteps);
                                } else if (onAddRoutine) {
                                  onAddRoutine({ ...selectedRoutine, steps: updatedSteps });
                                }
                              }}
                            />

                            {/* Controls: Up, Down, Delete */}
                            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 ml-auto mt-0.5">
                              {idx > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newSteps = [...selectedRoutine.steps];
                                    const temp = newSteps[idx];
                                    newSteps[idx] = newSteps[idx - 1];
                                    newSteps[idx - 1] = temp;
                                    if (isAlreadyInActive) {
                                      onUpdateRoutineSteps?.(selectedRoutine.id as RoutineId, newSteps);
                                    } else if (onAddRoutine) {
                                      onAddRoutine({ ...selectedRoutine, steps: newSteps });
                                    }
                                  }}
                                  className={`p-1 sm:p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}
                                  title="Move Up"
                                  aria-label="Move Step Up"
                                >
                                  <ArrowUp size={13} strokeWidth={2.2} />
                                </button>
                              )}

                              {idx < selectedRoutine.steps.length - 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newSteps = [...selectedRoutine.steps];
                                    const temp = newSteps[idx];
                                    newSteps[idx] = newSteps[idx + 1];
                                    newSteps[idx + 1] = temp;
                                    if (isAlreadyInActive) {
                                      onUpdateRoutineSteps?.(selectedRoutine.id as RoutineId, newSteps);
                                    } else if (onAddRoutine) {
                                      onAddRoutine({ ...selectedRoutine, steps: newSteps });
                                    }
                                  }}
                                  className={`p-1 sm:p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}
                                  title="Move Down"
                                  aria-label="Move Step Down"
                                >
                                  <ArrowDown size={13} strokeWidth={2.2} />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  const updatedSteps = selectedRoutine.steps.filter(s => s.id !== step.id);
                                  if (isAlreadyInActive) {
                                    onUpdateRoutineSteps?.(selectedRoutine.id as RoutineId, updatedSteps);
                                  } else if (onAddRoutine) {
                                    onAddRoutine({ ...selectedRoutine, steps: updatedSteps });
                                  }
                                }}
                                className="p-1 sm:p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-500 hover:text-red-600 transition-colors cursor-pointer shrink-0 flex items-center justify-center"
                                title="Remove Step"
                                aria-label="Remove Step"
                              >
                                <X size={14} strokeWidth={2.4} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Add New Step Bar */}
                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full min-w-0">
                      <input
                        type="text"
                        placeholder="Add a new step to this routine..."
                        value={newStepTextInput}
                        onChange={(e) => setNewStepTextInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newStepTextInput.trim()) {
                            e.preventDefault();
                            const newStep: RoutineStep = {
                              id: `${selectedRoutine.id}_step_${Date.now()}`,
                              text: newStepTextInput.trim(),
                              completed: false
                            };
                            const updatedSteps = [...selectedRoutine.steps, newStep];
                            if (isAlreadyInActive) {
                              onUpdateRoutineSteps?.(selectedRoutine.id as RoutineId, updatedSteps);
                            } else if (onAddRoutine) {
                              onAddRoutine({ ...selectedRoutine, steps: updatedSteps });
                            }
                            setNewStepTextInput('');
                          }
                        }}
                        className={`flex-1 min-w-0 text-xs p-2.5 rounded-xl border transition-colors placeholder:truncate ${
                          isNightActive
                            ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6] placeholder-[#7c6359]'
                            : 'bg-white border-[#ede9dc] text-[#2c3e2b] placeholder-[#aba595]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newStepTextInput.trim()) return;
                          const newStep: RoutineStep = {
                            id: `${selectedRoutine.id}_step_${Date.now()}`,
                            text: newStepTextInput.trim(),
                            completed: false
                          };
                          const updatedSteps = [...selectedRoutine.steps, newStep];
                          if (isAlreadyInActive) {
                            onUpdateRoutineSteps?.(selectedRoutine.id as RoutineId, updatedSteps);
                          } else if (onAddRoutine) {
                            onAddRoutine({ ...selectedRoutine, steps: updatedSteps });
                          }
                          setNewStepTextInput('');
                        }}
                        className="px-4 py-2.5 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-3xs"
                      >
                        <Plus size={14} />
                        <span>Add Step</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Routine Cards List */}
      <div className="space-y-4">
        {routines.map((routine, idx) => {
          if (!routine.enabled) return null;

          const isExpanded = isRoutineExpanded(routine.id);
          const completedCount = routine.steps.filter((s) => s.completed).length;
          const totalCount = routine.steps.length;
          const isDone = totalCount > 0 && completedCount === totalCount;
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
            <div
              key={routine.id}
              className="tool-section-two-row flex flex-col gap-1.5 transition-all duration-300"
              id={`section-wrapper-routine-${routine.id}`}
            >
              {/* ========================================================================= */}
              {/* COMPACT TITLE ROW: Icon + Label on left, Chevron + Heart + Sort on right  */}
              {/* ========================================================================= */}
              <div
                className="flex items-center justify-between gap-2 px-1 select-none"
                id={`routine-header-${routine.id}`}
              >
                {/* Left: Routine Icon + Small-caps uppercase title & time */}
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <div className="shrink-0 flex items-center justify-center">
                    <IconComp size={13} className={ritualDetails.colorClass || 'text-[#8ba88f]'} />
                  </div>
                  <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase text-[#7e8c7d] truncate">
                    {routine.name} {routine.time && <span className="opacity-75">— {routine.time}</span>}
                  </span>
                  {completedCount > 0 && (
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full whitespace-nowrap ${
                      isDone ? 'bg-[#dbf3e1] text-[#2c6e3b]' : 'bg-[#f0f4f1] text-[#5a8c69]'
                    }`}>
                      {isDone ? 'Done ✓' : `${completedCount}/${totalCount}`}
                    </span>
                  )}
                </div>

                {/* Right side: 1. Expand/Collapse Chevron, 2. Heart Icon, 3. Sort Pill */}
                <div className="flex items-center gap-1.5 shrink-0 self-center">
                  {/* 1. Expand/Collapse Chevron */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleRoutineExpanded(routine.id);
                    }}
                    className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
                    title={isExpanded ? `Collapse ${routine.name}` : `Expand ${routine.name}`}
                    aria-label={isExpanded ? `Collapse ${routine.name}` : `Expand ${routine.name}`}
                    id={`btn-toggle-expand-routine-${routine.id}`}
                  >
                    <ChevronDown
                      size={13}
                      strokeWidth={2.2}
                      className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {/* 2. Heart icon */}
                  {onToggleRoutinePin && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleRoutinePin(routine.id);
                      }}
                      className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer shrink-0"
                      title={
                        routine.isPinned
                          ? `Unfavorite ${routine.name} (Remove mirror from My Space)`
                          : `Favorite ${routine.name} (Mirror to My Space)`
                      }
                      aria-label={routine.isPinned ? `Unfavorite ${routine.name}` : `Favorite ${routine.name}`}
                      id={`btn-pin-routine-${routine.id}`}
                    >
                      <Heart
                        size={14}
                        className="transition-all duration-200"
                        style={
                          routine.isPinned
                            ? { fill: toneHeartColor, color: toneHeartColor }
                            : { fill: 'none', color: '#aba595' }
                        }
                      />
                    </button>
                  )}

                  {/* 3. Sort Pill: Single grouped pill containing up and down arrows */}
                  <div className="reorder-arrows-container flex items-center gap-0.5 bg-[#fbfaf5] dark:bg-[#1e1412] border border-[#edeae1] dark:border-[#2d1e1b] rounded-full px-1.5 py-0.5 shadow-2xs shrink-0 z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveRoutine(idx, 'up');
                      }}
                      disabled={idx === 0}
                      className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
                      title="Move routine up"
                      aria-label="Move routine up"
                    >
                      <ChevronUp size={12} strokeWidth={2.2} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveRoutine(idx, 'down');
                      }}
                      disabled={idx === routines.length - 1}
                      className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
                      title="Move routine down"
                      aria-label="Move routine down"
                    >
                      <ChevronDown size={12} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              </div>

              {/* ========================================================================= */}
              {/* FULL CARD CONTENT: Only visible when expanded                             */}
              {/* ========================================================================= */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    id={`routine-content-${routine.id}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div
                      className={`p-4 sm:p-5 rounded-3xl border space-y-4 transition-colors ${
                        isNightActive
                          ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e3ccb8]'
                          : 'bg-white border-[#f1ede4] text-[#2c3e2b] shadow-3xs'
                      }`}
                      id={`mymind-routine-card-${routine.id}`}
                    >
                      {/* Expanded Header Info */}
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2 sm:p-2.5 rounded-2xl shrink-0 ${ritualDetails.bg} ${ritualDetails.text}`}>
                          <IconComp size={20} />
                        </div>
                        <div className="min-w-0">
                          <h4 className={`font-bold text-sm leading-snug break-words ${
                            isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                          }`}>
                            {routine.name}
                          </h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 whitespace-nowrap ${
                            isNightActive ? 'bg-[#2d1e1b] text-[#a89284]' : 'bg-[#fbfaf5] text-[#8ca08d]'
                          }`}>
                            {routine.time}
                          </span>
                        </div>
                      </div>

                      <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                        {routine.promptText || ritualDetails.desc}
                      </p>

                      {/* Progress Bar & Counter */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className={`font-bold ${isDone ? 'text-[#8ba88f]' : (isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]')}`}>
                            {isDone ? 'All steps completed!' : `${completedCount} of ${totalCount} steps`}
                          </span>
                          <span className="text-[10px] font-mono text-[#aba595]">
                            {totalCount > 0 ? `${Math.round((completedCount / totalCount) * 100)}%` : '0%'}
                          </span>
                        </div>
                        <div className="w-full bg-[#f1ede4] dark:bg-[#2d1e1b] h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-[#8ba88f] h-full transition-all duration-500 rounded-full"
                            style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
                          />
                        </div>
                      </div>

                      {/* Step Checklist */}
                      <div className="space-y-1.5 pt-1">
                        {routine.steps.map((step, stepIdx) => (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => onToggleRoutineStep(routine.id, step.id)}
                            className={`w-full text-left p-2.5 rounded-2xl border text-xs flex items-start justify-between gap-2.5 transition-all cursor-pointer ${
                              step.completed
                                ? (isNightActive ? 'bg-[#172018] border-[#253d28] text-[#93c798]' : 'bg-[#f2f8f3] border-[#d4e8d7] text-[#3d6e43]')
                                : (isNightActive ? 'bg-[#120a08] border-[#2d1e1b] text-[#e3ccb8] hover:border-[#3e2b27]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b] hover:border-[#8ba88f]')
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border mt-0.5 ${
                                step.completed
                                  ? 'bg-[#8ba88f] border-[#8ba88f] text-white'
                                  : 'border-[#aba595] bg-transparent'
                              }`}>
                                {step.completed && <Check size={12} className="stroke-[3]" />}
                              </div>
                              <span className={`break-words font-medium leading-relaxed flex-1 ${step.completed ? 'line-through opacity-80' : ''}`}>
                                {stepIdx + 1}. {step.text}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-2 flex items-center justify-between gap-2 border-t border-dashed border-[#f1ede4] dark:border-[#2d1e1b]">
                        {completedCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleResetRoutineSteps(routine)}
                            className="text-[11px] font-bold text-[#aba595] hover:text-[#c27052] flex items-center gap-1 px-2 py-1 rounded-full transition-colors cursor-pointer"
                          >
                            <RotateCcw size={12} />
                            <span>Reset steps</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-[#aba595]">Ready to start</span>
                        )}

                        <button
                          type="button"
                          onClick={() => startRoutine(routine.id)}
                          className={`px-4 py-1.5 text-xs font-extrabold rounded-full transition-all cursor-pointer flex items-center gap-1 shadow-3xs ${
                            isDone
                              ? 'bg-[#dbf3e1] text-[#2c3e2b] hover:bg-[#8ba88f] hover:text-white'
                              : 'bg-[#8ba88f] text-white hover:bg-[#58735c]'
                          }`}
                          id={`btn-start-mymind-routine-${routine.id}`}
                        >
                          <span>{isDone ? 'Redo Guided' : 'Begin Guided'}</span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Guided Step-by-Step Overlay Modal */}
      <AnimatePresence>
        {activeRoutine && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg p-6 sm:p-8 rounded-3xl border shadow-xl space-y-6 relative ${
                isNightActive ? 'bg-[#1a0e0c] border-[#2d1e1b] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
            >
              <button
                onClick={() => {
                  if (autoAdvanceTimerRef.current) {
                    clearTimeout(autoAdvanceTimerRef.current);
                    autoAdvanceTimerRef.current = null;
                  }
                  setActiveRoutineId(null);
                }}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-[#aba595] transition-colors cursor-pointer z-10"
                aria-label="Close guided routine"
              >
                <X size={18} />
              </button>

              {/* Modal Step -1: Welcome Prompt */}
              {routineStepIndex === -1 && (
                <div className="space-y-6 text-center py-2">
                  <div className="flex justify-center">
                    <div className="p-4 rounded-3xl bg-[#fff9db] text-[#d9a406]">
                      <Sparkles size={32} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-extrabold">{activeRoutine.name}</h3>
                    <p className="text-sm font-medium text-[#8ba88f]">{activeRoutine.promptText}</p>
                    <p className={`text-xs max-w-sm mx-auto leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                      Take a quiet, unhurried moment to step through each action.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      onClick={() => setRoutineStepIndex(0)}
                      className="w-full py-3 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full shadow-xs transition-all cursor-pointer"
                    >
                      Begin Step 1
                    </button>
                    <button
                      onClick={() => {
                        if (autoAdvanceTimerRef.current) {
                          clearTimeout(autoAdvanceTimerRef.current);
                          autoAdvanceTimerRef.current = null;
                        }
                        setActiveRoutineId(null);
                      }}
                      className="w-full py-2.5 border border-[#f1ede4] dark:border-[#2d1e1b] hover:bg-[#fbfaf5] dark:hover:bg-[#251816] text-[#aba595] text-xs font-bold rounded-full transition-all cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {/* Modal Steps: Action Wizard */}
              {routineStepIndex >= 0 && routineStepIndex < activeRoutine.steps.length && (
                <div className="space-y-6 py-2">
                  {/* Centered Routine Header (Step X of Y beneath routine title) with clear space for the top-right close icon */}
                  <div className="text-center border-b border-[#f1ede4] dark:border-[#2d1e1b] pb-3 px-8">
                    <h4 className="text-sm font-bold tracking-wide">
                      {activeRoutine.name}
                    </h4>
                    <span className="inline-block mt-0.5 text-xs font-bold text-[#8ba88f]">
                      Step {routineStepIndex + 1} of {activeRoutine.steps.length}
                    </span>
                  </div>

                  <div className="py-4 space-y-6 text-center">
                    <h4 className="text-xl font-extrabold leading-snug">
                      {activeRoutine.steps[routineStepIndex].text}
                    </h4>

                    {/* Checkmark Button */}
                    <div className="flex justify-center">
                      <button
                        onClick={() => handleToggleWizardStep(activeRoutine.steps[routineStepIndex].id)}
                        className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer ${
                          activeRoutine.steps[routineStepIndex].completed
                            ? 'bg-[#8ba88f] border-[#8ba88f] text-white scale-105 shadow-md'
                            : (isNightActive
                                ? 'bg-[#2a1d1a] border-[#8ba88f] text-[#fceee0] hover:bg-[#382622] shadow-3xs'
                                : 'bg-[#f4f8f4] border-[#8ba88f] text-[#2c3e2b] hover:bg-[#e6ede8] shadow-3xs')
                        }`}
                      >
                        {activeRoutine.steps[routineStepIndex].completed ? (
                          <Check size={36} className="stroke-[3.5px] text-white" />
                        ) : (
                          <span className="text-xs font-extrabold uppercase tracking-wider">Check</span>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-[#aba595]">
                      {activeRoutine.steps[routineStepIndex].completed
                        ? 'Done! Advancing to next step...'
                        : 'Tap the circle when complete.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      disabled={routineStepIndex === 0}
                      onClick={() => {
                        if (autoAdvanceTimerRef.current) {
                          clearTimeout(autoAdvanceTimerRef.current);
                          autoAdvanceTimerRef.current = null;
                        }
                        setRoutineStepIndex((prev) => Math.max(0, prev - 1));
                      }}
                      className="px-4 py-2 border border-[#f1ede4] dark:border-[#2d1e1b] disabled:opacity-30 rounded-full text-xs font-bold cursor-pointer transition-colors"
                    >
                      Back
                    </button>

                    <button
                      onClick={() => {
                        if (autoAdvanceTimerRef.current) {
                          clearTimeout(autoAdvanceTimerRef.current);
                          autoAdvanceTimerRef.current = null;
                        }
                        if (routineStepIndex + 1 >= activeRoutine.steps.length) {
                          setRoutineStepIndex(activeRoutine.steps.length);
                        } else {
                          setRoutineStepIndex((prev) => prev + 1);
                        }
                      }}
                      className="px-6 py-2 bg-[#8ba88f] hover:bg-[#58735c] text-white rounded-full text-xs font-bold cursor-pointer shadow-3xs transition-colors"
                    >
                      {routineStepIndex + 1 === activeRoutine.steps.length ? 'Finish' : 'Next Step'}
                    </button>
                  </div>
                </div>
              )}

              {/* Modal Completion Screen */}
              {routineStepIndex >= activeRoutine.steps.length && (
                <div className="space-y-6 text-center py-4">
                  <div className="flex justify-center">
                    <div className="p-4 rounded-full bg-[#dbf3e1] text-[#2c3e2b] animate-bounce">
                      <Star size={36} className="fill-[#8ba88f] text-[#8ba88f]" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-extrabold">All Done!</h3>
                    <p className="text-xs text-[#7e8c7d] max-w-sm mx-auto leading-relaxed">
                      {SUCCESS_QUOTES[appTone] || SUCCESS_QUOTES.friendly}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      if (autoAdvanceTimerRef.current) {
                        clearTimeout(autoAdvanceTimerRef.current);
                        autoAdvanceTimerRef.current = null;
                      }
                      setActiveRoutineId(null);
                    }}
                    className="w-full py-3 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full cursor-pointer shadow-3xs"
                  >
                    Done & Return
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
