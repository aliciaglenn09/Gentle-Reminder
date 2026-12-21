import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Routine, RoutineStep, RoutineId, AppTone, FocusModeState, DreadHistoryEntry } from '../types';
import CountdownPlanner from './CountdownPlanner';
import CollapsibleSection from './CollapsibleSection';
import { Utensils, Pill, Briefcase, Check, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Star, Sparkles, Clock, Compass, Info, Brain, Music, Droplet, Wind, Sliders, Bell, Heart, ArrowLeft, Zap, Sun, Moon, Hourglass, Play, X, BarChart2, CheckCircle2 } from 'lucide-react';

import { getToneHeartColor, FOCUS_MODE_COPY } from '../toneData';

interface TransitionsScreenProps {
  routines: Routine[];
  onToggleRoutineStep: (routineId: RoutineId, stepId: string) => void;
  onToggleRoutinePin?: (id: RoutineId) => void;
  isNightActive: boolean;
  appTone: AppTone;
  onOpenBrainDump: (mode: 'general' | 'nighttime' | 'nightmare') => void;
  isTimeCompanionPinned?: boolean;
  onToggleTimeCompanionPin?: () => void;
  favoriteRitualIds?: string[];
  onToggleFavoriteRitual?: (id: string) => void;
  focusMode?: FocusModeState;
  onUpdateFocusMode?: (state: FocusModeState) => void;
  isFocusModePinned?: boolean;
  onToggleFocusModePin?: () => void;
  isEstimatorPinned?: boolean;
  onToggleEstimatorPin?: () => void;
  isCountdownPlannerPinned?: boolean;
  onToggleCountdownPlannerPin?: () => void;
  onOpenSparkMenu?: () => void;
  onNavigateToSettingsSubTab?: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info', dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips') => void;
}

const RITUAL_DETAILS: Record<string, { bg: string; text: string; icon: any; colorClass: string; label: string; desc: string }> = {
  morning: { bg: 'bg-[#fff9db]', text: 'text-[#d9a406]', icon: Sun, colorClass: 'text-[#d9a406]', label: 'Morning Routine', desc: 'Set a gentle intention for your day.' },
  bedtime: { bg: 'bg-[#f4f0fa]', text: 'text-[#7d5bb5]', icon: Moon, colorClass: 'text-[#7d5bb5]', label: 'Bedtime Routine', desc: 'Wind down comfortably for a deep sleep.' },
  mealtime: { bg: 'bg-[#eef9f2]', text: 'text-[#2a9d8f]', icon: Utensils, colorClass: 'text-[#2a9d8f]', label: 'Meal-time Ritual', desc: 'Pause to nourish your body and screen-free mind.' },
  medication: { bg: 'bg-[#e8f1f5]', text: 'text-[#3a86c8]', icon: Pill, colorClass: 'text-[#3a86c8]', label: 'Medication & Vitamin Reminder', desc: 'A quick, supportive moment for your health.' },
  leaving_work: { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Briefcase, colorClass: 'text-[#e76f51]', label: 'Leaving Work Buffer', desc: 'Transition gently from work into personal space.' },
  getting_home_school: { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Briefcase, colorClass: 'text-[#e76f51]', label: 'Getting Home from School', desc: 'Unwind and transition smoothly after the school day.' },
  getting_home_work: { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Briefcase, colorClass: 'text-[#e76f51]', label: 'Getting Home from Work', desc: 'Transition gently from work into your personal evening.' },
  starting_homework: { bg: 'bg-[#e8f1f5]', text: 'text-[#3a86c8]', icon: Compass, colorClass: 'text-[#3a86c8]', label: 'Starting Homework', desc: 'Set up a calm, focused workspace before homework.' },
  getting_ready_school: { bg: 'bg-[#fff9db]', text: 'text-[#d9a406]', icon: Sun, colorClass: 'text-[#d9a406]', label: 'Getting Ready for School', desc: 'Smooth, stress-free morning prep for school.' }
};

const SUCCESS_QUOTES: Record<AppTone, string> = {
  warm: "Take a deep breath. You did amazing by giving yourself this buffer. Ready to continue gently.",
  friendly: "Ritual complete! It feels so good to check things off at your own pace. You got this!",
  direct: "Buffer completed. Mental transition complete. Return to your day focused.",
  straightforward: "Completed. You've paused, reset, and taken care of yourself.",
  witty: "Transition accomplished! Dopamine level slightly restored. Stand up and do a quick happy dance.",
  hype: "BOOM! You paused, you anchored, you crushed it! Absolutely spectacular work!",
  zen: "Mindfulness achieved. Feel your connection to the present space. Move forward in peace.",
  coach: "Awesome transition work. Building buffers is how you protect your mental energy. Keep it up!",
  minimalist: "Completed. Space cleared."
};

export const RITUAL_IDEAS = [
  {
    id: 'info-dump',
    title: 'Inspiration Info-Dump',
    subtitle: 'Great for shower thoughts, car rides, & random epiphanies',
    desc: 'Shower thoughts, walks, and car rides are peak moments for inspiration because your mind wanders freely. But these ideas are easily forgotten when you transition. Spill them immediately so they aren’t lost forever.',
    tip: 'Supportive Tip: Don\'t worry about spelling or grammar. Just dump the raw inspiration onto the digital canvas to keep it safe.',
    icon: Brain,
    bg: 'bg-[#fff4f0]',
    text: 'text-[#e76f51]',
    isAction: true,
  },
  {
    id: 'shake-off',
    title: 'The Physical "Shake-Off"',
    subtitle: 'Best for breaking hyperfocus loops & task inertia',
    desc: 'Stand up and literally shake your body, wiggle your shoulders, or do a quick stretch for 30 seconds. Physical movement breaks the cognitive block and signals to your nervous system that a task has ended.',
    tip: 'Supportive Tip: Close your eyes and focus on the physical weight leaving your muscles. A quick physical reset restarts focus.',
    icon: Wind,
    bg: 'bg-[#fffbf0]',
    text: 'text-[#d9a406]',
  },
  {
    id: 'ambient-water',
    title: 'Sensory Water Pause',
    subtitle: 'A grounding physical reset for high-stress days',
    desc: 'Go drink a cool glass of water slowly, or splash cold water on your face. This cold sensory input stimulates the vagus nerve and activates the parasympathetic response, lowering heart rate.',
    tip: 'Supportive Tip: Take three slow breaths between sips. Let the physical chill bring you fully back into the room.',
    icon: Droplet,
    bg: 'bg-[#e8f1f5]',
    text: 'text-[#3a86c8]',
  },
  {
    id: 'audio-clearing',
    title: 'The Soundscape Buffer',
    subtitle: 'Ears-only transition to block out previous task noise',
    desc: 'Put on a single transition song, brown noise, or bird chirps for 2-3 minutes. Keep your eyes closed. Treat the duration of the track as a mental "no-man\'s-land" where you are not expected to be productive.',
    tip: 'Supportive Tip: Pick a consistent "transition track." Soon, merely hearing its opening notes will automatically nudge your brain into reset mode.',
    icon: Music,
    bg: 'bg-[#f4f0fa]',
    text: 'text-[#7d5bb5]',
  }
];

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
  return "Just pick up or stand next to the tool you need for 10 seconds. No pressure to start the actual task";
};

export default function TransitionsScreen({
  routines,
  onToggleRoutineStep,
  onToggleRoutinePin,
  isNightActive,
  appTone,
  onOpenBrainDump,
  isTimeCompanionPinned,
  onToggleTimeCompanionPin,
  favoriteRitualIds,
  onToggleFavoriteRitual,
  focusMode,
  onUpdateFocusMode,
  isFocusModePinned,
  onToggleFocusModePin,
  isEstimatorPinned,
  onToggleEstimatorPin,
  isCountdownPlannerPinned,
  onToggleCountdownPlannerPin,
  onOpenSparkMenu,
  onNavigateToSettingsSubTab
}: TransitionsScreenProps) {
  const toneHeartColor = getToneHeartColor(appTone);
  const [activeRoutineId, setActiveRoutineId] = useState<RoutineId | null>(null);
  const [routineStepIndex, setRoutineStepIndex] = useState<number>(-1);

  // Focus Buddy mode input state
  const [focusTaskInput, setFocusTaskInput] = useState('');
  const [focusDurationInput, setFocusDurationInput] = useState<number>(25);

  const currentFocusCopy = FOCUS_MODE_COPY[appTone] || FOCUS_MODE_COPY.friendly;

  // --- Dread vs. Reality Estimator State ---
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

  useEffect(() => {
    localStorage.setItem('gentle_custom_estimator_tasks', JSON.stringify(customEstimatorTasks));
  }, [customEstimatorTasks]);

  const allEstimatorTasks = [...DEFAULT_ESTIMATOR_TASKS, ...customEstimatorTasks];
  const [selectedEstimatorTaskId, setSelectedEstimatorTaskId] = useState<string>(allEstimatorTasks[0].id);
  const [showAddCustomEstimator, setShowAddCustomEstimator] = useState(false);
  const [customTaskName, setCustomTaskName] = useState('');
  const [customTaskTypical, setCustomTaskTypical] = useState(5);
  const [customTaskPerceived, setCustomTaskPerceived] = useState(30);
  const [customTaskTip, setCustomTaskTip] = useState('');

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

  // Task initiation state
  const [initiationItem, setInitiationItem] = useState<{ id: string; text: string } | null>(null);
  const [initiationMode, setInitiationMode] = useState<'options' | 'timer' | 'tinyStep' | 'reflection'>('options');
  const [timerSeconds, setTimerSeconds] = useState(120);
  const [timerIsActive, setTimerIsActive] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);

  // --- Persistent Dread Ratings & History State ---
  const [dreadRatings, setDreadRatings] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('gentle_dread_ratings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      dishes: 8,
      laundry: 8,
      mail: 6,
      email: 8,
      trash: 5,
      brush: 5,
    };
  });

  useEffect(() => {
    localStorage.setItem('gentle_dread_ratings', JSON.stringify(dreadRatings));
  }, [dreadRatings]);

  const [dreadHistory, setDreadHistory] = useState<DreadHistoryEntry[]>(() => {
    const saved = localStorage.getItem('gentle_dread_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: 'hist-init-1',
        taskId: 'dishes',
        taskName: 'Wash the Dishes',
        dreadRating: 8,
        actualRating: 3,
        reasons: ["Just didn't want to", "Overwhelm about the size of it"],
        timestamp: Date.now() - 86400000 * 3
      },
      {
        id: 'hist-init-2',
        taskId: 'dishes',
        taskName: 'Wash the Dishes',
        dreadRating: 7,
        actualRating: 2,
        reasons: ["Didn't know where to start"],
        timestamp: Date.now() - 86400000 * 2
      },
      {
        id: 'hist-init-3',
        taskId: 'dishes',
        taskName: 'Wash the Dishes',
        dreadRating: 9,
        actualRating: 4,
        reasons: ["Overwhelm about the size of it"],
        timestamp: Date.now() - 86400000 * 1
      },
      {
        id: 'hist-init-4',
        taskId: 'laundry',
        taskName: 'Fold Laundry',
        dreadRating: 8,
        actualRating: 4,
        reasons: ["Overwhelm about the size of it"],
        timestamp: Date.now() - 86400000 * 2
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('gentle_dread_history', JSON.stringify(dreadHistory));
  }, [dreadHistory]);

  const activeDreadRating = dreadRatings[activeEstimatorTask.id] || 7;

  const handleSetDreadRating = (rating: number) => {
    setDreadRatings(prev => ({
      ...prev,
      [activeEstimatorTask.id]: rating
    }));
  };

  const getTaskHistory = (taskId: string, taskName: string): DreadHistoryEntry[] => {
    return dreadHistory.filter(
      item =>
        item.taskId === taskId ||
        item.taskName.toLowerCase().trim() === taskName.toLowerCase().trim()
    ).sort((a, b) => b.timestamp - a.timestamp);
  };

  // Reflection follow-up state
  const [selectedActualRating, setSelectedActualRating] = useState<number>(3);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [customReasonText, setCustomReasonText] = useState<string>('');
  const [reflectionSuccessMessage, setReflectionSuccessMessage] = useState<string | null>(null);

  const DREAD_REASON_OPTIONS = [
    "Didn't know where to start",
    "Worried I'd do it wrong",
    "Just didn't want to",
    "Past bad experience",
    "Overwhelm about the size of it",
    "Other"
  ];

  const openReflection = (taskId: string, taskText: string) => {
    setInitiationItem({ id: taskId, text: taskText });
    setInitiationMode('reflection');
    const curDread = dreadRatings[taskId] || 7;
    setSelectedActualRating(Math.max(1, curDread - 4));
    setSelectedReasons([]);
    setCustomReasonText('');
    setReflectionSuccessMessage(null);
  };

  const handleSaveReflection = () => {
    if (!initiationItem) return;
    const curDread = dreadRatings[initiationItem.id] || 7;
    const newEntry: DreadHistoryEntry = {
      id: `dread-hist-${Date.now()}`,
      taskId: initiationItem.id,
      taskName: initiationItem.text,
      dreadRating: curDread,
      actualRating: selectedActualRating,
      reasons: selectedReasons,
      customReason: customReasonText.trim() || undefined,
      timestamp: Date.now()
    };

    setDreadHistory(prev => [newEntry, ...prev]);
    setReflectionSuccessMessage("Reflection saved! Pattern updated ✓");
    setTimeout(() => {
      setReflectionSuccessMessage(null);
      setInitiationItem(null);
    }, 1100);
  };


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

  const handleStartFocus = () => {
    if (!onUpdateFocusMode) return;
    const taskName = focusTaskInput.trim() || 'Deep Focus Session';
    const totalSecs = focusDurationInput * 60;
    onUpdateFocusMode({
      isActive: true,
      task: taskName,
      durationMinutes: focusDurationInput,
      secondsRemaining: totalSecs,
      totalDurationSeconds: totalSecs,
    });
  };

  const handleCancelFocus = () => {
    if (!onUpdateFocusMode) return;
    onUpdateFocusMode({
      isActive: false,
      task: '',
      durationMinutes: 25,
      secondsRemaining: 0,
      totalDurationSeconds: 0,
    });
  };

  // --- Time Awareness & Blindness Sanctuary State & Ticker ---
  const [reminderInterval, setReminderInterval] = useState<'off' | '15' | '30' | '60'>(() => {
    return (localStorage.getItem('gentle_time_reminder_interval') as any) || 'off';
  });
  const [reminderStyle, setReminderStyle] = useState<'chime' | 'pulse' | 'popup'>(() => {
    return (localStorage.getItem('gentle_time_reminder_style') as any) || 'pulse';
  });

  const [currentTime, setCurrentTime] = useState(new Date());
  const [showVisualPulse, setShowVisualPulse] = useState(false);
  const [showReminderPopup, setShowReminderPopup] = useState(false);
  const [activeReminderText, setActiveReminderText] = useState('');

  // Sync settings to localStorage
  useEffect(() => {
    localStorage.setItem('gentle_time_reminder_interval', reminderInterval);
    localStorage.setItem('gentle_time_reminder_style', reminderStyle);
  }, [reminderInterval, reminderStyle]);

  const playGentleChime = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playTone = (freq: number, start: number, duration: number, type: OscillatorType = 'sine') => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };

      const now = audioCtx.currentTime;
      playTone(523.25, now, 0.4); // C5
      playTone(659.25, now + 0.15, 0.4); // E5
      playTone(783.99, now + 0.3, 0.6); // G5
      playTone(1046.50, now + 0.45, 1.0); // C6
    } catch (e) {
      console.warn("Audio chime block:", e);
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

  // Clock runner & auto trigger for Time of Day Reminders
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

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

  // Show all available routines
  const transitionRoutines = routines;

  const activeRoutine = routines.find(r => r.id === activeRoutineId);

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
    setRoutineStepIndex(-1); // start at welcome prompt
  };

  const handleToggleWizardStep = (stepId: string) => {
    if (!activeRoutineId || !activeRoutine) return;
    const currentStep = activeRoutine.steps.find((s) => s.id === stepId);
    const wasCompleted = Boolean(currentStep?.completed);

    onToggleRoutineStep(activeRoutineId, stepId);

    // If step was not completed and is now marked done, auto-advance after ~550ms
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
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    }
  };

  // --- Section Reordering State ---
  const [sectionOrder, setSectionOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem('gentle_mytime_section_order');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 4) {
          const filtered = parsed.filter(item => item !== 'routines');
          if (!filtered.includes('countdown-planner')) {
            return ['countdown-planner', ...filtered];
          }
          return filtered;
        }
      } catch (e) {}
    }
    return ['countdown-planner', 'focus-buddy', 'dread-reality', 'transition-rituals', 'time-awareness'];
  });

  useEffect(() => {
    localStorage.setItem('gentle_mytime_section_order', JSON.stringify(sectionOrder));
  }, [sectionOrder]);

  const moveSectionUp = (index: number) => {
    if (index <= 0) return;
    const updated = [...sectionOrder];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setSectionOrder(updated);
  };

  const moveSectionDown = (index: number) => {
    if (index >= sectionOrder.length - 1) return;
    const updated = [...sectionOrder];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setSectionOrder(updated);
  };

  const getReorderControls = (sectionKey: string) => {
    const index = sectionOrder.indexOf(sectionKey);
    return (
      <div className="reorder-arrows-container flex items-center gap-0.5 bg-[#fbfaf5] dark:bg-[#1e1412] border border-[#edeae1] dark:border-[#2d1e1b] rounded-full px-1.5 py-0.5 shadow-2xs shrink-0 z-20">
        <button
          type="button"
          onClick={() => moveSectionUp(index)}
          disabled={index <= 0}
          className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
          title="Move section up"
          aria-label="Move section up"
        >
          <ChevronUp size={12} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          onClick={() => moveSectionDown(index)}
          disabled={index >= sectionOrder.length - 1}
          className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
          title="Move section down"
          aria-label="Move section down"
        >
          <ChevronDown size={12} strokeWidth={2.2} />
        </button>
      </div>
    );
  };

  const currentSuccessQuote = SUCCESS_QUOTES[appTone] || SUCCESS_QUOTES.warm;

  return (
    <div className="space-y-6">
      {/* Intro section — My Time tab header */}
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-[#2c3e2b] dark:text-[#fceee0] flex items-center gap-2">
          <Clock className="text-[#e76f51]" size={22} />
          My Time
        </h2>
        <p className="text-xs text-[#5a6a59] dark:text-[#a89284] leading-relaxed">
          Tools to support your rhythm, smooth out transitions, plan around events, and balance dread against reality as you navigate your day.
        </p>
      </div>

      {/* Focus Buddy Mode Card in Transitions Tab */}
      <div className="space-y-6 flex flex-col">
        {/* Countdown Planner Card */}
        <div style={{ order: sectionOrder.indexOf('countdown-planner') }} id="transitions-countdown-planner-wrapper">
          <CollapsibleSection
            id="countdown-planner"
            title="Countdown Planner — Event Backward Chain"
            description="Start from your target event time and work backward step-by-step so you always know exactly when to start."
            icon={Clock}
            iconColor={isNightActive ? "text-[#e6855e]" : "text-[#d98a6c]"}
            isFavorited={isCountdownPlannerPinned}
            onToggleFavorite={onToggleCountdownPlannerPin}
            onMoveUp={() => moveSectionUp(sectionOrder.indexOf('countdown-planner'))}
            onMoveDown={() => moveSectionDown(sectionOrder.indexOf('countdown-planner'))}
            canMoveUp={sectionOrder.indexOf('countdown-planner') > 0}
            canMoveDown={sectionOrder.indexOf('countdown-planner') < sectionOrder.length - 1}
            isNightActive={isNightActive}
            appTone={appTone}
          >
            <CountdownPlanner
              isNightActive={isNightActive}
              appTone={appTone}
              isPinned={isCountdownPlannerPinned}
              onTogglePin={onToggleCountdownPlannerPin}
            />
          </CollapsibleSection>
        </div>

        <div style={{ order: sectionOrder.indexOf('focus-buddy') }} id="transitions-focus-buddy-wrapper">
          <CollapsibleSection
            id="focus-mode"
            title="Focus Buddy Mode"
            description={currentFocusCopy.description || "A friendly, pressure-free companion while you start or work through a task."}
            icon={Zap}
            iconColor={isNightActive ? "text-[#e6855e]" : "text-[#c27052]"}
            isFavorited={isFocusModePinned}
            onToggleFavorite={onToggleFocusModePin}
            onMoveUp={() => moveSectionUp(sectionOrder.indexOf('focus-buddy'))}
            onMoveDown={() => moveSectionDown(sectionOrder.indexOf('focus-buddy'))}
            canMoveUp={sectionOrder.indexOf('focus-buddy') > 0}
            canMoveDown={sectionOrder.indexOf('focus-buddy') < sectionOrder.length - 1}
            isNightActive={isNightActive}
            appTone={appTone}
          >
            <div className="space-y-4" id="transitions-focus-buddy-card">
              {focusMode?.isActive ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Compass size={18} className={`animate-spin ${isNightActive ? 'text-[#e6855e]' : 'text-[#58735c]'}`} style={{ animationDuration: '20s' }} />
                        <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#fceee0]' : 'text-[#2c3e2b]'}`}>
                          {currentFocusCopy.activeTitle}
                        </h4>
                      </div>
                      <p className={`text-xs ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
                        Working on: <span className="font-semibold text-[#2c3e2b] dark:text-[#fceee0]">{focusMode.task}</span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-xl font-bold text-[#c27052]">
                        {Math.floor(focusMode.secondsRemaining / 60)}:{String(focusMode.secondsRemaining % 60).padStart(2, '0')}
                      </span>
                      <p className="text-[10px] text-[#aba595] font-semibold">REMAINING</p>
                    </div>
                  </div>

                  {/* Progress bar */}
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

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={handleCancelFocus}
                      className="text-xs text-[#aba595] hover:text-[#c27052] hover:bg-[#fff5f2] border border-[#f1ede4] hover:border-[#fbe4db] px-5 py-2 rounded-full font-bold transition-all cursor-pointer"
                    >
                      {currentFocusCopy.cancelBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <input
                      type="text"
                      value={focusTaskInput}
                      onChange={(e) => setFocusTaskInput(e.target.value)}
                      placeholder={currentFocusCopy.placeholder}
                      className={`w-full p-3 rounded-2xl border text-sm transition-colors font-medium focus:outline-hidden ${
                        isNightActive 
                          ? 'bg-[#120a08] border-[#523832] text-white placeholder-[#d8c5b8] focus:border-[#e6855e]' 
                          : 'bg-[#fbfaf5] border-[#ede9dc] text-[#2c3e2b] placeholder-[#aba595] focus:border-[#d98a6c]'
                      }`}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                    <div className="flex flex-col gap-1.5 flex-1 min-w-0 w-full">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#fceee0]' : 'text-[#8ca08d]'}`}>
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
                                ? 'bg-[#c27052] border-[#c27052] text-white shadow-3xs'
                                : (isNightActive ? 'bg-[#120a08] border-[#523832] text-[#fceee0] hover:bg-[#32201d]' : 'bg-white border-[#f1ede4] text-[#7e8c7d] hover:bg-[#fbfaf5]')
                            }`}
                          >
                            {minutes}m
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleStartFocus}
                      className={`px-6 py-2.5 text-white text-xs font-extrabold rounded-full shadow-sm transition-colors cursor-pointer whitespace-nowrap self-stretch sm:self-auto text-center ${
                        isNightActive ? 'bg-[#c27052] hover:bg-[#e6855e]' : 'bg-[#8ba88f] hover:bg-[#58735c]'
                      }`}
                    >
                      {currentFocusCopy.startBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </CollapsibleSection>
        </div>

      {/* Task Initiation Support — Dread vs. Reality Estimator */}
      <div style={{ order: sectionOrder.indexOf('dread-reality') }} id="transitions-estimator-wrapper">
        <CollapsibleSection
          id="dread-reality"
          title="Task Initiation Support — Dread vs. Reality"
          description="Compare how heavy a task feels in your mind vs. how fast it takes in real minutes."
          icon={Sliders}
          iconColor={isNightActive ? "text-[#e6855e]" : "text-[#c27052]"}
          isFavorited={isEstimatorPinned}
          onToggleFavorite={onToggleEstimatorPin}
          onMoveUp={() => moveSectionUp(sectionOrder.indexOf('dread-reality'))}
          onMoveDown={() => moveSectionDown(sectionOrder.indexOf('dread-reality'))}
          canMoveUp={sectionOrder.indexOf('dread-reality') > 0}
          canMoveDown={sectionOrder.indexOf('dread-reality') < sectionOrder.length - 1}
          isNightActive={isNightActive}
          appTone={appTone}
        >
          <div className="space-y-4" id="task-time-estimator-card">
            <div className="flex items-center justify-between">
              <p className={`text-xs ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
                Contrast perceived task dread against actual reality to help ease initiation friction.
              </p>
              <button 
                onClick={() => setShowAddCustomEstimator(!showAddCustomEstimator)}
                className="text-[10px] font-bold text-[#8ba88f] hover:underline cursor-pointer shrink-0 ml-2"
              >
                {showAddCustomEstimator ? 'Cancel' : '+ Add Custom'}
              </button>
            </div>

            {/* Custom Task Addition Form */}
            {showAddCustomEstimator ? (
              <div className={`p-3.5 rounded-2xl border space-y-3 ${
                isNightActive ? 'bg-[#120a08] border-[#523832]' : 'bg-[#fbfaf5] border-[#f1ede4]'
              }`}>
                <h5 className="text-xs font-bold text-[#c27052]">Create custom task estimator</h5>
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Task name (e.g. Clean vanity counter)"
                    value={customTaskName}
                    onChange={e => setCustomTaskName(e.target.value)}
                    className={`w-full p-2 rounded-xl text-xs border focus:outline-hidden ${
                      isNightActive ? 'bg-[#1e1412] border-[#523832] text-white placeholder-[#d8c5b8]' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                    }`}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={`text-[9px] font-bold block mb-1 ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>Typical Real Time (min)</label>
                      <input
                        type="number"
                        min="1"
                        value={customTaskTypical}
                        onChange={e => setCustomTaskTypical(parseInt(e.target.value) || 1)}
                        className={`w-full p-2 rounded-xl text-xs border focus:outline-hidden ${
                          isNightActive ? 'bg-[#1e1210] border-[#523832] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                        }`}
                      />
                    </div>
                    <div>
                      <label className={`text-[9px] font-bold block mb-1 ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>Perceived "Feels Like" (min)</label>
                      <input
                        type="number"
                        min="1"
                        value={customTaskPerceived}
                        onChange={e => setCustomTaskPerceived(parseInt(e.target.value) || 1)}
                        className={`w-full p-2 rounded-xl text-xs border focus:outline-hidden ${
                          isNightActive ? 'bg-[#1e1210] border-[#523832] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                        }`}
                      />
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Quick supportive tip (optional)..."
                    value={customTaskTip}
                    onChange={e => setCustomTaskTip(e.target.value)}
                    className={`w-full p-2 rounded-xl text-xs border focus:outline-hidden ${
                      isNightActive ? 'bg-[#1e1412] border-[#523832] text-white placeholder-[#d8c5b8]' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                    }`}
                  />
                  <button
                    onClick={handleAddCustomTask}
                    className="w-full py-1.5 bg-[#8ba88f] text-white text-xs font-bold rounded-xl hover:bg-[#58735c] transition-colors cursor-pointer"
                  >
                    Save to estimator
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Select Task Dropdown */}
                <div className="space-y-1">
                  <label className={`text-[9px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#fceee0]' : 'text-[#aba595]'}`}>Select Activity:</label>
                  <select
                    value={selectedEstimatorTaskId}
                    onChange={e => setSelectedEstimatorTaskId(e.target.value)}
                    className={`w-full p-2.5 rounded-xl text-xs font-semibold focus:outline-hidden cursor-pointer border ${
                      isNightActive 
                        ? 'bg-[#120a08] border-[#523832] text-[#fceee0]' 
                        : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
                    }`}
                  >
                    {allEstimatorTasks.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                {/* 1-10 Dread Level Scale Selector */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between items-center text-[11px] font-bold">
                    <span className="text-[#c27052]">Current Dread Level (1-10):</span>
                    <span className="font-extrabold text-[#c27052]">{activeDreadRating}/10</span>
                  </div>
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(level => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => handleSetDreadRating(level)}
                        className={`flex-1 min-w-[26px] h-7 rounded-lg text-xs font-black transition-all cursor-pointer border ${
                          activeDreadRating === level
                            ? 'bg-[#c27052] text-white border-[#c27052] shadow-2xs scale-105'
                            : isNightActive
                              ? 'bg-[#1e1210] border-[#523832] text-[#fceee0] hover:bg-[#32201d]'
                              : 'bg-white border-[#edeae1] text-[#7c6359] hover:bg-[#fff5f0]'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recurring Task Past Pattern Display */}
                {(() => {
                  const taskHist = getTaskHistory(activeEstimatorTask.id, activeEstimatorTask.name);
                  if (taskHist.length === 0) return null;
                  const lastDreads = taskHist.slice(0, 3).map(h => h.dreadRating);
                  const lastRealities = taskHist.slice(0, 3).map(h => h.actualRating);
                  const avgDiff = (taskHist.reduce((acc, h) => acc + (h.dreadRating - h.actualRating), 0) / taskHist.length).toFixed(1);
                  return (
                    <div className={`p-2.5 rounded-xl border text-[11px] space-y-1 ${
                      isNightActive ? 'bg-[#180d0b] border-[#4a302a] text-[#fceee0]' : 'bg-[#f7f5ed] border-[#e8e4d8] text-[#2c3e2b]'
                    }`}>
                      <div className="flex items-center justify-between font-extrabold">
                        <span className="text-[#8ba88f]">Past Pattern ({taskHist.length} log{taskHist.length > 1 ? 's' : ''}):</span>
                        <span className="text-[#c27052]">Dread: {lastDreads.join(', ')}</span>
                      </div>
                      <p className="text-[10px] text-[#7e8c7d] font-medium leading-tight">
                        Last {lastRealities.length} reality score{lastRealities.length > 1 ? 's' : ''}: <span className="font-bold text-[#8ba88f]">{lastRealities.join(', ')}</span> (Avg {avgDiff} pts easier than dreaded!)
                      </p>
                    </div>
                  );
                })()}

                {/* Comparative bar graph */}
                <div className="space-y-3 pt-1">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-[#8ba88f]">Reality (Actual Time)</span>
                      <span className={`font-semibold ${isNightActive ? 'text-[#fceee0]' : 'text-[#5a6a59]'}`}>{activeEstimatorTask.typical} minutes</span>
                    </div>
                    <div className="w-full bg-[#f1ede4] dark:bg-[#32201d] h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-[#8ba88f] h-full rounded-full"
                        style={{ width: `${Math.min(100, (activeEstimatorTask.typical / activeEstimatorTask.perceived) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-[#c27052]">Feels Like</span>
                      <span className="font-semibold text-[#c27052]">{activeEstimatorTask.perceived} minutes</span>
                    </div>
                    <div className="w-full bg-[#f1ede4] dark:bg-[#32201d] h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-[#d98a6c] h-full rounded-full"
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Friendly hack tip */}
                <div className={`p-3 rounded-xl text-xs ${
                  isNightActive ? 'bg-[#2a1d1b] border border-[#523832] text-[#fceee0]' : 'bg-[#fffdfb] border border-[#fbeae1] text-[#7c6359]'
                }`}>
                  <p className="font-bold text-[#c27052] mb-0.5">Support Hack:</p>
                  <p className="leading-relaxed">{activeEstimatorTask.tip}</p>
                </div>
              </div>
            )}

            {!showAddCustomEstimator && (
              <div className="pt-3 border-t border-dashed border-[#edeae1]/30 flex items-center justify-between gap-2">
                <span className="text-[10px] text-[#7e8c7d] italic leading-snug">
                  Feels big? That's just dopamine lack. We can bypass it.
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => openReflection(activeEstimatorTask.id, activeEstimatorTask.name)}
                    className="px-3 py-1.5 bg-[#f0ede4] dark:bg-[#32201d] text-[#5a6a59] dark:text-[#fceee0] hover:bg-[#ede9dc] dark:hover:bg-[#422b27] text-xs font-bold rounded-full transition-all cursor-pointer shrink-0"
                    title="Record completion & comparative rating"
                  >
                    Done & Reflect
                  </button>
                  <button
                    onClick={() => {
                      setInitiationItem({ id: activeEstimatorTask.id, text: activeEstimatorTask.name });
                      setInitiationMode('options');
                      setTimerSeconds(120);
                      setTimerIsActive(true);
                      setTimerCompleted(false);
                    }}
                    className="px-4 py-1.5 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full transition-all cursor-pointer flex items-center gap-1 shrink-0 shadow-2xs"
                  >
                    <Play size={10} />
                    <span>Just start 2m</span>
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#edeae1]/20">
              <span className="text-xs font-medium text-[#7e8c7d] dark:text-[#a89284]">
                Track your dread estimations, task patterns & history:
              </span>
              <button
                type="button"
                onClick={() => onNavigateToSettingsSubTab?.('data', 'overview')}
                className="px-3.5 py-1.5 bg-[#8ba88f]/10 hover:bg-[#8ba88f]/20 text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border border-[#8ba88f]/30"
                id="btn-link-my-dread-patterns"
              >
                <span>My Dread Patterns & History &rarr;</span>
              </button>
            </div>
          </div>
        </CollapsibleSection>
      </div>



      {/* Transition Ideas & Inspiration Section */}
      <div style={{ order: sectionOrder.indexOf('transition-rituals') }} id="transition-ritual-ideas-section">
        <CollapsibleSection
          id="transition-rituals"
          title="Transition Ritual Ideas & Inspiration"
          description="Stuck between tasks? Use these tactile buffers to help your brain transition comfortably."
          icon={Sparkles}
          iconColor={isNightActive ? "text-[#e6855e]" : "text-[#e76f51]"}
          hideHeart={true}
          onMoveUp={() => moveSectionUp(sectionOrder.indexOf('transition-rituals'))}
          onMoveDown={() => moveSectionDown(sectionOrder.indexOf('transition-rituals'))}
          canMoveUp={sectionOrder.indexOf('transition-rituals') > 0}
          canMoveDown={sectionOrder.indexOf('transition-rituals') < sectionOrder.length - 1}
          isNightActive={isNightActive}
          appTone={appTone}
        >
          <div className="space-y-4">
            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'} leading-relaxed`}>
              Stuck between tasks? Use these tactile buffers to help your brain transition comfortably. Choose a ritual below to manually start your pause whenever you need to shift gears.
            </p>

            {/* Relocated Mini info banner */}
            <div className={`p-4 rounded-2xl border text-xs flex gap-2.5 items-start ${
              isNightActive 
                ? 'bg-[#1e1412] border-[#523832] text-[#fceee0]' 
                : 'bg-[#fffbf6] border-[#fbeae1] text-[#c27052]'
            }`}>
              <Info size={16} className="shrink-0 mt-0.5" />
              <div className="space-y-0.5 leading-relaxed font-medium">
                <p><strong>Buffers decrease overwhelm:</strong> Brain transition friction is real.</p>
                <p className={`${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'} text-[11px]`}>
                  Taking 3 minutes between deep focus blocks, meals, or medication schedules lets your nervous system ground itself.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="transition-ideas-grid">
              {RITUAL_IDEAS.map((idea) => {
                const IconComponent = idea.icon;
                const isFavorite = favoriteRitualIds?.includes(idea.id);
                return (
                  <div
                    key={idea.id}
                    className={`p-5 rounded-2xl border flex flex-col justify-between transition-all duration-300 ${
                      isNightActive
                        ? 'bg-[#1c1210] border-[#523832] text-[#fceee0]'
                        : 'bg-[#fffdfa] border-[#fbeae1] hover:border-[#8ba88f] shadow-3xs'
                    }`}
                    id={`idea-card-${idea.id}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${idea.bg} ${idea.text}`}>
                            <IconComponent size={18} />
                          </div>
                          <div>
                            <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#fceee0]' : 'text-[#2c3e2b]'}`}>
                              {idea.title}
                            </h4>
                            <p className={`text-[10px] font-semibold ${isNightActive ? 'text-[#fceee0]' : 'text-[#aba595]'}`}>
                              {idea.subtitle}
                            </p>
                          </div>
                        </div>

                        {onToggleFavoriteRitual && (
                          <button
                            type="button"
                            onClick={() => onToggleFavoriteRitual(idea.id)}
                            className={`p-1.5 rounded-full border transition-all cursor-pointer ${
                              isFavorite
                                ? 'bg-[#fbf0eb] border-[#fbe5db]'
                                : isNightActive ? 'border-[#523832] hover:bg-[#2d1e1b]' : 'border-[#f1ede4] hover:bg-[#fbfaf5]'
                            }`}
                            title={isFavorite ? "Unmirror from My Space" : "Mirror to My Space"}
                          >
                            <Heart
                              size={13}
                              style={
                                isFavorite
                                  ? { fill: toneHeartColor, color: toneHeartColor }
                                  : { fill: 'none', color: isNightActive ? '#fceee0' : '#aba595' }
                              }
                            />
                          </button>
                        )}
                      </div>

                      <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#fceee0]' : 'text-[#5a6a59]'}`}>
                        {idea.desc}
                      </p>

                      <div className={`p-3 rounded-xl text-[11px] leading-relaxed font-medium ${
                        isNightActive
                          ? 'bg-[#120a08] text-[#fceee0] border border-[#523832]'
                          : 'bg-white text-[#7e8c7d] border border-[#f1ede4]'
                      }`}>
                        {idea.tip}
                      </div>
                    </div>

                    {idea.isAction && (
                      <div className="mt-4 pt-3 border-t border-dashed border-[#edeae1]/40 flex justify-end">
                        <button
                          onClick={() => onOpenBrainDump('general')}
                          className="px-3.5 py-1.5 bg-[#e76f51] hover:bg-[#c25a40] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                          id="btn-idea-action-infodump"
                        >
                          <Brain size={13} />
                          <span>Start Info-Dump Now</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </CollapsibleSection>
      </div>

      {/* Routine Wizard Overlay Modal */}
      <AnimatePresence>
        {activeRoutineId && activeRoutine && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#2c3e2b]/60 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none"
            id="transition-wizard-overlay"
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
              {/* Soothing background blob */}
              <div className="absolute -right-12 -top-12 w-32 h-32 rounded-full filter blur-2xl opacity-40 bg-[#fdf3e7]" />

              {/* Back / Close button in the top-left corner */}
              <button
                onClick={() => setActiveRoutineId(null)}
                className={`absolute top-4 left-4 p-1.5 rounded-full transition-colors cursor-pointer z-10 ${
                  isNightActive 
                    ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2d1e1b]' 
                    : 'text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]'
                }`}
                title="Back to My Time"
                id="btn-back-transition-wizard"
              >
                <ArrowLeft size={18} />
              </button>

              {/* Wizard Prompt State: YES/NO Prompt */}
              {routineStepIndex === -1 && (() => {
                const ritualDetail = RITUAL_DETAILS[activeRoutineId] || { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Sparkles, colorClass: 'text-[#e76f51]', label: activeRoutine.name, desc: '' };
                const IconComponent = ritualDetail.icon;
                return (
                  <div className="space-y-6 py-4" id="transition-wizard-prompt-step">
                    <div className="flex justify-center">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center animate-bounce-slow ${
                        ritualDetail.bg
                      } ${ritualDetail.text}`}>
                        <IconComponent size={28} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-bold leading-tight">
                        {activeRoutine.promptText}
                      </h3>
                      <p className="text-xs text-[#5a6a59] leading-relaxed max-w-xs mx-auto">
                        Let's take a calm, pressure-free moment to transition mindfully. No timers, no rushing. Complete the steps when you are ready.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 pt-2">
                      <button
                        onClick={() => setRoutineStepIndex(0)}
                        className="w-full py-3 bg-[#e76f51] hover:bg-[#c25a40] text-white text-xs font-bold rounded-full shadow-xs transition-all cursor-pointer"
                        id="btn-transition-wizard-yes"
                      >
                        Yes, let's transition
                      </button>
                      <button
                        onClick={() => setActiveRoutineId(null)}
                        className="w-full py-2.5 bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59] text-xs font-bold rounded-full transition-all cursor-pointer"
                        id="btn-transition-wizard-no"
                      >
                        Skip / Cancel
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Wizard Steps State */}
              {routineStepIndex >= 0 && routineStepIndex < activeRoutine.steps.length && (() => {
                const ritualDetail = RITUAL_DETAILS[activeRoutineId] || { bg: 'bg-[#fdf3e7]', text: 'text-[#e76f51]', icon: Sparkles, colorClass: 'text-[#e76f51]', label: activeRoutine.name, desc: '' };
                const IconComponent = ritualDetail.icon;
                return (
                  <div className="space-y-6 py-2" id="transition-wizard-action-step">
                    {/* Step Header: Centered layout leaving clear space for the top-right button */}
                    <div className="text-center border-b border-[#f1ede4]/40 pb-3 px-8">
                      <div className="flex items-center justify-center gap-1.5 text-sm font-bold">
                        <IconComponent size={15} className={ritualDetail.text} />
                        <span>{activeRoutine.name}</span>
                      </div>
                      <span className="inline-block mt-0.5 text-xs font-bold text-[#8ba88f]">
                        Step {routineStepIndex + 1} of {activeRoutine.steps.length}
                      </span>
                    </div>

                  {/* Step Content */}
                  <div className="py-6 space-y-4">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={routineStepIndex}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <h4 className="text-xl font-extrabold tracking-tight leading-snug">
                          {activeRoutine.steps[routineStepIndex].text}
                        </h4>

                        {/* Interactive Large Check Circle */}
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
                            id={`btn-toggle-transition-wizard-step-${activeRoutine.steps[routineStepIndex].id}`}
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
                        if (autoAdvanceTimerRef.current) {
                          clearTimeout(autoAdvanceTimerRef.current);
                          autoAdvanceTimerRef.current = null;
                        }
                        setRoutineStepIndex(prev => Math.max(0, prev - 1));
                      }}
                      disabled={routineStepIndex === 0}
                      className="flex items-center gap-1 text-xs font-bold text-[#7e8c7d] disabled:opacity-30 p-2 hover:text-[#2c3e2b] transition-all cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                      Back
                    </button>

                    <button
                      onClick={() => {
                        if (autoAdvanceTimerRef.current) {
                          clearTimeout(autoAdvanceTimerRef.current);
                          autoAdvanceTimerRef.current = null;
                        }
                        if (routineStepIndex === activeRoutine.steps.length - 1) {
                          // Complete routine
                          setRoutineStepIndex(activeRoutine.steps.length);
                        } else {
                          setRoutineStepIndex(prev => prev + 1);
                        }
                      }}
                      className="flex items-center gap-1 text-xs font-bold py-2 px-5 rounded-full transition-all cursor-pointer text-white bg-[#e76f51] hover:bg-[#c25a40]"
                      id="btn-transition-wizard-next"
                    >
                      {routineStepIndex === activeRoutine.steps.length - 1 ? 'Finish' : 'Next'}
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ); })()}

              {/* Wizard Success State */}
              {routineStepIndex === activeRoutine.steps.length && (
                <div className="space-y-6 py-4" id="transition-wizard-success-step">
                  <div className="flex justify-center">
                    <div className="w-16 h-16 bg-[#eef9f2] text-[#2a9d8f] rounded-full flex items-center justify-center animate-pulse">
                      <Star size={32} className="fill-[#2a9d8f]" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#2a9d8f]">Wonderful Job!</h3>
                    <p className={`text-xs leading-relaxed max-w-xs mx-auto ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                      {currentSuccessQuote}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        if (autoAdvanceTimerRef.current) {
                          clearTimeout(autoAdvanceTimerRef.current);
                          autoAdvanceTimerRef.current = null;
                        }
                        setActiveRoutineId(null);
                        setRoutineStepIndex(-1);
                      }}
                      className="w-full py-3 bg-[#e76f51] hover:bg-[#c25a40] text-white text-xs font-bold rounded-full shadow-xs transition-all cursor-pointer"
                      id="btn-transition-wizard-complete-close"
                    >
                      Return Comfortably
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Time Awareness & Blindness Sanctuary */}
      <div style={{ order: sectionOrder.indexOf('time-awareness') }} id="transitions-time-awareness-wrapper">
        <CollapsibleSection
          id="time-companion"
          title="Time Awareness Companion & Grounding Clock"
          description="Gentle prompts to keep you rooted in the flow of the day, with time blindness alerts and live clock."
          icon={Clock}
          iconColor={isNightActive ? "text-[#e6855e]" : "text-[#e76f51]"}
          isFavorited={isTimeCompanionPinned}
          onToggleFavorite={onToggleTimeCompanionPin}
          onMoveUp={() => moveSectionUp(sectionOrder.indexOf('time-awareness'))}
          onMoveDown={() => moveSectionDown(sectionOrder.indexOf('time-awareness'))}
          canMoveUp={sectionOrder.indexOf('time-awareness') > 0}
          canMoveDown={sectionOrder.indexOf('time-awareness') < sectionOrder.length - 1}
          isNightActive={isNightActive}
          appTone={appTone}
        >
          <div className="space-y-4 relative overflow-hidden" id="time-awareness-reminder-card">
            {/* Subtle glowing pulse in background when reminder goes off */}
            {showVisualPulse && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [1, 1.4, 1.8], opacity: [0.6, 0.3, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 bg-[#d98a6c]/15 rounded-3xl pointer-events-none z-0"
              />
            )}

            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
              Gentle prompts to keep you rooted in the flow of the day.
            </p>

            {/* Live Clock Accent Banner */}
            <div className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
              isNightActive ? 'bg-[#120a08] border-[#523832]' : 'bg-[#fbfaf5] border-[#f1ede4]'
            }`}>
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-xl shrink-0 ${
                  isNightActive ? 'bg-[#32201d] text-[#e6855e]' : 'bg-[#eef5f0] text-[#58735c]'
                }`}>
                  <Clock size={15} className={reminderInterval !== 'off' ? 'animate-pulse' : ''} />
                </div>
                <span className={`text-xs font-semibold ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
                  Current Clock
                </span>
              </div>

              <div className="flex items-baseline gap-2 shrink-0">
                <span className={`font-mono text-base sm:text-lg font-bold tracking-tight whitespace-nowrap ${
                  isNightActive ? 'text-[#f0a382]' : 'text-[#c27052]'
                }`}>
                  {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
                <span className={`text-[9px] font-bold tracking-wider uppercase ${isNightActive ? 'text-[#fceee0]' : 'text-[#aba595]'}`}>
                  LIVE
                </span>
              </div>
            </div>

            {/* Config options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              
              {/* When selector */}
              <div className="space-y-1.5">
                <label className={`text-[10px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
                  Remind Me Every:
                </label>
                <div className="flex flex-wrap gap-1">
                  {[
                    { value: 'off', label: 'Off' },
                    { value: '15', label: '15m' },
                    { value: '30', label: '30m' },
                    { value: '60', label: '1h' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setReminderInterval(opt.value as any)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                        reminderInterval === opt.value
                          ? 'bg-[#8ba88f] border-[#8ba88f] text-white shadow-3xs'
                          : (isNightActive 
                              ? 'bg-[#120a08] border-[#523832] text-[#fceee0] hover:bg-[#2d1e1b]' 
                              : 'bg-white border-[#f1ede4] text-[#7e8c7d] hover:bg-[#fbfaf5]')
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* How selector */}
              <div className="space-y-1.5">
                <label className={`text-[10px] font-bold uppercase tracking-wider block ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
                  Reminder Style:
                </label>
                <div className="flex flex-wrap gap-1">
                  {[
                    { value: 'chime', label: 'Bell Chime' },
                    { value: 'pulse', label: 'Visual Pulse' },
                    { value: 'popup', label: 'Grounding Popup' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setReminderStyle(opt.value as any)}
                      disabled={reminderInterval === 'off'}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                        reminderInterval === 'off' ? 'opacity-40 cursor-not-allowed' : ''
                      } ${
                        reminderStyle === opt.value && reminderInterval !== 'off'
                          ? 'bg-[#c27052] border-[#c27052] text-white shadow-3xs'
                          : (isNightActive 
                              ? 'bg-[#120a08] border-[#523832] text-[#fceee0] hover:bg-[#2d1e1b]' 
                              : 'bg-white border-[#f1ede4] text-[#7e8c7d] hover:bg-[#fbfaf5]')
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Bottom actions & feedback */}
            <div className="mt-4 pt-3 border-t border-dashed border-[#edeae1]/30 flex items-center justify-between z-10 gap-2">
              <span className={`text-[11px] leading-relaxed ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#5a6a59]'}`}>
                {reminderInterval === 'off' ? (
                  <span className={`${isNightActive ? 'text-[#e3ccb8]' : 'text-[#aba595]'} italic`}>Time reminder is currently resting.</span>
                ) : (
                  <span className="font-semibold text-[#8ba88f] flex items-center gap-1 text-[11.5px]">
                    <span className="w-1.5 h-1.5 bg-[#8ba88f] rounded-full animate-ping" />
                    Active • Reminding with {reminderStyle === 'chime' ? 'sound' : reminderStyle === 'pulse' ? 'pulsing light' : 'supportive message'}
                  </span>
                )}
              </span>
            </div>

            <div className="pt-4 mt-6 border-t border-[#edeae1] dark:border-[#2d1e1b] flex flex-wrap items-center justify-between gap-3 z-10 relative">
              <span className="text-xs font-medium text-[#7e8c7d] dark:text-[#a89284]">Looking for your transition logs & dread ratings history?</span>
              <button
                type="button"
                onClick={() => onNavigateToSettingsSubTab?.('data', 'overview')}
                className="px-3.5 py-1.5 bg-[#8ba88f]/10 hover:bg-[#8ba88f]/20 text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border border-[#8ba88f]/30"
                id="btn-link-transitions-dread-patterns"
              >
                <span>My Interruption & Dread Patterns &rarr;</span>
              </button>
            </div>
          </div>
        </CollapsibleSection>
      </div>
    </div>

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
                  ? 'bg-[#1c1210] border-[#523832] text-[#fceee0]' 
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
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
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

              <p className={`text-[11px] italic ${isNightActive ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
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

      {/* Task Initiation Modal */}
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
              className="w-full max-w-md rounded-[32px] border bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b] shadow-2xl p-6 sm:p-7 space-y-6 relative overflow-hidden text-center"
            >
              <button
                onClick={() => setInitiationItem(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full transition-colors cursor-pointer z-10 text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]"
                title="Close"
                id="btn-close-task-initiation"
              >
                <X size={18} />
              </button>

              <div className="absolute -left-12 -top-12 w-32 h-32 rounded-full filter blur-2xl opacity-35 bg-[#8ba88f]" />

              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#fff5f0] text-[#c27052]">
                    <Zap size={22} className="animate-pulse" />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7e8c7d]">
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
                      className="w-full p-3.5 text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 border bg-white border-[#f1ede4] hover:border-[#8ba88f] text-[#2c3e2b] hover:bg-[#eefcf0] cursor-pointer"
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
                      className="w-full p-3.5 text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 text-white bg-[#d98a6c] hover:bg-[#c27052] cursor-pointer"
                    >
                      <Clock size={14} />
                      <span>Try a 2-Minute Preview</span>
                    </button>

                    <button
                      onClick={() => setInitiationItem(null)}
                      className="w-full py-2.5 text-xs font-bold rounded-full transition-all bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59] cursor-pointer"
                    >
                      Never mind, close
                    </button>
                  </div>
                </div>
              )}

              {/* Mode: Tiny Step */}
              {initiationMode === 'tinyStep' && (
                <div className="space-y-5 pt-1">
                  <div className="p-4 rounded-2xl text-xs font-medium leading-relaxed bg-[#fffcf7] border border-[#f5ece1]">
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
                        openReflection(initiationItem.id, initiationItem.text);
                      }}
                      className="w-full py-3 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full cursor-pointer transition-colors shadow-2xs"
                    >
                      I did it! Step completed ✓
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
                        className="text-xs font-bold px-3 py-1 rounded-lg border border-[#edeae1] text-[#5a6a59] cursor-pointer"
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
                        You showed up. You can choose to stop without any guilt — a massive victory.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      onClick={() => {
                        openReflection(initiationItem.id, initiationItem.text);
                      }}
                      className="w-full py-3 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full cursor-pointer transition-colors shadow-2xs"
                    >
                      Done! Reflect on Dread vs Reality
                    </button>
                    <button
                      onClick={() => setInitiationItem(null)}
                      className="w-full py-1.5 text-xs font-semibold text-[#aba595] hover:text-[#7e8c7d] cursor-pointer"
                    >
                      Close without reflection
                    </button>
                  </div>
                </div>
              )}

              {/* Mode: Comparative Scaling Reflection Follow-Up */}
              {initiationMode === 'reflection' && (
                <div className="space-y-4 pt-1 text-left">
                  {reflectionSuccessMessage ? (
                    <div className="p-4 rounded-2xl bg-[#eef5f0] border border-[#8ba88f] text-[#2c3e2b] text-center space-y-2 animate-fade-in">
                      <div className="flex justify-center text-[#8ba88f]">
                        <CheckCircle2 size={32} />
                      </div>
                      <p className="font-extrabold text-sm">{reflectionSuccessMessage}</p>
                    </div>
                  ) : (
                    <>
                      {/* Reminder Box of Previous Ratings */}
                      {(() => {
                        const hist = getTaskHistory(initiationItem.id, initiationItem.text);
                        const curDread = dreadRatings[initiationItem.id] || 7;
                        if (hist.length >= 2) {
                          const pastDreads = hist.slice(0, 3).map(h => h.dreadRating);
                          return (
                            <div className="p-3.5 rounded-2xl bg-[#f7f5ed] border border-[#edeae1] text-xs space-y-1">
                              <p className="font-extrabold text-[#c27052]">
                                Last {pastDreads.length} times you dreaded this: <span className="underline">{pastDreads.join(', ')}</span> / 10
                              </p>
                              <p className="text-[11px] text-[#7e8c7d]">
                                Current dread level set: <span className="font-bold">{curDread}/10</span>. How bad was it this time?
                              </p>
                            </div>
                          );
                        } else if (hist.length === 1) {
                          return (
                            <div className="p-3.5 rounded-2xl bg-[#f7f5ed] border border-[#edeae1] text-xs space-y-1">
                              <p className="font-extrabold text-[#c27052]">
                                You dreaded this an {hist[0].dreadRating}/10 previously (Reality: {hist[0].actualRating}/10).
                              </p>
                              <p className="text-[11px] text-[#7e8c7d]">
                                How bad was it, really this time?
                              </p>
                            </div>
                          );
                        } else {
                          return (
                            <div className="p-3.5 rounded-2xl bg-[#f7f5ed] border border-[#edeae1] text-xs space-y-1">
                              <p className="font-extrabold text-[#c27052]">
                                You dreaded this an {curDread}/10 before starting.
                              </p>
                              <p className="text-[11px] text-[#7e8c7d]">
                                How bad was it, really?
                              </p>
                            </div>
                          );
                        }
                      })()}

                      {/* 1-10 Scale for How Bad Was It Really */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-bold">
                          <span className="text-[#2c3e2b]">Reality Rating (How bad was it, really?):</span>
                          <span className="text-[#8ba88f] font-extrabold text-sm">{selectedActualRating}/10</span>
                        </div>

                        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(level => (
                            <button
                              key={level}
                              type="button"
                              onClick={() => setSelectedActualRating(level)}
                              className={`flex-1 min-w-[28px] h-8 rounded-lg text-xs font-black transition-all cursor-pointer border ${
                                selectedActualRating === level
                                  ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-2xs scale-105'
                                  : 'bg-white border-[#edeae1] text-[#7c6359] hover:bg-[#f7f5ed]'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>

                        {/* Live Comparison Badge */}
                        {(() => {
                          const curDread = dreadRatings[initiationItem.id] || 7;
                          const diff = curDread - selectedActualRating;
                          if (diff > 0) {
                            return (
                              <p className="text-[11px] font-bold text-[#8ba88f] bg-[#eef5f0] p-2 rounded-xl text-center">
                                🎉 {diff} point{diff > 1 ? 's' : ''} easier than you dreaded! (Dread {curDread}/10 vs Reality {selectedActualRating}/10)
                              </p>
                            );
                          } else if (diff === 0) {
                            return (
                              <p className="text-[11px] font-semibold text-[#7e8c7d] bg-[#f7f5ed] p-2 rounded-xl text-center">
                                Matched your expectation ({curDread}/10).
                              </p>
                            );
                          } else {
                            return (
                              <p className="text-[11px] font-semibold text-[#c27052] bg-[#fff5f0] p-2 rounded-xl text-center">
                                A bit harder than expected (Dread {curDread}/10 vs Reality {selectedActualRating}/10).
                              </p>
                            );
                          }
                        })()}
                      </div>

                      {/* Optional "What do you think made you dread it?" */}
                      <div className="space-y-2 pt-1">
                        <label className="text-xs font-bold text-[#2c3e2b] block">
                          What do you think made you dread it? <span className="font-normal text-[#aba595]">(Optional)</span>
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {DREAD_REASON_OPTIONS.map(reason => {
                            const isSelected = selectedReasons.includes(reason);
                            return (
                              <button
                                key={reason}
                                type="button"
                                onClick={() => {
                                  setSelectedReasons(prev =>
                                    isSelected ? prev.filter(r => r !== reason) : [...prev, reason]
                                  );
                                }}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all border cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#c27052] text-white border-[#c27052]'
                                    : 'bg-white text-[#5a6a59] border-[#edeae1] hover:bg-[#fff5f0]'
                                }`}
                              >
                                {isSelected ? '✓ ' : ''}{reason}
                              </button>
                            );
                          })}
                        </div>

                        {selectedReasons.includes('Other') && (
                          <input
                            type="text"
                            placeholder="Describe what made you dread it..."
                            value={customReasonText}
                            onChange={e => setCustomReasonText(e.target.value)}
                            className="w-full p-2.5 rounded-xl text-xs border border-[#edeae1] bg-white text-[#2c3e2b] focus:outline-hidden mt-1"
                          />
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2 pt-3">
                        <button
                          onClick={handleSaveReflection}
                          className="w-full py-3 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full cursor-pointer transition-colors shadow-2xs text-center"
                        >
                          Save Reflection & Update Pattern
                        </button>
                        <button
                          onClick={() => setInitiationItem(null)}
                          className="w-full py-2 text-xs font-semibold text-[#aba595] hover:text-[#7e8c7d] cursor-pointer text-center"
                        >
                          Skip for now
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
