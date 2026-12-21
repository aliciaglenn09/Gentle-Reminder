import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, Play, Pause, RotateCcw, Clock, Sparkles, CheckCircle2, 
  Ticket, ArrowRight, ShieldCheck, Heart, BookOpen, AlertCircle, Plus,
  FileText, Check, Link2, ExternalLink, ChevronDown, ChevronUp
} from 'lucide-react';
import { SchoolAssignment } from '../types';

interface FocusForStudyModuleProps {
  initialGoal?: string;
  initialAssignment?: SchoolAssignment;
  onAddPlannerTask?: (taskTitle: string) => void;
  onOpenPermissionSlip?: (permissionText: string) => void;
  isNightActive?: boolean;
}

const LOCAL_STORAGE_STUDY_NOTES_KEY = 'gentle_reminder_my_study_notes';
const LOCAL_STORAGE_SCRATCHPAD_KEY = 'gentle_reminder_study_scratchpad';

const UNCONVENTIONAL_TRICKS = [
  "Chew the same gum flavor while studying and while testing — your brain uses matching sensory cues to recall information",
  "Explain the material out loud to a pet, stuffed animal, or empty chair — teaching it exposes what you don't actually understand yet",
  "Write key facts in cursive or with your non-dominant hand — the extra effort forces real encoding instead of passive copying",
  "Read your notes out loud in a silly voice or accent — novelty and movement create a stronger memory trace than silent reading",
  "Study in the same seat or outfit you'll wear on test day — matching your environment helps your brain recall it later",
  "Doodle exaggerated, ridiculous images next to dry facts — the weirder the image, the easier it is to remember",
  "Give yourself just 2 minutes before you \"have to\" start — you don't need to feel ready, you just need to survive 2 minutes",
  "Stand on one leg or pace while reviewing flashcards — light movement keeps your brain more alert than sitting still"
];

const STUDY_PRESETS = [
  { label: '5-Min Messy Warmup', minutes: 5, description: 'Zero pressure. Just open document & write bullet points.' },
  { label: '15-Min Quick Sprint', minutes: 15, description: 'Short focused burst on a single subsection.' },
  { label: '25-Min Pomodoro', minutes: 25, description: 'Classic steady focus window.' },
  { label: '45-Min Deep Study', minutes: 45, description: 'Sustained reading or essay drafting.' },
];

const GENTLE_REFRAMINGS = [
  "Putting this off is often about the size of the task feeling bigger than it is, not about not caring. Let's make it smaller.",
  "Anxiety around starting usually comes from trying to write the final draft first. You have permission to start messy.",
  "You don't need to feel motivated to start. Action creates momentum, not the other way around.",
  "Five minutes of imperfect work counts infinitely more than hours of worrying about perfection.",
  "Procrastination is an emotional buffer, not a character flaw. Be gentle with yourself today."
];

export default function FocusForStudyModule({
  initialGoal = '',
  initialAssignment,
  onAddPlannerTask,
  onOpenPermissionSlip,
  isNightActive = false,
}: FocusForStudyModuleProps) {
  // Goal State
  const [studyGoal, setStudyGoal] = useState<string>(
    initialGoal || (initialAssignment ? `Start ${initialAssignment.title}` : '')
  );
  const [selectedMinutes, setSelectedMinutes] = useState<number>(15);

  // Timer State
  const [secondsRemaining, setSecondsRemaining] = useState<number>(15 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  // Unconventional Study Tricks Collapsible State
  const [isTricksOpen, setIsTricksOpen] = useState<boolean>(false);

  // Persistent My Study Notes
  const [studyNotes, setStudyNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_STUDY_NOTES_KEY) || '';
    } catch {
      return '';
    }
  });

  // Micro thoughts / Scratchpad during session
  const [scratchpadNotes, setScratchpadNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_SCRATCHPAD_KEY) || '';
    } catch {
      return '';
    }
  });

  const [currentReframingIdx, setCurrentReframingIdx] = useState<number>(0);

  // Anxiety & Procrastination Helper Modal/Drawer state inside study focus
  const [showAnxietyHelp, setShowAnxietyHelp] = useState<boolean>(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Autosave My Study Notes
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_STUDY_NOTES_KEY, studyNotes);
    } catch (e) {
      console.error('Failed to save study notes:', e);
    }
  }, [studyNotes]);

  // Autosave Scratchpad Notes
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_SCRATCHPAD_KEY, scratchpadNotes);
    } catch (e) {
      console.error('Failed to save scratchpad notes:', e);
    }
  }, [scratchpadNotes]);

  // Helper to extract URLs from text for tappable links
  const extractUrls = (text: string): string[] => {
    if (!text) return [];
    const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
    const matches = text.match(urlRegex);
    if (!matches) return [];
    const cleaned = matches.map((u) => u.replace(/[.,)!?]+$/, ''));
    return Array.from(new Set(cleaned.filter((u) => u.length > 3)));
  };

  const detectedStudyNoteUrls = extractUrls(studyNotes);
  const detectedScratchpadUrls = extractUrls(scratchpadNotes);

  // Sync initialGoal / initialAssignment if changed
  useEffect(() => {
    if (initialGoal) {
      setStudyGoal(initialGoal);
    } else if (initialAssignment) {
      setStudyGoal(`Start ${initialAssignment.title}`);
    }
  }, [initialGoal, initialAssignment]);

  // Handle Timer Countdown
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current as NodeJS.Timeout);
            setIsRunning(false);
            setIsCompleted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const handleSelectPreset = (mins: number) => {
    setSelectedMinutes(mins);
    setSecondsRemaining(mins * 60);
    setIsRunning(false);
    setIsCompleted(false);
  };

  const toggleTimer = () => {
    if (secondsRemaining <= 0) {
      setSecondsRemaining(selectedMinutes * 60);
      setIsCompleted(false);
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsRemaining(selectedMinutes * 60);
    setIsCompleted(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.max(
    0,
    Math.min(100, ((selectedMinutes * 60 - secondsRemaining) / (selectedMinutes * 60)) * 100)
  );

  const triggerNextReframing = () => {
    setCurrentReframingIdx((prev) => (prev + 1) % GENTLE_REFRAMINGS.length);
  };

  const handleAddGoalToPlanner = () => {
    if (!studyGoal.trim()) return;
    onAddPlannerTask?.(`Study Session: ${studyGoal.trim()}`);
    setActionNotice(`Added "${studyGoal.trim()}" to Today's Tasks!`);
    setTimeout(() => setActionNotice(null), 3500);
  };

  return (
    <div className="space-y-5 select-none" id="focus-for-study-module">
      {/* Toast Notice */}
      <AnimatePresence>
        {actionNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-2xl bg-[#2c3e2b] text-white text-xs font-bold flex items-center gap-2 shadow-md"
          >
            <CheckCircle2 size={16} className="text-[#8ba88f]" />
            <span>{actionNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div className={`p-4 sm:p-5 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#f1ede4]'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
              <GraduationCap size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6] tracking-tight flex items-center gap-2">
                <span>Focus for Study</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e6ede8] text-[#2c3e2b] dark:bg-[#2e3b2e] dark:text-[#a5d6a7]">
                  Low-Pressure Timer
                </span>
              </h3>
              <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0] leading-relaxed max-w-xl">
                A gentle, goal-oriented study timer designed to lower starting friction, dissolve perfectionist anxiety, and celebrate small momentum.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAnxietyHelp(!showAnxietyHelp)}
          className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            showAnxietyHelp
              ? 'bg-[#8ba88f] border-[#8ba88f] text-white shadow-2xs'
              : 'bg-white dark:bg-[#281a17] border-[#edeae1] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0] hover:bg-gray-50'
          }`}
        >
          <Heart size={14} className={showAnxietyHelp ? 'text-white' : 'text-[#8ba88f]'} />
          <span>Feeling Stuck or Anxious?</span>
        </button>
      </div>

      {/* Gentle Reframing Banner for Anxiety & Procrastination */}
      <AnimatePresence>
        {showAnxietyHelp && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-4 sm:p-5 rounded-3xl border space-y-3.5 overflow-hidden ${
              isNightActive ? 'bg-[#221614] border-[#3e2a26]' : 'bg-[#f3f7f4] border-[#d3e3d6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                <Sparkles size={16} className="text-[#8ba88f]" />
                <span>Procrastination & Anxiety Gentle Reframe</span>
              </div>
              <button
                type="button"
                onClick={triggerNextReframing}
                className="text-[11px] font-bold text-[#8ba88f] hover:underline cursor-pointer"
              >
                Next Thought ↻
              </button>
            </div>

            <div className="p-3.5 bg-white dark:bg-[#1a110f] rounded-2xl border border-[#d3e3d6] dark:border-[#3a2825] space-y-2">
              <p className="text-xs text-[#2c3e2b] dark:text-[#f4e2c6] italic font-medium leading-relaxed">
                🌿 "{GENTLE_REFRAMINGS[currentReframingIdx]}"
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  handleSelectPreset(5);
                  if (!studyGoal) setStudyGoal('5-minute messy draft or outline');
                  setShowAnxietyHelp(false);
                }}
                className="p-3 rounded-2xl bg-white dark:bg-[#1a110f] border border-[#edeae1] dark:border-[#3a2825] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all"
              >
                <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1">
                  <Clock size={13} className="text-[#8ba88f]" />
                  <span>5-Min Messy Warmup</span>
                </div>
                <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                  Commit to just 5 minutes. Stop whenever you want.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onOpenPermissionSlip) {
                    onOpenPermissionSlip('Permission to write a terrible first draft.');
                  } else {
                    setActionNotice('Permission granted: Permission to write a terrible first draft!');
                    setTimeout(() => setActionNotice(null), 3500);
                  }
                }}
                className="p-3 rounded-2xl bg-white dark:bg-[#1a110f] border border-[#edeae1] dark:border-[#3a2825] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all"
              >
                <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1">
                  <Ticket size={13} className="text-[#8ba88f]" />
                  <span>Permission to Start Messy</span>
                </div>
                <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                  Remind yourself that bad first drafts count as progress.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStudyGoal('Open document, write title & 3 bullet points');
                  handleSelectPreset(5);
                  setShowAnxietyHelp(false);
                }}
                className="p-3 rounded-2xl bg-white dark:bg-[#1a110f] border border-[#edeae1] dark:border-[#3a2825] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all"
              >
                <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1">
                  <FileText size={13} className="text-[#8ba88f]" />
                  <span>Make Goal Tiny</span>
                </div>
                <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                  Shrink goal to just opening the document and typing 3 words.
                </p>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Focus Study Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: Study Goal & Preset Selectors */}
        <div className={`p-5 rounded-3xl border space-y-4 lg:col-span-1 ${
          isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#f1ede4]'
        }`}>
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <BookOpen size={14} className="text-[#8ba88f]" />
                <span>Specific Study Goal</span>
              </span>
              <span className="text-[10px] text-[#7e8c7d] font-normal">
                Avoid open-ended study
              </span>
            </label>

            <input
              type="text"
              value={studyGoal}
              onChange={(e) => setStudyGoal(e.target.value)}
              placeholder="e.g. Review Chapter 3 or draft 1 page"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#251816] text-xs text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden font-medium"
            />
            {studyGoal && (
              <button
                type="button"
                onClick={handleAddGoalToPlanner}
                className="text-[10px] font-bold text-[#8ba88f] hover:underline flex items-center gap-1 cursor-pointer pt-0.5"
              >
                <Plus size={11} />
                <span>Add goal as task in Today's Planner</span>
              </button>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
            <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
              Session Duration
            </label>

            <div className="space-y-2">
              {STUDY_PRESETS.map((preset) => (
                <button
                  key={preset.minutes}
                  type="button"
                  onClick={() => handleSelectPreset(preset.minutes)}
                  className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedMinutes === preset.minutes
                      ? 'bg-[#e6ede8] dark:bg-[#2e3b2e] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                      : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#a89284] hover:border-[#d6cebf]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{preset.label}</span>
                    <span>{preset.minutes}m</span>
                  </div>
                  <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284] mt-0.5">
                    {preset.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Unconventional (But Real) Study Tricks Section */}
          <div className="pt-3 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
            <button
              type="button"
              onClick={() => setIsTricksOpen(!isTricksOpen)}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
              id="btn-toggle-unconventional-tricks"
            >
              <div className="space-y-0.5">
                <div className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                  <Sparkles size={14} className="text-[#8ba88f]" />
                  <span>Unconventional (But Real) Study Tricks</span>
                </div>
                <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284] leading-relaxed">
                  A little weird, backed by how memory actually works.
                </p>
              </div>
              <div className={`p-1.5 rounded-xl transition-colors shrink-0 ${
                isNightActive ? 'bg-[#251816] text-[#a89284] group-hover:text-[#f4e2c6]' : 'bg-[#f5f2eb] text-[#7e8c7d] group-hover:text-[#2c3e2b]'
              }`}>
                {isTricksOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </div>
            </button>

            <AnimatePresence>
              {isTricksOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden pt-3 space-y-2"
                >
                  <ul className="space-y-2">
                    {UNCONVENTIONAL_TRICKS.map((trick, index) => {
                      const parts = trick.split(' — ');
                      const boldTitle = parts[0];
                      const explanation = parts[1];
                      return (
                        <li
                          key={index}
                          className="p-2.5 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#251816] text-xs leading-relaxed"
                        >
                          <span className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                            {boldTitle}
                          </span>
                          {explanation && (
                            <span className="text-[#627261] dark:text-[#a89284]"> — {explanation}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* My Study Notes Section */}
          <div className="space-y-2 pt-3 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
            <div className="space-y-0.5">
              <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                <FileText size={14} className="text-[#8ba88f]" />
                <span>My Study Notes</span>
              </label>
              <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284] leading-relaxed">
                Jot down what's working for you — a gum flavor, an outfit, a favorite sound to study to.
              </p>
            </div>

            <textarea
              rows={3}
              value={studyNotes}
              onChange={(e) => setStudyNotes(e.target.value)}
              placeholder="Notes, links, whatever helps you remember what worked..."
              className="w-full px-3 py-2 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#251816] text-xs text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden leading-relaxed resize-y min-h-[72px]"
              id="textarea-my-study-notes"
            />

            {detectedStudyNoteUrls.length > 0 && (
              <div className="space-y-1 pt-1">
                <span className="text-[10px] font-bold text-[#7e8c7d] dark:text-[#a89284] flex items-center gap-1">
                  <Link2 size={11} className="text-[#8ba88f]" />
                  <span>Tap link to open:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {detectedStudyNoteUrls.map((url, idx) => {
                    const href = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
                    return (
                      <a
                        key={idx}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4c6e5d] dark:text-[#a5d6a7] bg-[#e6ede8] dark:bg-[#2e3b2e] hover:bg-[#d8e3da] dark:hover:bg-[#384838] px-2.5 py-1 rounded-xl transition-colors max-w-full break-all cursor-pointer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink size={11} className="shrink-0 text-[#8ba88f]" />
                        <span className="truncate max-w-[200px]">{url}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center / Right Column: Interactive Study Timer & Scratchpad */}
        <div className={`p-5 sm:p-6 rounded-3xl border lg:col-span-2 flex flex-col justify-between space-y-6 ${
          isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-white border-[#f1ede4]'
        }`}>
          {/* Top: Goal Badge & Progress Bar */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                <GraduationCap size={16} className="text-[#8ba88f]" />
                <span>Goal: {studyGoal || 'General Study Session'}</span>
              </span>
              <span className="text-[11px] font-bold text-[#8ba88f]">
                {Math.round(progressPercent)}% completed
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 rounded-full bg-[#f0eee6] dark:bg-[#2a1c1a] overflow-hidden">
              <div
                className="h-full bg-[#8ba88f] transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Center: Big Countdown Display */}
          <div className="text-center py-4 space-y-3">
            <div className="inline-block p-6 sm:p-8 rounded-3xl bg-[#fbfaf5] dark:bg-[#251816] border border-[#edeae1] dark:border-[#3a2825] shadow-2xs">
              <div className="font-mono text-5xl sm:text-6xl font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] tracking-tight">
                {formatTime(secondsRemaining)}
              </div>
              <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] font-semibold mt-1">
                {isRunning ? '🟢 Focus session in progress' : isCompleted ? '🎉 Warmup finished!' : 'Ready to start'}
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={toggleTimer}
                className={`px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm text-white transition-all cursor-pointer flex items-center gap-2 shadow-2xs ${
                  isRunning
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-[#8ba88f] hover:bg-[#729276]'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause size={16} />
                    <span>Pause Session</span>
                  </>
                ) : (
                  <>
                    <Play size={16} />
                    <span>{secondsRemaining === selectedMinutes * 60 ? 'Start Study Focus' : 'Resume'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetTimer}
                className="p-3 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#281a17] text-[#5a6a59] dark:text-[#fceee0] hover:bg-gray-50 cursor-pointer transition-colors"
                title="Reset timer"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>

          {/* Completion State Banner */}
          {isCompleted && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-2xl bg-[#e6ede8] dark:bg-[#2e3b2e] border border-[#8ba88f] text-[#2c3e2b] dark:text-[#a5d6a7] space-y-2 text-center"
            >
              <h4 className="font-extrabold text-sm flex items-center justify-center gap-1.5">
                <Sparkles size={16} />
                <span>Study Session Complete!</span>
              </h4>
              <p className="text-xs text-[#4a5849] dark:text-[#e3ccb8]">
                Great effort! Any step, no matter how small, breaks procrastination and builds genuine momentum.
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelectPreset(15)}
                  className="px-3 py-1.5 rounded-xl bg-[#8ba88f] text-white text-xs font-bold cursor-pointer hover:bg-[#729276]"
                >
                  Add +15 Minutes
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="px-3 py-1.5 rounded-xl border border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold cursor-pointer"
                >
                  Done for now
                </button>
              </div>
            </motion.div>
          )}

          {/* Bottom: Scratchpad / Working Notes */}
          <div className="space-y-1 pt-2 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
            <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center justify-between">
              <span>Rough Thoughts & Outline Scratchpad</span>
              <span className="text-[10px] text-[#7e8c7d] font-normal">
                Type messy notes freely
              </span>
            </label>
            <textarea
              rows={2}
              value={scratchpadNotes}
              onChange={(e) => setScratchpadNotes(e.target.value)}
              placeholder="Dump initial ideas, bullet points, or questions here..."
              className="w-full px-3 py-2 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#251816] text-xs text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
              id="textarea-scratchpad"
            />
            {detectedScratchpadUrls.length > 0 && (
              <div className="space-y-1 pt-1">
                <span className="text-[10px] font-bold text-[#7e8c7d] dark:text-[#a89284] flex items-center gap-1">
                  <Link2 size={11} className="text-[#8ba88f]" />
                  <span>Tap link to open:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {detectedScratchpadUrls.map((url, idx) => {
                    const href = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
                    return (
                      <a
                        key={idx}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4c6e5d] dark:text-[#a5d6a7] bg-[#e6ede8] dark:bg-[#2e3b2e] hover:bg-[#d8e3da] dark:hover:bg-[#384838] px-2.5 py-1 rounded-xl transition-colors max-w-full break-all cursor-pointer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink size={11} className="shrink-0 text-[#8ba88f]" />
                        <span className="truncate max-w-[200px]">{url}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
