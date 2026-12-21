import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Ticket, 
  Sparkles, 
  Check, 
  Search, 
  X, 
  Stamp, 
  Bookmark, 
  ChevronRight,
  Copy,
  PenTool,
  RotateCcw,
  BookOpen,
  Info,
  CheckCircle2,
  Trash2,
  ListFilter
} from 'lucide-react';
import { SignedPermissionSlip } from '../types';

export interface PermissionSlipItem {
  id: string;
  category: string;
  pattern: string;
  counterPermission: string;
}

export interface PermissionCategory {
  id: string;
  label: string;
  description: string;
  items: PermissionSlipItem[];
}

export const PERMISSION_SLIP_LIBRARY: PermissionCategory[] = [
  {
    id: 'all_or_nothing',
    label: 'All-or-Nothing Thinking',
    description: 'Softening binary judgements and perfectionistic extremes',
    items: [
      {
        id: 'aon-1',
        category: 'All-or-Nothing Thinking',
        pattern: 'I have to do this perfectly or there\'s no point',
        counterPermission: 'Permission to do this imperfectly and still have it count.',
      },
      {
        id: 'aon-2',
        category: 'All-or-Nothing Thinking',
        pattern: 'I already messed up, so today\'s ruined',
        counterPermission: 'Permission to have a mixed day. One moment doesn\'t define the whole day.',
      },
    ]
  },
  {
    id: 'starting_timing',
    label: 'Starting & Timing',
    description: 'Releasing rigid clocks and timeline anxiety',
    items: [
      {
        id: 'st-1',
        category: 'Starting & Timing',
        pattern: 'I have to finish this today',
        counterPermission: 'Permission to continue this tomorrow. Progress doesn\'t expire.',
      },
      {
        id: 'st-2',
        category: 'Starting & Timing',
        pattern: 'I can\'t start now, it\'s too late in the day',
        counterPermission: 'Permission to start late — starting late still starts.',
      },
      {
        id: 'st-3',
        category: 'Starting & Timing',
        pattern: 'If I can\'t do it right now, I\'ll never do it',
        counterPermission: 'Permission to come back to this whenever you\'re ready.',
      },
    ]
  },
  {
    id: 'perfectionism',
    label: 'Perfectionism',
    description: 'Allowing space for learning and work in progress',
    items: [
      {
        id: 'perf-1',
        category: 'Perfectionism',
        pattern: 'This needs to be perfect before I show/share it',
        counterPermission: 'Permission to share something unfinished. Done is allowed to be better than perfect.',
      },
      {
        id: 'perf-2',
        category: 'Perfectionism',
        pattern: 'I should be better at this by now',
        counterPermission: 'Permission to still be learning.',
      },
    ]
  },
  {
    id: 'comparison',
    label: 'Comparison & "Shoulds"',
    description: 'Honoring your unique nervous system and timeline',
    items: [
      {
        id: 'comp-1',
        category: 'Comparison & "Shoulds"',
        pattern: 'Other people can do this easily, why can\'t I',
        counterPermission: 'Permission to have a brain that works differently — not worse, different.',
      },
      {
        id: 'comp-2',
        category: 'Comparison & "Shoulds"',
        pattern: 'I should be further along than this',
        counterPermission: 'Permission to be exactly where you are.',
      },
    ]
  },
  {
    id: 'catastrophizing',
    label: 'Catastrophizing',
    description: 'Shrinking huge anxious projections down to size',
    items: [
      {
        id: 'cat-1',
        category: 'Catastrophizing',
        pattern: 'If I don\'t do this, everything falls apart',
        counterPermission: 'Permission to let this be smaller than it feels right now.',
      },
      {
        id: 'cat-2',
        category: 'Catastrophizing',
        pattern: 'I always mess things like this up',
        counterPermission: 'Permission to let today be its own day, separate from other days.',
      },
    ]
  },
  {
    id: 'rest_guilt',
    label: 'Rest & Productivity Guilt',
    description: 'Reminding yourself rest is a requirement, not a reward',
    items: [
      {
        id: 'rest-1',
        category: 'Rest & Productivity Guilt',
        pattern: 'I don\'t deserve to rest until this is done',
        counterPermission: 'Permission to rest before you\'re finished. Rest isn\'t something you earn.',
      },
      {
        id: 'rest-2',
        category: 'Rest & Productivity Guilt',
        pattern: 'Resting means I\'m being lazy',
        counterPermission: 'Permission to rest without it meaning anything about your worth.',
      },
    ]
  },
  {
    id: 'social_rigidity',
    label: 'Social & Communication',
    description: 'Setting gentle boundaries around responses and explanations',
    items: [
      {
        id: 'soc-1',
        category: 'Social & Communication',
        pattern: 'I have to respond right now',
        counterPermission: 'Permission to answer later. A delayed response is still a response.',
      },
      {
        id: 'soc-2',
        category: 'Social & Communication',
        pattern: 'I need to explain myself completely or they\'ll think badly of me',
        counterPermission: 'Permission to give a short answer. You don\'t owe a full explanation.',
      },
    ]
  },
  {
    id: 'food_body',
    label: 'Food & Body Rigidity',
    description: 'Extending neutrality and kindness to physical needs',
    items: [
      {
        id: 'food-1',
        category: 'Food & Body Rigidity',
        pattern: 'I already ate "badly" today so the day is ruined',
        counterPermission: 'Permission to have this be one moment, not a verdict on the whole day.',
      },
      {
        id: 'food-2',
        category: 'Food & Body Rigidity',
        pattern: 'I have to finish everything on my plate',
        counterPermission: 'Permission to stop when you feel done.',
      },
    ]
  },
  {
    id: 'task_switching',
    label: 'Task-Switching & Focus',
    description: 'Easing guilt around distraction and changing tracks',
    items: [
      {
        id: 'ts-1',
        category: 'Task-Switching & Focus',
        pattern: 'I have to finish this before I can do anything else',
        counterPermission: 'Permission to switch tasks and come back later.',
      },
      {
        id: 'ts-2',
        category: 'Task-Switching & Focus',
        pattern: 'Getting distracted means I failed',
        counterPermission: 'Permission to refocus without it meaning you did something wrong.',
      },
    ]
  },
  {
    id: 'asking_help',
    label: 'Asking for Help',
    description: 'Accepting support without shame',
    items: [
      {
        id: 'help-1',
        category: 'Asking for Help',
        pattern: 'I should be able to figure this out myself',
        counterPermission: 'Permission to ask for help. Needing support isn\'t a failure.',
      },
    ]
  },
  {
    id: 'boundaries',
    label: 'Boundaries & Saying No',
    description: 'Protecting your capacity and energy without guilt or over-explaining',
    items: [
      {
        id: 'bnd-1',
        category: 'Boundaries & Saying No',
        pattern: 'I have to say yes or I\'ll disappoint them',
        counterPermission: 'Permission to say no.',
      },
      {
        id: 'bnd-2',
        category: 'Boundaries & Saying No',
        pattern: 'I can\'t set a boundary without a long explanation',
        counterPermission: 'Permission to set a boundary without justifying it.',
      },
    ]
  },
  {
    id: 'wants_needs',
    label: 'Wants & Needs',
    description: 'Taking up space for what matters to you',
    items: [
      {
        id: 'wn-1',
        category: 'Wants & Needs',
        pattern: 'My needs are less important than everyone else\'s',
        counterPermission: 'Permission to have wants and needs.',
      },
      {
        id: 'wn-2',
        category: 'Wants & Needs',
        pattern: 'I shouldn\'t ask for what I want',
        counterPermission: 'Permission to want what you want, without it needing to make sense to anyone else.',
      },
    ]
  },
  {
    id: 'identity',
    label: 'Preferences & Identity',
    description: 'Honoring your authentic self and evolving identity',
    items: [
      {
        id: 'id-1',
        category: 'Preferences & Identity',
        pattern: 'I should like the same things other people like',
        counterPermission: 'Permission to like different things.',
      },
      {
        id: 'id-2',
        category: 'Preferences & Identity',
        pattern: 'I have to fit in to be okay',
        counterPermission: 'Permission to be your authentic self.',
      },
      {
        id: 'id-3',
        category: 'Preferences & Identity',
        pattern: 'I have to be one consistent version of myself',
        counterPermission: 'Permission to be different in different spaces, and still be genuinely you.',
      },
      {
        id: 'id-4',
        category: 'Preferences & Identity',
        pattern: 'I should have it all figured out by now',
        counterPermission: 'Permission to still be figuring out who you are.',
      },
      {
        id: 'id-5',
        category: 'Preferences & Identity',
        pattern: 'My interests have to make sense together',
        counterPermission: 'Permission to contain multitudes.',
      },
    ]
  },
  {
    id: 'self_regard',
    label: 'Self-Regard & Kindness',
    description: 'Treating yourself with love, warmth, and basic dignity',
    items: [
      {
        id: 'sr-1',
        category: 'Self-Regard & Kindness',
        pattern: 'I don\'t deserve to feel good about myself',
        counterPermission: 'Permission to love yourself.',
      },
      {
        id: 'sr-2',
        category: 'Self-Regard & Kindness',
        pattern: 'I shouldn\'t enjoy things too much',
        counterPermission: 'Permission to enjoy yourself.',
      },
      {
        id: 'sr-3',
        category: 'Self-Regard & Kindness',
        pattern: 'I have to earn love by being good enough',
        counterPermission: 'Permission to be loved as you are right now.',
      },
      {
        id: 'sr-4',
        category: 'Self-Regard & Kindness',
        pattern: 'Self-compassion is self-indulgent',
        counterPermission: 'Permission to treat yourself the way you\'d treat someone you love.',
      },
      {
        id: 'sr-5',
        category: 'Self-Regard & Kindness',
        pattern: 'I don\'t deserve kindness when I\'ve made mistakes',
        counterPermission: 'Permission to be kind to yourself, especially when you\'ve made mistakes.',
      },
    ]
  },
  {
    id: 'feelings',
    label: 'Feelings & Emotional Processing',
    description: 'Validating all emotional states without judgment',
    items: [
      {
        id: 'feel-1',
        category: 'Feelings & Emotional Processing',
        pattern: 'I shouldn\'t feel this way',
        counterPermission: 'Permission to feel angry, sad, jealous, anxious, or disappointed — feelings aren\'t wrong.',
      },
      {
        id: 'feel-2',
        category: 'Feelings & Emotional Processing',
        pattern: 'My feelings are too much',
        counterPermission: 'Permission to feel exactly as much as you feel.',
      },
      {
        id: 'feel-3',
        category: 'Feelings & Emotional Processing',
        pattern: 'I shouldn\'t feel jealous',
        counterPermission: 'Permission to feel jealous without it making you a bad person.',
      },
      {
        id: 'feel-4',
        category: 'Feelings & Emotional Processing',
        pattern: 'I shouldn\'t feel angry',
        counterPermission: 'Permission to feel angry — anger can be information, not just a problem.',
      },
      {
        id: 'feel-5',
        category: 'Feelings & Emotional Processing',
        pattern: 'I need to get over this already',
        counterPermission: 'Permission to still be processing, on your own timeline.',
      },
      {
        id: 'feel-6',
        category: 'Feelings & Emotional Processing',
        pattern: 'I shouldn\'t feel happy when things are hard elsewhere',
        counterPermission: 'Permission to feel good things even during hard seasons.',
      },
      {
        id: 'feel-7',
        category: 'Feelings & Emotional Processing',
        pattern: 'I have to hide when I\'m struggling',
        counterPermission: 'Permission to let people see you struggling.',
      },
    ]
  },
  {
    id: 'communication',
    label: 'Requests & Communication',
    description: 'Expressing yourself honestly and asking for support',
    items: [
      {
        id: 'comm-1',
        category: 'Requests & Communication',
        pattern: 'I shouldn\'t ask for help or things I need',
        counterPermission: 'Permission to make requests.',
      },
      {
        id: 'comm-2',
        category: 'Requests & Communication',
        pattern: 'I can\'t say what I actually mean',
        counterPermission: 'Permission to communicate honestly.',
      },
    ]
  },
  {
    id: 'self_judgment',
    label: 'Self-Judgment & Gentleness',
    description: 'Replacing harsh self-criticism with supportive growth',
    items: [
      {
        id: 'sj-1',
        category: 'Self-Judgment & Gentleness',
        pattern: 'I should be harder on myself to improve',
        counterPermission: 'Permission to not judge yourself.',
      },
      {
        id: 'sj-2',
        category: 'Self-Judgment & Gentleness',
        pattern: 'Being kind to myself means I won\'t grow',
        counterPermission: 'Permission to be gentle with yourself and still grow.',
      },
    ]
  },
  {
    id: 'creativity_play',
    label: 'Creativity & Play',
    description: 'Releasing perfection and productivity expectations in creative expression',
    items: [
      {
        id: 'cp-1',
        category: 'Creativity & Play',
        pattern: 'This isn\'t good enough to count as real art/creativity',
        counterPermission: 'Permission to create badly. It still counts.',
      },
      {
        id: 'cp-2',
        category: 'Creativity & Play',
        pattern: 'I\'m too old / too busy for play',
        counterPermission: 'Permission to play, with no purpose or productivity attached.',
      },
      {
        id: 'cp-3',
        category: 'Creativity & Play',
        pattern: 'I have to finish creative projects to justify starting them',
        counterPermission: 'Permission to start something and not finish it.',
      },
    ]
  },
  {
    id: 'body_movement',
    label: 'Body, Athletics & Movement',
    description: 'Listening to physical needs and gentle movement',
    items: [
      {
        id: 'bm-1',
        category: 'Body, Athletics & Movement',
        pattern: 'I have to push through pain to prove something',
        counterPermission: 'Permission to stop when your body asks you to.',
      },
      {
        id: 'bm-2',
        category: 'Body, Athletics & Movement',
        pattern: 'Movement only counts if it\'s intense',
        counterPermission: 'Permission to move gently and have it still count.',
      },
      {
        id: 'bm-3',
        category: 'Body, Athletics & Movement',
        pattern: 'I\'m not athletic enough to try',
        counterPermission: 'Permission to move your body without being good at it.',
      },
      {
        id: 'bm-4',
        category: 'Body, Athletics & Movement',
        pattern: 'Rest days are lazy',
        counterPermission: 'Permission to rest your body without guilt.',
      },
    ]
  },
  {
    id: 'hygiene_care',
    label: 'Hygiene & Self-Care Basics',
    description: 'Lowering the bar for basic care and daily maintenance',
    items: [
      {
        id: 'hc-1',
        category: 'Hygiene & Self-Care Basics',
        pattern: 'I don\'t deserve care unless I\'ve earned it',
        counterPermission: 'Permission to shower, eat, and care for your body even on hard days — you don\'t have to earn basic care.',
      },
      {
        id: 'hc-2',
        category: 'Hygiene & Self-Care Basics',
        pattern: 'If I couldn\'t do it \'properly\' today, it doesn\'t count',
        counterPermission: 'Permission for a 2-minute version of self-care to count as self-care.',
      },
      {
        id: 'hc-3',
        category: 'Hygiene & Self-Care Basics',
        pattern: 'I should feel motivated before I take care of myself',
        counterPermission: 'Permission to care for yourself even without motivation.',
      },
    ]
  },
  {
    id: 'relationships',
    label: 'Relationships & Connection',
    description: 'Navigating intimacy, personal space, and healthy connection',
    items: [
      {
        id: 'rel-1',
        category: 'Relationships & Connection',
        pattern: 'I\'m too much for people',
        counterPermission: 'Permission to take up space in relationships.',
      },
      {
        id: 'rel-2',
        category: 'Relationships & Connection',
        pattern: 'I have to be available for everyone, always',
        counterPermission: 'Permission to be unavailable sometimes.',
      },
      {
        id: 'rel-3',
        category: 'Relationships & Connection',
        pattern: 'Needing people means I\'m weak',
        counterPermission: 'Permission to need people.',
      },
      {
        id: 'rel-4',
        category: 'Relationships & Connection',
        pattern: 'I have to keep the peace even at my own expense',
        counterPermission: 'Permission to disagree.',
      },
    ]
  },
  {
    id: 'work_productivity',
    label: 'Work & Productivity',
    description: 'Unlinking human value from constant output',
    items: [
      {
        id: 'wp-1',
        category: 'Work & Productivity',
        pattern: 'My worth is tied to how much I get done',
        counterPermission: 'Permission to rest without producing something first.',
      },
      {
        id: 'wp-2',
        category: 'Work & Productivity',
        pattern: 'I have to be busy to be valuable',
        counterPermission: 'Permission to simply exist without justifying your time.',
      },
      {
        id: 'wp-3',
        category: 'Work & Productivity',
        pattern: 'Taking breaks is a waste of time',
        counterPermission: 'Permission to take breaks — they\'re part of the work, not separate from it.',
      },
    ]
  },
  {
    id: 'change_growth',
    label: 'Change & Growth',
    description: 'Allowing messy progress and unique timelines',
    items: [
      {
        id: 'cg-1',
        category: 'Change & Growth',
        pattern: 'I have to have changed by now',
        counterPermission: 'Permission to grow at your own pace.',
      },
      {
        id: 'cg-2',
        category: 'Change & Growth',
        pattern: 'Setbacks mean I\'m failing',
        counterPermission: 'Permission for growth to be nonlinear.',
      },
    ]
  },
  {
    id: 'grief_loss',
    label: 'Grief & Loss',
    description: 'Honoring loss and emotional processing without time limits',
    items: [
      {
        id: 'gl-1',
        category: 'Grief & Loss',
        pattern: 'I should be over this by now',
        counterPermission: 'Permission to still grieve, however long it takes.',
      },
      {
        id: 'gl-2',
        category: 'Grief & Loss',
        pattern: 'I shouldn\'t grieve something that seems small to others',
        counterPermission: 'Permission to grieve what matters to you, regardless of how it looks from outside.',
      },
    ]
  }
];

export const PERMISSION_SLIP_ENABLED_CATEGORIES_KEY = 'gentle_permission_slip_enabled_categories';

export function getEnabledPermissionCategories(): string[] {
  try {
    const keysToCheck = [
      'gentle_permission_slip_enabled_categories',
      'gentle_permission_categories',
      'permission_slip_categories',
      'enabled_permission_categories'
    ];
    for (const key of keysToCheck) {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    }
  } catch {
    // ignore error
  }
  return PERMISSION_SLIP_LIBRARY.map(cat => cat.id);
}

// Helper canvas signature pad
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

interface PermissionSlipModuleProps {
  isNightActive?: boolean;
}

export default function PermissionSlipModule({ isNightActive = false }: PermissionSlipModuleProps) {
  const [viewMode, setViewMode] = useState<'library' | 'custom'>('library');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Category preferences state (synced with Settings)
  const [enabledCategoryIds, setEnabledCategoryIds] = useState<string[]>(getEnabledPermissionCategories);

  useEffect(() => {
    const handleCategoryUpdate = () => {
      setEnabledCategoryIds(getEnabledPermissionCategories());
    };
    window.addEventListener('permission_slip_categories_updated', handleCategoryUpdate);
    return () => {
      window.removeEventListener('permission_slip_categories_updated', handleCategoryUpdate);
    };
  }, []);

  // Custom Slip Form state
  const [customPattern, setCustomPattern] = useState<string>('');
  const [customPermission, setCustomPermission] = useState<string>('');
  const [customCategory, setCustomCategory] = useState<string>('Custom Grace');

  // Signature state
  const [signatureType, setSignatureType] = useState<'typed' | 'drawn'>('typed');
  const [typedName, setTypedName] = useState<string>('Self');
  const [drawnSignatureData, setDrawnSignatureData] = useState<string>('');

  // Active slip being claimed / modal state
  const [activeModalSlip, setActiveModalSlip] = useState<{
    id?: string;
    category?: string;
    pattern: string;
    counterPermission: string;
  } | null>(null);

  // Issued signed slip confirmation modal
  const [issuedSlip, setIssuedSlip] = useState<SignedPermissionSlip | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Bookmarked slips IDs
  const [savedSlipIds, setSavedSlipIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('gentle_saved_permission_slips');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleSaveSlip = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    let updated: string[];
    if (savedSlipIds.includes(id)) {
      updated = savedSlipIds.filter(sId => sId !== id);
    } else {
      updated = [...savedSlipIds, id];
    }
    setSavedSlipIds(updated);
    try {
      localStorage.setItem('gentle_saved_permission_slips', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Function to sign and issue a slip
  const handleSignAndIssue = (
    pattern: string,
    counterPermission: string,
    category: string = 'Personal Grace'
  ) => {
    const finalPattern = pattern.trim();
    const finalPermission = counterPermission.trim();

    if (!finalPattern && !finalPermission) return;

    const signatureValue = signatureType === 'drawn' 
      ? (drawnSignatureData || 'Handwritten Signature')
      : (typedName.trim() || 'Self');

    const newSignedSlip: SignedPermissionSlip = {
      id: `signed-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      pattern: finalPattern || 'Moment of Pause',
      counterPermission: finalPermission || 'Permission to give yourself grace.',
      category: category,
      signature: signatureValue,
      signatureType: signatureType,
      signedAt: new Date().toISOString()
    };

    try {
      const existing = localStorage.getItem('gentle_signed_permission_slips');
      const list: SignedPermissionSlip[] = existing ? JSON.parse(existing) : [];
      list.unshift(newSignedSlip);
      localStorage.setItem('gentle_signed_permission_slips', JSON.stringify(list));
      window.dispatchEvent(new Event('permission_slips_updated'));
    } catch (err) {
      console.error('Error saving signed slip:', err);
    }

    setIssuedSlip(newSignedSlip);
    setActiveModalSlip(null);
  };

  const handleCopyText = (slip: SignedPermissionSlip) => {
    const text = `OFFICIAL PERMISSION SLIP\nReleasing: "${slip.pattern}"\nGranted: "${slip.counterPermission}"\nSigned by: ${slip.signatureType === 'typed' ? slip.signature : '[Handwritten Signature]'}\nDate: ${new Date(slip.signedAt).toLocaleDateString()}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to autofill custom form from library template
  const handleAutofillTemplate = (item: PermissionSlipItem) => {
    setCustomPattern(item.pattern);
    setCustomPermission(item.counterPermission);
    setCustomCategory(item.category);
  };

  // Filter categories enabled per Settings preferences
  const enabledCategories = PERMISSION_SLIP_LIBRARY.filter(cat => enabledCategoryIds.includes(cat.id));
  const allItems = enabledCategories.flatMap(cat => cat.items);

  const filteredCategories = enabledCategories.map(cat => {
    const items = cat.items.filter(item => {
      const matchesSearch = searchQuery.trim() === '' || 
        item.pattern.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.counterPermission.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.label.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || 
        selectedCategory === 'saved' || 
        cat.id === selectedCategory;

      if (selectedCategory === 'saved') {
        return savedSlipIds.includes(item.id) && matchesSearch;
      }

      return matchesCategory && matchesSearch;
    });

    return { ...cat, items };
  }).filter(cat => cat.items.length > 0);

  const totalResultsCount = filteredCategories.reduce((acc, cat) => acc + cat.items.length, 0);

  return (
    <div className={`p-5 rounded-3xl border space-y-6 ${
      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
    }`} id="permission-slip-tool">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-[#edeae1] dark:border-[#3a2825] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-[#8ba88f]/15 text-[#8ba88f]">
              <Ticket size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
                <span>Self-Permission Slips</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-[#e6ede8] dark:bg-[#281a17] text-[#58735c] dark:text-[#e6855e]">
                  Toolkit Tool
                </span>
              </h3>
              <p className="text-xs opacity-80 leading-relaxed">
                Counter rigid "shoulds" and all-or-nothing thoughts with signed, official self-permissions.
              </p>
            </div>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 bg-[#f0eee6] dark:bg-[#221614] p-1 rounded-2xl shrink-0 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('library')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'library'
                ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            <BookOpen size={13} />
            <span>Browse Library</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('custom')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'custom'
                ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            <PenTool size={13} />
            <span>Create Custom Slip</span>
          </button>
        </div>
      </div>

      {/* VIEW MODE 1: BROWSE PRE-WRITTEN LIBRARY */}
      {viewMode === 'library' && (
        <div className="space-y-6">
          {/* Filter & Search Bar */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8370]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search thoughts, permissions, or categories..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] focus:outline-hidden font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {savedSlipIds.length > 0 && (
                  <button
                    onClick={() => setSelectedCategory(selectedCategory === 'saved' ? 'all' : 'saved')}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                      selectedCategory === 'saved'
                        ? 'bg-[#8ba88f] text-white border-[#8ba88f]'
                        : 'border-[#edeae1] dark:border-[#3a2825] text-[#58735c] dark:text-[#a89284] hover:bg-[#fbfaf5]'
                    }`}
                  >
                    <Bookmark size={13} />
                    <span>Bookmarks ({savedSlipIds.length})</span>
                  </button>
                )}

                <span className="text-[11px] font-semibold text-[#7e8c7d] shrink-0">
                  {totalResultsCount} {totalResultsCount === 1 ? 'slip' : 'slips'}
                </span>
              </div>
            </div>

            {/* Category Pills horizontal scroll */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  selectedCategory === 'all'
                    ? 'bg-[#8ba88f] text-white shadow-3xs'
                    : 'bg-[#f0eee6] dark:bg-[#221614] text-[#7e8c7d] hover:text-[#2c3e2b]'
                }`}
              >
                All Categories ({allItems.length})
              </button>

              {enabledCategories.map((cat) => {
                const isSel = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                      isSel
                        ? 'bg-[#8ba88f] text-white shadow-3xs'
                        : 'bg-[#f0eee6] dark:bg-[#221614] text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                  >
                    {cat.label} ({cat.items.length})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Library Grid */}
          {enabledCategories.length === 0 ? (
            <div className="p-8 rounded-2xl border text-center space-y-3 bg-[#fbfaf5] dark:bg-[#120a08] border-[#f1ede4] dark:border-[#2d1e1b]">
              <Ticket size={28} className="mx-auto text-[#aba595] opacity-60" />
              <p className="text-xs font-extrabold text-[#58735c] dark:text-[#f4e2c6]">
                All permission slip categories are currently disabled in Settings.
              </p>
              <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] max-w-md mx-auto">
                You can turn categories on or off under Settings &gt; Vibe, or create a custom permission slip below.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('custom')}
                className="px-4 py-2 bg-[#8ba88f] hover:bg-[#6b846f] text-white text-xs font-bold rounded-xl cursor-pointer shadow-3xs transition-all"
              >
                Create Custom Slip
              </button>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="p-8 rounded-2xl border text-center space-y-2 bg-[#fbfaf5] dark:bg-[#120a08] border-[#f1ede4] dark:border-[#2d1e1b]">
              <Ticket size={28} className="mx-auto text-[#aba595] opacity-60" />
              <p className="text-xs font-extrabold text-[#58735c] dark:text-[#f4e2c6]">No permission slips found matching your search.</p>
              <button
                onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
                className="text-xs font-bold text-[#8ba88f] hover:underline cursor-pointer"
              >
                Clear filters and view all slips
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredCategories.map((cat) => (
                <div key={cat.id} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-dashed border-[#edeae1] dark:border-[#3a2825] pb-1.5">
                    <div>
                      <h4 className="font-black text-xs uppercase tracking-wider text-[#58735c] dark:text-[#a89284]">
                        {cat.label}
                      </h4>
                      <p className="text-[11px] opacity-70">{cat.description}</p>
                    </div>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#8ba88f]/15 text-[#58735c] dark:text-[#a89284]">
                      {cat.items.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {cat.items.map((slip) => {
                      const isSaved = savedSlipIds.includes(slip.id);

                      return (
                        <motion.div
                          key={slip.id}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setActiveModalSlip(slip)}
                          className={`relative p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer shadow-3xs overflow-hidden ${
                            isNightActive
                              ? 'bg-[#221614] border-[#3a2825] hover:border-[#8ba88f]'
                              : 'bg-[#fbfaf5] border-[#f1ede4] hover:border-[#8ba88f] hover:bg-white'
                          }`}
                        >
                          <div className="pl-1 pr-1 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md bg-[#e6855e]/15 text-[#c27052] dark:text-[#e6855e] inline-block">
                                Releasing: "{slip.pattern}"
                              </span>

                              <button
                                type="button"
                                onClick={(e) => toggleSaveSlip(slip.id, e)}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                                  isSaved
                                    ? 'text-[#8ba88f] bg-[#8ba88f]/20'
                                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
                                }`}
                                title={isSaved ? 'Remove bookmark' : 'Bookmark slip'}
                              >
                                <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
                              </button>
                            </div>

                            <p className="font-extrabold text-xs sm:text-sm text-[#2c3e2b] dark:text-[#f4e2c6] leading-relaxed">
                              "{slip.counterPermission}"
                            </p>
                          </div>

                          <div className="mt-3 pt-2.5 pl-1 pr-1 border-t border-dashed border-[#edeae1] dark:border-[#3a2825] flex items-center justify-between text-[10px] font-extrabold text-[#58735c] dark:text-[#a89284]">
                            <span className="flex items-center gap-1">
                              <Stamp size={12} className="text-[#8ba88f]" />
                              <span>Sign & Issue Slip</span>
                            </span>

                            <span className="flex items-center gap-1 text-[#8ba88f] hover:underline">
                              <span>Open Slip</span>
                              <ChevronRight size={12} />
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 2: CREATE CUSTOM SLIP */}
      {viewMode === 'custom' && (
        <div className="p-5 rounded-2xl bg-[#fbfaf5] dark:bg-[#1f1412] border border-[#f1ede4] dark:border-[#3a2825] space-y-5">
          <div className="space-y-1 border-b border-dashed border-[#edeae1] dark:border-[#3a2825] pb-3">
            <h4 className="font-extrabold text-sm text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
              <PenTool size={16} className="text-[#8ba88f]" />
              <span>Write Your Own Permission Slip</span>
            </h4>
            <p className="text-xs text-[#7e8c7d] dark:text-[#a89284]">
              Name what's weighing on you and grant yourself explicit permission to release it. Both fields are optional to fill independently.
            </p>
          </div>

          {/* Quick Template Autofill Dropdown */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-[#58735c] dark:text-[#a89284] flex items-center gap-1">
              <Sparkles size={13} className="text-[#8ba88f]" />
              <span>Or start from a pre-written library template (optional):</span>
            </label>
            <select
              onChange={(e) => {
                const found = allItems.find(i => i.id === e.target.value);
                if (found) handleAutofillTemplate(found);
              }}
              defaultValue=""
              className="w-full px-3 py-2 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium"
            >
              <option value="" disabled>-- Select a template to auto-fill & edit --</option>
              {allItems.map(item => (
                <option key={item.id} value={item.id}>
                  [{item.category}] {item.pattern.substring(0, 45)}...
                </option>
              ))}
            </select>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                What are you working through? <span className="text-[10px] opacity-70 font-normal">(Optional issue or thinking pattern)</span>
              </label>
              <textarea
                value={customPattern}
                onChange={(e) => setCustomPattern(e.target.value)}
                placeholder='e.g. "I feel guilty for taking a break after working 2 hours" or "I should be further along by now"'
                rows={2}
                className="w-full p-3 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                What permission do you want to grant yourself? <span className="text-[10px] opacity-70 font-normal">(Your counter-permission)</span>
              </label>
              <textarea
                value={customPermission}
                onChange={(e) => setCustomPermission(e.target.value)}
                placeholder='e.g. "Permission to rest for 20 minutes without it meaning I am lazy" or "Permission to be exactly where I am"'
                rows={2}
                className="w-full p-3 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium leading-relaxed"
              />
            </div>
          </div>

          {/* SIGNATURE SECTION */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825] space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                <Stamp size={14} className="text-[#8ba88f]" />
                <span>Sign Your Permission Slip</span>
              </label>

              <div className="flex items-center gap-1 bg-[#f0eee6] dark:bg-[#221614] p-1 rounded-lg text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setSignatureType('typed')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    signatureType === 'typed'
                      ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                      : 'text-[#7e8c7d]'
                  }`}
                >
                  Type Name
                </button>
                <button
                  type="button"
                  onClick={() => setSignatureType('drawn')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    signatureType === 'drawn'
                      ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                      : 'text-[#7e8c7d]'
                  }`}
                >
                  Draw Signature
                </button>
              </div>
            </div>

            {signatureType === 'typed' ? (
              <div className="space-y-1">
                <input
                  type="text"
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  placeholder="Type your name or signature title (e.g. Self, Me, Future Me)"
                  className="w-full px-3 py-2 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] font-serif italic font-bold"
                />
              </div>
            ) : (
              <CanvasSignaturePad
                onSave={(dataUrl) => setDrawnSignatureData(dataUrl)}
                onClear={() => setDrawnSignatureData('')}
              />
            )}
          </div>

          {/* Action Button */}
          <button
            type="button"
            disabled={!customPattern.trim() && !customPermission.trim()}
            onClick={() => handleSignAndIssue(customPattern, customPermission, customCategory)}
            className={`w-full py-3 px-5 rounded-2xl font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-3xs ${
              !customPattern.trim() && !customPermission.trim()
                ? 'bg-gray-200 dark:bg-[#281a17] text-gray-400 cursor-not-allowed'
                : 'bg-[#8ba88f] hover:bg-[#729276] text-white'
            }`}
          >
            <Stamp size={16} />
            <span>Sign & Grant Official Permission</span>
          </button>
        </div>
      )}

      {/* CLAIM / SIGN LIBRARY SLIP MODAL */}
      <AnimatePresence>
        {activeModalSlip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              className={`w-full max-w-lg p-6 sm:p-7 rounded-3xl border shadow-2xl relative space-y-5 ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-[#fffefb] border-[#e2dcce] text-[#2c3e2b]'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveModalSlip(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#281a17] text-gray-500 cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="text-center space-y-1 border-b-2 border-dashed border-[#8ba88f]/40 pb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8ba88f]/20 text-[#58735c] dark:text-[#f4e2c6] text-[11px] font-black uppercase tracking-widest">
                  <Stamp size={14} className="text-[#8ba88f]" />
                  <span>Official Self-Permission Slip</span>
                </span>
                <p className="text-[11px] opacity-75 font-serif italic">
                  Sign to make this moment of grace official and save it to your Data history.
                </p>
              </div>

              <div className="space-y-3 p-4 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#2d1e1b]">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#c27052] dark:text-[#e6855e]">
                    Releasing Thought Pattern:
                  </span>
                  <p className="text-xs font-semibold italic text-[#58735c] dark:text-[#a89284]">
                    "{activeModalSlip.pattern}"
                  </p>
                </div>

                <div className="space-y-1 pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#58735c] dark:text-[#a89284]">
                    Granted Counter-Permission:
                  </span>
                  <p className="text-sm sm:text-base font-black text-[#2c3e2b] dark:text-[#f4e2c6] leading-snug">
                    "{activeModalSlip.counterPermission}"
                  </p>
                </div>
              </div>

              {/* SIGNATURE SELECTION */}
              <div className="space-y-2 pt-1 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                    Sign Your Name:
                  </label>
                  <div className="flex items-center gap-1 bg-[#f0eee6] dark:bg-[#221614] p-1 rounded-lg text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setSignatureType('typed')}
                      className={`px-2 py-0.5 rounded-md cursor-pointer ${
                        signatureType === 'typed' ? 'bg-white dark:bg-[#281a17] shadow-3xs' : 'text-gray-500'
                      }`}
                    >
                      Type Name
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignatureType('drawn')}
                      className={`px-2 py-0.5 rounded-md cursor-pointer ${
                        signatureType === 'drawn' ? 'bg-white dark:bg-[#281a17] shadow-3xs' : 'text-gray-500'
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

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModalSlip(null)}
                  className="px-4 py-2 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-extrabold text-[#7e8c7d] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSignAndIssue(activeModalSlip.pattern, activeModalSlip.counterPermission, activeModalSlip.category)}
                  className="px-5 py-2 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-black flex items-center gap-1.5 shadow-3xs cursor-pointer"
                >
                  <Stamp size={14} />
                  <span>Sign & Grant Permission</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ISSUED PERMISSION SLIP CELEBRATION MODAL */}
      <AnimatePresence>
        {issuedSlip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 20 }}
              className={`w-full max-w-lg p-6 sm:p-8 rounded-3xl border shadow-2xl relative space-y-6 ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-[#fffefb] border-[#e2dcce] text-[#2c3e2b]'
              }`}
            >
              <button
                type="button"
                onClick={() => setIssuedSlip(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#281a17] text-gray-500 cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="text-center space-y-2 border-b-2 border-dashed border-[#8ba88f]/40 pb-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8ba88f] text-white text-[11px] font-black uppercase tracking-widest shadow-3xs">
                  <CheckCircle2 size={14} />
                  <span>Official Permission Granted & Saved</span>
                </div>
                <p className="text-xs font-serif italic text-[#58735c] dark:text-[#a89284]">
                  Saved to your Data archive as an official record of self-grace.
                </p>
              </div>

              {/* SLIP DISPLAY */}
              <div className="space-y-4 p-5 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#2d1e1b] relative overflow-hidden shadow-3xs">
                {/* STAMP BADGE */}
                <div className="absolute right-3 top-3 rotate-[-10deg] pointer-events-none">
                  <div className="border-2 border-[#8ba88f] text-[#8ba88f] font-black text-xs px-2.5 py-0.5 rounded-lg uppercase tracking-wider text-center">
                    OFFICIAL GRACE
                  </div>
                </div>

                {issuedSlip.pattern && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#c27052] dark:text-[#e6855e]">
                      Releasing Pattern:
                    </span>
                    <p className="text-xs font-semibold italic text-[#58735c] dark:text-[#a89284]">
                      "{issuedSlip.pattern}"
                    </p>
                  </div>
                )}

                <div className="space-y-1 pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#58735c] dark:text-[#a89284]">
                    Granted Permission:
                  </span>
                  <p className="text-base sm:text-lg font-black text-[#2c3e2b] dark:text-[#f4e2c6] leading-snug">
                    "{issuedSlip.counterPermission}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#edeae1] dark:border-[#2d1e1b] flex items-center justify-between text-[11px]">
                  <span className="font-extrabold text-[#7e8c7d]">Signed by:</span>
                  {issuedSlip.signatureType === 'drawn' ? (
                    <img src={issuedSlip.signature} alt="Signature" className="max-h-8 border-b border-[#8ba88f]" />
                  ) : (
                    <span className="font-serif italic font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] text-sm">
                      {issuedSlip.signature}
                    </span>
                  )}
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleCopyText(issuedSlip)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-white dark:bg-[#221614] border border-[#edeae1] dark:border-[#3a2825] text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] hover:bg-gray-50 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-3xs"
                >
                  {copied ? <Check size={14} className="text-[#8ba88f]" /> : <Copy size={14} />}
                  <span>{copied ? 'Copied Slip!' : 'Copy Text'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIssuedSlip(null)}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-3xs"
                >
                  <Check size={14} />
                  <span>Acknowledge & Close</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
