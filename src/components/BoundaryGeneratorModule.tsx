import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Save,
  RotateCcw,
  Heart,
  Shield,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';

export interface CustomBoundaryEntry {
  id: string;
  trigger: string;
  feeling: string;
  internalBoundary: string;
  statedBoundary: string;
  backupLine: string;
  reflections?: {
    id: string;
    text: string;
    createdAt: string;
  }[];
  createdAt: string;
  updatedAt?: string;
}

export const LOCAL_STORAGE_MY_BOUNDARIES_KEY = 'my_boundaries_v1';

interface BoundaryGeneratorModuleProps {
  isNightActive?: boolean;
  onBack: () => void;
  onSavedToMyBoundaries: () => void;
}

const COMMON_FEELINGS = [
  'Overwhelmed',
  'Pressured',
  'Drained',
  'Resentful',
  'Anxious',
  'Guilty',
  'Frustrated',
  'Disrespected',
  'Exhausted',
  'Unheard',
];

const INTERNAL_IDEAS = [
  "My rest and mental peace are important.",
  "Their emotional reaction is theirs to manage, not mine to fix.",
  "I don't have to reply or answer right away.",
  "I am allowed to leave when I feel uncomfortable or tired.",
  "I don't need to justify or defend my personal preferences.",
  "Saying no does not make me a bad or selfish person.",
];

const STATED_PRESETS = [
  "I'm not able to take that on right now, but thanks for thinking of me.",
  "I need my evenings to rest, so I won't be replying after hours.",
  "I care about you, but I don't have the energy to talk about this heavy topic right now.",
  "I prefer to keep that item private, so I won't be able to lend it.",
  "I see things differently, and I'd like to leave it there.",
  "I'm not really up for hugs today — a wave works for me!",
];

const BACKUP_PRESETS = [
  "Like I mentioned earlier, I'm not able to do that right now. Talk to you later.",
  "My answer is still no, but thank you for understanding.",
  "I already gave my answer on this, and it hasn't changed.",
  "I'm going to step away from this conversation now.",
  "I need you to respect my decision on this.",
];

export default function BoundaryGeneratorModule({
  isNightActive,
  onBack,
  onSavedToMyBoundaries,
}: BoundaryGeneratorModuleProps) {
  // Step: 1 (Trigger), 2 (Feelings), 3 (Internal), 4 (Stated), 5 (Backup), 6 (Review)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form state
  const [trigger, setTrigger] = useState('');
  const [feeling, setFeeling] = useState('');
  const [internalBoundary, setInternalBoundary] = useState('');
  const [statedBoundary, setStatedBoundary] = useState('');
  const [backupLine, setBackupLine] = useState('');

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Prefill default stated/backup suggestions when entering steps if blank
  const handleProceedFromFeelings = () => {
    if (!statedBoundary.trim()) {
      if (trigger.toLowerCase().includes('text') || trigger.toLowerCase().includes('call') || trigger.toLowerCase().includes('phone') || trigger.toLowerCase().includes('night')) {
        setStatedBoundary("I don't check messages or calls during my downtime, so I'll get back to you during the day.");
      } else if (trigger.toLowerCase().includes('favor') || trigger.toLowerCase().includes('help') || trigger.toLowerCase().includes('work') || trigger.toLowerCase().includes('task')) {
        setStatedBoundary("I'm not able to take this on right now, but thank you for checking with me.");
      } else if (trigger.toLowerCase().includes('lend') || trigger.toLowerCase().includes('money') || trigger.toLowerCase().includes('borrow')) {
        setStatedBoundary("I'm not comfortable lending that out, but I hope you find what you need.");
      } else {
        setStatedBoundary("I'm not able to do that right now, but thank you for understanding.");
      }
    }
    if (!backupLine.trim()) {
      setBackupLine("Like I mentioned, my answer is still no. I'm going to step away for now.");
    }
    setCurrentStep(3);
  };

  const handleSaveBoundary = () => {
    try {
      const newEntry: CustomBoundaryEntry = {
        id: 'boundary_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        trigger: trigger.trim() || 'Untitled Situation',
        feeling: feeling.trim(),
        internalBoundary: internalBoundary.trim(),
        statedBoundary: statedBoundary.trim(),
        backupLine: backupLine.trim(),
        createdAt: new Date().toISOString(),
      };

      const raw = localStorage.getItem(LOCAL_STORAGE_MY_BOUNDARIES_KEY);
      const existing: CustomBoundaryEntry[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(LOCAL_STORAGE_MY_BOUNDARIES_KEY, JSON.stringify([newEntry, ...existing]));

      setSavedSuccess(true);
      setTimeout(() => {
        onSavedToMyBoundaries();
      }, 1200);
    } catch (e) {
      console.error('Failed to save custom boundary:', e);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bar / Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (currentStep > 1) {
              setCurrentStep((s) => s - 1);
            } else {
              onBack();
            }
          }}
          className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
            isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
          }`}
          id="btn-back-generator"
        >
          <ArrowLeft size={14} />
          <span>{currentStep === 1 ? 'Back to Boundary Buddy' : 'Previous Step'}</span>
        </button>

        <span className={`text-[11px] font-bold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
          Step {currentStep} of 6
        </span>
      </div>

      {/* Progress Dots */}
      <div className="flex items-center gap-1.5 pb-1">
        {[1, 2, 3, 4, 5, 6].map((st) => (
          <div
            key={st}
            className={`h-2 rounded-full transition-all ${
              st === currentStep
                ? 'w-6 bg-[#5a7b9c]'
                : st < currentStep
                ? 'w-2 bg-[#5a7b9c]/50'
                : 'w-2 bg-black/10 dark:bg-white/10'
            }`}
          />
        ))}
      </div>

      {/* STEP 1: What's Happening? */}
      {currentStep === 1 && (
        <motion.div
          key="step1"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              1. What is happening?
            </h3>
            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Describe what triggered you to need this boundary. What happened or keeps happening?
            </p>
          </div>

          <textarea
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            rows={3}
            placeholder="e.g. My coworker messages me late at night about tasks, or my family member gives uninvited advice on my choices."
            className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm focus:outline-none transition-all ${
              isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#7a9bbd]'
                : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#5a7b9c] shadow-3xs'
            }`}
            id="input-generator-trigger"
          />

          {/* Prompt Ideas */}
          <div className="space-y-1.5">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}>
              Quick starting ideas:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                "Late night messages / calls",
                "Last minute favor requests",
                "Uninvited advice / criticism",
                "Pressure to lend belongings",
                "Debates that drain my energy",
              ].map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setTrigger(idea)}
                  className={`px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer border ${
                    trigger === idea
                      ? isNightActive
                        ? 'bg-[#2b3a4a] border-[#5a7b9c] text-[#f4e2c6]'
                        : 'bg-[#5a7b9c] border-[#5a7b9c] text-white'
                      : isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                      : 'bg-[#fffdf9] border-[#edeae1] text-[#4a5849] hover:border-[#dcd5c5]'
                  }`}
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98"
              id="btn-step1-next"
            >
              <span>Next: How it feels</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 2: How It Makes Me Feel */}
      {currentStep === 2 && (
        <motion.div
          key="step2"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              2. How does it make you feel?
            </h3>
            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Clarifying your feeling shows why this limit matters to you. Complete the "I feel..." statement.
            </p>
          </div>

          <div className={`p-4 rounded-2xl border ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
          }`}>
            <span className={`text-xs font-bold block mb-1.5 ${
              isNightActive ? 'text-[#d0c2b2]' : 'text-[#4a5849]'
            }`}>
              I feel...
            </span>
            <input
              type="text"
              value={feeling}
              onChange={(e) => setFeeling(e.target.value)}
              placeholder="e.g. drained, overwhelmed, or pressured"
              className={`w-full p-3 rounded-xl border text-xs sm:text-sm focus:outline-none transition-all ${
                isNightActive
                  ? 'bg-[#150d0b] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#7a9bbd]'
                  : 'bg-[#fffdf8] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#5a7b9c]'
              }`}
              id="input-generator-feeling"
            />
          </div>

          {/* Quick feeling tap chips */}
          <div className="space-y-2">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}>
              Tap to choose a feeling:
            </span>
            <div className="flex flex-wrap gap-2">
              {COMMON_FEELINGS.map((feel) => {
                const isSelected = feeling.toLowerCase().includes(feel.toLowerCase());
                return (
                  <button
                    key={feel}
                    type="button"
                    onClick={() => setFeeling(feel)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                      isSelected
                        ? isNightActive
                          ? 'bg-[#3d261e] border-[#d98a6c] text-[#f4e2c6]'
                          : 'bg-[#d98a6c] border-[#d98a6c] text-white'
                        : isNightActive
                        ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                        : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] hover:border-[#dcd5c5]'
                    }`}
                  >
                    {feel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={handleProceedFromFeelings}
              className="px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98"
              id="btn-step2-next"
            >
              <span>Next: Internal boundary</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: My Internal Boundary */}
      {currentStep === 3 && (
        <motion.div
          key="step3"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              3. My internal boundary
            </h3>
            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              What do you privately need? This is what you hold for yourself, whether or not you ever say it out loud.
            </p>
          </div>

          <textarea
            value={internalBoundary}
            onChange={(e) => setInternalBoundary(e.target.value)}
            rows={3}
            placeholder="e.g. I remind myself that my evening rest belongs to me, and I don't have to fix their emergency."
            className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm focus:outline-none transition-all ${
              isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#7a9bbd]'
                : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#5a7b9c] shadow-3xs'
            }`}
            id="input-generator-internal"
          />

          {/* Suggestions */}
          <div className="space-y-1.5">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}>
              Helpful starting reminders:
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {INTERNAL_IDEAS.map((idea, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInternalBoundary(idea)}
                  className={`p-2.5 rounded-xl text-left text-xs transition-all cursor-pointer border ${
                    internalBoundary === idea
                      ? isNightActive
                        ? 'bg-[#2b3a4a] border-[#5a7b9c] text-[#f4e2c6]'
                        : 'bg-[#5a7b9c] border-[#5a7b9c] text-white'
                      : isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                      : 'bg-[#fffdf9] border-[#edeae1] text-[#4a5849] hover:border-[#dcd5c5]'
                  }`}
                >
                  "{idea}"
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(4)}
              className="px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98"
              id="btn-step3-next"
            >
              <span>Next: Stated boundary</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 4: My Stated Boundary */}
      {currentStep === 4 && (
        <motion.div
          key="step4"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              4. My stated boundary (What to say)
            </h3>
            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              The plain-language version you would say out loud. Keep it short, calm, and simple. You can edit this freely.
            </p>
          </div>

          <textarea
            value={statedBoundary}
            onChange={(e) => setStatedBoundary(e.target.value)}
            rows={3}
            placeholder="e.g. I'm not available to talk during dinner, but I can text you tomorrow."
            className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm focus:outline-none transition-all ${
              isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#7a9bbd]'
                : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#5a7b9c] shadow-3xs'
            }`}
            id="input-generator-stated"
          />

          {/* Preset phrasing cards */}
          <div className="space-y-1.5">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}>
              Or tap a plain-language preset:
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {STATED_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStatedBoundary(preset)}
                  className={`p-2.5 rounded-xl text-left text-xs transition-all cursor-pointer border ${
                    statedBoundary === preset
                      ? isNightActive
                        ? 'bg-[#2b3a4a] border-[#5a7b9c] text-[#f4e2c6]'
                        : 'bg-[#5a7b9c] border-[#5a7b9c] text-white'
                      : isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                      : 'bg-[#fffdf9] border-[#edeae1] text-[#4a5849] hover:border-[#dcd5c5]'
                  }`}
                >
                  "{preset}"
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(5)}
              className="px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98"
              id="btn-step4-next"
            >
              <span>Next: Backup uphold line</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 5: What to Say If I Need to Uphold It */}
      {currentStep === 5 && (
        <motion.div
          key="step5"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              5. What to say if you need to uphold it
            </h3>
            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              A short, calm repeat-and-exit backup line if the other person pushes back or asks again.
            </p>
          </div>

          <textarea
            value={backupLine}
            onChange={(e) => setBackupLine(e.target.value)}
            rows={3}
            placeholder="e.g. Like I said, I'm not available right now. I'll catch up with you another time."
            className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm focus:outline-none transition-all ${
              isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#7a9bbd]'
                : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#5a7b9c] shadow-3xs'
            }`}
            id="input-generator-backup"
          />

          {/* Backup Presets */}
          <div className="space-y-1.5">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}>
              Tap a calm repeat-and-exit line:
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {BACKUP_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setBackupLine(preset)}
                  className={`p-2.5 rounded-xl text-left text-xs transition-all cursor-pointer border ${
                    backupLine === preset
                      ? isNightActive
                        ? 'bg-[#2b3a4a] border-[#5a7b9c] text-[#f4e2c6]'
                        : 'bg-[#5a7b9c] border-[#5a7b9c] text-white'
                      : isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                      : 'bg-[#fffdf9] border-[#edeae1] text-[#4a5849] hover:border-[#dcd5c5]'
                  }`}
                >
                  "{preset}"
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={() => setCurrentStep(6)}
              className="px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98"
              id="btn-step5-next"
            >
              <span>Next: Review & Save</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 6: Review & Save */}
      {currentStep === 6 && (
        <motion.div
          key="step6"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              Review your boundary
            </h3>
            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Here is your personal boundary summary. You can revisit or update this anytime in "My Boundaries".
            </p>
          </div>

          <div className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
          }`}>
            {/* Trigger */}
            <div className="space-y-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                What's happening
              </span>
              <p className={`text-xs sm:text-sm font-medium ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                {trigger || 'Not specified'}
              </p>
            </div>

            {/* Feeling */}
            {feeling && (
              <div className="space-y-1 border-t pt-3 border-black/5 dark:border-white/5">
                <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                  isNightActive ? 'text-[#d98a6c]' : 'text-[#c27052]'
                }`}>
                  How I feel
                </span>
                <p className={`text-xs sm:text-sm font-medium ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  I feel {feeling}
                </p>
              </div>
            )}

            {/* Internal */}
            {internalBoundary && (
              <div className="space-y-1 border-t pt-3 border-black/5 dark:border-white/5">
                <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                  isNightActive ? 'text-[#92b5d8]' : 'text-[#3d658c]'
                }`}>
                  My internal boundary
                </span>
                <p className={`text-xs sm:text-sm leading-relaxed ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  {internalBoundary}
                </p>
              </div>
            )}

            {/* Stated */}
            {statedBoundary && (
              <div className="space-y-1 border-t pt-3 border-black/5 dark:border-white/5">
                <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                  isNightActive ? 'text-[#8ba88f]' : 'text-[#4c6e5d]'
                }`}>
                  What to say out loud
                </span>
                <p className={`text-xs sm:text-sm italic font-semibold leading-relaxed ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  "{statedBoundary}"
                </p>
              </div>
            )}

            {/* Backup */}
            {backupLine && (
              <div className="space-y-1 border-t pt-3 border-black/5 dark:border-white/5">
                <span className={`text-[11px] font-bold uppercase tracking-wider block ${
                  isNightActive ? 'text-[#c29863]' : 'text-[#855f2d]'
                }`}>
                  If I need to uphold it (backup line)
                </span>
                <p className={`text-xs sm:text-sm italic leading-relaxed ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  "{backupLine}"
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              <RotateCcw size={13} />
              <span>Edit answers</span>
            </button>

            <button
              type="button"
              onClick={handleSaveBoundary}
              disabled={savedSuccess}
              className="px-5 py-2.5 rounded-2xl bg-[#2c3e2b] hover:bg-[#3d523c] dark:bg-[#8ba88f] dark:text-[#150d0b] text-white text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98"
              id="btn-save-generator-boundary"
            >
              {savedSuccess ? (
                <>
                  <Check size={16} />
                  <span>Saved to My Boundaries!</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save to My Boundaries</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
