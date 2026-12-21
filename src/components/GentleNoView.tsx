import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MessageCircle, Copy, Check, Sparkles, ArrowLeft, Heart, ShieldAlert } from 'lucide-react';

interface GentleNoViewProps {
  isNightActive?: boolean;
  onBack: () => void;
}

interface NoPhrase {
  id: string;
  phrase: string;
  category: 'simple' | 'events' | 'favors' | 'work' | 'firm';
  note?: string;
}

const GENTLE_NO_PHRASES: NoPhrase[] = [
  // Simple & Direct
  {
    id: 's1',
    phrase: "No, that doesn't work for me.",
    category: 'simple',
    note: 'Simple, direct, and leaves no room for guessing.',
  },
  {
    id: 's2',
    phrase: "That's a no for me, but thank you for thinking of me.",
    category: 'simple',
    note: 'Polite and clear without unnecessary apologies.',
  },
  {
    id: 's3',
    phrase: "I'm going to pass on this.",
    category: 'simple',
    note: 'Short and casual.',
  },
  {
    id: 's4',
    phrase: "I'm not able to do that.",
    category: 'simple',
    note: 'Clear boundary on your capacity.',
  },

  // Events & Invitations
  {
    id: 'e1',
    phrase: "I can't make it this time, but I hope you all have a great time!",
    category: 'events',
    note: 'Friendly way to decline an invitation.',
  },
  {
    id: 'e2',
    phrase: "I need a quiet night in to recharge, so I won't be joining.",
    category: 'events',
    note: 'Honest about needing rest.',
  },
  {
    id: 'e3',
    phrase: "I already have plans for that time, so I can't come.",
    category: 'events',
    note: 'Even plans with yourself count as plans.',
  },
  {
    id: 'e4',
    phrase: "I'm not up for group events right now, but thank you for the invite.",
    category: 'events',
    note: 'Honoring social energy limits.',
  },

  // Favors & Requests
  {
    id: 'f1',
    phrase: "I'm not in a position to help with that right now.",
    category: 'favors',
    note: 'Clear refusal without having to give excuses.',
  },
  {
    id: 'f2',
    phrase: "I can't take that on, but I hope you find someone who can.",
    category: 'favors',
    note: 'Warm refusal for requests.',
  },
  {
    id: 'f3',
    phrase: "I'm not able to lend that out, thank you for understanding.",
    category: 'favors',
    note: 'Material boundary for belongings/money.',
  },
  {
    id: 'f4',
    phrase: "I don't have the bandwidth to support this project right now.",
    category: 'favors',
    note: 'Protects energy reserves.',
  },

  // Work & Projects
  {
    id: 'w1',
    phrase: "My plate is full right now, so I can't take on anything extra.",
    category: 'work',
    note: 'Professional and boundary-protective.',
  },
  {
    id: 'w2',
    phrase: "I don't check work messages after hours, so I will get back to you tomorrow morning.",
    category: 'work',
    note: 'Healthy digital communication boundary.',
  },
  {
    id: 'w3',
    phrase: "I can either focus on this new request or finish [Project], but I can't do both today. Which is the priority?",
    category: 'work',
    note: 'Puts trade-offs back on the requester.',
  },

  // Holding Firm When Pushed
  {
    id: 'p1',
    phrase: "My answer is still no, but thank you.",
    category: 'firm',
    note: 'Calmly repeats the boundary if they ask a second time.',
  },
  {
    id: 'p2',
    phrase: "I've already made up my mind on this, so I'm not going to debate it.",
    category: 'firm',
    note: 'Closes endless debate loops.',
  },
  {
    id: 'p3',
    phrase: "I hear that you want me to do this, but my answer hasn't changed.",
    category: 'firm',
    note: 'Acknowledges their voice while standing firm.',
  },
  {
    id: 'p4',
    phrase: "I'm stepping away from this conversation now.",
    category: 'firm',
    note: 'Action-based exit when words are ignored.',
  },
];

export default function GentleNoView({ isNightActive, onBack }: GentleNoViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'simple' | 'events' | 'favors' | 'work' | 'firm'>('all');

  const categories = [
    { id: 'all', label: 'All Ways' },
    { id: 'simple', label: 'Simple & Direct' },
    { id: 'events', label: 'Invitations' },
    { id: 'favors', label: 'Favors' },
    { id: 'work', label: 'Work & Time' },
    { id: 'firm', label: 'When Pushed' },
  ];

  const filteredPhrases = selectedCategory === 'all'
    ? GENTLE_NO_PHRASES
    : GENTLE_NO_PHRASES.filter((p) => p.category === selectedCategory);

  const handleCopy = (id: string, text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="space-y-5">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
          isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
        }`}
        id="btn-back-from-gentle-no"
      >
        <ArrowLeft size={14} />
        <span>Back to Boundary Buddy</span>
      </button>

      {/* Standing Reminder Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`p-4 sm:p-5 rounded-2xl border ${
          isNightActive
            ? 'bg-[#2b1f1a] border-[#5a3a2d] text-[#f4e2c6]'
            : 'bg-[#faf6ee] border-[#ebdcc4] text-[#2c3e2b] shadow-3xs'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-xl shrink-0 ${
            isNightActive ? 'bg-[#3d2920] text-[#e8a374]' : 'bg-[#f0e3ce] text-[#b86d38]'
          }`}>
            <Heart size={18} />
          </div>
          <div className="space-y-1">
            <h4 className={`font-extrabold text-sm sm:text-base tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              "No" is a complete sentence.
            </h4>
            <p className={`text-xs leading-relaxed ${
              isNightActive ? 'text-[#d4c5b3]' : 'text-[#6e604f]'
            }`}>
              You do not need a complicated reason, an apology, or an excuse to decline something that doesn't fit your capacity or comfort.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 pt-1">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
              selectedCategory === cat.id
                ? isNightActive
                  ? 'bg-[#2b3a4a] border-[#5a7b9c] text-[#f4e2c6]'
                  : 'bg-[#5a7b9c] border-[#5a7b9c] text-white'
                : isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                : 'bg-[#fffdf9] border-[#edeae1] text-[#6e604f] hover:border-[#dcd5c5]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Phrases List */}
      <div className="grid grid-cols-1 gap-2.5">
        {filteredPhrases.map((item) => {
          const isCopied = copiedId === item.id;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] shadow-3xs'
              }`}
              id={`phrase-card-${item.id}`}
            >
              <div className="space-y-1">
                <p className={`text-xs sm:text-sm font-semibold leading-relaxed ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  "{item.phrase}"
                </p>
                {item.note && (
                  <p className={`text-[11px] leading-snug ${
                    isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                  }`}>
                    {item.note}
                  </p>
                )}
              </div>

              <div className="shrink-0 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.phrase)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isCopied
                      ? 'bg-[#8ba88f]/20 text-[#4c6e5d] dark:text-[#8ba88f]'
                      : isNightActive
                      ? 'bg-[#2b201d] text-[#d4c5b3] hover:text-[#f4e2c6] hover:bg-[#3d2d2a]'
                      : 'bg-[#f7f4ec] text-[#6e604f] hover:text-[#2c3e2b] hover:bg-[#ede7da]'
                  }`}
                  title="Copy phrase"
                >
                  {isCopied ? (
                    <>
                      <Check size={13} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
