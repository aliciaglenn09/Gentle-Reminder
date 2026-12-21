import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  ArrowRight,
  RotateCcw,
  Save,
  Check,
  HelpCircle,
  User,
  Heart,
  Clock,
  Brain,
  DollarSign,
  Smartphone,
  Sparkles,
  Shield,
  Bookmark,
  MessageCircle,
  Copy,
  AlertTriangle,
  Flag,
  ArrowLeft,
  BookOpen,
  Stamp,
  Ticket,
  CheckCircle2,
} from 'lucide-react';
import ProsAndConsModule from './ProsAndConsModule';
import BoundaryGeneratorModule from './BoundaryGeneratorModule';
import BoundaryPermissionsView from './BoundaryPermissionsView';
import GentleNoView from './GentleNoView';

export interface BoundariesSortEntry {
  id: string;
  situationText: string;
  choices: {
    feelings: 'mine' | 'not_mine' | 'unsure';
    responsibility: 'mine' | 'not_mine' | 'unsure';
    relationship: 'mine' | 'not_mine' | 'unsure';
    reaction: 'mine' | 'not_mine' | 'unsure';
  };
  signature?: string;
  signatureType?: 'typed' | 'drawn';
  signedAt?: string;
  createdAt: string;
}

// Canvas signature pad for drawing official signatures
function CanvasSignaturePad({ onSave, onClear }: { onSave: (dataUrl: string) => void; onClear: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    setIsDrawing(true);
    setHasDrawn(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = '#58735c';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    onSave(canvas.toDataURL());
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    onClear();
  };

  return (
    <div className="space-y-1.5">
      <div className="relative border border-dashed border-[#8ba88f]/50 rounded-xl bg-white dark:bg-[#120a08] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={360}
          height={100}
          className="w-full h-[100px] touch-none cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
        {!hasDrawn && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-gray-400 text-xs italic font-serif">
            Draw your signature here with finger or mouse...
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={clearCanvas}
          className="text-[11px] text-[#e6855e] hover:underline font-bold cursor-pointer"
        >
          Clear Signature
        </button>
      </div>
    </div>
  );
}

export interface BoundaryReflectionEntry {
  id: string;
  boundaryText: string;
  answers: Record<number, 'a' | 'b' | 'skip'>;
  reflectionNoticeText: string;
  createdAt: string;
}

export interface BoundaryNoticeEntry {
  id: string;
  selectedSignals: string[];
  violationFeelings?: string[];
  violationNotes?: string;
  createdAt: string;
}

export const LOCAL_STORAGE_BOUNDARIES_KEY = 'boundaries_sorts_v1';
export const LOCAL_STORAGE_REFLECTIONS_KEY = 'boundaries_reflections_v1';
export const LOCAL_STORAGE_NOTICE_KEY = 'boundaries_notices_v1';

type LaneId = 'feelings' | 'responsibility' | 'relationship' | 'reaction';

interface LaneConfig {
  id: LaneId;
  title: string;
  question: string;
  guidance: string;
  mineExamples: string[];
  notMineExamples: string[];
}

const LANES: LaneConfig[] = [
  {
    id: 'feelings',
    title: 'Feelings',
    question: "Whose feeling is this?",
    guidance: "If you're holding a feeling because of what happened to you, it's likely yours. If you're holding a feeling on behalf of someone else's reaction, it likely belongs to them.",
    mineExamples: [
      "How I feel about what happened",
      "My own emotional reaction",
    ],
    notMineExamples: [
      "How they feel about what happened",
      "Their disappointment or anger",
    ],
  },
  {
    id: 'responsibility',
    title: 'Responsibility',
    question: "Whose choice or responsibility is this?",
    guidance: "Ask: did I make this choice, or am I trying to manage a choice that isn't mine to make?",
    mineExamples: [
      "My choices, words, and actions",
      "Managing my own commitments",
    ],
    notMineExamples: [
      "Their choices and consequences",
      "Fixing their problems for them",
    ],
  },
  {
    id: 'relationship',
    title: 'Relationship',
    question: "Whose relationship is this actually about?",
    guidance: "This is about your connection to the person directly in front of you — not what they have going on with someone else.",
    mineExamples: [
      "My connection to them",
      "How I show up in this dynamic",
    ],
    notMineExamples: [
      "Their relationship with someone else",
      "How two other people interact",
    ],
  },
  {
    id: 'reaction',
    title: 'Reaction',
    question: "Can you change this, or only your response to it?",
    guidance: "You usually can't control what someone else does. You can almost always choose what you do next.",
    mineExamples: [
      "How I respond to their behavior",
      "Setting my own boundaries",
    ],
    notMineExamples: [
      "How they react to my decision",
      "Changing their mindset or tone",
    ],
  },
];

export interface SortExampleLane {
  laneId: LaneId;
  laneTitle: string;
  type: 'mine' | 'not_mine';
  reason: string;
}

export interface SortExampleItem {
  id: string;
  shortLabel: string;
  situation: string;
  lanes: SortExampleLane[];
  closingNote: string;
}

export const SORT_EXAMPLES: SortExampleItem[] = [
  {
    id: 'sort-ex-1',
    shortLabel: 'Did It Anyway',
    situation: 'I said no, and the person did it anyway.',
    lanes: [
      {
        laneId: 'feelings',
        laneTitle: 'Feelings',
        type: 'mine',
        reason: 'My frustration or hurt about what happened is mine to feel.',
      },
      {
        laneId: 'responsibility',
        laneTitle: 'Responsibility',
        type: 'not_mine',
        reason: 'Their choice to go against what I said is their responsibility, not something I caused.',
      },
      {
        laneId: 'relationship',
        laneTitle: 'Relationship',
        type: 'mine',
        reason: 'How I feel about this relationship going forward is mine to sit with.',
      },
      {
        laneId: 'reaction',
        laneTitle: 'Reaction',
        type: 'mine',
        reason: "I can't control that they did it — but how I respond now (What I say, whether I engage again) is mine to decide.",
      },
    ],
    closingNote: "Notice that 'Mine' and 'Not Mine' aren't about who's right — they're about what's actually yours to carry, decide, or respond to.",
  },
  {
    id: 'sort-ex-2',
    shortLabel: 'Guilt Tripping',
    situation: "I said I don't feel comfortable, and they wanted me to feel guilty.",
    lanes: [
      {
        laneId: 'feelings',
        laneTitle: 'Feelings',
        type: 'mine',
        reason: "My discomfort is real and mine — I don't need to justify it.",
      },
      {
        laneId: 'responsibility',
        laneTitle: 'Responsibility',
        type: 'not_mine',
        reason: "Trying to make me feel guilty is their behavior, not something I'm responsible for managing.",
      },
      {
        laneId: 'relationship',
        laneTitle: 'Relationship',
        type: 'mine',
        reason: 'How close I want to stay to this dynamic is mine to decide.',
      },
      {
        laneId: 'reaction',
        laneTitle: 'Reaction',
        type: 'mine',
        reason: "I can't stop them from trying to guilt me — but whether I give in to it is mine to choose.",
      },
    ],
    closingNote: "Notice that 'Mine' and 'Not Mine' aren't about who's right — they're about what's actually yours to carry, decide, or respond to.",
  },
  {
    id: 'sort-ex-3',
    shortLabel: 'Do Everything Myself',
    situation: "They said, 'I guess I'll just do everything myself.'",
    lanes: [
      {
        laneId: 'feelings',
        laneTitle: 'Feelings',
        type: 'mine',
        reason: 'My reaction to the guilt in that comment is mine to notice and manage.',
      },
      {
        laneId: 'responsibility',
        laneTitle: 'Responsibility',
        type: 'not_mine',
        reason: 'Choosing to frame it that way instead of asking directly is their choice, not something I caused.',
      },
      {
        laneId: 'relationship',
        laneTitle: 'Relationship',
        type: 'mine',
        reason: 'How much I let guilt steer this relationship is mine to decide.',
      },
      {
        laneId: 'reaction',
        laneTitle: 'Reaction',
        type: 'mine',
        reason: "I can't control that they said it — I can decide whether I respond to the guilt or to the actual request.",
      },
    ],
    closingNote: 'Feeling guilty doesn\'t mean you did something wrong. Guilt can show up even when a boundary is fair.',
  },
  {
    id: 'sort-ex-4',
    shortLabel: 'Called Selfish',
    situation: "They told me I'm being selfish for saying no.",
    lanes: [
      {
        laneId: 'feelings',
        laneTitle: 'Feelings',
        type: 'mine',
        reason: 'How I feel about being called selfish is mine — I get to decide if that label fits.',
      },
      {
        laneId: 'responsibility',
        laneTitle: 'Responsibility',
        type: 'not_mine',
        reason: 'Their opinion about whether my boundary is reasonable is theirs, not something I have to fix or agree with.',
      },
      {
        laneId: 'relationship',
        laneTitle: 'Relationship',
        type: 'mine',
        reason: 'Whether I want to keep discussing this with them is mine to decide.',
      },
      {
        laneId: 'reaction',
        laneTitle: 'Reaction',
        type: 'mine',
        reason: "I can't stop them from calling it selfish. I can decide not to argue myself out of a boundary because of the label.",
      },
    ],
    closingNote: "Someone disagreeing that your boundary is reasonable doesn't mean they get to override it.",
  },
  {
    id: 'sort-ex-5',
    shortLabel: 'Volunteered My Help',
    situation: "They told someone else I'd help, without asking me first.",
    lanes: [
      {
        laneId: 'feelings',
        laneTitle: 'Feelings',
        type: 'mine',
        reason: 'Feeling put on the spot is a real, mine-to-notice reaction.',
      },
      {
        laneId: 'responsibility',
        laneTitle: 'Responsibility',
        type: 'not_mine',
        reason: 'The choice to commit my time without checking with me first is theirs, not something I have to smooth over.',
      },
      {
        laneId: 'relationship',
        laneTitle: 'Relationship',
        type: 'mine',
        reason: 'How I want to handle being volunteered like this, going forward, is mine to decide.',
      },
      {
        laneId: 'reaction',
        laneTitle: 'Reaction',
        type: 'mine',
        reason: "I can't undo that they already said it. I can decide whether I follow through, and whether I say something about it next time.",
      },
    ],
    closingNote: "Fulfilling a commitment someone else made on your behalf teaches them it worked. You're allowed to let it stay theirs to fix.",
  },
  {
    id: 'sort-ex-6',
    shortLabel: 'Ignoring Advice',
    situation: "They got upset that I didn't take their advice.",
    lanes: [
      {
        laneId: 'feelings',
        laneTitle: 'Feelings',
        type: 'mine',
        reason: "My own judgment about what's right for me is mine to trust.",
      },
      {
        laneId: 'responsibility',
        laneTitle: 'Responsibility',
        type: 'not_mine',
        reason: 'Their reaction to my decision is theirs to manage, not mine to prevent.',
      },
      {
        laneId: 'relationship',
        laneTitle: 'Relationship',
        type: 'mine',
        reason: 'How close I stay to someone who expects agreement is mine to decide.',
      },
      {
        laneId: 'reaction',
        laneTitle: 'Reaction',
        type: 'mine',
        reason: "I can't control their disappointment. I can decide to stand by my own choice anyway.",
      },
    ],
    closingNote: "An opinion offered doesn't create an obligation to follow it.",
  },
];

export interface DecisionExampleAnswer {
  question: string;
  answerChoice: string;
  reason: string;
}

export interface DecisionExampleItem {
  id: string;
  shortLabel: string;
  situation: string;
  lean: 'SPOKEN' | 'INTERNAL';
  answers: DecisionExampleAnswer[];
  result: string;
  closingNote: string;
}

export const DECISION_EXAMPLES: DecisionExampleItem[] = [
  {
    id: 'dec-ex-1',
    shortLabel: 'Family Asking Why',
    situation: "My family keeps asking why I won't come, after I already said no.",
    lean: 'SPOKEN',
    answers: [
      {
        question: "What outcome are you hoping for?",
        answerChoice: "Mainly a change in how the other person acts",
        reason: "I need the follow-up questions to actually stop, not just to keep deflecting them.",
      },
      {
        question: "Does this person have context and capacity to hear this right now?",
        answerChoice: "Yes",
        reason: "This is an ongoing family pattern, not a one-time reaction to bad news.",
      },
      {
        question: "If you don't say anything, would your own behavior still change?",
        answerChoice: "No, this really depends on them knowing",
        reason: "If I never name it, the questions will likely keep coming every time.",
      },
      {
        question: "How does it feel to imagine saying this out loud?",
        answerChoice: "Steady, or a little nervous",
        reason: "Uncomfortable, but this is familiar territory with this family.",
      },
    ],
    result: "I've already answered. I'm not going to keep explaining why.",
    closingNote: "You do not owe an endless justification once a clear no has already been given.",
  },
  {
    id: 'dec-ex-2',
    shortLabel: 'FaceTimed After 10',
    situation: "I said don't call after 10, and they FaceTimed instead.",
    lean: 'SPOKEN',
    answers: [
      {
        question: "What outcome are you hoping for?",
        answerChoice: "Mainly a change in how the other person acts",
        reason: "The specific method doesn't matter — I need the actual contact after 10 to stop.",
      },
      {
        question: "Does this person have context and capacity to hear this right now?",
        answerChoice: "Yes",
        reason: "There's no reason this can't be said plainly.",
      },
      {
        question: "If you don't say anything, would your own behavior still change?",
        answerChoice: "No",
        reason: "If I just start ignoring calls without saying anything, they may keep finding new ways around it.",
      },
      {
        question: "How does it feel to imagine saying this out loud?",
        answerChoice: "Steady, or a little nervous",
        reason: "This is a straightforward clarification, not a confrontation.",
      },
    ],
    result: "The issue isn't whether it was technically a call. I meant no contact after 10, any way it comes in.",
    closingNote: "Clarifying the intent of a boundary closes loopholes without needing an argument.",
  },
  {
    id: 'dec-ex-3',
    shortLabel: 'Manager on Time Off',
    situation: "My manager keeps messaging me during my time off.",
    lean: 'SPOKEN',
    answers: [
      {
        question: "What outcome are you hoping for?",
        answerChoice: "Mainly a change in how the other person acts",
        reason: "I need the after-hours messages to stop, not just to feel less bothered by them.",
      },
      {
        question: "Does this person have context and capacity to hear this right now?",
        answerChoice: "Yes",
        reason: "This is a normal, appropriate work conversation to have.",
      },
      {
        question: "If you don't say anything, would your own behavior still change?",
        answerChoice: "No",
        reason: "If I don't say anything, the expectation of a fast reply will likely just continue.",
      },
      {
        question: "How does it feel to imagine saying this out loud?",
        answerChoice: "Steady, or a little nervous",
        reason: "It can feel risky to say to a manager, but this is a reasonable ask.",
      },
    ],
    result: "I'm not able to respond during my time off. I'll follow up as soon as I'm back.",
    closingNote: "Restating your availability clearly allows professional relationships to stay healthy and respectful.",
  },
  {
    id: 'dec-ex-4',
    shortLabel: 'Assumed Driver',
    situation: "A friend keeps assuming I'll be the one to drive everyone.",
    lean: 'INTERNAL',
    answers: [
      {
        question: "What outcome are you hoping for?",
        answerChoice: "Mainly a change in my own behavior or mindset",
        reason: "I mostly want to stop automatically saying yes before I've actually decided if I want to.",
      },
      {
        question: "Does this person have context and capacity to hear this right now?",
        answerChoice: "Not really, or I'm not sure",
        reason: "This hasn't come up as an actual conversation yet, just an assumption.",
      },
      {
        question: "If you don't say anything, would your own behavior still change?",
        answerChoice: "Yes, I can act on this without saying it out loud",
        reason: "I can just say 'I can't drive this time' when it comes up, without making it a bigger conversation.",
      },
      {
        question: "How does it feel to imagine saying this out loud?",
        answerChoice: "A little anxious",
        reason: "It doesn't feel like it's reached the point of needing a direct conversation yet.",
      },
    ],
    result: "I notice I've been agreeing to this automatically. Next time, I'll just say I can't, without over-explaining.",
    closingNote: "You can change your habits quietly first before deciding if a broader conversation is even necessary.",
  },
  {
    id: 'dec-ex-5',
    shortLabel: 'After-Hours Calls',
    situation: "Telling a coworker I won't answer non-urgent messages after 6 PM",
    lean: 'SPOKEN',
    answers: [
      {
        question: "What outcome are you hoping for?",
        answerChoice: "Mainly a change in how the other person acts",
        reason: "I need them to stop expecting immediate replies outside of working hours.",
      },
      {
        question: "Does this person have context and capacity to hear this right now?",
        answerChoice: "Yes, this seems like a reasonable time",
        reason: "They are reasonable colleagues and clear expectations help everyone.",
      },
      {
        question: "If you don't say anything, would your own behavior still change?",
        answerChoice: "No, this really depends on them knowing",
        reason: "If I never say anything, they will assume I'm always on call.",
      },
      {
        question: "How does it feel to imagine saying this out loud?",
        answerChoice: "Steady, or just a little nervous — normal-nervous",
        reason: "It feels professional and straightforward to state.",
      },
    ],
    result: "I log off at 6 PM, so I'll follow up on non-urgent messages first thing in the morning.",
    closingNote: "Saying a boundary out loud gives clarity and sets predictable expectations for the relationship.",
  },
  {
    id: 'dec-ex-6',
    shortLabel: 'Friend Venting',
    situation: "Feeling drained by a friend who only vents without asking how I'm doing",
    lean: 'INTERNAL',
    answers: [
      {
        question: "What outcome are you hoping for?",
        answerChoice: "Mainly a change in my own behavior or mindset",
        reason: "I want to stop automatically absorbing their crisis energy.",
      },
      {
        question: "Does this person have context and capacity to hear this right now?",
        answerChoice: "Not really, or I'm not sure",
        reason: "They are currently overwhelmed and defensive.",
      },
      {
        question: "If you don't say anything, would your own behavior still change?",
        answerChoice: "Yes, I can act on this without saying it out loud",
        reason: "I can limit calls to 15 minutes and step away without needing a big conversation.",
      },
      {
        question: "How does it feel to imagine saying this out loud?",
        answerChoice: "A little anxious",
        reason: "Having a direct confrontation right now would probably escalate rather than help.",
      },
    ],
    result: "I will listen for 15 minutes, then wrap up the conversation warmly and step away.",
    closingNote: "Holding a boundary internally protects your peace without creating unnecessary conflict.",
  },
];

export type BoundaryTypeId = 'physical' | 'emotional' | 'time_energy' | 'mental' | 'material' | 'digital';

export interface BoundaryTypeItem {
  id: BoundaryTypeId;
  title: string;
  teaser: string;
  description: string;
  holdingThis: string;
  sayingIt: string[];
  ifNotRespected: string;
  whatItsNot: string;
  icon: React.ElementType;
}

const BOUNDARY_TYPES: BoundaryTypeItem[] = [
  {
    id: 'physical',
    title: 'Physical',
    teaser: 'Space, touch, and privacy.',
    description: 'Physical boundaries are about your body, personal space, and privacy. You get to choose who touches you and how close people get.',
    holdingThis: "I take a step back if someone stands too close. I don't open the door if I'm not ready for visitors.",
    sayingIt: [
      "I'm not really a hugger today — a wave works for me!",
      "I need a little more personal space right now, thank you.",
      "I'd rather not be touched right now, but it's great to see you.",
    ],
    ifNotRespected: "I asked for space, so I'm going to step back now.",
    whatItsNot: "You do not have to accept hugs or touch just to be polite. Stepping back protects your comfort — it's not meant to hurt anyone.",
    icon: User,
  },
  {
    id: 'emotional',
    title: 'Emotional',
    teaser: "What you'll carry, and what's not yours to hold.",
    description: "Emotional boundaries protect your energy. You can care about other people without carrying all of their stress or fixing their bad moods.",
    holdingThis: "I remind myself that their feelings belong to them, not me. I step out of the room if I feel pulled to fix their mood.",
    sayingIt: [
      "I hear that you're upset. I can't fix this for you, but I'm here to listen if you want.",
      "I care about you, but I don't have the energy to talk about this heavy topic right now.",
      "I want to support you, but I need to take a break from this conversation.",
    ],
    ifNotRespected: "I already said I can't talk about this right now. I'm going to step away for a bit.",
    whatItsNot: "Caring about someone is different from fixing their problems. Stepping away keeps you steady — it is not a punishment.",
    icon: Heart,
  },
  {
    id: 'time_energy',
    title: 'Time & Energy',
    teaser: 'Your availability and your capacity.',
    description: "Time and energy boundaries are about your schedule and bandwidth. They help you save energy for what matters instead of running on empty.",
    holdingThis: "I close my work at the time I planned, even if there's more to do. I wait to reply to messages until I have time.",
    sayingIt: [
      "I don't have room for this this week — can we check in next week?",
      "I can't take on anything new right now, but thank you for asking me.",
      "I need my evening to rest, so I won't be able to help out tonight.",
    ],
    ifNotRespected: "Like I said before, I can't take this on right now. My answer is still no.",
    whatItsNot: "Saying no to extra tasks is not selfish or lazy. It helps you keep your promises and protect your health.",
    icon: Clock,
  },
  {
    id: 'mental',
    title: 'Mental',
    teaser: 'Your opinions and your right to disagree.',
    description: "Mental boundaries protect your thoughts and beliefs. You are allowed to have your own opinion and disagree without having to defend yourself.",
    holdingThis: "I remind myself that it's okay to disagree silently without trying to prove I'm right.",
    sayingIt: [
      "I see things differently, and that's okay.",
      "I'd rather not debate this topic right now.",
      "We have different opinions on this, so let's talk about something else.",
    ],
    ifNotRespected: "I'm not going to argue about this. Let's move on to another topic.",
    whatItsNot: "You can listen politely without changing your mind. Ending a debate is not an attack on the other person.",
    icon: Brain,
  },
  {
    id: 'material',
    title: 'Material',
    teaser: 'Money and belongings.',
    description: "Material boundaries are about your money and personal things. You get to decide what you lend, share, or keep for yourself.",
    holdingThis: "I decide ahead of time what I am willing to share, so I don't feel pressured on the spot.",
    sayingIt: [
      "I'm not able to lend that out right now, but I hope you find what you need.",
      "I'm not comfortable loaning money, so I'll have to say no.",
      "I prefer to keep that item at home, so I can't lend it.",
    ],
    ifNotRespected: "I already said no to lending that. Please don't ask again.",
    whatItsNot: "Keeping your own belongings or money is not selfish. Your things belong to you to share or keep.",
    icon: DollarSign,
  },
  {
    id: 'digital',
    title: 'Digital',
    teaser: 'Access to your phone, accounts, and location.',
    description: "Digital boundaries are about your phone, messages, and accounts. You choose who has access to your devices and when you reply.",
    holdingThis: "I keep my phone with me and don't feel bad about keeping my screen private.",
    sayingIt: [
      "I like to keep my phone private, thank you for understanding.",
      "I don't check messages after 8 PM, so I'll reply tomorrow morning.",
      "I prefer not to share my passwords or live location.",
    ],
    ifNotRespected: "I already said I keep my phone private. Please stop asking to see it.",
    whatItsNot: "Privacy is normal and healthy. Wanting digital privacy is not the same as hiding something bad.",
    icon: Smartphone,
  },
];

export interface DecisionQuestion {
  id: number;
  question: string;
  choiceA: string;
  choiceB: string;
}

export const DECISION_QUESTIONS: DecisionQuestion[] = [
  {
    id: 0,
    question: "What outcome are you hoping for?",
    choiceA: "Mainly a change in my own behavior or mindset",
    choiceB: "Mainly a change in how the other person acts",
  },
  {
    id: 1,
    question: "Does this person have the context and capacity to hear this right now?",
    choiceA: "Yes, this seems like a reasonable time",
    choiceB: "Not really, or I'm not sure",
  },
  {
    id: 2,
    question: "If you don't say anything, would your own behavior still be able to change?",
    choiceA: "Yes, I can act on this without saying it out loud",
    choiceB: "No, this really depends on them knowing",
  },
  {
    id: 3,
    question: "How does it feel to imagine saying this out loud?",
    choiceA: "Steady, or just a little nervous — normal-nervous",
    choiceB: "Very anxious, dreadful, or unsafe",
  },
];

const VIOLATION_FEELING_CHIPS = [
  'Drained',
  'Guilty',
  'Angry',
  'Frustrated',
  'Small',
  'Anxious',
  'Resentful',
  'Unheard',
  'Pressured',
  'Hesitant',
  'Invisible',
  'Defensive',
];

const RED_FLAGS = [
  "They keep asking or pushing after you already said no.",
  "You feel like you have to give a long explanation or excuse to justify your limit.",
  "You feel guilty, selfish, or 'bad' just for having a normal personal preference.",
  "They give you the silent treatment, guilt-trip, or get angry when you set a limit.",
  "Your boundary is treated as a personal insult or an attack on them.",
  "You find yourself saying yes just to avoid an argument or keep the peace.",
  "They agree to your limit in words, but repeatedly ignore it in their actions.",
  "You feel a sense of dread before contact, or big relief when they leave.",
];

export interface BoundaryPatternItem {
  id: string;
  title: string;
  teaser: string;
  soundLikes: string[];
  whatsHappening: string;
  steadyResponse: string;
}

export const BOUNDARY_PATTERNS: BoundaryPatternItem[] = [
  {
    id: 'pattern-1',
    title: 'Treating "no" as a starting point',
    teaser: '"Why not?" / "Just this once?" / "You always do this."',
    soundLikes: [
      '"Why not?"',
      '"Just this once?"',
      '"You always do this."',
    ],
    whatsHappening: "A reasonable no is being met with repeated follow-up instead of acceptance — the goal is to wear down the answer, not understand it.",
    steadyResponse: "I've already answered. I'm not discussing it further.",
  },
  {
    id: 'pattern-2',
    title: 'Requiring agreement before respect',
    teaser: '"That\'s ridiculous." / "You\'re too sensitive."',
    soundLikes: [
      '"That\'s ridiculous."',
      '"You\'re too sensitive."',
      '"That\'s not a real reason."',
    ],
    whatsHappening: "Someone doesn't have to agree with your boundary to be expected to respect it. Disagreement and disrespect are different things.",
    steadyResponse: "You don't have to see it the way I do. This is still what I need.",
  },
  {
    id: 'pattern-3',
    title: 'Making their feelings your responsibility',
    teaser: '"You made me upset." / "I can\'t help how I feel."',
    soundLikes: [
      '"You made me upset."',
      '"I can\'t help how I feel about this."',
    ],
    whatsHappening: "Their emotional reaction is being framed as something you caused and must fix, rather than something they're feeling and managing.",
    steadyResponse: "I hear that this is hard. I still need to hold this boundary.",
  },
  {
    id: 'pattern-4',
    title: 'Using guilt instead of a direct ask',
    teaser: '"After everything I\'ve done for you."',
    soundLikes: [
      '"After everything I\'ve done for you."',
      '"I guess I\'ll just do it myself."',
    ],
    whatsHappening: "Guilt is being used to make saying no feel costlier than it should — the message underneath is \"you owe me agreement.\"",
    steadyResponse: "I can hear you're disappointed. My answer is still the same.",
  },
  {
    id: 'pattern-5',
    title: 'Technically following the letter, not the spirit',
    teaser: 'Said "don\'t call after 10" — they FaceTime instead.',
    soundLikes: [
      'Said "don\'t call after 10" — they FaceTime instead.',
      'Said "don\'t tell your mother" — they tell someone who they know will pass it along.',
    ],
    whatsHappening: "The boundary is being met with a loophole instead of its actual intent.",
    steadyResponse: "The issue isn't whether it was technically allowed. I meant the intent, not just the letter of it.",
  },
  {
    id: 'pattern-6',
    title: 'Needing forgiveness on their timeline',
    teaser: '"I already apologized." / "Why are you still upset?"',
    soundLikes: [
      '"I already apologized."',
      '"Why are you still upset?"',
      '"We already talked about this."',
    ],
    whatsHappening: "An apology is being treated as something that should immediately end the conversation, rather than the start of rebuilding trust.",
    steadyResponse: "I appreciate the apology. I still need some time with this.",
  },
];

interface BoundariesModuleProps {
  isNightActive?: boolean;
  onNavigateToSettingsSubTab?: (
    subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info',
    dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips' | 'gratitude' | 'boundary_history'
  ) => void;
}

export default function BoundariesModule({ isNightActive, onNavigateToSettingsSubTab }: BoundariesModuleProps) {
  // Navigation inside Boundary Buddy module
  const [activeView, setActiveView] = useState<
    | 'menu'
    | 'library'
    | 'library_detail'
    | 'patterns'
    | 'pattern_detail'
    | 'notice'
    | 'sorter'
    | 'decision'
    | 'generator'
    | 'permissions'
    | 'gentle_no'
    | 'notice_help'
    | 'pros_cons'
  >('menu');

  const [selectedCategory, setSelectedCategory] = useState<BoundaryTypeItem | null>(null);
  const [copiedSayingIndex, setCopiedSayingIndex] = useState<number | null>(null);

  const [selectedPattern, setSelectedPattern] = useState<BoundaryPatternItem | null>(null);
  const [copiedPatternResponse, setCopiedPatternResponse] = useState(false);

  // Hub / Notice Help Session State
  const [scenarioText, setScenarioText] = useState('');
  const [visitedOptions, setVisitedOptions] = useState<string[]>([]);
  const [isFromNoticeHelp, setIsFromNoticeHelp] = useState(false);

  // Notice a Boundary signals & reflection state
  const [selectedSignals, setSelectedSignals] = useState<string[]>([]);
  const [violationFeelings, setViolationFeelings] = useState<string[]>([]);
  const [violationNotes, setViolationNotes] = useState('');
  const [showRedFlags, setShowRedFlags] = useState(true);

  const toggleSignal = (signal: string) => {
    setSelectedSignals((prev) =>
      prev.includes(signal) ? prev.filter((s) => s !== signal) : [...prev, signal]
    );
  };

  const toggleViolationFeeling = (feel: string) => {
    setViolationFeelings((prev) =>
      prev.includes(feel) ? prev.filter((f) => f !== feel) : [...prev, feel]
    );
  };

  const handleSaveNoticeCheckIn = () => {
    try {
      const newEntry: BoundaryNoticeEntry = {
        id: Date.now().toString(),
        selectedSignals,
        violationFeelings,
        violationNotes: violationNotes.trim(),
        createdAt: new Date().toISOString(),
      };
      const raw = localStorage.getItem(LOCAL_STORAGE_NOTICE_KEY);
      const existing: BoundaryNoticeEntry[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(LOCAL_STORAGE_NOTICE_KEY, JSON.stringify([newEntry, ...existing]));
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 2800);
    } catch (e) {
      console.error('Failed to save boundary notice check-in:', e);
    }
    setVisitedOptions([]);
    setScenarioText('');
    setIsFromNoticeHelp(false);
    setActiveView('notice_help');
  };

  const handleCloseNoticeWithoutSaving = () => {
    setSelectedSignals([]);
    setViolationFeelings([]);
    setViolationNotes('');
    setScenarioText('');
    setVisitedOptions([]);
    setIsFromNoticeHelp(false);
    setActiveView('menu');
  };

  const handleExitNoticeHelp = () => {
    setScenarioText('');
    setVisitedOptions([]);
    setIsFromNoticeHelp(false);
    setActiveView('menu');
  };

  // Decision Helper states: 'entry' | 'questions' | 'results' | 'example_list' | 'example_detail'
  const [decisionStep, setDecisionStep] = useState<'entry' | 'questions' | 'results' | 'example_list' | 'example_detail'>('entry');
  const [selectedDecisionExampleId, setSelectedDecisionExampleId] = useState<string>('dec-ex-1');
  const [decisionText, setDecisionText] = useState('');
  const [decisionQuestionIndex, setDecisionQuestionIndex] = useState(0);
  const [decisionAnswers, setDecisionAnswers] = useState<Record<number, 'a' | 'b' | 'skip'>>({});
  const [decisionToast, setDecisionToast] = useState<string | null>(null);
  const [isReflectionSaved, setIsReflectionSaved] = useState(false);

  // Sorter Flow states: 'entry' | 'lanes' | 'results' | 'example_list' | 'example_detail'
  const [sorterStep, setSorterStep] = useState<'entry' | 'lanes' | 'results' | 'example_list' | 'example_detail'>('entry');
  const [selectedSortExampleId, setSelectedSortExampleId] = useState<string>('sort-ex-1');
  const [situationText, setSituationText] = useState('');
  const [currentLaneIndex, setCurrentLaneIndex] = useState(0);

  // User's choices for the 4 lanes
  const [choices, setChoices] = useState<Record<LaneId, 'mine' | 'not_mine' | 'unsure'>>({
    feelings: 'unsure',
    responsibility: 'unsure',
    relationship: 'unsure',
    reaction: 'unsure',
  });

  // Save confirmation toast
  const [saveToast, setSaveToast] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Signature state for Permission to Say No (Permission Slip pattern)
  const [signatureType, setSignatureType] = useState<'typed' | 'drawn'>('typed');
  const [typedName, setTypedName] = useState('Self');
  const [drawnSignatureData, setDrawnSignatureData] = useState('');
  const [copiedSlip, setCopiedSlip] = useState(false);

  const startSorter = () => {
    setChoices({
      feelings: 'unsure',
      responsibility: 'unsure',
      relationship: 'unsure',
      reaction: 'unsure',
    });
    setCurrentLaneIndex(0);
    setSorterStep('lanes');
    setIsSaved(false);
    setCopiedSlip(false);
    setDrawnSignatureData('');
    setTypedName('Self');
  };

  const handleSelectChoice = (choice: 'mine' | 'not_mine' | 'unsure') => {
    const currentLane = LANES[currentLaneIndex];
    setChoices((prev) => ({
      ...prev,
      [currentLane.id]: choice,
    }));

    if (currentLaneIndex < LANES.length - 1) {
      setCurrentLaneIndex((prev) => prev + 1);
    } else {
      setSorterStep('results');
    }
  };

  const handleSave = () => {
    try {
      const effectiveSig = signatureType === 'drawn' ? (drawnSignatureData || 'Handwritten Signature') : (typedName.trim() || 'Self');
      const newEntry: BoundariesSortEntry = {
        id: 'boundary_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        situationText: situationText.trim(),
        choices,
        signature: effectiveSig,
        signatureType,
        signedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      const existingRaw = localStorage.getItem(LOCAL_STORAGE_BOUNDARIES_KEY);
      const existing: BoundariesSortEntry[] = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(LOCAL_STORAGE_BOUNDARIES_KEY, JSON.stringify([newEntry, ...existing]));

      setIsSaved(true);
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 2800);
    } catch (e) {
      console.error('Failed to save boundary sort:', e);
    }
  };

  const handleStartOver = () => {
    setSituationText('');
    setChoices({
      feelings: 'unsure',
      responsibility: 'unsure',
      relationship: 'unsure',
      reaction: 'unsure',
    });
    setCurrentLaneIndex(0);
    setSorterStep('entry');
    setIsSaved(false);
    setCopiedSlip(false);
    setDrawnSignatureData('');
    setTypedName('Self');
  };

  const handleCopySlipText = () => {
    const notMineLines = notMineLanes.map((l) => `• ${l.title}: ${l.notMineExamples[0]}`).join('\n') || 'None';
    const mineLines = mineLanes.map((l) => `• ${l.title}: ${l.mineExamples[0]}`).join('\n') || 'None';
    const tangledLines = unsureLanes.length > 0 ? `\n\nNOTE ON TANGLED LANES:\nYou marked ${unsureLanes.map((l) => l.title).join(', ')} as unsure.` : '';
    const sigText = signatureType === 'drawn' ? '[Handwritten Signature]' : (typedName.trim() || 'Self');
    
    const text = `OFFICIAL PERMISSION SLIP — PERMISSION TO SAY NO\n\nSITUATION:\n"${situationText.trim() || 'General Situation'}"\n\nRELEASING / NOT YOURS TO CARRY:\n${notMineLines}\n\nGRANTED PERMISSION / YOURS TO HOLD:\n${mineLines}${tangledLines}\n\nSigned by: ${sigText}\nDate: ${new Date().toLocaleDateString()}`;
    
    try {
      navigator.clipboard.writeText(text);
      setCopiedSlip(true);
      setTimeout(() => setCopiedSlip(false), 2000);
    } catch (e) {
      console.error('Failed to copy slip text', e);
    }
  };

  const startDecisionHelper = () => {
    setDecisionAnswers({});
    setDecisionQuestionIndex(0);
    setDecisionStep('questions');
    setIsReflectionSaved(false);
  };

  const handleSaveReflection = () => {
    try {
      const skipCount = Object.values(decisionAnswers).filter((v) => v === 'skip').length;
      let noticeText = '';
      if (skipCount >= 3) {
        noticeText = "However you decide to hold this is enough.";
      } else if (decisionAnswers[0] === 'b' && decisionAnswers[2] === 'b') {
        noticeText = "It sounds like this really depends on the other person knowing — that's often a sign a boundary needs to be spoken, not just held.";
      } else if (decisionAnswers[1] === 'b' || decisionAnswers[3] === 'b') {
        noticeText = "It sounds like timing or safety might be a real concern here — that's worth factoring in, however you decide to go.";
      } else {
        noticeText = "It sounds like you have real choice here — either path could work, depending on what feels right to you.";
      }

      const newEntry: BoundaryReflectionEntry = {
        id: 'reflection_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        boundaryText: decisionText.trim(),
        answers: decisionAnswers,
        reflectionNoticeText: noticeText,
        createdAt: new Date().toISOString(),
      };

      const existingRaw = localStorage.getItem(LOCAL_STORAGE_REFLECTIONS_KEY);
      const existing: BoundaryReflectionEntry[] = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(LOCAL_STORAGE_REFLECTIONS_KEY, JSON.stringify([newEntry, ...existing]));

      setIsReflectionSaved(true);
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 2800);
    } catch (e) {
      console.error('Failed to save boundary reflection:', e);
    }
  };

  const handleDecisionChoice = (choice: 'a' | 'b' | 'skip') => {
    setDecisionAnswers((prev) => ({
      ...prev,
      [decisionQuestionIndex]: choice,
    }));

    if (decisionQuestionIndex < DECISION_QUESTIONS.length - 1) {
      setDecisionQuestionIndex((prev) => prev + 1);
    } else {
      setDecisionStep('results');
    }
  };

  const currentLane = LANES[currentLaneIndex];

  // Helper counts for result summaries
  const mineLanes = LANES.filter((l) => choices[l.id] === 'mine');
  const notMineLanes = LANES.filter((l) => choices[l.id] === 'not_mine');
  const unsureLanes = LANES.filter((l) => choices[l.id] === 'unsure');

  return (
    <div className="space-y-4">
      {/* Save Notification Toast */}
      <AnimatePresence>
        {saveToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              isNightActive
                ? 'bg-[#1c221e] border-[#2d3a31] text-[#92c596]'
                : 'bg-[#edf5ee] border-[#cce3d0] text-[#2e5934]'
            }`}
          >
            <Check size={14} />
            <span>Saved to your reflections.</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VIEW 1: MODULE MENU */}
      {activeView === 'menu' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl ${
              isNightActive ? 'bg-[#1e2630] text-[#7a9bbd]' : 'bg-[#eef3f8] text-[#4d7298]'
            }`}>
              <Compass size={18} />
            </div>
            <div>
              <h2 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                Boundary Buddy
              </h2>
              <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                Clarify what is yours to hold and what belongs to others.
              </p>
            </div>
          </div>

          {/* Options Grid / List — Exact Requested Order */}
          <div className="grid grid-cols-1 gap-3">
            {/* 1. Explore Boundary Types (Library) */}
            <div
              onClick={() => {
                setActiveView('library');
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
              }`}
              id="card-explore-boundary-types"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm sm:text-base ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Explore Boundary Types
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f0e9dd] text-[#6e604f]'
                  }`}>
                    Library
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Reference guide covering Physical, Emotional, Time & Energy, Mental, Material, and Digital boundaries.
                </p>
              </div>
              <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`} />
            </div>

            {/* 2. Recognize the Pattern (Reference Library) */}
            <div
              onClick={() => {
                setActiveView('patterns');
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
              }`}
              id="card-recognize-the-pattern"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm sm:text-base ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Recognize the Pattern
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f0e9dd] text-[#6e604f]'
                  }`}>
                    6 Patterns
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Common ways a stated boundary gets pushed on — and how to notice it happening.
                </p>
              </div>
              <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`} />
            </div>

            {/* 3. Notice a Boundary */}
            <div
              onClick={() => {
                setActiveView('notice');
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
              }`}
              id="card-notice-a-boundary"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm sm:text-base ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Notice a Boundary
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f4efe4] text-[#6e604f]'
                  }`}>
                    Signal Check-In
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Notice bodily and emotional signals when a boundary might have been crossed, plus red flag awareness.
                </p>
              </div>
              <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`} />
            </div>

            {/* 4. Sort a Situation */}
            <div
              onClick={() => {
                setActiveView('sorter');
                setSorterStep('entry');
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
              }`}
              id="card-sort-a-situation"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm sm:text-base ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Sort a Situation
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isNightActive ? 'bg-[#3a2825] text-[#d99b26]' : 'bg-[#f7f0e0] text-[#b37a19]'
                  }`}>
                    Mine / Not Mine
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Sort feelings, responsibilities, relationships, and reactions to see a situation more clearly.
                </p>
              </div>
              <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`} />
            </div>

            {/* 5. Should I Say It? */}
            <div
              onClick={() => {
                setActiveView('decision');
                setDecisionStep('entry');
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
              }`}
              id="card-should-i-say-it"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm sm:text-base ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Should I Say It?
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f4efe4] text-[#6e604f]'
                  }`}>
                    Internal / Spoken
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  A few questions to help you decide whether to hold this boundary privately or say it out loud.
                </p>
              </div>
              <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`} />
            </div>

            {/* 6. Boundary Generator */}
            <div
              onClick={() => {
                setActiveView('generator');
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
              }`}
              id="card-boundary-generator"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm sm:text-base ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Boundary Generator
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isNightActive ? 'bg-[#253229] text-[#8ba88f]' : 'bg-[#eef5f0] text-[#4c6e5d]'
                  }`}>
                    Step-by-Step
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Step-by-step guidance to draft what you feel, what you need, what to say, and how to hold firm.
                </p>
              </div>
              <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`} />
            </div>

            {/* 7. Permission to Set Boundaries */}
            <div
              onClick={() => {
                setActiveView('permissions');
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
              }`}
              id="card-permission-to-set-boundaries"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm sm:text-base ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Permission to Set Boundaries
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isNightActive ? 'bg-[#2e261f] text-[#d9a463]' : 'bg-[#fdf4e7] text-[#9c6a28]'
                  }`}>
                    Affirmations
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Short, affirming permission statements reminding you of your right to say no and protect your peace.
                </p>
              </div>
              <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`} />
            </div>

            {/* 8. Gentle Way to Say No */}
            <div
              onClick={() => {
                setActiveView('gentle_no');
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                isNightActive
                  ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                  : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
              }`}
              id="card-gentle-way-to-say-no"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm sm:text-base ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Gentle Way to Say No
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isNightActive ? 'bg-[#33221e] text-[#e89174]' : 'bg-[#fcf0ea] text-[#b85a3c]'
                  }`}>
                    Plain Phrases
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Plain-language declination templates with the standing reminder: "No" is a complete sentence.
                </p>
              </div>
              <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`} />
            </div>
          </div>

          {/* Single link at the bottom to view saved data in Data tab */}
          {onNavigateToSettingsSubTab && (
            <div className="pt-3 pb-1 text-center">
              <button
                type="button"
                onClick={() => onNavigateToSettingsSubTab('data', 'boundary_history')}
                className={`text-xs font-medium underline underline-offset-4 cursor-pointer transition-colors ${
                  isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                }`}
                id="link-boundary-history"
              >
                Boundary History
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: CORE FLOW - SORT A SITUATION */}
      {activeView === 'sorter' && (
        <div className="space-y-5">
          {/* Back to Boundary Buddy Menu, Entry, or Examples */}
          <button
            type="button"
            onClick={() => {
              if (sorterStep === 'example_detail') {
                setSorterStep('example_list');
              } else if (sorterStep === 'example_list') {
                setSorterStep('entry');
              } else if (isFromNoticeHelp) {
                setActiveView('notice_help');
              } else {
                setActiveView('menu');
              }
            }}
            className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            <ArrowLeft size={14} />
            <span>
              {sorterStep === 'example_detail'
                ? 'Back to Examples'
                : sorterStep === 'example_list'
                ? 'Back to Sort a Situation'
                : isFromNoticeHelp
                ? 'Back to What might help right now'
                : 'Back to Boundary Buddy'}
            </span>
          </button>

          {/* STEP 1: ENTRY SCREEN */}
          {sorterStep === 'entry' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  What's a situation you're trying to get clarity on?
                </h3>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Optionally write a sentence or topic below for reference. You can also leave this blank and go straight to sorting.
                </p>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={situationText}
                  onChange={(e) => setSituationText(e.target.value)}
                  placeholder="e.g. my sister's reaction to my move"
                  className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm focus:outline-none transition-all ${
                    isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#7a9bbd]'
                      : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#5a7b9c] shadow-3xs'
                  }`}
                  id="input-boundary-situation"
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSorterStep('example_list');
                    }}
                    className={`text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors py-1 hover:underline underline-offset-4 ${
                      isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                    id="btn-view-sort-example"
                  >
                    <BookOpen size={14} className="text-[#5a7b9c] shrink-0" />
                    <span>See how this works with an example</span>
                  </button>

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={startSorter}
                      className="px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98"
                      id="btn-start-sorting"
                    >
                      <span>Start sorting</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 1.4: EXAMPLE LIST SCREEN (BROWSABLE LIBRARY) */}
          {sorterStep === 'example_list' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#5a7b9c]/15 text-[#5a7b9c] dark:text-[#92b5d8]">
                    Example Library
                  </span>
                </div>
                <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  Sort a Situation Examples
                </h3>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Browse real-world examples to see how different situations sort across the four lanes (Mine vs. Not Mine).
                </p>
              </div>

              {/* Grid of Examples */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {SORT_EXAMPLES.map((ex) => (
                  <div
                    key={ex.id}
                    onClick={() => {
                      setSelectedSortExampleId(ex.id);
                      setSorterStep('example_detail');
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 group active:scale-98 ${
                      isNightActive
                        ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a7b9c] hover:bg-[#221815]'
                        : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#5a7b9c] hover:bg-[#f6f9fc] shadow-3xs'
                    }`}
                    id={`card-sort-example-${ex.id}`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-extrabold text-sm sm:text-base tracking-tight ${
                          isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                        }`}>
                          {ex.shortLabel}
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#5a7b9c]/15 text-[#5a7b9c] dark:text-[#92b5d8]">
                          Example
                        </span>
                      </div>
                      <p className={`text-xs leading-relaxed ${
                        isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                      }`}>
                        "{ex.situation}"
                      </p>
                    </div>

                    <div className={`text-[11px] font-bold flex items-center justify-end gap-1 transition-colors ${
                      isNightActive ? 'text-[#92b5d8]' : 'text-[#3d658c]'
                    }`}>
                      <span>View example</span>
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setSorterStep('entry')}
                  className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                  }`}
                  id="btn-back-from-sort-examples"
                >
                  <ArrowLeft size={14} />
                  <span>Back to Sort a Situation</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 1.5: READ-ONLY WORKED EXAMPLE WALKTHROUGH (DETAIL) */}
          {sorterStep === 'example_detail' && (() => {
            const currentExample = SORT_EXAMPLES.find((ex) => ex.id === selectedSortExampleId) || SORT_EXAMPLES[0];
            const exampleMineLanes = currentExample.lanes.filter((l) => l.type === 'mine');
            const exampleNotMineLanes = currentExample.lanes.filter((l) => l.type === 'not_mine');

            return (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSorterStep('example_list')}
                    className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                      isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Examples</span>
                  </button>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#5a7b9c]/15 text-[#5a7b9c] dark:text-[#92b5d8]">
                    Read-Only Example
                  </span>
                </div>

                {/* Example Walkthrough Card */}
                <div className={`p-5 sm:p-6 rounded-3xl border space-y-5 ${
                  isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
                }`}>
                  {/* Heading */}
                  <div className="space-y-1.5 border-b pb-4 border-black/5 dark:border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#5a7b9c]/15 text-[#5a7b9c] dark:text-[#92b5d8]">
                        Example Walkthrough
                      </span>
                      <span className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                        {currentExample.shortLabel}
                      </span>
                    </div>
                    <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      "{currentExample.situation}"
                    </h3>
                    <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                      Here is how all four lanes sort out for this situation:
                    </p>
                  </div>

                  {/* 2-Column Summary Cards (Matching Sorter Results Pattern) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Column: MINE */}
                    <div className={`p-4 sm:p-5 rounded-2xl border space-y-3.5 ${
                      isNightActive ? 'bg-[#18231c] border-[#293d30]' : 'bg-[#f4f9f5] border-[#d8e8dc]'
                    }`}>
                      <div className="flex items-center justify-between border-b pb-2 border-black/5 dark:border-white/5">
                        <span className={`font-extrabold text-xs sm:text-sm tracking-tight ${
                          isNightActive ? 'text-[#92c596]' : 'text-[#2e5934]'
                        }`}>
                          Yours to hold ({exampleMineLanes.length})
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#8ba88f]/20 text-[#8ba88f]">
                          Mine
                        </span>
                      </div>
                      <ul className="space-y-3">
                        {exampleMineLanes.map((l) => (
                          <li key={l.laneId} className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className={`font-bold text-xs ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                                &bull; {l.laneTitle}
                              </span>
                              <span className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded ${
                                isNightActive ? 'bg-[#293d30] text-[#92c596]' : 'bg-[#d8e8dc] text-[#2e5934]'
                              }`}>
                                Mine
                              </span>
                            </div>
                            <p className={`pl-3 text-xs leading-relaxed ${
                              isNightActive ? 'text-[#d0c2b2]' : 'text-[#4a5849]'
                            }`}>
                              "{l.reason}"
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Column: NOT MINE */}
                    <div className={`p-4 sm:p-5 rounded-2xl border space-y-3.5 ${
                      isNightActive ? 'bg-[#221b19] border-[#3d2e2b]' : 'bg-[#faf6f2] border-[#ebdcd4]'
                    }`}>
                      <div className="flex items-center justify-between border-b pb-2 border-black/5 dark:border-white/5">
                        <span className={`font-extrabold text-xs sm:text-sm tracking-tight ${
                          isNightActive ? 'text-[#d98a6c]' : 'text-[#b85a3c]'
                        }`}>
                          Not yours to carry ({exampleNotMineLanes.length})
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#d98a6c]/20 text-[#d98a6c]">
                          Not Mine
                        </span>
                      </div>
                      <ul className="space-y-3">
                        {exampleNotMineLanes.map((l) => (
                          <li key={l.laneId} className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className={`font-bold text-xs ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                                &bull; {l.laneTitle}
                              </span>
                              <span className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded ${
                                isNightActive ? 'bg-[#3d2e2b] text-[#d98a6c]' : 'bg-[#ebdcd4] text-[#b85a3c]'
                              }`}>
                                Not Mine
                              </span>
                            </div>
                            <p className={`pl-3 text-xs leading-relaxed ${
                              isNightActive ? 'text-[#d0c2b2]' : 'text-[#4a5849]'
                            }`}>
                              "{l.reason}"
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Closing Note */}
                  <div className={`p-4 rounded-2xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                    isNightActive ? 'bg-[#1e1713] border-[#3d2e24] text-[#d4c5b3]' : 'bg-[#fffcf5] border-[#f2e6cf] text-[#6e604f]'
                  }`}>
                    <Sparkles size={16} className="text-[#e29e4b] shrink-0 mt-0.5" />
                    <span>{currentExample.closingNote}</span>
                  </div>
                </div>

                {/* Bottom Action: Try it with my own situation */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => setSorterStep('example_list')}
                    className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                      isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Examples</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSituationText('');
                      setChoices({
                        feelings: 'unsure',
                        responsibility: 'unsure',
                        relationship: 'unsure',
                        reaction: 'unsure',
                      });
                      setCurrentLaneIndex(0);
                      setSorterStep('entry');
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-98"
                    id="btn-try-my-own-situation"
                  >
                    <span>Try it with my own situation</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            );
          })()}

          {/* STEP 2: SEQUENTIAL LANES */}
          {sorterStep === 'lanes' && currentLane && (
            <motion.div
              key={currentLane.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-5"
            >
              {/* Quiet lane indicator dots (4 dots) */}
              <div className="flex items-center justify-between gap-2 border-b pb-3 border-black/5 dark:border-white/5">
                <div className="flex items-center gap-1.5">
                  {LANES.map((lane, idx) => (
                    <div
                      key={lane.id}
                      className={`h-2 rounded-full transition-all ${
                        idx === currentLaneIndex
                          ? 'w-6 bg-[#5a7b9c]'
                          : idx < currentLaneIndex
                          ? 'w-2 bg-[#5a7b9c]/40'
                          : 'w-2 bg-black/10 dark:bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <span className={`text-[11px] font-bold ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Lane {currentLaneIndex + 1} of 4: <span className={isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}>{currentLane.title}</span>
                </span>
              </div>

              {/* Lane Title & Guiding Question */}
              <div className="space-y-1.5">
                <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  {currentLane.question}
                </h3>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  {currentLane.guidance}
                </p>
              </div>

              {/* Two Column Tap Targets (Mine vs Not Mine) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* Column 1: MINE */}
                <button
                  type="button"
                  onClick={() => handleSelectChoice('mine')}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 group active:scale-98 ${
                    isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a7b9c] hover:bg-[#221815]'
                      : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#5a7b9c] hover:bg-[#f6f9fc] shadow-3xs'
                  }`}
                  id={`btn-lane-${currentLane.id}-mine`}
                >
                  <div className="space-y-2">
                    <span className={`font-extrabold text-sm sm:text-base tracking-tight block ${
                      isNightActive ? 'text-[#92b5d8]' : 'text-[#3d658c]'
                    }`}>
                      Mine
                    </span>
                    <div className="space-y-1.5">
                      {currentLane.mineExamples.map((ex, i) => (
                        <div
                          key={i}
                          className={`text-xs px-2.5 py-1.5 rounded-xl border leading-snug ${
                            isNightActive
                              ? 'bg-[#150d0b] border-[#2e201d] text-[#d0c2b2]'
                              : 'bg-[#f8f6f0] border-[#e8e4d8] text-[#4a5849]'
                          }`}
                        >
                          {ex}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={`text-[11px] font-bold flex items-center justify-end gap-1 transition-colors ${
                    isNightActive ? 'text-[#92b5d8]' : 'text-[#3d658c]'
                  }`}>
                    <span>Sort as Mine</span>
                    <ArrowRight size={13} />
                  </div>
                </button>

                {/* Column 2: NOT MINE */}
                <button
                  type="button"
                  onClick={() => handleSelectChoice('not_mine')}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 group active:scale-98 ${
                    isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#8c7e68] hover:bg-[#221815]'
                      : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#a0927c] hover:bg-[#fcfaf5] shadow-3xs'
                  }`}
                  id={`btn-lane-${currentLane.id}-not-mine`}
                >
                  <div className="space-y-2">
                    <span className={`font-extrabold text-sm sm:text-base tracking-tight block ${
                      isNightActive ? 'text-[#d4c5b3]' : 'text-[#6e604f]'
                    }`}>
                      Not Mine
                    </span>
                    <div className="space-y-1.5">
                      {currentLane.notMineExamples.map((ex, i) => (
                        <div
                          key={i}
                          className={`text-xs px-2.5 py-1.5 rounded-xl border leading-snug ${
                            isNightActive
                              ? 'bg-[#150d0b] border-[#2e201d] text-[#d0c2b2]'
                              : 'bg-[#f8f6f0] border-[#e8e4d8] text-[#4a5849]'
                          }`}
                        >
                          {ex}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={`text-[11px] font-bold flex items-center justify-end gap-1 transition-colors ${
                    isNightActive ? 'text-[#d4c5b3]' : 'text-[#6e604f]'
                  }`}>
                    <span>Sort as Not Mine</span>
                    <ArrowRight size={13} />
                  </div>
                </button>
              </div>

              {/* Unsure / Skip button */}
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => handleSelectChoice('unsure')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                    isNightActive
                      ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#221815]'
                      : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#f5f2eb]'
                  }`}
                  id={`btn-lane-${currentLane.id}-unsure`}
                >
                  <HelpCircle size={14} />
                  <span>I'm not sure / It feels tangled</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: RESULTS SCREEN (Permission Slip Structure) */}
          {sorterStep === 'results' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5"
            >
              {/* Header Badge & Subtitle */}
              <div className="text-center space-y-1 border-b-2 border-dashed border-[#8ba88f]/40 pb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8ba88f]/20 text-[#58735c] dark:text-[#f4e2c6] text-[11px] font-black uppercase tracking-widest">
                  <Stamp size={14} className="text-[#8ba88f]" />
                  <span>Official Permission to Say No</span>
                </span>
                <p className="text-[11px] opacity-75 font-serif italic">
                  {isSaved
                    ? 'Saved to your Boundary History as an official record of self-protection.'
                    : 'Sign to make this boundary sorting official and save it to your Boundary History.'}
                </p>
              </div>

              {/* SLIP DISPLAY CARD */}
              <div className="space-y-4 p-5 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#2d1e1b] relative overflow-hidden shadow-3xs">
                {/* STAMP BADGE */}
                <div className="absolute right-3 top-3 rotate-[-10deg] pointer-events-none">
                  <div className="border-2 border-[#8ba88f] text-[#8ba88f] font-black text-xs px-2.5 py-0.5 rounded-lg uppercase tracking-wider text-center">
                    OFFICIAL BOUNDARY
                  </div>
                </div>

                {situationText.trim() && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#7e8c7d] dark:text-[#a89284]">
                      Situation:
                    </span>
                    <p className="text-xs font-semibold italic text-[#58735c] dark:text-[#a89284]">
                      "{situationText.trim()}"
                    </p>
                  </div>
                )}

                {/* RELEASING / NOT YOURS TO CARRY */}
                <div className={`space-y-1.5 ${situationText.trim() ? 'pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]' : ''}`}>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#c27052] dark:text-[#e6855e]">
                    Releasing / Not Yours to Carry ({notMineLanes.length}):
                  </span>
                  {notMineLanes.length === 0 ? (
                    <p className="text-xs italic text-[#7e8c7d] dark:text-[#a89284]">
                      No lanes sorted as Not Mine.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {notMineLanes.map((l) => (
                        <li key={l.id} className="text-xs space-y-0.5">
                          <span className="font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                            &bull; {l.title}:
                          </span>{' '}
                          <span className="italic text-[#5c6e5b] dark:text-[#d0c2b2]">
                            {l.notMineExamples[0]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* GRANTED PERMISSION / YOURS TO HOLD */}
                <div className="space-y-1.5 pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#58735c] dark:text-[#a89284]">
                    Granted Permission / Yours to Hold ({mineLanes.length}):
                  </span>
                  {mineLanes.length === 0 ? (
                    <p className="text-xs italic text-[#7e8c7d] dark:text-[#a89284]">
                      No lanes sorted as Mine. You have permission to release this entire burden.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {mineLanes.map((l) => (
                        <li key={l.id} className="text-xs space-y-0.5">
                          <span className="font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                            &bull; {l.title}:
                          </span>{' '}
                          <span className="font-medium text-[#2c3e2b] dark:text-[#f4e2c6]">
                            {l.mineExamples[0]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* TANGLED LANES NOTE */}
                {unsureLanes.length > 0 && (
                  <div className="space-y-1 pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#8a7f6c] dark:text-[#a89284] flex items-center gap-1">
                      <HelpCircle size={12} className="text-[#e29e4b]" />
                      <span>Note on Tangled Lanes:</span>
                    </span>
                    <p className="text-xs leading-relaxed text-[#6e604f] dark:text-[#d4c5b3]">
                      You marked <span className="font-bold">{unsureLanes.map((l) => l.title).join(', ')}</span> as unsure. It's completely normal for these areas to feel tangled when emotions run high.
                    </p>
                  </div>
                )}

                {/* SIGNED BY (WHEN SAVED) */}
                {isSaved && (
                  <div className="pt-3 border-t border-[#edeae1] dark:border-[#2d1e1b] flex items-center justify-between text-[11px]">
                    <span className="font-extrabold text-[#7e8c7d]">Signed by:</span>
                    {signatureType === 'drawn' && drawnSignatureData ? (
                      <img src={drawnSignatureData} alt="Signature" className="max-h-8 border-b border-[#8ba88f]" />
                    ) : (
                      <span className="font-serif italic font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] text-sm">
                        {typedName.trim() || 'Self'}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* SIGNATURE SELECTION (WHEN NOT YET SIGNED) */}
              {!isSaved && (
                <div className="space-y-2 pt-1 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                      <Stamp size={14} className="text-[#8ba88f]" />
                      <span>Sign Your Permission Slip</span>
                    </label>
                    <div className="flex items-center gap-1 bg-[#f0eee6] dark:bg-[#221614] p-1 rounded-lg text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setSignatureType('typed')}
                        className={`px-2 py-0.5 rounded-md cursor-pointer transition-all ${
                          signatureType === 'typed' ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs' : 'text-gray-500'
                        }`}
                      >
                        Type Name
                      </button>
                      <button
                        type="button"
                        onClick={() => setSignatureType('drawn')}
                        className={`px-2 py-0.5 rounded-md cursor-pointer transition-all ${
                          signatureType === 'drawn' ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs' : 'text-gray-500'
                        }`}
                      >
                        Finger Draw
                      </button>
                    </div>
                  </div>

                  {signatureType === 'typed' ? (
                    <input
                      type="text"
                      value={typedName}
                      onChange={(e) => setTypedName(e.target.value)}
                      placeholder="Your signature (e.g. Self, Me)"
                      className="w-full px-3 py-2 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] font-serif italic font-bold"
                    />
                  ) : (
                    <CanvasSignaturePad
                      onSave={(dataUrl) => setDrawnSignatureData(dataUrl)}
                      onClear={() => setDrawnSignatureData('')}
                    />
                  )}
                </div>
              )}

              {/* FOOTER ACTIONS */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-black/5 dark:border-white/5">
                {!isSaved ? (
                  <>
                    <button
                      type="button"
                      onClick={handleStartOver}
                      className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                        isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                      }`}
                      id="btn-sort-start-over"
                    >
                      <RotateCcw size={13} />
                      <span>Start over</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSave}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-3xs cursor-pointer active:scale-98"
                      id="btn-sign-sort-slip"
                    >
                      <Stamp size={15} />
                      <span>Sign & Grant Official Permission</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleStartOver}
                        className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                          isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                        }`}
                        id="btn-sort-start-over-signed"
                      >
                        <RotateCcw size={13} />
                        <span>Start over</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopySlipText}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                          isNightActive
                            ? 'bg-[#221614] border-[#3a2825] text-[#f4e2c6] hover:bg-[#281a17]'
                            : 'bg-white border-[#edeae1] text-[#2c3e2b] hover:bg-[#faf8f2]'
                        }`}
                        id="btn-copy-signed-slip"
                      >
                        {copiedSlip ? <Check size={13} className="text-[#8ba88f]" /> : <Copy size={13} />}
                        <span>{copiedSlip ? 'Copied Slip!' : 'Copy Text'}</span>
                      </button>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8ba88f]/20 text-[#58735c] dark:text-[#8ba88f] text-xs font-black">
                      <CheckCircle2 size={15} />
                      <span>Signed & Saved to History</span>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* VIEW 3: BOUNDARY TYPE LIBRARY HOME SCREEN */}
      {activeView === 'library' && (
        <div className="space-y-4">
          {/* Back to Boundary Buddy Menu or Hub */}
          <button
            type="button"
            onClick={() => {
              if (isFromNoticeHelp) {
                setActiveView('notice_help');
              } else {
                setActiveView('menu');
              }
            }}
            className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            <ArrowLeft size={14} />
            <span>{isFromNoticeHelp ? 'Back to What might help right now' : 'Back to Boundary Buddy'}</span>
          </button>

          <div className="space-y-1">
            <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              Boundary Type Library
            </h3>
            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Select a category to learn what it covers, how to hold it silently, multiple ways to say it out loud, and what to do if it's not respected.
            </p>
          </div>

          {/* Grid of 6 Categories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {BOUNDARY_TYPES.map((cat) => {
              const CategoryIcon = cat.icon;
              return (
                <div
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCopiedSayingIndex(null);
                    setActiveView('library_detail');
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 group active:scale-98 ${
                    isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a7b9c] hover:bg-[#221815]'
                      : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#5a7b9c] hover:bg-[#f6f9fc] shadow-3xs'
                  }`}
                  id={`card-boundary-type-${cat.id}`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${
                        isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f4efe4] text-[#6e604f]'
                      }`}>
                        <CategoryIcon size={15} />
                      </div>
                      <span className={`font-extrabold text-sm sm:text-base tracking-tight ${
                        isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                      }`}>
                        {cat.title}
                      </span>
                    </div>
                    <p className={`text-xs leading-relaxed ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                    }`}>
                      "{cat.teaser}"
                    </p>
                  </div>

                  <div className={`text-[11px] font-bold flex items-center justify-end gap-1 transition-colors ${
                    isNightActive ? 'text-[#92b5d8]' : 'text-[#3d658c]'
                  }`}>
                    <span>Explore</span>
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick link to Permissions & Gentle No */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setActiveView('permissions')}
              className={`p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#d9a463]' : 'bg-[#fffdf9] border-[#edeae1] text-[#9c6a28]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Shield size={14} />
                <span>Permission to Set Boundaries</span>
              </div>
              <ArrowRight size={14} />
            </button>

            <button
              type="button"
              onClick={() => setActiveView('gentle_no')}
              className={`p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e89174]' : 'bg-[#fffdf9] border-[#edeae1] text-[#b85a3c]'
              }`}
            >
              <div className="flex items-center gap-2">
                <MessageCircle size={14} />
                <span>Gentle Ways to Say No</span>
              </div>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* VIEW 4: CATEGORY DETAIL SCREEN */}
      {activeView === 'library_detail' && selectedCategory && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Back to Library Home */}
          <button
            type="button"
            onClick={() => setActiveView('library')}
            className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            <ArrowLeft size={14} />
            <span>Back to Boundary Types</span>
          </button>

          {/* Category Header & Description */}
          <div className="space-y-2 border-b pb-3 border-black/5 dark:border-white/5">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${
                isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f4efe4] text-[#6e604f]'
              }`}>
                <selectedCategory.icon size={18} />
              </div>
              <h3 className={`font-extrabold text-lg sm:text-xl tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                {selectedCategory.title} Boundaries
              </h3>
            </div>
            <p className={`text-xs sm:text-sm leading-relaxed ${
              isNightActive ? 'text-[#d0c2b2]' : 'text-[#4a5849]'
            }`}>
              {selectedCategory.description}
            </p>
          </div>

          {/* 1. Holding This Boundary */}
          <div className={`p-4 rounded-2xl border space-y-2 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
          }`}>
            <span className={`font-extrabold text-xs tracking-tight uppercase block border-b pb-1.5 ${
              isNightActive ? 'text-[#92b5d8] border-[#2e201d]' : 'text-[#3d658c] border-[#eee9dc]'
            }`}>
              Holding This Boundary (Silently)
            </span>
            <p className={`text-xs sm:text-sm leading-relaxed ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              {selectedCategory.holdingThis}
            </p>
          </div>

          {/* 2. Saying It — 2–3 Phrasing Variations (6th Grade Reading Level) */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
          }`}>
            <div className="border-b pb-1.5 flex items-center justify-between border-black/5 dark:border-white/5">
              <span className={`font-extrabold text-xs tracking-tight uppercase block ${
                isNightActive ? 'text-[#d4c5b3]' : 'text-[#6e604f]'
              }`}>
                Saying It (What to Say Out Loud)
              </span>
              <span className={`text-[10px] font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                {selectedCategory.sayingIt.length} variations
              </span>
            </div>

            <div className="space-y-2">
              {selectedCategory.sayingIt.map((phrase, idx) => {
                const isCopied = copiedSayingIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                      isNightActive
                        ? 'bg-[#150d0b] border-[#2e201d]'
                        : 'bg-[#faf8f2] border-[#ece6d8]'
                    }`}
                  >
                    <p className={`text-xs sm:text-sm italic font-medium leading-relaxed ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      "{phrase}"
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          navigator.clipboard.writeText(phrase);
                          setCopiedSayingIndex(idx);
                          setTimeout(() => setCopiedSayingIndex(null), 2000);
                        } catch {}
                      }}
                      className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                        isCopied
                          ? 'bg-[#8ba88f]/20 text-[#4c6e5d] dark:text-[#8ba88f]'
                          : isNightActive
                          ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2b1f1d]'
                          : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#eee8dc]'
                      }`}
                      title="Copy phrase"
                    >
                      {isCopied ? (
                        <>
                          <Check size={12} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. If It's Not Respected */}
          <div className={`p-4 rounded-2xl border space-y-2 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
          }`}>
            <span className={`font-extrabold text-xs tracking-tight uppercase block border-b pb-1.5 ${
              isNightActive ? 'text-[#c29863] border-[#2e201d]' : 'text-[#855f2d] border-[#eee9dc]'
            }`}>
              If It's Not Respected
            </span>
            <p className={`text-xs sm:text-sm italic leading-relaxed ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              "{selectedCategory.ifNotRespected}"
            </p>
          </div>

          {/* 4. What It's Not */}
          <div className={`p-4 rounded-2xl border space-y-1.5 ${
            isNightActive ? 'bg-[#1a1518] border-[#36232d]' : 'bg-[#fcf5f8] border-[#ebd8e3]'
          }`}>
            <h4 className={`font-extrabold text-xs tracking-tight uppercase ${
              isNightActive ? 'text-[#d982a6]' : 'text-[#9e3a63]'
            }`}>
              What It's Not
            </h4>
            <p className={`text-xs sm:text-sm leading-relaxed ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              {selectedCategory.whatItsNot}
            </p>
          </div>
        </motion.div>
      )}

      {/* VIEW: RECOGNIZE THE PATTERN LIBRARY (BROWSABLE LIST) */}
      {activeView === 'patterns' && (
        <div className="space-y-4">
          {/* Back to Boundary Buddy */}
          <button
            type="button"
            onClick={() => setActiveView('menu')}
            className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
            id="btn-back-from-patterns-list"
          >
            <ArrowLeft size={14} />
            <span>Back to Boundary Buddy</span>
          </button>

          <div className="space-y-1">
            <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              Recognize the Pattern
            </h3>
            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Common ways a stated boundary gets pushed on — and how to notice it happening.
            </p>
          </div>

          {/* Grid of 6 Patterns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {BOUNDARY_PATTERNS.map((pattern, idx) => (
              <div
                key={pattern.id}
                onClick={() => {
                  setSelectedPattern(pattern);
                  setCopiedPatternResponse(false);
                  setActiveView('pattern_detail');
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 group active:scale-98 ${
                  isNightActive
                    ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a7b9c] hover:bg-[#221815]'
                    : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#5a7b9c] hover:bg-[#f6f9fc] shadow-3xs'
                }`}
                id={`card-pattern-${pattern.id}`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-extrabold text-sm sm:text-base tracking-tight ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      {pattern.title}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f0e9dd] text-[#6e604f]'
                    }`}>
                      Pattern {idx + 1}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed italic ${
                    isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                  }`}>
                    {pattern.teaser}
                  </p>
                </div>

                <div className={`text-[11px] font-bold flex items-center justify-end gap-1 transition-colors ${
                  isNightActive ? 'text-[#92b5d8]' : 'text-[#3d658c]'
                }`}>
                  <span>View pattern</span>
                  <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: RECOGNIZE THE PATTERN DETAIL SCREEN */}
      {activeView === 'pattern_detail' && selectedPattern && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Back to Pattern Library */}
          <button
            type="button"
            onClick={() => setActiveView('patterns')}
            className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
            id="btn-back-to-patterns"
          >
            <ArrowLeft size={14} />
            <span>Back to Recognize the Pattern</span>
          </button>

          {/* Pattern Name (Title) Header */}
          <div className="space-y-2 border-b pb-3 border-black/5 dark:border-white/5">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f0e9dd] text-[#6e604f]'
              }`}>
                Pattern Detail
              </span>
            </div>
            <h3 className={`font-extrabold text-lg sm:text-xl tracking-tight ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              {selectedPattern.title}
            </h3>
          </div>

          {/* 1. What this might sound like */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
          }`}>
            <span className={`font-extrabold text-xs tracking-tight uppercase block border-b pb-1.5 ${
              isNightActive ? 'text-[#d4c5b3] border-[#2e201d]' : 'text-[#6e604f] border-[#eee9dc]'
            }`}>
              What this might sound like
            </span>

            <div className="space-y-2">
              {selectedPattern.soundLikes.map((sound, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border ${
                    isNightActive
                      ? 'bg-[#150d0b] border-[#2e201d]'
                      : 'bg-[#faf8f2] border-[#ece6d8]'
                  }`}
                >
                  <p className={`text-xs sm:text-sm italic font-medium leading-relaxed ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    {sound}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 2. What's actually happening */}
          <div className={`p-4 rounded-2xl border space-y-2 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
          }`}>
            <span className={`font-extrabold text-xs tracking-tight uppercase block border-b pb-1.5 ${
              isNightActive ? 'text-[#92b5d8] border-[#2e201d]' : 'text-[#3d658c] border-[#eee9dc]'
            }`}>
              What's actually happening
            </span>
            <p className={`text-xs sm:text-sm leading-relaxed ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              {selectedPattern.whatsHappening}
            </p>
          </div>

          {/* 3. A steady response */}
          <div className={`p-4 rounded-2xl border space-y-3 ${
            isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
          }`}>
            <div className="border-b pb-1.5 flex items-center justify-between border-black/5 dark:border-white/5">
              <span className={`font-extrabold text-xs tracking-tight uppercase block ${
                isNightActive ? 'text-[#92c596]' : 'text-[#2e5934]'
              }`}>
                A steady response
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                isNightActive
                  ? 'bg-[#150d0b] border-[#2e201d]'
                  : 'bg-[#faf8f2] border-[#ece6d8]'
              }`}
            >
              <p className={`text-xs sm:text-sm italic font-medium leading-relaxed ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                "{selectedPattern.steadyResponse}"
              </p>
              <button
                type="button"
                onClick={() => {
                  try {
                    navigator.clipboard.writeText(selectedPattern.steadyResponse);
                    setCopiedPatternResponse(true);
                    setTimeout(() => setCopiedPatternResponse(false), 2000);
                  } catch {}
                }}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  copiedPatternResponse
                    ? 'bg-[#8ba88f]/20 text-[#4c6e5d] dark:text-[#8ba88f]'
                    : isNightActive
                    ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2b1f1d]'
                    : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#eee8dc]'
                }`}
                title="Copy response"
              >
                {copiedPatternResponse ? (
                  <>
                    <Check size={12} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* VIEW 5: DECISION HELPER (SHOULD I SAY IT?) */}
      {activeView === 'decision' && (
        <div className="space-y-5">
          {/* Back to Boundary Buddy Menu, Entry, or Examples */}
          <button
            type="button"
            onClick={() => {
              if (decisionStep === 'example_detail') {
                setDecisionStep('example_list');
              } else if (decisionStep === 'example_list') {
                setDecisionStep('entry');
              } else if (isFromNoticeHelp) {
                setActiveView('notice_help');
              } else {
                setActiveView('menu');
              }
            }}
            className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            <ArrowLeft size={14} />
            <span>
              {decisionStep === 'example_detail'
                ? 'Back to Examples'
                : decisionStep === 'example_list'
                ? 'Back to Should I Say It'
                : isFromNoticeHelp
                ? 'Back to What might help right now'
                : 'Back to Boundary Buddy'}
            </span>
          </button>

          {/* STEP 1: ENTRY SCREEN */}
          {decisionStep === 'entry' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  What's the boundary you're thinking about?
                </h3>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Optionally type what's on your mind. You can also leave this blank and go straight to the questions.
                </p>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={decisionText}
                  onChange={(e) => setDecisionText(e.target.value)}
                  placeholder="e.g. telling my boss I won't answer calls after 6pm"
                  className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm focus:outline-none transition-all ${
                    isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] text-[#f4e2c6] placeholder-[#7d6b60] focus:border-[#7a9bbd]'
                      : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0] focus:border-[#5a7b9c] shadow-3xs'
                  }`}
                  id="input-decision-boundary-text"
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDecisionStep('example_list');
                    }}
                    className={`text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors py-1 hover:underline underline-offset-4 ${
                      isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                    id="btn-view-decision-example"
                  >
                    <BookOpen size={14} className="text-[#5a7b9c] shrink-0" />
                    <span>See how this works with an example</span>
                  </button>

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={startDecisionHelper}
                      className="px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98"
                      id="btn-start-decision-helper"
                    >
                      <span>Start questions</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 1.4: DECISION EXAMPLE LIST SCREEN (BROWSABLE LIBRARY) */}
          {decisionStep === 'example_list' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#5a7b9c]/15 text-[#5a7b9c] dark:text-[#92b5d8]">
                    Example Library
                  </span>
                </div>
                <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  Should I Say It? Examples
                </h3>
                <p className={`text-xs leading-relaxed ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Browse real-world examples to see how different situations lean toward being spoken or held internally.
                </p>
              </div>

              {/* Grid of Examples */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {DECISION_EXAMPLES.map((ex) => (
                  <div
                    key={ex.id}
                    onClick={() => {
                      setSelectedDecisionExampleId(ex.id);
                      setDecisionStep('example_detail');
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 group active:scale-98 ${
                      isNightActive
                        ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a7b9c] hover:bg-[#221815]'
                        : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#5a7b9c] hover:bg-[#f6f9fc] shadow-3xs'
                    }`}
                    id={`card-dec-example-${ex.id}`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-extrabold text-sm sm:text-base tracking-tight ${
                          isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                        }`}>
                          {ex.shortLabel}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          ex.lean === 'SPOKEN'
                            ? isNightActive ? 'bg-[#3d261e] text-[#d98a6c]' : 'bg-[#faf6f2] text-[#b85a3c] border border-[#ebdcd4]'
                            : isNightActive ? 'bg-[#1e2a22] text-[#92c596]' : 'bg-[#f4f9f5] text-[#2e5934] border border-[#d8e8dc]'
                        }`}>
                          {ex.lean === 'SPOKEN' ? 'Leans Spoken' : 'Leans Internal'}
                        </span>
                      </div>
                      <p className={`text-xs leading-relaxed ${
                        isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                      }`}>
                        "{ex.situation}"
                      </p>
                    </div>

                    <div className={`text-[11px] font-bold flex items-center justify-end gap-1 transition-colors ${
                      isNightActive ? 'text-[#92b5d8]' : 'text-[#3d658c]'
                    }`}>
                      <span>View example</span>
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setDecisionStep('entry')}
                  className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                  }`}
                  id="btn-back-from-decision-examples"
                >
                  <ArrowLeft size={14} />
                  <span>Back to Should I Say It</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 1.5: READ-ONLY WORKED EXAMPLE WALKTHROUGH (DETAIL) */}
          {decisionStep === 'example_detail' && (() => {
            const currentExample = DECISION_EXAMPLES.find((ex) => ex.id === selectedDecisionExampleId) || DECISION_EXAMPLES[0];

            return (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setDecisionStep('example_list')}
                    className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                      isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Examples</span>
                  </button>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#5a7b9c]/15 text-[#5a7b9c] dark:text-[#92b5d8]">
                    Read-Only Example
                  </span>
                </div>

                {/* Example Card */}
                <div className={`p-5 sm:p-6 rounded-3xl border space-y-5 ${
                  isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
                }`}>
                  {/* Heading */}
                  <div className="space-y-1.5 border-b pb-4 border-black/5 dark:border-white/5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#5a7b9c]/15 text-[#5a7b9c] dark:text-[#92b5d8]">
                          Example Walkthrough
                        </span>
                        <span className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          {currentExample.shortLabel}
                        </span>
                      </div>
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        currentExample.lean === 'SPOKEN'
                          ? isNightActive ? 'bg-[#3d261e] text-[#d98a6c]' : 'bg-[#faf6f2] text-[#b85a3c] border border-[#ebdcd4]'
                          : isNightActive ? 'bg-[#1e2a22] text-[#92c596]' : 'bg-[#f4f9f5] text-[#2e5934] border border-[#d8e8dc]'
                      }`}>
                        {currentExample.lean === 'SPOKEN' ? 'Leans Spoken' : 'Leans Internal'}
                      </span>
                    </div>
                    <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      "{currentExample.situation}"
                    </h3>
                    <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                      Here is how each reflection question answers for this situation:
                    </p>
                  </div>

                  {/* 4 Questions list */}
                  <div className="space-y-3">
                    {currentExample.answers.map((ans, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 sm:p-4 rounded-2xl border space-y-1.5 ${
                          isNightActive ? 'bg-[#150d0b] border-[#2e201d]' : 'bg-[#faf8f2] border-[#eee9dc]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className={`text-xs font-bold ${
                            isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                          }`}>
                            {idx + 1}. {ans.question}
                          </span>
                          <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md inline-block self-start sm:self-auto ${
                            isNightActive ? 'bg-[#2b221a] text-[#d4c5b3]' : 'bg-[#eee8dc] text-[#554737]'
                          }`}>
                            {ans.answerChoice}
                          </span>
                        </div>
                        <p className={`text-xs leading-relaxed pl-2 border-l-2 ${
                          isNightActive ? 'text-[#d0c2b2] border-[#3a2825]' : 'text-[#5a6859] border-[#d8d3c5]'
                        }`}>
                          "{ans.reason}"
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Result phrasing box */}
                  <div className={`p-4 rounded-2xl border space-y-1.5 ${
                    currentExample.lean === 'SPOKEN'
                      ? isNightActive ? 'bg-[#221b19] border-[#3d2e2b]' : 'bg-[#faf6f2] border-[#ebdcd4]'
                      : isNightActive ? 'bg-[#18231c] border-[#293d30]' : 'bg-[#f4f9f5] border-[#d8e8dc]'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-extrabold uppercase tracking-wider ${
                        currentExample.lean === 'SPOKEN'
                          ? isNightActive ? 'text-[#d98a6c]' : 'text-[#b85a3c]'
                          : isNightActive ? 'text-[#92c596]' : 'text-[#2e5934]'
                      }`}>
                        {currentExample.lean === 'SPOKEN' ? 'Saying It Out Loud — Example Phrasing' : 'Holding It Internally — Example Mindset'}
                      </span>
                    </div>
                    <p className={`text-xs sm:text-sm font-semibold leading-relaxed ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      "{currentExample.result}"
                    </p>
                  </div>

                  {/* Closing Note */}
                  <div className={`p-4 rounded-2xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                    isNightActive ? 'bg-[#1e1713] border-[#3d2e24] text-[#d4c5b3]' : 'bg-[#fffcf5] border-[#f2e6cf] text-[#6e604f]'
                  }`}>
                    <Sparkles size={16} className="text-[#e29e4b] shrink-0 mt-0.5" />
                    <span>{currentExample.closingNote}</span>
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => setDecisionStep('example_list')}
                    className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                      isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Examples</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDecisionText('');
                      setDecisionAnswers({});
                      setDecisionQuestionIndex(0);
                      setDecisionStep('entry');
                      setIsReflectionSaved(false);
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-[#5a7b9c] hover:bg-[#4a6885] text-white text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-98"
                    id="btn-try-my-own-decision"
                  >
                    <span>Try it with my own situation</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            );
          })()}

          {/* STEP 2: QUESTIONS */}
          {decisionStep === 'questions' && (
            <motion.div
              key={decisionQuestionIndex}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-5"
            >
              {/* Question Progress Dots (4 dots) */}
              <div className="flex items-center justify-between gap-2 border-b pb-3 border-black/5 dark:border-white/5">
                <div className="flex items-center gap-1.5">
                  {DECISION_QUESTIONS.map((q, idx) => (
                    <div
                      key={q.id}
                      className={`h-2 rounded-full transition-all ${
                        idx === decisionQuestionIndex
                          ? 'w-6 bg-[#5a7b9c]'
                          : idx < decisionQuestionIndex
                          ? 'w-2 bg-[#5a7b9c]/40'
                          : 'w-2 bg-black/10 dark:bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <span className={`text-[11px] font-bold ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`}>
                  Question {decisionQuestionIndex + 1} of 4
                </span>
              </div>

              {/* Guiding Question */}
              <div className="space-y-1">
                <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  {DECISION_QUESTIONS[decisionQuestionIndex].question}
                </h3>
              </div>

              {/* Choice A vs Choice B */}
              <div className="grid grid-cols-1 gap-3 pt-1">
                {/* Choice A */}
                <button
                  type="button"
                  onClick={() => handleDecisionChoice('a')}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 group active:scale-98 ${
                    isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a7b9c] hover:bg-[#221815]'
                      : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#5a7b9c] hover:bg-[#f6f9fc] shadow-3xs'
                  }`}
                  id={`btn-decision-q${decisionQuestionIndex}-choice-a`}
                >
                  <span className={`text-xs sm:text-sm font-semibold leading-relaxed ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    {DECISION_QUESTIONS[decisionQuestionIndex].choiceA}
                  </span>
                  <ArrowRight size={16} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                    isNightActive ? 'text-[#92b5d8]' : 'text-[#5a7b9c]'
                  }`} />
                </button>

                {/* Choice B */}
                <button
                  type="button"
                  onClick={() => handleDecisionChoice('b')}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 group active:scale-98 ${
                    isNightActive
                      ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#8c7e68] hover:bg-[#221815]'
                      : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#a0927c] hover:bg-[#fcfaf5] shadow-3xs'
                  }`}
                  id={`btn-decision-q${decisionQuestionIndex}-choice-b`}
                >
                  <span className={`text-xs sm:text-sm font-semibold leading-relaxed ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    {DECISION_QUESTIONS[decisionQuestionIndex].choiceB}
                  </span>
                  <ArrowRight size={16} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                    isNightActive ? 'text-[#d4c5b3]' : 'text-[#6e604f]'
                  }`} />
                </button>
              </div>

              {/* Skip / Not sure */}
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => handleDecisionChoice('skip')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                    isNightActive
                      ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#221815]'
                      : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#f5f2eb]'
                  }`}
                  id={`btn-decision-q${decisionQuestionIndex}-skip`}
                >
                  <HelpCircle size={14} />
                  <span>I'm not sure / Skip this question</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: RESULTS SCREEN */}
          {decisionStep === 'results' && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5"
            >
              <div className="space-y-1">
                <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                }`}>
                  Here's what these two options look like for your situation:
                </h3>
                {decisionText.trim() && (
                  <p className={`text-xs italic ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    "{decisionText.trim()}"
                  </p>
                )}
              </div>

              {/* Two Column Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Column 1: Holding it internally */}
                <div className={`p-4 rounded-2xl border space-y-2.5 ${
                  isNightActive ? 'bg-[#18231c] border-[#293d30]' : 'bg-[#f4f9f5] border-[#d8e8dc]'
                }`}>
                  <span className={`font-extrabold text-xs sm:text-sm tracking-tight uppercase block border-b pb-1.5 ${
                    isNightActive ? 'text-[#92c596] border-[#293d30]' : 'text-[#2e5934] border-[#d8e8dc]'
                  }`}>
                    Holding it internally
                  </span>
                  <p className={`text-xs leading-relaxed ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Holding a boundary internally means changing your own behavior, availability, or response without needing the other person to understand or agree. It works best when you have full control over your side of the boundary.
                  </p>
                </div>

                {/* Column 2: Saying it out loud */}
                <div className={`p-4 rounded-2xl border space-y-2.5 ${
                  isNightActive ? 'bg-[#221b19] border-[#3d2e2b]' : 'bg-[#faf6f2] border-[#ebdcd4]'
                }`}>
                  <span className={`font-extrabold text-xs sm:text-sm tracking-tight uppercase block border-b pb-1.5 ${
                    isNightActive ? 'text-[#d98a6c] border-[#3d2e2b]' : 'text-[#b85a3c] border-[#ebdcd4]'
                  }`}>
                    Saying it out loud
                  </span>
                  <p className={`text-xs leading-relaxed ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Saying a boundary out loud gives the other person information about what you're available for. It works best when the relationship matters, when they need context to respect the limit, or when holding it silently isn't possible.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => {
                    setDecisionText('');
                    setDecisionAnswers({});
                    setDecisionQuestionIndex(0);
                    setDecisionStep('entry');
                    setIsReflectionSaved(false);
                  }}
                  className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                  }`}
                >
                  <RotateCcw size={13} />
                  <span>Start over</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveReflection}
                  disabled={isReflectionSaved}
                  className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-98 ${
                    isReflectionSaved
                      ? 'bg-[#8ba88f]/30 text-[#4c6e5d] dark:text-[#8ba88f] cursor-default'
                      : 'bg-[#2c3e2b] text-white hover:bg-[#3d523c] dark:bg-[#8ba88f] dark:text-[#150d0b]'
                  }`}
                  id="btn-save-decision-reflection"
                >
                  {isReflectionSaved ? (
                    <>
                      <Check size={16} />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Save this</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* VIEW 6: NOTICE A BOUNDARY (SIGNAL CHECK-IN & EXPANDED REFLECTION) */}
      {activeView === 'notice' && (
        <div className="space-y-5">
          {/* Back to Boundary Buddy Menu */}
          <button
            type="button"
            onClick={() => setActiveView('menu')}
            className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            <ArrowLeft size={14} />
            <span>Back to Boundary Buddy</span>
          </button>

          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="space-y-1">
              <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                What are you noticing?
              </h3>
              <p className={`text-xs leading-relaxed ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                Select any signals that resonate right now. You can pick as many as feel true, or none at all.
              </p>
            </div>

            {/* Group 1: Body */}
            <div className="space-y-2.5">
              <span className={`text-xs font-bold uppercase tracking-wider block ${
                isNightActive ? 'text-[#7a9bbd]' : 'text-[#4d7298]'
              }`}>
                Body
              </span>
              <div className="flex flex-wrap gap-2">
                {['Tight chest', 'Clenched jaw', 'Urge to leave', 'Tired after contact'].map((item) => {
                  const isSelected = selectedSignals.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleSignal(item)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        isSelected
                          ? isNightActive
                            ? 'bg-[#2b3a4a] border-[#5a7b9c] text-[#f4e2c6] shadow-2xs'
                            : 'bg-[#5a7b9c] border-[#5a7b9c] text-white shadow-2xs'
                          : isNightActive
                          ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                          : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] hover:border-[#dcd5c5] shadow-3xs'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Group 2: Emotional */}
            <div className="space-y-2.5">
              <span className={`text-xs font-bold uppercase tracking-wider block ${
                isNightActive ? 'text-[#d98a6c]' : 'text-[#c27052]'
              }`}>
                Emotional
              </span>
              <div className="flex flex-wrap gap-2">
                {['Resentment', 'Guilt that feels too big', 'Dread before contact', "Relief when it's over"].map((item) => {
                  const isSelected = selectedSignals.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleSignal(item)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        isSelected
                          ? isNightActive
                            ? 'bg-[#3d261e] border-[#d98a6c] text-[#f4e2c6] shadow-2xs'
                            : 'bg-[#d98a6c] border-[#d98a6c] text-white shadow-2xs'
                          : isNightActive
                          ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                          : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] hover:border-[#dcd5c5] shadow-3xs'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Group 3: Behavioral */}
            <div className="space-y-2.5">
              <span className={`text-xs font-bold uppercase tracking-wider block ${
                isNightActive ? 'text-[#8ba88f]' : 'text-[#4c6e5d]'
              }`}>
                Behavioral
              </span>
              <div className="flex flex-wrap gap-2">
                {['Over-explaining', 'Over-giving', 'Said yes, regretted it', 'Went quiet'].map((item) => {
                  const isSelected = selectedSignals.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleSignal(item)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        isSelected
                          ? isNightActive
                            ? 'bg-[#233328] border-[#8ba88f] text-[#f4e2c6] shadow-2xs'
                            : 'bg-[#4c6e5d] border-[#4c6e5d] text-white shadow-2xs'
                          : isNightActive
                          ? 'bg-[#1c1210] border-[#3a2825] text-[#d0c2b2] hover:border-[#5a403a]'
                          : 'bg-[#fffdf9] border-[#edeae1] text-[#2c3e2b] hover:border-[#dcd5c5] shadow-3xs'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EXPANDED REFLECTION MODULE: What It Feels Like When a Boundary Is Violated */}
            <div className={`p-4 sm:p-5 rounded-2xl border space-y-3.5 ${
              isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
            }`}>
              <div className="space-y-1">
                <span className={`text-xs font-extrabold uppercase tracking-wider block ${
                  isNightActive ? 'text-[#d98a6c]' : 'text-[#c27052]'
                }`}>
                  What It Feels Like When a Boundary Is Violated
                </span>
                <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  Tap any feelings that describe what it felt like when your limits were pushed or ignored:
                </p>
              </div>

              {/* Feeling word chips */}
              <div className="flex flex-wrap gap-1.5">
                {VIOLATION_FEELING_CHIPS.map((feel) => {
                  const isSelected = violationFeelings.includes(feel);
                  return (
                    <button
                      key={feel}
                      type="button"
                      onClick={() => toggleViolationFeeling(feel)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        isSelected
                          ? isNightActive
                            ? 'bg-[#3d261e] border-[#d98a6c] text-[#f4e2c6]'
                            : 'bg-[#d98a6c] border-[#d98a6c] text-white'
                          : isNightActive
                          ? 'bg-[#150d0b] border-[#2e201d] text-[#d0c2b2] hover:border-[#5a403a]'
                          : 'bg-[#fcfaf5] border-[#eee9dc] text-[#4a5849] hover:border-[#dcd5c5]'
                      }`}
                    >
                      {feel}
                    </button>
                  );
                })}
              </div>

              {/* Freeform Notes */}
              <div className="space-y-1 pt-1">
                <label className={`block text-xs font-bold ${
                  isNightActive ? 'text-[#d0c2b2]' : 'text-[#4a5849]'
                }`}>
                  What felt uncomfortable or crossed? <span className="font-normal opacity-70">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={violationNotes}
                  onChange={(e) => setViolationNotes(e.target.value)}
                  placeholder="e.g. They kept asking after I said no, and I felt bad for having a simple boundary."
                  className={`w-full p-3 rounded-xl border text-xs focus:outline-none ${
                    isNightActive
                      ? 'bg-[#150d0b] border-[#2e201d] text-[#f4e2c6] placeholder-[#7d6b60]'
                      : 'bg-[#fffdf8] border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aab0]'
                  }`}
                />
              </div>
            </div>

            {/* RED FLAG AWARENESS REFERENCE LIST */}
            <div className={`p-4 rounded-2xl border space-y-3 ${
              isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs'
            }`}>
              <div
                onClick={() => setShowRedFlags(!showRedFlags)}
                className="flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${
                    isNightActive ? 'bg-[#3d1e1e] text-[#f28b82]' : 'bg-[#fdf2f2] text-[#d93025]'
                  }`}>
                    <Flag size={14} />
                  </div>
                  <span className={`font-extrabold text-xs uppercase tracking-wider ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    Red Flag Awareness (Signs of Boundary Violations)
                  </span>
                </div>
                <span className={`text-xs font-semibold ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  {showRedFlags ? 'Hide' : 'Show'}
                </span>
              </div>

              {showRedFlags && (
                <div className="space-y-2 pt-1 border-t border-black/5 dark:border-white/5">
                  {RED_FLAGS.map((flag, i) => (
                    <div
                      key={i}
                      className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                        isNightActive ? 'bg-[#150d0b] border-[#2e201d] text-[#d0c2b2]' : 'bg-[#faf8f2] border-[#eee9dc] text-[#4a5849]'
                      }`}
                    >
                      <span className="text-red-500 font-bold shrink-0">🚩</span>
                      <span className="leading-relaxed">{flag}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions: Save this & Close without saving */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-black/5 dark:border-white/5">
              <button
                type="button"
                onClick={handleCloseNoticeWithoutSaving}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isNightActive
                    ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#2b1f1d]'
                    : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#f0ede4]'
                }`}
                id="btn-close-notice-without-saving"
              >
                Close without saving
              </button>

              <button
                type="button"
                onClick={handleSaveNoticeCheckIn}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  isNightActive
                    ? 'bg-[#8ba88f] text-[#150d0b] hover:bg-[#9cb8a0]'
                    : 'bg-[#2c3e2b] text-white hover:bg-[#3d523c]'
                }`}
                id="btn-save-notice-checkin"
              >
                <Save size={14} />
                <span>Save this check-in</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* VIEW 7: WHAT MIGHT HELP RIGHT NOW? (INTERMEDIATE OFFER SCREEN) */}
      {activeView === 'notice_help' && (
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div className="space-y-1">
              <h3 className={`font-extrabold text-base sm:text-lg tracking-tight ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}>
                What might help right now?
              </h3>
              <p className={`text-xs leading-relaxed ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                No pressure — these are just options, if any of them feel useful.
              </p>
            </div>

            {/* Scenario Text Input Field */}
            <div className="space-y-1.5 p-3.5 rounded-2xl border bg-black/2 dark:bg-white/2 border-black/5 dark:border-white/5">
              <label className={`block text-xs font-semibold ${
                isNightActive ? 'text-[#d0c0b4]' : 'text-[#5c6e5b]'
              }`}>
                What's the situation, in a few words? <span className="font-normal opacity-70">(optional)</span>
              </label>
              <input
                type="text"
                value={scenarioText}
                onChange={(e) => setScenarioText(e.target.value)}
                placeholder="e.g. my coworker keeps texting after hours"
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border transition-all outline-none ${
                  isNightActive
                    ? 'bg-[#150d0b] border-[#3a2825] text-[#f4e2c6] placeholder-[#7a6458] focus:border-[#8ba88f]'
                    : 'bg-[#fffdf8] border-[#edeae1] text-[#2c3e2b] placeholder-[#a09888] focus:border-[#4c6e5d]'
                }`}
                id="input-hub-scenario"
              />
            </div>

            {/* Option Cards */}
            <div className="space-y-3">
              {/* Option 1: Sort out what's yours */}
              <div
                onClick={() => {
                  setVisitedOptions((prev) => Array.from(new Set([...prev, 'sort'])));
                  if (scenarioText.trim()) {
                    setSituationText(scenarioText.trim());
                  }
                  setIsFromNoticeHelp(true);
                  setChoices({
                    feelings: 'unsure',
                    responsibility: 'unsure',
                    relationship: 'unsure',
                    reaction: 'unsure',
                  });
                  setCurrentLaneIndex(0);
                  setSorterStep('entry');
                  setIsSaved(false);
                  setActiveView('sorter');
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                  isNightActive
                    ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                    : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
                }`}
                id="card-option-sort"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm sm:text-base flex items-center gap-1.5 ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      Sort out what's yours
                      {visitedOptions.includes('sort') && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#8ba88f]/20 text-[#4c6e5d] dark:text-[#8ba88f]">
                          <Check size={11} /> Visited
                        </span>
                      )}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f4efe4] text-[#6e604f]'
                    }`}>
                      Mine / Not Mine
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${
                    isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                  }`}>
                    Sort feelings, responsibilities, relationships, and reactions to see a situation more clearly.
                  </p>
                </div>
                <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`} />
              </div>

              {/* Option 2: Look up this boundary type */}
              <div
                onClick={() => {
                  setVisitedOptions((prev) => Array.from(new Set([...prev, 'library'])));
                  setIsFromNoticeHelp(true);
                  setSelectedCategory(null);
                  setActiveView('library');
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                  isNightActive
                    ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                    : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
                }`}
                id="card-option-library"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm sm:text-base flex items-center gap-1.5 ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      Look up this boundary type
                      {visitedOptions.includes('library') && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#8ba88f]/20 text-[#4c6e5d] dark:text-[#8ba88f]">
                          <Check size={11} /> Visited
                        </span>
                      )}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f4efe4] text-[#6e604f]'
                    }`}>
                      Library
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${
                    isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                  }`}>
                    Reference guide covering Physical, Emotional, Time & Energy, Mental, Material, and Digital boundaries.
                  </p>
                </div>
                <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`} />
              </div>

              {/* Option 3: Decide whether to say something */}
              <div
                onClick={() => {
                  setVisitedOptions((prev) => Array.from(new Set([...prev, 'decision'])));
                  if (scenarioText.trim()) {
                    setDecisionText(scenarioText.trim());
                  }
                  setIsFromNoticeHelp(true);
                  setDecisionAnswers({});
                  setDecisionQuestionIndex(0);
                  setDecisionStep('entry');
                  setIsReflectionSaved(false);
                  setActiveView('decision');
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                  isNightActive
                    ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                    : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
                }`}
                id="card-option-decision"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm sm:text-base flex items-center gap-1.5 ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      Decide whether to say something
                      {visitedOptions.includes('decision') && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#8ba88f]/20 text-[#4c6e5d] dark:text-[#8ba88f]">
                          <Check size={11} /> Visited
                        </span>
                      )}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f4efe4] text-[#6e604f]'
                    }`}>
                      Internal / Spoken
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${
                    isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                  }`}>
                    A few questions to help you decide whether to hold this boundary privately or say it out loud.
                  </p>
                </div>
                <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`} />
              </div>

              {/* Option 4: Weigh it out */}
              <div
                onClick={() => {
                  setVisitedOptions((prev) => Array.from(new Set([...prev, 'weigh_it_out'])));
                  setIsFromNoticeHelp(true);
                  setActiveView('pros_cons');
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                  isNightActive
                    ? 'bg-[#1c1210] border-[#3a2825] hover:border-[#5a403a] hover:bg-[#241714]'
                    : 'bg-[#fffdf9] border-[#edeae1] hover:border-[#dcd5c5] hover:bg-[#fcf8ef] shadow-3xs'
                }`}
                id="card-option-pros-cons"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-sm sm:text-base flex items-center gap-1.5 ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      Weigh it out
                      {visitedOptions.includes('weigh_it_out') && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#8ba88f]/20 text-[#4c6e5d] dark:text-[#8ba88f]">
                          <Check size={11} /> Visited
                        </span>
                      )}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isNightActive ? 'bg-[#2b251e] text-[#d4c5b3]' : 'bg-[#f4efe4] text-[#6e604f]'
                    }`}>
                      Pros & Cons
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${
                    isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                  }`}>
                    Think through the pros and cons of a response, at your own pace.
                  </p>
                </div>
                <ArrowRight size={18} className={`shrink-0 transition-transform group-hover:translate-x-0.5 ${
                  isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                }`} />
              </div>
            </div>

            {/* Exit Buttons */}
            <div className="pt-3 flex flex-col items-center gap-2">
              {visitedOptions.length > 0 && (
                <button
                  type="button"
                  onClick={handleExitNoticeHelp}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isNightActive
                      ? 'bg-[#8ba88f] text-[#150d0b] hover:bg-[#9cb8a0]'
                      : 'bg-[#2c3e2b] text-white hover:bg-[#3d523c]'
                  }`}
                  id="btn-done-for-now"
                >
                  Done for now
                </button>
              )}

              <button
                type="button"
                onClick={handleExitNoticeHelp}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isNightActive
                    ? 'text-[#a89284] hover:text-[#f4e2c6] hover:bg-[#241714]'
                    : 'text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#f5f2eb]'
                }`}
                id="btn-not-right-now"
              >
                Not right now
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* VIEW 8: PROS AND CONS TOOL */}
      {activeView === 'pros_cons' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setActiveView('notice_help')}
            className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
            id="btn-back-to-notice-help"
          >
            <ArrowLeft size={14} />
            <span>Back to What might help right now</span>
          </button>
          <ProsAndConsModule
            isNightActive={isNightActive}
            initialTitle={scenarioText}
          />
        </div>
      )}

      {/* VIEW 6: BOUNDARY GENERATOR */}
      {activeView === 'generator' && (
        <BoundaryGeneratorModule
          isNightActive={isNightActive}
          onBack={() => setActiveView('menu')}
          onSavedToMyBoundaries={() => {
            setActiveView('menu');
          }}
        />
      )}

      {/* VIEW 11: PERMISSION TO SET BOUNDARIES (NEW) */}
      {activeView === 'permissions' && (
        <BoundaryPermissionsView
          isNightActive={isNightActive}
          onBack={() => setActiveView('menu')}
        />
      )}

      {/* VIEW 12: GENTLE WAY TO SAY NO (NEW) */}
      {activeView === 'gentle_no' && (
        <GentleNoView
          isNightActive={isNightActive}
          onBack={() => setActiveView('menu')}
        />
      )}
    </div>
  );
}
