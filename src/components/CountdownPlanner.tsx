import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clock, Plus, Trash2, Heart, Sparkles, Check, ChevronUp, ChevronDown, 
  RotateCcw, Bell, Copy, Info, AlertCircle, ArrowLeft, Play, BookmarkCheck,
  Calendar, ShieldAlert, Tag, CheckCircle2, ChevronRight, X, Timer, MapPin, Briefcase
} from 'lucide-react';
import { AppTone, PrepStep, StepCategory, CountdownEvent, CountdownTemplate, CountdownReminderSettings, ActiveCountdownState } from '../types';
import { getToneHeartColor } from '../toneData';

// Suggested Steps Library categorized
export const SUGGESTED_STEPS_LIBRARY: { category: StepCategory; label: string; icon: string; items: { title: string; defaultDuration: number }[] }[] = [
  {
    category: 'personal',
    label: 'Personal Care',
    icon: '',
    items: [
      { title: 'Shower & dry off', defaultDuration: 15 },
      { title: 'Get dressed', defaultDuration: 10 },
      { title: 'Do hair', defaultDuration: 15 },
      { title: 'Makeup', defaultDuration: 15 },
      { title: 'Skincare routine', defaultDuration: 10 },
    ]
  },
  {
    category: 'logistics',
    label: 'Logistics & Travel',
    icon: '',
    items: [
      { title: 'Drive / Commute', defaultDuration: 30 },
      { title: 'Find parking & walk', defaultDuration: 10 },
      { title: 'Pack bag / backpack', defaultDuration: 5 },
      { title: 'Charge phone & grab keys', defaultDuration: 5 },
    ]
  },
  {
    category: 'food',
    label: 'Food & Drinks',
    icon: '',
    items: [
      { title: 'Eat a quick snack', defaultDuration: 15 },
      { title: 'Pack water & snacks', defaultDuration: 5 },
    ]
  },
  {
    category: 'parenting',
    label: 'Parenting & Kids',
    icon: '',
    items: [
      { title: 'Pack diaper bag', defaultDuration: 10 },
      { title: 'Get kids dressed', defaultDuration: 15 },
      { title: 'Feed kids', defaultDuration: 20 },
      { title: 'Load car seats', defaultDuration: 10 },
      { title: "Find kids' shoes & socks", defaultDuration: 10 },
    ]
  }
];

// Default starter templates
const DEFAULT_TEMPLATES: CountdownTemplate[] = [
  {
    id: 'tmpl-dinner-out',
    title: 'Dinner Out',
    whatToBring: 'ID, wallet, jacket, water bottle',
    reminderSettings: { headsUpOneHourBefore: true, stepStartAlarms: true, periodicCheckIns: true },
    steps: [
      { title: 'Shower & dry off', durationMinutes: 15, category: 'personal' },
      { title: 'Get dressed & do hair', durationMinutes: 20, category: 'personal' },
      { title: 'Drive / Commute', durationMinutes: 25, category: 'logistics' },
      { title: 'Find parking & walk', durationMinutes: 10, category: 'logistics' }
    ]
  },
  {
    id: 'tmpl-morning-dropoff',
    title: 'Morning School Drop-off',
    whatToBring: "Backpacks, water bottles, kids' jackets, snacks",
    reminderSettings: { headsUpOneHourBefore: true, stepStartAlarms: true, periodicCheckIns: true },
    steps: [
      { title: 'Eat a quick snack beforehand', durationMinutes: 15, category: 'food' },
      { title: 'Get kids dressed', durationMinutes: 15, category: 'parenting' },
      { title: "Find kids' shoes & socks", durationMinutes: 10, category: 'parenting' },
      { title: 'Pack diaper / school bag', durationMinutes: 10, category: 'parenting' },
      { title: 'Load car seats', durationMinutes: 10, category: 'parenting' },
      { title: 'Drive / Commute', durationMinutes: 20, category: 'logistics' }
    ]
  },
  {
    id: 'tmpl-date-night',
    title: 'Date Night',
    whatToBring: 'Keys, wallet, reservation info',
    reminderSettings: { headsUpOneHourBefore: true, stepStartAlarms: true, periodicCheckIns: true },
    steps: [
      { title: 'Shower & skincare routine', durationMinutes: 20, category: 'personal' },
      { title: 'Do hair & makeup', durationMinutes: 25, category: 'personal' },
      { title: 'Get dressed', durationMinutes: 15, category: 'personal' },
      { title: 'Drive / Commute', durationMinutes: 30, category: 'logistics' }
    ]
  },
  {
    id: 'tmpl-doctor-appt',
    title: 'Doctor Appointment',
    whatToBring: 'ID, insurance card, list of questions, medication list',
    reminderSettings: { headsUpOneHourBefore: true, stepStartAlarms: true, periodicCheckIns: true },
    steps: [
      { title: 'Pack bag & ID / paperwork', durationMinutes: 10, category: 'logistics' },
      { title: 'Get dressed & ready', durationMinutes: 15, category: 'personal' },
      { title: 'Drive / Commute', durationMinutes: 25, category: 'logistics' },
      { title: 'Find parking & check in early', durationMinutes: 15, category: 'logistics' }
    ]
  }
];

// Helper to format minutes to "HH:MM AM/PM" given target time string e.g. "18:00"
export function parseTimeStringToMinutes(timeStr: string): number {
  if (!timeStr) return 18 * 60; // default 6:00 PM
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function formatMinutesToTimeString(totalMins: number): string {
  // Normalize within 24h
  let normalizedMins = (totalMins % 1440 + 1440) % 1440;
  let hours = Math.floor(normalizedMins / 60);
  let mins = normalizedMins % 60;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  let formattedHours = hours % 12;
  if (formattedHours === 0) formattedHours = 12;
  const formattedMins = mins < 10 ? `0${mins}` : `${mins}`;
  return `${formattedHours}:${formattedMins} ${ampm}`;
}

export function calculateBackwardChain(eventTimeStr: string, steps: PrepStep[]): PrepStep[] {
  const eventMins = parseTimeStringToMinutes(eventTimeStr);
  let currentEndMins = eventMins;

  // Work backward from last step to first step
  const calculatedSteps = [...steps];
  for (let i = calculatedSteps.length - 1; i >= 0; i--) {
    const step = calculatedSteps[i];
    const dur = (step.durationMinutes || 5) + (step.addedBufferMinutes || 0);
    const stepStartMins = currentEndMins - dur;

    step.endTimeFormatted = formatMinutesToTimeString(currentEndMins);
    step.startTimeFormatted = formatMinutesToTimeString(stepStartMins);
    currentEndMins = stepStartMins;
  }

  return calculatedSteps;
}

export interface CountdownPlannerProps {
  isNightActive: boolean;
  appTone?: AppTone;
  isPinned?: boolean;
  onTogglePin?: () => void;
  reorderControls?: React.ReactNode;
  onCloseModal?: () => void;
  isModal?: boolean;
}

export default function CountdownPlanner({
  isNightActive,
  appTone = 'warm',
  isPinned = false,
  onTogglePin,
  reorderControls,
  onCloseModal,
  isModal = false,
}: CountdownPlannerProps) {
  const toneHeartColor = getToneHeartColor(appTone);

  // Persistence for templates
  const [templates, setTemplates] = useState<CountdownTemplate[]>(() => {
    const saved = localStorage.getItem('gentle_countdown_templates');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_TEMPLATES;
  });

  // Step duration history for recalibration learning (mapping step title -> array of logged actual durations)
  const [durationHistory, setDurationHistory] = useState<Record<string, number[]>>(() => {
    const saved = localStorage.getItem('gentle_step_duration_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      'find kids\' shoes & socks': [18, 15, 20],
      'get kids dressed': [20, 18],
      'drive / commute': [35, 30],
      'makeup': [20, 15]
    };
  });

  // Active Countdown Event
  const [activeEvent, setActiveEvent] = useState<CountdownEvent>(() => {
    const saved = localStorage.getItem('gentle_active_countdown_event');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      id: 'event-dinner',
      title: 'Dinner Out',
      eventTime: '18:00',
      whatToBring: 'ID, wallet, jacket, water bottle',
      createdAt: new Date().toISOString(),
      reminderSettings: { headsUpOneHourBefore: true, stepStartAlarms: true, periodicCheckIns: true },
      steps: [
        { id: 's1', title: 'Shower & dry off', durationMinutes: 15, category: 'personal' },
        { id: 's2', title: 'Get dressed & do hair', durationMinutes: 20, category: 'personal' },
        { id: 's3', title: 'Drive / Commute', durationMinutes: 25, category: 'logistics' },
        { id: 's4', title: 'Find parking & walk', durationMinutes: 10, category: 'logistics' }
      ]
    };
  });

  // Mode: 'view' | 'edit' | 'templates'
  const [mode, setMode] = useState<'view' | 'edit' | 'templates'>('view');

  // Form states when editing/creating
  const [eventTitleInput, setEventTitleInput] = useState<string>(activeEvent.title);
  const [eventTimeInput, setEventTimeInput] = useState<string>(activeEvent.eventTime);
  const [whatToBringInput, setWhatToBringInput] = useState<string>(activeEvent.whatToBring || '');
  const [editingSteps, setEditingSteps] = useState<PrepStep[]>(activeEvent.steps);
  const [editingReminders, setEditingReminders] = useState<CountdownReminderSettings>(activeEvent.reminderSettings);
  
  // Custom step inputs
  const [customStepTitle, setCustomStepTitle] = useState<string>('');
  const [customStepDuration, setCustomStepDuration] = useState<number>(15);
  const [selectedCategory, setSelectedCategory] = useState<StepCategory>('personal');
  const [showReminderDetails, setShowReminderDetails] = useState<boolean>(false);
  
  // Collapsible timeline steps state
  const [isAllExpanded, setIsAllExpanded] = useState<boolean>(false);
  const [expandedStepIds, setExpandedStepIds] = useState<Set<string>>(new Set());

  const toggleStepExpanded = (stepId: string) => {
    setExpandedStepIds(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) {
        next.delete(stepId);
      } else {
        next.add(stepId);
      }
      return next;
    });
  };

  // Current time state in minutes for active step determination
  const [nowMins, setNowMins] = useState<number>(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const d = new Date();
      setNowMins(d.getHours() * 60 + d.getMinutes());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Save as Template modal/prompt
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState<boolean>(false);
  const [templateNameInput, setTemplateNameInput] = useState<string>('');

  // Actual time logging modal for a specific step
  const [logStepModal, setLogStepModal] = useState<{ stepId: string; title: string; estDur: number } | null>(null);
  const [loggedActualMins, setLoggedActualMins] = useState<number>(15);

  // Live Active Countdown Step Running state
  const [activeCountdownState, setActiveCountdownState] = useState<ActiveCountdownState | null>(() => {
    const saved = localStorage.getItem('gentle_active_running_countdown_step');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.isActive) return parsed;
      } catch (e) {}
    }
    return null;
  });

  // Sync active countdown state from custom events
  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem('gentle_active_running_countdown_step');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setActiveCountdownState(parsed && parsed.isActive ? parsed : null);
        } catch (e) {
          setActiveCountdownState(null);
        }
      } else {
        setActiveCountdownState(null);
      }
    };
    window.addEventListener('gentle_countdown_state_changed', handleSync);
    return () => window.removeEventListener('gentle_countdown_state_changed', handleSync);
  }, []);

  // Persist active countdown state to localStorage and broadcast event
  const saveAndBroadcastActiveCountdown = (state: ActiveCountdownState | null) => {
    setActiveCountdownState(state);
    if (state) {
      localStorage.setItem('gentle_active_running_countdown_step', JSON.stringify(state));
    } else {
      localStorage.removeItem('gentle_active_running_countdown_step');
    }
    window.dispatchEvent(new Event('gentle_countdown_state_changed'));
  };

  // Timer interval for active countdown step
  useEffect(() => {
    if (!activeCountdownState || !activeCountdownState.isActive || activeCountdownState.isPaused) return;

    const interval = setInterval(() => {
      setActiveCountdownState(prev => {
        if (!prev || !prev.isActive || prev.isPaused) return prev;
        if (prev.secondsRemaining <= 1) {
          return { ...prev, secondsRemaining: 0, isPaused: true };
        }
        return { ...prev, secondsRemaining: prev.secondsRemaining - 1 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeCountdownState?.isActive, activeCountdownState?.isPaused]);

  // Keep localStorage and broadcast event in sync whenever countdown state updates
  useEffect(() => {
    if (activeCountdownState) {
      localStorage.setItem('gentle_active_running_countdown_step', JSON.stringify(activeCountdownState));
    } else {
      localStorage.removeItem('gentle_active_running_countdown_step');
    }
    window.dispatchEvent(new Event('gentle_countdown_state_changed'));
  }, [activeCountdownState]);

  // Actions for active countdown
  const handleStartStepCountdown = (step: PrepStep, stepIdx: number) => {
    const durMins = (step.durationMinutes || 15) + (step.addedBufferMinutes || 0);
    const newState: ActiveCountdownState = {
      isActive: true,
      eventId: activeEvent.id,
      eventTitle: activeEvent.title,
      eventTimeFormatted: formatMinutesToTimeString(parseTimeStringToMinutes(activeEvent.eventTime)),
      whatToBring: activeEvent.whatToBring,
      currentStepId: step.id,
      currentStepTitle: step.title,
      currentStepIndex: stepIdx,
      totalSteps: activeEvent.steps.length,
      durationMinutes: durMins,
      secondsRemaining: durMins * 60,
      totalDurationSeconds: durMins * 60,
      isPaused: false,
    };
    saveAndBroadcastActiveCountdown(newState);
  };

  const handleTogglePauseActiveCountdown = () => {
    if (!activeCountdownState) return;
    saveAndBroadcastActiveCountdown({
      ...activeCountdownState,
      isPaused: !activeCountdownState.isPaused,
    });
  };

  const handleStopActiveCountdown = () => {
    saveAndBroadcastActiveCountdown(null);
  };

  const handleCompleteActiveStepAndAdvance = () => {
    if (!activeCountdownState) return;
    const currentStepId = activeCountdownState.currentStepId;
    const currentIdx = activeCountdownState.currentStepIndex;

    // Mark step completed
    handleToggleStepCompleted(currentStepId);

    // Find next step in activeEvent
    const nextIdx = currentIdx + 1;
    if (nextIdx < activeEvent.steps.length) {
      const nextStep = activeEvent.steps[nextIdx];
      handleStartStepCountdown(nextStep, nextIdx);
    } else {
      // All steps finished
      saveAndBroadcastActiveCountdown(null);
    }
  };

  // Save active event to local storage
  useEffect(() => {
    localStorage.setItem('gentle_active_countdown_event', JSON.stringify(activeEvent));
  }, [activeEvent]);

  // Save templates
  useEffect(() => {
    localStorage.setItem('gentle_countdown_templates', JSON.stringify(templates));
  }, [templates]);

  // Save duration history
  useEffect(() => {
    localStorage.setItem('gentle_step_duration_history', JSON.stringify(durationHistory));
  }, [durationHistory]);

  // Perform backward calculation
  const calculatedChain = calculateBackwardChain(activeEvent.eventTime, activeEvent.steps);

  // Determine active step ID based on running step or current time
  let activeStepId = '';
  if (activeCountdownState?.isActive && activeCountdownState.currentStepId) {
    activeStepId = activeCountdownState.currentStepId;
  } else {
    const currentStepByTime = calculatedChain.find(step => {
      const startMins = parseTimeStringToMinutes(step.startTimeFormatted);
      const endMins = parseTimeStringToMinutes(step.endTimeFormatted);
      return !step.completed && nowMins >= startMins && nowMins < endMins;
    });

    if (currentStepByTime) {
      activeStepId = currentStepByTime.id;
    } else {
      const firstUncompleted = calculatedChain.find(s => !s.completed);
      activeStepId = firstUncompleted ? firstUncompleted.id : (calculatedChain[0]?.id || '');
    }
  }
  const totalPrepMins = activeEvent.steps.reduce((acc, s) => acc + (s.durationMinutes || 0) + (s.addedBufferMinutes || 0), 0);
  const eventMins = parseTimeStringToMinutes(activeEvent.eventTime);
  const prepStartMins = eventMins - totalPrepMins;
  const prepStartTimeFormatted = formatMinutesToTimeString(prepStartMins);
  const eventTimeFormatted = formatMinutesToTimeString(eventMins);
  const hasAnyReminders = activeEvent.reminderSettings.headsUpOneHourBefore || 
    activeEvent.reminderSettings.stepStartAlarms || 
    activeEvent.reminderSettings.periodicCheckIns;

  // Compute average historical duration for a step title
  const getAvgHistoricalDuration = (stepTitle: string): number | null => {
    const key = stepTitle.trim().toLowerCase();
    const history = durationHistory[key];
    if (!history || history.length === 0) return null;
    const avg = Math.round(history.reduce((a, b) => a + b, 0) / history.length);
    return avg;
  };

  // Handle adding step from library or custom
  const handleAddStep = (title: string, duration: number, category: StepCategory) => {
    const newStep: PrepStep = {
      id: `step-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title,
      durationMinutes: duration,
      category,
      completed: false,
    };
    setEditingSteps(prev => [...prev, newStep]);
  };

  const handleRemoveStep = (id: string) => {
    setEditingSteps(prev => prev.filter(s => s.id !== id));
  };

  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= editingSteps.length) return;
    const newSteps = [...editingSteps];
    const temp = newSteps[index];
    newSteps[index] = newSteps[targetIdx];
    newSteps[targetIdx] = temp;
    setEditingSteps(newSteps);
  };

  const handleAddBufferToEditingStep = (id: string, mins: number) => {
    setEditingSteps(prev => prev.map(s => {
      if (s.id === id) {
        return { ...s, addedBufferMinutes: (s.addedBufferMinutes || 0) + mins };
      }
      return s;
    }));
  };

  const handleSaveEvent = () => {
    if (!eventTitleInput.trim()) return;
    const updatedEvent: CountdownEvent = {
      ...activeEvent,
      title: eventTitleInput.trim(),
      eventTime: eventTimeInput,
      whatToBring: whatToBringInput.trim() || undefined,
      steps: editingSteps,
      reminderSettings: editingReminders,
    };
    setActiveEvent(updatedEvent);
    setMode('view');
  };

  const handleToggleStepCompleted = (stepId: string) => {
    setActiveEvent(prev => {
      const step = prev.steps.find(s => s.id === stepId);
      const isNowCompleted = !step?.completed;
      
      const updatedSteps = prev.steps.map(s => {
        if (s.id === stepId) {
          return { ...s, completed: isNowCompleted };
        }
        return s;
      });

      // If user marks completed, prompt for actual time log if they want
      if (isNowCompleted && step) {
        setLogStepModal({ stepId: step.id, title: step.title, estDur: step.durationMinutes });
        setLoggedActualMins(step.durationMinutes);
      }

      return { ...prev, steps: updatedSteps };
    });
  };

  const handleSaveStepLog = () => {
    if (!logStepModal) return;
    const { title, stepId } = logStepModal;
    const key = title.trim().toLowerCase();

    // Update history
    setDurationHistory(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), loggedActualMins]
    }));

    // Update step actual duration
    setActiveEvent(prev => ({
      ...prev,
      steps: prev.steps.map(s => s.id === stepId ? { ...s, actualDurationMinutes: loggedActualMins } : s)
    }));

    setLogStepModal(null);
  };

  const handleLoadTemplate = (tmpl: CountdownTemplate) => {
    setEventTitleInput(tmpl.title.replace(/[^\w\s\-\&]/gi, '').trim());
    setWhatToBringInput(tmpl.whatToBring || '');
    setEditingSteps(tmpl.steps.map((s, idx) => ({
      ...s,
      id: `tmpl-step-${idx}-${Date.now()}`,
      completed: false
    })));
    setEditingReminders(tmpl.reminderSettings);
    setMode('edit');
  };

  const handleCreateTemplate = () => {
    if (!templateNameInput.trim()) return;
    const newTmpl: CountdownTemplate = {
      id: `tmpl-${Date.now()}`,
      title: templateNameInput.trim(),
      whatToBring: activeEvent.whatToBring,
      reminderSettings: activeEvent.reminderSettings,
      steps: activeEvent.steps.map(({ title, durationMinutes, category, addedBufferMinutes }) => ({
        title,
        durationMinutes: durationMinutes + (addedBufferMinutes || 0),
        category
      }))
    };
    setTemplates(prev => [newTmpl, ...prev]);
    setShowSaveTemplateModal(false);
    setTemplateNameInput('');
  };

  return (
    <div 
      className={`rounded-3xl border p-5 sm:p-6 transition-all relative overflow-hidden ${
        isNightActive 
          ? 'bg-[#1a1210] border-[#3a2825] text-[#e3ccb8]' 
          : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b] shadow-xs'
      }`}
      id="countdown-planner-wrapper"
    >
      {/* Header Bar */}
      <div className="flex justify-between items-start gap-3 pb-4 border-b border-dashed border-[#edeae1]/60 dark:border-[#3a2825]/60">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Timer size={18} className="text-[#c27052]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
              Countdown Planner
            </h3>
          </div>
          <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0] leading-relaxed max-w-lg">
            Start from your target event time and work backward step-by-step so you always know exactly when to start getting ready without rushing.
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer shrink-0"
              title={isPinned ? 'Unmirror Countdown Planner from My Space' : 'Heart & Mirror Countdown Planner to My Space'}
              id="btn-pin-countdown-planner"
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
          {reorderControls}

          {isModal && onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#2d1e1b] text-gray-400 transition-colors cursor-pointer"
              id="btn-close-countdown-planner-modal"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher Pills */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#f1ede4] dark:border-[#2d1e1b] pb-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full">
          <button
            type="button"
            onClick={() => setMode('view')}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              mode === 'view'
                ? 'bg-[#8ba88f] text-white shadow-3xs'
                : 'bg-white/80 dark:bg-[#2e1d1a] text-[#4d5c4c] dark:text-[#f4e2c6] hover:bg-white dark:hover:bg-[#3a2825] border border-[#edeae1]/60 dark:border-[#523832]'
            }`}
          >
            <Clock size={12} />
            <span>Active Countdown</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEventTitleInput(activeEvent.title);
              setEventTimeInput(activeEvent.eventTime);
              setWhatToBringInput(activeEvent.whatToBring || '');
              setEditingSteps([...activeEvent.steps]);
              setEditingReminders({ ...activeEvent.reminderSettings });
              setMode('edit');
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              mode === 'edit'
                ? 'bg-[#c27052] text-white shadow-3xs'
                : 'bg-white/80 dark:bg-[#2e1d1a] text-[#4d5c4c] dark:text-[#f4e2c6] hover:bg-white dark:hover:bg-[#3a2825] border border-[#edeae1]/60 dark:border-[#523832]'
            }`}
          >
            <Plus size={12} />
            <span>{mode === 'edit' ? 'Editing Event' : 'Edit Event'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('templates')}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              mode === 'templates'
                ? 'bg-[#3a86c8] text-white shadow-3xs'
                : 'bg-white/80 dark:bg-[#2e1d1a] text-[#4d5c4c] dark:text-[#f4e2c6] hover:bg-white dark:hover:bg-[#3a2825] border border-[#edeae1]/60 dark:border-[#523832]'
            }`}
          >
            <BookmarkCheck size={12} />
            <span>Saved Templates ({templates.length})</span>
          </button>
        </div>

        {mode === 'view' && (
          <button
            type="button"
            onClick={() => setShowSaveTemplateModal(true)}
            className="px-3 py-1.5 rounded-full text-xs font-bold text-[#c27052] bg-[#c27052]/10 hover:bg-[#c27052]/20 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <BookmarkCheck size={12} />
            <span>Save as Template</span>
          </button>
        )}
      </div>

      {/* MODE 1: VIEW ACTIVE COUNTDOWN LADDER */}
      {mode === 'view' && (
        <div className="mt-4 space-y-5">
          {/* Active Running Countdown Banner */}
          {activeCountdownState?.isActive && (
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-4 rounded-3xl bg-linear-to-r from-amber-500/15 via-[#c27052]/15 to-amber-500/15 border-2 border-[#c27052] dark:border-[#e6855e] shadow-md space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c27052] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#c27052]"></span>
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#c27052] dark:text-[#e6855e]">
                    Live Countdown Running
                  </span>
                </div>
                <span className="text-lg font-black font-mono text-[#c27052] dark:text-[#e6855e] bg-white/80 dark:bg-[#251816] px-3 py-1 rounded-xl shadow-3xs">
                  {Math.floor(activeCountdownState.secondsRemaining / 60)}:
                  {(activeCountdownState.secondsRemaining % 60).toString().padStart(2, '0')}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="space-y-0.5">
                  <h4 className="text-base font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                    Step {activeCountdownState.currentStepIndex + 1}: {activeCountdownState.currentStepTitle}
                  </h4>
                  <p className="text-xs text-[#5a6a59] dark:text-[#d0c0b4]">
                    Getting ready for <strong className="text-[#2c3e2b] dark:text-[#f4e2c6]">{activeCountdownState.eventTitle}</strong> ({activeCountdownState.currentStepIndex + 1} of {activeCountdownState.totalSteps} steps)
                  </p>
                  {activeCountdownState.whatToBring && activeCountdownState.whatToBring.trim() && (
                    <div className="text-xs text-[#5a6a59] dark:text-[#d0c0b4] flex items-center gap-1.5 flex-wrap pt-0.5">
                      <span className="font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1 shrink-0">
                        <Briefcase size={12} className="text-[#c27052]" />
                        Bring:
                      </span>
                      <span className="font-semibold">{activeCountdownState.whatToBring}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={handleTogglePauseActiveCountdown}
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#251816] border border-gray-200 dark:border-[#3a2825] text-gray-700 dark:text-[#f4e2c6] hover:bg-gray-50 transition-all cursor-pointer"
                  >
                    {activeCountdownState.isPaused ? '▶ Resume' : '⏸ Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCompleteActiveStepAndAdvance}
                    className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#8ba88f] hover:bg-[#739277] text-white shadow-3xs transition-all cursor-pointer"
                  >
                    ✓ Complete & Next
                  </button>
                  <button
                    type="button"
                    onClick={handleStopActiveCountdown}
                    className="px-3 py-1.5 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-200 transition-all cursor-pointer"
                  >
                    ⏹ Stop
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Single Merged Target Event Card */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[#f4f0fa] dark:bg-[#201828] border border-[#e2d8f0] dark:border-[#382640] space-y-3.5 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="space-y-1">
                <h4 className="text-xl sm:text-2xl font-black text-[#2f1f3d] dark:text-[#f5ebfc]">
                  Start getting ready at {prepStartTimeFormatted}
                </h4>
                <p className="text-xs sm:text-sm font-bold text-[#5e4773] dark:text-[#bda9d4]">
                  {activeEvent.title} at {eventTimeFormatted} · {totalPrepMins} min prep
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEventTitleInput(activeEvent.title);
                  setEventTimeInput(activeEvent.eventTime);
                  setWhatToBringInput(activeEvent.whatToBring || '');
                  setEditingSteps([...activeEvent.steps]);
                  setEditingReminders({ ...activeEvent.reminderSettings });
                  setMode('edit');
                }}
                className="px-4 py-2 rounded-full text-xs font-bold bg-[#7d5bb5] hover:bg-[#6b49a3] text-white transition-all cursor-pointer shrink-0 shadow-2xs"
              >
                Adjust Steps / Time
              </button>
            </div>

            {/* What to Bring Section on Main Card */}
            {activeEvent.whatToBring && activeEvent.whatToBring.trim() && (
              <div className="pt-2.5 border-t border-dashed border-[#e2d8f0] dark:border-[#382640] space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#5e4773] dark:text-[#bda9d4]">
                  <Briefcase size={14} className="text-[#7d5bb5] dark:text-[#d8b4fe]" />
                  <span>What to Bring:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeEvent.whatToBring.includes(',') || activeEvent.whatToBring.includes('\n') ? (
                    activeEvent.whatToBring
                      .split(/,|\n/)
                      .map(item => item.trim())
                      .filter(Boolean)
                      .map((item, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-white/80 dark:bg-black/30 border border-[#e2d8f0] dark:border-[#382640] text-[#2f1f3d] dark:text-[#f5ebfc] shadow-3xs"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#7d5bb5] dark:bg-[#d8b4fe] shrink-0" />
                          <span>{item}</span>
                        </span>
                      ))
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-white/80 dark:bg-black/30 border border-[#e2d8f0] dark:border-[#382640] text-[#2f1f3d] dark:text-[#f5ebfc] shadow-3xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7d5bb5] dark:bg-[#d8b4fe] shrink-0" />
                      <span>{activeEvent.whatToBring.trim()}</span>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Collapsible Reminders Line */}
            <div className="pt-2.5 border-t border-dashed border-[#e2d8f0] dark:border-[#382640]">
              <div className="flex items-center justify-between text-xs font-bold text-[#5e4773] dark:text-[#bda9d4]">
                <div className="flex items-center gap-2">
                  <Bell size={14} className="text-[#7d5bb5] dark:text-[#d8b4fe]" />
                  <span>{hasAnyReminders ? "Reminders on" : "Reminders off"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReminderDetails(!showReminderDetails)}
                  className="text-[11px] font-bold text-[#7d5bb5] dark:text-[#d8b4fe] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>{showReminderDetails ? "Hide details" : "Details"}</span>
                  <ChevronDown size={13} className={`transition-transform duration-200 ${showReminderDetails ? "rotate-180" : ""}`} />
                </button>
              </div>

              {showReminderDetails && (
                <div className="mt-2.5 pt-2.5 text-[11px] text-[#5e4773] dark:text-[#bda9d4] bg-white/60 dark:bg-black/20 p-3 rounded-2xl border border-[#e2d8f0]/80 dark:border-[#382640]/80">
                  <ul className="space-y-1 list-disc list-inside">
                    {activeEvent.reminderSettings.headsUpOneHourBefore && (
                      <li>1-hour prep heads up before {prepStartTimeFormatted}</li>
                    )}
                    {activeEvent.reminderSettings.stepStartAlarms && (
                      <li>Soft start notifications at each prep step</li>
                    )}
                    {activeEvent.reminderSettings.periodicCheckIns && (
                      <li>Spaced-out micro check-ins (e.g., "45 mins until {activeEvent.title}")</li>
                    )}
                    {!hasAnyReminders && (
                      <li>No alarms configured. Tap "Adjust Steps / Time" to enable.</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Visual Backward Countdown Ladder / Timeline */}
          <div className="space-y-3 pt-1">
            {/* Clarified Header + Expand All Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 pb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-[#2c3e2b] dark:text-[#f4e2c6]">
                  YOUR STEPS
                </span>
                <span className="text-[11px] font-medium text-[#7e8c7d] dark:text-[#fceee0]">
                  • Tap a step to log when you actually did it
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsAllExpanded(!isAllExpanded);
                  setExpandedStepIds(new Set());
                }}
                className="text-[11px] font-bold text-[#c27052] dark:text-[#e6855e] hover:underline cursor-pointer flex items-center gap-1 self-start sm:self-auto"
              >
                <span>{isAllExpanded ? "Collapse All" : "Expand All"}</span>
                <ChevronDown size={13} className={`transition-transform duration-200 ${isAllExpanded ? "rotate-180" : ""}`} />
              </button>
            </div>

            <div className="relative pl-6 sm:pl-8 space-y-3 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#8ba88f]/40 dark:before:bg-[#8ba88f]/20">
              
              {/* Event Goal Node */}
              <div className="relative flex items-center justify-between p-3.5 rounded-2xl bg-[#8ba88f]/15 dark:bg-[#8ba88f]/10 border border-[#8ba88f]/40">
                <div className="absolute -left-[1.65rem] sm:-left-[2.15rem] top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#8ba88f] text-white flex items-center justify-center text-[10px] font-bold shadow-3xs">
                  ★
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#547358] dark:text-[#a3c9a8]">
                    Target Event Arrival
                  </span>
                  <h5 className="text-sm sm:text-base font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                    {eventTimeFormatted} — {activeEvent.title}
                  </h5>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#8ba88f] text-white">
                  GOAL
                </span>
              </div>

              {/* Steps in Backward Chain */}
              {calculatedChain.map((step, idx) => {
                const avgHistory = getAvgHistoricalDuration(step.title);
                const isUnderestimated = avgHistory && avgHistory > step.durationMinutes;
                const isActiveStep = activeStepId === step.id;
                const isExpanded = isAllExpanded || isActiveStep || expandedStepIds.has(step.id);

                return (
                  <div key={step.id} className="relative">
                    {/* Step Timeline Node */}
                    <div className={`absolute -left-[1.65rem] sm:-left-[2.15rem] ${isExpanded ? 'top-5' : 'top-3.5'} w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-all z-10 ${
                      step.completed
                        ? 'bg-emerald-500 border-emerald-600 text-white'
                        : isActiveStep
                        ? 'bg-[#c27052] border-white text-white shadow-xs ring-2 ring-[#c27052]/30'
                        : 'bg-white dark:bg-[#251816] border-[#c27052] text-[#c27052]'
                    }`}>
                      {step.completed ? '✓' : idx + 1}
                    </div>

                    {isExpanded ? (
                      /* EXPANDED FULL DETAIL STEP CARD */
                      <div className={`p-4 rounded-2xl border transition-all ${
                        step.completed
                          ? 'bg-gray-50/80 dark:bg-[#16100f] border-gray-200 dark:border-[#2d1e1b] opacity-80'
                          : isActiveStep
                          ? isNightActive
                            ? 'bg-[#281a17] border-[#e6855e]/50 ring-1 ring-[#e6855e]/30'
                            : 'bg-[#fffaf7] border-[#c27052]/40 shadow-xs ring-1 ring-[#c27052]/20'
                          : isNightActive
                          ? 'bg-[#221614] border-[#3a2825]'
                          : 'bg-white border-[#edeae1] shadow-3xs'
                      }`}>
                        <div className="space-y-3">
                          {/* Row 1: Step title + badges on left, Chevron on right */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap min-w-0 flex-1">
                              <h5 
                                onClick={() => setLogStepModal({ stepId: step.id, title: step.title, estDur: step.durationMinutes })}
                                title="Click to log actual time spent"
                                className={`text-sm sm:text-base font-bold text-[#2c3e2b] dark:text-[#f4e2c6] cursor-pointer hover:text-[#c27052] dark:hover:text-[#e6855e] transition-colors ${step.completed ? 'line-through text-gray-400' : ''}`}
                              >
                                {step.title}
                              </h5>
                              {isActiveStep && !step.completed && (
                                <span className="text-[10px] font-extrabold text-[#c27052] dark:text-[#e6855e] bg-[#c27052]/15 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                  Current Step
                                </span>
                              )}
                              {step.completed && (
                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                                  Completed {step.actualDurationMinutes ? `(~${step.actualDurationMinutes}m actual)` : ''}
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleStepExpanded(step.id)}
                              className="p-1 rounded-lg text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                              title="Collapse step details"
                            >
                              <ChevronUp size={16} />
                            </button>
                          </div>

                          {/* Row 2: Plain text time info & Finish/Log on left, Action buttons (Start & Done) on right */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
                            <div className="space-y-1">
                              <div className="text-xs font-semibold text-[#c27052] dark:text-[#e6855e]">
                                {step.startTimeFormatted} · {step.durationMinutes}m{step.addedBufferMinutes ? ` (+${step.addedBufferMinutes}m cushion)` : ''}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-[#7e8c7d] dark:text-[#fceee0]">
                                <span>Finishes at {step.endTimeFormatted}</span>
                                <span>•</span>
                                <button
                                  type="button"
                                  onClick={() => setLogStepModal({ stepId: step.id, title: step.title, estDur: step.durationMinutes })}
                                  className="text-[#c27052] dark:text-[#e6855e] hover:underline cursor-pointer font-semibold"
                                >
                                  Log actual time
                                </button>
                              </div>
                            </div>

                            {/* Step Actions */}
                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                              {!step.completed && (
                                <button
                                  type="button"
                                  onClick={() => handleStartStepCountdown(step, idx)}
                                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0 ${
                                    activeCountdownState?.isActive && activeCountdownState.currentStepId === step.id
                                      ? 'bg-[#c27052] text-white shadow-3xs animate-pulse'
                                      : 'bg-[#c27052]/10 hover:bg-[#c27052]/20 text-[#c27052] dark:text-[#e6855e]'
                                  }`}
                                >
                                  <Play size={12} className="fill-current" />
                                  <span>{activeCountdownState?.isActive && activeCountdownState.currentStepId === step.id ? 'Running' : 'Start Step'}</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleToggleStepCompleted(step.id)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 border ${
                                  step.completed
                                    ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100'
                                    : 'bg-gray-100 dark:bg-[#3d2925] border-gray-300 dark:border-[#6b473f] text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-[#4d332e]'
                                }`}
                              >
                                <CheckCircle2 size={14} className={step.completed ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-700 dark:text-gray-200'} />
                                <span>{step.completed ? 'Done ✓' : 'Done'}</span>
                              </button>
                            </div>
                          </div>

                          {/* Drive / Commute GPS hint */}
                          {step.title.toLowerCase().includes('drive') || step.title.toLowerCase().includes('commute') || step.category === 'logistics' ? (
                            <div className="mt-2.5 p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/50 text-[11px] text-blue-900 dark:text-blue-200 flex flex-col gap-1.5">
                              <div className="flex items-start gap-1.5">
                                <MapPin size={13} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                                <span className="font-medium leading-normal">Check GPS for accurate drive time — traffic conditions can change!</span>
                              </div>
                              <div className="pt-0.5 pl-4.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEventTitleInput(activeEvent.title);
                                    setEventTimeInput(activeEvent.eventTime);
                                    setEditingSteps([...activeEvent.steps]);
                                    setEditingReminders({ ...activeEvent.reminderSettings });
                                    setMode('edit');
                                  }}
                                  className="text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-100 hover:underline cursor-pointer inline-flex items-center gap-1"
                                >
                                  <span>Update Drive Time →</span>
                                </button>
                              </div>
                            </div>
                          ) : null}

                          {/* Gentle Recalibration Prompt if historical average is higher */}
                          {isUnderestimated && !step.completed && (
                            <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-900 dark:text-amber-200 flex flex-col gap-2">
                              <div className="flex items-start gap-1.5">
                                <Sparkles size={13} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                <span className="font-medium leading-normal">
                                  Past logs show this step averages <strong>~{avgHistory} min</strong>.
                                </span>
                              </div>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const diff = (avgHistory || 0) - step.durationMinutes;
                                    setActiveEvent(prev => ({
                                      ...prev,
                                      steps: prev.steps.map(s => s.id === step.id ? { ...s, addedBufferMinutes: (s.addedBufferMinutes || 0) + Math.max(diff, 5) } : s)
                                    }));
                                  }}
                                  className="px-3 py-1 rounded-full bg-amber-200/90 dark:bg-amber-800/90 hover:bg-amber-300 dark:hover:bg-amber-700 text-amber-950 dark:text-amber-100 font-bold text-xs transition-colors cursor-pointer shadow-3xs inline-flex items-center gap-1"
                                >
                                  Add +{Math.max((avgHistory || 0) - step.durationMinutes, 5)}m Buffer
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* COLLAPSED STEP CARD */
                      <div 
                        onClick={() => toggleStepExpanded(step.id)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 hover:shadow-2xs ${
                          step.completed
                            ? 'bg-gray-50/60 dark:bg-[#16100f]/80 border-gray-200/80 dark:border-[#2d1e1b] opacity-75'
                            : isNightActive
                            ? 'bg-[#221614] border-[#3a2825] hover:bg-[#281a17]'
                            : 'bg-white border-[#edeae1] hover:bg-[#faf8f5]'
                        }`}
                      >
                        {/* Row 1: Step title on left, expand/collapse chevron on right */}
                        <div className="flex items-center justify-between gap-2">
                          <h5 className={`text-sm font-bold truncate ${step.completed ? 'line-through text-gray-400' : 'text-[#2c3e2b] dark:text-[#f4e2c6]'}`}>
                            {step.title}
                          </h5>

                          <div className="p-1 rounded-lg text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] transition-colors shrink-0">
                            <ChevronDown size={16} />
                          </div>
                        </div>

                        {/* Row 2: Plain text time on left, Done button right-aligned */}
                        <div className="flex items-center justify-between gap-3 pt-0.5">
                          <span className="text-xs font-bold text-[#c27052] dark:text-[#e6855e]">
                            {step.startTimeFormatted} · {step.durationMinutes}m
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleStepCompleted(step.id);
                            }}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 border ${
                              step.completed
                                ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100'
                                : 'bg-gray-100 dark:bg-[#3d2925] border-gray-300 dark:border-[#6b473f] text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-[#4d332e]'
                            }`}
                          >
                            <CheckCircle2 size={14} className={step.completed ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-700 dark:text-gray-200'} />
                            <span>{step.completed ? 'Done ✓' : 'Done'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}


            </div>
          </div>
        </div>
      )}

      {/* MODE 2: BUILD / EDIT COUNTDOWN EVENT */}
      {mode === 'edit' && (
        <div className="mt-4 space-y-5">
          {/* Event Title & Time Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-3xl bg-white dark:bg-[#1f1412] border border-[#edeae1] dark:border-[#523832] shadow-3xs">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-black text-gray-900 dark:text-white">
                Event Name
              </label>
              <input
                type="text"
                value={eventTitleInput}
                onChange={(e) => setEventTitleInput(e.target.value)}
                placeholder="e.g., Dinner Out, School Drop-off..."
                className="w-full px-3.5 py-2 rounded-2xl border border-gray-300 dark:border-[#6b473f] bg-white dark:bg-[#2c1d1a] text-sm font-bold text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-[#e0cdc2] focus:outline-none focus:border-[#c27052] focus:ring-1 focus:ring-[#c27052]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-gray-900 dark:text-white">
                Event Start Time
              </label>
              <input
                type="time"
                value={eventTimeInput}
                onChange={(e) => setEventTimeInput(e.target.value)}
                className="w-full px-3 py-2 rounded-2xl border border-gray-300 dark:border-[#6b473f] bg-white dark:bg-[#2c1d1a] text-sm font-bold text-gray-900 dark:text-white focus:outline-none focus:border-[#c27052] focus:ring-1 focus:ring-[#c27052] dark:[color-scheme:dark]"
              />
            </div>

            {/* What to Bring Field */}
            <div className="sm:col-span-3 space-y-1 pt-1 border-t border-dashed border-[#edeae1] dark:border-[#3d2925]">
              <label className="text-xs font-black text-gray-900 dark:text-white flex items-center gap-1.5">
                <Briefcase size={13} className="text-[#c27052] dark:text-[#f0a382]" />
                <span>What to bring (optional)</span>
              </label>
              <input
                type="text"
                value={whatToBringInput}
                onChange={(e) => setWhatToBringInput(e.target.value)}
                placeholder="e.g., ID, insurance card, list of questions, water bottle..."
                className="w-full px-3.5 py-2 rounded-2xl border border-gray-300 dark:border-[#6b473f] bg-white dark:bg-[#2c1d1a] text-sm font-bold text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-[#e0cdc2] focus:outline-none focus:border-[#c27052] focus:ring-1 focus:ring-[#c27052]"
              />
            </div>
          </div>

          {/* Categorized Suggested Steps Library */}
          <div className="space-y-2 p-4 rounded-3xl bg-[#f8f6f0] dark:bg-[#221614] border border-[#edeae1] dark:border-[#523832]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-gray-900 dark:text-white flex items-center gap-1.5">
                <Sparkles size={14} className="text-[#c27052] dark:text-[#f0a382]" />
                Tap Suggested Steps to Add
              </span>
              <span className="text-[10.5px] text-[#8b5cf6] dark:text-[#ddd6fe] font-black">Categorized Prep Library</span>
            </div>

            <div className="space-y-3 pt-1">
              {SUGGESTED_STEPS_LIBRARY.map((cat) => (
                <div key={cat.category} className="space-y-1.5">
                  <span className="text-[11px] font-black text-[#6b49a3] dark:text-[#e9d5ff] flex items-center gap-1">
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.items.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => handleAddStep(item.title, item.defaultDuration, cat.category)}
                        className="px-3 py-1 rounded-full text-xs font-bold bg-white dark:bg-[#32201d] border border-[#edeae1] dark:border-[#5a3c35] text-[#2c3e2b] dark:text-[#fceee0] hover:border-[#c27052] hover:text-[#c27052] dark:hover:text-[#f0a382] dark:hover:border-[#f0a382] transition-all cursor-pointer flex items-center gap-1 shadow-3xs"
                      >
                        <span>+ {item.title}</span>
                        <span className="text-[10px] text-[#b84a22] dark:text-[#e6855e] font-extrabold">({item.defaultDuration}m)</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Step Input */}
            <div className="pt-3 border-t border-dashed border-[#edeae1] dark:border-[#523832] space-y-2">
              <span className="text-xs font-black text-gray-900 dark:text-white">
                Or Add Custom Prep Step:
              </span>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customStepTitle}
                  onChange={(e) => setCustomStepTitle(e.target.value)}
                  placeholder="Custom step (e.g. Feed dog, Water plants)..."
                  className="flex-1 px-3.5 py-1.5 rounded-2xl border border-gray-300 dark:border-[#6b473f] bg-white dark:bg-[#2c1d1a] text-xs font-bold text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-[#e0cdc2] focus:outline-none focus:border-[#c27052]"
                />
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-white dark:bg-[#2c1d1a] px-3 py-1.5 rounded-2xl border border-gray-300 dark:border-[#6b473f] text-xs">
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={customStepDuration}
                      onChange={(e) => setCustomStepDuration(Number(e.target.value))}
                      className="w-10 text-center font-black bg-transparent text-gray-900 dark:text-white focus:outline-none"
                    />
                    <span className="text-gray-700 dark:text-gray-300 font-bold">min</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (customStepTitle.trim()) {
                        handleAddStep(customStepTitle.trim(), customStepDuration, selectedCategory);
                        setCustomStepTitle('');
                      }
                    }}
                    className="px-4 py-1.5 rounded-2xl bg-[#c27052] text-white font-bold text-xs hover:bg-[#a65d43] transition-all cursor-pointer shadow-3xs"
                  >
                    Add Step
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Current Prep Chain List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1 text-xs font-black text-gray-900 dark:text-white tracking-wider">
              <span>Steps — Drag to Reorder ({editingSteps.length})</span>
            </div>

            {editingSteps.length === 0 ? (
              <div className="p-6 text-center text-xs font-medium text-[#526351] dark:text-[#fceee0] border border-dashed border-[#edeae1] dark:border-[#523832] rounded-3xl">
                No prep steps added yet. Tap any suggested step above or type a custom one.
              </div>
            ) : (
              <div className="space-y-2">
                {editingSteps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#221614] border border-[#edeae1] dark:border-[#523832] space-y-2 shadow-3xs"
                  >
                    {/* Line 1 — Step #, Title (Purple, full line), Cushion Badge, and Compact Purple Control Box */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-x-auto no-scrollbar">
                        <span className="w-6 h-6 rounded-full bg-purple-100 dark:bg-[#3d2552] text-[#6b49a3] dark:text-[#e9d5ff] font-black text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <h6 className="text-sm font-black text-[#6b49a3] dark:text-[#e9d5ff] whitespace-nowrap shrink-0">
                          {step.title}
                        </h6>
                        {step.addedBufferMinutes ? (
                          <span className="text-[10px] font-extrabold text-amber-900 dark:text-amber-200 bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-full border border-amber-300 dark:border-amber-700 shrink-0 whitespace-nowrap">
                            +{step.addedBufferMinutes}m cushion
                          </span>
                        ) : null}
                      </div>

                      {/* Compact Purple Control Box - Anchored Top-Right */}
                      <div className="flex items-center gap-0.5 shrink-0 bg-[#6b49a3] dark:bg-[#58398a] px-1.5 py-0.5 rounded-lg shadow-2xs">
                        <button
                          type="button"
                          onClick={() => handleMoveStep(idx, 'up')}
                          disabled={idx === 0}
                          className="p-0.5 text-white hover:text-purple-200 disabled:opacity-30 cursor-pointer transition-colors"
                          title="Move step up"
                        >
                          <ChevronUp size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveStep(idx, 'down')}
                          disabled={idx === editingSteps.length - 1}
                          className="p-0.5 text-white hover:text-purple-200 disabled:opacity-30 cursor-pointer transition-colors"
                          title="Move step down"
                        >
                          <ChevronDown size={15} />
                        </button>
                        <div className="w-px h-3.5 bg-purple-300/40 dark:bg-purple-200/30 mx-0.5" />
                        <button
                          type="button"
                          onClick={() => handleRemoveStep(step.id)}
                          className="p-0.5 text-white hover:text-rose-200 cursor-pointer transition-colors"
                          title="Remove step"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Progress / Divider Line - Positioned below title */}
                    <div className="border-b border-[#edeae1] dark:border-[#3d2925] my-1" />

                    {/* Duration / Time Row - Matched to Custom Prep Step styling */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-white dark:bg-[#2c1d1a] px-3 py-1.5 rounded-2xl border border-gray-300 dark:border-[#6b473f] text-xs">
                        <input
                          type="number"
                          min={1}
                          max={180}
                          value={step.durationMinutes}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setEditingSteps(prev => prev.map(s => s.id === step.id ? { ...s, durationMinutes: val } : s));
                          }}
                          className="w-10 text-center font-black bg-transparent text-gray-900 dark:text-white focus:outline-none"
                        />
                        <span className="text-gray-700 dark:text-gray-300 font-bold">min</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddBufferToEditingStep(step.id, 5)}
                        className="ml-2 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 hover:bg-amber-200 dark:hover:bg-amber-900 transition-colors cursor-pointer shrink-0"
                      >
                        +5m Buffer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reminder Settings Toggles */}
          <div className="p-4 rounded-3xl bg-[#fdf6f0] dark:bg-[#281c18] border border-[#f5dfd0] dark:border-[#523832] space-y-2">
            <span className="text-xs font-extrabold text-[#4a2413] dark:text-[#fceee0] flex items-center gap-1.5">
              <Bell size={14} className="text-[#c27052] dark:text-[#f0a382]" />
              Gentle Notification Preferences
            </span>
            <div className="space-y-1.5 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold text-[#613a23] dark:text-[#fceee0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingReminders.headsUpOneHourBefore}
                  onChange={(e) => setEditingReminders(prev => ({ ...prev, headsUpOneHourBefore: e.target.checked }))}
                  className="rounded text-[#c27052] focus:ring-0"
                />
                <span>1-Hour Prep Heads-Up Prompt</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-gray-700 dark:text-[#fceee0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingReminders.stepStartAlarms}
                  onChange={(e) => setEditingReminders(prev => ({ ...prev, stepStartAlarms: e.target.checked }))}
                  className="rounded text-[#c27052] focus:ring-0"
                />
                <span>Soft Alarms at Start of Each Prep Step</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-gray-700 dark:text-[#fceee0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingReminders.periodicCheckIns}
                  onChange={(e) => setEditingReminders(prev => ({ ...prev, periodicCheckIns: e.target.checked }))}
                  className="rounded text-[#c27052] focus:ring-0"
                />
                <span>Spaced-out Micro Check-ins (e.g. "45m until Event")</span>
              </label>
            </div>
          </div>

          {/* Save Action Bar */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMode('view')}
              className="px-4.5 py-2 rounded-full text-xs font-extrabold text-[#4a2413] dark:text-[#fceee0] bg-gray-100 dark:bg-[#382622] border border-gray-300 dark:border-[#5a3c35] hover:bg-gray-200 dark:hover:bg-[#4d332e] transition-all cursor-pointer shadow-3xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveEvent}
              className="px-6 py-2.5 rounded-full text-xs font-extrabold bg-[#8ba88f] hover:bg-[#75947a] text-white shadow-3xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Check size={14} />
              <span>Save & Calculate Countdown</span>
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: SAVED TEMPLATES */}
      {mode === 'templates' && (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7e8c7d] dark:text-[#fceee0] uppercase tracking-wider">
              Reusable Countdown Templates
            </span>
            <span className="text-[11px] text-[#a89284] dark:text-[#fceee0]">
              Tap any template to create a new event
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {templates.map((tmpl) => {
              const tmplTotalMins = tmpl.steps.reduce((acc, s) => acc + s.durationMinutes, 0);

              return (
                <div
                  key={tmpl.id}
                  className="p-4 rounded-3xl bg-white dark:bg-[#1f1412] border border-[#edeae1] dark:border-[#523832] space-y-3 shadow-3xs flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                        {tmpl.title}
                      </h5>
                      <span className="text-[10px] font-bold bg-[#8ba88f]/20 text-[#547358] dark:text-[#a3c9a8] px-2 py-0.5 rounded-full">
                        {tmplTotalMins}m total
                      </span>
                    </div>

                    <ul className="text-[11px] text-[#7e8c7d] dark:text-[#fceee0] space-y-0.5 pt-1">
                      {tmpl.steps.map((s, idx) => (
                        <li key={idx} className="flex items-center justify-between">
                          <span className="truncate">· {s.title}</span>
                          <span className="font-semibold">{s.durationMinutes}m</span>
                        </li>
                      ))}
                    </ul>

                    {tmpl.whatToBring && (
                      <div className="text-[11px] font-semibold text-[#8ba88f] dark:text-[#a3c9a8] flex items-center gap-1 pt-1 border-t border-dashed border-[#edeae1] dark:border-[#523832]">
                        <Briefcase size={11} className="shrink-0 text-[#c27052] dark:text-[#f0a382]" />
                        <span className="truncate">Bring: {tmpl.whatToBring}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLoadTemplate(tmpl)}
                    className="w-full py-2 rounded-2xl bg-[#8ba88f] hover:bg-[#78967c] text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 shadow-3xs"
                  >
                    <span>Use Template for New Event</span>
                    <ChevronRight size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Save as Template Modal */}
      {showSaveTemplateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1c1210] p-5 space-y-4 border border-[#edeae1] dark:border-[#3a2825] shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                Save Current Countdown as Template
              </h4>
              <button
                type="button"
                onClick={() => setShowSaveTemplateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-[#7e8c7d] dark:text-[#d0c0b4]">
              Give this countdown a name to reuse it anytime (e.g., "Dinner Out", "Morning Drop-off"):
            </p>

            <input
              type="text"
              value={templateNameInput}
              onChange={(e) => setTemplateNameInput(e.target.value)}
              placeholder="Template name..."
              className="w-full px-3.5 py-2 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-gray-50 dark:bg-[#251816] text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] placeholder:text-gray-400 dark:placeholder:text-[#a89284]"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSaveTemplateModal(false)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold text-gray-500 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateTemplate}
                className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-[#8ba88f] text-white shadow-3xs"
              >
                Save Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Log Actual Step Time Modal (Learning over time) */}
      {logStepModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1c1210] p-5 space-y-4 border border-[#edeae1] dark:border-[#3a2825] shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-emerald-600">
                <CheckCircle2 size={18} />
                <h4 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                  Step Completed!
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setLogStepModal(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-[#5a6a59] dark:text-[#d0c0b4] leading-relaxed">
              How long did <strong>"{logStepModal.title}"</strong> actually take? (Estimated {logStepModal.estDur}m). Logging actuals quietly recalibrates future estimates over time.
            </p>

            <div className="flex items-center justify-center gap-2 py-2">
              <input
                type="number"
                min={1}
                max={240}
                value={loggedActualMins}
                onChange={(e) => setLoggedActualMins(Number(e.target.value))}
                className="w-20 text-center py-2 text-lg font-black rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200"
              />
              <span className="text-xs font-bold text-gray-500">minutes</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLogStepModal(null)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold text-gray-500 hover:bg-gray-100"
              >
                Skip Log
              </button>
              <button
                type="button"
                onClick={handleSaveStepLog}
                className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-emerald-600 text-white shadow-3xs hover:bg-emerald-700"
              >
                Save Actual Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
