import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, Clock, Droplet, Eye, Activity, Utensils, Check, Play, Pause, 
  RotateCcw, ShieldCheck, Heart, Sparkles, Wind, Coffee, X, 
  ChevronDown, ChevronUp, Bell, BellOff, Compass, Brain, Feather
} from 'lucide-react';

interface HyperfocusGuardrailsModuleProps {
  isNightActive?: boolean;
  onAddPlannerTask?: (text: string, targetList?: 'now' | 'not_now') => void;
}

export default function HyperfocusGuardrailsModule({
  isNightActive = false,
  onAddPlannerTask,
}: HyperfocusGuardrailsModuleProps) {
  // Session Configuration
  const [sessionName, setSessionName] = useState<string>('');
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [checkInMinutes, setCheckInMinutes] = useState<number>(60);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>('60');
  const [isCustomInterval, setIsCustomInterval] = useState<boolean>(false);
  const [nudgesEnabled, setNudgesEnabled] = useState<boolean>(true);

  // Active Session State
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'checkin'>('idle');
  const [sessionElapsedSeconds, setSessionElapsedSeconds] = useState<number>(0);
  const [intervalSecondsRemaining, setIntervalSecondsRemaining] = useState<number>(3600);

  // Check-In Log & Items checked during checkin modal
  const [loggedNeeds, setLoggedNeeds] = useState<{
    water: number;
    posture: number;
    bathroom: number;
    eyes: number;
    snack: number;
  }>({ water: 0, posture: 0, bathroom: 0, eyes: 0, snack: 0 });

  const [currentChecklist, setCurrentChecklist] = useState<Record<string, boolean>>({
    water: false,
    posture: false,
    bathroom: false,
    eyes: false,
    snack: false,
  });

  // Mini guided exercise modal inside checkin
  const [activeGuidedMode, setActiveGuidedMode] = useState<'eye' | 'stretch' | 'breath' | null>(null);
  const [eyeTimer, setEyeTimer] = useState<number>(20);
  const [isEyeTimerRunning, setIsEyeTimerRunning] = useState<boolean>(false);

  // Presets for quick selection
  const activityPresets = [
    { label: 'Deep Coding / Dev Flow', icon: Zap },
    { label: 'Writing & Research', icon: Brain },
    { label: 'Creative & Visual Design', icon: Feather },
    { label: 'Gaming & Exploration', icon: Compass },
  ];

  // Elapsed Session Timer & Check-in Interval Timer
  useEffect(() => {
    let interval: any = null;
    if (status === 'running') {
      interval = setInterval(() => {
        setSessionElapsedSeconds((prev) => prev + 1);

        if (nudgesEnabled) {
          setIntervalSecondsRemaining((prev) => {
            if (prev <= 1) {
              setStatus('checkin');
              return checkInMinutes * 60;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status, nudgesEnabled, checkInMinutes]);

  // Eye Rest timer effect
  useEffect(() => {
    let interval: any = null;
    if (isEyeTimerRunning && eyeTimer > 0) {
      interval = setInterval(() => setEyeTimer((prev) => prev - 1), 1000);
    } else if (isEyeTimerRunning && eyeTimer === 0) {
      setIsEyeTimerRunning(false);
      setEyeTimer(20);
      setCurrentChecklist((prev) => ({ ...prev, eyes: true }));
    }
    return () => clearInterval(interval);
  }, [isEyeTimerRunning, eyeTimer]);

  const startSession = () => {
    const mins = isCustomInterval ? Math.max(5, parseInt(customMinutesInput) || 60) : checkInMinutes;
    setCheckInMinutes(mins);
    setIntervalSecondsRemaining(mins * 60);
    setSessionElapsedSeconds(0);
    setStatus('running');
    setCurrentChecklist({ water: false, posture: false, bathroom: false, eyes: false, snack: false });
  };

  const handleReset = () => {
    setStatus('idle');
    setSessionElapsedSeconds(0);
    setSessionName('');
    setSelectedPreset('');
    setActiveGuidedMode(null);
  };

  const handleSnooze = (addMinutes: number) => {
    setIntervalSecondsRemaining((prev) => prev + addMinutes * 60);
  };

  const triggerCheckInNow = () => {
    setStatus('checkin');
  };

  const completeCheckIn = () => {
    // Increment logged needs
    setLoggedNeeds((prev) => ({
      water: prev.water + (currentChecklist.water ? 1 : 0),
      posture: prev.posture + (currentChecklist.posture ? 1 : 0),
      bathroom: prev.bathroom + (currentChecklist.bathroom ? 1 : 0),
      eyes: prev.eyes + (currentChecklist.eyes ? 1 : 0),
      snack: prev.snack + (currentChecklist.snack ? 1 : 0),
    }));

    // Reset current checklist
    setCurrentChecklist({ water: false, posture: false, bathroom: false, eyes: false, snack: false });
    setActiveGuidedMode(null);

    // Resume running
    const mins = isCustomInterval ? Math.max(5, parseInt(customMinutesInput) || 60) : checkInMinutes;
    setIntervalSecondsRemaining(mins * 60);
    setStatus('running');
  };

  const formatHMS = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
    }
    return `${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  };

  const formatMS = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalCheckInsLogged = (Object.values(loggedNeeds) as number[]).reduce((a, b) => a + b, 0);

  return (
    <div className={`p-5 sm:p-6 rounded-3xl border space-y-6 ${
      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-dashed border-[#edeae1] dark:border-[#3a2825]">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
              <span>Hyperfocus Guardrails</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-[#8ba88f]/20 text-[#58735c] dark:text-[#a89284]">
                Basic-Needs Safety Net
              </span>
            </h3>
            <p className="text-xs opacity-80 leading-relaxed">
              Stay immersed in deep flow without burning out or ignoring water, bathroom, posture, or eye rest. Caring nudges, no guilt.
            </p>
          </div>
        </div>

        {/* Live Status Badge */}
        {status !== 'idle' && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8ba88f]/15 border border-[#8ba88f]/30 text-[#58735c] dark:text-[#a89284] text-xs font-extrabold shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#8ba88f] animate-pulse" />
            <span>Zone Active</span>
          </div>
        )}
      </div>

      {/* IDLE STATE: CONFIGURE SESSION */}
      {status === 'idle' && (
        <div className="space-y-5">
          {/* Preset Buttons */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
              What are you hyperfocusing on?
            </label>
            <div className="flex flex-wrap gap-2">
              {activityPresets.map((preset) => {
                const IconComp = preset.icon;
                const isSelected = selectedPreset === preset.label;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setSelectedPreset(preset.label);
                      setSessionName(preset.label);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#8ba88f] text-white border-[#8ba88f]'
                        : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                  >
                    <IconComp size={13} />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={sessionName}
              onChange={(e) => {
                setSessionName(e.target.value);
                setSelectedPreset('');
              }}
              placeholder='Or describe your task (e.g., "Refactoring database code", "Worldbuilding lore doc")'
              className="w-full p-3 rounded-2xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium"
            />
          </div>

          {/* Check-In Frequency */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center justify-between">
              <span>Gentle Basic-Needs Check-In Frequency:</span>
              <button
                type="button"
                onClick={() => setNudgesEnabled(!nudgesEnabled)}
                className="text-[11px] font-bold text-[#7e8c7d] hover:text-[#2c3e2b] flex items-center gap-1 cursor-pointer"
              >
                {nudgesEnabled ? <Bell size={12} className="text-[#8ba88f]" /> : <BellOff size={12} />}
                <span>{nudgesEnabled ? 'Nudges Enabled' : 'Nudges Paused'}</span>
              </button>
            </label>

            {nudgesEnabled ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[30, 45, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setCheckInMinutes(mins);
                      setIsCustomInterval(false);
                    }}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                      !isCustomInterval && checkInMinutes === mins
                        ? 'bg-[#8ba88f] text-white border-[#8ba88f]'
                        : 'bg-white dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d]'
                    }`}
                  >
                    Every {mins}m
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setIsCustomInterval(true)}
                  className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                    isCustomInterval
                      ? 'bg-[#8ba88f] text-white border-[#8ba88f]'
                      : 'bg-white dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d]'
                  }`}
                >
                  Custom
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-[#edeae1]/50 dark:bg-[#221614] border border-[#edeae1] dark:border-[#3a2825] text-xs text-[#7e8c7d] flex items-center gap-2">
                <BellOff size={14} />
                <span>Nudges paused for this session — timer will track total elapsed time only.</span>
              </div>
            )}

            {isCustomInterval && nudgesEnabled && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-[#7e8c7d]">Custom interval (minutes):</span>
                <input
                  type="number"
                  min={10}
                  max={240}
                  value={customMinutesInput}
                  onChange={(e) => setCustomMinutesInput(e.target.value)}
                  className="w-20 p-2 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] text-center font-bold"
                />
              </div>
            )}
          </div>

          {/* Philosophy Note */}
          <div className="p-3.5 rounded-2xl bg-[#8ba88f]/10 border border-[#8ba88f]/20 text-xs text-[#58735c] dark:text-[#a89284] space-y-1">
            <span className="font-extrabold block flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#8ba88f]" />
              <span>Gentle Safety Net Philosophy</span>
            </span>
            <p className="opacity-90 leading-relaxed text-[11px]">
              This is not an interruption or a lock screen. When the nudge triggers, you choose whether to drink water, stretch, or keep zooming ahead.
            </p>
          </div>

          <button
            type="button"
            onClick={startSession}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-3xs"
          >
            <Play size={16} />
            <span>Start Hyperfocus Session</span>
          </button>
        </div>
      )}

      {/* RUNNING OR PAUSED STATE */}
      {(status === 'running' || status === 'paused') && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825]">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8ba88f]">
                Active Hyperfocus Flow
              </span>
              <h4 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6]">
                "{sessionName || 'Deep Focus Activity'}"
              </h4>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7e8c7d]">
                Total Flow Time
              </span>
              <div className="text-2xl font-black font-mono text-[#2c3e2b] dark:text-[#f4e2c6]">
                {formatHMS(sessionElapsedSeconds)}
              </div>
            </div>
          </div>

          {/* Next Check-in Banner */}
          {nudgesEnabled && (
            <div className="p-4 rounded-2xl bg-[#fbfaf5] dark:bg-[#1c1210] border border-[#edeae1] dark:border-[#3a2825] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f]">
                  <Clock size={18} />
                </div>
                <div>
                  <span className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                    Next basic-needs check-in in: <span className="font-mono text-sm">{formatMS(intervalSecondsRemaining)}</span>
                  </span>
                  <p className="text-[11px] text-[#7e8c7d]">
                    Scheduled every {checkInMinutes}m. Check-in checks water, posture, bathroom, and eyes.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSnooze(15)}
                  className="px-2.5 py-1.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#221614] text-[11px] font-bold text-[#7e8c7d] hover:text-[#2c3e2b] transition-all cursor-pointer"
                  title="Push back next check-in by 15 minutes"
                >
                  +15m
                </button>
                <button
                  type="button"
                  onClick={() => handleSnooze(30)}
                  className="px-2.5 py-1.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#221614] text-[11px] font-bold text-[#7e8c7d] hover:text-[#2c3e2b] transition-all cursor-pointer"
                  title="Push back next check-in by 30 minutes"
                >
                  +30m
                </button>
                <button
                  type="button"
                  onClick={triggerCheckInNow}
                  className="px-3 py-1.5 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-[11px] font-bold transition-all cursor-pointer"
                >
                  Check In Now
                </button>
              </div>
            </div>
          )}

          {/* Session Log Summary */}
          {totalCheckInsLogged > 0 && (
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825] space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7e8c7d]">
                Body Basics Addressed This Session:
              </span>
              <div className="flex flex-wrap gap-2 text-xs">
                {loggedNeeds.water > 0 && (
                  <span className="px-2.5 py-1 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1">
                    <Droplet size={12} /> Water x{loggedNeeds.water}
                  </span>
                )}
                {loggedNeeds.posture > 0 && (
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <Activity size={12} /> Posture & Stretch x{loggedNeeds.posture}
                  </span>
                )}
                {loggedNeeds.eyes > 0 && (
                  <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                    <Eye size={12} /> Eye Rest x{loggedNeeds.eyes}
                  </span>
                )}
                {loggedNeeds.bathroom > 0 && (
                  <span className="px-2.5 py-1 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold flex items-center gap-1">
                    <Clock size={12} /> Bio Break x{loggedNeeds.bathroom}
                  </span>
                )}
                {loggedNeeds.snack > 0 && (
                  <span className="px-2.5 py-1 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold flex items-center gap-1">
                    <Utensils size={12} /> Nourishment x{loggedNeeds.snack}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Session Action Controls */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStatus(status === 'running' ? 'paused' : 'running')}
              className="px-4 py-2.5 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#120a08] text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1.5"
            >
              {status === 'running' ? (
                <>
                  <Pause size={14} />
                  <span>Pause Timer</span>
                </>
              ) : (
                <>
                  <Play size={14} />
                  <span>Resume Session</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-2.5 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-extrabold transition-all cursor-pointer"
            >
              Wrap Up Session
            </button>
          </div>
        </div>
      )}

      {/* CHECK-IN STATE: GENTLE NUDGE CARD */}
      {status === 'checkin' && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#18100e] border-2 border-[#8ba88f] shadow-lg space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
                  <Heart size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-[#8ba88f] uppercase tracking-wider">
                    Soft Basic-Needs Check-In
                  </span>
                  <h4 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6]">
                    Still in the zone?
                  </h4>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-[#7e8c7d]">
                Flow: {formatHMS(sessionElapsedSeconds)}
              </span>
            </div>

            <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] leading-relaxed">
              Quick 10-second check for your physical body. Tap any basic needs you addressed or want to check off right now:
            </p>

            {/* Checklist of Basic Needs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* 1. Water */}
              <button
                type="button"
                onClick={() => setCurrentChecklist((prev) => ({ ...prev, water: !prev.water }))}
                className={`p-3 rounded-2xl border text-xs font-extrabold flex items-center justify-between transition-all cursor-pointer ${
                  currentChecklist.water
                    ? 'bg-blue-500/15 border-blue-500 text-blue-700 dark:text-blue-300'
                    : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Droplet size={15} className="text-blue-500" />
                  <span>Drank some water / hydrater</span>
                </div>
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                  currentChecklist.water ? 'bg-blue-500 border-blue-500 text-white' : 'border-[#d0c9b8]'
                }`}>
                  {currentChecklist.water && <Check size={12} />}
                </div>
              </button>

              {/* 2. Posture & Shoulders */}
              <button
                type="button"
                onClick={() => setCurrentChecklist((prev) => ({ ...prev, posture: !prev.posture }))}
                className={`p-3 rounded-2xl border text-xs font-extrabold flex items-center justify-between transition-all cursor-pointer ${
                  currentChecklist.posture
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Activity size={15} className="text-emerald-500" />
                  <span>Dropped shoulders & unclenched jaw</span>
                </div>
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                  currentChecklist.posture ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-[#d0c9b8]'
                }`}>
                  {currentChecklist.posture && <Check size={12} />}
                </div>
              </button>

              {/* 3. Bathroom / Bio Break */}
              <button
                type="button"
                onClick={() => setCurrentChecklist((prev) => ({ ...prev, bathroom: !prev.bathroom }))}
                className={`p-3 rounded-2xl border text-xs font-extrabold flex items-center justify-between transition-all cursor-pointer ${
                  currentChecklist.bathroom
                    ? 'bg-purple-500/15 border-purple-500 text-purple-700 dark:text-purple-300'
                    : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Clock size={15} className="text-purple-500" />
                  <span>Bio / Bathroom break taken</span>
                </div>
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                  currentChecklist.bathroom ? 'bg-purple-500 border-purple-500 text-white' : 'border-[#d0c9b8]'
                }`}>
                  {currentChecklist.bathroom && <Check size={12} />}
                </div>
              </button>

              {/* 4. Eye Rest */}
              <button
                type="button"
                onClick={() => setCurrentChecklist((prev) => ({ ...prev, eyes: !prev.eyes }))}
                className={`p-3 rounded-2xl border text-xs font-extrabold flex items-center justify-between transition-all cursor-pointer ${
                  currentChecklist.eyes
                    ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-300'
                    : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Eye size={15} className="text-amber-500" />
                  <span>Eyes rested (20s distant gaze)</span>
                </div>
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                  currentChecklist.eyes ? 'bg-amber-500 border-amber-500 text-white' : 'border-[#d0c9b8]'
                }`}>
                  {currentChecklist.eyes && <Check size={12} />}
                </div>
              </button>
            </div>

            {/* Quick Guided Exercise Toggle */}
            <div className="p-3 rounded-2xl bg-[#fbfaf5] dark:bg-[#221614] border border-[#edeae1] dark:border-[#3a2825] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#7e8c7d]">Want a 20s guided micro-break?</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveGuidedMode('eye');
                    setEyeTimer(20);
                    setIsEyeTimerRunning(true);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-bold cursor-pointer transition-colors"
                >
                  20s Eye Rest
                </button>
              </div>
            </div>

            {/* Guided Eye Timer Drawer if active */}
            {activeGuidedMode === 'eye' && (
              <div className="p-4 rounded-2xl bg-[#18181b] text-white text-center space-y-3">
                <p className="text-xs text-neutral-300">
                  Look away at something 20 feet away to relax eye focus muscles.
                </p>
                <div className="text-3xl font-mono font-extrabold text-neutral-100">
                  {eyeTimer}s
                </div>
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEyeTimerRunning(false);
                      setEyeTimer(20);
                      setActiveGuidedMode(null);
                      setCurrentChecklist((prev) => ({ ...prev, eyes: true }));
                    }}
                    className="px-4 py-1.5 bg-neutral-200 text-neutral-900 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Done ✓
                  </button>
                </div>
              </div>
            )}

            {/* Main Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
              <button
                type="button"
                onClick={completeCheckIn}
                className="w-full sm:flex-1 py-3 px-4 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-3xs"
              >
                <Check size={16} />
                <span>All Good — Continue Flow</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  completeCheckIn();
                  handleSnooze(30);
                }}
                className="w-full sm:w-auto py-3 px-4 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#120a08] text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b] transition-all cursor-pointer"
              >
                Snooze +30m
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto py-3 px-4 rounded-2xl border border-rose-200 dark:border-rose-950 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all cursor-pointer"
              >
                Wrap Up Flow
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
