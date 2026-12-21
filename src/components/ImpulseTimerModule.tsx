import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Hourglass, Clock, Play, Pause, RotateCcw, Check, Heart, Sparkles, AlertCircle, ShoppingBag, MessageSquare, Smartphone, Zap, Coffee, Scale, ShieldAlert, Feather, Compass, Wind, ChevronDown, ChevronUp, Brain, Flame } from 'lucide-react';

interface ImpulseTimerModuleProps {
  isNightActive?: boolean;
}

type TimerMode = 'impulse' | 'cooling' | 'big_decision';

export default function ImpulseTimerModule({ isNightActive = false }: ImpulseTimerModuleProps) {
  const [timerMode, setTimerMode] = useState<TimerMode>('impulse');
  const [urgeName, setUrgeName] = useState('');
  const [urgencyReflection, setUrgencyReflection] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  
  // Delay calculation
  const [delayMinutes, setDelayMinutes] = useState<number>(10);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>('10');
  const [isCustom, setIsCustom] = useState<boolean>(false);

  // Timer states
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'ended' | 'reflected'>('idle');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(600);
  const [decision, setDecision] = useState<'proceed' | 'pass' | null>(null);
  const [postReflectionText, setPostReflectionText] = useState('');
  const [showGroundingBox, setShowGroundingBox] = useState(false);

  // Breathing state during cooling off
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');

  // Presets per mode
  const impulsePresets = [
    { label: 'Impulsive Purchase', icon: ShoppingBag },
    { label: 'Send Heated Text', icon: MessageSquare },
    { label: 'Doomscroll / Social Media', icon: Smartphone },
    { label: 'Abrupt Task Switch', icon: Zap },
    { label: 'Snack / Craving', icon: Coffee },
  ];

  const coolingPresets = [
    { label: 'Text message reply', icon: MessageSquare },
    { label: 'Frustrated work email', icon: Flame },
    { label: 'Social media comment', icon: Smartphone },
    { label: 'Difficult argument', icon: ShieldAlert },
  ];

  const bigDecisionPresets = [
    { label: 'Quitting my job', icon: Brain },
    { label: 'Major purchase / contract', icon: ShoppingBag },
    { label: 'Ending a relationship', icon: Heart },
    { label: 'Drastic schedule shift', icon: Compass },
  ];

  // Breathing animation loop during cooling-off grounding
  useEffect(() => {
    if (status !== 'running' || timerMode !== 'cooling') return;
    const interval = setInterval(() => {
      setBreathPhase((prev) => {
        if (prev === 'Inhale') return 'Hold';
        if (prev === 'Hold') return 'Exhale';
        return 'Inhale';
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [status, timerMode]);

  // Countdown timer effect
  useEffect(() => {
    let interval: any = null;
    if (status === 'running' && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1);
      }, 1000);
    } else if (status === 'running' && secondsRemaining <= 0) {
      setStatus('ended');
    }
    return () => clearInterval(interval);
  }, [status, secondsRemaining]);

  const handleModeChange = (mode: TimerMode) => {
    setTimerMode(mode);
    setUrgeName('');
    setSelectedPreset('');
    setUrgencyReflection('');
    setIsCustom(false);
    if (mode === 'impulse') {
      setDelayMinutes(10);
    } else if (mode === 'cooling') {
      setDelayMinutes(15);
    } else if (mode === 'big_decision') {
      setDelayMinutes(60); // 1 hour default
    }
  };

  const startTimer = () => {
    const mins = isCustom ? Math.max(1, parseInt(customMinutesInput) || 5) : delayMinutes;
    setSecondsRemaining(mins * 60);
    setStatus('running');
  };

  const togglePause = () => {
    if (status === 'running') {
      setStatus('paused');
    } else if (status === 'paused') {
      setStatus('running');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setDecision(null);
    setPostReflectionText('');
    setShowGroundingBox(false);
  };

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    if (hrs > 0) {
      return `${hrs}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDurationSeconds = (isCustom ? Math.max(1, parseInt(customMinutesInput) || 5) : delayMinutes) * 60;
  const progressPercent = Math.min(100, Math.max(0, (secondsRemaining / totalDurationSeconds) * 100));

  return (
    <div className={`p-5 sm:p-6 rounded-3xl border space-y-6 ${
      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
    }`} id="impulse-timer-tool">

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-[#edeae1] dark:border-[#3a2825] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
            <Hourglass size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
              <span>Delayed Gratification & Pause Timer</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-[#8ba88f]/20 text-[#58735c] dark:text-[#a89284]">
                Pause & Choose
              </span>
            </h3>
            <p className="text-xs opacity-80 leading-relaxed">
              Create a respectful buffer of time before acting on an urge, responding in heat, or finalizing a major decision.
            </p>
          </div>
        </div>

        {status !== 'idle' && (
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw size={13} />
            <span>Reset Timer</span>
          </button>
        )}
      </div>

      {/* MODE SELECTOR (WHEN IDLE) */}
      {status === 'idle' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825]">
            <button
              type="button"
              onClick={() => handleModeChange('impulse')}
              className={`p-3 rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between space-y-1 ${
                timerMode === 'impulse'
                  ? 'bg-white dark:bg-[#221614] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs border border-[#edeae1] dark:border-[#3a2825]'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Zap size={15} className="text-[#8ba88f]" />
                <span className="font-extrabold text-xs">Impulse Delay</span>
              </div>
              <p className="text-[10px] opacity-75">Quick 5-15 min buffer for cravings or sudden urges</p>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('cooling')}
              className={`p-3 rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between space-y-1 ${
                timerMode === 'cooling'
                  ? 'bg-white dark:bg-[#221614] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs border border-[#edeae1] dark:border-[#3a2825]'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Flame size={15} className="text-[#e6855e]" />
                <span className="font-extrabold text-xs">Cooling-Off Response</span>
              </div>
              <p className="text-[10px] opacity-75">10-30 min buffer before sending a heated reply</p>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('big_decision')}
              className={`p-3 rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between space-y-1 ${
                timerMode === 'big_decision'
                  ? 'bg-white dark:bg-[#221614] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs border border-[#edeae1] dark:border-[#3a2825]'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Compass size={15} className="text-[#58735c]" />
                <span className="font-extrabold text-xs">Big Decision Timer</span>
              </div>
              <p className="text-[10px] opacity-75">1 hr to overnight pause for life choices</p>
            </button>
          </div>

          {/* IDLE FORM BY MODE */}
          {/* MODE 1: IMPULSE */}
          {timerMode === 'impulse' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                  What urge or impulse are you taking space from?
                </label>
                <div className="flex flex-wrap gap-2">
                  {impulsePresets.map((preset) => {
                    const IconComp = preset.icon;
                    const isSelected = selectedPreset === preset.label;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setSelectedPreset(preset.label);
                          setUrgeName(preset.label);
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
                  value={urgeName}
                  onChange={(e) => {
                    setUrgeName(e.target.value);
                    setSelectedPreset('');
                  }}
                  placeholder='Or describe it specifically (e.g. "Buy new shoes", "Doomscroll on sofa")'
                  className="w-full p-3 rounded-2xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium"
                />
              </div>

              {/* Time Selector for Impulse */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                  Choose your pause duration:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[5, 10, 15].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setDelayMinutes(mins);
                        setIsCustom(false);
                      }}
                      className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                        !isCustom && delayMinutes === mins
                          ? 'bg-[#8ba88f] text-white border-[#8ba88f]'
                          : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d]'
                      }`}
                    >
                      {mins} mins
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsCustom(true)}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                      isCustom
                        ? 'bg-[#8ba88f] text-white border-[#8ba88f]'
                        : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d]'
                    }`}
                  >
                    Custom
                  </button>
                </div>

                {isCustom && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs font-semibold text-[#7e8c7d]">Custom duration (minutes):</span>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={customMinutesInput}
                      onChange={(e) => setCustomMinutesInput(e.target.value)}
                      className="w-20 p-2 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] text-center font-bold"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE 2: COOLING-OFF */}
          {timerMode === 'cooling' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                  What message, email, or conversation are you cooling off from?
                </label>
                <div className="flex flex-wrap gap-2">
                  {coolingPresets.map((preset) => {
                    const IconComp = preset.icon;
                    const isSelected = selectedPreset === preset.label;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setSelectedPreset(preset.label);
                          setUrgeName(preset.label);
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#e6855e] text-white border-[#e6855e]'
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
                  value={urgeName}
                  onChange={(e) => {
                    setUrgeName(e.target.value);
                    setSelectedPreset('');
                  }}
                  placeholder='e.g. "Replying to manager’s feedback email", "Sending text to my partner"'
                  className="w-full p-3 rounded-2xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium"
                />
              </div>

              {/* Reflective Prompt: Why does this feel urgent right now? */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center justify-between">
                  <span>Why does this feel urgent right now?</span>
                  <span className="text-[10px] text-[#7e8c7d] font-normal">(Optional Reflection)</span>
                </label>
                <textarea
                  value={urgencyReflection}
                  onChange={(e) => setUrgencyReflection(e.target.value)}
                  placeholder='e.g. "I feel defensive and want to clarify immediately", "I feel misunderstood", "My heart is racing"'
                  rows={2}
                  className="w-full p-3 rounded-2xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium leading-relaxed"
                />
                <p className="text-[11px] text-[#7e8c7d] italic">
                  Noticing if urgency is coming from the situation or from emotional heat helps create a calmer response.
                </p>
              </div>

              {/* Time Selector for Cooling Off */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                  Cooling-Off Window:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[10, 20, 30].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setDelayMinutes(mins);
                        setIsCustom(false);
                      }}
                      className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                        !isCustom && delayMinutes === mins
                          ? 'bg-[#e6855e] text-white border-[#e6855e]'
                          : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d]'
                      }`}
                    >
                      {mins} mins
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsCustom(true)}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                      isCustom
                        ? 'bg-[#e6855e] text-white border-[#e6855e]'
                        : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d]'
                    }`}
                  >
                    Custom
                  </button>
                </div>

                {isCustom && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs font-semibold text-[#7e8c7d]">Custom duration (minutes):</span>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={customMinutesInput}
                      onChange={(e) => setCustomMinutesInput(e.target.value)}
                      className="w-20 p-2 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] text-center font-bold"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE 3: BIG DECISION */}
          {timerMode === 'big_decision' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                  What big decision are you facing?
                </label>
                <div className="flex flex-wrap gap-2">
                  {bigDecisionPresets.map((preset) => {
                    const IconComp = preset.icon;
                    const isSelected = selectedPreset === preset.label;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setSelectedPreset(preset.label);
                          setUrgeName(preset.label);
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#58735c] text-white border-[#58735c]'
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
                  value={urgeName}
                  onChange={(e) => {
                    setUrgeName(e.target.value);
                    setSelectedPreset('');
                  }}
                  placeholder='e.g. "Quitting my current role", "Buying an expensive course", "Moving to a new city"'
                  className="w-full p-3 rounded-2xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium"
                />
              </div>

              {/* Reflective Prompt: Why does this feel urgent right now? */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center justify-between">
                  <span>Why does this feel urgent right now?</span>
                  <span className="text-[10px] text-[#7e8c7d] font-normal">(Optional Reflection)</span>
                </label>
                <textarea
                  value={urgencyReflection}
                  onChange={(e) => setUrgencyReflection(e.target.value)}
                  placeholder='e.g. "Had a frustrating day at work", "Fear of missing out on a limited offer", "Accumulated fatigue"'
                  rows={2}
                  className="w-full p-3 rounded-2xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium leading-relaxed"
                />
                <p className="text-[11px] text-[#7e8c7d] italic">
                  Is the urgency intrinsic to the decision itself, or created by stress, fatigue, or emotion?
                </p>
              </div>

              {/* Time Selector for Big Decision */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                  Reflection Pause Duration:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: '1 Hour', mins: 60 },
                    { label: '4 Hours', mins: 240 },
                    { label: 'Overnight', mins: 480 },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setDelayMinutes(item.mins);
                        setIsCustom(false);
                      }}
                      className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                        !isCustom && delayMinutes === item.mins
                          ? 'bg-[#58735c] text-white border-[#58735c]'
                          : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsCustom(true)}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-extrabold transition-all cursor-pointer ${
                      isCustom
                        ? 'bg-[#58735c] text-white border-[#58735c]'
                        : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d]'
                    }`}
                  >
                    Custom
                  </button>
                </div>

                {isCustom && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs font-semibold text-[#7e8c7d]">Custom duration (hours):</span>
                    <input
                      type="number"
                      min={0.5}
                      max={72}
                      step={0.5}
                      value={customMinutesInput}
                      onChange={(e) => {
                        const hrs = parseFloat(e.target.value) || 1;
                        setCustomMinutesInput(e.target.value);
                        setDelayMinutes(Math.round(hrs * 60));
                      }}
                      className="w-20 p-2 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] text-center font-bold"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={startTimer}
            className={`w-full py-3.5 px-5 rounded-2xl text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-3xs ${
              timerMode === 'impulse'
                ? 'bg-[#8ba88f] hover:bg-[#729276]'
                : timerMode === 'cooling'
                ? 'bg-[#e6855e] hover:bg-[#d47049]'
                : 'bg-[#58735c] hover:bg-[#465f4a]'
            }`}
          >
            <Play size={16} />
            <span>
              Start {timerMode === 'impulse' ? 'Pause' : timerMode === 'cooling' ? 'Cooling-Off' : 'Decision'} Timer ({formatTime((isCustom ? Math.max(1, parseInt(customMinutesInput) || 5) : delayMinutes) * 60)})
            </span>
          </button>
        </div>
      )}

      {/* TIMER RUNNING OR PAUSED STATE */}
      {(status === 'running' || status === 'paused') && (
        <div className="space-y-6 text-center py-4">
          <div className="space-y-1">
            <span className={`text-[10px] font-extrabold uppercase tracking-wider ${
              timerMode === 'impulse' ? 'text-[#8ba88f]' : timerMode === 'cooling' ? 'text-[#e6855e]' : 'text-[#58735c]'
            }`}>
              {timerMode === 'impulse' ? 'Impulse Pause in Progress' : timerMode === 'cooling' ? 'Cooling-Off Buffer Active' : 'Big Decision Reflection Space'}
            </span>
            <h4 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6]">
              "{urgeName || (timerMode === 'impulse' ? 'Impulse' : timerMode === 'cooling' ? 'Cooling Response' : 'Big Decision')}"
            </h4>
          </div>

          {/* Show Reflection Note if entered */}
          {urgencyReflection && (
            <div className="p-3 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825] max-w-md mx-auto text-left space-y-1">
              <span className="text-[10px] font-extrabold text-[#7e8c7d] uppercase tracking-wider">
                Your Urgency Reflection:
              </span>
              <p className="text-xs italic opacity-90 text-[#2c3e2b] dark:text-[#f4e2c6]">
                "{urgencyReflection}"
              </p>
            </div>
          )}

          {/* Large Display Timer */}
          <div className="relative max-w-xs mx-auto p-6 rounded-3xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825]">
            <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-[#2c3e2b] dark:text-[#f4e2c6]">
              {formatTime(secondsRemaining)}
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-[#edeae1] dark:bg-[#281a17] h-1.5 rounded-full overflow-hidden mt-4">
              <div
                className={`h-full transition-all duration-1000 ease-linear ${
                  timerMode === 'impulse' ? 'bg-[#8ba88f]' : timerMode === 'cooling' ? 'bg-[#e6855e]' : 'bg-[#58735c]'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Encouraging Non-Pressuring Message */}
          <div className={`p-4 rounded-2xl max-w-md mx-auto space-y-1 ${
            timerMode === 'impulse'
              ? 'bg-[#8ba88f]/10 border border-[#8ba88f]/20 text-[#58735c] dark:text-[#a89284]'
              : timerMode === 'cooling'
              ? 'bg-[#e6855e]/10 border border-[#e6855e]/20 text-[#c27052] dark:text-[#e6855e]'
              : 'bg-[#58735c]/10 border border-[#58735c]/20 text-[#58735c] dark:text-[#a89284]'
          }`}>
            <p className="text-xs font-bold">
              {timerMode === 'impulse'
                ? 'Still here if you want it after this.'
                : timerMode === 'cooling'
                ? 'Giving high emotions time to settle. A calmer response is always clearer.'
                : 'Space to step back and let your thoughts settle without pressure.'}
            </p>
            <p className="text-[11px] opacity-80 leading-relaxed">
              {timerMode === 'cooling'
                ? 'Feel free to exit early if you have calmed down and feel ready sooner.'
                : 'There is no right or wrong outcome at the end of the timer.'}
            </p>
          </div>

          {/* COOLING-OFF OPTIONAL GROUNDING BOX */}
          {timerMode === 'cooling' && (
            <div className="max-w-md mx-auto text-left">
              <button
                type="button"
                onClick={() => setShowGroundingBox(!showGroundingBox)}
                className="w-full p-3 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#120a08] flex items-center justify-between text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Wind size={15} className="text-[#e6855e]" />
                  <span>Optional Grounding During Wait</span>
                </div>
                {showGroundingBox ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {showGroundingBox && (
                <div className="p-4 rounded-2xl bg-[#fbfaf5] dark:bg-[#1c1210] border border-t-0 border-[#edeae1] dark:border-[#3a2825] space-y-3 mt-1 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-[#221614] border border-[#edeae1] dark:border-[#3a2825]">
                    <span className="font-extrabold text-[#e6855e]">4-7-8 Rhythm:</span>
                    <span className="font-mono font-bold text-[#2c3e2b] dark:text-[#f4e2c6] px-2 py-0.5 rounded-md bg-[#e6855e]/15">
                      {breathPhase}
                    </span>
                  </div>

                  <div className="space-y-1.5 opacity-90 text-[11px] leading-relaxed">
                    <p className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">Physical Check:</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      <li>Unclench your jaw and drop your shoulders</li>
                      <li>Unfurl your fingers if making a fist</li>
                      <li>Take one slow exhale before writing anything</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={togglePause}
              className="px-5 py-2.5 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#1c1210] text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer"
            >
              {status === 'running' ? (
                <>
                  <Pause size={14} />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play size={14} />
                  <span>Resume</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setStatus('ended')}
              className={`px-5 py-2.5 rounded-2xl text-white text-xs font-extrabold transition-all cursor-pointer ${
                timerMode === 'impulse'
                  ? 'bg-[#8ba88f] hover:bg-[#729276]'
                  : timerMode === 'cooling'
                  ? 'bg-[#e6855e] hover:bg-[#d47049]'
                  : 'bg-[#58735c] hover:bg-[#465f4a]'
              }`}
            >
              {timerMode === 'cooling' ? 'Ready sooner - End early' : 'End Pause Early'}
            </button>
          </div>
        </div>
      )}

      {/* TIMER ENDED: MODE-SPECIFIC CHECK-IN */}
      {status === 'ended' && decision === null && (
        <div className="space-y-6 text-center py-2 max-w-md mx-auto">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
            timerMode === 'impulse'
              ? 'bg-[#8ba88f]/20 text-[#8ba88f]'
              : timerMode === 'cooling'
              ? 'bg-[#e6855e]/20 text-[#e6855e]'
              : 'bg-[#58735c]/20 text-[#58735c]'
          }`}>
            <Clock size={24} />
          </div>

          <div className="space-y-1">
            <h4 className="font-extrabold text-lg text-[#2c3e2b] dark:text-[#f4e2c6]">
              {timerMode === 'impulse' ? 'Pause Completed' : timerMode === 'cooling' ? 'Cooling-Off Buffer Complete' : 'Decision Reflection Window Ended'}
            </h4>
            <p className="text-xs text-[#7e8c7d] dark:text-[#a89284]">
              You took space to step back. Now check in with yourself:
            </p>
            {urgeName && (
              <p className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] italic pt-1">
                "{urgeName}"
              </p>
            )}
          </div>

          <p className="font-extrabold text-sm text-[#2c3e2b] dark:text-[#f4e2c6]">
            {timerMode === 'impulse'
              ? 'Still want to?'
              : timerMode === 'cooling'
              ? 'Ready to respond?'
              : 'Still want to move forward with this?'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setDecision('proceed');
                setStatus('reflected');
              }}
              className="p-4 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#1e1412] hover:border-[#8ba88f] text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] transition-all cursor-pointer space-y-1 text-center"
            >
              <span>
                {timerMode === 'impulse' ? 'Yes, proceed' : timerMode === 'cooling' ? 'Yes, ready to respond' : 'Yes, move forward'}
              </span>
              <p className="text-[10px] font-normal text-[#7e8c7d]">
                {timerMode === 'impulse'
                  ? 'I still feel like doing this'
                  : timerMode === 'cooling'
                  ? 'I feel calm enough to respond thoughtfully'
                  : 'I still feel grounded in this choice'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setDecision('pass');
                setStatus('reflected');
              }}
              className="p-4 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#1e1412] hover:border-[#8ba88f] text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] transition-all cursor-pointer space-y-1 text-center"
            >
              <span>
                {timerMode === 'impulse' ? 'No, pass for now' : timerMode === 'cooling' ? 'No, hold off / wait longer' : 'No, hold off or reconsider'}
              </span>
              <p className="text-[10px] font-normal text-[#7e8c7d]">
                {timerMode === 'impulse'
                  ? 'The urge has passed or weakened'
                  : timerMode === 'cooling'
                  ? 'Need more time or decided not to respond'
                  : 'Decided to wait or take a different path'}
              </p>
            </button>
          </div>
        </div>
      )}

      {/* POST-CHECK REFLECTION (OPTIONAL & SKIPPABLE) */}
      {status === 'reflected' && (
        <div className="space-y-5 max-w-md mx-auto text-center py-2">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8ba88f]">
              Optional Check-In
            </span>
            <h4 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6]">
              How do you feel right now?
            </h4>
            <p className="text-xs text-[#7e8c7d] dark:text-[#a89284]">
              Taking a pause is an act of gentle self-awareness.
            </p>
          </div>

          <textarea
            value={postReflectionText}
            onChange={(e) => setPostReflectionText(e.target.value)}
            placeholder='Optional note on how your body or mind feels... (Skippable)'
            rows={2}
            className="w-full p-3 rounded-2xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium"
          />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className={`w-full py-2.5 px-4 rounded-2xl text-white font-extrabold text-xs transition-all cursor-pointer shadow-3xs ${
                timerMode === 'impulse'
                  ? 'bg-[#8ba88f] hover:bg-[#729276]'
                  : timerMode === 'cooling'
                  ? 'bg-[#e6855e] hover:bg-[#d47049]'
                  : 'bg-[#58735c] hover:bg-[#465f4a]'
              }`}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

