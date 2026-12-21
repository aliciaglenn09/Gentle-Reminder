import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HeartHandshake, ShieldAlert, Sparkles, Check, RotateCcw, Brain, Feather, Info, ChevronRight } from 'lucide-react';

interface RsdGroundingModuleProps {
  isNightActive?: boolean;
}

export default function RsdGroundingModule({ isNightActive = false }: RsdGroundingModuleProps) {
  const [triggerText, setTriggerText] = useState('');
  const [intensity, setIntensity] = useState<number | null>(null);
  const [factsText, setFactsText] = useState('');
  const [assumptionsText, setAssumptionsText] = useState('');
  const [friendText, setFriendText] = useState('');
  const [currentStep, setCurrentStep] = useState<'input' | 'grounding' | 'complete'>('input');

  const groundingPrompts = [
    {
      title: 'Facts vs. Assumptions',
      desc: 'Separate what actually occurred from what your brain projected onto it.',
      prompt: 'What are the objective facts, and what is your brain filling in?'
    },
    {
      title: 'Nervous System Sting',
      desc: 'Rejection or criticism stings register in the brain like physical pain. It is okay that it hurts.',
      prompt: 'Recognize: "My body is treating this sting as urgent danger, but I am safe right now."'
    },
    {
      title: 'The Friend Test',
      desc: 'Offer yourself the exact same benefit of the doubt you would extend to someone you care about.',
      prompt: 'If a friend told you they experienced this exact situation, what would you say to them?'
    }
  ];

  const handleReset = () => {
    setTriggerText('');
    setIntensity(null);
    setFactsText('');
    setAssumptionsText('');
    setFriendText('');
    setCurrentStep('input');
  };

  return (
    <div className={`p-5 sm:p-6 rounded-3xl border space-y-6 ${
      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
    }`} id="reaction-pause-tool">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-[#edeae1] dark:border-[#3a2825] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-[#e6855e]/15 text-[#e6855e]">
            <HeartHandshake size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
              <span>Reaction Pause & Grounding</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-[#e6855e]/15 text-[#e6855e]">
                Emotional Care
              </span>
            </h3>
            <p className="text-xs opacity-80 leading-relaxed">
              A gentle space for moments when a reaction, perceived rejection, or critique feels bigger than the situation.
            </p>
          </div>
        </div>

        {currentStep !== 'input' && (
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw size={13} />
            <span>Start Fresh</span>
          </button>
        )}
      </div>

      {/* STEP 1: INPUT SITUATION & INTENSITY */}
      {currentStep === 'input' && (
        <div className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
              What happened or what comment triggered this reaction? <span className="text-[10px] opacity-70 font-normal">(Optional)</span>
            </label>
            <textarea
              value={triggerText}
              onChange={(e) => setTriggerText(e.target.value)}
              placeholder='e.g. "Someone replied with a short message", "Received feedback on my work", "Felt excluded from a plan"'
              rows={2}
              className="w-full p-3 rounded-2xl border text-xs bg-[#fbfaf5] dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium leading-relaxed"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
              How intense does this emotional sting feel right now?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { level: 1, label: 'Mild Sting', desc: 'Slight discomfort' },
                { level: 2, label: 'Noticeable Heat', desc: 'Brain is racing' },
                { level: 3, label: 'Strong Wave', desc: 'Feels heavy & urgent' },
                { level: 4, label: 'Overwhelming', desc: 'Full body response' },
              ].map((item) => (
                <button
                  key={item.level}
                  type="button"
                  onClick={() => setIntensity(item.level)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    intensity === item.level
                      ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-3xs'
                      : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] hover:border-[#8ba88f]'
                  }`}
                >
                  <p className="font-extrabold text-xs">{item.label}</p>
                  <p className={`text-[10px] ${intensity === item.level ? 'text-white/80' : 'text-[#7e8c7d]'}`}>
                    {item.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep('grounding')}
              className="w-full py-3 px-5 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-3xs"
            >
              <span>Begin Gentle Grounding</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: REFLECTION & GROUNDING CARDS */}
      {currentStep === 'grounding' && (
        <div className="space-y-5">
          {/* Compassionate Gentle Reminder Box */}
          <div className="p-4 rounded-2xl bg-[#e6855e]/10 border border-[#e6855e]/20 space-y-2">
            <div className="flex items-center gap-2 text-[#c27052] dark:text-[#e6855e] font-extrabold text-xs">
              <Feather size={16} />
              <span>Compassionate Reminder</span>
            </div>
            <p className="text-xs leading-relaxed text-[#2c3e2b] dark:text-[#f4e2c6] font-medium">
              It is completely normal for social signals, concise words, or perceived slights to register as an intense threat in our nervous system. Feeling this deeply does not mean you did something wrong or that the worst scenario is happening.
            </p>
          </div>

          {/* Interactive Prompts */}
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825] space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8ba88f]">
                Prompt 1: Separating Facts from Projections
              </span>
              <p className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                What are the plain, observable facts vs. what your brain is interpreting?
              </p>
              <textarea
                value={factsText}
                onChange={(e) => setFactsText(e.target.value)}
                placeholder='Fact: "They said they couldn’t make it." Assumption: "They are mad at me and don’t like me anymore."'
                rows={2}
                className="w-full p-3 rounded-xl border text-xs bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium leading-relaxed"
              />
            </div>

            <div className="p-4 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825] space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8ba88f]">
                Prompt 2: The Compassionate Friend Perspective
              </span>
              <p className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                If a loved friend came to you in this exact situation, what reassurance would you give them?
              </p>
              <textarea
                value={friendText}
                onChange={(e) => setFriendText(e.target.value)}
                placeholder='e.g. "I’d tell them that people get busy, and one interaction doesn’t define their worth."'
                rows={2}
                className="w-full p-3 rounded-xl border text-xs bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium leading-relaxed"
              />
            </div>
          </div>

          {/* Body Grounding Tip */}
          <div className="p-4 rounded-2xl border border-dashed border-[#8ba88f]/50 bg-[#8ba88f]/5 space-y-1 text-center">
            <span className="text-xs font-extrabold text-[#58735c] dark:text-[#a89284]">
              Physical Grounding Check:
            </span>
            <p className="text-xs text-[#2c3e2b] dark:text-[#f4e2c6]">
              Unclench your jaw, drop your shoulders away from your ears, and take one slow, deep breath in... and exhale gently.
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep('input')}
              className="px-4 py-2.5 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-bold text-[#7e8c7d] hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep('complete')}
              className="flex-1 py-2.5 px-5 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-3xs"
            >
              <Check size={15} />
              <span>Complete Pause & Settle</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: COMPLETE / SETTLED */}
      {currentStep === 'complete' && (
        <div className="p-6 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825] text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#8ba88f]/20 text-[#8ba88f] flex items-center justify-center mx-auto">
            <Sparkles size={24} />
          </div>

          <div className="space-y-1 max-w-md mx-auto">
            <h4 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6]">
              Moment Granted Space
            </h4>
            <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] leading-relaxed">
              You gave your nervous system time to pause instead of rushing into an immediate reaction. Whatever happens next, you are worthy of kindness.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="px-6 py-2.5 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white font-extrabold text-xs transition-all cursor-pointer shadow-3xs"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}
