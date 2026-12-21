import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, RefreshCw, Play, Pause, RotateCcw, Check, Activity, History, Heart, MessageSquare, X, ArrowLeft, Zap, Target, Flame, Compass, Info } from 'lucide-react';
import WorkoutSelectorDataView, { LOCAL_STORAGE_WORKOUT_KEY, WorkoutSessionLog } from './WorkoutSelectorDataView';

export interface Exercise {
  id: string;
  name: string;
  subOption?: string;
  intensity: 'low' | 'moderate' | 'high';
  guidance?: string;
  unitType: 'reps' | 'time';
  unitLabel: string;
  requiresFloor?: boolean;
}

const EXERCISE_POOL: Exercise[] = [
  {
    id: 'squats',
    name: 'Bodyweight squats',
    subOption: 'or chair-assisted squats',
    intensity: 'high',
    guidance: 'Keep your chest open and go only as deep as feels comfortable.',
    unitType: 'reps',
    unitLabel: '10 reps',
    requiresFloor: false,
  },
  {
    id: 'pushups',
    name: 'Push-ups',
    subOption: 'or knee push-ups',
    intensity: 'high',
    guidance: 'Place hands slightly wider than shoulder-width; knee or wall push-ups are great.',
    unitType: 'reps',
    unitLabel: '10 reps',
    requiresFloor: true,
  },
  {
    id: 'lunges',
    name: 'Alternating lunges',
    subOption: 'or stationary/split-stance lunges (no forward step)',
    intensity: 'high',
    guidance: 'Step forward gently with soft knees, or do stationary reverse lunges.',
    unitType: 'reps',
    unitLabel: '10 reps total (5 per side)',
    requiresFloor: false,
  },
  {
    id: 'plank',
    name: 'Plank hold',
    subOption: 'or knee plank',
    intensity: 'low',
    guidance: 'Hold on forearms or full palms, keeping a relaxed neck and breath steady.',
    unitType: 'time',
    unitLabel: '30 sec hold',
    requiresFloor: true,
  },
  {
    id: 'bridges',
    name: 'Glute bridges',
    intensity: 'moderate',
    guidance: 'Lie on your back with knees bent, press feet down and raise hips gently.',
    unitType: 'reps',
    unitLabel: '12 reps',
    requiresFloor: true,
  },
  {
    id: 'wallsit',
    name: 'Wall sit',
    subOption: 'or shorter hold, standing back up as needed',
    intensity: 'low',
    guidance: 'Slide down against a wall to a comfortable depth and hold steadily.',
    unitType: 'time',
    unitLabel: '30 sec hold',
    requiresFloor: false,
  },
  {
    id: 'climbers',
    name: 'Mountain climbers',
    subOption: 'or slow-pace mountain climbers',
    intensity: 'high',
    guidance: 'In a plank position, gently draw knees toward chest at a calm pace.',
    unitType: 'reps',
    unitLabel: '20 reps total (10 per side)',
    requiresFloor: true,
  },
  {
    id: 'dips',
    name: 'Tricep dips',
    subOption: 'or seated arm presses (no dip)',
    intensity: 'moderate',
    guidance: 'Place hands on a sturdy chair edge, lower slightly, and push up smoothly.',
    unitType: 'reps',
    unitLabel: '10 reps',
    requiresFloor: false,
  },
  {
    id: 'birddogs',
    name: 'Bird dogs',
    intensity: 'low',
    guidance: 'On hands and knees, extend opposite arm and leg horizontally and hold.',
    unitType: 'reps',
    unitLabel: '10 reps total (5 per side)',
    requiresFloor: true,
  },
  {
    id: 'calfraises',
    name: 'Standing calf raises',
    subOption: 'or seated calf raises',
    intensity: 'moderate',
    guidance: 'Rise up on toes, pause briefly, and lower heels softly.',
    unitType: 'reps',
    unitLabel: '15 reps',
    requiresFloor: false,
  },
  {
    id: 'legext',
    name: 'Seated leg extensions',
    intensity: 'low',
    guidance: 'Sit comfortably in a chair, extend one leg at a time and hold for a moment.',
    unitType: 'reps',
    unitLabel: '12 reps total (6 per side)',
    requiresFloor: false,
  },
  {
    id: 'armcircles',
    name: 'Arm circles',
    intensity: 'moderate',
    guidance: 'Extend arms outward and make small, relaxed circles forward and backward.',
    unitType: 'reps',
    unitLabel: '20 reps total (10 forward, 10 back)',
    requiresFloor: false,
  },
  {
    id: 'marching',
    name: 'Standing marching',
    intensity: 'moderate',
    guidance: 'Lift knees toward hips in place with a steady, relaxed rhythm.',
    unitType: 'reps',
    unitLabel: '20 reps total (10 per side)',
    requiresFloor: false,
  },
  {
    id: 'sidebends',
    name: 'Standing side bends',
    intensity: 'low',
    guidance: 'Stand tall and gently slide one hand down your leg to lean sideways.',
    unitType: 'reps',
    unitLabel: '10 reps total (5 per side)',
    requiresFloor: false,
  },
];

const FEELING_OPTIONS = [
  'Refreshed',
  'Grounded',
  'Energized',
  'Calmer',
  'Tired',
  'Proud',
  'Sore',
  'Neutral',
];

export const LOCAL_STORAGE_WORKOUT_FAVORITES_KEY = 'gentle_workout_favorite_exercises';
export const LOCAL_STORAGE_WORKOUT_DISCLAIMER_SEEN_KEY = 'gentle_workout_disclaimer_seen';

export type WorkoutStyleId =
  | 'quick_gentle'
  | 'comfortable_mid'
  | 'steady_unhurried'
  | 'nervous_system_reset'
  | 'focus_reset'
  | 'go_at_own_pace';

export interface WorkoutStyleDef {
  id: WorkoutStyleId;
  name: string;
  shortDesc: string;
  defaultInterval: IntervalOption;
  exerciseCount: number;
  expandedDesc?: string;
  icon: React.ElementType;
}

const TOP_WORKOUT_STYLES: WorkoutStyleDef[] = [
  {
    id: 'quick_gentle',
    name: '10 Minutes',
    shortDesc: 'A short, easy round to get moving.',
    defaultInterval: 10,
    exerciseCount: 3,
    icon: Clock,
  },
  {
    id: 'comfortable_mid',
    name: '15 Minutes',
    shortDesc: 'A relaxed pace with a little more time.',
    defaultInterval: 15,
    exerciseCount: 3,
    icon: Compass,
  },
  {
    id: 'steady_unhurried',
    name: '20 Minutes',
    shortDesc: 'No rush — take the full session at your own rhythm.',
    defaultInterval: 20,
    exerciseCount: 3,
    icon: Activity,
  },
  {
    id: 'go_at_own_pace',
    name: 'No Timer',
    shortDesc: 'As many rounds as you\'d like, at your own pace.',
    defaultInterval: 'none',
    exerciseCount: 3,
    icon: Zap,
  },
];

const PURPOSE_WORKOUT_STYLES: WorkoutStyleDef[] = [
  {
    id: 'focus_reset',
    name: 'Focus Reset',
    shortDesc: 'A couple quick exercises to shake off a stuck moment.',
    defaultInterval: 10,
    exerciseCount: 2,
    icon: Target,
  },
  {
    id: 'nervous_system_reset',
    name: 'Nervous System Reset',
    shortDesc: 'Short, intense movement to help your body shift states.',
    expandedDesc: 'When your body or mind feels overwhelmed, stuck, or restless, brief energetic movement can help discharge tension and clear space. Move at whichever pace feels right for you right now.',
    defaultInterval: 10,
    exerciseCount: 3,
    icon: Flame,
  },
];

const WORKOUT_STYLES: WorkoutStyleDef[] = [...TOP_WORKOUT_STYLES, ...PURPOSE_WORKOUT_STYLES];

interface BriefWorkoutSelectorModuleProps {
  isNightActive?: boolean;
  onNavigateToSettingsSubTab?: (
    subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info',
    dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude' | 'boundary_history' | 'workout_selector'
  ) => void;
}

type IntervalOption = 10 | 15 | 20 | 'none' | null;

function parseDurationFromUnitLabel(unitLabel: string): number {
  const match = unitLabel.match(/(\d+)\s*sec/i);
  if (match && match[1]) {
    return parseInt(match[1], 10);
  }
  return 30;
}

function ExerciseMiniTimer({
  exercise,
  isNightActive = false,
  index,
}: {
  exercise: Exercise;
  isNightActive?: boolean;
  index: number;
}) {
  const targetSecs = parseDurationFromUnitLabel(exercise.unitLabel);
  const [isRunning, setIsRunning] = useState(false);
  const [secsLeft, setSecsLeft] = useState(targetSecs);
  const [isDone, setIsDone] = useState(false);
  const targetTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const duration = parseDurationFromUnitLabel(exercise.unitLabel);
    setSecsLeft(duration);
    setIsRunning(false);
    setIsDone(false);
    targetTimeRef.current = null;
  }, [exercise.id, exercise.unitLabel]);

  useEffect(() => {
    if (!isRunning) return;

    const intervalId = setInterval(() => {
      if (!targetTimeRef.current) return;
      const now = Date.now();
      const diff = Math.max(0, Math.ceil((targetTimeRef.current - now) / 1000));
      setSecsLeft(diff);

      if (diff <= 0) {
        setIsRunning(false);
        setIsDone(true);
        targetTimeRef.current = null;
        if (typeof window !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate([100, 50, 100]);
          } catch (e) {
            // vibration fallback
          }
        }
      }
    }, 250);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  const handleStartOrRestart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const duration = parseDurationFromUnitLabel(exercise.unitLabel);
    targetTimeRef.current = Date.now() + duration * 1000;
    setSecsLeft(duration);
    setIsRunning(true);
    setIsDone(false);
  };

  return (
    <button
      type="button"
      onClick={handleStartOrRestart}
      title={isRunning ? "Tap to restart mini-timer" : "Start exercise mini-timer"}
      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
        isDone
          ? isNightActive
            ? 'bg-[#332b20] border-[#8c6d52] text-[#e8c68a]'
            : 'bg-[#fcf8f2] border-[#8c6d52] text-[#8c6d52] shadow-2xs'
          : isRunning
          ? isNightActive
            ? 'bg-[#8c6d52] border-[#8c6d52] text-white'
            : 'bg-[#8c6d52] border-[#8c6d52] text-white shadow-2xs'
          : isNightActive
          ? 'bg-[#2a1d1b] border-[#3a2825] text-[#d0c0b4] hover:bg-[#342421] hover:text-[#f4efe8]'
          : 'bg-[#f4efe8] border-[#edeae1] text-[#486348] hover:bg-[#e8efe6] hover:text-[#2c3e2b]'
      }`}
      id={`btn-mini-timer-${index}`}
    >
      {isRunning ? (
        <>
          <Clock size={11} className="animate-spin shrink-0" />
          <span className="font-mono">{secsLeft}s</span>
        </>
      ) : isDone ? (
        <>
          <Check size={11} className="shrink-0" />
          <span>{targetSecs}s Done!</span>
        </>
      ) : (
        <>
          <Play size={10} className="fill-current shrink-0" />
          <span>Timer ({targetSecs}s)</span>
        </>
      )}
    </button>
  );
}

export default function BriefWorkoutSelectorModule({
  isNightActive = false,
  onNavigateToSettingsSubTab,
}: BriefWorkoutSelectorModuleProps) {
  const [selectedStyle, setSelectedStyle] = useState<WorkoutStyleId | null>(null);
  const [selectedInterval, setSelectedInterval] = useState<IntervalOption>(null);
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);
  const [allCompletedExercises, setAllCompletedExercises] = useState<Exercise[]>([]);

  // State for multi-round sessions
  const [targetRounds, setTargetRounds] = useState<number>(1);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [completedRounds, setCompletedRounds] = useState<number>(0);
  const [maxRoundsAllowed, setMaxRoundsAllowed] = useState<number>(1);
  const [isTakingBreak, setIsTakingBreak] = useState<boolean>(false);
  const [showNextRoundChoice, setShowNextRoundChoice] = useState<boolean>(false);

  // Focus Reset Pending Choice
  const [pendingFocusResetStyle, setPendingFocusResetStyle] = useState<WorkoutStyleDef | null>(null);

  // Favorites state
  const [favorites, setFavorites] = useState<string[]>([]);

  // Timer state
  const [timerStarted, setTimerStarted] = useState<boolean>(false);
  const [timerPaused, setTimerPaused] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [isTimeUp, setIsTimeUp] = useState<boolean>(false);

  // Reflection step state
  const [showReflectionCheckIn, setShowReflectionCheckIn] = useState<boolean>(false);
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [reflectionText, setReflectionText] = useState<string>('');

  // History view modal state (in-tool fallback)
  const [showInToolHistory, setShowInToolHistory] = useState<boolean>(false);

  // Medical disclaimer state
  const [showDisclaimer, setShowDisclaimer] = useState<boolean>(false);

  const targetTimeRef = useRef<number | null>(null);

  // Load disclaimer seen state & favorites from localStorage
  useEffect(() => {
    try {
      const seen = localStorage.getItem(LOCAL_STORAGE_WORKOUT_DISCLAIMER_SEEN_KEY);
      if (!seen) {
        setShowDisclaimer(true);
      }
    } catch (e) {
      console.error('Failed to load disclaimer seen state', e);
    }

    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_WORKOUT_FAVORITES_KEY);
      if (raw) {
        setFavorites(JSON.parse(raw));
      }
    } catch (e) {
      console.error('Failed to load workout favorites', e);
    }
  }, []);

  const handleDismissDisclaimer = () => {
    setShowDisclaimer(false);
    try {
      localStorage.setItem(LOCAL_STORAGE_WORKOUT_DISCLAIMER_SEEN_KEY, 'true');
    } catch (e) {
      console.error('Failed to save disclaimer seen state', e);
    }
  };

  // Toggle favorite
  const toggleFavorite = (exerciseId: string) => {
    setFavorites(prev => {
      const updated = prev.includes(exerciseId)
        ? prev.filter(id => id !== exerciseId)
        : [...prev, exerciseId];
      try {
        localStorage.setItem(LOCAL_STORAGE_WORKOUT_FAVORITES_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save workout favorites', e);
      }
      return updated;
    });
  };

  // Helper to determine max rounds allowed per style
  const getMaxRoundsForStyle = (styleId: WorkoutStyleId | null): number => {
    switch (styleId) {
      case 'quick_gentle': return 6;
      case 'comfortable_mid': return 4;
      case 'steady_unhurried': return 3;
      case 'go_at_own_pace': return 5;
      case 'focus_reset': return 1;
      case 'nervous_system_reset': return 1;
      default: return 1;
    }
  };

  // Helper to filter valid exercise pool by workout style
  const getValidPoolForStyle = (styleId: WorkoutStyleId): Exercise[] => {
    let pool = [...EXERCISE_POOL];

    if (styleId === 'nervous_system_reset') {
      pool = pool.filter(ex => ex.intensity === 'high');
    } else if (styleId === 'focus_reset') {
      // Standing-only, no-floor, no-wall-contact pool
      const focusResetIds = ['squats', 'lunges', 'calfraises', 'armcircles', 'marching', 'sidebends'];
      pool = pool.filter(ex => focusResetIds.includes(ex.id));
    }

    return pool;
  };

  // Helper to pick exercises weighted by favorites
  const pickExercisesForStyle = (
    styleId: WorkoutStyleId,
    count: number,
    favList: string[]
  ): Exercise[] => {
    const pool = getValidPoolForStyle(styleId);

    if (pool.length <= count) {
      return [...pool];
    }

    const selected: Exercise[] = [];
    const remaining = [...pool];

    while (selected.length < count && remaining.length > 0) {
      const weightedPool: Exercise[] = [];
      remaining.forEach(ex => {
        const weight = favList.includes(ex.id) ? 3 : 1;
        for (let i = 0; i < weight; i++) {
          weightedPool.push(ex);
        }
      });

      const randomIndex = Math.floor(Math.random() * weightedPool.length);
      const picked = weightedPool[randomIndex];

      selected.push(picked);
      const remIdx = remaining.findIndex(ex => ex.id === picked.id);
      if (remIdx !== -1) {
        remaining.splice(remIdx, 1);
      }
    }

    return selected;
  };

  // Start round with chosen style and interval
  const handleSelectStyle = (styleDef: WorkoutStyleDef, intervalChoice?: IntervalOption) => {
    setPendingFocusResetStyle(null);
    const chosenInterval = intervalChoice !== undefined ? intervalChoice : styleDef.defaultInterval;

    setSelectedStyle(styleDef.id);
    setSelectedInterval(chosenInterval);

    const maxCap = getMaxRoundsForStyle(styleDef.id);
    setMaxRoundsAllowed(maxCap);
    setTargetRounds(1);
    setCurrentRound(1);
    setCompletedRounds(0);
    setIsTakingBreak(false);
    setShowNextRoundChoice(false);

    const initialExercises = pickExercisesForStyle(styleDef.id, styleDef.exerciseCount, favorites);
    setSelectedExercises(initialExercises);
    setAllCompletedExercises(initialExercises);

    setTimerStarted(false);
    setTimerPaused(false);
    setIsTimeUp(false);
    setShowReflectionCheckIn(false);
    setSelectedFeelings([]);
    setReflectionText('');

    if (typeof chosenInterval === 'number') {
      setSecondsRemaining(chosenInterval * 60);
    } else {
      setSecondsRemaining(0);
    }
  };

  // Re-roll a single exercise slot without duplicating currently selected ones
  const handleRerollExercise = (index: number) => {
    if (!selectedStyle) return;
    const validPool = getValidPoolForStyle(selectedStyle);
    const currentIds = selectedExercises.map(ex => ex.id);
    const available = validPool.filter(ex => !currentIds.includes(ex.id));

    if (available.length === 0) return;

    const weightedList: Exercise[] = [];
    available.forEach(ex => {
      const weight = favorites.includes(ex.id) ? 3 : 1;
      for (let i = 0; i < weight; i++) {
        weightedList.push(ex);
      }
    });

    const picked = weightedList[Math.floor(Math.random() * weightedList.length)];
    const updated = [...selectedExercises];
    updated[index] = picked;
    setSelectedExercises(updated);
    setAllCompletedExercises(prev => [...prev, picked]);
  };

  // Add another round for Go At Your Own Pace
  const handleAddAnotherRound = () => {
    if (!selectedStyle) return;
    const styleDef = WORKOUT_STYLES.find(s => s.id === selectedStyle);
    const count = styleDef ? styleDef.exerciseCount : 3;

    const nextExercises = pickExercisesForStyle(selectedStyle, count, favorites);
    setSelectedExercises(nextExercises);
    setAllCompletedExercises(prev => [...prev, ...nextExercises]);
  };

  // Handle completing a round in No Timer mode
  const handleCompleteNoTimerRound = () => {
    const nextCompleted = completedRounds + 1;
    setCompletedRounds(nextCompleted);

    if (selectedStyle === 'focus_reset' || selectedStyle === 'nervous_system_reset' || currentRound >= targetRounds) {
      setShowReflectionCheckIn(true);
    } else {
      setIsTakingBreak(true);
    }
  };

  // Start or resume timer
  const handleStartTimer = () => {
    if (typeof selectedInterval !== 'number') return;

    if (!timerStarted) {
      const durationSecs = secondsRemaining > 0 ? secondsRemaining : selectedInterval * 60;
      targetTimeRef.current = Date.now() + durationSecs * 1000;
      setTimerStarted(true);
      setTimerPaused(false);
      setIsTimeUp(false);
    } else if (timerPaused) {
      targetTimeRef.current = Date.now() + secondsRemaining * 1000;
      setTimerPaused(false);
    }
  };

  // Pause timer
  const handlePauseTimer = () => {
    setTimerPaused(true);
  };

  // Reset timer
  const handleResetTimer = () => {
    if (typeof selectedInterval === 'number') {
      setSecondsRemaining(selectedInterval * 60);
    }
    setTimerStarted(false);
    setTimerPaused(false);
    setIsTimeUp(false);
    targetTimeRef.current = null;
  };

  // Timer interval effect with timestamp calculation to prevent drift
  useEffect(() => {
    if (!timerStarted || timerPaused || isTimeUp) return;

    const intervalId = setInterval(() => {
      if (!targetTimeRef.current) return;
      const now = Date.now();
      const diffSecs = Math.max(0, Math.ceil((targetTimeRef.current - now) / 1000));

      setSecondsRemaining(diffSecs);

      if (diffSecs <= 0) {
        setIsTimeUp(true);
        setTimerStarted(false);
        setTimerPaused(false);
        targetTimeRef.current = null;

        const nextCompleted = completedRounds + 1;
        setCompletedRounds(nextCompleted);

        if (selectedStyle === 'focus_reset' || selectedStyle === 'nervous_system_reset' || currentRound >= targetRounds) {
          setShowReflectionCheckIn(true);
        } else {
          setIsTakingBreak(true);
        }
      }
    }, 250);

    return () => clearInterval(intervalId);
  }, [timerStarted, timerPaused, isTimeUp, currentRound, targetRounds, completedRounds, selectedStyle]);

  // Between-round action: Repeat same 3 exercises for next round
  const handleStartNextRoundRepeat = () => {
    setCurrentRound(prev => prev + 1);
    setIsTakingBreak(false);
    setShowNextRoundChoice(false);
    setTimerStarted(false);
    setTimerPaused(false);
    setIsTimeUp(false);

    if (typeof selectedInterval === 'number') {
      setSecondsRemaining(selectedInterval * 60);
    }
  };

  // Between-round action: Pick fresh 3 exercises for next round
  const handleStartNextRoundNewRandom = () => {
    if (!selectedStyle) return;
    const styleDef = WORKOUT_STYLES.find(s => s.id === selectedStyle);
    const count = styleDef ? styleDef.exerciseCount : 3;

    const freshExercises = pickExercisesForStyle(selectedStyle, count, favorites);
    setSelectedExercises(freshExercises);
    setAllCompletedExercises(prev => [...prev, ...freshExercises]);

    setCurrentRound(prev => prev + 1);
    setIsTakingBreak(false);
    setShowNextRoundChoice(false);
    setTimerStarted(false);
    setTimerPaused(false);
    setIsTimeUp(false);

    if (typeof selectedInterval === 'number') {
      setSecondsRemaining(selectedInterval * 60);
    }
  };

  // Finish session early from break
  const handleFinishSessionFromBreak = () => {
    setIsTakingBreak(false);
    setShowNextRoundChoice(false);
    setShowReflectionCheckIn(true);
  };

  // Open reflection check-in manually
  const handleOpenReflection = () => {
    setTimerStarted(false);
    setTimerPaused(false);
    setShowReflectionCheckIn(true);
  };

  // Save session log and reset to style selection screen
  const handleSaveSession = (includeReflection: boolean) => {
    const styleDef = WORKOUT_STYLES.find(s => s.id === selectedStyle);
    const styleTitle = styleDef ? styleDef.name : 'Workout Session';

    const roundsLogged = Math.max(1, completedRounds > 0 ? completedRounds : currentRound);
    const roundLabel = `${roundsLogged} round${roundsLogged > 1 ? 's' : ''}`;

    const sourceExercises = allCompletedExercises.length > 0 ? allCompletedExercises : selectedExercises;
    const uniqueIds = Array.from(new Set<string>(sourceExercises.map(ex => ex.id)));
    const uniqueLoggedExercises = uniqueIds.map(id => {
      const ex = EXERCISE_POOL.find(item => item.id === id);
      return {
        name: ex ? ex.name : id,
        unitLabel: ex ? ex.unitLabel : '',
        subOption: ex?.subOption,
      };
    });

    const newLog: WorkoutSessionLog = {
      id: 'workout-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toISOString(),
      interval: selectedInterval === 'none'
        ? `No timer (${roundLabel} - ${styleTitle})`
        : `${selectedInterval} min (${roundLabel} - ${styleTitle})`,
      exercises: uniqueLoggedExercises,
      feelings: includeReflection && selectedFeelings.length > 0 ? selectedFeelings : undefined,
      reflection: includeReflection && reflectionText.trim() ? reflectionText.trim() : undefined,
    };

    try {
      const existing = localStorage.getItem(LOCAL_STORAGE_WORKOUT_KEY);
      const parsed: WorkoutSessionLog[] = existing ? JSON.parse(existing) : [];
      parsed.unshift(newLog);
      localStorage.setItem(LOCAL_STORAGE_WORKOUT_KEY, JSON.stringify(parsed));
    } catch (err) {
      console.error('Failed to log workout session to localStorage', err);
    }

    handleResetToStyleSelection();
  };

  // Reset whole module back to style selection
  const handleResetToStyleSelection = () => {
    setSelectedStyle(null);
    setSelectedInterval(null);
    setSelectedExercises([]);
    setAllCompletedExercises([]);
    setPendingFocusResetStyle(null);
    setTimerStarted(false);
    setTimerPaused(false);
    setSecondsRemaining(0);
    setIsTimeUp(false);
    setTargetRounds(1);
    setCurrentRound(1);
    setCompletedRounds(0);
    setMaxRoundsAllowed(1);
    setIsTakingBreak(false);
    setShowNextRoundChoice(false);
    setShowReflectionCheckIn(false);
    setSelectedFeelings([]);
    setReflectionText('');
    targetTimeRef.current = null;
  };

  // Toggle feeling chip selection
  const toggleFeeling = (feeling: string) => {
    if (selectedFeelings.includes(feeling)) {
      setSelectedFeelings(selectedFeelings.filter(f => f !== feeling));
    } else {
      setSelectedFeelings([...selectedFeelings, feeling]);
    }
  };

  // Navigate to Data tab past sessions
  const handleViewPastSessions = () => {
    if (onNavigateToSettingsSubTab) {
      onNavigateToSettingsSubTab('data', 'workout_selector');
    } else {
      setShowInToolHistory(true);
    }
  };

  // Format seconds to MM:SS
  const formatTime = (totalSeconds: number): string => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const activeStyleDef = WORKOUT_STYLES.find(s => s.id === selectedStyle);

  return (
    <div className="space-y-6 max-w-2xl mx-auto" id="brief-workout-selector-module">

      {/* Header Banner */}
      <div className={`p-5 rounded-3xl border transition-all ${
        isNightActive
          ? 'bg-[#211917] border-[#342421] text-[#f4efe8]'
          : 'bg-[#f7f4ed] border-[#eae3d2] text-[#2c3e2b]'
      }`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-2xl shrink-0 ${
              isNightActive ? 'bg-[#2f221e] text-[#a8bba2]' : 'bg-[#e8efe6] text-[#486348]'
            }`}>
              <Activity size={22} />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold tracking-tight">Brief Workout Selector</h2>
              <p className="text-xs leading-relaxed opacity-85">
                Choose a movement approach that fits how you feel right now. Move through simple bodyweight exercises at your own comfortable pace.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Medical Disclaimer Banner */}
      <AnimatePresence>
        {showDisclaimer && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            className={`p-4 sm:p-5 rounded-2xl border space-y-3 overflow-hidden ${
              isNightActive
                ? 'bg-[#271d1a] border-[#3f2a24] text-[#f4efe8]'
                : 'bg-[#faf6f0] border-[#ede3d5] text-[#2c3e2b]'
            }`}
            id="medical-disclaimer-banner"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-xl ${isNightActive ? 'bg-[#3d2b24] text-[#e8c68a]' : 'bg-[#eee3d5] text-[#8c653a]'}`}>
                  <Info size={16} />
                </div>
                <h4 className="font-bold text-xs uppercase tracking-wider">
                  Important Safety & Movement Note
                </h4>
              </div>
              <button
                type="button"
                onClick={handleDismissDisclaimer}
                className={`p-1 rounded-lg transition-colors cursor-pointer ${
                  isNightActive ? 'text-[#a89284] hover:text-[#f4efe8]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                }`}
                title="Dismiss note"
                id="btn-dismiss-disclaimer-x"
              >
                <X size={16} />
              </button>
            </div>

            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#5c685b]'}`}>
              This tool offers general movement suggestions and isn't a substitute for medical advice. Please check with a healthcare provider before starting any new physical activity, especially if you have an injury, health condition, or are pregnant. Skip or modify anything that doesn't feel right for your body.
            </p>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleDismissDisclaimer}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isNightActive
                    ? 'bg-[#3d2b24] text-[#f4efe8] hover:bg-[#4d362e]'
                    : 'bg-[#8c6d52] text-white hover:bg-[#785c42] shadow-2xs'
                }`}
                id="btn-dismiss-disclaimer-gotit"
              >
                Got it
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-Tool Past Sessions View Overlay */}
      {showInToolHistory && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowInToolHistory(false)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                isNightActive ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4efe8]' : 'bg-[#f4efe8] border-[#edeae1] text-[#2c3e2b]'
              }`}
            >
              <ArrowLeft size={14} />
              <span>Back to Workout Selector</span>
            </button>
          </div>
          <WorkoutSelectorDataView isNightActive={isNightActive} />
        </motion.div>
      )}

      {/* Screen 1: Workout Style Selection */}
      {!showInToolHistory && selectedStyle === null && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="px-1 flex items-center justify-between gap-2">
            <div>
              <h3 className={`text-xs font-bold uppercase tracking-wider ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                Select a Workout Style
              </h3>
              <p className={`text-xs mt-0.5 ${
                isNightActive ? 'text-[#8c7a6e]' : 'text-[#8a9889]'
              }`}>
                Choose an approach based on your energy, time, or focus.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowDisclaimer(true)}
              className={`text-xs font-medium flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer border shrink-0 ${
                isNightActive
                  ? 'bg-[#251b19] border-[#382623] text-[#c2b2a3] hover:text-[#f4efe8] hover:bg-[#2e201d]'
                  : 'bg-[#f4efe8] border-[#edeae1] text-[#6b7a6a] hover:text-[#2c3e2b] hover:bg-[#eae3d5]'
              }`}
              id="btn-open-disclaimer-info"
              title="About this tool & safety info"
            >
              <Info size={13} />
              <span>About this tool</span>
            </button>
          </div>

          {/* Top 4 Duration & Pace Styles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {TOP_WORKOUT_STYLES.map((style) => {
              const StyleIcon = style.icon;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => handleSelectStyle(style)}
                  className={`p-4 sm:p-5 rounded-3xl border text-left transition-all cursor-pointer group flex flex-col justify-between hover:scale-[1.01] ${
                    isNightActive
                      ? 'bg-[#1e1412] border-[#2d1e1b] hover:bg-[#281a17] hover:border-[#422c27]'
                      : 'bg-white border-[#edeae1] hover:bg-[#fbf9f4] hover:border-[#dcd5c4] shadow-2xs'
                  }`}
                  id={`btn-style-${style.id}`}
                >
                  <div className="space-y-1.5 mb-2">
                    <div className="flex items-center justify-between w-full">
                      <span className={`font-bold text-sm ${
                        isNightActive ? 'text-[#f4efe8]' : 'text-[#2c3e2b]'
                      }`}>
                        {style.name}
                      </span>
                      <div className={`p-1.5 rounded-xl shrink-0 ${
                        isNightActive ? 'bg-[#2a1d1b] text-[#a89284]' : 'bg-[#f4f0e6] text-[#7e8c7d]'
                      }`}>
                        <StyleIcon size={16} />
                      </div>
                    </div>
                    <p className={`text-xs leading-relaxed ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#6b7a6a]'
                    }`}>
                      {style.shortDesc}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-dashed border-opacity-40">
                    <span className={`text-[11px] font-medium ${
                      isNightActive ? 'text-[#8c7a6e]' : 'text-[#8a9889]'
                    }`}>
                      {style.id === 'focus_reset'
                        ? '10 or 15 min • 2 exercises'
                        : style.defaultInterval === 'none'
                        ? 'Self-paced • 3 exercises'
                        : `${style.defaultInterval} min • ${style.exerciseCount} exercises`}
                    </span>
                    <span className={`text-[11px] font-bold ${
                      isNightActive ? 'text-[#a8cca4]' : 'text-[#486348]'
                    }`}>
                      Start →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Section Divider */}
          <div className="pt-2 pb-1 flex items-center gap-3">
            <div className={`h-px flex-1 ${isNightActive ? 'bg-[#382623]' : 'bg-[#edeae1]'}`} />
            <span className={`text-[11px] font-bold uppercase tracking-wider ${isNightActive ? 'text-[#8c7a6e]' : 'text-[#8a9889]'}`}>
              For a specific purpose
            </span>
            <div className={`h-px flex-1 ${isNightActive ? 'bg-[#382623]' : 'bg-[#edeae1]'}`} />
          </div>

          {/* Purpose-Based Styles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {PURPOSE_WORKOUT_STYLES.map((style) => {
              const StyleIcon = style.icon;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => handleSelectStyle(style)}
                  className={`p-4 sm:p-5 rounded-3xl border text-left transition-all cursor-pointer group flex flex-col justify-between hover:scale-[1.01] ${
                    isNightActive
                      ? 'bg-[#1e1412] border-[#2d1e1b] hover:bg-[#281a17] hover:border-[#422c27]'
                      : 'bg-white border-[#edeae1] hover:bg-[#fbf9f4] hover:border-[#dcd5c4] shadow-2xs'
                  }`}
                  id={`btn-style-${style.id}`}
                >
                  <div className="space-y-1.5 mb-2">
                    <div className="flex items-center justify-between w-full">
                      <span className={`font-bold text-sm ${
                        isNightActive ? 'text-[#f4efe8]' : 'text-[#2c3e2b]'
                      }`}>
                        {style.name}
                      </span>
                      <div className={`p-1.5 rounded-xl shrink-0 ${
                        isNightActive ? 'bg-[#2a1d1b] text-[#a89284]' : 'bg-[#f4f0e6] text-[#7e8c7d]'
                      }`}>
                        <StyleIcon size={16} />
                      </div>
                    </div>
                    <p className={`text-xs leading-relaxed ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#6b7a6a]'
                    }`}>
                      {style.shortDesc}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-dashed border-opacity-40">
                    <span className={`text-[11px] font-medium ${
                      isNightActive ? 'text-[#8c7a6e]' : 'text-[#8a9889]'
                    }`}>
                      {style.id === 'focus_reset'
                        ? '10 or 15 min • 2 exercises'
                        : style.defaultInterval === 'none'
                        ? 'Self-paced • 3 exercises'
                        : `${style.defaultInterval} min • ${style.exerciseCount} exercises`}
                    </span>
                    <span className={`text-[11px] font-bold ${
                      isNightActive ? 'text-[#a8cca4]' : 'text-[#486348]'
                    }`}>
                      Start →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Link to past sessions */}
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={handleViewPastSessions}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                isNightActive
                  ? 'bg-[#1e1412] border-[#2d1e1b] text-[#a89284] hover:text-[#f4efe8] hover:bg-[#281a17]'
                  : 'bg-white border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#fbf9f4] shadow-3xs'
              }`}
              id="btn-view-past-workout-sessions"
            >
              <History size={15} />
              <span>View past sessions</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Screen 2: Round & Exercises Display */}
      {!showInToolHistory && selectedStyle !== null && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Active Round Info Bar */}
          <div className="flex items-center justify-between px-1">
            <div>
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                {activeStyleDef?.name || 'Workout Session'}
              </span>
              <p className={`text-xs ${isNightActive ? 'text-[#f4efe8]' : 'text-[#2c3e2b]'}`}>
                {selectedInterval === 'none'
                  ? 'Self-paced round — move as many rounds as you like.'
                  : `${selectedInterval} Minute Round — move at your own comfortable rhythm.`}
              </p>

              {/* Focus Reset Duration Toggle */}
              {selectedStyle === 'focus_reset' && (
                <div className="flex items-center gap-2 pt-1.5">
                  <span className={`text-[11px] font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Timer Duration:
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedInterval(10);
                        setSecondsRemaining(10 * 60);
                        setTimerStarted(false);
                        setTimerPaused(false);
                        setIsTimeUp(false);
                      }}
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        selectedInterval === 10
                          ? 'bg-[#8c6d52] text-white shadow-2xs'
                          : isNightActive
                          ? 'bg-[#2a1d1b] border border-[#3a2825] text-[#a89284] hover:text-[#f4efe8]'
                          : 'bg-[#f4efe8] border border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b]'
                      }`}
                      id="btn-focus-reset-10m"
                    >
                      10 Min
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedInterval(15);
                        setSecondsRemaining(15 * 60);
                        setTimerStarted(false);
                        setTimerPaused(false);
                        setIsTimeUp(false);
                      }}
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        selectedInterval === 15
                          ? 'bg-[#8c6d52] text-white shadow-2xs'
                          : isNightActive
                          ? 'bg-[#2a1d1b] border border-[#3a2825] text-[#a89284] hover:text-[#f4efe8]'
                          : 'bg-[#f4efe8] border border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b]'
                      }`}
                      id="btn-focus-reset-15m"
                    >
                      15 Min
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleResetToStyleSelection}
              className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                isNightActive
                  ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4efe8] hover:bg-[#322320]'
                  : 'bg-[#f4efe8] border-[#edeae1] text-[#2c3e2b] hover:bg-[#eae3d5]'
              }`}
              id="btn-change-style"
            >
              Change Style
            </button>
          </div>

          {/* Target Round Selector Header (Only if style allows multi-round) */}
          {maxRoundsAllowed > 1 && (
            <div className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
              isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-white border-[#edeae1] shadow-2xs'
            }`}>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold ${isNightActive ? 'text-[#f4efe8]' : 'text-[#2c3e2b]'}`}>
                  Round {currentRound} of {targetRounds}
                </span>
                {completedRounds > 0 && (
                  <span className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${
                    isNightActive ? 'bg-[#2a1d1b] text-[#a8cca4]' : 'bg-[#eef5f0] text-[#486348]'
                  }`}>
                    {completedRounds} completed
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  Target Rounds:
                </span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: maxRoundsAllowed }, (_, i) => i + 1).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTargetRounds(r)}
                      disabled={r < currentRound}
                      className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        targetRounds === r
                          ? 'bg-[#8c6d52] text-white shadow-2xs'
                          : r < currentRound
                          ? 'opacity-30 cursor-not-allowed'
                          : isNightActive
                          ? 'bg-[#2a1d1b] border border-[#3a2825] text-[#a89284] hover:text-[#f4efe8]'
                          : 'bg-[#f4efe8] border border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b]'
                      }`}
                      id={`btn-target-round-${r}`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Between-Round Break Card */}
          {isTakingBreak && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-5 sm:p-6 rounded-3xl border space-y-4 ${
                isNightActive
                  ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8]'
                  : 'bg-white border-[#e0d9c8] text-[#2c3e2b] shadow-xs'
              }`}
              id="take-a-break-card"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-2xl shrink-0 ${
                  isNightActive ? 'bg-[#2d1e1b] text-[#e8c68a]' : 'bg-[#f4efe8] text-[#8c6d52]'
                }`}>
                  <Check size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base">
                    Take a Break — Round {currentRound} Complete!
                  </h3>
                  <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    {completedRounds} of {targetRounds} target rounds finished. Rest, catch your breath, or stretch.
                  </p>
                </div>
              </div>

              {!showNextRoundChoice ? (
                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNextRoundChoice(true)}
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-[#8c6d52] hover:bg-[#785b42] text-white transition-all cursor-pointer flex items-center justify-center gap-2"
                    id="btn-next-round-trigger"
                  >
                    <Play size={15} className="fill-current" />
                    <span>Next Round (Round {currentRound + 1})</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFinishSessionFromBreak}
                    className={`w-full sm:w-auto py-3 px-5 rounded-xl font-bold text-xs border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isNightActive
                        ? 'bg-[#2a1d1b] border-[#3a2825] text-[#d0c0b4] hover:bg-[#322320]'
                        : 'bg-[#f4efe8] border-[#edeae1] text-[#5a6a59] hover:bg-[#eae3d5]'
                    }`}
                    id="btn-finish-from-break"
                  >
                    <Check size={15} />
                    <span>Finish Session</span>
                  </button>
                </div>
              ) : (
                <div className={`p-4 rounded-2xl border space-y-3 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#fbf9f4] border-[#ede8db]'
                }`}>
                  <p className="font-bold text-xs">
                    How would you like to move for Round {currentRound + 1}?
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleStartNextRoundRepeat}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isNightActive
                          ? 'bg-[#1e1412] border-[#3a2825] hover:bg-[#2d1e1b]'
                          : 'bg-white border-[#edeae1] hover:bg-[#f4efe8]'
                      }`}
                      id="btn-repeat-exercises"
                    >
                      <span className="font-bold text-xs">Repeat These {selectedExercises.length}</span>
                      <span className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                        Keep the same exercises from this round
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleStartNextRoundNewRandom}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isNightActive
                          ? 'bg-[#1e1412] border-[#3a2825] hover:bg-[#2d1e1b]'
                          : 'bg-white border-[#edeae1] hover:bg-[#f4efe8]'
                      }`}
                      id="btn-new-random-exercises"
                    >
                      <span className="font-bold text-xs">New Random {selectedExercises.length}</span>
                      <span className={`text-[11px] ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                        Pull fresh random movements from pool
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowNextRoundChoice(false)}
                    className={`text-xs underline font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}
                    id="btn-cancel-next-round-choice"
                  >
                    Back to break options
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Expanded Description specifically for Nervous System Reset */}
          {selectedStyle === 'nervous_system_reset' && activeStyleDef?.expandedDesc && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 sm:p-5 rounded-2xl border space-y-1.5 ${
                isNightActive
                  ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]'
                  : 'bg-[#fbf9f4] border-[#ede8db] text-[#2c3e2b]'
              }`}
              id="nervous-system-reset-expanded-desc"
            >
              <div className="flex items-center gap-2 text-[#8c6d52]">
                <Flame size={16} />
                <h4 className="font-bold text-xs uppercase tracking-wider">
                  About Nervous System Reset
                </h4>
              </div>
              <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#5a6a59]'}`}>
                {activeStyleDef.expandedDesc}
              </p>
            </motion.div>
          )}

          {/* Time's Up Soft End Banner */}
          {isTimeUp && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-4 rounded-2xl border flex items-center gap-3 ${
                isNightActive
                  ? 'bg-[#23201a] border-[#3d362a] text-[#f4e8c6]'
                  : 'bg-[#fbf7f0] border-[#ebdcc8] text-[#5c4938]'
              }`}
              id="times-up-banner"
            >
              <div className={`p-2 rounded-xl shrink-0 ${
                isNightActive ? 'bg-[#332b20] text-[#e8c68a]' : 'bg-[#f2e6d5] text-[#8c6d52]'
              }`}>
                <Check size={18} />
              </div>
              <div className="space-y-0.5">
                <p className="font-bold text-xs sm:text-sm">Time's up</p>
                <p className="text-xs opacity-90">
                  Feel free to pause here, take a breath, and rest whenever you're ready.
                </p>
              </div>
            </motion.div>
          )}

          {/* Exercises List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className={`text-xs font-bold uppercase tracking-wider ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                {selectedExercises.length} Bodyweight Movements
              </span>
              <span className={`text-[11px] ${
                isNightActive ? 'text-[#8c7a6e]' : 'text-[#8a9889]'
              }`}>
                Tap <RefreshCw size={11} className="inline mx-0.5" /> to swap
              </span>
            </div>

            <div className="space-y-2.5">
              {selectedExercises.map((exercise, index) => {
                const isFav = favorites.includes(exercise.id);
                return (
                  <div
                    key={`${exercise.id}-${index}`}
                    className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                      isNightActive
                        ? 'bg-[#1e1412] border-[#2d1e1b] text-[#f4efe8]'
                        : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-2xs'
                    }`}
                    id={`exercise-card-${index}`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Heart Favorite Button */}
                        <button
                          type="button"
                          onClick={() => toggleFavorite(exercise.id)}
                          className={`p-1 rounded-lg transition-colors cursor-pointer ${
                            isFav
                              ? 'text-red-500 hover:text-red-600'
                              : isNightActive
                              ? 'text-[#8c7a6e] hover:text-red-400'
                              : 'text-[#a0ac9f] hover:text-red-500'
                          }`}
                          title={isFav ? "Remove from favorites" : "Favorite exercise"}
                          id={`btn-favorite-${exercise.id}`}
                        >
                          <Heart size={16} className={isFav ? "fill-current" : ""} />
                        </button>

                        <span className="font-bold text-sm sm:text-base">
                          {selectedStyle === 'focus_reset' && exercise.id === 'lunges'
                            ? 'Standing lunges'
                            : exercise.name}
                        </span>

                        {/* Intensity Badge */}
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold capitalize ${
                          exercise.intensity === 'high'
                            ? isNightActive ? 'bg-[#3d221e] text-[#f4a090]' : 'bg-[#fdf0ed] text-[#b84233]'
                            : exercise.intensity === 'moderate'
                            ? isNightActive ? 'bg-[#382b1c] text-[#f2c882]' : 'bg-[#fff8ea] text-[#91671f]'
                            : isNightActive ? 'bg-[#212f20] text-[#a2d4a0]' : 'bg-[#eef7ee] text-[#346933]'
                        }`}>
                          {exercise.intensity}
                        </span>

                        {/* Unit Label Badge */}
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          isNightActive
                            ? 'bg-[#2f221e] text-[#a8cca4]'
                            : 'bg-[#eef5f0] text-[#486348]'
                        }`}>
                          {exercise.unitLabel}
                        </span>

                        {exercise.subOption && (selectedStyle !== 'focus_reset' || exercise.id !== 'calfraises') && (
                          <span className={`text-xs font-normal px-2 py-0.5 rounded-full ${
                            isNightActive
                              ? 'bg-[#2a1d1b] text-[#c2b2a3]'
                              : 'bg-[#f4efe8] text-[#7e8c7d]'
                          }`}>
                            {selectedStyle === 'focus_reset' && exercise.id === 'lunges'
                              ? 'stationary/split-stance, no forward step needed'
                              : exercise.subOption}
                          </span>
                        )}

                        {/* Mini-Timer for Time-Based Exercises */}
                        {exercise.unitType === 'time' && (
                          <ExerciseMiniTimer
                            exercise={exercise}
                            isNightActive={isNightActive}
                            index={index}
                          />
                        )}
                      </div>

                      {exercise.guidance && (
                        <p className={`text-xs leading-relaxed ${
                          isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                        }`}>
                          {exercise.guidance}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRerollExercise(index)}
                      className={`p-2 rounded-xl border shrink-0 transition-all cursor-pointer flex items-center gap-1 text-xs font-medium ${
                        isNightActive
                          ? 'bg-[#2a1d1b] border-[#3a2825] text-[#c2b2a3] hover:bg-[#352422] hover:text-[#f4efe8]'
                          : 'bg-[#f9f7f2] border-[#edeae1] text-[#7e8c7d] hover:bg-[#eae3d5] hover:text-[#2c3e2b]'
                      }`}
                      title="Swap for a different exercise"
                      id={`btn-reroll-exercise-${index}`}
                    >
                      <RefreshCw size={14} />
                      <span className="hidden sm:inline">Swap</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timer Control Section (Only if timed interval chosen) */}
          {typeof selectedInterval === 'number' && (
            <div className={`p-5 rounded-2xl border space-y-4 ${
              isNightActive
                ? 'bg-[#1b1211] border-[#2d1e1b]'
                : 'bg-[#fbf9f5] border-[#edeae1]'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={18} className={isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'} />
                  <span className={`font-bold text-xs uppercase tracking-wider ${
                    isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                  }`}>
                    Interval Clock ({selectedInterval} min)
                  </span>
                </div>

                <div className={`font-mono text-2xl font-bold tracking-tight ${
                  isTimeUp
                    ? isNightActive ? 'text-[#e8c68a]' : 'text-[#8c6d52]'
                    : isNightActive ? 'text-[#f4efe8]' : 'text-[#2c3e2b]'
                }`}>
                  {formatTime(secondsRemaining)}
                </div>
              </div>

              {/* Timer Buttons */}
              <div className="flex items-center gap-2 flex-wrap pt-1">
                {!timerStarted && !isTimeUp && (
                  <button
                    type="button"
                    onClick={handleStartTimer}
                    className="flex-1 min-w-[140px] px-4 py-2.5 rounded-xl font-bold text-xs bg-[#8c6d52] hover:bg-[#785b42] text-white transition-all cursor-pointer flex items-center justify-center gap-2"
                    id="btn-start-timer"
                  >
                    <Play size={15} className="fill-current" />
                    <span>Start Timer</span>
                  </button>
                )}

                {timerStarted && !timerPaused && (
                  <button
                    type="button"
                    onClick={handlePauseTimer}
                    className={`flex-1 min-w-[120px] px-4 py-2.5 rounded-xl font-bold text-xs border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      isNightActive
                        ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4efe8] hover:bg-[#322320]'
                        : 'bg-[#f4efe8] border-[#edeae1] text-[#2c3e2b] hover:bg-[#eae3d5]'
                    }`}
                    id="btn-pause-timer"
                  >
                    <Pause size={15} />
                    <span>Pause</span>
                  </button>
                )}

                {timerStarted && timerPaused && (
                  <button
                    type="button"
                    onClick={handleStartTimer}
                    className="flex-1 min-w-[120px] px-4 py-2.5 rounded-xl font-bold text-xs bg-[#8c6d52] hover:bg-[#785b42] text-white transition-all cursor-pointer flex items-center justify-center gap-2"
                    id="btn-resume-timer"
                  >
                    <Play size={15} className="fill-current" />
                    <span>Resume</span>
                  </button>
                )}

                {(timerStarted || timerPaused || isTimeUp) && (
                  <button
                    type="button"
                    onClick={handleResetTimer}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                      isNightActive
                        ? 'bg-[#2a1d1b] border-[#3a2825] text-[#a89284] hover:text-[#f4efe8]'
                        : 'bg-[#f4efe8] border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                    id="btn-reset-timer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset Clock</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Actions Bar for Go At Your Own Pace / Timed rounds Finish & Reflect */}
          {!showReflectionCheckIn && !isTakingBreak && (
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 justify-end">
              {/* Go At Your Own Pace "Complete Round" button */}
              {selectedInterval === 'none' && currentRound < targetRounds && (
                <button
                  type="button"
                  onClick={handleCompleteNoTimerRound}
                  className={`w-full sm:w-auto px-5 py-3 rounded-xl font-bold text-xs border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    isNightActive
                      ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4efe8] hover:bg-[#342421]'
                      : 'bg-[#f4efe8] border-[#edeae1] text-[#2c3e2b] hover:bg-[#eae3d5]'
                  }`}
                  id="btn-complete-no-timer-round"
                >
                  <Check size={15} />
                  <span>Complete Round {currentRound}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenReflection}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs bg-[#8c6d52] hover:bg-[#785b42] text-white transition-all cursor-pointer flex items-center justify-center gap-2"
                id="btn-finish-workout"
              >
                <Check size={16} />
                <span>Finish & Reflect</span>
              </button>
            </div>
          )}
          {/* Reflection Check-In Form */}
          {showReflectionCheckIn && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`p-5 rounded-3xl border space-y-4 ${
                  isNightActive
                    ? 'bg-[#1e1412] border-[#2d1e1b] text-[#f4efe8]'
                    : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-2xs'
                }`}
                id="reflection-checkin-card"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Heart size={18} className="text-[#8c6d52]" />
                    <h3 className="font-bold text-sm sm:text-base">How do you feel?</h3>
                  </div>
                  <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Tap any words that resonate, or leave a note. Feel free to skip — logging your movement is always optional.
                  </p>
                </div>

                {/* Feeling word chips */}
                <div className="flex flex-wrap gap-2">
                  {FEELING_OPTIONS.map((feeling) => {
                    const isSelected = selectedFeelings.includes(feeling);
                    return (
                      <button
                        key={feeling}
                        type="button"
                        onClick={() => toggleFeeling(feeling)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#8c6d52] border-[#8c6d52] text-white shadow-2xs'
                            : isNightActive
                            ? 'bg-[#2a1d1b] border-[#3a2825] text-[#a89284] hover:text-[#f4efe8]'
                            : 'bg-[#f8f6f0] border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b]'
                        }`}
                        id={`btn-feeling-${feeling.toLowerCase()}`}
                      >
                        {feeling}
                      </button>
                    );
                  })}
                </div>

                {/* Optional open text area */}
                <div className="space-y-1">
                  <textarea
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="Add any thoughts or notes (optional)..."
                    rows={2}
                    className={`w-full p-3 rounded-2xl text-xs border transition-colors outline-hidden resize-none ${
                      isNightActive
                        ? 'bg-[#251816] border-[#342421] text-[#f4efe8] placeholder-[#7a6b62] focus:border-[#523832]'
                        : 'bg-[#fbf9f5] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0ac9f] focus:border-[#dcd5c4]'
                    }`}
                  />
                </div>

                {/* Equal Visual Weight Action Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSaveSession(false)}
                    className={`py-3 px-4 rounded-xl font-bold text-xs border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isNightActive
                        ? 'bg-[#2a1d1b] border-[#3a2825] text-[#d0c0b4] hover:bg-[#322320] hover:text-[#f4efe8]'
                        : 'bg-[#f4efe8] border-[#edeae1] text-[#5a6a59] hover:bg-[#eae3d5] hover:text-[#2c3e2b]'
                    }`}
                    id="btn-skip-reflection"
                  >
                    <span>Skip</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveSession(true)}
                    className="py-3 px-4 rounded-xl font-bold text-xs bg-[#8c6d52] hover:bg-[#785b42] text-white transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    id="btn-save-reflection"
                  >
                    <Check size={15} />
                    <span>Save Reflection</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}

        </motion.div>
      )}

    </div>
  );
}
