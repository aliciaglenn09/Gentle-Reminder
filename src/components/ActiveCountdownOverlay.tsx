import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, CheckCircle2, Pause, Play, Square, ChevronRight, Sparkles } from 'lucide-react';
import { ActiveCountdownState } from '../types';

interface ActiveCountdownOverlayProps {
  onNavigateToTransitions?: () => void;
}

export default function ActiveCountdownOverlay({ onNavigateToTransitions }: ActiveCountdownOverlayProps) {
  const [countdownState, setCountdownState] = useState<ActiveCountdownState | null>(() => {
    const saved = localStorage.getItem('gentle_active_running_countdown_step');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.isActive) return parsed;
      } catch (e) {}
    }
    return null;
  });

  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem('gentle_active_running_countdown_step');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setCountdownState(parsed && parsed.isActive ? parsed : null);
        } catch (e) {
          setCountdownState(null);
        }
      } else {
        setCountdownState(null);
      }
    };

    window.addEventListener('gentle_countdown_state_changed', handleSync);
    // Also poll every 1s to keep timer display live if event didn't fire
    const interval = setInterval(handleSync, 1000);

    return () => {
      window.removeEventListener('gentle_countdown_state_changed', handleSync);
      clearInterval(interval);
    };
  }, []);

  if (!countdownState || !countdownState.isActive) {
    return null;
  }

  const minsLeft = Math.floor(countdownState.secondsRemaining / 60);
  const secsLeft = (countdownState.secondsRemaining % 60).toString().padStart(2, '0');

  const handleTogglePause = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = { ...countdownState, isPaused: !countdownState.isPaused };
    localStorage.setItem('gentle_active_running_countdown_step', JSON.stringify(nextState));
    window.dispatchEvent(new Event('gentle_countdown_state_changed'));
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    localStorage.removeItem('gentle_active_running_countdown_step');
    window.dispatchEvent(new Event('gentle_countdown_state_changed'));
  };

  const handleCompleteStep = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Dispatch custom event to let CountdownPlanner update step completion
    const savedEventStr = localStorage.getItem('gentle_active_countdown_event');
    if (savedEventStr) {
      try {
        const savedEvent = JSON.parse(savedEventStr);
        const currentIdx = countdownState.currentStepIndex;
        // Mark current step completed in saved event
        const updatedSteps = savedEvent.steps.map((s: any, idx: number) => {
          if (idx === currentIdx || s.id === countdownState.currentStepId) {
            return { ...s, completed: true };
          }
          return s;
        });
        savedEvent.steps = updatedSteps;
        localStorage.setItem('gentle_active_countdown_event', JSON.stringify(savedEvent));

        // Advance to next step if available
        const nextIdx = currentIdx + 1;
        if (nextIdx < savedEvent.steps.length) {
          const nextStep = savedEvent.steps[nextIdx];
          const durMins = (nextStep.durationMinutes || 15) + (nextStep.addedBufferMinutes || 0);
          const nextState: ActiveCountdownState = {
            isActive: true,
            eventId: savedEvent.id,
            eventTitle: savedEvent.title,
            eventTimeFormatted: countdownState.eventTimeFormatted,
            currentStepId: nextStep.id,
            currentStepTitle: nextStep.title,
            currentStepIndex: nextIdx,
            totalSteps: savedEvent.steps.length,
            durationMinutes: durMins,
            secondsRemaining: durMins * 60,
            totalDurationSeconds: durMins * 60,
            isPaused: false,
          };
          localStorage.setItem('gentle_active_running_countdown_step', JSON.stringify(nextState));
        } else {
          // All steps completed!
          localStorage.removeItem('gentle_active_running_countdown_step');
        }
        window.dispatchEvent(new Event('gentle_countdown_state_changed'));
      } catch (err) {
        localStorage.removeItem('gentle_active_running_countdown_step');
        window.dispatchEvent(new Event('gentle_countdown_state_changed'));
      }
    } else {
      localStorage.removeItem('gentle_active_running_countdown_step');
      window.dispatchEvent(new Event('gentle_countdown_state_changed'));
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className="fixed bottom-20 right-4 z-[9990] max-w-xs sm:max-w-sm"
        id="active-countdown-persistent-overlay"
      >
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className="bg-[#1f1614]/95 backdrop-blur-md text-[#f4e2c6] border border-[#c27052]/60 rounded-2xl p-3 shadow-2xl cursor-pointer select-none transition-all hover:scale-[1.02]"
        >
          {/* Main Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${countdownState.isPaused ? 'bg-amber-400' : 'bg-[#c27052]'}`}></span>
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${countdownState.isPaused ? 'bg-amber-400' : 'bg-[#c27052]'}`}></span>
              </span>

              <div className="truncate space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#d98a6c] truncate">
                  {countdownState.currentStepTitle}
                </div>
                <div className="text-xs font-semibold text-[#e3ccb8] truncate">
                  For {countdownState.eventTitle} @ {countdownState.eventTimeFormatted}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-mono font-black text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-800/60">
                {minsLeft}:{secsLeft}
              </span>

              <button
                type="button"
                onClick={handleCompleteStep}
                className="px-3 py-1 rounded-full text-[11px] font-black bg-[#2c3e2b] dark:bg-[#4d332e] text-white hover:bg-black dark:hover:bg-[#5f4039] transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                title="Mark Step Done"
              >
                <CheckCircle2 size={12} />
                <span>Done</span>
              </button>
            </div>
          </div>

          {/* Expanded Controls Drawer */}
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 pt-2.5 border-t border-[#3a2825] space-y-2 text-xs"
            >
              <div className="flex items-center justify-between text-[11px] text-[#a89284]">
                <span>Step {countdownState.currentStepIndex + 1} of {countdownState.totalSteps}</span>
                {onNavigateToTransitions && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigateToTransitions();
                    }}
                    className="text-[#d98a6c] font-bold hover:underline flex items-center gap-0.5"
                  >
                    <span>View Timeline</span>
                    <ChevronRight size={12} />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 hover:bg-white/20 text-[#e3ccb8] transition-all cursor-pointer flex items-center gap-1"
                >
                  {countdownState.isPaused ? <Play size={11} /> : <Pause size={11} />}
                  <span>{countdownState.isPaused ? 'Resume' : 'Pause'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleStop}
                  className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-900/60 hover:bg-rose-800 text-rose-200 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Square size={10} />
                  <span>Stop Countdown</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
