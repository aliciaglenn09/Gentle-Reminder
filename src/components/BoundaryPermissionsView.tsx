import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  Copy,
  Check,
  Sparkles,
  ArrowLeft,
  Search,
  X,
  Bookmark,
  ChevronRight,
  Stamp,
  CheckCircle2,
  PenTool,
  BookOpen,
  Ticket,
} from 'lucide-react';
import { SignedPermissionSlip } from '../types';

interface BoundaryPermissionsViewProps {
  isNightActive?: boolean;
  onBack: () => void;
}

export interface BoundaryPermissionItem {
  id: string;
  category: string;
  pattern: string;
  counterPermission: string;
}

export interface BoundaryPermissionCategory {
  id: string;
  label: string;
  description: string;
  items: BoundaryPermissionItem[];
}

const BOUNDARY_PERMISSION_LIBRARY: BoundaryPermissionCategory[] = [
  {
    id: 'flexibility',
    label: 'Flexibility & Changing Your Mind',
    description: 'Allowing your availability and choices to evolve as circumstances change',
    items: [
      {
        id: 'bp-flex-1',
        category: 'Flexibility & Changing Your Mind',
        pattern: 'If I agreed before, I am trapped and can never change my mind',
        counterPermission: 'Changing your mind or your availability is completely okay.',
      },
      {
        id: 'bp-flex-2',
        category: 'Flexibility & Changing Your Mind',
        pattern: 'I have to stick to plans even if my energy drops or my health suffers',
        counterPermission: 'Permission to cancel or reschedule when your capacity changes.',
      },
      {
        id: 'bp-flex-3',
        category: 'Flexibility & Changing Your Mind',
        pattern: 'I should commit immediately instead of pausing to check in with myself',
        counterPermission: 'Permission to say "Let me check my calendar and get back to you."',
      },
    ],
  },
  {
    id: 'emotional_ownership',
    label: "Emotional Ownership & Others' Reactions",
    description: 'Separating your healthy limits from how other adults choose to react',
    items: [
      {
        id: 'bp-emo-1',
        category: "Emotional Ownership & Others' Reactions",
        pattern: "If someone gets upset with my boundary, I have to fix their feelings",
        counterPermission: "You are not responsible for fixing another adult's emotional reaction to your boundary.",
      },
      {
        id: 'bp-emo-2',
        category: "Emotional Ownership & Others' Reactions",
        pattern: 'Setting a boundary makes me mean, cold, or hostile',
        counterPermission: 'Setting a boundary is taking care of yourself, not being mean or hostile.',
      },
      {
        id: 'bp-emo-3',
        category: "Emotional Ownership & Others' Reactions",
        pattern: 'I have to manage everyone else\'s comfort before my own peace',
        counterPermission: "Your comfort and peace of mind matter just as much as anyone else's.",
      },
      {
        id: 'bp-emo-4',
        category: "Emotional Ownership & Others' Reactions",
        pattern: 'I cannot let anyone feel disappointed by my "no"',
        counterPermission: 'Permission to let others experience temporary disappointment without rescuing them.',
      },
    ],
  },
  {
    id: 'direct_no',
    label: 'Direct Communication & Saying No',
    description: 'Expressing clear, honest limits without guilt or lengthy justifications',
    items: [
      {
        id: 'bp-no-1',
        category: 'Direct Communication & Saying No',
        pattern: 'I have to justify or provide a long excuse whenever I say no',
        counterPermission: 'You are allowed to say no without giving any reason or excuse.',
      },
      {
        id: 'bp-no-2',
        category: 'Direct Communication & Saying No',
        pattern: 'I must over-explain and defend my personal preferences',
        counterPermission: 'You do not have to over-explain or defend your simple personal preferences.',
      },
      {
        id: 'bp-no-3',
        category: 'Direct Communication & Saying No',
        pattern: 'I have to engage in every debate or argument I am invited to',
        counterPermission: "You don't have to attend every argument or debate you're invited to.",
      },
    ],
  },
  {
    id: 'time_energy',
    label: 'Time, Energy & Rest',
    description: 'Guarding your calendar and honoring your limited daily bandwidth',
    items: [
      {
        id: 'bp-time-1',
        category: 'Time, Energy & Rest',
        pattern: "I need other people's approval before I can protect my schedule",
        counterPermission: "You don't need permission from anyone else to protect your time and rest.",
      },
      {
        id: 'bp-time-2',
        category: 'Time, Energy & Rest',
        pattern: 'Saying no is selfish and drains my value to others',
        counterPermission: 'Saying no to what drains you makes room for what truly matters to you.',
      },
      {
        id: 'bp-time-3',
        category: 'Time, Energy & Rest',
        pattern: 'I have to accept every extra task or favor when asked',
        counterPermission: 'Permission to protect your quiet hours and say "I don\'t have the capacity for that."',
      },
    ],
  },
  {
    id: 'pacing_response',
    label: 'Pacing & Response Urgency',
    description: 'Releasing artificial urgency around digital notifications and requests',
    items: [
      {
        id: 'bp-pace-1',
        category: 'Pacing & Response Urgency',
        pattern: 'I must reply immediately to every incoming message, call, or email',
        counterPermission: 'You are allowed to take time before responding instead of answering right away.',
      },
      {
        id: 'bp-pace-2',
        category: 'Pacing & Response Urgency',
        pattern: 'Not replying instantly means I am being rude or neglectful',
        counterPermission: 'Permission to reply when you have the mental bandwidth to communicate well.',
      },
    ],
  },
  {
    id: 'privacy_safety',
    label: 'Privacy & Personal Space',
    description: 'Holding clear personal boundaries around space, belongings, and conversations',
    items: [
      {
        id: 'bp-priv-1',
        category: 'Privacy & Personal Space',
        pattern: 'I owe everyone full access to my thoughts, phone, and belongings',
        counterPermission: 'Keeping your personal life, phone, and belongings private is healthy and normal.',
      },
      {
        id: 'bp-priv-2',
        category: 'Privacy & Personal Space',
        pattern: 'I must stay and endure conversations that feel disrespectful',
        counterPermission: 'You are allowed to walk away from any conversation that feels disrespectful.',
      },
    ],
  },
];

// Canvas signature pad for drawing signatures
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

export default function BoundaryPermissionsView({
  isNightActive,
  onBack,
}: BoundaryPermissionsViewProps) {
  const [viewMode, setViewMode] = useState<'library' | 'custom'>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Custom Slip Form State
  const [customPattern, setCustomPattern] = useState('');
  const [customPermission, setCustomPermission] = useState('');
  const [customCategory, setCustomCategory] = useState('Boundary & Self-Protection');

  // Signature state
  const [signatureType, setSignatureType] = useState<'typed' | 'drawn'>('typed');
  const [typedName, setTypedName] = useState('Self');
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
      updated = savedSlipIds.filter((sId) => sId !== id);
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

  const handleSignAndIssue = (
    pattern: string,
    counterPermission: string,
    category: string = 'Boundary & Self-Protection'
  ) => {
    const finalPattern = pattern.trim();
    const finalPermission = counterPermission.trim();

    if (!finalPattern && !finalPermission) return;

    const signatureValue = signatureType === 'drawn' 
      ? (drawnSignatureData || 'Handwritten Signature')
      : (typedName.trim() || 'Self');

    const newSignedSlip: SignedPermissionSlip = {
      id: `boundary-slip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      pattern: finalPattern || 'Pressure to Over-Extend',
      counterPermission: finalPermission || 'Permission to honor your boundary.',
      category: category,
      signature: signatureValue,
      signatureType: signatureType,
      signedAt: new Date().toISOString(),
    };

    try {
      const existing = localStorage.getItem('gentle_signed_permission_slips');
      const list: SignedPermissionSlip[] = existing ? JSON.parse(existing) : [];
      list.unshift(newSignedSlip);
      localStorage.setItem('gentle_signed_permission_slips', JSON.stringify(list));
      window.dispatchEvent(new Event('permission_slips_updated'));
    } catch (err) {
      console.error('Error saving signed boundary slip:', err);
    }

    setIssuedSlip(newSignedSlip);
    setActiveModalSlip(null);
  };

  const handleCopyText = (slip: SignedPermissionSlip) => {
    const text = `OFFICIAL BOUNDARY PERMISSION SLIP\nReleasing: "${slip.pattern}"\nGranted: "${slip.counterPermission}"\nSigned by: ${slip.signatureType === 'typed' ? slip.signature : '[Handwritten Signature]'}\nDate: ${new Date(slip.signedAt).toLocaleDateString()}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAutofillTemplate = (item: BoundaryPermissionItem) => {
    setCustomPattern(item.pattern);
    setCustomPermission(item.counterPermission);
    setCustomCategory(item.category);
  };

  const allItems = BOUNDARY_PERMISSION_LIBRARY.flatMap((cat) => cat.items);

  const filteredCategories = BOUNDARY_PERMISSION_LIBRARY.map((cat) => {
    const items = cat.items.filter((item) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.pattern.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.counterPermission.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.label.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'all' ||
        selectedCategory === 'saved' ||
        cat.id === selectedCategory;

      if (selectedCategory === 'saved') {
        return savedSlipIds.includes(item.id) && matchesSearch;
      }

      return matchesCategory && matchesSearch;
    });

    return { ...cat, items };
  }).filter((cat) => cat.items.length > 0);

  const totalResultsCount = filteredCategories.reduce((acc, cat) => acc + cat.items.length, 0);

  return (
    <div
      className={`p-5 rounded-3xl border space-y-6 ${
        isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
      }`}
      id="boundary-permissions-tool"
    >
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className={`text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
          isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
        }`}
        id="btn-back-from-permissions"
      >
        <ArrowLeft size={14} />
        <span>Back to Boundary Buddy</span>
      </button>

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-[#edeae1] dark:border-[#3a2825] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-[#8ba88f]/15 text-[#8ba88f]">
              <Shield size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
                <span>Permission to Set Boundaries</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-[#e6ede8] dark:bg-[#281a17] text-[#58735c] dark:text-[#e6855e]">
                  Boundary Slips
                </span>
              </h3>
              <p className="text-xs opacity-80 leading-relaxed">
                Release false guilt, unrealistic expectations, and self-doubt with official signed boundary permissions.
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
                  placeholder="Search boundary thoughts, permissions, or categories..."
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

              {BOUNDARY_PERMISSION_LIBRARY.map((cat) => {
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
          {filteredCategories.length === 0 ? (
            <div className="p-8 rounded-2xl border text-center space-y-2 bg-[#fbfaf5] dark:bg-[#120a08] border-[#f1ede4] dark:border-[#2d1e1b]">
              <Ticket size={28} className="mx-auto text-[#aba595] opacity-60" />
              <p className="text-xs font-extrabold text-[#58735c] dark:text-[#f4e2c6]">
                No boundary permission slips found matching your search.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="text-xs font-bold text-[#8ba88f] hover:underline cursor-pointer"
              >
                Clear filters and view all boundary slips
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
              <span>Write Your Own Boundary Permission Slip</span>
            </h4>
            <p className="text-xs text-[#7e8c7d] dark:text-[#a89284]">
              Name the boundary dilemma or unrealistic expectation weighing on you and grant yourself explicit permission to hold your ground.
            </p>
          </div>

          {/* Quick Template Autofill Dropdown */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-[#58735c] dark:text-[#a89284] flex items-center gap-1">
              <Sparkles size={13} className="text-[#8ba88f]" />
              <span>Or start from a pre-written boundary template (optional):</span>
            </label>
            <select
              onChange={(e) => {
                const found = allItems.find((i) => i.id === e.target.value);
                if (found) handleAutofillTemplate(found);
              }}
              defaultValue=""
              className="w-full px-3 py-2 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium"
            >
              <option value="" disabled>
                -- Select a template to auto-fill & edit --
              </option>
              {allItems.map((item) => (
                <option key={item.id} value={item.id}>
                  [{item.category}] {item.pattern.substring(0, 45)}...
                </option>
              ))}
            </select>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[#c27052] dark:text-[#e6855e] flex items-center gap-1">
                <span>1. What pressure, expectation, or false guilt are you releasing?</span>
              </label>
              <input
                type="text"
                value={customPattern}
                onChange={(e) => setCustomPattern(e.target.value)}
                placeholder='e.g., "I have to say yes to every request from family or friends"'
                className="w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[#58735c] dark:text-[#f4e2c6] flex items-center gap-1">
                <span>2. What boundary or self-care right are you granting yourself?</span>
              </label>
              <input
                type="text"
                value={customPermission}
                onChange={(e) => setCustomPermission(e.target.value)}
                placeholder='e.g., "Permission to say no without over-explaining."'
                className="w-full px-3.5 py-2.5 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[#7e8c7d] flex items-center gap-1">
                <span>Category Tag:</span>
              </label>
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g. Work, Family, Friendships"
                className="w-full px-3 py-2 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setCustomPattern('');
                setCustomPermission('');
              }}
              className="px-4 py-2 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-bold text-[#7e8c7d] hover:bg-gray-50 dark:hover:bg-[#281a17] cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={!customPattern.trim() && !customPermission.trim()}
              onClick={() => {
                setActiveModalSlip({
                  pattern: customPattern.trim() || 'Unrealistic boundary pressure',
                  counterPermission: customPermission.trim() || 'Permission to protect your peace.',
                  category: customCategory.trim() || 'Custom Boundary',
                });
              }}
              className={`px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-3xs transition-all cursor-pointer ${
                !customPattern.trim() && !customPermission.trim()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
                  : 'bg-[#8ba88f] hover:bg-[#729276] text-white'
              }`}
            >
              <Stamp size={14} />
              <span>Preview & Sign Slip</span>
            </button>
          </div>
        </div>
      )}

      {/* SIGN & ISSUE MODAL */}
      <AnimatePresence>
        {activeModalSlip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              className={`w-full max-w-lg p-6 rounded-3xl border shadow-2xl relative space-y-5 ${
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
                  <span>Official Boundary Permission Slip</span>
                </span>
                <p className="text-[11px] opacity-75 font-serif italic">
                  Sign to make this boundary official and save it to your Data history.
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
                    Granted Boundary Permission:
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
                  className="px-4 py-2 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-extrabold text-[#7e8c7d] hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSignAndIssue(
                      activeModalSlip.pattern,
                      activeModalSlip.counterPermission,
                      activeModalSlip.category
                    )
                  }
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
                  Saved to your Data archive as an official record of self-protection.
                </p>
              </div>

              {/* SLIP DISPLAY */}
              <div className="space-y-4 p-5 rounded-2xl bg-[#fbfaf5] dark:bg-[#120a08] border border-[#edeae1] dark:border-[#2d1e1b] relative overflow-hidden shadow-3xs">
                {/* STAMP BADGE */}
                <div className="absolute right-3 top-3 rotate-[-10deg] pointer-events-none">
                  <div className="border-2 border-[#8ba88f] text-[#8ba88f] font-black text-xs px-2.5 py-0.5 rounded-lg uppercase tracking-wider text-center">
                    OFFICIAL BOUNDARY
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

