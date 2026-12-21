import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, Camera, Image as ImageIcon, ArrowRight, ArrowLeft, 
  Trash2, Sparkles, ChevronRight, CheckCircle2, BookMarked,
  Edit3, Plus, ChevronDown, ChevronUp, Lightbulb, RotateCcw
} from 'lucide-react';
import { DeclutterDecisionEntry, DeclutterRuleEntry } from '../types';

interface DeclutterBuddyModuleProps {
  isNightActive?: boolean;
  onOpenReturnTracker?: (itemName?: string) => void;
}

const STORAGE_KEY = 'gentle_reminder_declutter_decisions';
const RULES_STORAGE_KEY = 'gentle_reminder_declutter_rules';

interface QuestionDef {
  id: 'lastUsed' | 'easilyReplaced' | 'feelingImagineGone' | 'buyAgainToday';
  question: string;
  options: string[];
  chipLabel: string;
}

const QUESTIONS: QuestionDef[] = [
  {
    id: 'lastUsed',
    question: "When did you last use this?",
    options: ["Recently", "A while ago", "Can't remember", "Never"],
    chipLabel: "Last used",
  },
  {
    id: 'easilyReplaced',
    question: "If you needed it again, could you replace it easily?",
    options: ["Yes, easily", "No, hard to replace", "Not sure"],
    chipLabel: "Replaceable",
  },
  {
    id: 'feelingImagineGone',
    question: "How does it feel to imagine it gone?",
    options: ["Relieved", "Neutral", "A little uneasy", "Guilty"],
    chipLabel: "Imagine gone",
  },
  {
    id: 'buyAgainToday',
    question: "Would you buy this again today, if you saw it in a store?",
    options: ["Yes", "No", "Not sure"],
    chipLabel: "Buy again today",
  },
];

const EXAMPLE_RULES: string[] = [
  "Haven't worn it in over a year → donate it",
  "Don't know what it goes to → let it go",
  "Missing pieces or parts → let it go",
  "Expired or empty → toss it",
  "Broken and I haven't fixed it in 6 months → let it go",
  "Duplicate of something I already have → let it go",
  "Bought it for a specific event that's passed → let it go",
  "Doesn't fit anymore → donate it",
  "I forgot I owned it until just now → let it go",
  "Holding onto it 'just in case' and can't remember the case → let it go",
  "Gift I never asked for and don't use → donate it",
  "Cracked, stained, or visibly worn beyond use → toss it",
];

export default function DeclutterBuddyModule({ 
  isNightActive = false,
  onOpenReturnTracker,
}: DeclutterBuddyModuleProps) {
  // Navigation & Flow State
  const [activeView, setActiveView] = useState<'main' | 'decide_entry' | 'decide_questions' | 'decide_results' | 'rules_list'>('main');

  // Decision Entry State
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [itemDescription, setItemDescription] = useState<string>('');
  
  // Question State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string | undefined>>({});

  // Rules State
  const [rules, setRules] = useState<DeclutterRuleEntry[]>(() => {
    try {
      const raw = localStorage.getItem(RULES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [newRuleText, setNewRuleText] = useState<string>('');
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editingRuleText, setEditingRuleText] = useState<string>('');
  const [showExamples, setShowExamples] = useState<boolean>(false);

  const handleSelectExampleRule = (exampleText: string) => {
    setNewRuleText(exampleText);
    showToast('Example rule added to input field!');
  };

  // Toast Banner State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // File Inputs
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleAddRule = () => {
    if (!newRuleText.trim()) return;
    const newRule: DeclutterRuleEntry = {
      id: `rule_${Date.now()}`,
      text: newRuleText.trim(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newRule, ...rules];
    setRules(updated);
    try {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save rule:', e);
    }
    setNewRuleText('');
    showToast('Rule saved');
  };

  const handleSaveEditRule = (ruleId: string) => {
    if (!editingRuleText.trim()) return;
    const updated = rules.map(r => {
      if (r.id === ruleId) {
        return {
          ...r,
          text: editingRuleText.trim(),
          updatedAt: new Date().toISOString(),
        };
      }
      return r;
    });
    setRules(updated);
    try {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save rule:', e);
    }
    setEditingRuleId(null);
    setEditingRuleText('');
    showToast('Rule updated');
  };

  const handleDeleteRule = (ruleId: string) => {
    if (!window.confirm('Delete this rule?')) return;
    const updated = rules.filter(r => r.id !== ruleId);
    setRules(updated);
    try {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to delete rule:', e);
    }
    if (editingRuleId === ruleId) {
      setEditingRuleId(null);
      setEditingRuleText('');
    }
    showToast('Rule deleted');
  };

  const resetDecisionFlow = () => {
    setPhotoDataUrl(null);
    setItemDescription('');
    setCurrentQuestionIdx(0);
    setAnswers({});
  };

  const handleStartDecide = () => {
    setCurrentQuestionIdx(0);
    setAnswers({});
    setActiveView('decide_questions');
  };

  const handlePhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 1000;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
          setPhotoDataUrl(dataUrl);
        }
      };
      if (typeof event.target?.result === 'string') {
        img.src = event.target.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSelectAnswer = (qId: string, answer: string) => {
    const updated = { ...answers, [qId]: answer };
    setAnswers(updated);
    if (currentQuestionIdx < QUESTIONS.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      setActiveView('decide_results');
    }
  };

  const handleSkipQuestion = (qId: string) => {
    const updated = { ...answers, [qId]: undefined };
    setAnswers(updated);
    if (currentQuestionIdx < QUESTIONS.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      setActiveView('decide_results');
    }
  };

  const handleSaveDecision = (action: 'Keep' | 'Let Go' | 'Not Sure Yet') => {
    try {
      const newEntry: DeclutterDecisionEntry = {
        id: `declutter_decide_${Date.now()}`,
        photo: photoDataUrl || null,
        description: itemDescription.trim() || undefined,
        answers: {
          lastUsed: answers['lastUsed'],
          easilyReplaced: answers['easilyReplaced'],
          feelingImagineGone: answers['feelingImagineGone'],
          buyAgainToday: answers['buyAgainToday'],
        },
        action,
        timestamp: new Date().toISOString(),
      };

      const existingRaw = localStorage.getItem(STORAGE_KEY);
      const existing: DeclutterDecisionEntry[] = existingRaw ? JSON.parse(existingRaw) : [];
      const updated = [newEntry, ...existing];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      resetDecisionFlow();
      setActiveView('main');
      showToast(`Decision saved ("${action}")`);
    } catch (e) {
      console.error('Failed to save declutter decision:', e);
      resetDecisionFlow();
      setActiveView('main');
      showToast('Decision recorded');
    }
  };

  // Invisible file inputs
  const hiddenFileInputs = (
    <>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoSelected}
        className="hidden"
        id="declutter-camera-input"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoSelected}
        className="hidden"
        id="declutter-gallery-input"
      />
    </>
  );

  return (
    <div className="space-y-6" id="declutter-buddy-module">
      {hiddenFileInputs}

      {/* Toast Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-2xl bg-[#e6ede8] dark:bg-[#1a2e22] border border-[#bcd3c0] dark:border-[#2d4d38] text-xs font-bold text-[#2c3e2b] dark:text-[#a5d6a7] flex items-center gap-2 shadow-xs"
          >
            <CheckCircle2 size={16} className="text-[#8ba88f] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VIEW 1: MAIN DECLUTTER DECIDER SCREEN */}
      {activeView === 'main' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Main Title Banner */}
          <div className="p-5 rounded-3xl border border-[#e5decb] bg-[#f7f2e8] space-y-2 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#e8dfcf] flex items-center justify-center text-[#73573f] shrink-0">
                <Package size={20} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#2c3e2b] tracking-tight">
                  Declutter Decider
                </h2>
                <p className="text-xs text-[#5c4a3b] leading-relaxed">
                  Sort through physical items and decide what to keep, let go, or review without pressure or guilt.
                </p>
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Card 1: Decide on This */}
            <button
              type="button"
              onClick={() => {
                resetDecisionFlow();
                setActiveView('decide_entry');
              }}
              className="p-5 rounded-3xl border border-[#edeae1] bg-[#fbfaf5] hover:bg-[#f5f1e8] hover:border-[#dcd5c5] text-left transition-all group cursor-pointer space-y-3 flex flex-col justify-between shadow-3xs"
              id="card-decide-on-this"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-2xl bg-[#f0ede6] text-[#715c48] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#2c3e2b] group-hover:text-[#8c6d52] transition-colors">
                    Decide on This
                  </h3>
                  <p className="text-xs text-[#7e8c7d] leading-relaxed mt-0.5">
                    Four simple questions to see a single item clearly and decide what to do next.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-[#8c6d52]">
                <span>Start decision flow</span>
                <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {/* Card 2: My Declutter Rules */}
            <button
              type="button"
              onClick={() => setActiveView('rules_list')}
              className="p-5 rounded-3xl border border-[#edeae1] bg-[#fbfaf5] hover:bg-[#f5f1e8] hover:border-[#dcd5c5] text-left transition-all group cursor-pointer space-y-3 flex flex-col justify-between shadow-3xs"
              id="card-my-declutter-rules"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-2xl bg-[#f0ede6] text-[#715c48] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <BookMarked size={18} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#f4efe8] text-[#8c6d52] border border-[#e5dfd3]">
                    Your own reminders
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#2c3e2b] group-hover:text-[#8c6d52] transition-colors">
                    My Declutter Rules
                  </h3>
                  <p className="text-xs text-[#7e8c7d] leading-relaxed mt-0.5">
                    Save the rules you tend to follow, so you don't have to re-decide every time.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-[#8c6d52]">
                <span>View rules list</span>
                <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </div>
        </motion.div>
      )}

      {/* VIEW 2: DECIDE ON THIS — ENTRY SCREEN */}
      {activeView === 'decide_entry' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Header & Back Button */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveView('main')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b] transition-colors cursor-pointer"
              id="btn-back-to-declutter-main"
            >
              <ArrowLeft size={15} />
              <span>Back to Declutter Decider</span>
            </button>
          </div>

          <div className="p-5 sm:p-6 rounded-3xl border border-[#edeae1] bg-[#fdfbf7] space-y-5 shadow-2xs">
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-black text-[#2c3e2b]">
                What are you deciding about?
              </h2>
              <p className="text-xs text-[#7e8c7d] leading-relaxed">
                Attach a photo for your visual reference, or describe it in a few words. Neither is required!
              </p>
            </div>

            {/* Photo Section */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-[#2c3e2b] block">
                Item Photo (Optional)
              </label>

              {photoDataUrl ? (
                <div className="relative inline-block rounded-2xl overflow-hidden border border-[#edeae1] bg-[#f5f2eb]">
                  <img
                    src={photoDataUrl}
                    alt="Selected item"
                    className="max-h-48 w-auto object-cover rounded-2xl"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(null)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
                    title="Remove photo"
                    id="btn-remove-item-photo"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="p-3.5 rounded-2xl border border-dashed border-[#d8d3c5] bg-[#fbfaf5] hover:bg-[#f5f1e8] flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
                    id="btn-take-photo"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#f0ede6] flex items-center justify-center text-[#715c48] shrink-0 group-hover:scale-105 transition-transform">
                      <Camera size={16} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#2c3e2b]">Take Photo</div>
                      <div className="text-[10px] text-[#7e8c7d]">Use device camera</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="p-3.5 rounded-2xl border border-dashed border-[#d8d3c5] bg-[#fbfaf5] hover:bg-[#f5f1e8] flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
                    id="btn-choose-photo"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#f0ede6] flex items-center justify-center text-[#715c48] shrink-0 group-hover:scale-105 transition-transform">
                      <ImageIcon size={16} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#2c3e2b]">Choose Photo</div>
                      <div className="text-[10px] text-[#7e8c7d]">Select from gallery</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Description Text Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[#2c3e2b] block">
                Item Description (Optional)
              </label>
              <input
                type="text"
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                placeholder="or just describe it in a few words"
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#edeae1] bg-[#fbfaf5] text-xs text-[#2c3e2b] placeholder-[#a89284] focus:outline-hidden"
                id="input-item-description"
              />
            </div>

            <p className="text-[11px] text-[#7e8c7d] italic leading-relaxed">
              Photos are for your own visual reference only. No automatic image recognition or object analysis is performed.
            </p>

            {/* Start Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleStartDecide}
                className="w-full py-3 px-4 rounded-2xl bg-[#8c6d52] text-white font-bold text-xs hover:bg-[#785b42] transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                id="btn-start-decide-flow"
              >
                <span>Start</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* VIEW 3: DECIDE ON THIS — QUESTIONS */}
      {activeView === 'decide_questions' && (
        <motion.div
          key={`q-${currentQuestionIdx}`}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          className="space-y-5"
        >
          {/* Header & Back Button */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (currentQuestionIdx > 0) {
                  setCurrentQuestionIdx(prev => prev - 1);
                } else {
                  setActiveView('decide_entry');
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b] transition-colors cursor-pointer"
              id="btn-back-question"
            >
              <ArrowLeft size={15} />
              <span>Back</span>
            </button>
            <span className="text-xs font-extrabold text-[#7e8c7d]">
              Question {currentQuestionIdx + 1} of {QUESTIONS.length}
            </span>
          </div>

          {/* Visual Context (Photo & Description) */}
          {(photoDataUrl || itemDescription.trim()) && (
            <div className="p-3 rounded-2xl border border-[#edeae1] bg-[#fbfaf5] flex items-center gap-3">
              {photoDataUrl && (
                <img
                  src={photoDataUrl}
                  alt="Item reference"
                  className="w-12 h-12 rounded-xl object-cover border border-[#edeae1] shrink-0"
                />
              )}
              {itemDescription.trim() && (
                <div className="text-xs font-bold text-[#2c3e2b] truncate">
                  "{itemDescription.trim()}"
                </div>
              )}
            </div>
          )}

          {/* Question Card */}
          <div className="p-5 sm:p-6 rounded-3xl border border-[#edeae1] bg-[#fdfbf7] space-y-5 shadow-2xs">
            <h2 className="text-base sm:text-lg font-black text-[#2c3e2b]">
              {QUESTIONS[currentQuestionIdx].question}
            </h2>

            {/* Choice Options */}
            <div className="space-y-2.5">
              {QUESTIONS[currentQuestionIdx].options.map((option, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectAnswer(QUESTIONS[currentQuestionIdx].id, option)}
                  className="w-full p-3.5 rounded-2xl border border-[#edeae1] bg-[#fbfaf5] hover:bg-[#f5f1e8] text-left text-xs font-bold text-[#2c3e2b] transition-all cursor-pointer flex items-center justify-between group"
                  id={`btn-option-${idx}`}
                >
                  <span>{option}</span>
                  <ChevronRight size={15} className="text-[#8c6d52] opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>

            {/* Skip Option */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => handleSkipQuestion(QUESTIONS[currentQuestionIdx].id)}
                className="text-xs font-medium text-[#7e8c7d] hover:text-[#2c3e2b] hover:underline cursor-pointer"
                id="btn-skip-question"
              >
                Skip this one
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* VIEW 4: DECIDE ON THIS — RESULTS SCREEN */}
      {activeView === 'decide_results' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="p-5 sm:p-6 rounded-3xl border border-[#edeae1] bg-[#fdfbf7] space-y-5 text-center sm:text-left shadow-2xs">
            
            {/* Top Thumbnail & Description */}
            {(photoDataUrl || itemDescription.trim()) && (
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                {photoDataUrl && (
                  <img
                    src={photoDataUrl}
                    alt="Deciding item"
                    className="max-h-48 w-auto rounded-2xl object-cover border border-[#edeae1] shadow-xs"
                  />
                )}
                {itemDescription.trim() && (
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7e8c7d] block">
                      Item Description
                    </span>
                    <p className="text-sm font-bold text-[#2c3e2b] mt-0.5">
                      "{itemDescription.trim()}"
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Reflected Answers as Simple Labeled Chips */}
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7e8c7d] block">
                Your Reflected Answers
              </span>
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                {QUESTIONS.map((q) => {
                  const val = answers[q.id];
                  if (!val) return null;
                  return (
                    <div
                      key={q.id}
                      className="px-3 py-1.5 rounded-xl border border-[#edeae1] bg-[#fbfaf5] text-xs"
                    >
                      <span className="text-[#7e8c7d]">{q.chipLabel}: </span>
                      <span className="font-bold text-[#2c3e2b]">{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Static Framing Line */}
            <div className="p-3.5 rounded-2xl bg-[#f5f1e8] border border-[#e8e2d5]">
              <p className="text-xs font-medium text-[#5c4938] text-center">
                This is just a way to see it clearly. The decision is still yours.
              </p>
            </div>

            {/* Neutral Action Buttons (Equal Visual Weight, No Red/Green, No Checkmark/X) */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7e8c7d] block text-center sm:text-left">
                What do you feel like doing?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSaveDecision('Keep')}
                  className="py-3 px-4 rounded-2xl border border-[#d8d3c5] bg-[#fbfaf5] hover:bg-[#ede8dc] text-[#2c3e2b] font-bold text-xs transition-colors cursor-pointer shadow-xs text-center"
                  id="btn-action-keep"
                >
                  Keep
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveDecision('Let Go')}
                  className="py-3 px-4 rounded-2xl border border-[#d8d3c5] bg-[#fbfaf5] hover:bg-[#ede8dc] text-[#2c3e2b] font-bold text-xs transition-colors cursor-pointer shadow-xs text-center"
                  id="btn-action-let-go"
                >
                  Let Go
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveDecision('Not Sure Yet')}
                  className="py-3 px-4 rounded-2xl border border-[#d8d3c5] bg-[#fbfaf5] hover:bg-[#ede8dc] text-[#2c3e2b] font-bold text-xs transition-colors cursor-pointer shadow-xs text-center"
                  id="btn-action-not-sure-yet"
                >
                  Not Sure Yet
                </button>
              </div>
            </div>

            {/* Return Window Tracker Secondary Link */}
            <div className="pt-4 mt-2 border-t border-[#edeae1] dark:border-[#3a2825] space-y-1.5 text-center sm:text-left">
              <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] leading-relaxed">
                Could this go back instead? Some items — even without a strict return window, like Costco or certain Amazon purchases — might be returnable.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (onOpenReturnTracker) {
                    onOpenReturnTracker(itemDescription.trim() || undefined);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8c6d52] dark:text-[#d98a6c] hover:text-[#785b42] dark:hover:text-[#e5a085] underline cursor-pointer pt-0.5"
                id="btn-check-return-window-tracker"
              >
                <RotateCcw size={13} className="shrink-0" />
                <span>Check Return Window Tracker</span>
              </button>
            </div>

          </div>
        </motion.div>
      )}

      {/* VIEW 5: MY DECLUTTER RULES LIST SCREEN */}
      {activeView === 'rules_list' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Header & Back Button */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingRuleId(null);
                setActiveView('main');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b] transition-colors cursor-pointer"
              id="btn-back-to-declutter-main-from-rules"
            >
              <ArrowLeft size={15} />
              <span>Back to Declutter Decider</span>
            </button>
          </div>

          <div className="p-5 sm:p-6 rounded-3xl border border-[#edeae1] bg-[#fdfbf7] space-y-5 shadow-2xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <BookMarked size={18} className="text-[#8c6d52]" />
                <h2 className="text-base sm:text-lg font-black text-[#2c3e2b]">
                  My Declutter Rules
                </h2>
              </div>
              <p className="text-xs text-[#7e8c7d] leading-relaxed">
                Save the rules you tend to follow, so you don't have to re-decide every time.
              </p>
            </div>

            {/* Add New Rule Form */}
            <div className="space-y-2.5 p-4 rounded-2xl border border-[#edeae1] bg-[#fbfaf5]">
              <label className="text-xs font-extrabold text-[#2c3e2b] block">
                Add a Rule
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={newRuleText}
                  onChange={(e) => setNewRuleText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddRule();
                    }
                  }}
                  placeholder="e.g. Cables I can't identify → let go"
                  className="flex-1 px-3.5 py-2.5 rounded-2xl border border-[#edeae1] bg-[#fdfbf7] text-xs text-[#2c3e2b] placeholder-[#a89284] focus:outline-hidden"
                  id="input-new-rule-text"
                />
                <button
                  type="button"
                  onClick={handleAddRule}
                  disabled={!newRuleText.trim()}
                  className="px-4 py-2.5 rounded-2xl bg-[#8c6d52] text-white font-bold text-xs hover:bg-[#785b42] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 flex items-center justify-center gap-1.5"
                  id="btn-save-rule"
                >
                  <Plus size={15} />
                  <span>Save Rule</span>
                </button>
              </div>
            </div>

            {/* Collapsible Example Rules Section */}
            <div className="rounded-2xl border border-[#edeae1] bg-[#fbfaf5] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowExamples(!showExamples)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#f5f1e8] transition-colors cursor-pointer group"
                id="btn-toggle-example-rules"
              >
                <div className="flex items-center gap-2">
                  <Lightbulb size={16} className="text-[#8c6d52]" />
                  <span className="text-xs font-bold text-[#2c3e2b]">
                    Need ideas? Browse example rules
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[#7e8c7d]">
                  <span className="text-[10px] font-extrabold bg-[#edeae1] text-[#715c48] px-2 py-0.5 rounded-full">
                    {EXAMPLE_RULES.length} ideas
                  </span>
                  {showExamples ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              <AnimatePresence>
                {showExamples && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 pt-2 border-t border-[#edeae1] space-y-3">
                      <p className="text-[11px] text-[#7e8c7d] leading-relaxed">
                        Tap any rule below to fill the text box above. You can edit the wording before saving, or save as-is.
                      </p>
                      <div className="flex flex-col gap-2">
                        {EXAMPLE_RULES.map((example, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectExampleRule(example)}
                            className="p-3 rounded-xl border border-[#edeae1] bg-[#fdfbf7] hover:bg-[#f4efe8] hover:border-[#8c6d52] text-left text-xs font-medium text-[#2c3e2b] transition-all cursor-pointer flex items-center justify-between gap-2 group"
                            id={`btn-example-rule-${idx}`}
                          >
                            <span className="leading-snug">{example}</span>
                            <span className="text-[10px] font-bold text-[#8c6d52] bg-[#f4efe8] group-hover:bg-[#8c6d52] group-hover:text-white px-2 py-1 rounded-lg transition-colors shrink-0 flex items-center gap-1">
                              <Plus size={11} />
                              <span>Use</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Saved Rules List */}
            <div className="space-y-3 pt-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7e8c7d] block">
                Your Saved Rules ({rules.length})
              </span>

              {rules.length === 0 ? (
                <div className="p-6 text-center rounded-2xl border border-dashed border-[#d8d3c5] bg-[#fbfaf5] space-y-1">
                  <p className="text-xs text-[#7e8c7d] leading-relaxed">
                    Nothing here yet. Add a rule above whenever you notice a pattern in what you tend to keep or let go.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {rules.map((rule) => {
                    const isEditing = editingRuleId === rule.id;

                    if (isEditing) {
                      return (
                        <div
                          key={rule.id}
                          className="p-4 rounded-2xl border border-[#8c6d52] bg-[#fbfaf5] space-y-3"
                          id={`edit-rule-box-${rule.id}`}
                        >
                          <textarea
                            value={editingRuleText}
                            onChange={(e) => setEditingRuleText(e.target.value)}
                            rows={2}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#edeae1] bg-[#fdfbf7] text-xs text-[#2c3e2b] focus:outline-hidden resize-none"
                            id={`input-edit-rule-text-${rule.id}`}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteRule(rule.id)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#b85a4f] hover:bg-[#fce8e6] transition-colors cursor-pointer flex items-center gap-1"
                              id={`btn-delete-rule-${rule.id}`}
                            >
                              <Trash2 size={13} />
                              <span>Delete Rule</span>
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRuleId(null);
                                  setEditingRuleText('');
                                }}
                                className="px-3 py-1.5 rounded-xl border border-[#d8d3c5] text-xs font-bold text-[#7e8c7d] hover:bg-[#ede8dc] transition-colors cursor-pointer"
                                id={`btn-cancel-edit-rule-${rule.id}`}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEditRule(rule.id)}
                                disabled={!editingRuleText.trim()}
                                className="px-3 py-1.5 rounded-xl bg-[#8c6d52] text-white font-bold text-xs hover:bg-[#785b42] disabled:opacity-50 transition-colors cursor-pointer"
                                id={`btn-save-edit-rule-${rule.id}`}
                              >
                                Save Changes
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={rule.id}
                        className="p-4 rounded-2xl border border-[#edeae1] bg-[#fbfaf5] hover:bg-[#f5f1e8] flex items-start justify-between gap-3 group cursor-pointer transition-colors"
                        onClick={() => {
                          setEditingRuleId(rule.id);
                          setEditingRuleText(rule.text);
                        }}
                        id={`rule-item-${rule.id}`}
                      >
                        <p className="text-xs font-bold text-[#2c3e2b] leading-relaxed pt-0.5">
                          {rule.text}
                        </p>
                        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRuleId(rule.id);
                              setEditingRuleText(rule.text);
                            }}
                            className="p-1.5 rounded-xl text-[#7e8c7d] hover:text-[#8c6d52] hover:bg-[#f0ede6] transition-colors cursor-pointer"
                            title="Edit rule"
                            id={`btn-edit-rule-${rule.id}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRule(rule.id)}
                            className="p-1.5 rounded-xl text-[#7e8c7d] hover:text-[#b85a4f] hover:bg-[#fce8e6] transition-colors cursor-pointer"
                            title="Delete rule"
                            id={`btn-delete-rule-quick-${rule.id}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
