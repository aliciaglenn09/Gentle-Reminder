import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TabItem, MemoryItem, AppTone, ChoreFrequency, OpenLoopReminderSchedule } from '../types';
import { getToneHeartColor } from '../toneData';
import OutlineBuilderModule from './OutlineBuilderModule';
import OpenLoopReminderModal from './OpenLoopReminderModal';
import CollapsibleSection from './CollapsibleSection';
import { formatScheduleLabel } from '../utils/openLoopReminders';
import { 
  Plus, Calendar, Info, Clock, Archive, Sparkles, AlertCircle, CheckCircle, 
  Trash2, HelpCircle, Shuffle, Eye, ChevronRight, Layers, Lightbulb, Play, Heart,
  ChevronUp, ChevronDown, Brain, FileText, StickyNote, Edit3, X, Check, Loader2, Bell
} from 'lucide-react';

interface TabsScreenProps {
  tabs: TabItem[];
  memories?: MemoryItem[];
  appTone: AppTone;
  isNightActive: boolean;
  onAddTab: (text: string, options?: Partial<TabItem>) => void;
  onUpdateTab: (id: string, updates: Partial<TabItem>) => void;
  onDeleteTab: (id: string) => void;
  onPickForMe: () => void;
  onEnterSingleTask: (taskText: string) => void;
  isTabsWidgetPinned: boolean;
  onToggleTabsWidgetPin: () => void;
  onReorderTabs: (newTabs: TabItem[]) => void;
  onAcknowledgeMemory?: (id: string) => void;
  onConvertMemoryToOpenLoop?: (memory: MemoryItem) => void;
  onAddChore?: (text: string, frequency: ChoreFrequency) => void;
}

export default function TabsScreen({
  tabs,
  memories = [],
  appTone,
  isNightActive,
  onAddTab,
  onUpdateTab,
  onDeleteTab,
  onPickForMe,
  onEnterSingleTask,
  isTabsWidgetPinned,
  onToggleTabsWidgetPin,
  onReorderTabs,
  onAcknowledgeMemory,
  onConvertMemoryToOpenLoop,
  onAddChore
}: TabsScreenProps) {
  const toneHeartColor = getToneHeartColor(appTone);
  const [newTabText, setNewTabText] = useState('');
  const [whyItMattersInput, setWhyItMattersInput] = useState('');
  const [dueDateInput, setDueDateInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // Dedicated Note Modal state for open loop items
  const [activeNoteTabId, setActiveNoteTabId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  // States for interactive features
  const [isTriaging, setIsTriaging] = useState(false);
  const [triageStep, setTriageStep] = useState<'button' | 'proposing' | 'done'>('button');
  const [proposedTriage, setProposedTriage] = useState<Record<string, 'today' | 'week' | 'later'>>({});

  // Help getting started state
  const [helpTabId, setHelpTabId] = useState<string | null>(null);

  // Outline Builder modal state
  const [showOutlineBuilder, setShowOutlineBuilder] = useState(false);

  // Edit fields state
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editWhyMatters, setEditWhyMatters] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editReminder, setEditReminder] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Open Loop Reminder Schedule Modal State
  const [schedulingReminderTab, setSchedulingReminderTab] = useState<TabItem | null>(null);

  // Floating Action Button Quick Add state
  const [showQuickFabAdd, setShowQuickFabAdd] = useState(false);
  const [fabTabText, setFabTabText] = useState('');
  const [fabWhyMatters, setFabWhyMatters] = useState('');
  const [fabDueDate, setFabDueDate] = useState('');
  const [fabCategory, setFabCategory] = useState('');
  const [fabNotes, setFabNotes] = useState('');

  const handleCaptureWithWorthDoing = (text: string, options: Partial<TabItem> = {}) => {
    if (!text.trim()) return;
    const nowIso = new Date().toISOString();
    const newTabId = `tab-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const createdTab: TabItem = {
      id: newTabId,
      text: text.trim(),
      createdAt: nowIso,
      lastTouchedAt: nowIso,
      isArchived: false,
      worthDoingStatus: 'worth_doing',
      ...options
    };
    onAddTab(text.trim(), {
      id: newTabId,
      worthDoingStatus: 'worth_doing',
      ...options
    });
    setSchedulingReminderTab(createdTab);
  };

  const handleCaptureWithNotNow = (text: string, options: Partial<TabItem> = {}) => {
    if (!text.trim()) return;
    onAddTab(text.trim(), {
      worthDoingStatus: 'not_now',
      ...options
    });
  };

  const handleSetWorthDoing = (tab: TabItem) => {
    onUpdateTab(tab.id, {
      worthDoingStatus: 'worth_doing',
      lastTouchedAt: new Date().toISOString()
    });
    setSchedulingReminderTab(tab);
  };

  const handleSetNotNow = (tabId: string) => {
    onUpdateTab(tabId, {
      worthDoingStatus: 'not_now',
      reminderSchedule: undefined,
      lastTouchedAt: new Date().toISOString()
    });
  };

  const handleSaveReminderSchedule = (tabId: string, schedule: OpenLoopReminderSchedule) => {
    onUpdateTab(tabId, {
      worthDoingStatus: 'worth_doing',
      reminderSchedule: schedule,
      lastTouchedAt: new Date().toISOString()
    });
    setSchedulingReminderTab(null);
  };

  const handleFabSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fabTabText.trim()) return;
    
    const nowIso = new Date().toISOString();
    onAddTab(fabTabText.trim(), {
      whyItMatters: fabWhyMatters.trim() || undefined,
      dueDate: fabDueDate || undefined,
      category: fabCategory.trim() || undefined,
      notes: fabNotes.trim() || undefined,
      noteLastUpdatedAt: fabNotes.trim() ? nowIso : undefined,
      createdAt: nowIso,
      lastTouchedAt: nowIso,
      isArchived: false
    });

    setFabTabText('');
    setFabWhyMatters('');
    setFabDueDate('');
    setFabCategory('');
    setFabNotes('');
    setShowQuickFabAdd(false);
  };

  // Auto categories compiled from existing tabs
  const categories = Array.from(new Set(tabs.filter(t => t.category && !t.isArchived).map(t => t.category!)));

  const activeTabs = tabs.filter(t => !t.isArchived);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTabText.trim()) return;
    
    const nowIso = new Date().toISOString();
    onAddTab(newTabText.trim(), {
      whyItMatters: whyItMattersInput.trim() || undefined,
      dueDate: dueDateInput || undefined,
      category: categoryInput.trim() || undefined,
      notes: notesInput.trim() || undefined,
      noteLastUpdatedAt: notesInput.trim() ? nowIso : undefined,
      createdAt: nowIso,
      lastTouchedAt: nowIso,
      isArchived: false
    });

    setNewTabText('');
    setWhyItMattersInput('');
    setDueDateInput('');
    setCategoryInput('');
    setNotesInput('');
    setShowOptions(false);
  };

  const calculateDaysRemaining = (dueDateStr: string): number => {
    const due = new Date(dueDateStr);
    const today = new Date();
    // clear hours
    due.setHours(0,0,0,0);
    today.setHours(0,0,0,0);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Helper to generate an ADHD-friendly tiny first step
  const getTinyStep = (text: string): string => {
    const lower = text.toLowerCase();
    if (lower.includes('write') || lower.includes('essay') || lower.includes('paper') || lower.includes('doc')) {
      return "Just open a blank document, write the title, and close it. That counts as starting!";
    }
    if (lower.includes('clean') || lower.includes('room') || lower.includes('apartment') || lower.includes('wardrobe')) {
      return "Pick up just ONE sock or put one stray item on a shelf. Do not clean anything else today";
    }
    if (lower.includes('call') || lower.includes('email') || lower.includes('message') || lower.includes('text')) {
      return "Just open the app or email client and type the first 3 letters of their name. No need to send yet";
    }
    if (lower.includes('exercise') || lower.includes('gym') || lower.includes('run') || lower.includes('yoga')) {
      return "Just lay your shoes or mat on the floor. Standing next to them is fully sufficient";
    }
    if (lower.includes('read') || lower.includes('book') || lower.includes('article')) {
      return "Just read the very first sentence, or look at the book cover for 5 seconds";
    }
    if (lower.includes('project') || lower.includes('work') || lower.includes('code') || lower.includes('design')) {
      return "Just launch the editing app, load the workspace, and look at it for 10 seconds. Then you can walk away";
    }
    return "Stand near or touch the materials needed for this task for 10 seconds. There is absolutely no pressure to actually work on it";
  };

  // Triggering the Auto-Triage magic
  const handleTriggerTriage = () => {
    setIsTriaging(true);
    setTriageStep('proposing');
    
    // Simulate smart classification in background
    setTimeout(() => {
      const proposals: Record<string, 'today' | 'week' | 'later'> = {};
      const untriaged = activeTabs.filter(t => !t.triageGroup);
      
      untriaged.forEach((tab, index) => {
        const text = tab.text.toLowerCase();
        // Simple heuristics
        if (text.includes('urgent') || text.includes('today') || text.includes('must') || index % 3 === 0) {
          proposals[tab.id] = 'today';
        } else if (text.includes('week') || text.includes('soon') || index % 3 === 1) {
          proposals[tab.id] = 'week';
        } else {
          proposals[tab.id] = 'later';
        }
      });
      setProposedTriage(proposals);
      setTriageStep('done');
    }, 1500);
  };

  const handleApplyTriage = () => {
    Object.entries(proposedTriage).forEach(([id, group]) => {
      onUpdateTab(id, { triageGroup: group as 'today' | 'week' | 'later', lastTouchedAt: new Date().toISOString() });
    });
    setIsTriaging(false);
    setTriageStep('button');
    setProposedTriage({});
  };

  // Helper to check if a tab is untouched (older than 3 days)
  const isTabUntouchedNudgeNeeded = (tab: TabItem): boolean => {
    if (tab.dueDate || tab.dismissedNudge) return false;
    const touched = new Date(tab.lastTouchedAt);
    const now = new Date();
    const diffMs = now.getTime() - touched.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays >= 3;
  };

  const filteredTabs = activeTabs.filter(tab => {
    const matchesSearch = tab.text.toLowerCase().includes(searchFilter.toLowerCase()) || 
      (tab.category && tab.category.toLowerCase().includes(searchFilter.toLowerCase()));
    const matchesCategory = !selectedCategory || tab.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleMoveTab = (direction: 'up' | 'down', currentIdxInFiltered: number) => {
    const neighborIdxInFiltered = direction === 'up' ? currentIdxInFiltered - 1 : currentIdxInFiltered + 1;
    if (neighborIdxInFiltered < 0 || neighborIdxInFiltered >= filteredTabs.length) return;

    const tabA = filteredTabs[currentIdxInFiltered];
    const tabB = filteredTabs[neighborIdxInFiltered];

    const masterIdxA = tabs.findIndex(t => t.id === tabA.id);
    const masterIdxB = tabs.findIndex(t => t.id === tabB.id);

    if (masterIdxA >= 0 && masterIdxB >= 0) {
      const nextTabs = [...tabs];
      nextTabs[masterIdxA] = tabB;
      nextTabs[masterIdxB] = tabA;
      onReorderTabs(nextTabs);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className={`text-xl font-bold flex items-center gap-2 ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
              <Layers className="text-[#c27052]" size={22} />
              Open Loops
            </h2>
            <button
              onClick={onToggleTabsWidgetPin}
              className="p-1 rounded-full transition-all cursor-pointer"
              title={isTabsWidgetPinned ? "Unmirror Open Loops from My Space" : "Mirror Open Loops to My Space"}
              id="btn-mirror-tabs-widget"
            >
              <Heart
                size={16}
                style={
                  isTabsWidgetPinned
                    ? { fill: toneHeartColor, color: toneHeartColor }
                    : { fill: 'none', color: '#aba595' }
                }
              />
            </button>
          </div>
          <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5a6a59]'}`}>
            Capture unstructured thoughts, stray ideas, or massive brainstorms. No deadlines, no expectations, no shame. Sort them when you feel up to it.
          </p>
        </div>

        {/* Action triggers */}
        <div className="flex flex-wrap gap-2">
          {activeTabs.filter(t => !t.triageGroup).length > 0 && (
            <button
              onClick={() => {
                if (isTriaging) {
                  setIsTriaging(false);
                  setTriageStep('button');
                } else {
                  handleTriggerTriage();
                }
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border ${
                isNightActive 
                  ? 'bg-[#1e1412] border-[#2d1e1b] text-[#8ba88f] hover:bg-[#8ba88f] hover:text-white' 
                  : 'bg-white border-[#f1ede4] text-[#58735c] hover:bg-[#e6ede8] hover:text-[#58735c]'
              }`}
            >
              <Sparkles size={13} className="animate-pulse" />
              <span>Auto-Triage open tabs</span>
            </button>
          )}

          <button
            onClick={onPickForMe}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border ${
              isNightActive 
                ? 'bg-[#1e1412] border-[#2d1e1b] text-[#e6855e]' 
                : 'bg-white border-[#f1ede4] text-[#c27052] hover:bg-[#fff5f0]'
            }`}
          >
            <Shuffle size={13} />
            <span>Pick for Me</span>
          </button>

          <button
            onClick={() => setShowOutlineBuilder(true)}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border ${
              isNightActive 
                ? 'bg-[#1e1412] border-[#2d1e1b] text-[#f4e2c6] hover:bg-[#2d1e1b]' 
                : 'bg-white border-[#f1ede4] text-[#2c3e2b] hover:bg-[#fffdf8]'
            }`}
            id="btn-open-outline-builder"
          >
            <FileText size={13} className="text-[#c27052]" />
            <span>Outline Builder</span>
          </button>
        </div>
      </div>

      {/* Auto-Triage proposal screen */}
      {isTriaging && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-5 rounded-3xl border ${
            isNightActive ? 'bg-[#1c1412] border-[#3a2825]' : 'bg-[#fffbf7] border-[#fbe4db]'
          } space-y-4`}
        >
          {triageStep === 'proposing' ? (
            <div className="text-center py-6 space-y-3">
              <Loader2 className="inline-block animate-spin text-[#c27052]" size={20} />
              <p className="text-xs font-medium text-[#c27052] animate-pulse">
                Sifting through your open tabs with care... We are classifying tasks gently.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-[#c27052] uppercase tracking-wider">Suggested Mind Triage</h4>
                  <p className="text-[11px] text-[#7e8c7d] mt-1">
                    Based on your energy levels and keywords, we grouped these untriaged tabs. Feel free to accept this proposal.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                  <button
                    onClick={() => setIsTriaging(false)}
                    className="px-2.5 py-1 text-[11px] font-bold text-stone-500 hover:underline cursor-pointer"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={handleApplyTriage}
                    className="px-4 py-1.5 bg-[#8ba88f] hover:bg-[#58735c] text-white text-[11px] font-bold rounded-full transition-colors cursor-pointer"
                  >
                    Accept Triage
                  </button>
                </div>
              </div>

              {/* Triage groupings preview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {['today', 'week', 'later'].map(group => {
                  const itemsInGroup = Object.entries(proposedTriage).filter(([_, g]) => g === group);
                  return (
                    <div key={group} className={`p-3 rounded-2xl border ${
                      isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
                    }`}>
                      <h5 className="text-[10px] font-extrabold uppercase tracking-wider mb-2 text-[#aba595]">
                        {group === 'today' ? 'Today' : group === 'week' ? 'This Week' : 'Not Now / Someday'}
                      </h5>
                      <div className="space-y-1.5">
                        {itemsInGroup.length === 0 ? (
                          <p className="text-[10px] text-[#aba595] italic">No items</p>
                        ) : (
                          itemsInGroup.map(([id]) => {
                            const tab = tabs.find(t => t.id === id);
                            return (
                              <div key={id} className="p-1.5 bg-white border border-[#f1ede4] rounded-lg text-[10.5px] font-medium text-stone-700 break-words leading-tight">
                                {tab?.text}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Pending Memory Anchors Section */}
      {memories && memories.filter(m => !m.acknowledged && !m.linkedTabId).length > 0 && (
        <div className={`p-4 rounded-2xl border transition-all ${
          isNightActive
            ? 'bg-[#1e1412] border-[#2d1e1b]'
            : 'bg-[#fffdf8] border-[#edeae1] shadow-2xs'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#f0ede4] text-[#c27052]">
                <Brain size={16} />
              </div>
              <div>
                <h3 className={`font-bold text-xs sm:text-sm md:text-base leading-snug tracking-tight break-words ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  Pending Memory Anchors
                </h3>
                <p className={`text-[10.5px] sm:text-xs leading-relaxed max-w-md ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#7e8c7d]'}`}>
                  Captured thoughts awaiting categorization into Open Loops
                </p>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
              isNightActive ? 'bg-[#2d1e1b] text-[#f4e2c6] border border-[#3a2825]' : 'bg-[#f1ede4] text-[#7e8c7d]'
            }`}>
              {memories.filter(m => !m.acknowledged && !m.linkedTabId).length} Pending
            </span>
          </div>

          <div className="space-y-2">
            {memories.filter(m => !m.acknowledged && !m.linkedTabId).slice(0, 4).map((m) => {
              const isLinked = !!m.linkedTabId && tabs.some(t => t.id === m.linkedTabId);
              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs transition-all ${
                    isNightActive ? 'bg-[#2a1d1b] border-[#3a2825]' : 'bg-white border-[#f1ede4]'
                  }`}
                >
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#c27052] uppercase">
                      <Brain size={10} />
                      <span>{m.sourceApp || 'Working Memory'} Anchor</span>
                    </div>
                    <p className={`font-medium break-words ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'}`}>
                      {m.text}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                    {onConvertMemoryToOpenLoop && (
                      <button
                        onClick={() => onConvertMemoryToOpenLoop(m)}
                        className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#c27052] hover:bg-[#a65d43] text-white flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <Plus size={11} />
                        <span>Categorize & Move to Open Loop</span>
                      </button>
                    )}
                    {onAcknowledgeMemory && (
                      <button
                        onClick={() => onAcknowledgeMemory(m.id)}
                        className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#f1ede4] hover:bg-[#e6e0d2] text-[#7e8c7d] flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <CheckCircle size={11} />
                        <span>Acknowledge</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Structured Outline Builder Banner */}
      <CollapsibleSection
        id="outline-builder"
        title="Structured Outline Builder"
        description="Organize thesis claims, intro notes, body evidence points, counterarguments, and conclusions into shareable exports."
        isNightActive={isNightActive}
        appTone={appTone}
      >
      <div className={`p-4 rounded-3xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
        isNightActive
          ? 'bg-[#1e1412] border-[#2d1e1b]'
          : 'bg-[#fffdf8] border-[#edeae1] shadow-2xs'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[#c27052]/10 text-[#c27052] shrink-0">
            <FileText size={20} />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h3 className={`font-bold text-xs sm:text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                Structured Outline Builder
              </h3>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#c27052]/10 text-[#c27052]">
                Essay / Paper
              </span>
            </div>
            <p className={`text-[11px] leading-relaxed ${isNightActive ? 'text-[#d0c0b4]' : 'text-[#7e8c7d]'}`}>
              Organize thesis claims, intro notes, body evidence points, counterarguments, and conclusions into shareable exports.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowOutlineBuilder(true)}
          className="px-4 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all shrink-0 cursor-pointer shadow-xs active:scale-95 flex items-center gap-1.5 self-end sm:self-auto"
          id="btn-launch-outline-builder-banner"
        >
          <Sparkles size={13} />
          <span>Open Outline Builder</span>
        </button>
      </div>
      </CollapsibleSection>

      {/* Fast Brain-dump Capture form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#180e0c] rounded-3xl border border-[#edeae1] dark:border-[#2d1e1b] p-6 shadow-3xs space-y-3.5">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTabText}
            onChange={e => setNewTabText(e.target.value)}
            placeholder="Quick dump: what is floating around in your brain right now?"
            className="flex-1 p-3 px-5 rounded-full bg-[#fbfaf5] dark:bg-[#201411] text-sm text-stone-800 dark:text-[#f4e2c6] focus:outline-hidden focus:ring-1 focus:ring-[#c27052] placeholder-stone-400 font-medium border border-[#edeae1] dark:border-[#382622]"
            id="tab-quick-capture-input"
          />
          <button
            type="submit"
            className="p-3 bg-[#c27052] hover:bg-[#a6563a] text-white rounded-full px-4.5 transition-all shadow-sm cursor-pointer"
            id="btn-tab-capture"
            title="Capture tab"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Prompt choices: Worth Doing & Not Now */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#aba595]">
              Prompt:
            </span>
            <button
              type="button"
              disabled={!newTabText.trim()}
              onClick={() => {
                const text = newTabText.trim();
                const opts = {
                  whyItMatters: whyItMattersInput.trim() || undefined,
                  dueDate: dueDateInput || undefined,
                  category: categoryInput.trim() || undefined,
                  notes: notesInput.trim() || undefined,
                  noteLastUpdatedAt: notesInput.trim() ? new Date().toISOString() : undefined,
                };
                setNewTabText('');
                setWhyItMattersInput('');
                setDueDateInput('');
                setCategoryInput('');
                setNotesInput('');
                setShowOptions(false);
                handleCaptureWithWorthDoing(text, opts);
              }}
              className="px-3.5 py-1.5 bg-[#c27052] hover:bg-[#aa5f45] disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1.5"
              id="btn-quick-capture-worth-doing"
              title="Tag as Worth Doing & open reminder scheduling"
            >
              <Check size={13} className="stroke-[2.5]" />
              <span>Worth Doing</span>
            </button>

            <button
              type="button"
              disabled={!newTabText.trim()}
              onClick={() => {
                handleCaptureWithNotNow(newTabText, {
                  whyItMatters: whyItMattersInput.trim() || undefined,
                  dueDate: dueDateInput || undefined,
                  category: categoryInput.trim() || undefined,
                  notes: notesInput.trim() || undefined,
                  noteLastUpdatedAt: notesInput.trim() ? new Date().toISOString() : undefined,
                });
                setNewTabText('');
                setWhyItMattersInput('');
                setDueDateInput('');
                setCategoryInput('');
                setNotesInput('');
                setShowOptions(false);
              }}
              className="px-3.5 py-1.5 bg-[#fbfaf5] dark:bg-[#221715] hover:bg-[#f0ece2] disabled:opacity-40 text-stone-700 dark:text-[#d4bead] border border-[#edeae1] dark:border-[#382622] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
              id="btn-quick-capture-not-now"
              title="Tag as Not Now (stays in list)"
            >
              <span>Not Now</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowOptions(!showOptions)}
            className="text-[11px] font-semibold text-[#aba595] hover:text-[#c27052] flex items-center gap-1 focus:outline-hidden"
          >
            <span>{showOptions ? 'Collapse optionals' : '+ Add due date, why it matters, or category'}</span>
          </button>
        </div>

        {showOptions && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3"
          >
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-500 block">Why does this matter to you?</label>
              <input
                type="text"
                placeholder="e.g. 'Allows me to feel relaxed on Sunday'"
                value={whyItMattersInput}
                onChange={e => setWhyItMattersInput(e.target.value)}
                className="w-full p-2.5 px-4 rounded-full border border-[#edeae1] bg-[#fbfaf5] text-xs focus:outline-hidden"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-500 block">Optional Due Date</label>
              <input
                type="date"
                value={dueDateInput}
                onChange={e => setDueDateInput(e.target.value)}
                className="w-full p-2.5 px-4 rounded-full border border-[#edeae1] bg-[#fbfaf5] text-xs focus:outline-hidden"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-500 block">Category Group</label>
              <input
                type="text"
                placeholder="e.g. 'Renovation', 'Hobby', 'Work'"
                value={categoryInput}
                onChange={e => setCategoryInput(e.target.value)}
                className="w-full p-2.5 px-4 rounded-full border border-[#edeae1] bg-[#fbfaf5] text-xs focus:outline-hidden"
              />
            </div>

            <div className="space-y-1 md:col-span-3">
              <label className="text-[10px] font-bold text-stone-500 block">Associated Notes / Brain Dump</label>
              <textarea
                placeholder="Add details, steps, links, or notes associated with this loop..."
                value={notesInput}
                onChange={e => setNotesInput(e.target.value)}
                rows={2}
                className="w-full p-2.5 px-4 rounded-2xl border border-[#edeae1] bg-[#fbfaf5] text-xs focus:outline-hidden resize-none"
              />
            </div>
          </motion.div>
        )}
      </form>

      {/* Filter Chips row */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] font-bold text-[#aba595] uppercase mr-1">Categories:</span>
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              !selectedCategory 
                ? 'bg-[#c27052] border-[#c27052] text-white' 
                : 'bg-white border-[#f1ede4] text-stone-500'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-[#c27052] border-[#c27052] text-white' 
                  : 'bg-white border-[#f1ede4] text-stone-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Tab grid list */}
      <div className="space-y-3">
        {filteredTabs.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-3xl border border-dashed border-[#edeae1] text-[#7e8c7d] space-y-3">
            <div className="w-12 h-12 bg-[#fbfaf5] rounded-full flex items-center justify-center mx-auto text-[#aba595]">
              <Layers size={20} />
            </div>
            <h4 className="text-sm font-bold">Your mind space is clear</h4>
            <p className="text-xs max-w-xs mx-auto text-[#aba595]">
              Got some stray ideas, thoughts, or things you keep forgetting? Spill them here to keep them safe.
            </p>
          </div>
        ) : (
          filteredTabs.map((tab, idx) => {
            const hasCountdown = !!tab.dueDate;
            const daysLeft = tab.dueDate ? calculateDaysRemaining(tab.dueDate) : 0;
            const isUntouched = isTabUntouchedNudgeNeeded(tab);

            return (
              <motion.div
                key={tab.id}
                layout
                className={`p-6 rounded-3xl border relative transition-all ${
                  isNightActive 
                    ? 'bg-[#1e1412] border-[#2d1e1b]' 
                    : (isUntouched ? 'bg-[#fffdf2] border-[#fdebbd] shadow-sm' : 'bg-white border-[#edeae1] hover:border-[#c27052]')
                }`}
                id={`tab-card-${tab.id}`}
              >
                {/* Touched check/nudge banner */}
                {isUntouched && (
                  <div className="mb-3 p-2 bg-[#fffbf2] border border-[#fbe9c8] rounded-xl flex items-center justify-between text-xs font-semibold text-[#8a6d1c]">
                    <span className="flex items-center gap-1.5">
                      <AlertCircle size={14} className="text-[#c27052] animate-pulse" />
                      Still working on this? No pressure.
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onUpdateTab(tab.id, { lastTouchedAt: new Date().toISOString() })}
                        className="px-2 py-1 bg-[#8ba88f] text-white text-[10px] font-bold rounded-lg transition-colors"
                      >
                        Yes, keep it
                      </button>
                      <button
                        onClick={() => onUpdateTab(tab.id, { isArchived: true })}
                        className="px-2 py-1 bg-[#c27052] text-white text-[10px] font-bold rounded-lg transition-colors"
                      >
                        No, archive it (guilt-free)
                      </button>
                    </div>
                  </div>
                )}

                {/* Tab title & action row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap gap-1.5 items-center">
                      {tab.category && (
                        <span className="text-[9px] bg-[#fbf0eb] text-[#c27052] font-bold px-2 py-0.5 rounded-full border border-[#fbe5db]">
                          {tab.category}
                        </span>
                      )}
                      {tab.worthDoingStatus === 'worth_doing' && (
                        <span className="text-[9px] bg-[#fbf2ed] dark:bg-[#2a1a17] text-[#c27052] font-bold px-2 py-0.5 rounded-full border border-[#fbe5db] dark:border-[#3d2723] flex items-center gap-1">
                          <Check size={9} className="stroke-[3]" />
                          <span>Worth Doing</span>
                          {tab.reminderSchedule && tab.reminderSchedule.type !== 'skip' && (
                            <span className="opacity-80 font-semibold">• {formatScheduleLabel(tab.reminderSchedule)}</span>
                          )}
                        </span>
                      )}
                      {tab.worthDoingStatus === 'not_now' && (
                        <span className="text-[9px] bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-bold px-2 py-0.5 rounded-full border border-stone-200 dark:border-stone-700">
                          Not Now
                        </span>
                      )}
                      {tab.triageGroup && (
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                          tab.triageGroup === 'today' 
                            ? 'bg-[#fff5f2] border-[#fde5df] text-[#e76f51]' 
                            : tab.triageGroup === 'week' 
                              ? 'bg-[#f6faff] border-[#e1effe] text-[#3a86c8]' 
                              : 'bg-stone-100 border-stone-200 text-stone-500'
                        }`}>
                          {tab.triageGroup === 'today' ? 'Today' : tab.triageGroup === 'week' ? 'This Week' : 'Not Now'}
                        </span>
                      )}
                    </div>
                    <h4 className={`text-sm font-semibold leading-relaxed ${isNightActive ? 'text-[#f4e2c6]' : 'text-stone-800'} break-words`}>
                      {tab.text}
                    </h4>
                  </div>

                  {/* Core triggers */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Reorder controls capsule */}
                    <div className="flex items-center gap-0.5 bg-[#fbfaf5] dark:bg-[#1e1412] border border-[#edeae1] dark:border-[#2d1e1b] rounded-full px-1.5 py-0.5 shadow-2xs mr-1 shrink-0 z-25">
                      <button
                        type="button"
                        onClick={() => handleMoveTab('up', idx)}
                        disabled={idx === 0}
                        className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
                        title="Move Tab Up"
                        aria-label="Move Tab Up"
                      >
                        <ChevronUp size={12} strokeWidth={2.2} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveTab('down', idx)}
                        disabled={idx === filteredTabs.length - 1}
                        className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
                        title="Move Tab Down"
                        aria-label="Move Tab Down"
                      >
                        <ChevronDown size={12} strokeWidth={2.2} />
                      </button>
                    </div>

                    <button
                      onClick={() => onUpdateTab(tab.id, { isPinned: !tab.isPinned })}
                      className="p-1.5 rounded-xl transition-all cursor-pointer"
                      title={tab.isPinned ? "Unpin from My Space" : "Pin to My Space"}
                    >
                      <Heart
                        size={13}
                        style={
                          tab.isPinned
                            ? { fill: toneHeartColor, color: toneHeartColor }
                            : { fill: 'none', color: '#aba595' }
                        }
                      />
                    </button>
                    <button
                      onClick={() => onEnterSingleTask(tab.text)}
                      className="p-1.5 bg-[#fbf5f2] hover:bg-[#c27052] text-[#c27052] hover:text-white rounded-xl transition-all"
                      title="Enter Single-Task Mode"
                    >
                      <Eye size={13} />
                    </button>
                    <button
                      onClick={() => onUpdateTab(tab.id, { isArchived: true })}
                      className="p-1.5 text-stone-400 hover:text-[#c27052] rounded-xl transition-all"
                      title="Archive guilt-free"
                    >
                      <Archive size={13} />
                    </button>
                  </div>
                </div>

                {/* Accordion / Detailed Inline Editor for Tab */}
                {editingTabId === tab.id ? (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`mt-3.5 p-4 rounded-2xl border space-y-3 ${
                      isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fffdfb] border-[#fbe4db]'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b pb-2 border-stone-200/40">
                      <span className="text-xs font-bold text-[#c27052] flex items-center gap-1">
                        <span>Edit Tab Details</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingTabId(null)}
                        className="text-[11px] text-stone-400 hover:text-stone-600 font-medium"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-500 block">Why does this matter to you?</label>
                        <input
                          type="text"
                          placeholder="e.g. 'Allows me to feel relaxed on Sunday'"
                          value={editWhyMatters}
                          onChange={e => setEditWhyMatters(e.target.value)}
                          className="w-full p-2 px-3 rounded-xl border border-[#edeae1] bg-white text-xs focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-500 block">Timeline / Due Date</label>
                        <input
                          type="date"
                          value={editDueDate}
                          onChange={e => setEditDueDate(e.target.value)}
                          className="w-full p-2 px-3 rounded-xl border border-[#edeae1] bg-white text-xs focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-500 block">Category</label>
                        <input
                          type="text"
                          placeholder="e.g. 'Brain Dump', 'Errands', 'Personal'"
                          value={editCategory}
                          onChange={e => setEditCategory(e.target.value)}
                          className="w-full p-2 px-3 rounded-xl border border-[#edeae1] bg-white text-xs focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-500 block">Reminder Prompt</label>
                        <input
                          type="text"
                          placeholder="e.g. Check back in 3 days"
                          value={editReminder}
                          onChange={e => setEditReminder(e.target.value)}
                          className="w-full p-2 px-3 rounded-xl border border-[#edeae1] bg-white text-xs focus:outline-hidden"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-stone-500 block">Associated Notes</label>
                        <textarea
                          placeholder="Write down notes, thoughts, links, or context for this loop..."
                          value={editNotes}
                          onChange={e => setEditNotes(e.target.value)}
                          rows={3}
                          className="w-full p-2.5 px-3.5 rounded-xl border border-[#edeae1] bg-white text-xs focus:outline-hidden resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const newNotes = editNotes.trim() || undefined;
                          const notesChanged = newNotes !== tab.notes;
                          onUpdateTab(tab.id, {
                            whyItMatters: editWhyMatters.trim() || undefined,
                            dueDate: editDueDate || undefined,
                            category: editCategory.trim() || undefined,
                            reminderPrompt: editReminder.trim() || undefined,
                            notes: newNotes,
                            noteLastUpdatedAt: notesChanged ? new Date().toISOString() : tab.noteLastUpdatedAt
                          });
                          setEditingTabId(null);
                        }}
                        className="px-4 py-1.5 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-extrabold rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
                      >
                        Save Details ✓
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <>
                    {/* Countdown & Why does this matter note display */}
                    {(tab.whyItMatters || hasCountdown) && (
                      <div className={`mt-3 p-3 rounded-2xl border ${
                        isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#f1ede4]'
                      } space-y-2`}>
                        {hasCountdown && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-500 flex items-center gap-1">
                              <Calendar size={12} className="text-[#c27052]" />
                              Due date countdown:
                            </span>
                            <span className={`font-extrabold ${daysLeft <= 1 ? 'text-[#e76f51] animate-pulse' : 'text-[#8ba88f]'}`}>
                              {daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Due Today!' : `${daysLeft} days remaining`}
                            </span>
                          </div>
                        )}
                        
                        {tab.whyItMatters && (
                          <div className="space-y-0.5">
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#aba595]">Why this matters to you:</p>
                            <p className="text-xs italic text-stone-600 dark:text-[#f4e2c6] font-medium">"{tab.whyItMatters}"</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Associated Note Preview Card */}
                    {tab.notes && (
                      <div
                        onClick={() => {
                          setActiveNoteTabId(tab.id);
                          setNoteText(tab.notes || '');
                        }}
                        className={`mt-2.5 p-3 rounded-2xl border cursor-pointer group transition-all ${
                          isNightActive 
                            ? 'bg-[#150d0a] border-[#2d1e1b] hover:border-[#c27052]' 
                            : 'bg-[#faf8f2] border-[#eee9dc] hover:border-[#8ba88f] shadow-3xs'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-[#58735c] dark:text-[#8ba88f] mb-1">
                          <span className="flex items-center gap-1.5 flex-wrap">
                            <FileText size={11} />
                            <span>Associated Note</span>
                            {tab.noteLastUpdatedAt && (
                              <span className="text-[9px] font-normal text-stone-400 dark:text-stone-500">
                                • Updated {new Date(tab.noteLastUpdatedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-[#c27052] font-semibold group-hover:underline flex items-center gap-0.5 shrink-0">
                            Open note <ChevronRight size={10} />
                          </span>
                        </div>
                        <p className={`text-xs whitespace-pre-wrap leading-relaxed line-clamp-3 ${
                          isNightActive ? 'text-[#e3ccb8]' : 'text-stone-700'
                        }`}>
                          {tab.notes}
                        </p>
                      </div>
                    )}
                  </>
                )}

                {/* "Worth Doing" / "Not Now" Prompt and Schedule Section */}
                <div className="mt-3 p-2.5 sm:p-3 rounded-2xl border bg-[#faf8f5]/80 dark:bg-[#150d0a]/80 border-[#edeae1] dark:border-[#2d1e1b] flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#aba595]">
                      Status:
                    </span>

                    <button
                      type="button"
                      onClick={() => handleSetWorthDoing(tab)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        tab.worthDoingStatus === 'worth_doing'
                          ? 'bg-[#c27052] text-white shadow-xs'
                          : 'bg-white dark:bg-[#221715] hover:bg-[#fbf5f2] text-[#c27052] border border-[#edeae1] dark:border-[#382622]'
                      }`}
                      id={`btn-tab-worth-doing-${tab.id}`}
                      title={tab.worthDoingStatus === 'worth_doing' ? "Worth Doing — click to adjust reminder schedule" : "Mark as Worth Doing & set reminder"}
                    >
                      <Check size={12} className="stroke-[2.5]" />
                      <span>Worth Doing</span>
                      {tab.worthDoingStatus === 'worth_doing' && tab.reminderSchedule && tab.reminderSchedule.type !== 'skip' && (
                        <span className="text-[10px] font-medium flex items-center gap-1 pl-1.5 border-l border-white/30 text-white/90">
                          <Bell size={10} />
                          <span>{formatScheduleLabel(tab.reminderSchedule)}</span>
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSetNotNow(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        tab.worthDoingStatus === 'not_now'
                          ? 'bg-stone-700 dark:bg-stone-600 text-white shadow-xs'
                          : 'bg-white dark:bg-[#221715] hover:bg-[#f3eee4] text-stone-600 dark:text-[#d4bead] border border-[#edeae1] dark:border-[#382622]'
                      }`}
                      id={`btn-tab-not-now-${tab.id}`}
                      title="Mark as Not Now (stays in list)"
                    >
                      <span>Not Now</span>
                    </button>
                  </div>

                  {tab.worthDoingStatus === 'worth_doing' && (
                    <button
                      type="button"
                      onClick={() => setSchedulingReminderTab(tab)}
                      className="text-[11px] font-bold text-[#c27052] hover:underline flex items-center gap-1 cursor-pointer"
                      title="Configure reminder schedule"
                      id={`btn-tab-edit-reminder-${tab.id}`}
                    >
                      <Clock size={12} />
                      <span>{tab.reminderSchedule && tab.reminderSchedule.type !== 'skip' ? 'Edit reminder' : 'Set reminder'}</span>
                    </button>
                  )}
                </div>

                {/* Sub-Actions Footer */}
                <div className="mt-3.5 pt-3 border-t border-dashed border-[#edeae1] flex flex-wrap items-center justify-between gap-2 text-xs">
                  {/* Help getting started action */}
                  {helpTabId === tab.id ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full bg-[#f6faf6] border border-[#e6eee6] p-3 rounded-2xl space-y-2.5 mt-1"
                    >
                      <div className="flex items-start gap-2">
                        <Lightbulb size={14} className="text-green-600 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <p className="font-bold text-green-700 text-[11px]">Your Non-Intimidating First Step:</p>
                          <p className="text-stone-600 leading-relaxed text-[11.5px] font-semibold">
                            {getTinyStep(tab.text)}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setHelpTabId(null)}
                          className="px-2.5 py-1 text-[10px] font-bold text-stone-500 hover:underline"
                        >
                          Close help
                        </button>
                        <button
                          onClick={() => {
                            setHelpTabId(null);
                            onEnterSingleTask(`First Step: ${getTinyStep(tab.text).replace(/ Just start.*/, '')}`);
                          }}
                          className="px-3 py-1 bg-[#8ba88f] hover:bg-[#58735c] text-white text-[10px] font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          <Play size={10} />
                          <span>Do 2m first step</span>
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <button
                      onClick={() => setHelpTabId(tab.id)}
                      className="text-[11px] font-bold text-[#8ba88f] hover:text-[#58735c] hover:underline flex items-center gap-1 focus:outline-hidden cursor-pointer"
                    >
                      <HelpCircle size={12} />
                      <span>Need help getting started?</span>
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    {/* Notes Action Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNoteTabId(tab.id);
                        setNoteText(tab.notes || '');
                      }}
                      className={`text-[11px] font-extrabold flex items-center gap-1.5 px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                        tab.notes 
                          ? 'bg-[#eaf4ed] dark:bg-[#1a281e] text-[#2c6e3b] dark:text-[#8ba88f] border border-[#d2e8d7]' 
                          : 'bg-[#fbfaf5] dark:bg-[#2a1d1b] text-[#7e8c7d] hover:bg-[#ede9dc] border border-[#edeae1] dark:border-[#3a2825]'
                      }`}
                      title={tab.notes ? "Open and edit note" : "Add a note to this open loop"}
                    >
                      <FileText size={12} className={tab.notes ? 'text-[#2c6e3b]' : 'text-[#7e8c7d]'} />
                      <span>{tab.notes ? 'Note' : '+ Note'}</span>
                    </button>

                    {/* Add Why / Timeline / Edit Details Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTabId(tab.id);
                        setEditWhyMatters(tab.whyItMatters || '');
                        setEditDueDate(tab.dueDate || '');
                        setEditCategory(tab.category || '');
                        setEditReminder(tab.reminderPrompt || '');
                        setEditNotes(tab.notes || '');
                      }}
                      className="text-[11px] font-extrabold text-[#c27052] hover:text-[#a65d43] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>{tab.whyItMatters || tab.dueDate ? 'Edit Details' : 'Add Details'}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Quick stats / behavior encouragement footer */}
      <div className={`p-6 rounded-3xl border border-dashed text-center text-[11px] leading-relaxed transition-colors ${
        isNightActive ? 'bg-[#120a08] border-[#2d1e1b] text-[#7c6359]' : 'bg-[#fbfaf5] border-[#edeae1] text-stone-500'
      }`}>
        <span className="font-semibold">Open Loops Tip</span>: Capturing is the victory. Letting them sit sorted or unsorted is 100% fine. Your mind has limited RAM, and keeping open loops captured here is better than keeping them in your head.
      </div>

      {/* Floating Action Button for Quick Tab Append */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        <AnimatePresence>
          {showQuickFabAdd && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              className={`w-80 sm:w-96 p-4 rounded-3xl border shadow-2xl backdrop-blur-md ${
                isNightActive ? 'bg-[#180d0a]/95 border-[#3a2825] text-[#f4e2c6]' : 'bg-white/95 border-[#e8e2d5] text-[#2c3e2b]'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-2 mb-3 border-stone-200/50">
                <span className="text-xs font-extrabold flex items-center gap-1.5 text-[#2c6e3b]">
                  <Plus size={16} />
                  <span>Quick Add Open Tab</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowQuickFabAdd(false)}
                  className="text-xs font-bold text-stone-400 hover:text-stone-600 px-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleFabSubmit} className="space-y-3 text-xs">
                <div>
                  <input
                    type="text"
                    placeholder="What tab or thought is open in your head?"
                    value={fabTabText}
                    onChange={e => setFabTabText(e.target.value)}
                    autoFocus
                    className="w-full p-2.5 px-3.5 rounded-xl border border-[#d3e3d5] bg-white text-xs font-medium text-[#2c3e2b] focus:outline-hidden focus:ring-2 focus:ring-[#2c6e3b]/30"
                    id="input-fab-tab-text"
                  />
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Why does this matter? (Optional)"
                    value={fabWhyMatters}
                    onChange={e => setFabWhyMatters(e.target.value)}
                    className="w-full p-2 px-3 rounded-lg border border-[#edeae1] bg-white text-[11px] text-[#2c3e2b] focus:outline-hidden"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Category (e.g. Brain Dump)"
                      value={fabCategory}
                      onChange={e => setFabCategory(e.target.value)}
                      className="p-2 px-2.5 rounded-lg border border-[#edeae1] bg-white text-[11px] text-[#2c3e2b] focus:outline-hidden"
                    />
                    <input
                      type="date"
                      value={fabDueDate}
                      onChange={e => setFabDueDate(e.target.value)}
                      className="p-2 px-2.5 rounded-lg border border-[#edeae1] bg-white text-[11px] text-[#2c3e2b] focus:outline-hidden"
                    />
                  </div>
                  <textarea
                    placeholder="Initial notes or context (Optional)"
                    value={fabNotes}
                    onChange={e => setFabNotes(e.target.value)}
                    rows={2}
                    className="w-full p-2 px-3 rounded-lg border border-[#edeae1] bg-white text-[11px] text-[#2c3e2b] focus:outline-hidden resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-200/40">
                  <button
                    type="button"
                    onClick={() => setShowQuickFabAdd(false)}
                    className="px-3 py-1.5 text-stone-400 hover:text-stone-600 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!fabTabText.trim()}
                      onClick={() => {
                        const text = fabTabText.trim();
                        const opts = {
                          whyItMatters: fabWhyMatters.trim() || undefined,
                          dueDate: fabDueDate || undefined,
                          category: fabCategory.trim() || undefined,
                          notes: fabNotes.trim() || undefined,
                          noteLastUpdatedAt: fabNotes.trim() ? new Date().toISOString() : undefined,
                        };
                        setFabTabText('');
                        setFabWhyMatters('');
                        setFabDueDate('');
                        setFabCategory('');
                        setFabNotes('');
                        setShowQuickFabAdd(false);
                        handleCaptureWithNotNow(text, opts);
                      }}
                      className="px-3 py-1.5 bg-[#fbfaf5] dark:bg-[#221715] hover:bg-[#f0ece2] disabled:opacity-40 text-stone-700 dark:text-[#d4bead] border border-[#edeae1] dark:border-[#382622] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
                      id="btn-fab-not-now"
                      title="Save as Not Now (stays in Open Loops)"
                    >
                      <span>Not Now</span>
                    </button>

                    <button
                      type="button"
                      disabled={!fabTabText.trim()}
                      onClick={() => {
                        const text = fabTabText.trim();
                        const opts = {
                          whyItMatters: fabWhyMatters.trim() || undefined,
                          dueDate: fabDueDate || undefined,
                          category: fabCategory.trim() || undefined,
                          notes: fabNotes.trim() || undefined,
                          noteLastUpdatedAt: fabNotes.trim() ? new Date().toISOString() : undefined,
                        };
                        setFabTabText('');
                        setFabWhyMatters('');
                        setFabDueDate('');
                        setFabCategory('');
                        setFabNotes('');
                        setShowQuickFabAdd(false);
                        handleCaptureWithWorthDoing(text, opts);
                      }}
                      className="px-3.5 py-1.5 bg-[#c27052] hover:bg-[#a65d43] active:bg-[#8e4c35] text-white text-xs font-extrabold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                      id="btn-fab-worth-doing"
                      title="Save as Worth Doing & open reminder schedule"
                    >
                      <Check size={13} className="stroke-[2.5]" />
                      <span>Worth Doing</span>
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setShowQuickFabAdd(!showQuickFabAdd)}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-200 cursor-pointer active:scale-90 hover:scale-105 ${
            showQuickFabAdd
              ? 'bg-[#e76f51] rotate-45'
              : 'bg-[#2c6e3b] hover:bg-[#3f8f52] ring-4 ring-[#2c6e3b]/20'
          }`}
          title="Quick add new tab"
          id="btn-floating-add-tab"
        >
          <Plus size={28} className="stroke-[2.5px]" />
        </button>
      </div>

      {/* Dedicated Note Modal for Open Loop items */}
      {(() => {
        const activeNoteTab = tabs.find(t => t.id === activeNoteTabId);
        if (!activeNoteTab) return null;

        return (
          <AnimatePresence>
            <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className={`w-full max-w-lg p-6 rounded-3xl border shadow-2xl space-y-4 max-h-[90vh] flex flex-col ${
                  isNightActive ? 'bg-[#180f0d] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#e8e2d5] text-[#2c3e2b]'
                }`}
              >
                <div className="flex items-start justify-between border-b pb-3 border-stone-200/50">
                  <div className="space-y-1 pr-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-[#f0ede4] dark:bg-[#2d1e1b] text-[#c27052]">
                        <FileText size={16} />
                      </div>
                      <span className="text-xs font-bold text-[#c27052] uppercase tracking-wider">
                        Note for Open Loop
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base leading-snug break-words">
                      {activeNoteTab.text}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNoteTabId(null)}
                    className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 transition-colors shrink-0 cursor-pointer"
                    title="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Note content area */}
                <div className="flex-1 space-y-3 min-h-[160px] flex flex-col">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#7e8c7d]">
                    <span>Loop Notes & Context</span>
                    <div className="flex items-center gap-2 text-[10px] text-stone-400">
                      {activeNoteTab.noteLastUpdatedAt && (
                        <span>
                          Last updated {new Date(activeNoteTab.noteLastUpdatedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                      {activeNoteTab.noteLastUpdatedAt && <span>•</span>}
                      <span>{noteText.length > 0 ? `${noteText.length} chars` : 'Empty note'}</span>
                    </div>
                  </div>

                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Write down notes, research, links, sub-steps, or context associated with this open loop..."
                    rows={8}
                    className={`w-full flex-1 p-4 rounded-2xl border text-sm leading-relaxed resize-none focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                      isNightActive
                        ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6] placeholder-stone-600'
                        : 'bg-[#fbfaf5] border-[#edeae1] text-stone-800 placeholder-stone-400'
                    }`}
                    autoFocus
                  />

                  {noteText && (
                    <div className="flex justify-end pt-0.5">
                      <button
                        type="button"
                        onClick={() => setNoteText('')}
                        className="text-[10px] font-bold text-red-500 hover:underline cursor-pointer"
                      >
                        Clear text
                      </button>
                    </div>
                  )}
                </div>

                {/* Modal actions */}
                <div className="flex items-center justify-between border-t pt-3 border-stone-200/50">
                  <button
                    type="button"
                    onClick={() => setActiveNoteTabId(null)}
                    className="px-4 py-2 text-xs font-bold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateTab(activeNoteTab.id, {
                        notes: noteText.trim() || undefined,
                        noteLastUpdatedAt: new Date().toISOString()
                      });
                      setActiveNoteTabId(null);
                    }}
                    className="px-5 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Check size={14} />
                    <span>Save Note</span>
                  </button>
                </div>
              </motion.div>
            </div>
          </AnimatePresence>
        );
      })()}
      {/* Outline Builder Modal */}
      <OutlineBuilderModule
        isOpen={showOutlineBuilder}
        onClose={() => setShowOutlineBuilder(false)}
        isNightActive={isNightActive}
        onAddChore={onAddChore}
        onAddTab={onAddTab}
      />

      {/* Open Loop Reminder Scheduling Modal */}
      <OpenLoopReminderModal
        tab={schedulingReminderTab}
        isOpen={!!schedulingReminderTab}
        onClose={() => setSchedulingReminderTab(null)}
        onSaveSchedule={handleSaveReminderSchedule}
        isNightActive={isNightActive}
      />
    </div>
  );
}
