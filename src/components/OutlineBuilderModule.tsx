import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Plus, Trash2, ArrowUp, ArrowDown, Share2, Download, Copy, Check, 
  ChevronRight, ChevronDown, X, Sparkles, BookOpen, Briefcase, FolderPlus, ArrowLeft, Edit3, 
  Clock, FileSpreadsheet, Layers, Info, PlusCircle, Target
} from 'lucide-react';
import { ChoreFrequency, TabItem } from '../types';

export const BOOK_GENRE_OPTIONS = [
  'Self-Help',
  'Autobiography',
  'Biography',
  'Research/Nonfiction',
  'Fiction',
  'Other',
] as const;

export type BookGenre = typeof BOOK_GENRE_OPTIONS[number];

export interface BodySection {
  id: string;
  title: string;
  details: string;
}

export interface EssayOutline {
  id: string;
  title: string;
  templateType: 'essay';
  createdAt: string;
  updatedAt: string;
  thesis: string;
  introNotes: string;
  bodySections: BodySection[];
  counterargument: string;
  conclusionNotes: string;
}

export interface BusinessPlanOutline {
  id: string;
  title: string;
  templateType: 'business_plan';
  createdAt: string;
  updatedAt: string;
  execSummary: string;
  problemSolution: string;
  productService: string;
  targetMarket: string;
  businessModel: string;
  competitiveLandscape: string;
  marketingPlan: string;
  milestonesTimeline: string;
  financialOverview: string;
  risksOpenQuestions: string;
}

export interface BookCharacter {
  id: string;
  name: string;
  role: string;
  description: string;
  arcMotivation: string;
}

export interface BookChapter {
  id: string;
  title: string;
  summary: string;
  keyEvents: string;
}

export interface BookOutline {
  id: string;
  title: string;
  templateType: 'book';
  createdAt: string;
  updatedAt: string;
  premise: string;
  genre?: BookGenre | string;
  genreTone: string;
  characters: BookCharacter[];
  worldBuilding: string;
  storyArc: string;
  chapters: BookChapter[];
  themesMotifs: string;
  openQuestions: string;
}

export interface ProjectMilestone {
  id: string;
  name: string;
  targetDate?: string;
  description: string;
  addedToWorthDoing?: boolean;
}

export interface ProjectDeliverable {
  id: string;
  name: string;
  description: string;
}

export interface ProjectBlueprintOutline {
  id: string;
  title: string;
  templateType: 'project_blueprint';
  createdAt: string;
  updatedAt: string;
  overview: string;
  goals: string;
  milestones: ProjectMilestone[];
  deliverables: ProjectDeliverable[];
  resourcesNeeded: string;
  rolesResponsibilities: string;
  risksOpenQuestions: string;
}

export interface SmartGoalMilestone {
  id: string;
  name: string;
  targetDate?: string;
  description: string;
  addedToWorthDoing?: boolean;
}

export interface SmartGoalOutline {
  id: string;
  title: string;
  templateType: 'smart_goal';
  createdAt: string;
  updatedAt: string;
  specific: string;
  measurable: string;
  achievable: string;
  relevant: string;
  timeBound: string;
  milestones: SmartGoalMilestone[];
}

export type AnyOutline = EssayOutline | BusinessPlanOutline | BookOutline | ProjectBlueprintOutline | SmartGoalOutline;

export function getOutlineAutoCategory(outline: AnyOutline): string {
  if (outline.templateType === 'book') {
    const book = outline as BookOutline;
    if (book.genre && book.genre.trim()) {
      return book.genre.trim();
    }
    if (book.genreTone) {
      const match = BOOK_GENRE_OPTIONS.find((g) =>
        new RegExp(`\\b${g.replace('/', '\\/')}\\b`, 'i').test(book.genreTone)
      );
      if (match) return match;
    }
    return 'Self-Help';
  }
  if (outline.templateType === 'business_plan') {
    return 'Business Plan';
  }
  // General / non-book outline
  return 'Outline';
}

export interface OutlineBuilderModuleProps {
  isOpen: boolean;
  onClose: () => void;
  isNightActive?: boolean;
  onAddChore?: (text: string, frequency: ChoreFrequency) => void;
  onAddTab?: (text: string, options?: Partial<TabItem>) => void;
}

const STORAGE_KEY = 'gentle_app_outlines_v1';

export interface BusinessPlanSectionConfig {
  key: keyof Omit<BusinessPlanOutline, 'id' | 'title' | 'templateType' | 'createdAt' | 'updatedAt'>;
  title: string;
  subtitle: string;
  uiNote?: string;
  placeholder: string;
}

export const BUSINESS_PLAN_SECTIONS: BusinessPlanSectionConfig[] = [
  {
    key: 'execSummary',
    title: 'Executive Summary',
    subtitle: 'Brief overview of the business',
    uiNote: 'Tip: It is completely fine to fill this section in last, even though it is listed first.',
    placeholder: 'e.g., Overview of mission, product offering, target audience, and key growth objectives...',
  },
  {
    key: 'problemSolution',
    title: 'Problem & Solution',
    subtitle: 'The gap this fills and why it matters',
    placeholder: 'e.g., Problem: Current tools create executive function overwhelm. Solution: Frictionless, single-click organizer...',
  },
  {
    key: 'productService',
    title: 'Product / Service Overview',
    subtitle: 'What is being offered',
    placeholder: 'e.g., Core features, service tiers, delivery mechanisms, or physical product specifications...',
  },
  {
    key: 'targetMarket',
    title: 'Target Market',
    subtitle: 'Who this is for',
    placeholder: 'e.g., Primary demographics, user personas, market size, and ideal customer profile...',
  },
  {
    key: 'businessModel',
    title: 'Business Model',
    subtitle: 'How it makes money',
    placeholder: 'e.g., Monthly subscription SaaS model, freemium conversion, transaction fees, or direct sales...',
  },
  {
    key: 'competitiveLandscape',
    title: 'Competitive Landscape',
    subtitle: 'Who else is in the space and what is different here',
    placeholder: 'e.g., Main competitors, key differentiators, moat, and unique value proposition...',
  },
  {
    key: 'marketingPlan',
    title: 'Marketing / Distribution Plan',
    subtitle: 'How people will find it',
    placeholder: 'e.g., Organic content channels, community outreach, referral loops, paid acquisition, or partnerships...',
  },
  {
    key: 'milestonesTimeline',
    title: 'Milestones & Timeline',
    subtitle: 'Phased goals and key target dates',
    placeholder: 'e.g., Phase 1 (Q1): Beta launch. Phase 2 (Q2): First 100 paying customers. Phase 3 (Q3): Feature expansion...',
  },
  {
    key: 'financialOverview',
    title: 'Financial Overview',
    subtitle: 'Costs, pricing, and break-even thinking (simple text/notes fields)',
    placeholder: 'e.g., Startup costs: $500/mo infrastructure. Pricing: $15/user/mo. Break-even target: 35 active subscriptions...',
  },
  {
    key: 'risksOpenQuestions',
    title: 'Risks & Open Questions',
    subtitle: 'Unresolved items and potential roadblocks',
    uiNote: 'Note: Unresolved items and open questions are expected and explicitly do NOT need to be resolved to save or export.',
    placeholder: 'e.g., Key uncertainty: Customer acquisition cost on paid channels. Potential risk: Platform dependency...',
  },
];

export function generateEssayExportText(outline: EssayOutline): string {
  const parts: string[] = [];

  const displayTitle = outline.title.trim() || 'Untitled Essay Outline';
  parts.push(`${displayTitle.toUpperCase()}\n${'='.repeat(Math.max(displayTitle.length, 20))}`);

  if (outline.thesis.trim()) {
    parts.push(`THESIS / MAIN ARGUMENT\n----------------------\n${outline.thesis.trim()}`);
  }

  if (outline.introNotes.trim()) {
    parts.push(`INTRODUCTION NOTES\n------------------\n${outline.introNotes.trim()}`);
  }

  const filledBody = outline.bodySections.filter(
    (sec) => sec.title.trim() || sec.details.trim()
  );
  if (filledBody.length > 0) {
    const bodyStr = filledBody
      .map((sec, idx) => {
        const secHeader = sec.title.trim() ? `${idx + 1}. ${sec.title.trim()}` : `Point ${idx + 1}`;
        const secDetails = sec.details.trim() ? `   ${sec.details.trim().replace(/\n/g, '\n   ')}` : '';
        return secDetails ? `${secHeader}\n${secDetails}` : secHeader;
      })
      .join('\n\n');
    parts.push(`BODY SECTIONS / KEY POINTS\n--------------------------\n${bodyStr}`);
  }

  if (outline.counterargument.trim()) {
    parts.push(`COUNTERARGUMENT / COMPLICATION\n------------------------------\n${outline.counterargument.trim()}`);
  }

  if (outline.conclusionNotes.trim()) {
    parts.push(`CONCLUSION NOTES\n----------------\n${outline.conclusionNotes.trim()}`);
  }

  return parts.join('\n\n');
}

export function generateBusinessPlanExportText(outline: BusinessPlanOutline): string {
  const parts: string[] = [];

  const displayTitle = outline.title.trim() || 'Untitled Business Plan';
  parts.push(`${displayTitle.toUpperCase()}\n${'='.repeat(Math.max(displayTitle.length, 20))}`);

  let filledCount = 0;

  for (let idx = 0; idx < BUSINESS_PLAN_SECTIONS.length; idx++) {
    const sec = BUSINESS_PLAN_SECTIONS[idx];
    const val = (outline[sec.key] || '').trim();
    if (val) {
      filledCount++;
      const secHeader = `${idx + 1}. ${sec.title.toUpperCase()}`;
      parts.push(`${secHeader}\n${'-'.repeat(secHeader.length)}\n${val}`);
    }
  }

  if (filledCount === 0) {
    parts.push('(No sections completed yet)');
  }

  return parts.join('\n\n');
}

export function generateBookExportText(outline: BookOutline): string {
  const parts: string[] = [];

  const displayTitle = outline.title.trim() || 'Untitled Book Outline';
  parts.push(`${displayTitle.toUpperCase()}\n${'='.repeat(Math.max(displayTitle.length, 20))}`);

  if (outline.premise?.trim()) {
    parts.push(`PREMISE / CONCEPT\n-----------------\n${outline.premise.trim()}`);
  }

  if (outline.genreTone?.trim()) {
    parts.push(`GENRE & TONE\n------------\n${outline.genreTone.trim()}`);
  }

  const filledChars = (outline.characters || []).filter(
    (c) => c.name.trim() || c.role.trim() || c.description.trim() || c.arcMotivation.trim()
  );
  if (filledChars.length > 0) {
    const charsStr = filledChars
      .map((c, idx) => {
        const header = `${idx + 1}. ${c.name.trim() || 'Unnamed Character'}${c.role.trim() ? ` (${c.role.trim()})` : ''}`;
        const lines: string[] = [];
        if (c.description.trim()) lines.push(`   Description: ${c.description.trim()}`);
        if (c.arcMotivation.trim()) lines.push(`   Arc & Motivation: ${c.arcMotivation.trim()}`);
        return lines.length > 0 ? `${header}\n${lines.join('\n')}` : header;
      })
      .join('\n\n');
    parts.push(`MAIN CHARACTERS\n---------------\n${charsStr}`);
  }

  if (outline.worldBuilding?.trim()) {
    parts.push(`WORLD-BUILDING NOTES\n--------------------\n${outline.worldBuilding.trim()}`);
  }

  if (outline.storyArc?.trim()) {
    parts.push(`STORY ARC / OVERALL STRUCTURE\n-----------------------------\n${outline.storyArc.trim()}`);
  }

  const filledChaps = (outline.chapters || []).filter(
    (ch) => ch.title.trim() || ch.summary.trim() || ch.keyEvents.trim()
  );
  if (filledChaps.length > 0) {
    const chapsStr = filledChaps
      .map((ch, idx) => {
        const header = `${idx + 1}. ${ch.title.trim() || `Chapter ${idx + 1}`}`;
        const lines: string[] = [];
        if (ch.summary.trim()) lines.push(`   Summary: ${ch.summary.trim()}`);
        if (ch.keyEvents.trim()) lines.push(`   Key Events: ${ch.keyEvents.trim()}`);
        return lines.length > 0 ? `${header}\n${lines.join('\n')}` : header;
      })
      .join('\n\n');
    parts.push(`CHAPTER OUTLINE\n---------------\n${chapsStr}`);
  }

  if (outline.themesMotifs?.trim()) {
    parts.push(`THEMES & MOTIFS\n---------------\n${outline.themesMotifs.trim()}`);
  }

  if (outline.openQuestions?.trim()) {
    parts.push(`OPEN QUESTIONS / THINGS TO FIGURE OUT\n------------------------------------\n${outline.openQuestions.trim()}`);
  }

  if (parts.length === 1) {
    parts.push('(No sections completed yet)');
  }

  return parts.join('\n\n');
}

export function generateProjectBlueprintExportText(outline: ProjectBlueprintOutline): string {
  const parts: string[] = [];

  const displayTitle = outline.title.trim() || 'Untitled General Project Blueprint';
  parts.push(`${displayTitle.toUpperCase()}\n${'='.repeat(Math.max(displayTitle.length, 25))}`);

  if (outline.overview?.trim()) {
    parts.push(`PROJECT OVERVIEW\n----------------\n${outline.overview.trim()}`);
  }

  if (outline.goals?.trim()) {
    parts.push(`GOALS & SUCCESS CRITERIA\n------------------------\n${outline.goals.trim()}`);
  }

  const filledMilestones = (outline.milestones || []).filter(
    (m) => m.name?.trim() || m.description?.trim() || m.targetDate?.trim()
  );
  if (filledMilestones.length > 0) {
    const msStr = filledMilestones
      .map((m, idx) => {
        const header = `${idx + 1}. ${m.name.trim() || 'Unnamed Milestone'}${m.targetDate?.trim() ? ` [Target: ${m.targetDate.trim()}]` : ''}`;
        const lines: string[] = [];
        if (m.description?.trim()) lines.push(`   Description: ${m.description.trim()}`);
        if (m.addedToWorthDoing) lines.push(`   Status: Added to Worth Doing list`);
        return lines.length > 0 ? `${header}\n${lines.join('\n')}` : header;
      })
      .join('\n\n');
    parts.push(`MILESTONES\n----------\n${msStr}`);
  }

  const filledDeliverables = (outline.deliverables || []).filter(
    (d) => d.name?.trim() || d.description?.trim()
  );
  if (filledDeliverables.length > 0) {
    const delStr = filledDeliverables
      .map((d, idx) => {
        const header = `${idx + 1}. ${d.name.trim() || 'Unnamed Deliverable'}`;
        if (d.description?.trim()) {
          return `${header}\n   Description: ${d.description.trim()}`;
        }
        return header;
      })
      .join('\n\n');
    parts.push(`DELIVERABLES\n-----------\n${delStr}`);
  }

  if (outline.resourcesNeeded?.trim()) {
    parts.push(`RESOURCES NEEDED\n----------------\n${outline.resourcesNeeded.trim()}`);
  }

  if (outline.rolesResponsibilities?.trim()) {
    parts.push(`ROLES & RESPONSIBILITIES\n------------------------\n${outline.rolesResponsibilities.trim()}`);
  }

  if (outline.risksOpenQuestions?.trim()) {
    parts.push(`RISKS & OPEN QUESTIONS\n----------------------\n${outline.risksOpenQuestions.trim()}`);
  }

  if (parts.length === 1) {
    parts.push('(No sections completed yet)');
  }

  return parts.join('\n\n');
}

export function generateSmartGoalExportText(outline: SmartGoalOutline): string {
  const parts: string[] = [];

  const displayTitle = outline.title.trim() || 'Untitled SMART Goal';
  parts.push(`${displayTitle.toUpperCase()}\n${'='.repeat(Math.max(displayTitle.length, 20))}`);

  if (outline.specific?.trim()) {
    parts.push(`SPECIFIC (What exactly the goal is)\n-----------------------------------\n${outline.specific.trim()}`);
  }

  if (outline.measurable?.trim()) {
    parts.push(`MEASURABLE (How you'll know it's reached)\n-----------------------------------------\n${outline.measurable.trim()}`);
  }

  if (outline.achievable?.trim()) {
    parts.push(`ACHIEVABLE (Is this realistic)\n------------------------------\n${outline.achievable.trim()}`);
  }

  if (outline.relevant?.trim()) {
    parts.push(`RELEVANT (Why this matters personally)\n--------------------------------------\n${outline.relevant.trim()}`);
  }

  if (outline.timeBound?.trim()) {
    parts.push(`TIME-BOUND (Target date or window)\n----------------------------------\n${outline.timeBound.trim()}`);
  }

  const filledMilestones = (outline.milestones || []).filter(
    (m) => m.name?.trim() || m.description?.trim() || m.targetDate?.trim()
  );
  if (filledMilestones.length > 0) {
    const msStr = filledMilestones
      .map((m, idx) => {
        const header = `${idx + 1}. ${m.name.trim() || 'Unnamed Milestone'}${m.targetDate?.trim() ? ` [Target: ${m.targetDate.trim()}]` : ''}`;
        const lines: string[] = [];
        if (m.description?.trim()) lines.push(`   Description: ${m.description.trim()}`);
        if (m.addedToWorthDoing) lines.push(`   Status: Handed off to Worth Doing list`);
        return lines.length > 0 ? `${header}\n${lines.join('\n')}` : header;
      })
      .join('\n\n');
    parts.push(`MILESTONE BREAKDOWN\n-------------------\n${msStr}`);
  }

  if (parts.length === 1) {
    parts.push('(No fields completed yet)');
  }

  return parts.join('\n\n');
}

export function generateOutlineExportText(outline: AnyOutline): string {
  if (outline.templateType === 'business_plan') {
    return generateBusinessPlanExportText(outline);
  }
  if (outline.templateType === 'book') {
    return generateBookExportText(outline);
  }
  if (outline.templateType === 'project_blueprint') {
    return generateProjectBlueprintExportText(outline);
  }
  if (outline.templateType === 'smart_goal') {
    return generateSmartGoalExportText(outline);
  }
  return generateEssayExportText(outline as EssayOutline);
}

export default function OutlineBuilderModule({
  isOpen,
  onClose,
  isNightActive = false,
  onAddChore,
  onAddTab,
}: OutlineBuilderModuleProps) {
  const [outlines, setOutlines] = useState<AnyOutline[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return parsed.map((item: any) => {
        if (!item.templateType) {
          return { ...item, templateType: 'essay' };
        }
        return item;
      });
    } catch {
      return [];
    }
  });

  const [activeOutlineId, setActiveOutlineId] = useState<string | null>(null);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [worthDoingModalItem, setWorthDoingModalItem] = useState<{ id: string; name: string } | null>(null);
  const [selectedWorthDoingFreq, setSelectedWorthDoingFreq] = useState<ChoreFrequency>('as_needed');
  const [worthDoingToast, setWorthDoingToast] = useState<string | null>(null);

  // Save as Open Loop states
  const [saveOpenLoopOutline, setSaveOpenLoopOutline] = useState<AnyOutline | null>(null);
  const [openLoopTitle, setOpenLoopTitle] = useState<string>('');
  const [openLoopWhyMatters, setOpenLoopWhyMatters] = useState<string>('');
  const [openLoopDueDate, setOpenLoopDueDate] = useState<string>('');
  const [openLoopNotes, setOpenLoopNotes] = useState<string>('');
  const [openLoopToast, setOpenLoopToast] = useState<string | null>(null);

  const handleOpenSaveAsOpenLoop = (outline: AnyOutline) => {
    setSaveOpenLoopOutline(outline);
    setOpenLoopTitle(outline.title || '');

    let why = '';
    let due = '';
    let notes = '';

    if (outline.templateType === 'smart_goal') {
      const sg = outline as SmartGoalOutline;
      why = sg.relevant || '';
      due = sg.timeBound || '';
      notes = sg.specific ? `Goal: ${sg.specific}` : '';
    } else if (outline.templateType === 'business_plan') {
      const bp = outline as BusinessPlanOutline;
      why = bp.problemSolution || '';
      notes = bp.execSummary ? `Executive Summary: ${bp.execSummary}` : '';
    } else if (outline.templateType === 'book') {
      const bk = outline as BookOutline;
      why = bk.premise ? `Premise: ${bk.premise}` : '';
      notes = bk.genreTone ? `Tone: ${bk.genreTone}` : '';
    } else if (outline.templateType === 'project_blueprint') {
      const pb = outline as ProjectBlueprintOutline;
      why = pb.goals || '';
      notes = pb.overview ? `Overview: ${pb.overview}` : '';
    } else if (outline.templateType === 'essay') {
      const es = outline as EssayOutline;
      why = es.thesis ? `Thesis: ${es.thesis}` : '';
    }

    setOpenLoopWhyMatters(why);
    setOpenLoopDueDate(due);
    setOpenLoopNotes(notes);
  };

  const handleConfirmSaveAsOpenLoop = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!saveOpenLoopOutline) return;

    const titleToSave = openLoopTitle.trim() || saveOpenLoopOutline.title || 'Untitled Open Loop';
    const autoCat = getOutlineAutoCategory(saveOpenLoopOutline);
    const nowIso = new Date().toISOString();

    const loopData: Partial<TabItem> = {
      category: autoCat,
      whyItMatters: openLoopWhyMatters.trim() || undefined,
      dueDate: openLoopDueDate.trim() || undefined,
      notes: openLoopNotes.trim() || undefined,
      noteLastUpdatedAt: openLoopNotes.trim() ? nowIso : undefined,
      createdAt: nowIso,
      lastTouchedAt: nowIso,
      isArchived: false,
    };

    if (onAddTab) {
      onAddTab(titleToSave, loopData);
    } else {
      try {
        const savedTabs = localStorage.getItem('gentle_app_tabs_v1');
        const parsedTabs = savedTabs ? JSON.parse(savedTabs) : [];
        const newTab: TabItem = {
          id: `tab-${Date.now()}`,
          text: titleToSave,
          ...loopData,
        } as TabItem;
        localStorage.setItem('gentle_app_tabs_v1', JSON.stringify([newTab, ...parsedTabs]));
      } catch (err) {
        console.error('Failed to save to gentle_app_tabs_v1:', err);
      }
    }

    setOpenLoopToast(`Saved to Open Loops with category "${autoCat}"!`);
    setTimeout(() => setOpenLoopToast(null), 3500);
    setSaveOpenLoopOutline(null);
  };

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(outlines));
    } catch (err) {
      console.error('Failed to save outlines:', err);
    }
  }, [outlines]);

  if (!isOpen) return null;

  const activeOutline = outlines.find((o) => o.id === activeOutlineId) || null;

  const handleCreateNewEssayOutline = () => {
    const dateStr = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const newOutline: EssayOutline = {
      id: `outline-${Date.now()}`,
      title: `Untitled Essay Outline — ${dateStr}`,
      templateType: 'essay',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      thesis: '',
      introNotes: '',
      bodySections: [
        { id: `sec-${Date.now()}-1`, title: 'Point 1: Primary Claim', details: '' },
        { id: `sec-${Date.now()}-2`, title: 'Point 2: Supporting Evidence', details: '' },
      ],
      counterargument: '',
      conclusionNotes: '',
    };

    setOutlines((prev) => [newOutline, ...prev]);
    setActiveOutlineId(newOutline.id);
    setShowTemplatePicker(false);
  };

  const handleCreateNewBusinessPlanOutline = () => {
    const dateStr = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const newOutline: BusinessPlanOutline = {
      id: `outline-${Date.now()}`,
      title: `Business Plan — ${dateStr}`,
      templateType: 'business_plan',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      execSummary: '',
      problemSolution: '',
      productService: '',
      targetMarket: '',
      businessModel: '',
      competitiveLandscape: '',
      marketingPlan: '',
      milestonesTimeline: '',
      financialOverview: '',
      risksOpenQuestions: '',
    };

    setOutlines((prev) => [newOutline, ...prev]);
    setActiveOutlineId(newOutline.id);
    setShowTemplatePicker(false);
  };

  const handleCreateNewBookOutline = () => {
    const dateStr = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const newOutline: BookOutline = {
      id: `outline-${Date.now()}`,
      title: `Book Outline — ${dateStr}`,
      templateType: 'book',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      premise: '',
      genre: 'Self-Help',
      genreTone: '',
      characters: [
        {
          id: `char-${Date.now()}-1`,
          name: 'Protagonist',
          role: 'Main Character',
          description: '',
          arcMotivation: '',
        },
      ],
      worldBuilding: '',
      storyArc: '',
      chapters: [
        {
          id: `chap-${Date.now()}-1`,
          title: 'Chapter 1: Opening Scene',
          summary: '',
          keyEvents: '',
        },
      ],
      themesMotifs: '',
      openQuestions: '',
    };

    setOutlines((prev) => [newOutline, ...prev]);
    setActiveOutlineId(newOutline.id);
    setShowTemplatePicker(false);
  };

  const handleCreateNewProjectBlueprintOutline = () => {
    const dateStr = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const newOutline: ProjectBlueprintOutline = {
      id: `outline-${Date.now()}`,
      title: `Untitled Project Blueprint — ${dateStr}`,
      templateType: 'project_blueprint',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      overview: '',
      goals: '',
      milestones: [
        {
          id: `ms-${Date.now()}-1`,
          name: 'Phase 1: Discovery & Scoping',
          targetDate: '',
          description: '',
        },
      ],
      deliverables: [
        {
          id: `del-${Date.now()}-1`,
          name: 'Project Requirement Doc',
          description: '',
        },
      ],
      resourcesNeeded: '',
      rolesResponsibilities: '',
      risksOpenQuestions: '',
    };

    setOutlines((prev) => [newOutline, ...prev]);
    setActiveOutlineId(newOutline.id);
    setShowTemplatePicker(false);
  };

  const handleCreateNewSmartGoalOutline = () => {
    const dateStr = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const newOutline: SmartGoalOutline = {
      id: `outline-${Date.now()}`,
      title: `Untitled SMART Goal — ${dateStr}`,
      templateType: 'smart_goal',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      specific: '',
      measurable: '',
      achievable: '',
      relevant: '',
      timeBound: '',
      milestones: [
        {
          id: `ms-${Date.now()}-1`,
          name: 'Milestone 1: Kickoff & Initial Action',
          targetDate: '',
          description: '',
        },
      ],
    };

    setOutlines((prev) => [newOutline, ...prev]);
    setActiveOutlineId(newOutline.id);
    setShowTemplatePicker(false);
  };

  const handleDeleteOutline = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOutlines((prev) => prev.filter((o) => o.id !== id));
    if (activeOutlineId === id) {
      setActiveOutlineId(null);
    }
  };

  const handleUpdateActiveOutline = (
    updates: Partial<EssayOutline> | Partial<BusinessPlanOutline> | Partial<BookOutline> | Partial<ProjectBlueprintOutline> | Partial<SmartGoalOutline>
  ) => {
    if (!activeOutlineId) return;
    const nowIso = new Date().toISOString();
    setOutlines((prev) =>
      prev.map((o) => (o.id === activeOutlineId ? ({ ...o, ...updates, updatedAt: nowIso } as AnyOutline) : o))
    );
  };

  const handleAddSmartGoalMilestone = () => {
    if (!activeOutline || activeOutline.templateType !== 'smart_goal') return;
    const newMs: SmartGoalMilestone = {
      id: `ms-${Date.now()}`,
      name: `Milestone ${activeOutline.milestones.length + 1}`,
      targetDate: '',
      description: '',
    };
    handleUpdateActiveOutline({
      milestones: [...activeOutline.milestones, newMs],
    });
  };

  const handleUpdateSmartGoalMilestone = (msId: string, updates: Partial<SmartGoalMilestone>) => {
    if (!activeOutline || activeOutline.templateType !== 'smart_goal') return;
    const updated = activeOutline.milestones.map((m) => (m.id === msId ? { ...m, ...updates } : m));
    handleUpdateActiveOutline({ milestones: updated });
  };

  const handleDeleteSmartGoalMilestone = (msId: string) => {
    if (!activeOutline || activeOutline.templateType !== 'smart_goal') return;
    const updated = activeOutline.milestones.filter((m) => m.id !== msId);
    handleUpdateActiveOutline({ milestones: updated });
  };

  const handleMoveSmartGoalMilestone = (index: number, direction: 'up' | 'down') => {
    if (!activeOutline || activeOutline.templateType !== 'smart_goal') return;
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= activeOutline.milestones.length) return;

    const newMs = [...activeOutline.milestones];
    const temp = newMs[index];
    newMs[index] = newMs[targetIdx];
    newMs[targetIdx] = temp;

    handleUpdateActiveOutline({ milestones: newMs });
  };

  const handleAddProjectMilestone = () => {
    if (!activeOutline || activeOutline.templateType !== 'project_blueprint') return;
    const newMs: ProjectMilestone = {
      id: `ms-${Date.now()}`,
      name: `Milestone ${activeOutline.milestones.length + 1}`,
      targetDate: '',
      description: '',
    };
    handleUpdateActiveOutline({
      milestones: [...activeOutline.milestones, newMs],
    });
  };

  const handleUpdateProjectMilestone = (msId: string, updates: Partial<ProjectMilestone>) => {
    if (!activeOutline || activeOutline.templateType !== 'project_blueprint') return;
    const updated = activeOutline.milestones.map((m) => (m.id === msId ? { ...m, ...updates } : m));
    handleUpdateActiveOutline({ milestones: updated });
  };

  const handleDeleteProjectMilestone = (msId: string) => {
    if (!activeOutline || activeOutline.templateType !== 'project_blueprint') return;
    const updated = activeOutline.milestones.filter((m) => m.id !== msId);
    handleUpdateActiveOutline({ milestones: updated });
  };

  const handleMoveProjectMilestone = (index: number, direction: 'up' | 'down') => {
    if (!activeOutline || activeOutline.templateType !== 'project_blueprint') return;
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= activeOutline.milestones.length) return;

    const newMs = [...activeOutline.milestones];
    const temp = newMs[index];
    newMs[index] = newMs[targetIdx];
    newMs[targetIdx] = temp;

    handleUpdateActiveOutline({ milestones: newMs });
  };

  const handleAddProjectDeliverable = () => {
    if (!activeOutline || activeOutline.templateType !== 'project_blueprint') return;
    const newDel: ProjectDeliverable = {
      id: `del-${Date.now()}`,
      name: `Deliverable ${activeOutline.deliverables.length + 1}`,
      description: '',
    };
    handleUpdateActiveOutline({
      deliverables: [...activeOutline.deliverables, newDel],
    });
  };

  const handleUpdateProjectDeliverable = (delId: string, updates: Partial<ProjectDeliverable>) => {
    if (!activeOutline || activeOutline.templateType !== 'project_blueprint') return;
    const updated = activeOutline.deliverables.map((d) => (d.id === delId ? { ...d, ...updates } : d));
    handleUpdateActiveOutline({ deliverables: updated });
  };

  const handleDeleteProjectDeliverable = (delId: string) => {
    if (!activeOutline || activeOutline.templateType !== 'project_blueprint') return;
    const updated = activeOutline.deliverables.filter((d) => d.id !== delId);
    handleUpdateActiveOutline({ deliverables: updated });
  };

  const handleMoveProjectDeliverable = (index: number, direction: 'up' | 'down') => {
    if (!activeOutline || activeOutline.templateType !== 'project_blueprint') return;
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= activeOutline.deliverables.length) return;

    const newDel = [...activeOutline.deliverables];
    const temp = newDel[index];
    newDel[index] = newDel[targetIdx];
    newDel[targetIdx] = temp;

    handleUpdateActiveOutline({ deliverables: newDel });
  };

  const handleConfirmAddToWorthDoing = () => {
    if (!worthDoingModalItem || !activeOutline) return;

    const milestoneName = worthDoingModalItem.name.trim() || 'Milestone Item';

    if (onAddChore) {
      onAddChore(milestoneName, selectedWorthDoingFreq);
    }

    try {
      const existingSaved = localStorage.getItem('gentle_reminder_chores');
      let existingChores: any[] = [];
      if (existingSaved) {
        try { existingChores = JSON.parse(existingSaved); } catch {}
      }
      const newChore = {
        id: `chore-ms-${Date.now()}`,
        text: milestoneName,
        completed: false,
        createdAt: new Date().toISOString(),
        frequency: selectedWorthDoingFreq,
        sourceTag: `Milestone (${activeOutline.title || 'Outline'})`,
      };
      localStorage.setItem('gentle_reminder_chores', JSON.stringify([newChore, ...existingChores]));
    } catch (err) {
      console.error('Failed to save chore to localStorage:', err);
    }

    if (activeOutline.templateType === 'project_blueprint' || activeOutline.templateType === 'smart_goal') {
      const updatedMilestones = activeOutline.milestones.map((m) =>
        m.id === worthDoingModalItem.id ? { ...m, addedToWorthDoing: true } : m
      );
      handleUpdateActiveOutline({ milestones: updatedMilestones });
    }

    setWorthDoingToast(`Added "${milestoneName}" to Worth Doing!`);
    setTimeout(() => setWorthDoingToast(null), 3000);
    setWorthDoingModalItem(null);
  };

  const handleAddBodySection = () => {
    if (!activeOutline || activeOutline.templateType !== 'essay') return;
    const newSec: BodySection = {
      id: `sec-${Date.now()}`,
      title: `Point ${activeOutline.bodySections.length + 1}`,
      details: '',
    };
    handleUpdateActiveOutline({
      bodySections: [...activeOutline.bodySections, newSec],
    });
  };

  const handleUpdateBodySection = (secId: string, updates: Partial<BodySection>) => {
    if (!activeOutline || activeOutline.templateType !== 'essay') return;
    const updatedSections = activeOutline.bodySections.map((sec) =>
      sec.id === secId ? { ...sec, ...updates } : sec
    );
    handleUpdateActiveOutline({ bodySections: updatedSections });
  };

  const handleDeleteBodySection = (secId: string) => {
    if (!activeOutline || activeOutline.templateType !== 'essay') return;
    const updatedSections = activeOutline.bodySections.filter((sec) => sec.id !== secId);
    handleUpdateActiveOutline({ bodySections: updatedSections });
  };

  const handleMoveBodySection = (index: number, direction: 'up' | 'down') => {
    if (!activeOutline || activeOutline.templateType !== 'essay') return;
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= activeOutline.bodySections.length) return;

    const newSections = [...activeOutline.bodySections];
    const temp = newSections[index];
    newSections[index] = newSections[targetIdx];
    newSections[targetIdx] = temp;

    handleUpdateActiveOutline({ bodySections: newSections });
  };

  const handleAddBookCharacter = () => {
    if (!activeOutline || activeOutline.templateType !== 'book') return;
    const newChar: BookCharacter = {
      id: `char-${Date.now()}`,
      name: `Character ${activeOutline.characters.length + 1}`,
      role: '',
      description: '',
      arcMotivation: '',
    };
    handleUpdateActiveOutline({
      characters: [...activeOutline.characters, newChar],
    });
  };

  const handleUpdateBookCharacter = (charId: string, updates: Partial<BookCharacter>) => {
    if (!activeOutline || activeOutline.templateType !== 'book') return;
    const updated = activeOutline.characters.map((c) => (c.id === charId ? { ...c, ...updates } : c));
    handleUpdateActiveOutline({ characters: updated });
  };

  const handleDeleteBookCharacter = (charId: string) => {
    if (!activeOutline || activeOutline.templateType !== 'book') return;
    const updated = activeOutline.characters.filter((c) => c.id !== charId);
    handleUpdateActiveOutline({ characters: updated });
  };

  const handleMoveBookCharacter = (index: number, direction: 'up' | 'down') => {
    if (!activeOutline || activeOutline.templateType !== 'book') return;
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= activeOutline.characters.length) return;

    const newChars = [...activeOutline.characters];
    const temp = newChars[index];
    newChars[index] = newChars[targetIdx];
    newChars[targetIdx] = temp;

    handleUpdateActiveOutline({ characters: newChars });
  };

  const handleAddBookChapter = () => {
    if (!activeOutline || activeOutline.templateType !== 'book') return;
    const newChap: BookChapter = {
      id: `chap-${Date.now()}`,
      title: `Chapter ${activeOutline.chapters.length + 1}`,
      summary: '',
      keyEvents: '',
    };
    handleUpdateActiveOutline({
      chapters: [...activeOutline.chapters, newChap],
    });
  };

  const handleUpdateBookChapter = (chapId: string, updates: Partial<BookChapter>) => {
    if (!activeOutline || activeOutline.templateType !== 'book') return;
    const updated = activeOutline.chapters.map((ch) => (ch.id === chapId ? { ...ch, ...updates } : ch));
    handleUpdateActiveOutline({ chapters: updated });
  };

  const handleDeleteBookChapter = (chapId: string) => {
    if (!activeOutline || activeOutline.templateType !== 'book') return;
    const updated = activeOutline.chapters.filter((ch) => ch.id !== chapId);
    handleUpdateActiveOutline({ chapters: updated });
  };

  const handleMoveBookChapter = (index: number, direction: 'up' | 'down') => {
    if (!activeOutline || activeOutline.templateType !== 'book') return;
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= activeOutline.chapters.length) return;

    const newChaps = [...activeOutline.chapters];
    const temp = newChaps[index];
    newChaps[index] = newChaps[targetIdx];
    newChaps[targetIdx] = temp;

    handleUpdateActiveOutline({ chapters: newChaps });
  };

  const toggleSectionCollapse = (key: string) => {
    setCollapsedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExpandAllSections = () => {
    setCollapsedSections({});
  };

  const handleCollapseAllSections = () => {
    const allCollapsed: Record<string, boolean> = {};
    if (activeOutline?.templateType === 'business_plan') {
      BUSINESS_PLAN_SECTIONS.forEach((sec) => {
        allCollapsed[sec.key] = true;
      });
    } else if (activeOutline?.templateType === 'book') {
      ['premise', 'genreTone', 'characters', 'worldBuilding', 'storyArc', 'chapters', 'themesMotifs', 'openQuestions'].forEach((k) => {
        allCollapsed[k] = true;
      });
    } else if (activeOutline?.templateType === 'project_blueprint') {
      ['overview', 'goals', 'milestones', 'deliverables', 'resourcesNeeded', 'rolesResponsibilities', 'risksOpenQuestions'].forEach((k) => {
        allCollapsed[k] = true;
      });
    } else if (activeOutline?.templateType === 'smart_goal') {
      ['specific', 'measurable', 'achievable', 'relevant', 'timeBound', 'milestones'].forEach((k) => {
        allCollapsed[k] = true;
      });
    }
    setCollapsedSections(allCollapsed);
  };

  const handleExportCopyText = () => {
    if (!activeOutline) return;
    const exportText = generateOutlineExportText(activeOutline);
    
    if (navigator.share) {
      navigator.share({
        title: activeOutline.title || 'Structured Outline',
        text: exportText,
      }).catch(() => {
        navigator.clipboard.writeText(exportText);
        setCopiedToast(true);
        setTimeout(() => setCopiedToast(false), 2000);
      });
    } else {
      navigator.clipboard.writeText(exportText);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2000);
    }
  };

  const handleExportDownloadTxt = () => {
    if (!activeOutline) return;
    const exportText = generateOutlineExportText(activeOutline);
    const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeTitle = (activeOutline.title || 'structured_outline').replace(/[^a-z0-9_-]/gi, '_');
    link.download = `${safeTitle}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className={`w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col ${
          isNightActive
            ? 'bg-[#18100e] border-[#3a2825] text-[#f4e2c6]'
            : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
        }`}
        id="modal-outline-builder"
      >
        {/* Top Modal Header */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between gap-3 shrink-0 ${
          isNightActive ? 'border-[#3a2825] bg-[#1e1412]' : 'border-[#edeae1] bg-[#fffdf8]'
        }`}>
          <div className="flex items-center gap-3 min-w-0">
            {activeOutline ? (
              <button
                type="button"
                onClick={() => setActiveOutlineId(null)}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                title="Back to Outlines"
                id="btn-outline-back"
              >
                <ArrowLeft size={18} className="text-[#c27052]" />
              </button>
            ) : (
              <div className="p-2 rounded-xl bg-[#c27052]/10 text-[#c27052] shrink-0">
                <FileText size={20} />
              </div>
            )}

            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold truncate flex items-center gap-2">
                <span>{activeOutline ? activeOutline.title || 'Untitled Outline' : 'Structured Outline Builder'}</span>
              </h2>
              <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] truncate">
                {activeOutline
                  ? activeOutline.templateType === 'business_plan'
                    ? 'Auto-saved as you type • Business Plan Framework'
                    : activeOutline.templateType === 'book'
                    ? 'Auto-saved as you type • Book / Chapter Structure'
                    : activeOutline.templateType === 'project_blueprint'
                    ? 'Auto-saved as you type • General Project Blueprint'
                    : activeOutline.templateType === 'smart_goal'
                    ? 'Auto-saved as you type • SMART Goal Framework'
                    : 'Auto-saved as you type • Essay / Paper Organizer'
                  : 'Capture, organize, and export paper and project ideas without friction'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeOutline && (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenSaveAsOpenLoop(activeOutline)}
                  className="px-3.5 py-1.5 bg-[#c27052]/15 hover:bg-[#c27052]/25 text-[#c27052] text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 border border-[#c27052]/30"
                  id="btn-save-as-open-loop-top"
                  title="Save as Open Loop"
                >
                  <Layers size={13} />
                  <span className="hidden sm:inline">Save as Open Loop</span>
                  <span className="sm:hidden">Open Loop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowExportModal(true)}
                  className="px-3.5 py-1.5 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                  id="btn-export-outline"
                >
                  <Share2 size={13} />
                  <span className="hidden sm:inline">Export Document</span>
                  <span className="sm:hidden">Export</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
              title="Close Modal"
              id="btn-close-outline-modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* VIEW 1: Outlines List / Landing */}
          {!activeOutline && (
            <div className="space-y-6">
              {/* Header Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#c27052]/5 border border-[#c27052]/20">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#c27052] flex items-center gap-2">
                    <Sparkles size={16} />
                    <span>Create a Structured Outline</span>
                  </h3>
                  <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] leading-relaxed">
                    Choose a template framework to map out your thoughts systematically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTemplatePicker(true)}
                  className="px-4 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow-xs"
                  id="btn-new-outline-template"
                >
                  <Plus size={15} />
                  <span>New Outline</span>
                </button>
              </div>

              {/* Template Selection Modal/Picker (if triggered) */}
              {showTemplatePicker && (
                <div className={`p-5 rounded-2xl border space-y-4 animate-fade-in ${
                  isNightActive ? 'bg-[#241a18] border-[#3a2825]' : 'bg-white border-[#f1ede4]'
                }`} id="template-picker-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#c27052]">
                        Choose an Outline Template
                      </h4>
                      <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] mt-0.5">
                        Select a framework to organize your arguments, goals, or plans.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTemplatePicker(false)}
                      className="text-xs font-bold text-stone-400 hover:text-stone-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                    {/* Active Template 1: Essay / Academic Paper */}
                    <button
                      type="button"
                      onClick={handleCreateNewEssayOutline}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 group ${
                        isNightActive
                          ? 'bg-[#18100e] border-[#c27052]/40 hover:border-[#c27052]'
                          : 'bg-[#fffdfa] border-[#c27052]/30 hover:border-[#c27052] hover:shadow-xs'
                      }`}
                      id="btn-select-essay-template"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="p-2 rounded-lg bg-[#c27052]/10 text-[#c27052]">
                          <FileText size={20} />
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#c27052]/15 text-[#c27052]">
                          Ready to use
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] group-hover:text-[#c27052] transition-colors">
                          Essay / Academic Paper
                        </h5>
                        <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] leading-relaxed mt-1">
                          Structure a thesis, intro, supporting claims with evidence, counterargument, and conclusion.
                        </p>
                      </div>
                    </button>

                    {/* Active Template 2: Business Plan & Pitch */}
                    <button
                      type="button"
                      onClick={handleCreateNewBusinessPlanOutline}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 group ${
                        isNightActive
                          ? 'bg-[#18100e] border-[#c27052]/40 hover:border-[#c27052]'
                          : 'bg-[#fffdfa] border-[#c27052]/30 hover:border-[#c27052] hover:shadow-xs'
                      }`}
                      id="btn-select-business-plan-template"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="p-2 rounded-lg bg-[#c27052]/10 text-[#c27052]">
                          <Briefcase size={20} />
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#c27052]/15 text-[#c27052]">
                          Ready to use
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] group-hover:text-[#c27052] transition-colors">
                          Business Plan & Pitch
                        </h5>
                        <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] leading-relaxed mt-1">
                          10 collapsible sections: Executive Summary, Problem & Solution, Target Market, Financials & Risks.
                        </p>
                      </div>
                    </button>

                    {/* Active Template 3: Book / Chapter Structure */}
                    <button
                      type="button"
                      onClick={handleCreateNewBookOutline}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 group ${
                        isNightActive
                          ? 'bg-[#18100e] border-[#c27052]/40 hover:border-[#c27052]'
                          : 'bg-[#fffdfa] border-[#c27052]/30 hover:border-[#c27052] hover:shadow-xs'
                      }`}
                      id="btn-select-book-template"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="p-2 rounded-lg bg-[#c27052]/10 text-[#c27052]">
                          <BookOpen size={20} />
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#c27052]/15 text-[#c27052]">
                          Ready to use
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] group-hover:text-[#c27052] transition-colors">
                          Book / Chapter Structure
                        </h5>
                        <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] leading-relaxed mt-1">
                          Organize premise, genre, main characters, world-building, story arc, chapter outlines, themes, and open questions.
                        </p>
                      </div>
                    </button>

                    {/* Active Template 4: General Project Blueprint */}
                    <button
                      type="button"
                      onClick={handleCreateNewProjectBlueprintOutline}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 group ${
                        isNightActive
                          ? 'bg-[#18100e] border-[#c27052]/40 hover:border-[#c27052]'
                          : 'bg-[#fffdfa] border-[#c27052]/30 hover:border-[#c27052] hover:shadow-xs'
                      }`}
                      id="btn-select-project-blueprint-template"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="p-2 rounded-lg bg-[#c27052]/10 text-[#c27052]">
                          <FolderPlus size={20} />
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#c27052]/15 text-[#c27052]">
                          Ready to use
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] group-hover:text-[#c27052] transition-colors">
                          General Project Blueprint
                        </h5>
                        <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] leading-relaxed mt-1">
                          Map out project overview, goals, milestones with Worth Doing handoff, deliverables, resources, roles, and risks.
                        </p>
                      </div>
                    </button>

                    {/* Active Template 5: SMART Goals */}
                    <button
                      type="button"
                      onClick={handleCreateNewSmartGoalOutline}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 group ${
                        isNightActive
                          ? 'bg-[#18100e] border-[#c27052]/40 hover:border-[#c27052]'
                          : 'bg-[#fffdfa] border-[#c27052]/30 hover:border-[#c27052] hover:shadow-xs'
                      }`}
                      id="btn-select-smart-goal-template"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="p-2 rounded-lg bg-[#c27052]/10 text-[#c27052]">
                          <Target size={20} />
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#c27052]/15 text-[#c27052]">
                          Ready to use
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] group-hover:text-[#c27052] transition-colors">
                          SMART Goals Framework
                        </h5>
                        <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] leading-relaxed mt-1">
                          Define Specific, Measurable, Achievable, Relevant, and Time-bound goals with optional milestone handoff.
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Saved Outlines List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#7e8c7d] dark:text-[#a89284] px-1">
                  <span>Your Saved Outlines ({outlines.length})</span>
                  <span>Auto-saved locally</span>
                </div>

                {outlines.length === 0 ? (
                  <div className={`p-8 rounded-2xl border text-center space-y-3 ${
                    isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#edeae1]'
                  }`}>
                    <div className="w-12 h-12 rounded-full bg-[#c27052]/10 text-[#c27052] flex items-center justify-center mx-auto">
                      <FileText size={22} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold">No outlines created yet</h4>
                      <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] max-w-sm mx-auto leading-relaxed">
                        Create an Essay, Business Plan, Book, Project Blueprint, or SMART Goal outline to start organizing ideas stress-free.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTemplatePicker(true)}
                      className="px-4 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all inline-flex items-center gap-1.5 cursor-pointer"
                      id="btn-empty-create-outline"
                    >
                      <Plus size={14} />
                      <span>Start Your First Outline</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {outlines.map((item) => {
                      const isBiz = item.templateType === 'business_plan';
                      const isBook = item.templateType === 'book';
                      const isBP = item.templateType === 'project_blueprint';
                      const isSG = item.templateType === 'smart_goal';
                      let excerpt = '';
                      let countText = '';

                      if (isBiz) {
                        const biz = item as BusinessPlanOutline;
                        excerpt = biz.execSummary || biz.problemSolution || biz.productService || '';
                        const filledCount = BUSINESS_PLAN_SECTIONS.filter((s) => !!biz[s.key]?.trim()).length;
                        countText = `${filledCount}/10 Sections`;
                      } else if (isBook) {
                        const book = item as BookOutline;
                        excerpt = book.premise || book.genreTone || book.storyArc || '';
                        const filledCount = [
                          book.premise,
                          book.genreTone,
                          book.characters?.some((c) => c.name || c.description) ? 'filled' : '',
                          book.worldBuilding,
                          book.storyArc,
                          book.chapters?.some((ch) => ch.title || ch.summary) ? 'filled' : '',
                          book.themesMotifs,
                          book.openQuestions,
                        ].filter((v) => !!v?.trim()).length;
                        countText = `${filledCount}/8 Sections (${book.chapters?.length || 0} Chaps)`;
                      } else if (isBP) {
                        const bp = item as ProjectBlueprintOutline;
                        excerpt = bp.overview || bp.goals || '';
                        const filledCount = [
                          bp.overview,
                          bp.goals,
                          bp.milestones?.some((m) => m.name || m.description) ? 'filled' : '',
                          bp.deliverables?.some((d) => d.name || d.description) ? 'filled' : '',
                          bp.resourcesNeeded,
                          bp.rolesResponsibilities,
                          bp.risksOpenQuestions,
                        ].filter((v) => !!v?.trim()).length;
                        countText = `${filledCount}/7 Sections (${bp.milestones?.length || 0} Milestones)`;
                      } else if (isSG) {
                        const sg = item as SmartGoalOutline;
                        excerpt = sg.specific || sg.measurable || sg.relevant || '';
                        const filledCount = [
                          sg.specific,
                          sg.measurable,
                          sg.achievable,
                          sg.relevant,
                          sg.timeBound,
                          sg.milestones?.some((m) => m.name || m.description) ? 'filled' : '',
                        ].filter((v) => !!v?.trim()).length;
                        countText = `${filledCount}/5 SMART Fields (${sg.milestones?.length || 0} Milestones)`;
                      } else {
                        const essay = item as EssayOutline;
                        excerpt = essay.thesis || '';
                        countText = `${essay.bodySections?.length || 0} Body Points`;
                      }

                      return (
                        <div
                          key={item.id}
                          onClick={() => setActiveOutlineId(item.id)}
                          className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 group ${
                            isNightActive
                              ? 'bg-[#1e1412] border-[#2d1e1b] hover:border-[#c27052]/50'
                              : 'bg-white border-[#f1ede4] hover:border-[#c27052]/50 hover:shadow-2xs'
                          }`}
                          id={`outline-item-${item.id}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="p-1.5 rounded-lg bg-[#c27052]/10 text-[#c27052] shrink-0">
                                {isBiz ? <Briefcase size={16} /> : isBook ? <BookOpen size={16} /> : isBP ? <FolderPlus size={16} /> : isSG ? <Target size={16} /> : <FileText size={16} />}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-xs font-bold truncate group-hover:text-[#c27052] transition-colors">
                                  {item.title || (isBiz ? 'Untitled Business Plan' : isBook ? 'Untitled Book Outline' : isBP ? 'Untitled Project Blueprint' : isSG ? 'Untitled SMART Goal' : 'Untitled Essay Outline')}
                                </h4>
                                <span className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                                  {isBiz ? 'Business Plan' : isBook ? 'Book / Chapter Structure' : isBP ? 'General Project Blueprint' : isSG ? 'SMART Goal Framework' : 'Essay / Academic Paper'}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenSaveAsOpenLoop(item);
                                }}
                                className="p-1 rounded-md text-stone-400 hover:text-[#c27052] hover:bg-[#c27052]/10 transition-colors shrink-0 cursor-pointer"
                                title="Save as Open Loop"
                                id={`btn-save-open-loop-card-${item.id}`}
                              >
                                <Layers size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDeleteOutline(item.id, e)}
                                className="p-1 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
                                title="Delete Outline"
                                id={`btn-delete-outline-${item.id}`}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>

                          {excerpt ? (
                            <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] line-clamp-2 leading-relaxed bg-[#fbfaf5] dark:bg-[#120a08] p-2 rounded-xl italic">
                              "{excerpt}"
                            </p>
                          ) : null}

                          <div className="flex items-center justify-between text-[10px] text-stone-400 font-medium pt-1 border-t border-stone-100 dark:border-stone-800">
                            <span>{countText}</span>
                            <span className="flex items-center gap-1">
                              <Clock size={10} />
                              {new Date(item.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 2: Active Outline Editor */}
          {activeOutline && activeOutline.templateType === 'essay' && (
            <div className="space-y-6" id="essay-outline-editor">
              {/* Title Input Bar */}
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#c27052]">
                  Outline Name
                </label>
                <input
                  type="text"
                  value={activeOutline.title}
                  onChange={(e) => handleUpdateActiveOutline({ title: e.target.value })}
                  placeholder="e.g. History Paper — Industrial Revolution Impact"
                  className={`w-full p-3 rounded-2xl border text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                  id="input-outline-title"
                />
              </div>

              {/* 1. Thesis / Main Argument */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
              }`}>
                <div>
                  <h3 className="text-xs font-bold text-[#c27052] flex items-center gap-1.5">
                    <Sparkles size={14} />
                    <span>Thesis / Main Argument</span>
                  </h3>
                  <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] mt-0.5">
                    What is the core argument or central claim of your essay/paper?
                  </p>
                </div>
                <textarea
                  value={activeOutline.thesis}
                  onChange={(e) => handleUpdateActiveOutline({ thesis: e.target.value })}
                  placeholder="e.g., While the Industrial Revolution boosted productivity, it fundamentally restructured urban labor and led to critical policy reforms..."
                  rows={3}
                  className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                      : 'bg-white border-[#f1ede4] text-stone-800'
                  }`}
                  id="input-outline-thesis"
                />
              </div>

              {/* 2. Introduction Notes */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
              }`}>
                <div>
                  <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                    Introduction Notes
                  </h3>
                  <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] mt-0.5">
                    Hook ideas, historical background context, key definitions, or paper scope.
                  </p>
                </div>
                <textarea
                  value={activeOutline.introNotes}
                  onChange={(e) => handleUpdateActiveOutline({ introNotes: e.target.value })}
                  placeholder="Hook: Start with 19th century factory shift schedules. Context: Rapid urbanization between 1820 and 1880..."
                  rows={3}
                  className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                      : 'bg-white border-[#f1ede4] text-stone-800'
                  }`}
                  id="input-outline-intro"
                />
              </div>

              {/* 3. Body Sections / Key Points */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#c27052]">
                      Body Sections / Key Points ({activeOutline.bodySections.length})
                    </h3>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                      Add points, evidence, quotes, or sub-arguments. Reorder as your argument evolves.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddBodySection}
                    className="px-3 py-1.5 bg-[#8ba88f]/15 hover:bg-[#8ba88f]/25 text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold rounded-full transition-all flex items-center gap-1.5 border border-[#8ba88f]/30 cursor-pointer shrink-0"
                    id="btn-add-body-section"
                  >
                    <Plus size={13} />
                    <span>Add Point</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {activeOutline.bodySections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className={`p-4 rounded-2xl border space-y-3 transition-all ${
                        isNightActive
                          ? 'bg-[#1c1412] border-[#2d1e1b]'
                          : 'bg-white border-[#f1ede4] shadow-2xs'
                      }`}
                      id={`body-section-card-${sec.id}`}
                    >
                      {/* Section Card Header */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                            #{idx + 1}
                          </span>
                          <input
                            type="text"
                            value={sec.title}
                            onChange={(e) => handleUpdateBodySection(sec.id, { title: e.target.value })}
                            placeholder={`Point ${idx + 1} Heading...`}
                            className={`w-full p-1.5 text-xs font-bold border-b focus:outline-hidden focus:border-[#c27052] ${
                              isNightActive
                                ? 'bg-transparent border-[#3a2825] text-[#f4e2c6]'
                                : 'bg-transparent border-stone-200 text-[#2c3e2b]'
                            }`}
                          />
                        </div>

                        {/* Reorder and Delete controls */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveBodySection(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-20 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveBodySection(idx, 'down')}
                            disabled={idx === activeOutline.bodySections.length - 1}
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-20 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBodySection(sec.id)}
                            className="p-1 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Remove Section"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Details / Evidence textarea */}
                      <textarea
                        value={sec.details}
                        onChange={(e) => handleUpdateBodySection(sec.id, { details: e.target.value })}
                        placeholder="Supporting details, evidence, historical examples, citations, or analytical notes..."
                        rows={3}
                        className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                          isNightActive
                            ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                            : 'bg-[#fbfaf5] border-[#edeae1] text-stone-800'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Counterargument / Complication (Optional) */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
              }`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                    <span>Counterargument / Complication</span>
                    <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                  </h3>
                </div>
                <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                  Anticipated objections, alternative interpretations, or nuances to address.
                </p>
                <textarea
                  value={activeOutline.counterargument}
                  onChange={(e) => handleUpdateActiveOutline({ counterargument: e.target.value })}
                  placeholder="e.g., Critics argue that early factory laws restricted economic output, but records show productivity actually stabilized after safety laws..."
                  rows={3}
                  className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                      : 'bg-white border-[#f1ede4] text-stone-800'
                  }`}
                  id="input-outline-counterargument"
                />
              </div>

              {/* 5. Conclusion Notes */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
              }`}>
                <div>
                  <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                    Conclusion Notes
                  </h3>
                  <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] mt-0.5">
                    Synthesis of arguments, broader implications, or final takeaway message.
                  </p>
                </div>
                <textarea
                  value={activeOutline.conclusionNotes}
                  onChange={(e) => handleUpdateActiveOutline({ conclusionNotes: e.target.value })}
                  placeholder="Synthesize thesis: The transition to industrial labor wasn't purely technical—it reshaped social policy permanently..."
                  rows={3}
                  className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                      : 'bg-white border-[#f1ede4] text-stone-800'
                  }`}
                  id="input-outline-conclusion"
                />
              </div>
            </div>
          )}

          {/* VIEW 3: Active Business Plan Editor */}
          {activeOutline && activeOutline.templateType === 'business_plan' && (
            <div className="space-y-6" id="business-plan-editor">
              {/* Title Input Bar */}
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#c27052]">
                  Business Plan Name
                </label>
                <input
                  type="text"
                  value={activeOutline.title}
                  onChange={(e) => handleUpdateActiveOutline({ title: e.target.value })}
                  placeholder="e.g., EcoBox Subscription Service — Business Plan"
                  className={`w-full p-3 rounded-2xl border text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                      : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                  id="input-business-plan-title"
                />
              </div>

              {/* Section Actions: Expand/Collapse All */}
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-extrabold text-[#7e8c7d] dark:text-[#a89284] uppercase tracking-wider text-[11px]">
                  Business Plan Sections ({BUSINESS_PLAN_SECTIONS.filter((s) => !!activeOutline[s.key]?.trim()).length}/10 Completed)
                </span>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={handleExpandAllSections}
                    className="text-stone-500 hover:text-[#c27052] font-semibold cursor-pointer"
                  >
                    Expand All
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={handleCollapseAllSections}
                    className="text-stone-500 hover:text-[#c27052] font-semibold cursor-pointer"
                  >
                    Collapse All
                  </button>
                </div>
              </div>

              {/* 10 Collapsible Business Plan Sections */}
              <div className="space-y-3.5">
                {BUSINESS_PLAN_SECTIONS.map((sec, idx) => {
                  const isCollapsed = !!collapsedSections[sec.key];
                  const val = activeOutline[sec.key] || '';
                  const isFilled = val.trim().length > 0;

                  return (
                    <div
                      key={sec.key}
                      className={`rounded-2xl border transition-all overflow-hidden ${
                        isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                      }`}
                      id={`business-plan-section-${sec.key}`}
                    >
                      {/* Header / Click to Collapse */}
                      <div
                        onClick={() => toggleSectionCollapse(sec.key)}
                        className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                          isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                            #{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                              <span>{sec.title}</span>
                              {isFilled ? (
                                <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                  Filled
                                </span>
                              ) : (
                                <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                              )}
                            </h3>
                            <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                              {sec.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Collapsible Content Body */}
                      {!isCollapsed && (
                        <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                          {/* UI Note if provided */}
                          {sec.uiNote && (
                            <div className="p-2.5 rounded-xl bg-[#c27052]/10 text-[#c27052] text-[11px] font-medium flex items-start gap-2">
                              <Info size={14} className="shrink-0 mt-0.5" />
                              <span>{sec.uiNote}</span>
                            </div>
                          )}

                          <textarea
                            value={val}
                            onChange={(e) => handleUpdateActiveOutline({ [sec.key]: e.target.value })}
                            placeholder={sec.placeholder}
                            rows={4}
                            className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                              isNightActive
                                ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                : 'bg-white border-[#f1ede4] text-stone-800'
                            }`}
                            id={`input-business-plan-${sec.key}`}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 4: Active Book Outline Editor */}
          {activeOutline && activeOutline.templateType === 'book' && (() => {
            const book = activeOutline as BookOutline;
            const filledCount = [
              book.premise?.trim(),
              book.genreTone?.trim(),
              book.characters?.some((c) => c.name.trim() || c.description.trim() || c.role.trim() || c.arcMotivation.trim()) ? 'filled' : '',
              book.worldBuilding?.trim(),
              book.storyArc?.trim(),
              book.chapters?.some((ch) => ch.title.trim() || ch.summary.trim() || ch.keyEvents.trim()) ? 'filled' : '',
              book.themesMotifs?.trim(),
              book.openQuestions?.trim(),
            ].filter(Boolean).length;

            return (
              <div className="space-y-6" id="book-outline-editor">
                {/* Title Input Bar */}
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#c27052]">
                    Book Outline Name
                  </label>
                  <input
                    type="text"
                    value={book.title}
                    onChange={(e) => handleUpdateActiveOutline({ title: e.target.value })}
                    placeholder="e.g., The Archive of Forgotten Whispers — Book Structure"
                    className={`w-full p-3 rounded-2xl border text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                      isNightActive
                        ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                        : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                    }`}
                    id="input-book-title"
                  />
                </div>

                {/* Section Actions: Expand/Collapse All */}
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-extrabold text-[#7e8c7d] dark:text-[#a89284] uppercase tracking-wider text-[11px]">
                    Book Structure Sections ({filledCount}/8 Completed)
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={handleExpandAllSections}
                      className="text-stone-500 hover:text-[#c27052] font-semibold cursor-pointer"
                    >
                      Expand All
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={handleCollapseAllSections}
                      className="text-stone-500 hover:text-[#c27052] font-semibold cursor-pointer"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {/* 8 Collapsible Book Sections */}
                <div className="space-y-3.5">
                  {/* 1. Premise / Concept */}
                  {(() => {
                    const key = 'premise';
                    const isCollapsed = !!collapsedSections[key];
                    const isFilled = !!book.premise?.trim();

                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="book-section-premise"
                      >
                        <div
                          onClick={() => toggleSectionCollapse(key)}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #1
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Premise / Concept</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                The core idea in a few sentences
                              </p>
                            </div>
                          </div>
                          <button type="button" className="p-1 text-stone-400">
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={book.premise}
                              onChange={(e) => handleUpdateActiveOutline({ premise: e.target.value })}
                              placeholder="e.g., A reluctant archivist discovers a hidden library that rewrites forgotten historical events, setting off a dangerous chase through a divided empire..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-book-premise"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 2. Genre & Tone */}
                  {(() => {
                    const key = 'genreTone';
                    const isCollapsed = !!collapsedSections[key];
                    const currentGenre = book.genre || 'Self-Help';
                    const isFilled = !!book.genre || !!book.genreTone?.trim();

                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="book-section-genre-tone"
                      >
                        <div
                          onClick={() => toggleSectionCollapse(key)}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #2
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Genre & Tone</span>
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#c27052]/15 text-[#c27052]">
                                  {currentGenre}
                                </span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Select book genre and add notes on style, voice, and comparable works
                              </p>
                            </div>
                          </div>
                          <button type="button" className="p-1 text-stone-400">
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-3 mt-2">
                            {/* Genre selector pills */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                                Book Genre (Auto-tags to Open Loops)
                              </label>
                              <div className="flex flex-wrap gap-1.5">
                                {BOOK_GENRE_OPTIONS.map((genreOpt) => (
                                  <button
                                    key={genreOpt}
                                    type="button"
                                    onClick={() => handleUpdateActiveOutline({ genre: genreOpt })}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                                      (book.genre === genreOpt || (!book.genre && genreOpt === 'Self-Help'))
                                        ? 'bg-[#c27052] border-[#c27052] text-white shadow-2xs'
                                        : isNightActive
                                        ? 'bg-[#120a08] border-[#3a2825] text-stone-300 hover:border-[#c27052]/50'
                                        : 'bg-white border-[#f1ede4] text-stone-700 hover:border-[#c27052]/50'
                                    }`}
                                    id={`btn-genre-${genreOpt.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                                  >
                                    {genreOpt}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-stone-400">
                                Tone & Style Notes (Optional)
                              </label>
                              <textarea
                                value={book.genreTone || ''}
                                onChange={(e) => handleUpdateActiveOutline({ genreTone: e.target.value })}
                                placeholder="e.g., Speculative fiction / mystery with a dark academia vibe. Fast-paced, moody, atmospheric. Comparable to..."
                                rows={3}
                                className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                  isNightActive
                                    ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                    : 'bg-white border-[#f1ede4] text-stone-800'
                                }`}
                                id="input-book-genre-tone"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 3. Main Characters (Repeatable List) */}
                  {(() => {
                    const key = 'characters';
                    const isCollapsed = !!collapsedSections[key];
                    const isFilled = book.characters?.some(
                      (c) => c.name.trim() || c.role.trim() || c.description.trim() || c.arcMotivation.trim()
                    );

                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="book-section-characters"
                      >
                        <div
                          onClick={() => toggleSectionCollapse(key)}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #3
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Main Characters</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled ({book.characters.length})
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Repeatable entries: name, role, brief description, arc/motivation notes
                              </p>
                            </div>
                          </div>
                          <button type="button" className="p-1 text-stone-400">
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-4 mt-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-[#7e8c7d] dark:text-[#a89284]">
                                Character Entries ({book.characters.length})
                              </span>
                              <button
                                type="button"
                                onClick={handleAddBookCharacter}
                                className="px-3 py-1 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all flex items-center gap-1 cursor-pointer"
                                id="btn-add-character"
                              >
                                <Plus size={13} />
                                <span>Add Character</span>
                              </button>
                            </div>

                            <div className="space-y-3">
                              {book.characters.map((char, idx) => (
                                <div
                                  key={char.id}
                                  className={`p-3.5 rounded-xl border space-y-3 ${
                                    isNightActive
                                      ? 'bg-[#120a08] border-[#2d1e1b]'
                                      : 'bg-[#fbfaf5] border-[#edeae1]'
                                  }`}
                                  id={`character-card-${char.id}`}
                                >
                                  {/* Character Header Bar */}
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                                        #{idx + 1}
                                      </span>
                                      <input
                                        type="text"
                                        value={char.name}
                                        onChange={(e) => handleUpdateBookCharacter(char.id, { name: e.target.value })}
                                        placeholder={`Character ${idx + 1} Name...`}
                                        className={`w-full p-1.5 text-xs font-bold border-b focus:outline-hidden focus:border-[#c27052] ${
                                          isNightActive
                                            ? 'bg-transparent border-[#3a2825] text-[#f4e2c6]'
                                            : 'bg-transparent border-stone-200 text-[#2c3e2b]'
                                        }`}
                                      />
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleMoveBookCharacter(idx, 'up')}
                                        disabled={idx === 0}
                                        className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-20 cursor-pointer"
                                        title="Move Up"
                                      >
                                        <ArrowUp size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleMoveBookCharacter(idx, 'down')}
                                        disabled={idx === book.characters.length - 1}
                                        className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-20 cursor-pointer"
                                        title="Move Down"
                                      >
                                        <ArrowDown size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteBookCharacter(char.id)}
                                        className="p-1 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                        title="Remove Character"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Role Input */}
                                  <div>
                                    <input
                                      type="text"
                                      value={char.role}
                                      onChange={(e) => handleUpdateBookCharacter(char.id, { role: e.target.value })}
                                      placeholder="Role / Title (e.g., Protagonist, Senior Archivist, Antagonist...)"
                                      className={`w-full p-2 rounded-lg border text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                        isNightActive
                                          ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]'
                                          : 'bg-white border-[#f1ede4] text-stone-800'
                                      }`}
                                    />
                                  </div>

                                  {/* Description */}
                                  <div>
                                    <textarea
                                      value={char.description}
                                      onChange={(e) => handleUpdateBookCharacter(char.id, { description: e.target.value })}
                                      placeholder="Brief description (appearance, personality, backstory, key relationships...)"
                                      rows={2}
                                      className={`w-full p-2.5 rounded-lg border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                        isNightActive
                                          ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]'
                                          : 'bg-white border-[#f1ede4] text-stone-800'
                                      }`}
                                    />
                                  </div>

                                  {/* Arc & Motivation */}
                                  <div>
                                    <textarea
                                      value={char.arcMotivation}
                                      onChange={(e) => handleUpdateBookCharacter(char.id, { arcMotivation: e.target.value })}
                                      placeholder="Arc & motivation notes (desire/goal, internal conflict, evolution across the story...)"
                                      rows={2}
                                      className={`w-full p-2.5 rounded-lg border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                        isNightActive
                                          ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]'
                                          : 'bg-white border-[#f1ede4] text-stone-800'
                                      }`}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>

                            {book.characters.length > 0 && (
                              <button
                                type="button"
                                onClick={handleAddBookCharacter}
                                className="w-full py-2 border border-dashed border-[#c27052]/40 hover:border-[#c27052] text-[#c27052] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#c27052]/5"
                              >
                                <Plus size={14} />
                                <span>Add Another Character</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 4. World-Building Notes */}
                  {(() => {
                    const key = 'worldBuilding';
                    const isCollapsed = !!collapsedSections[key];
                    const isFilled = !!book.worldBuilding?.trim();

                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="book-section-world-building"
                      >
                        <div
                          onClick={() => toggleSectionCollapse(key)}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #4
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>World-Building Notes</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Setting, rules of the world, freeform
                              </p>
                            </div>
                          </div>
                          <button type="button" className="p-1 text-stone-400">
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={book.worldBuilding}
                              onChange={(e) => handleUpdateActiveOutline({ worldBuilding: e.target.value })}
                              placeholder="e.g., Set in an alternative 19th-century city. Memories can be physically bound into paper. The Grand Archives control all sanctioned knowledge..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-book-world-building"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 5. Story Arc / Overall Structure */}
                  {(() => {
                    const key = 'storyArc';
                    const isCollapsed = !!collapsedSections[key];
                    const isFilled = !!book.storyArc?.trim();

                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="book-section-story-arc"
                      >
                        <div
                          onClick={() => toggleSectionCollapse(key)}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #5
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Story Arc / Overall Structure</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Beginning, middle, end beats — or three-act/other flexible structure notes
                              </p>
                            </div>
                          </div>
                          <button type="button" className="p-1 text-stone-400">
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={book.storyArc}
                              onChange={(e) => handleUpdateActiveOutline({ storyArc: e.target.value })}
                              placeholder="e.g., Act 1: Discovery of altered manuscript. Act 2: Investigation & betrayal by mentor. Act 3: Final confrontation at the Grand Vault..."
                              rows={4}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-book-story-arc"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 6. Chapter Outline (Repeatable List) */}
                  {(() => {
                    const key = 'chapters';
                    const isCollapsed = !!collapsedSections[key];
                    const isFilled = book.chapters?.some(
                      (ch) => ch.title.trim() || ch.summary.trim() || ch.keyEvents.trim()
                    );

                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="book-section-chapters"
                      >
                        <div
                          onClick={() => toggleSectionCollapse(key)}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #6
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Chapter Outline</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled ({book.chapters.length})
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Repeatable entries: chapter number/title, summary, key events
                              </p>
                            </div>
                          </div>
                          <button type="button" className="p-1 text-stone-400">
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-4 mt-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-[#7e8c7d] dark:text-[#a89284]">
                                Chapter Entries ({book.chapters.length})
                              </span>
                              <button
                                type="button"
                                onClick={handleAddBookChapter}
                                className="px-3 py-1 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all flex items-center gap-1 cursor-pointer"
                                id="btn-add-chapter"
                              >
                                <Plus size={13} />
                                <span>Add Chapter</span>
                              </button>
                            </div>

                            <div className="space-y-3">
                              {book.chapters.map((chap, idx) => (
                                <div
                                  key={chap.id}
                                  className={`p-3.5 rounded-xl border space-y-3 ${
                                    isNightActive
                                      ? 'bg-[#120a08] border-[#2d1e1b]'
                                      : 'bg-[#fbfaf5] border-[#edeae1]'
                                  }`}
                                  id={`chapter-card-${chap.id}`}
                                >
                                  {/* Chapter Header Bar */}
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                                        #{idx + 1}
                                      </span>
                                      <input
                                        type="text"
                                        value={chap.title}
                                        onChange={(e) => handleUpdateBookChapter(chap.id, { title: e.target.value })}
                                        placeholder={`Chapter ${idx + 1} Title...`}
                                        className={`w-full p-1.5 text-xs font-bold border-b focus:outline-hidden focus:border-[#c27052] ${
                                          isNightActive
                                            ? 'bg-transparent border-[#3a2825] text-[#f4e2c6]'
                                            : 'bg-transparent border-stone-200 text-[#2c3e2b]'
                                        }`}
                                      />
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleMoveBookChapter(idx, 'up')}
                                        disabled={idx === 0}
                                        className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-20 cursor-pointer"
                                        title="Move Up"
                                      >
                                        <ArrowUp size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleMoveBookChapter(idx, 'down')}
                                        disabled={idx === book.chapters.length - 1}
                                        className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-20 cursor-pointer"
                                        title="Move Down"
                                      >
                                        <ArrowDown size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteBookChapter(chap.id)}
                                        className="p-1 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                        title="Remove Chapter"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Summary Textarea */}
                                  <div>
                                    <textarea
                                      value={chap.summary}
                                      onChange={(e) => handleUpdateBookChapter(chap.id, { summary: e.target.value })}
                                      placeholder="Chapter summary (overview of key narrative actions, scene goals, and emotional beats...)"
                                      rows={2}
                                      className={`w-full p-2.5 rounded-lg border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                        isNightActive
                                          ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]'
                                          : 'bg-white border-[#f1ede4] text-stone-800'
                                      }`}
                                    />
                                  </div>

                                  {/* Key Events Textarea */}
                                  <div>
                                    <textarea
                                      value={chap.keyEvents}
                                      onChange={(e) => handleUpdateBookChapter(chap.id, { keyEvents: e.target.value })}
                                      placeholder="Key events & plot points (bullet points, turning points, reveals, action sequence beats...)"
                                      rows={2}
                                      className={`w-full p-2.5 rounded-lg border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                        isNightActive
                                          ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]'
                                          : 'bg-white border-[#f1ede4] text-stone-800'
                                      }`}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>

                            {book.chapters.length > 0 && (
                              <button
                                type="button"
                                onClick={handleAddBookChapter}
                                className="w-full py-2 border border-dashed border-[#c27052]/40 hover:border-[#c27052] text-[#c27052] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#c27052]/5"
                              >
                                <Plus size={14} />
                                <span>Add Another Chapter</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 7. Themes & Motifs */}
                  {(() => {
                    const key = 'themesMotifs';
                    const isCollapsed = !!collapsedSections[key];
                    const isFilled = !!book.themesMotifs?.trim();

                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="book-section-themes-motifs"
                      >
                        <div
                          onClick={() => toggleSectionCollapse(key)}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #7
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Themes & Motifs</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Freeform notes on central themes, core questions, and recurring imagery
                              </p>
                            </div>
                          </div>
                          <button type="button" className="p-1 text-stone-400">
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={book.themesMotifs}
                              onChange={(e) => handleUpdateActiveOutline({ themesMotifs: e.target.value })}
                              placeholder="e.g., Memory vs. truth, institutional control, the weight of preservation, clockwork and ink imagery..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-book-themes-motifs"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 8. Open Questions / Things to Figure Out */}
                  {(() => {
                    const key = 'openQuestions';
                    const isCollapsed = !!collapsedSections[key];
                    const isFilled = !!book.openQuestions?.trim();

                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="book-section-open-questions"
                      >
                        <div
                          onClick={() => toggleSectionCollapse(key)}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #8
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Open Questions / Things to Figure Out</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Unresolved plot points, character motivations, or research items
                              </p>
                            </div>
                          </div>
                          <button type="button" className="p-1 text-stone-400">
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <div className="p-2.5 rounded-xl bg-[#c27052]/10 text-[#c27052] text-[11px] font-medium flex items-start gap-2">
                              <Info size={14} className="shrink-0 mt-0.5" />
                              <span>Note: Open questions and unresolved plot points are expected and explicitly do NOT need to be resolved to save or export.</span>
                            </div>
                            <textarea
                              value={book.openQuestions}
                              onChange={(e) => handleUpdateActiveOutline({ openQuestions: e.target.value })}
                              placeholder="e.g., Need to decide how Elena escapes the archive in Act 2. Research 19th-century bookbinding techniques..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-book-open-questions"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })()}

          {/* VIEW 5: Active General Project Blueprint Editor */}
          {activeOutline && activeOutline.templateType === 'project_blueprint' && (() => {
            const bp = activeOutline as ProjectBlueprintOutline;
            const filledCount = [
              bp.overview?.trim(),
              bp.goals?.trim(),
              bp.milestones?.some((m) => m.name.trim() || m.description.trim() || m.targetDate?.trim()) ? 'filled' : '',
              bp.deliverables?.some((d) => d.name.trim() || d.description.trim()) ? 'filled' : '',
              bp.resourcesNeeded?.trim(),
              bp.rolesResponsibilities?.trim(),
              bp.risksOpenQuestions?.trim(),
            ].filter(Boolean).length;

            return (
              <div className="space-y-6" id="project-blueprint-editor">
                {/* Title Input Bar */}
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#c27052]">
                    Project Blueprint Name
                  </label>
                  <input
                    type="text"
                    value={bp.title}
                    onChange={(e) => handleUpdateActiveOutline({ title: e.target.value })}
                    placeholder="e.g., Q4 Customer Onboarding Overhaul — Project Blueprint"
                    className={`w-full p-3 rounded-2xl border text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                      isNightActive
                        ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                        : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                    }`}
                    id="input-project-blueprint-title"
                  />
                </div>

                {/* Section Actions: Expand/Collapse All */}
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-extrabold text-[#7e8c7d] dark:text-[#a89284] uppercase tracking-wider text-[11px]">
                    Project Blueprint Sections ({filledCount}/7 Completed)
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={handleExpandAllSections}
                      className="text-stone-500 hover:text-[#c27052] font-semibold cursor-pointer"
                    >
                      Expand All
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={handleCollapseAllSections}
                      className="text-stone-500 hover:text-[#c27052] font-semibold cursor-pointer"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {/* 7 Sections Container */}
                <div className="space-y-3.5">
                  {/* Section 1: Project Overview */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['overview'];
                    const isFilled = !!bp.overview?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="bp-section-overview"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('overview')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #1
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Project Overview</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                What this project is, in a few sentences
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={bp.overview || ''}
                              onChange={(e) => handleUpdateActiveOutline({ overview: e.target.value })}
                              placeholder="e.g., A cross-functional overhaul of our team onboarding process to reduce time-to-productivity from 4 weeks to 10 days..."
                              rows={4}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-bp-overview"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Section 2: Goals */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['goals'];
                    const isFilled = !!bp.goals?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="bp-section-goals"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('goals')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #2
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Goals</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                What success looks like, freeform (can be a simple list)
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={bp.goals || ''}
                              onChange={(e) => handleUpdateActiveOutline({ goals: e.target.value })}
                              placeholder="e.g., 1. Standardize equipment provisioning checklist&#10;2. Create self-paced video orientation modules&#10;3. Achieve 90%+ positive onboarding feedback score..."
                              rows={4}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-bp-goals"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Section 3: Milestones (Repeatable) */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['milestones'];
                    const isFilled = bp.milestones?.some((m) => m.name.trim() || m.description.trim());
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="bp-section-milestones"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('milestones')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #3
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Milestones ({bp.milestones?.length || 0})</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Key roadmap points, target dates, & Worth Doing handoff
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddProjectMilestone();
                                if (isCollapsed) toggleSectionCollapse('milestones');
                              }}
                              className="px-2.5 py-1 bg-[#c27052]/10 hover:bg-[#c27052]/20 text-[#c27052] text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              id="btn-add-milestone"
                            >
                              <Plus size={13} />
                              <span>Add Milestone</span>
                            </button>
                            <button
                              type="button"
                              className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                            >
                              {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                            </button>
                          </div>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-3 mt-2">
                            {(!bp.milestones || bp.milestones.length === 0) ? (
                              <div className="text-center p-4 border border-dashed rounded-xl text-xs text-stone-400">
                                No milestones added yet. Click "Add Milestone" to begin.
                              </div>
                            ) : (
                              bp.milestones.map((m, idx) => (
                                <div
                                  key={m.id}
                                  className={`p-3.5 rounded-xl border space-y-3 ${
                                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
                                  }`}
                                  id={`milestone-card-${idx}`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#c27052]/15 text-[#c27052]">
                                        MS #{idx + 1}
                                      </span>
                                      <input
                                        type="text"
                                        value={m.name}
                                        onChange={(e) => handleUpdateProjectMilestone(m.id, { name: e.target.value })}
                                        placeholder={`Milestone ${idx + 1} Name (e.g., Finalize Onboarding Module Script)`}
                                        className={`flex-1 p-2 rounded-lg border text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                          isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                                        }`}
                                        id={`input-milestone-name-${idx}`}
                                      />
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleMoveProjectMilestone(idx, 'up')}
                                        disabled={idx === 0}
                                        className="p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                        title="Move Up"
                                        id={`btn-move-up-milestone-${idx}`}
                                      >
                                        <ArrowUp size={13} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleMoveProjectMilestone(idx, 'down')}
                                        disabled={idx === bp.milestones.length - 1}
                                        className="p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                        title="Move Down"
                                        id={`btn-move-down-milestone-${idx}`}
                                      >
                                        <ArrowDown size={13} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteProjectMilestone(m.id)}
                                        className="p-1 rounded text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                        title="Delete Milestone"
                                        id={`btn-delete-milestone-${idx}`}
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Target Date & Description */}
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <div className="space-y-1 sm:col-span-1">
                                      <label className="text-[10px] font-bold text-stone-400">Target Date (Optional)</label>
                                      <input
                                        type="text"
                                        value={m.targetDate || ''}
                                        onChange={(e) => handleUpdateProjectMilestone(m.id, { targetDate: e.target.value })}
                                        placeholder="e.g., Oct 15, 2026 or Q3"
                                        className={`w-full p-2 rounded-lg border text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                          isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                                        }`}
                                        id={`input-milestone-date-${idx}`}
                                      />
                                    </div>
                                    <div className="space-y-1 sm:col-span-2">
                                      <label className="text-[10px] font-bold text-stone-400">Brief Description</label>
                                      <input
                                        type="text"
                                        value={m.description}
                                        onChange={(e) => handleUpdateProjectMilestone(m.id, { description: e.target.value })}
                                        placeholder="Brief description of scope or exit criteria..."
                                        className={`w-full p-2 rounded-lg border text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                          isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                                        }`}
                                        id={`input-milestone-desc-${idx}`}
                                      />
                                    </div>
                                  </div>

                                  {/* Worth Doing Handoff Action Button */}
                                  <div className="flex items-center justify-between pt-1 border-t border-stone-100 dark:border-stone-800/40">
                                    <span className="text-[10px] text-stone-400 italic">
                                      {m.addedToWorthDoing ? '✓ Handed off to Worth Doing list' : 'Convert this milestone into an actionable chore item'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setWorthDoingModalItem({ id: m.id, name: m.name || `Milestone ${idx + 1}` });
                                      }}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                                        m.addedToWorthDoing
                                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                                          : 'bg-[#c27052] hover:bg-[#a65d43] text-white'
                                      }`}
                                      id={`btn-add-to-worth-doing-${idx}`}
                                    >
                                      <PlusCircle size={13} />
                                      <span>{m.addedToWorthDoing ? 'Add Again to Worth Doing' : 'Add to Worth Doing'}</span>
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Section 4: Deliverables (Repeatable) */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['deliverables'];
                    const isFilled = bp.deliverables?.some((d) => d.name.trim() || d.description.trim());
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="bp-section-deliverables"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('deliverables')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #4
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Deliverables ({bp.deliverables?.length || 0})</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Concrete outputs, artifacts, or assets produced
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddProjectDeliverable();
                                if (isCollapsed) toggleSectionCollapse('deliverables');
                              }}
                              className="px-2.5 py-1 bg-[#c27052]/10 hover:bg-[#c27052]/20 text-[#c27052] text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              id="btn-add-deliverable"
                            >
                              <Plus size={13} />
                              <span>Add Deliverable</span>
                            </button>
                            <button
                              type="button"
                              className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                            >
                              {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                            </button>
                          </div>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-3 mt-2">
                            {(!bp.deliverables || bp.deliverables.length === 0) ? (
                              <div className="text-center p-4 border border-dashed rounded-xl text-xs text-stone-400">
                                No deliverables added yet. Click "Add Deliverable" to begin.
                              </div>
                            ) : (
                              bp.deliverables.map((d, idx) => (
                                <div
                                  key={d.id}
                                  className={`p-3.5 rounded-xl border space-y-3 ${
                                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
                                  }`}
                                  id={`deliverable-card-${idx}`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#c27052]/15 text-[#c27052]">
                                        DEL #{idx + 1}
                                      </span>
                                      <input
                                        type="text"
                                        value={d.name}
                                        onChange={(e) => handleUpdateProjectDeliverable(d.id, { name: e.target.value })}
                                        placeholder={`Deliverable ${idx + 1} Name (e.g., Onboarding Slide Deck & Video)`}
                                        className={`flex-1 p-2 rounded-lg border text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                          isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                                        }`}
                                        id={`input-deliverable-name-${idx}`}
                                      />
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleMoveProjectDeliverable(idx, 'up')}
                                        disabled={idx === 0}
                                        className="p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                        title="Move Up"
                                        id={`btn-move-up-deliverable-${idx}`}
                                      >
                                        <ArrowUp size={13} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleMoveProjectDeliverable(idx, 'down')}
                                        disabled={idx === bp.deliverables.length - 1}
                                        className="p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                        title="Move Down"
                                        id={`btn-move-down-deliverable-${idx}`}
                                      >
                                        <ArrowDown size={13} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteProjectDeliverable(d.id)}
                                        className="p-1 rounded text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                        title="Delete Deliverable"
                                        id={`btn-delete-deliverable-${idx}`}
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </div>
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-stone-400">Brief Description</label>
                                    <textarea
                                      value={d.description}
                                      onChange={(e) => handleUpdateProjectDeliverable(d.id, { description: e.target.value })}
                                      placeholder="Brief description of the deliverable specification, format, or recipient..."
                                      rows={2}
                                      className={`w-full p-2 rounded-lg border text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                        isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                                      }`}
                                      id={`input-deliverable-desc-${idx}`}
                                    />
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Section 5: Resources Needed */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['resourcesNeeded'];
                    const isFilled = !!bp.resourcesNeeded?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="bp-section-resources"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('resourcesNeeded')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #5
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Resources Needed</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                People, tools, budget, time (kept general)
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={bp.resourcesNeeded || ''}
                              onChange={(e) => handleUpdateActiveOutline({ resourcesNeeded: e.target.value })}
                              placeholder="e.g., 2 software engineers (part-time), $500 software subscription budget, access to Figma workspace, 4 weeks timeframe..."
                              rows={4}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-bp-resources"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Section 6: Roles & Responsibilities */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['rolesResponsibilities'];
                    const isFilled = !!bp.rolesResponsibilities?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="bp-section-roles"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('rolesResponsibilities')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #6
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Roles & Responsibilities</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional for solo projects)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Relevant for team/collaborative projects; skippable for solo projects
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={bp.rolesResponsibilities || ''}
                              onChange={(e) => handleUpdateActiveOutline({ rolesResponsibilities: e.target.value })}
                              placeholder="e.g., Project Lead: Sam (approvals & timeline)&#10;Design: Alex (templates & graphics)&#10;Tech: Jordan (repository & CI setup)..."
                              rows={4}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-bp-roles"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Section 7: Risks & Open Questions */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['risksOpenQuestions'];
                    const isFilled = !!bp.risksOpenQuestions?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="bp-section-risks"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('risksOpenQuestions')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              #7
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Risks & Open Questions</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Unresolved items, potential blockers, or open decisions
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-3 mt-2">
                            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-[11px] font-medium flex items-start gap-2">
                              <Info size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                              <span>Open questions and potential risks are expected and explicitly do NOT need to be resolved to save or export.</span>
                            </div>

                            <textarea
                              value={bp.risksOpenQuestions || ''}
                              onChange={(e) => handleUpdateActiveOutline({ risksOpenQuestions: e.target.value })}
                              placeholder="e.g., Risk: IT approval delay for new SaaS tool. Open Question: Should we host orientation on Loom or internal wiki?..."
                              rows={4}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-bp-risks"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })()}

          {/* VIEW 6: Active SMART Goal Editor */}
          {activeOutline && activeOutline.templateType === 'smart_goal' && (() => {
            const sg = activeOutline as SmartGoalOutline;
            const filledCount = [
              sg.specific?.trim(),
              sg.measurable?.trim(),
              sg.achievable?.trim(),
              sg.relevant?.trim(),
              sg.timeBound?.trim(),
            ].filter(Boolean).length;

            return (
              <div className="space-y-6" id="smart-goal-editor">
                {/* Title Input Bar */}
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#c27052]">
                    SMART Goal Name
                  </label>
                  <input
                    type="text"
                    value={sg.title}
                    onChange={(e) => handleUpdateActiveOutline({ title: e.target.value })}
                    placeholder="e.g., Run a 10k Marathon in Under 50 Minutes — Goal Framework"
                    className={`w-full p-3 rounded-2xl border text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                      isNightActive
                        ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                        : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                    }`}
                    id="input-smart-goal-title"
                  />
                </div>

                {/* Section Actions: Expand/Collapse All */}
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-extrabold text-[#7e8c7d] dark:text-[#a89284] uppercase tracking-wider text-[11px]">
                    SMART Goal Fields ({filledCount}/5 Completed)
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={handleExpandAllSections}
                      className="text-stone-500 hover:text-[#c27052] font-semibold cursor-pointer"
                    >
                      Expand All
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={handleCollapseAllSections}
                      className="text-stone-500 hover:text-[#c27052] font-semibold cursor-pointer"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {/* 5 SMART Fields + Milestones */}
                <div className="space-y-3.5">
                  {/* Field 1: Specific */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['specific'];
                    const isFilled = !!sg.specific?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="sg-section-specific"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('specific')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              S
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Specific</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                What exactly the goal is
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={sg.specific || ''}
                              onChange={(e) => handleUpdateActiveOutline({ specific: e.target.value })}
                              placeholder="e.g., Run a 10k race at the City Marathon without walking breaks..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-sg-specific"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Field 2: Measurable */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['measurable'];
                    const isFilled = !!sg.measurable?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="sg-section-measurable"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('measurable')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              M
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Measurable</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                How you'll know it's been reached
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={sg.measurable || ''}
                              onChange={(e) => handleUpdateActiveOutline({ measurable: e.target.value })}
                              placeholder="e.g., Finish with an official chipped time under 50 minutes (average pace under 8:00/mile)..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-sg-measurable"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Field 3: Achievable */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['achievable'];
                    const isFilled = !!sg.achievable?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="sg-section-achievable"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('achievable')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              A
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Achievable</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                A reality-check field (is this realistic given current time/resources/energy)
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={sg.achievable || ''}
                              onChange={(e) => handleUpdateActiveOutline({ achievable: e.target.value })}
                              placeholder="e.g., Realistic because my current 5k time is 23:30 and I have 12 weeks to train 4 days a week..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-sg-achievable"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Field 4: Relevant */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['relevant'];
                    const isFilled = !!sg.relevant?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="sg-section-relevant"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('relevant')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              R
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Relevant</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Why this matters to you personally
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={sg.relevant || ''}
                              onChange={(e) => handleUpdateActiveOutline({ relevant: e.target.value })}
                              placeholder="e.g., Improves cardiovascular endurance and builds personal discipline before my 30th birthday..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-sg-relevant"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Field 5: Time-bound */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['timeBound'];
                    const isFilled = !!sg.timeBound?.trim();
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="sg-section-timebound"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('timeBound')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              T
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Time-bound</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Target date or window
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                          >
                            {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-2 mt-2">
                            <textarea
                              value={sg.timeBound || ''}
                              onChange={(e) => handleUpdateActiveOutline({ timeBound: e.target.value })}
                              placeholder="e.g., Race day is November 15th, 2026 (12-week structured training program starting Aug 25)..."
                              rows={3}
                              className={`w-full p-3 rounded-xl border text-xs leading-relaxed resize-y focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                                isNightActive
                                  ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                                  : 'bg-white border-[#f1ede4] text-stone-800'
                              }`}
                              id="input-sg-timebound"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Section 6: Milestone Breakdown (Optional) */}
                  {(() => {
                    const isCollapsed = !!collapsedSections['milestones'];
                    const isFilled = sg.milestones?.some((m) => m.name.trim() || m.description.trim());
                    return (
                      <div
                        className={`rounded-2xl border transition-all overflow-hidden ${
                          isNightActive ? 'bg-[#1e1412] border-[#2d1e1b]' : 'bg-[#fffdf8] border-[#f1ede4]'
                        }`}
                        id="sg-section-milestones"
                      >
                        <div
                          onClick={() => toggleSectionCollapse('milestones')}
                          className={`p-4 flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                            isNightActive ? 'hover:bg-white/5' : 'hover:bg-black/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[#c27052]/10 text-[#c27052] shrink-0">
                              <Target size={14} />
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                                <span>Break into Milestones ({sg.milestones?.length || 0})</span>
                                {isFilled ? (
                                  <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    Filled
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-normal text-stone-400">(Optional)</span>
                                )}
                              </h3>
                              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] truncate mt-0.5">
                                Break this goal down into smaller steps or target dates & send to Worth Doing
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddSmartGoalMilestone();
                                if (isCollapsed) toggleSectionCollapse('milestones');
                              }}
                              className="px-2.5 py-1 bg-[#c27052]/10 hover:bg-[#c27052]/20 text-[#c27052] text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              id="btn-add-smart-milestone"
                            >
                              <Plus size={13} />
                              <span>Add Milestone</span>
                            </button>
                            <button
                              type="button"
                              className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
                            >
                              {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                            </button>
                          </div>
                        </div>

                        {!isCollapsed && (
                          <div className="p-4 pt-0 border-t border-stone-100 dark:border-stone-800/60 space-y-3 mt-2">
                            {(!sg.milestones || sg.milestones.length === 0) ? (
                              <div className="text-center p-4 border border-dashed rounded-xl text-xs text-stone-400">
                                No milestones added yet. Click "Add Milestone" to break this SMART goal into actionable checkpoints.
                              </div>
                            ) : (
                              sg.milestones.map((m, idx) => (
                                <div
                                  key={m.id}
                                  className={`p-3.5 rounded-xl border space-y-3 ${
                                    isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
                                  }`}
                                  id={`smart-milestone-card-${idx}`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-[#c27052]/15 text-[#c27052]">
                                        MS #{idx + 1}
                                      </span>
                                      <input
                                        type="text"
                                        value={m.name}
                                        onChange={(e) => handleUpdateSmartGoalMilestone(m.id, { name: e.target.value })}
                                        placeholder={`Milestone ${idx + 1} Name (e.g., Week 4: Complete 5k benchmark run)`}
                                        className={`flex-1 p-2 rounded-lg border text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                          isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                                        }`}
                                        id={`input-smart-milestone-name-${idx}`}
                                      />
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleMoveSmartGoalMilestone(idx, 'up')}
                                        disabled={idx === 0}
                                        className="p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                        title="Move Up"
                                        id={`btn-move-up-smart-milestone-${idx}`}
                                      >
                                        <ArrowUp size={13} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleMoveSmartGoalMilestone(idx, 'down')}
                                        disabled={idx === sg.milestones.length - 1}
                                        className="p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                        title="Move Down"
                                        id={`btn-move-down-smart-milestone-${idx}`}
                                      >
                                        <ArrowDown size={13} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteSmartGoalMilestone(m.id)}
                                        className="p-1 rounded text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                        title="Delete Milestone"
                                        id={`btn-delete-smart-milestone-${idx}`}
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Target Date & Description */}
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <div className="space-y-1 sm:col-span-1">
                                      <label className="text-[10px] font-bold text-stone-400">Target Date (Optional)</label>
                                      <input
                                        type="text"
                                        value={m.targetDate || ''}
                                        onChange={(e) => handleUpdateSmartGoalMilestone(m.id, { targetDate: e.target.value })}
                                        placeholder="e.g., Sep 15, 2026"
                                        className={`w-full p-2 rounded-lg border text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                          isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                                        }`}
                                        id={`input-smart-milestone-date-${idx}`}
                                      />
                                    </div>
                                    <div className="space-y-1 sm:col-span-2">
                                      <label className="text-[10px] font-bold text-stone-400">Brief Description</label>
                                      <input
                                        type="text"
                                        value={m.description}
                                        onChange={(e) => handleUpdateSmartGoalMilestone(m.id, { description: e.target.value })}
                                        placeholder="Brief description of checkpoint target..."
                                        className={`w-full p-2 rounded-lg border text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c27052] ${
                                          isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-stone-800'
                                        }`}
                                        id={`input-smart-milestone-desc-${idx}`}
                                      />
                                    </div>
                                  </div>

                                  {/* Worth Doing Handoff Action Button */}
                                  <div className="flex items-center justify-between pt-1 border-t border-stone-100 dark:border-stone-800/40">
                                    <span className="text-[10px] text-stone-400 italic">
                                      {m.addedToWorthDoing ? '✓ Handed off to Worth Doing list' : 'Convert this milestone into an actionable chore item'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setWorthDoingModalItem({ id: m.id, name: m.name || `Milestone ${idx + 1}` });
                                      }}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                                        m.addedToWorthDoing
                                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                                          : 'bg-[#c27052] hover:bg-[#a65d43] text-white'
                                      }`}
                                      id={`btn-add-smart-milestone-to-worth-doing-${idx}`}
                                    >
                                      <PlusCircle size={13} />
                                      <span>{m.addedToWorthDoing ? 'Add Again to Worth Doing' : 'Add to Worth Doing'}</span>
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Modal Footer */}
        <div className={`p-4 border-t flex items-center justify-between text-xs shrink-0 ${
          isNightActive ? 'border-[#3a2825] bg-[#1e1412]' : 'border-[#edeae1] bg-[#fffdf8]'
        }`}>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 font-bold cursor-pointer"
          >
            Close
          </button>

          {activeOutline && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenSaveAsOpenLoop(activeOutline)}
                className="px-4 py-2 bg-[#c27052]/15 hover:bg-[#c27052]/25 text-[#c27052] font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 border border-[#c27052]/30 text-xs sm:text-sm"
                id="btn-save-as-open-loop-footer"
              >
                <Layers size={14} />
                <span>Save as Open Loop</span>
              </button>
              <button
                type="button"
                onClick={() => setShowExportModal(true)}
                className="px-4 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 text-xs sm:text-sm"
              >
                <Share2 size={13} />
                <span>Export Outline</span>
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* EXPORT PREVIEW MODAL */}
      <AnimatePresence>
        {showExportModal && activeOutline && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-2xl rounded-3xl border p-5 sm:p-6 space-y-4 shadow-2xl ${
                isNightActive
                  ? 'bg-[#1c1412] border-[#3a2825] text-[#f4e2c6]'
                  : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-3 border-stone-200/50 dark:border-stone-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-[#c27052]/10 text-[#c27052]">
                    <Share2 size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Export Compiled Outline</h3>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                      Empty sections are omitted automatically.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowExportModal(false)}
                  className="p-1 text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Preview Textbox */}
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-stone-400">
                  Compiled Document Preview
                </label>
                <textarea
                  readOnly
                  value={generateOutlineExportText(activeOutline)}
                  rows={10}
                  className={`w-full p-3.5 rounded-xl border text-xs font-mono leading-relaxed resize-none focus:outline-hidden ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b] text-[#f4e2c6]'
                      : 'bg-[#fbfaf5] border-[#edeae1] text-stone-800'
                  }`}
                />
              </div>

              {/* Toast message if copied */}
              {copiedToast && (
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold text-center animate-fade-in">
                  ✓ Copied compiled text to clipboard!
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-2 border-t border-stone-200/50 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowExportModal(false)}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={handleExportCopyText}
                  className="w-full sm:w-auto px-4 py-2 bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy size={13} />
                  <span>Share / Copy Text</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportDownloadTxt}
                  className="w-full sm:w-auto px-4 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                >
                  <Download size={13} />
                  <span>Download .txt File</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Worth Doing Frequency Picker Modal */}
        {worthDoingModalItem && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
            <div className={`w-full max-w-md p-6 rounded-2xl border shadow-xl space-y-5 ${
              isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
            }`}>
              <div className="flex items-center justify-between border-b pb-3 border-stone-200/50 dark:border-stone-800">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-[#c27052]/10 text-[#c27052]">
                    <PlusCircle size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold">Add Milestone to Worth Doing</h3>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                      Turn this roadmap milestone into an actionable chore item
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setWorthDoingModalItem(null)}
                  className="p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-[#c27052]/10 border border-[#c27052]/20">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#c27052]">Milestone Item</span>
                  <p className="text-xs font-bold text-stone-800 dark:text-stone-200 mt-0.5">
                    "{worthDoingModalItem.name}"
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600 dark:text-stone-300">
                    How often should this milestone be addressed?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'as_needed', label: 'As Needed / One-off' },
                      { id: 'daily', label: 'Daily' },
                      { id: 'weekly', label: 'Weekly' },
                      { id: 'monthly', label: 'Monthly' },
                    ].map((freq) => (
                      <button
                        key={freq.id}
                        type="button"
                        onClick={() => setSelectedWorthDoingFreq(freq.id as ChoreFrequency)}
                        className={`p-2.5 rounded-xl border text-xs font-bold text-left transition-all cursor-pointer ${
                          selectedWorthDoingFreq === freq.id
                            ? 'bg-[#c27052] text-white border-[#c27052] shadow-2xs'
                            : isNightActive
                            ? 'bg-[#120a08] border-[#3a2825] text-stone-300 hover:border-[#c27052]/50'
                            : 'bg-[#fbfaf5] border-[#edeae1] text-stone-700 hover:border-[#c27052]/50'
                        }`}
                      >
                        {freq.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200/50 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setWorthDoingModalItem(null)}
                  className="px-4 py-2 text-xs font-bold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAddToWorthDoing}
                  className="px-4 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all cursor-pointer shadow-2xs active:scale-95"
                >
                  Confirm & Add to Worth Doing
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Worth Doing Toast Notification */}
        {worthDoingToast && (
          <div className="fixed bottom-6 right-6 z-[130] px-4 py-3 rounded-2xl bg-[#c27052] text-white text-xs font-extrabold shadow-xl flex items-center gap-2 animate-fade-in">
            <PlusCircle size={16} />
            <span>{worthDoingToast}</span>
          </div>
        )}

        {/* SAVE AS OPEN LOOP MODAL */}
        {saveOpenLoopOutline && (
          <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
                isNightActive
                  ? 'bg-[#1c1412] border-[#3a2825] text-[#f4e2c6]'
                  : 'bg-white border-[#edeae1] text-[#2c3e2b]'
              }`}
              id="modal-save-as-open-loop"
            >
              {/* Header */}
              <div className={`p-5 border-b flex items-center justify-between ${
                isNightActive ? 'border-[#3a2825] bg-[#241715]' : 'border-[#f1ede4] bg-[#fbfaf5]'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#c27052]/10 text-[#c27052] flex items-center justify-center shrink-0">
                    <Layers size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Save as Open Loop</h3>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                      Keep this outline visible in your Open Loops with auto-tagged category
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSaveOpenLoopOutline(null)}
                  className="p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleConfirmSaveAsOpenLoop} className="p-5 space-y-4 overflow-y-auto">
                {/* Read-Only Auto Category Field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600 dark:text-stone-300 block">
                    Category
                  </label>
                  <div
                    className={`p-3 rounded-2xl border flex items-center justify-between ${
                      isNightActive ? 'bg-[#120a08] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#edeae1]'
                    }`}
                    id="open-loop-category-tag-box"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-stone-400">
                        Auto Category:
                      </span>
                      <span className="text-xs bg-[#fbf0eb] dark:bg-[#3a201c] text-[#c27052] font-bold px-3 py-1 rounded-full border border-[#fbe5db] dark:border-[#522d26] inline-flex items-center gap-1.5 shadow-2xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#c27052]"></span>
                        {getOutlineAutoCategory(saveOpenLoopOutline)}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-400 italic">
                      Read-only label
                    </span>
                  </div>
                </div>

                {/* Title */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-600 dark:text-stone-300 block">
                    Open Loop Title
                  </label>
                  <input
                    type="text"
                    value={openLoopTitle}
                    onChange={(e) => setOpenLoopTitle(e.target.value)}
                    placeholder="e.g., Book: Finalize Chapters 1-3 Outline..."
                    required
                    className={`w-full p-2.5 px-3.5 rounded-xl border text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                      isNightActive ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#edeae1] text-stone-800'
                    }`}
                    id="input-open-loop-title"
                  />
                </div>

                {/* Why this matters */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-600 dark:text-stone-300 block">
                    Why this matters to you (Optional)
                  </label>
                  <input
                    type="text"
                    value={openLoopWhyMatters}
                    onChange={(e) => setOpenLoopWhyMatters(e.target.value)}
                    placeholder="e.g., Unblocks writing flow without executive dysfunction..."
                    className={`w-full p-2.5 px-3.5 rounded-xl border text-xs focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                      isNightActive ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#edeae1] text-stone-800'
                    }`}
                    id="input-open-loop-why"
                  />
                </div>

                {/* Target Date */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-600 dark:text-stone-300 block">
                    Optional Target / Due Date
                  </label>
                  <input
                    type="text"
                    value={openLoopDueDate}
                    onChange={(e) => setOpenLoopDueDate(e.target.value)}
                    placeholder="e.g., 2026-10-31 or Next Friday"
                    className={`w-full p-2.5 px-3.5 rounded-xl border text-xs focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                      isNightActive ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#edeae1] text-stone-800'
                    }`}
                    id="input-open-loop-target-date"
                  />
                </div>

                {/* Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-600 dark:text-stone-300 block">
                    Associated Notes / Overview (Optional)
                  </label>
                  <textarea
                    value={openLoopNotes}
                    onChange={(e) => setOpenLoopNotes(e.target.value)}
                    rows={3}
                    placeholder="Key notes, chapters, milestones, or thoughts..."
                    className={`w-full p-2.5 px-3.5 rounded-xl border text-xs leading-relaxed resize-none focus:outline-hidden focus:ring-2 focus:ring-[#c27052] ${
                      isNightActive ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#edeae1] text-stone-800'
                    }`}
                    id="input-open-loop-notes"
                  />
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200/50 dark:border-stone-800">
                  <button
                    type="button"
                    onClick={() => setSaveOpenLoopOutline(null)}
                    className="px-4 py-2 text-xs font-bold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                    id="btn-confirm-save-as-open-loop"
                  >
                    <Check size={14} />
                    <span>Save as Open Loop</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Open Loop Toast Notification */}
        {openLoopToast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[140] px-5 py-3 rounded-2xl bg-[#c27052] text-white text-xs font-extrabold shadow-2xl flex items-center gap-2 animate-fade-in">
            <Layers size={16} />
            <span>{openLoopToast}</span>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

