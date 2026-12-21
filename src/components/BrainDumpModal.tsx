import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sparkles, Brain, Info, Star, Trash2, Flame, Shield, Wind, Heart, Smile, ArrowLeft, Check, CheckCircle2, Droplets, Cloud, RefreshCw, X } from 'lucide-react';
import { AppTone, NighttimeNote } from '../types';

interface BrainDumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  appTone: AppTone;
  isNightActive: boolean;
  onSaveNote: (text: string, mode: 'general' | 'nighttime' | 'nightmare', feeling?: string, releaseMethod?: string, destination?: 'open_loops' | 'not_now', themes?: string[]) => void;
  recentNotes: NighttimeNote[];
  onClearNotes: () => void;
  onDeleteSingleNote?: (id: string) => void;
  onSortExistingNote?: (id: string, destination: 'open_loops' | 'not_now') => void;
  initialMode?: 'general' | 'nighttime' | 'nightmare';
  onModeChange: (mode: 'general' | 'nighttime' | 'nightmare') => void;
  onNavigateToSettingsSubTab?: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info', dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips') => void;
  onNavigateToOpenTabs?: () => void;
}

const NIGHTMARE_THEME_OPTIONS = [
  'Being Chased',
  'Falling',
  'Loss / Death',
  'Being Trapped',
  'Failure / Exposure',
  'Loved Ones in Danger',
  'Recurring / Familiar',
  'Other'
];

const COPY = {
  general: {
    title: 'General Brain Dump',
    description: 'Feeling overloaded or distracted? Spill everything in your head onto this raw canvas. No structure, no rules, no formatting. Just get it out so you can focus.',
    placeholder: 'Scribble what is bothering you, what tasks are floating around, or random ideas. Clear your working memory...',
    btnText: 'Store & Clear My Mind ✓'
  },
  nighttime: {
    title: 'Bedtime Mind-Clearing Notes',
    description: 'Clear your mind before bed. Write down lingering thoughts, plans, or worries, then sort them so your brain can rest peacefully.',
    placeholder: 'Write what is on your mind tonight (e.g. tasks for tomorrow, lingering thoughts, worries)...',
    btnText: 'Sort Note...'
  },
  nightmare: {
    title: 'Nightmare Release Ritual',
    description: 'Woke up from a bad dream or trapped in a loop of panic? Write down the nightmare in short form. Once written, we will visually release it into the atmosphere to render it powerless.',
    placeholder: 'Describe the nightmare or heavy fear in a short sentence or two (e.g., "Chased by something in the dark"). Get the visual out of your brain...',
    btnText: 'Release Nightmare into the Cosmos'
  }
};

export default function BrainDumpModal({
  isOpen,
  onClose,
  appTone,
  isNightActive,
  onSaveNote,
  recentNotes,
  onClearNotes,
  onDeleteSingleNote,
  onSortExistingNote,
  initialMode = 'general',
  onModeChange,
  onNavigateToSettingsSubTab,
  onNavigateToOpenTabs
}: BrainDumpModalProps) {
  const [mode, setMode] = useState<'general' | 'nighttime' | 'nightmare'>(initialMode);
  const [text, setText] = useState('');

  // Nightmare Release States
  const [nightmareFeeling, setNightmareFeeling] = useState<string>('Dread');
  const [selectedNightmareThemes, setSelectedNightmareThemes] = useState<string[]>([]);
  const [releaseMethod, setReleaseMethod] = useState<'stardust' | 'waves' | 'fire' | 'breath'>('stardust');
  const [isReleasing, setIsReleasing] = useState(false);
  const [releaseStep, setReleaseStep] = useState(1);
  const [isReleaseDone, setIsReleaseDone] = useState(false);
  const [optInSaveChoice, setOptInSaveChoice] = useState<'prompt' | 'saved' | 'discarded'>('prompt');

  // Guided Breathing Exit States (Box Breathing: Inhale 4s -> Hold 4s -> Exhale 4s)
  const [isBreathingExit, setIsBreathingExit] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathCount, setBreathCount] = useState(1);
  const [breathCycle, setBreathCycle] = useState(1);

  // Update internal mode state if prop changes
  useEffect(() => {
    setMode(initialMode);
    if (initialMode !== mode) {
      setText('');
      resetNightmareStates();
    }
  }, [initialMode]);

  const resetNightmareStates = () => {
    setIsReleasing(false);
    setReleaseStep(1);
    setIsReleaseDone(false);
    setOptInSaveChoice('prompt');
    setSelectedNightmareThemes([]);
    setIsBreathingExit(false);
    setBreathPhase('inhale');
    setBreathCount(1);
    setBreathCycle(1);
  };

  const handleModeToggle = (newMode: 'general' | 'nighttime' | 'nightmare') => {
    setMode(newMode);
    onModeChange(newMode);
    setText('');
    resetNightmareStates();
  };

  // Timer sequence for the Nightmare Release Ritual
  useEffect(() => {
    let timer1: NodeJS.Timeout;
    let timer2: NodeJS.Timeout;
    let timer3: NodeJS.Timeout;

    if (isReleasing && !isReleaseDone) {
      setReleaseStep(1);

      timer1 = setTimeout(() => {
        setReleaseStep(2);
      }, 2200);

      timer2 = setTimeout(() => {
        setReleaseStep(3);
      }, 4600);

      timer3 = setTimeout(() => {
        setReleaseStep(4);
        setIsReleaseDone(true);
      }, 7200);
    }

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isReleasing, isReleaseDone]);

  // Guided Box Breathing Timer Effect for Nightmare Exit (Inhale 4s -> Hold 4s -> Exhale 4s)
  useEffect(() => {
    if (!isBreathingExit) return;

    const interval = setInterval(() => {
      setBreathCount((prevCount) => {
        if (prevCount < 4) {
          return prevCount + 1;
        } else {
          // Reached count 4 in current phase, transition to next phase
          setBreathPhase((prevPhase) => {
            if (prevPhase === 'inhale') {
              return 'hold';
            } else if (prevPhase === 'hold') {
              return 'exhale';
            } else {
              // prevPhase === 'exhale', cycle completed
              setBreathCycle((prevCycle) => {
                if (prevCycle < 2) {
                  return prevCycle + 1;
                } else {
                  // Completed 2 full box cycles! Auto-close modal
                  clearInterval(interval);
                  onClose();
                  resetNightmareStates();
                  setText('');
                  return prevCycle;
                }
              });
              return 'inhale';
            }
          });
          return 1;
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isBreathingExit, onClose]);

  const handleSave = () => {
    if (!text.trim()) return;
    onSaveNote(text.trim(), mode);
    setText('');
  };

  const handleStartRelease = () => {
    if (!text.trim()) return;
    // Opt-in saving: DO NOT auto-save immediately. Trigger visual release ritual first.
    setIsReleasing(true);
    setReleaseStep(1);
    setIsReleaseDone(false);
    setOptInSaveChoice('prompt');
  };

  if (!isOpen) return null;

  const currentCopy = COPY[mode];
  const isNightTheme = isNightActive || mode === 'nightmare';

  // Render a specific icon/color theme based on selected release method
  const getReleaseMethodMeta = () => {
    switch (releaseMethod) {
      case 'fire':
        return {
          color: 'text-[#e76f51]',
          bg: 'bg-[#fff4f0]',
          label: 'Cleansing Fire',
          particlesColor: 'bg-[#e76f51]',
          glow: 'from-[#2d0e0b] via-[#1f0907] to-[#120403]',
          accentBorder: 'border-[#e76f51]'
        };
      case 'waves':
        return {
          color: 'text-[#3a86c8]',
          bg: 'bg-[#e8f1f5]',
          label: 'Ocean Waves',
          particlesColor: 'bg-[#3a86c8]',
          glow: 'from-[#0d2338] via-[#061321] to-[#040d17]',
          accentBorder: 'border-[#3a86c8]'
        };
      case 'breath':
        return {
          color: 'text-[#8ba88f]',
          bg: 'bg-[#e6ede8]',
          label: 'Deep Breath',
          particlesColor: 'bg-[#8ba88f]',
          glow: 'from-[#13281c] via-[#0a1912] to-[#06100b]',
          accentBorder: 'border-[#8ba88f]'
        };
      case 'stardust':
      default:
        return {
          color: 'text-[#e9c46a]',
          bg: 'bg-[#fffdf0]',
          label: 'Cosmic Stardust',
          particlesColor: 'bg-[#e9c46a]',
          glow: 'from-[#1f0f35] via-[#0f081d] to-[#090412]',
          accentBorder: 'border-[#e9c46a]'
        };
    }
  };

  const methodMeta = getReleaseMethodMeta();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none"
        id="brain-dump-modal-overlay"
      >
        <motion.div
          initial={{ scale: 0.95, y: 15 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 15 }}
          className={`w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-[32px] border shadow-2xl p-5 sm:p-7 space-y-5 relative transition-all duration-500 ${
            isNightTheme
              ? (mode === 'nightmare' ? 'bg-[#150d12] border-[#523832] text-[#fceee0]' : 'bg-[#1c1210] border-[#523832] text-[#fceee0]')
              : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
          }`}
          id="brain-dump-modal-content"
        >
          {/* Decorative glowing background blob */}
          <div className={`absolute -right-12 -top-12 w-36 h-36 rounded-full filter blur-3xl opacity-20 transition-all duration-500 ${
            mode === 'nightmare' ? 'bg-[#e76f51]' : (mode === 'nighttime' ? 'bg-[#7d5bb5]' : 'bg-[#e76f51]')
          }`} />

          {/* Modal Header */}
          <div className={`flex items-center justify-between border-b pb-3 transition-colors ${
            isNightTheme ? 'border-[#523832]' : 'border-[#edeae1]'
          }`}>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className={`p-1.5 -ml-1 rounded-xl transition-colors ${
                  isNightTheme ? 'text-[#fceee0] hover:text-white hover:bg-[#2d1e1b]' : 'text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]'
                } cursor-pointer flex items-center gap-1`}
                title="Back"
                id="btn-back-brain-dump"
              >
                <ArrowLeft size={18} />
              </button>
              <div className="flex items-center gap-2">
                {mode === 'nightmare' ? (
                  <Flame className="text-[#e76f51]" size={20} />
                ) : mode === 'nighttime' ? (
                  <Moon className="text-[#c27052]" size={20} />
                ) : (
                  <Brain className="text-[#8ba88f]" size={20} />
                )}
                <h3 className={`font-extrabold text-base transition-colors ${
                  isNightTheme ? 'text-[#fceee0]' : 'text-[#2c3e2b]'
                }`}>
                  {mode === 'nightmare' ? 'Nightmare Release Ritual' : 'Brain Dump'}
                </h3>
              </div>
            </div>
          </div>

          {/* Mode Choice Segmented Toggle (Disabled during an active release) */}
          {!isReleasing && (
            <div className={`p-1 rounded-2xl flex items-center justify-between gap-1 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
              isNightTheme ? 'bg-[#120a08] border border-[#523832]' : 'bg-[#ede9dc] border border-[#e2dccb]'
            }`}>
              <button
                type="button"
                onClick={() => handleModeToggle('general')}
                className={`flex-1 py-2 px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap shrink-0 min-w-max sm:min-w-0 ${
                  mode === 'general'
                    ? 'bg-[#8ba88f] text-white shadow-3xs'
                    : (isNightTheme ? 'text-[#fceee0] hover:text-white hover:bg-[#221614]' : 'text-[#5a6a59] hover:text-[#2c3e2b] hover:bg-[#f6f4ed]')
                }`}
                id="btn-toggle-dump-general"
              >
                <Brain size={13} className="shrink-0" />
                <span>General<span className="hidden sm:inline"> Dump</span></span>
              </button>
              <button
                type="button"
                onClick={() => handleModeToggle('nighttime')}
                className={`flex-1 py-2 px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap shrink-0 min-w-max sm:min-w-0 ${
                  mode === 'nighttime'
                    ? 'bg-[#7d5bb5] text-white shadow-3xs'
                    : (isNightTheme ? 'text-[#fceee0] hover:text-white hover:bg-[#221614]' : 'text-[#5a6a59] hover:text-[#2c3e2b] hover:bg-[#f6f4ed]')
                }`}
                id="btn-toggle-dump-nighttime"
              >
                <Moon size={13} className="shrink-0" />
                <span>Nighttime<span className="hidden sm:inline"> Notes</span></span>
              </button>
              <button
                type="button"
                onClick={() => handleModeToggle('nightmare')}
                className={`flex-1 py-2 px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap shrink-0 min-w-max sm:min-w-0 ${
                  mode === 'nightmare'
                    ? 'bg-[#e76f51] text-white shadow-3xs'
                    : (isNightTheme ? 'text-[#fceee0] hover:text-white hover:bg-[#221614]' : 'text-[#5a6a59] hover:text-[#2c3e2b] hover:bg-[#f6f4ed]')
                }`}
                id="btn-toggle-dump-nightmare"
              >
                <Flame size={13} className="shrink-0" />
                <span>Nightmare<span className="hidden sm:inline"> Release</span></span>
              </button>
            </div>
          )}

          {/* --- ACTIVE NIGHTMARE RELEASING VIEW --- */}
          {isReleasing ? (
            <div className={`space-y-6 py-4 px-4 text-center relative min-h-[360px] flex flex-col justify-between rounded-3xl overflow-hidden border ${methodMeta.accentBorder} bg-gradient-to-b ${methodMeta.glow}`} id="nightmare-active-release-flow">
              
              {/* --- CUSTOM VISUAL RELEASE ANIMATIONS FOR EACH METHOD --- */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                {/* 1. COSMIC STARDUST ANIMATION */}
                {releaseMethod === 'stardust' && (
                  <>
                    {[...Array(20)].map((_, i) => (
                      <motion.div
                        key={`stardust-${i}`}
                        className="absolute rounded-full bg-gradient-to-r from-[#f4e2c6] to-[#e9c46a] shadow-[0_0_8px_#e9c46a]"
                        style={{
                          width: i % 3 === 0 ? '6px' : '3.5px',
                          height: i % 3 === 0 ? '6px' : '3.5px',
                          bottom: '5%',
                          left: `${5 + (i * 4.8)}%`,
                        }}
                        animate={{
                          y: [-10, -280],
                          x: [0, (i % 2 === 0 ? 45 : -45), (i % 3 === 0 ? -20 : 30)],
                          opacity: [0, 0.9, 0],
                          scale: [0.4, 1.4, 0.2],
                          rotate: [0, 360]
                        }}
                        transition={{
                          duration: 3.2 + (i % 4) * 0.4,
                          repeat: Infinity,
                          delay: i * 0.12,
                        }}
                      />
                    ))}
                    <motion.div
                      animate={{ rotate: 360, scale: [0.9, 1.1, 0.9] }}
                      transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                      className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-gradient-to-br from-[#e9c46a]/20 via-[#c27052]/10 to-transparent filter blur-2xl"
                    />
                  </>
                )}

                {/* 2. OCEAN WAVES ANIMATION */}
                {releaseMethod === 'waves' && (
                  <>
                    <motion.div
                      className="absolute bottom-0 inset-x-0 h-32 opacity-30"
                      animate={{ x: ['-20%', '0%', '-20%'] }}
                      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <svg viewBox="0 0 500 150" preserveAspectRatio="none" className="w-full h-full fill-[#3a86c8]">
                        <path d="M0,40 C150,90 350,-20 500,40 L500,150 L0,150 Z" />
                      </svg>
                    </motion.div>
                    <motion.div
                      className="absolute bottom-0 inset-x-0 h-24 opacity-40"
                      animate={{ x: ['0%', '-25%', '0%'] }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <svg viewBox="0 0 500 150" preserveAspectRatio="none" className="w-full h-full fill-[#7ec8f2]">
                        <path d="M0,60 C200,10 300,80 500,30 L500,150 L0,150 Z" />
                      </svg>
                    </motion.div>
                    {[...Array(14)].map((_, i) => (
                      <motion.div
                        key={`wave-bubble-${i}`}
                        className="absolute rounded-full bg-[#7ec8f2]/60 border border-white/40"
                        style={{
                          width: `${4 + (i % 4) * 2}px`,
                          height: `${4 + (i % 4) * 2}px`,
                          bottom: '10%',
                          left: `${8 + i * 6.5}%`,
                        }}
                        animate={{
                          y: [-10, -220],
                          x: [0, (i % 2 === 0 ? 25 : -25)],
                          opacity: [0, 0.8, 0],
                          scale: [0.5, 1.2, 0.3]
                        }}
                        transition={{
                          duration: 3 + (i % 3),
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      />
                    ))}
                  </>
                )}

                {/* 3. CLEANSING FIRE ANIMATION */}
                {releaseMethod === 'fire' && (
                  <>
                    <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#e76f51]/30 via-[#f28e79]/10 to-transparent filter blur-md" />
                    {[...Array(18)].map((_, i) => (
                      <motion.div
                        key={`fire-spark-${i}`}
                        className="absolute rounded-full bg-gradient-to-t from-[#e76f51] to-[#ffb380] shadow-[0_0_10px_#e76f51]"
                        style={{
                          width: `${3 + (i % 3) * 2}px`,
                          height: `${3 + (i % 3) * 2}px`,
                          bottom: '5%',
                          left: `${6 + i * 5}%`,
                        }}
                        animate={{
                          y: [-10, -260],
                          x: [0, (i % 2 === 0 ? 30 : -30), (i % 3 === 0 ? 15 : -15)],
                          opacity: [0, 1, 0],
                          scale: [0.8, 1.5, 0.1],
                        }}
                        transition={{
                          duration: 2.8 + (i % 3) * 0.5,
                          repeat: Infinity,
                          delay: i * 0.15,
                        }}
                      />
                    ))}
                  </>
                )}

                {/* 4. DEEP BREATH ANIMATION */}
                {releaseMethod === 'breath' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <motion.div
                      animate={{
                        scale: [0.7, 1.4, 0.7],
                        opacity: [0.15, 0.45, 0.15]
                      }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-64 h-64 rounded-full border-2 border-[#8ba88f] bg-[#8ba88f]/10 filter blur-sm"
                    />
                    <motion.div
                      animate={{
                        scale: [0.5, 1.2, 0.5],
                        opacity: [0.2, 0.6, 0.2]
                      }}
                      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                      className="w-48 h-48 rounded-full border border-[#b3ebd0] bg-[#8ba88f]/15"
                    />
                    {[...Array(12)].map((_, i) => (
                      <motion.div
                        key={`breath-mist-${i}`}
                        className="absolute rounded-full bg-[#8ba88f]/40 filter blur-xs"
                        style={{
                          width: `${6 + (i % 3) * 3}px`,
                          height: `${6 + (i % 3) * 3}px`,
                          bottom: '15%',
                          left: `${10 + i * 7}%`,
                        }}
                        animate={{
                          y: [-10, -180],
                          x: [0, (i % 2 === 0 ? 20 : -20)],
                          opacity: [0, 0.6, 0],
                        }}
                        transition={{
                          duration: 4 + (i % 3),
                          repeat: Infinity,
                          delay: i * 0.25,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {isBreathingExit ? (
                /* --- GUIDED BOX BREATHING EXIT VIEW --- */
                <div className="space-y-4 my-auto z-10 flex flex-col justify-between h-full min-h-[330px] py-2 animate-fade-in" id="nightmare-guided-breathing-view">
                  {/* Top reassurance badge & calm messaging */}
                  <div className="space-y-1.5 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 border border-white/10 text-[11px] font-bold text-green-300 shadow-sm">
                      <CheckCircle2 size={13} />
                      <span>{optInSaveChoice === 'saved' ? 'Saved to private history log' : 'Released completely without saving'}</span>
                    </div>
                    <p className="text-xs text-[#e3ccb8] font-medium tracking-wide">
                      Bed is safe • Body is warm • Mind is quiet
                    </p>
                  </div>

                  {/* Phase Selector Chips / Guidance Header */}
                  <div className="flex items-center justify-center gap-1.5 z-10">
                    {[
                      { id: 'inhale', label: 'Breathe In' },
                      { id: 'hold', label: 'Hold' },
                      { id: 'exhale', label: 'Breathe Out' }
                    ].map((phaseItem) => {
                      const isActive = breathPhase === phaseItem.id;
                      return (
                        <div
                          key={phaseItem.id}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold transition-all border ${
                            isActive
                              ? 'bg-white/20 border-white/40 text-white shadow-xs scale-105'
                              : 'bg-black/30 border-white/5 text-[#e3ccb8]/50'
                          }`}
                        >
                          {phaseItem.label}
                        </div>
                      );
                    })}
                  </div>

                  {/* Center 4-Count Guided Box Breathing Circle */}
                  <div className="relative my-auto py-1 z-10 flex flex-col items-center justify-center space-y-3">
                    <div className="relative flex items-center justify-center w-36 h-36">
                      {/* Outer expanding/holding/contracting glow ring */}
                      <motion.div
                        animate={{
                          scale: breathPhase === 'inhale' ? 1.25 : breathPhase === 'hold' ? 1.25 : 0.82,
                          opacity: breathPhase === 'hold' ? [0.6, 0.9, 0.6] : breathPhase === 'inhale' ? 0.85 : 0.45
                        }}
                        transition={{
                          scale: { duration: breathPhase === 'hold' ? 0.3 : 4, ease: 'easeInOut' },
                          opacity: { duration: breathPhase === 'hold' ? 2 : 4, repeat: breathPhase === 'hold' ? Infinity : 0, ease: 'easeInOut' }
                        }}
                        className={`absolute inset-0 rounded-full bg-gradient-to-br ${methodMeta.particlesColor}/30 border-2 ${methodMeta.accentBorder} shadow-[0_0_25px_rgba(255,255,255,0.15)] filter blur-xs`}
                      />

                      {/* Inner circle container */}
                      <motion.div
                        animate={{
                          scale: breathPhase === 'inhale' ? 1.18 : breathPhase === 'hold' ? 1.18 : 0.88,
                        }}
                        transition={{
                          duration: breathPhase === 'hold' ? 0.3 : 4,
                          ease: 'easeInOut'
                        }}
                        className="absolute inset-2 rounded-full bg-black/80 border border-white/20 flex flex-col items-center justify-center p-2 shadow-inner"
                      >
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#f4e2c6] mb-0.5">
                          {breathPhase === 'inhale' ? 'Breathe In...' : breathPhase === 'hold' ? 'Hold...' : 'Breathe Out...'}
                        </span>
                        <span className="text-3.5xl font-black text-white font-mono tracking-tight drop-shadow-md">
                          {breathCount}
                        </span>
                        <span className="text-[9px] text-[#e3ccb8] mt-0.5 font-medium">
                          Box Breathing • Cycle {breathCycle} of 2
                        </span>
                      </motion.div>
                    </div>

                    {/* 1 2 3 4 Step pacing indicators */}
                    <div className="flex items-center justify-center gap-2 pt-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`w-7 h-1.5 rounded-full transition-all duration-300 ${
                            step <= breathCount
                              ? `${methodMeta.particlesColor} shadow-xs scale-105`
                              : 'bg-white/10'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Bottom: "Exit now, I'm better" Button & Auto-close note */}
                  <div className="z-10 space-y-2 pt-1 shrink-0 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        resetNightmareStates();
                        setText('');
                      }}
                      className="w-full py-3 px-4 bg-[#2a1a18]/90 hover:bg-[#3a2422] active:bg-[#1f1311] text-[#fceee0] hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer border border-[#523832] flex items-center justify-center gap-2 shadow-md"
                      id="btn-exit-now-im-better"
                    >
                      <Heart size={14} className="text-[#e76f51] fill-[#e76f51]/20" />
                      <span>Exit now, I'm better</span>
                    </button>

                    <p className="text-[10px] text-[#e3ccb8]/70 italic">
                      Auto-closing when breathing completes...
                    </p>
                  </div>
                </div>
              ) : (
                /* --- RITUAL PROGRESS & SAVE/DON'T SAVE PROMPT --- */
                <>
                  {/* Ritual Progress Indicator at the top */}
                  <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden shrink-0 border border-white/10 z-10">
                    <motion.div
                      className={`h-full ${methodMeta.particlesColor}`}
                      initial={{ width: '0%' }}
                      animate={{ width: isReleaseDone ? '100%' : '90%' }}
                      transition={{ duration: 7, ease: 'linear' }}
                    />
                  </div>

                  {/* Step Title & Visual Instructions */}
                  <div className="space-y-3 z-10 my-auto">
                    <AnimatePresence mode="wait">
                      {releaseStep === 1 && (
                        <motion.div
                          key="step1"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="space-y-2"
                        >
                          <h4 className="text-[#f4e2c6] font-bold text-base flex items-center justify-center gap-2">
                            <Wind className="animate-pulse text-[#e76f51]" size={16} />
                            Step 1: Inhale Slowly...
                          </h4>
                          <p className="text-xs text-[#e3ccb8] max-w-sm mx-auto leading-relaxed">
                            Feel the cool air enter your chest. Prepare to let go of the loop in your brain.
                          </p>
                        </motion.div>
                      )}

                      {releaseStep === 2 && (
                        <motion.div
                          key="step2"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="space-y-2"
                        >
                          <h4 className="text-[#f4e2c6] font-bold text-base flex items-center justify-center gap-2">
                            <Flame className="animate-bounce text-[#e9c46a]" size={16} />
                            Step 2: Watch It Disintegrate...
                          </h4>
                          <p className="text-xs text-[#e3ccb8] max-w-sm mx-auto leading-relaxed">
                            The fear is stripping away. Watch the nightmare description dissolve into {methodMeta.label}.
                          </p>
                        </motion.div>
                      )}

                      {releaseStep === 3 && (
                        <motion.div
                          key="step3"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="space-y-2"
                        >
                          <h4 className="text-[#f4e2c6] font-bold text-base flex items-center justify-center gap-2">
                            <Shield className="animate-pulse text-[#8ba88f]" size={16} />
                            Step 3: Exhale & Drop Shoulders
                          </h4>
                          <p className="text-xs text-[#e3ccb8] max-w-sm mx-auto leading-relaxed">
                            Blow it away. Your physical body is completely safe, warm, and secure right now in your bed.
                          </p>
                        </motion.div>
                      )}

                      {releaseStep === 4 && (
                        <motion.div
                          key="step4"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="space-y-2"
                        >
                          <div className="w-12 h-12 rounded-full bg-[#1e2e1f] border border-[#2c5e32] flex items-center justify-center mx-auto text-green-400 shadow-md">
                            <Smile size={24} />
                          </div>
                          <h4 className="text-[#f4e2c6] font-extrabold text-lg">
                            Nightmare Entirely Released!
                          </h4>
                          <p className="text-xs text-[#e3ccb8] max-w-sm mx-auto leading-relaxed">
                            The heavy fear has dissolved into {methodMeta.label}. Your brain is safe and free to rest.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* DISSOLVING / BREAKING TEXT ANIMATION FIELD */}
                  <div className="h-28 flex items-center justify-center relative overflow-hidden bg-black/60 rounded-2xl p-4 border border-white/10 z-10 shadow-inner">
                    {!isReleaseDone ? (
                      <motion.div
                        animate={
                          releaseMethod === 'waves'
                            ? {
                                x: releaseStep >= 2 ? 100 : 0,
                                y: releaseStep >= 2 ? 40 : 0,
                                opacity: releaseStep >= 2 ? 0 : 1,
                                filter: releaseStep >= 2 ? 'blur(8px)' : 'blur(0px)',
                              }
                            : releaseMethod === 'fire'
                              ? {
                                  y: releaseStep >= 2 ? -80 : 0,
                                  opacity: releaseStep >= 2 ? 0 : 1,
                                  scale: releaseStep >= 2 ? 0.4 : 1,
                                  filter: releaseStep >= 2 ? 'blur(10px)' : 'blur(0px)',
                                  rotate: releaseStep >= 2 ? -12 : 0
                                }
                              : releaseMethod === 'breath'
                                ? {
                                    scale: releaseStep >= 2 ? 1.5 : 1,
                                    opacity: releaseStep >= 2 ? 0 : 1,
                                    filter: releaseStep >= 2 ? 'blur(12px)' : 'blur(0px)',
                                  }
                                : {
                                    y: releaseStep >= 2 ? -70 : 0,
                                    opacity: releaseStep >= 2 ? 0 : 1,
                                    scale: releaseStep >= 2 ? 0.2 : 1,
                                    filter: releaseStep >= 2 ? 'blur(12px)' : 'blur(0px)',
                                    rotate: releaseStep >= 2 ? 20 : 0
                                  }
                        }
                        transition={{ duration: 4.5, ease: 'easeInOut' }}
                        className="text-center"
                      >
                        <p className={`text-xs italic max-w-xs font-semibold leading-relaxed ${
                          releaseMethod === 'waves' ? 'text-[#7ec8f2]' :
                          releaseMethod === 'fire' ? 'text-[#ffb380]' :
                          releaseMethod === 'breath' ? 'text-[#a8d5af]' : 'text-[#f4e2c6]'
                        }`}>
                          "{text}"
                        </p>
                        <div className="text-[10px] uppercase tracking-wider font-mono text-[#e3ccb8] mt-2 flex items-center justify-center gap-1.5 flex-wrap">
                          <span>Emotion: <strong className="text-white">{nightmareFeeling}</strong></span>
                          {selectedNightmareThemes.length > 0 && (
                            <span>• Themes: <strong className="text-[#f4e2c6]">{selectedNightmareThemes.join(', ')}</strong></span>
                          )}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center space-y-1"
                      >
                        <p className="text-xs font-extrabold text-green-400">
                          ✨ Reclaimed Serene Space
                        </p>
                        <p className="text-[10.5px] text-[#e3ccb8] font-medium">
                          Bed is safe • Body is warm • Mind is quiet
                        </p>
                      </motion.div>
                    )}
                  </div>

                  {/* Action / Opt-in Save Choice at the end */}
                  <div className="z-10 pt-2 shrink-0">
                    {!isReleaseDone ? (
                      <div className="text-[10.5px] text-[#e3ccb8] italic animate-pulse">
                        Keep breathing deep. Let the ritual finish...
                      </div>
                    ) : (
                      /* OPT-IN SAVING PROMPT */
                      <div className="space-y-3 pt-1 border-t border-white/10 animate-fade-in text-center bg-black/40 p-3.5 rounded-2xl border">
                        <div className="space-y-1">
                          <h5 className="text-[#f4e2c6] font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1">
                            <Sparkles size={14} className="text-yellow-400" />
                            <span>Save Entry to History?</span>
                          </h5>
                          <p className="text-[11px] text-[#e3ccb8] leading-tight">
                            Would you like to keep a private record of this nightmare log, or release it without saving?
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            onClick={() => {
                              const combinedFeeling = nightmareFeeling + (selectedNightmareThemes.length > 0 ? ` (${selectedNightmareThemes.join(', ')})` : '');
                              onSaveNote(text.trim(), 'nightmare', combinedFeeling, releaseMethod, undefined, selectedNightmareThemes);
                              setOptInSaveChoice('saved');
                              setIsBreathingExit(true);
                              setBreathPhase('inhale');
                              setBreathCount(1);
                              setBreathCycle(1);
                            }}
                            className="py-2.5 px-2 bg-[#2c6e3b] hover:bg-[#3f8f52] active:bg-[#1e522a] text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                            id="btn-opt-in-save-nightmare"
                          >
                            <Check size={14} />
                            <span>Yes, Save Entry</span>
                          </button>

                          <button
                            onClick={() => {
                              setOptInSaveChoice('discarded');
                              setIsBreathingExit(true);
                              setBreathPhase('inhale');
                              setBreathCount(1);
                              setBreathCycle(1);
                            }}
                            className="py-2.5 px-2 bg-[#2a1a18] hover:bg-[#3a2422] text-[#e3ccb8] text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-[#523832]"
                            id="btn-opt-out-save-nightmare"
                          >
                            <Trash2 size={14} />
                            <span>No, Release Only</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              {/* --- REGULAR MIND DUMP FORM VIEWS --- */}
              {/* Interactive Mode Description */}
              <p className={`text-xs leading-relaxed transition-colors duration-500 ${
                isNightTheme ? 'text-[#fceee0] font-medium' : 'text-[#7c6359]'
              }`}>
                {currentCopy.description}
              </p>

              {/* Nightmare Form Extra Fields */}
              {mode === 'nightmare' && (
                <div className="space-y-3.5 p-3.5 rounded-2xl bg-[#120a08]/90 border border-[#4a2e3b]" id="nightmare-form-extras">
                  {/* Feeling tag selection */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <Heart size={12} className="text-[#e76f51]" />
                      <span className="text-[10px] font-bold tracking-wider uppercase text-[#fceee0]">
                        Primary Emotion
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['Fear', 'Dread', 'Panic', 'Sadness', 'Overwhelm'].map((feel) => (
                        <button
                          key={feel}
                          type="button"
                          onClick={() => setNightmareFeeling(feel)}
                          className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                            nightmareFeeling === feel
                              ? 'bg-[#e76f51] text-white shadow-xs'
                              : 'bg-[#1c1210] border border-[#523832] text-[#fceee0] hover:text-white hover:bg-[#2a1b24]'
                          }`}
                        >
                          {feel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Nightmare Theme Category Tag Selection (Multi-select) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <Sparkles size={12} className="text-[#e76f51]" />
                      <span className="text-[10px] font-bold tracking-wider uppercase text-[#fceee0]">
                        Nightmare Themes (Optional)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {NIGHTMARE_THEME_OPTIONS.map((theme) => {
                        const isSelected = selectedNightmareThemes.includes(theme);
                        return (
                          <button
                            key={theme}
                            type="button"
                            onClick={() => {
                              setSelectedNightmareThemes(prev =>
                                isSelected ? prev.filter(t => t !== theme) : [...prev, theme]
                              );
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer border ${
                              isSelected
                                ? 'bg-[#c27052] text-white border-[#c27052] shadow-xs'
                                : 'bg-[#1c1210] border-[#523832] text-[#e3ccb8] hover:text-white hover:bg-[#2a1b24]'
                            }`}
                          >
                            {isSelected ? '✓ ' : ''}{theme}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Release method picker */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <Wind size={12} className="text-[#e76f51]" />
                      <span className="text-[10px] font-bold tracking-wider uppercase text-[#fceee0]">
                        Visual Release Method
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'stardust', label: 'Cosmic Stardust' },
                        { id: 'waves', label: 'Ocean Waves' },
                        { id: 'fire', label: 'Cleansing Fire' },
                        { id: 'breath', label: 'Deep Breath' }
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setReleaseMethod(item.id as any)}
                          className={`p-2 rounded-xl text-left text-[11px] font-bold transition-all cursor-pointer border ${
                            releaseMethod === item.id
                              ? 'bg-[#281824] border-[#e76f51] text-[#f28e79] shadow-xs'
                              : 'bg-[#1c1210] border border-[#523832] text-[#fceee0] hover:text-white hover:bg-[#2a1b24]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Free-write text area */}
              <div className="space-y-3">
                <textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder={currentCopy.placeholder}
                  className={`w-full h-28 p-4 rounded-2xl text-sm font-medium transition-colors border focus:outline-hidden resize-none ${
                    isNightTheme
                      ? 'bg-[#120a08] border-[#523832] text-white placeholder-[#d8c5b8] focus:border-[#e6855e]'
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] placeholder-[#aba595] focus:border-[#8ba88f]'
                  }`}
                  id="textarea-brain-dump"
                  autoFocus
                />

                {mode === 'general' && (
                  <div className={`p-3 rounded-2xl border text-[11px] leading-relaxed flex items-center justify-between gap-2 transition-colors ${
                    isNightTheme ? 'bg-[#120a08] border-[#523832] text-[#fceee0]' : 'bg-[#f4f8f4] border-[#dbe6dc] text-[#2c3e2b]'
                  }`}>
                    <span>Sort into your <strong>open loops</strong> to review items, set timelines, and add why it matters, or save for tomorrow.</span>
                    {onNavigateToOpenTabs && (
                      <button
                        type="button"
                        onClick={onNavigateToOpenTabs}
                        className="px-2.5 py-1 bg-[#2c6e3b] hover:bg-[#3f8f52] text-white text-[10px] font-extrabold rounded-lg shrink-0 cursor-pointer transition-colors shadow-xs"
                      >
                        Open Loops
                      </button>
                    )}
                  </div>
                )}

                {mode !== 'nightmare' ? (
                  <div className="space-y-2 pt-1">
                    <div className={`text-[10.5px] font-extrabold uppercase tracking-wider flex items-center justify-between ${
                      isNightTheme ? 'text-[#fceee0]' : 'text-[#7c6359]'
                    }`}>
                      <span>Choose Note Destination:</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!text.trim()) return;
                          onSaveNote(text.trim(), mode, undefined, undefined, 'open_loops');
                          setText('');
                        }}
                        disabled={!text.trim()}
                        className="py-3 px-3 bg-[#2c6e3b] hover:bg-[#3f8f52] active:bg-[#1e522a] disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs disabled:cursor-not-allowed"
                        id={`btn-sort-${mode}-open-loops`}
                      >
                        <Brain size={14} />
                        <span>Send to Open Loops</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!text.trim()) return;
                          onSaveNote(text.trim(), mode, undefined, undefined, 'not_now');
                          setText('');
                        }}
                        disabled={!text.trim()}
                        className="py-3 px-3 bg-[#c27052] hover:bg-[#d98a6c] active:bg-[#a65d43] disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs disabled:cursor-not-allowed"
                        id={`btn-sort-${mode}-not-now`}
                      >
                        <Moon size={14} />
                        <span>Save for Tomorrow (Not Now)</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleStartRelease}
                    disabled={!text.trim()}
                    className="w-full py-3.5 px-4 bg-[#e76f51] hover:bg-[#f28e79] active:bg-[#c85236] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
                    id="btn-save-brain-dump"
                  >
                    <Sparkles size={14} />
                    <span>{currentCopy.btnText}</span>
                  </button>
                )}
              </div>

              {/* Nightmare Log Pattern Insight Helper (Replaces duplicate inline list) */}
              {mode === 'nightmare' && (
                <div className={`p-3.5 rounded-2xl border text-[11px] leading-relaxed transition-colors mt-2 ${
                  isNightTheme ? 'bg-[#1a0f14] border-[#361e2b] text-[#f4e2c6]' : 'bg-[#fff5f2] border-[#fde8e2] text-[#8a3c2a]'
                }`}>
                  <div className="flex items-center justify-between gap-2 font-bold mb-1">
                    <div className="flex items-center gap-1.5">
                      <Sparkles size={13} className="text-[#e76f51]" />
                      <span>Nightmare History & Trigger Tracking</span>
                    </div>
                    {onNavigateToSettingsSubTab && (
                      <button
                        type="button"
                        onClick={() => onNavigateToSettingsSubTab('data', 'nightmares')}
                        className="text-[10.5px] font-extrabold text-[#e76f51] hover:underline cursor-pointer flex items-center gap-1 shrink-0"
                        id="btn-link-my-dream-history"
                      >
                        <span>My Dream History &rarr;</span>
                      </button>
                    )}
                  </div>
                  <p className="opacity-90 text-[10.5px] leading-relaxed">
                    All your saved nightmare entries, theme filters, and emotion logs live in your Data page under the Nightmares tab. Reviewing past entries helps identify recurring nightmare themes and stress patterns.
                  </p>
                </div>
              )}

              {/* Saved Mental Dumps Section (Only shown for General and Nighttime modes) */}
              {mode !== 'nightmare' && (
                <div className="space-y-3 pt-2" id="saved-mental-dumps-section">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#edeae1]/30 pb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
                        isNightTheme ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                      }`}>
                        Saved Mental Dumps ({recentNotes.filter(n => n.mode !== 'nightmare').length})
                      </span>
                    </div>
                    {recentNotes.filter(n => n.mode !== 'nightmare').length > 0 && (
                      <button
                        type="button"
                        onClick={onClearNotes}
                        className="text-[9.5px] font-bold text-red-400 hover:underline cursor-pointer flex items-center gap-1"
                        id="btn-clear-brain-dumps"
                      >
                        <Trash2 size={11} />
                        <span>Clear All</span>
                      </button>
                    )}
                  </div>

                  {recentNotes.filter(n => n.mode !== 'nightmare').length === 0 ? (
                    <p className={`text-[11px] text-center py-4 italic transition-colors ${
                      isNightTheme ? 'text-[#fceee0]' : 'text-[#aba595]'
                    }`}>
                      Your mind is beautifully clear. No saved notes currently.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {recentNotes.filter(n => n.mode !== 'nightmare').map((note) => {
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
                            className={`p-3 rounded-2xl border text-xs leading-relaxed transition-all ${
                              isNightTheme ? 'bg-[#221614] border-[#523832] text-[#fceee0]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-1 text-[9.5px] font-bold">
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                <span className="text-[#8ba88f] flex items-center gap-1 shrink-0">
                                  <Star size={9} className="fill-[#8ba88f]" />
                                  Note
                                </span>

                                {note.feeling && (
                                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold shrink-0 ${
                                    isNightTheme ? 'bg-[#2d1822] text-[#fceee0]' : 'bg-[#ede9dc] text-[#5a6a59]'
                                  }`}>
                                    {note.feeling}
                                  </span>
                                )}

                                <span className={`font-mono text-[9px] shrink-0 ${isNightTheme ? 'text-[#fceee0]' : 'text-[#7e8c7d]'}`}>
                                  {formattedDate} at {formattedTime}
                                </span>
                              </div>

                              {onDeleteSingleNote && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteSingleNote(note.id)}
                                  className={`p-1 transition-colors cursor-pointer shrink-0 ${isNightTheme ? 'text-[#fceee0] hover:text-red-400' : 'text-[#a89284] hover:text-red-400'}`}
                                  title="Delete entry"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                            <p className="whitespace-pre-wrap font-medium mt-1 text-[11.5px] leading-relaxed">
                              {note.text}
                            </p>

                            {onSortExistingNote && (
                              <div className="flex items-center gap-1.5 pt-1.5 mt-1.5 border-t border-dashed border-[#edeae1]/30">
                                <span className="text-[9.5px] text-[#aba595] font-semibold">Sort to:</span>
                                <button
                                  type="button"
                                  onClick={() => onSortExistingNote(note.id, 'open_loops')}
                                  className="px-2 py-0.5 rounded-md bg-[#2c6e3b]/10 hover:bg-[#2c6e3b]/20 text-[#2c6e3b] dark:text-[#8ba88f] text-[9.5px] font-bold cursor-pointer transition-colors"
                                >
                                  Open Loops
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSortExistingNote(note.id, 'not_now')}
                                  className="px-2 py-0.5 rounded-md bg-[#c27052]/10 hover:bg-[#c27052]/20 text-[#c27052] dark:text-[#e6855e] text-[9.5px] font-bold cursor-pointer transition-colors"
                                >
                                  Not Now (Tomorrow)
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
