import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, Calendar, Plus, Trash2, CheckCircle2, Clock, 
  Sparkles, BellRing, Edit2, Play, BookOpen, AlertCircle, Check, 
  ChevronRight, ArrowRight, ShieldCheck, HelpCircle, Heart, Ticket, FileText, X
} from 'lucide-react';
import { HouseholdCircumstances, SchoolAssignment, AssignmentType } from '../types';
import { isSchoolActive } from '../utils/householdSuggestions';
import FocusForStudyModule from './FocusForStudyModule';
import SemesterProgressCard from './SemesterProgressCard';

interface SchoolAssignmentsModuleProps {
  householdCircumstances?: HouseholdCircumstances;
  onUpdateHouseholdCircumstances?: (updated: HouseholdCircumstances) => void;
  onOpenHouseholdSetup?: () => void;
  onAddPlannerTask?: (taskTitle: string) => void;
  onOpenPermissionSlip?: (permissionText: string) => void;
  isNightActive?: boolean;
}

const ASSIGNMENT_TYPES: { id: AssignmentType; label: string; icon: string }[] = [
  { id: 'essay', label: 'Essay / Paper', icon: '📝' },
  { id: 'project', label: 'Project', icon: '🧪' },
  { id: 'reading', label: 'Reading', icon: '📖' },
  { id: 'exam', label: 'Exam / Quiz', icon: '✏️' },
  { id: 'other', label: 'Other', icon: '📌' },
];

export default function SchoolAssignmentsModule({
  householdCircumstances,
  onUpdateHouseholdCircumstances,
  onOpenHouseholdSetup,
  onAddPlannerTask,
  onOpenPermissionSlip,
  isNightActive = false,
}: SchoolAssignmentsModuleProps) {
  const inSchool = householdCircumstances?.school?.inSchool ?? false;
  const isSemesterActive = isSchoolActive(householdCircumstances);
  const assignments = householdCircumstances?.school?.assignments || [];

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [type, setType] = useState<AssignmentType>('essay');
  const [notes, setNotes] = useState('');
  
  // Opt-in setting state
  const [enableStartPrompts, setEnableStartPrompts] = useState<boolean>(true);
  const [promptDaysAhead, setPromptDaysAhead] = useState<number>(5);
  const [suggestedFirstStep, setSuggestedFirstStep] = useState<string>('');

  // Editing state
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null);

  // Filter tab
  const [filter, setFilter] = useState<'all' | 'prompts_active' | 'todo' | 'completed'>('all');

  // Snoozed prompt IDs for current session
  const [snoozedPromptIds, setSnoozedPromptIds] = useState<string[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Study Focus & Anxiety Reframe Modals
  const [selectedStudyAssignment, setSelectedStudyAssignment] = useState<SchoolAssignment | null>(null);
  const [showStudyFocusModal, setShowStudyFocusModal] = useState<boolean>(false);
  const [selectedReframeAssignment, setSelectedReframeAssignment] = useState<SchoolAssignment | null>(null);
  const [showReframeModal, setShowReframeModal] = useState<boolean>(false);

  const handleSaveAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;

    const defaultFirstStep = suggestedFirstStep.trim() || getDefaultFirstStep(type, title);

    if (editingAssignmentId) {
      // Update existing
      const updatedAssignments = assignments.map((a) => {
        if (a.id === editingAssignmentId) {
          return {
            ...a,
            title: title.trim(),
            course: course.trim() || undefined,
            dueDate,
            type,
            notes: notes.trim() || undefined,
            enableStartPrompts,
            promptDaysAhead,
            suggestedFirstStep: defaultFirstStep,
          };
        }
        return a;
      });

      saveAssignments(updatedAssignments);
      setEditingAssignmentId(null);
    } else {
      // Create new
      const newAssignment: SchoolAssignment = {
        id: `assign-${Date.now()}`,
        title: title.trim(),
        course: course.trim() || undefined,
        dueDate,
        type,
        notes: notes.trim() || undefined,
        status: 'todo',
        enableStartPrompts,
        promptDaysAhead,
        suggestedFirstStep: defaultFirstStep,
        createdAt: new Date().toISOString(),
      };

      saveAssignments([...assignments, newAssignment]);
    }

    resetForm();
    setShowAddModal(false);
  };

  const getDefaultFirstStep = (assignType: AssignmentType, assignTitle: string): string => {
    switch (assignType) {
      case 'essay':
        return `Open a blank document and write title & 3 bullet points for "${assignTitle}"`;
      case 'project':
        return `Draft a 5-minute task list or folder structure for "${assignTitle}"`;
      case 'reading':
        return `Skim headings and first 2 pages of "${assignTitle}"`;
      case 'exam':
        return `Gather class notes and review terms for 10 minutes`;
      default:
        return `Set a 5-minute timer to review guidelines for "${assignTitle}"`;
    }
  };

  const resetForm = () => {
    setTitle('');
    setCourse('');
    setDueDate('');
    setType('essay');
    setNotes('');
    setEnableStartPrompts(true);
    setPromptDaysAhead(5);
    setSuggestedFirstStep('');
    setEditingAssignmentId(null);
  };

  const handleStartEdit = (assignment: SchoolAssignment) => {
    setEditingAssignmentId(assignment.id);
    setTitle(assignment.title);
    setCourse(assignment.course || '');
    setDueDate(assignment.dueDate);
    setType(assignment.type || 'essay');
    setNotes(assignment.notes || '');
    setEnableStartPrompts(assignment.enableStartPrompts);
    setPromptDaysAhead(assignment.promptDaysAhead || 5);
    setSuggestedFirstStep(assignment.suggestedFirstStep || '');
    setShowAddModal(true);
  };

  const saveAssignments = (updatedList: SchoolAssignment[]) => {
    if (!onUpdateHouseholdCircumstances) return;
    const currentSchool = householdCircumstances?.school || { inSchool: true };
    const updatedCircumstances: HouseholdCircumstances = {
      ...(householdCircumstances || { hasOptedIn: true }),
      school: {
        ...currentSchool,
        inSchool: true, // ensure marked as in school if managing assignments
        assignments: updatedList,
      },
    };
    onUpdateHouseholdCircumstances(updatedCircumstances);
  };

  const handleToggleStatus = (id: string) => {
    const updated = assignments.map((a) => {
      if (a.id === id) {
        const nextStatus = a.status === 'completed' ? 'todo' : 'completed';
        return { ...a, status: nextStatus as 'todo' | 'completed' };
      }
      return a;
    });
    saveAssignments(updated);
  };

  const handleDelete = (id: string) => {
    const updated = assignments.filter((a) => a.id !== id);
    saveAssignments(updated);
  };

  const handleToggleStartPrompts = (id: string) => {
    const updated = assignments.map((a) => {
      if (a.id === id) {
        return { ...a, enableStartPrompts: !a.enableStartPrompts };
      }
      return a;
    });
    saveAssignments(updated);
  };

  const handleAddFirstStepToTasks = (assignment: SchoolAssignment) => {
    const stepText = assignment.suggestedFirstStep || `Start 5-minute outline for ${assignment.title}`;
    onAddPlannerTask?.(stepText);
    setActionNotice(`Added "${stepText}" to Today's Tasks!`);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleSnoozePrompt = (id: string) => {
    setSnoozedPromptIds((prev) => [...prev, id]);
  };

  // Helper calculation for due date countdown & start prompt window
  const getDaysUntilDue = (dueDateStr: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr + 'T00:00:00');
    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const isPromptWindowActive = (assignment: SchoolAssignment): boolean => {
    if (!assignment.enableStartPrompts || assignment.status === 'completed') return false;
    if (snoozedPromptIds.includes(assignment.id)) return false;
    
    // Check if school semester is active (or if no semester dates configured)
    if (!isSemesterActive) return false;

    const daysLeft = getDaysUntilDue(assignment.dueDate);
    const windowDays = assignment.promptDaysAhead || 5;
    return daysLeft >= 0 && daysLeft <= windowDays;
  };

  // Filtered list
  const filteredAssignments = assignments.filter((a) => {
    if (filter === 'prompts_active') return isPromptWindowActive(a);
    if (filter === 'todo') return a.status !== 'completed';
    if (filter === 'completed') return a.status === 'completed';
    return true;
  });

  const activePromptsCount = assignments.filter(isPromptWindowActive).length;

  return (
    <div className="space-y-5 select-none" id="school-assignments-module">
      {/* Action Notice Toast */}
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
                <span>Assignment Tracker</span>
                {inSchool && isSemesterActive && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e6ede8] text-[#2c3e2b] dark:bg-[#2e3b2e] dark:text-[#a5d6a7]">
                    🟢 Active Term
                  </span>
                )}
                {inSchool && !isSemesterActive && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                    ⏸️ Outside Semester (Prompts Dormant)
                  </span>
                )}
              </h3>
              <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0] leading-relaxed max-w-xl">
                Track coursework with gentle opt-in start invitations that encourage small first steps ahead of due dates without deadline pressure.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenHouseholdSetup && (
            <button
              type="button"
              onClick={onOpenHouseholdSetup}
              className="px-3 py-2 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#281a17] text-xs font-semibold text-[#5a6a59] dark:text-[#fceee0] hover:bg-gray-50 dark:hover:bg-[#32201d] transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Calendar size={14} className="text-[#8ba88f]" />
              <span>Semester Setup</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
          >
            <Plus size={15} />
            <span>Add Assignment</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {!inSchool ? (
        <div className={`p-6 rounded-3xl border text-center space-y-3 ${
          isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#f1ede4]'
        }`}>
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#8ba88f]/10 text-[#8ba88f] flex items-center justify-center">
            <GraduationCap size={24} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h4 className="font-extrabold text-sm text-[#2c3e2b] dark:text-[#f4e2c6]">
              School Status Is Not Active
            </h4>
            <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0]">
              To start tracking assignments and receive gentle start invitations, enable school status in your Household & Life setup.
            </p>
          </div>
          {onOpenHouseholdSetup && (
            <button
              type="button"
              onClick={onOpenHouseholdSetup}
              className="px-4 py-2 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
            >
              <GraduationCap size={15} />
              <span>Configure School Status</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Semester Progress Visualization & Mid-Semester Check-In */}
          <SemesterProgressCard
            householdCircumstances={householdCircumstances}
            onUpdateHouseholdCircumstances={onUpdateHouseholdCircumstances}
            onAddPlannerTask={onAddPlannerTask}
            onOpenPermissionSlip={onOpenPermissionSlip}
            onOpenFocusForStudy={(assignment) => {
              if (assignment) {
                setSelectedStudyAssignment(assignment);
              }
              setShowStudyFocusModal(true);
            }}
            isNightActive={isNightActive}
          />

          {/* Active Prompts Highlight Area */}
          {activePromptsCount > 0 && (
            <div className={`p-4 sm:p-5 rounded-3xl border space-y-3 ${
              isNightActive ? 'bg-[#221715] border-[#3d2a26]' : 'bg-[#f3f7f4] border-[#d3e3d6]'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f]">
                    <Sparkles size={16} />
                  </span>
                  <h4 className="font-extrabold text-xs sm:text-sm text-[#2c3e2b] dark:text-[#f4e2c6]">
                    Gentle Start Invitations ({activePromptsCount})
                  </h4>
                </div>
                <span className="text-[11px] text-[#5a6a59] dark:text-[#a5d6a7] font-medium">
                  Opt-in start prompts active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {assignments.filter(isPromptWindowActive).map((assignment) => {
                  const daysLeft = getDaysUntilDue(assignment.dueDate);
                  const typeObj = ASSIGNMENT_TYPES.find((t) => t.id === assignment.type);

                  return (
                    <div
                      key={`prompt-${assignment.id}`}
                      className="p-3.5 bg-white dark:bg-[#1a110f] rounded-2xl border border-[#d3e3d6] dark:border-[#3a2825] shadow-3xs space-y-2.5 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] line-clamp-1">
                            {typeObj?.icon} {assignment.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 shrink-0">
                            Due in {daysLeft === 0 ? 'today' : daysLeft === 1 ? '1 day' : `${daysLeft} days`}
                          </span>
                        </div>
                        {assignment.course && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7e8c7d] block">
                            {assignment.course}
                          </span>
                        )}
                        <p className="text-xs text-[#4a5849] dark:text-[#e3ccb8] italic pt-1 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
                          🌿 "Your {assignment.type || 'assignment'} is due in {daysLeft} days. Want a small first step to get started?"
                        </p>
                        <p className="text-[11px] font-medium text-[#2c3e2b] dark:text-[#f4e2c6] bg-[#f8f6f0] dark:bg-[#251917] p-2 rounded-xl">
                          💡 <span className="font-bold">First step:</span> {assignment.suggestedFirstStep || getDefaultFirstStep(assignment.type || 'essay', assignment.title)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
                        <button
                          type="button"
                          onClick={() => handleAddFirstStepToTasks(assignment)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 shadow-3xs"
                        >
                          <Plus size={12} />
                          <span>Add to Today</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStudyAssignment(assignment);
                            setShowStudyFocusModal(true);
                          }}
                          className="px-2 py-1.5 rounded-xl bg-[#e6ede8] dark:bg-[#2e3b2e] text-[#2c3e2b] dark:text-[#a5d6a7] hover:bg-[#d8e3da] text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                        >
                          <GraduationCap size={12} />
                          <span>Study Focus</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedReframeAssignment(assignment);
                            setShowReframeModal(true);
                          }}
                          className="px-2 py-1.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#281a17] text-[#7e8c7d] hover:text-[#2c3e2b] text-[10px] font-semibold transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <Heart size={11} className="text-[#8ba88f]" />
                          <span>Stuck?</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filter Bar & Assignment Count */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-[#edeae1] dark:border-[#3a2825]">
            <div className="flex items-center gap-1.5 bg-[#f0eee6] dark:bg-[#221614] p-1 rounded-2xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  filter === 'all'
                    ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] font-bold shadow-3xs'
                    : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                }`}
              >
                All ({assignments.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('prompts_active')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                  filter === 'prompts_active'
                    ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] font-bold shadow-3xs'
                    : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                }`}
              >
                <Sparkles size={12} className="text-[#8ba88f]" />
                <span>Active Prompts ({activePromptsCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setFilter('todo')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  filter === 'todo'
                    ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] font-bold shadow-3xs'
                    : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                }`}
              >
                To-Do ({assignments.filter((a) => a.status !== 'completed').length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('completed')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  filter === 'completed'
                    ? 'bg-white dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6] font-bold shadow-3xs'
                    : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                }`}
              >
                Completed ({assignments.filter((a) => a.status === 'completed').length})
              </button>
            </div>
          </div>

          {/* Assignments List */}
          {filteredAssignments.length === 0 ? (
            <div className={`p-8 rounded-3xl border text-center space-y-2 ${
              isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#f1ede4]'
            }`}>
              <BookOpen size={28} className="mx-auto text-[#8ba88f]" />
              <p className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                {filter === 'prompts_active'
                  ? 'No active gentle start prompts right now.'
                  : filter === 'completed'
                  ? 'No completed assignments yet.'
                  : 'No assignments added yet.'}
              </p>
              <p className="text-[11px] text-[#7e8c7d] dark:text-[#fceee0] max-w-sm mx-auto">
                Add your upcoming papers, exams, or projects to receive opt-in start invitations ahead of due dates.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredAssignments.map((assignment) => {
                const daysLeft = getDaysUntilDue(assignment.dueDate);
                const typeObj = ASSIGNMENT_TYPES.find((t) => t.id === assignment.type);
                const isCompleted = assignment.status === 'completed';
                const promptActive = isPromptWindowActive(assignment);

                return (
                  <div
                    key={assignment.id}
                    className={`p-4 rounded-3xl border transition-all space-y-3 flex flex-col justify-between ${
                      isCompleted
                        ? 'opacity-65 bg-gray-50/50 dark:bg-[#18100e] border-gray-200 dark:border-[#2d1e1b]'
                        : promptActive
                        ? 'bg-white dark:bg-[#1f1513] border-[#8ba88f] shadow-2xs'
                        : isNightActive
                        ? 'bg-[#1c1210] border-[#3a2825]'
                        : 'bg-white border-[#f1ede4]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(assignment.id)}
                            className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              isCompleted
                                ? 'bg-[#8ba88f] border-[#8ba88f] text-white'
                                : 'border-gray-300 dark:border-gray-600 hover:border-[#8ba88f]'
                            }`}
                          >
                            {isCompleted && <Check size={13} />}
                          </button>

                          <div className="space-y-0.5">
                            <h5 className={`font-bold text-sm leading-snug ${
                              isCompleted ? 'line-through text-gray-500' : 'text-[#2c3e2b] dark:text-[#f4e2c6]'
                            }`}>
                              {typeObj?.icon} {assignment.title}
                            </h5>
                            {assignment.course && (
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8ba88f] block">
                                {assignment.course}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(assignment)}
                            className="p-1.5 text-gray-400 hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] rounded-lg hover:bg-gray-100 dark:hover:bg-[#2d1e1b] cursor-pointer transition-colors"
                            title="Edit assignment"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(assignment.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2d1e1b] cursor-pointer transition-colors"
                            title="Delete assignment"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Meta badges: Due Date & Prompt status */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1">
                        <span className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
                          isCompleted
                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                            : daysLeft < 0
                            ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
                            : daysLeft <= 2
                            ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                            : 'bg-[#f0eee6] dark:bg-[#281a17] text-[#2c3e2b] dark:text-[#f4e2c6]'
                        }`}>
                          <Calendar size={12} className="text-[#8ba88f]" />
                          <span>Due {assignment.dueDate} ({daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Today' : `${daysLeft}d left`})</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => handleToggleStartPrompts(assignment.id)}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                            assignment.enableStartPrompts
                              ? 'bg-[#e6ede8] text-[#2c3e2b] dark:bg-[#2e3b2e] dark:text-[#a5d6a7]'
                              : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                          }`}
                          title="Click to toggle opt-in start prompts"
                        >
                          <BellRing size={11} className={assignment.enableStartPrompts ? 'text-[#8ba88f]' : 'text-gray-400'} />
                          <span>Prompts {assignment.enableStartPrompts ? `On (${assignment.promptDaysAhead || 5}d ahead)` : 'Off'}</span>
                        </button>

                        {!isCompleted && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedStudyAssignment(assignment);
                                setShowStudyFocusModal(true);
                              }}
                              className="px-2.5 py-1 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 shadow-3xs"
                            >
                              <GraduationCap size={11} />
                              <span>Study Focus</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedReframeAssignment(assignment);
                                setShowReframeModal(true);
                              }}
                              className="px-2.5 py-1 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#281a17] text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] text-[10px] font-semibold transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <Heart size={11} className="text-[#8ba88f]" />
                              <span>Stuck / Reframe</span>
                            </button>
                          </>
                        )}
                      </div>

                      {assignment.notes && (
                        <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] line-clamp-2 pt-0.5">
                          {assignment.notes}
                        </p>
                      )}

                      {/* Gentle Start Prompt Banner inside Item if Active */}
                      {promptActive && (
                        <div className="p-3 bg-[#f3f7f4] dark:bg-[#221a18] rounded-2xl border border-[#d3e3d6] dark:border-[#3d2a26] space-y-2 mt-2">
                          <p className="text-xs text-[#2c3e2b] dark:text-[#f4e2c6] font-semibold">
                            🌿 <span className="font-bold">Gentle Start Invitation:</span> Due in {daysLeft} days.
                          </p>
                          <p className="text-[11px] text-[#5a6a59] dark:text-[#e3ccb8]">
                            <span className="font-bold">Suggested first step:</span> {assignment.suggestedFirstStep}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleAddFirstStepToTasks(assignment)}
                            className="w-full py-1.5 px-2.5 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-[11px] font-bold cursor-pointer transition-all flex items-center justify-center gap-1 shadow-3xs"
                          >
                            <Plus size={12} />
                            <span>Add first step to Today's Tasks</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT ASSIGNMENT MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-lg p-5 sm:p-6 rounded-3xl border shadow-xl space-y-4 max-h-[90vh] overflow-y-auto ${
                isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#f1ede4] dark:border-[#2d1e1b]">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f]">
                    <GraduationCap size={18} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base tracking-tight">
                      {editingAssignmentId ? 'Edit Assignment' : 'Add New Assignment'}
                    </h4>
                    <p className="text-xs text-[#7e8c7d] dark:text-[#a89284]">
                      Configure details & set prompt preferences
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2d1e1b] cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveAssignment} className="space-y-4 text-xs">
                {/* Title & Course */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                      Assignment Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. History Term Essay"
                      className="w-full px-3 py-2.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#251816] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                      Course / Subject
                    </label>
                    <input
                      type="text"
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      placeholder="e.g. HIST 101"
                      className="w-full px-3 py-2.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#251816] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Due Date & Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#251816] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                      Type (Optional)
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as AssignmentType)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#251816] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                    >
                      {ASSIGNMENT_TYPES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.icon} {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* OPT-IN SETTING SECTION */}
                <div className="p-4 bg-[#fbfaf5] dark:bg-[#251816] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] space-y-3">
                  <div className="space-y-1">
                    <label className="font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5 text-xs">
                      <BellRing size={15} className="text-[#8ba88f]" />
                      <span>Gentle Start Prompts (Opt-In Setting)</span>
                    </label>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] leading-relaxed">
                      "Would you like gentle prompts to help you start this before it's due?" — never assumed, always asked.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEnableStartPrompts(true)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between font-bold transition-all cursor-pointer ${
                        enableStartPrompts
                          ? 'bg-[#e6ede8] dark:bg-[#2e3b2e] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                          : 'bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#a89284]'
                      }`}
                    >
                      <span>Yes, invite me early</span>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${enableStartPrompts ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                        {enableStartPrompts && <Check size={10} />}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEnableStartPrompts(false)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between font-bold transition-all cursor-pointer ${
                        !enableStartPrompts
                          ? 'bg-[#e6ede8] dark:bg-[#2e3b2e] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                          : 'bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#a89284]'
                      }`}
                    >
                      <span>No, just track due date</span>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${!enableStartPrompts ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                        {!enableStartPrompts && <Check size={10} />}
                      </div>
                    </button>
                  </div>

                  {/* Days ahead selector if opt-in enabled */}
                  {enableStartPrompts && (
                    <div className="space-y-2 pt-2 border-t border-[#edeae1] dark:border-[#3a2825]">
                      <label className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                        Start inviting me how many days before due date?
                      </label>
                      <div className="flex items-center gap-1.5">
                        {[3, 5, 7, 10].map((days) => (
                          <button
                            key={days}
                            type="button"
                            onClick={() => setPromptDaysAhead(days)}
                            className={`flex-1 py-1.5 px-2 rounded-xl border text-center font-bold cursor-pointer transition-all ${
                              promptDaysAhead === days
                                ? 'bg-[#8ba88f] border-[#8ba88f] text-white shadow-3xs'
                                : 'bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0]'
                            }`}
                          >
                            {days} days out
                          </button>
                        ))}
                      </div>

                      <div className="space-y-1 pt-1">
                        <label className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                          Suggested 5-minute first step (Optional)
                        </label>
                        <input
                          type="text"
                          value={suggestedFirstStep}
                          onChange={(e) => setSuggestedFirstStep(e.target.value)}
                          placeholder={getDefaultFirstStep(type, title || 'this assignment')}
                          className="w-full px-3 py-2 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#1c1210] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div className="space-y-1">
                  <label className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                    Notes / Requirements (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. 5 pages double spaced, 4 peer reviewed citations"
                    className="w-full px-3 py-2 rounded-xl border border-[#edeae1] dark:border-[#3a2825] bg-white dark:bg-[#251816] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#f1ede4] dark:border-[#2d1e1b]">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-gray-600 dark:text-gray-300 font-bold cursor-pointer hover:bg-gray-50 dark:hover:bg-[#2d1e1b]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white font-bold cursor-pointer shadow-2xs"
                  >
                    {editingAssignmentId ? 'Update Assignment' : 'Save Assignment'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Study Focus Launcher Modal */}
        {showStudyFocusModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowStudyFocusModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#1a110f] rounded-3xl p-5 sm:p-6 max-w-3xl w-full border border-[#edeae1] dark:border-[#3a2825] shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#f1ede4] dark:border-[#2d1e1b] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
                    <GraduationCap size={20} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6]">
                      Launch Study Focus Session
                    </h3>
                    {selectedStudyAssignment && (
                      <p className="text-xs text-[#8ba88f] font-bold">
                        Coursework: {selectedStudyAssignment.title}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowStudyFocusModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 dark:hover:bg-[#2d1e1b] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <FocusForStudyModule
                initialAssignment={selectedStudyAssignment || undefined}
                onAddPlannerTask={onAddPlannerTask}
                onOpenPermissionSlip={onOpenPermissionSlip}
                isNightActive={isNightActive}
              />
            </motion.div>
          </motion.div>
        )}

        {/* Anxiety & Procrastination Reframing Modal */}
        {showReframeModal && selectedReframeAssignment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            onClick={() => setShowReframeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#1a110f] rounded-3xl p-5 sm:p-6 max-w-lg w-full border border-[#edeae1] dark:border-[#3a2825] shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#f1ede4] dark:border-[#2d1e1b] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
                    <Heart size={20} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6]">
                      Procrastination & Anxiety Reframe
                    </h3>
                    <p className="text-xs text-[#7e8c7d] dark:text-[#a89284]">
                      {selectedReframeAssignment.title}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReframeModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 dark:hover:bg-[#2d1e1b] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Gentle Reframe Message */}
              <div className="p-4 rounded-2xl bg-[#f3f7f4] dark:bg-[#221715] border border-[#d3e3d6] dark:border-[#3d2a26] space-y-2">
                <div className="text-xs font-bold text-[#8ba88f] flex items-center gap-1">
                  <Sparkles size={14} />
                  <span>Gentle Self-Compassion Reframe</span>
                </div>
                <p className="text-xs text-[#2c3e2b] dark:text-[#f4e2c6] italic leading-relaxed font-medium">
                  🌿 "Putting this off is often about the size of the task feeling bigger than it is, not about not caring. Want to make it smaller?"
                </p>
              </div>

              {/* Reframing Action Options */}
              <div className="space-y-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const stepText = `Open document & type title for ${selectedReframeAssignment.title}`;
                    onAddPlannerTask?.(stepText);
                    setActionNotice(`Added 5-minute step to Today's Tasks!`);
                    setShowReframeModal(false);
                    setTimeout(() => setActionNotice(null), 3500);
                  }}
                  className="w-full p-3.5 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#251816] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all flex items-start gap-3"
                >
                  <div className="p-2 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f] shrink-0 mt-0.5">
                    <FileText size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                      1. Make Goal Tiny (5-Min Task)
                    </div>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                      Add "Open document and type title" to Today's Tasks. Zero pressure to finish.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowReframeModal(false);
                    setSelectedStudyAssignment(selectedReframeAssignment);
                    setShowStudyFocusModal(true);
                  }}
                  className="w-full p-3.5 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#251816] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all flex items-start gap-3"
                >
                  <div className="p-2 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f] shrink-0 mt-0.5">
                    <Clock size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                      2. Launch 5-Min Low-Pressure Warmup
                    </div>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                      Start a 5-minute timer focused on just opening the work and stopping whenever you want.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const permission = `Permission to write a messy, imperfect first draft for ${selectedReframeAssignment.title}.`;
                    setShowReframeModal(false);
                    if (onOpenPermissionSlip) {
                      onOpenPermissionSlip(permission);
                    } else {
                      setActionNotice(`Permission granted: ${permission}`);
                      setTimeout(() => setActionNotice(null), 3500);
                    }
                  }}
                  className="w-full p-3.5 rounded-2xl border border-[#edeae1] dark:border-[#3a2825] bg-[#fbfaf5] dark:bg-[#251816] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all flex items-start gap-3"
                >
                  <div className="p-2 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f] shrink-0 mt-0.5">
                    <Ticket size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                      3. Get Permission to Start Messy
                    </div>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                      Issue a official Permission Slip to write a terrible first draft or skip perfectionism.
                    </p>
                  </div>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
