import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, Calendar, Clock, Sparkles, CheckCircle2, 
  HelpCircle, ArrowRight, Heart, Sliders, Check, FileText,
  ChevronRight, Ticket
} from 'lucide-react';
import { HouseholdCircumstances, SemesterProgressFormat, SchoolAssignment } from '../types';
import { getSemesterProgressInfo, isMidSemesterCheckInDue } from '../utils/householdSuggestions';

interface SemesterProgressCardProps {
  householdCircumstances?: HouseholdCircumstances;
  onUpdateHouseholdCircumstances?: (updated: HouseholdCircumstances) => void;
  onAddPlannerTask?: (taskTitle: string) => void;
  onOpenPermissionSlip?: (permissionText: string) => void;
  onOpenFocusForStudy?: (assignment?: SchoolAssignment) => void;
  isNightActive?: boolean;
  compactMode?: boolean; // For Home screen widget
}

const FORMAT_OPTIONS: { id: SemesterProgressFormat; label: string; icon: string }[] = [
  { id: 'bar', label: 'Bar', icon: '📊' },
  { id: 'ring', label: 'Ring', icon: '⭕' },
  { id: 'days', label: 'Days', icon: '📅' },
  { id: 'weeks', label: 'Weeks', icon: '🗓️' },
];

export default function SemesterProgressCard({
  householdCircumstances,
  onUpdateHouseholdCircumstances,
  onAddPlannerTask,
  onOpenPermissionSlip,
  onOpenFocusForStudy,
  isNightActive = false,
  compactMode = false,
}: SemesterProgressCardProps) {
  const info = getSemesterProgressInfo(householdCircumstances);

  // Check-in state
  const isCheckInDue = isMidSemesterCheckInDue(householdCircumstances);
  const [showCheckInModal, setShowCheckInModal] = useState<boolean>(false);
  const [checkInStatus, setCheckInStatus] = useState<'on_track' | 'falling_behind' | 'overwhelmed' | null>(null);
  const [checkInFeedback, setCheckInFeedback] = useState<string | null>(null);

  if (!info) return null;

  const currentFormat: SemesterProgressFormat = householdCircumstances?.school?.progressFormat || 'bar';

  const handleSetFormat = (fmt: SemesterProgressFormat) => {
    if (!householdCircumstances || !onUpdateHouseholdCircumstances) return;
    const existingSchool = householdCircumstances.school || { inSchool: true };
    onUpdateHouseholdCircumstances({
      ...householdCircumstances,
      school: {
        ...existingSchool,
        progressFormat: fmt,
      },
    });
  };

  const handleRecordCheckIn = (status: 'on_track' | 'falling_behind' | 'overwhelmed') => {
    setCheckInStatus(status);
    const todayStr = new Date().toISOString().split('T')[0];

    if (householdCircumstances && onUpdateHouseholdCircumstances) {
      const existingSchool = householdCircumstances.school || { inSchool: true };
      onUpdateHouseholdCircumstances({
        ...householdCircumstances,
        school: {
          ...existingSchool,
          lastMidSemesterCheckInDate: todayStr,
          lastMidSemesterCheckInStatus: status,
        },
      });
    }

    if (status === 'on_track') {
      setCheckInFeedback('🌿 Glad to hear! Keep riding that steady momentum.');
    }
  };

  const handleDismissCheckIn = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (householdCircumstances && onUpdateHouseholdCircumstances) {
      const existingSchool = householdCircumstances.school || { inSchool: true };
      onUpdateHouseholdCircumstances({
        ...householdCircumstances,
        school: {
          ...existingSchool,
          lastMidSemesterCheckInDate: todayStr,
        },
      });
    }
    setShowCheckInModal(false);
    setCheckInStatus(null);
    setCheckInFeedback(null);
  };

  // Find nearest incomplete assignment if any
  const assignments = householdCircumstances?.school?.assignments || [];
  const nearestAssignment = assignments.find((a) => a.status !== 'completed');

  return (
    <div className="space-y-3" id="semester-progress-card">
      {/* Main Single Semester Progress Display Container */}
      <div className={`p-4 sm:p-5 rounded-3xl border space-y-4 ${
        isNightActive ? 'bg-[#1c1210] border-[#3a2825]' : 'bg-[var(--color-surface-card,#F4F6F6)] border-[var(--color-surface-outline-border,#94B6C3)] text-[var(--color-text-heading,#0D2B45)]'
      }`}>
        {/* Top Header & Single Format Selector Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-[#5A7D9A]/15 text-[#5A7D9A] text-[var(--color-accent-action,#5A7D9A)]">
              <GraduationCap size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-xs sm:text-sm text-[#2c3e2b] dark:text-[#f4e2c6] tracking-tight">
                {info.semesterName} Arc
              </h3>
              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                {info.startDate} to {info.endDate}
              </p>
            </div>
          </div>

          {/* Format Selector Pills (Ring / Bar / Days / Weeks) */}
          {!compactMode && (
            <div className="flex items-center gap-1 p-1 bg-[#fbfaf5] dark:bg-[#251816] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] self-start sm:self-auto">
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSetFormat(opt.id)}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    currentFormat === opt.id
                      ? 'bg-white dark:bg-[#34211e] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                      : 'text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6]'
                  }`}
                >
                  <span>{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* SINGLE SELECTED FORMAT DISPLAY (Only 1 format shown at a time) */}
        <div className="pt-1">
          {/* FORMAT 1: Percentage Bar */}
          {currentFormat === 'bar' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                <span>{info.percentComplete}% of Semester Completed</span>
                <span className="text-[#5A7D9A] text-[var(--color-accent-action,#5A7D9A)] font-bold">Week {info.currentWeek} of {info.totalWeeks}</span>
              </div>
              <div className="semester-progress-track w-full h-3 rounded-full bg-[#94B6C3] bg-[var(--color-surface-outline-border,#94B6C3)] overflow-hidden border border-[#94B6C3]/40">
                <div
                  className="semester-progress-fill h-full bg-[#5A7D9A] bg-[var(--color-accent-action,#5A7D9A)] transition-all duration-500 rounded-full"
                  style={{ width: `${info.percentComplete}%` }}
                />
              </div>
              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284] italic">
                🌿 Neutral timeline snapshot: {info.daysElapsed} days elapsed • {info.daysRemaining} days remaining.
              </p>
            </div>
          )}

          {/* FORMAT 2: Percentage Ring Wheel */}
          {currentFormat === 'ring' && (
            <div className="flex items-center gap-4 py-1">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[#94B6C3] text-[var(--color-surface-outline-border,#94B6C3)]"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#5A7D9A] text-[var(--color-accent-action,#5A7D9A)] transition-all duration-500"
                    strokeDasharray={`${info.percentComplete}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                  {info.percentComplete}%
                </div>
              </div>
              <div className="space-y-1 text-xs">
                <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                  {info.percentComplete}% Semester Progress
                </div>
                <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                  Week {info.currentWeek} of {info.totalWeeks} ({info.weeksRemaining} weeks left in term)
                </p>
              </div>
            </div>
          )}

          {/* FORMAT 3: Days Remaining */}
          {currentFormat === 'days' && (
            <div className="p-3 bg-[#fbfaf5] dark:bg-[#251816] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ba88f]">Days Remaining</span>
                <div className="text-base font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                  {info.daysRemaining} Days Remaining
                </div>
              </div>
              <div className="text-right text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                <span>{info.daysElapsed} days elapsed</span>
                <span className="block font-semibold text-[#8ba88f]">{info.percentComplete}% complete</span>
              </div>
            </div>
          )}

          {/* FORMAT 4: Weeks Remaining */}
          {currentFormat === 'weeks' && (
            <div className="p-3 bg-[#fbfaf5] dark:bg-[#251816] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ba88f]">Semester Arc</span>
                <div className="text-base font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                  Week {info.currentWeek} of {info.totalWeeks}
                </div>
              </div>
              <div className="text-right text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                <span className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">{info.weeksRemaining} Weeks Left</span>
                <span className="block text-[10px]">{info.percentComplete}% through term</span>
              </div>
            </div>
          )}
        </div>

        {/* Mid-Semester Nudge Trigger Bar */}
        {info.isActive && (
          <div className="pt-2 border-t border-[var(--color-surface-outline-border,#94B6C3)]/30 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-[var(--color-text-body,#0D2B45)] text-[11px]">
              <Sparkles size={13} className="text-[#5A7D9A] text-[var(--color-accent-action,#5A7D9A)]" />
              <span>Mid-Semester Presence Check</span>
            </div>

            <button
              type="button"
              onClick={() => setShowCheckInModal(true)}
              className="px-3 py-1.5 rounded-xl bg-[#5A7D9A] hover:bg-[#4a6b88] bg-[var(--color-accent-action,#5A7D9A)] hover:bg-[var(--color-accent-action-hover,#4a6b88)] text-[#F4F6F6] text-[var(--color-accent-action-text,#F4F6F6)] font-bold text-[10px] transition-all cursor-pointer flex items-center gap-1 shadow-3xs"
            >
              <span>Weekly Check-In (Week {info.currentWeek})</span>
              <ChevronRight size={11} className="text-[#F4F6F6] text-[var(--color-accent-action-text,#F4F6F6)]" />
            </button>
          </div>
        )}
      </div>

      {/* Mid-Semester Weekly Check-In Interactive Modal/Drawer */}
      <AnimatePresence>
        {(showCheckInModal || (isCheckInDue && !compactMode)) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 sm:p-5 rounded-3xl border space-y-3.5 ${
              isNightActive ? 'bg-[#221614] border-[#3e2a26]' : 'bg-[#f3f7f4] border-[#d3e3d6]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-[#8ba88f]/20 text-[#8ba88f]">
                  <Heart size={15} />
                </div>
                <h4 className="font-extrabold text-xs sm:text-sm text-[#2c3e2b] dark:text-[#f4e2c6]">
                  Mid-Semester Presence Check
                </h4>
              </div>

              <button
                type="button"
                onClick={handleDismissCheckIn}
                className="text-[10px] font-bold text-[#7e8c7d] hover:underline cursor-pointer"
              >
                Skip for now
              </button>
            </div>

            <p className="text-xs text-[#2c3e2b] dark:text-[#f4e2c6] font-medium leading-relaxed">
              🌿 You're in <span className="font-bold">Week {info.currentWeek} of {info.totalWeeks}</span> of {info.semesterName}. The middle stretch is where focus often shifts. How are things going?
            </p>

            {/* Tap Options */}
            {!checkInStatus ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                <button
                  type="button"
                  onClick={() => handleRecordCheckIn('on_track')}
                  className="p-3 rounded-2xl bg-white dark:bg-[#1a110f] border border-[#edeae1] dark:border-[#3a2825] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all"
                >
                  <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>On track</span>
                  </div>
                  <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                    Feeling steady with current pace.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleRecordCheckIn('falling_behind')}
                  className="p-3 rounded-2xl bg-white dark:bg-[#1a110f] border border-[#edeae1] dark:border-[#3a2825] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all"
                >
                  <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>Falling behind</span>
                  </div>
                  <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                    Deadlines building up or unstarted tasks.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleRecordCheckIn('overwhelmed')}
                  className="p-3 rounded-2xl bg-white dark:bg-[#1a110f] border border-[#edeae1] dark:border-[#3a2825] hover:border-[#8ba88f] text-left space-y-1 cursor-pointer transition-all"
                >
                  <div className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span>Overwhelmed</span>
                  </div>
                  <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                    Task volume feels too large or stressful.
                  </p>
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                {checkInFeedback && (
                  <p className="text-xs text-[#2c3e2b] dark:text-[#f4e2c6] font-bold">
                    {checkInFeedback}
                  </p>
                )}

                {(checkInStatus === 'falling_behind' || checkInStatus === 'overwhelmed') && (
                  <div className="p-3 bg-white dark:bg-[#1a110f] rounded-2xl border border-[#d3e3d6] dark:border-[#3a2825] space-y-2.5 text-xs">
                    <p className="text-[11px] text-[#5a6a59] dark:text-[#e3ccb8] italic">
                      🌿 "Mid-semester anxiety is about task size feeling bigger than it is. Let's make it small together."
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {nearestAssignment && (
                        <button
                          type="button"
                          onClick={() => {
                            const stepText = `Open document & type title for ${nearestAssignment.title}`;
                            onAddPlannerTask?.(stepText);
                            handleDismissCheckIn();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#5A7D9A] hover:bg-[#4a6b88] bg-[var(--color-accent-action,#5A7D9A)] hover:bg-[var(--color-accent-action-hover,#4a6b88)] text-[#F4F6F6] text-[var(--color-accent-action-text,#F4F6F6)] font-bold text-[10px] cursor-pointer flex items-center gap-1 shadow-3xs"
                        >
                          <FileText size={12} />
                          <span>Add 5-min step for "{nearestAssignment.title}"</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          handleDismissCheckIn();
                          onOpenFocusForStudy?.(nearestAssignment);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-base,#F4F6F6)] border border-[var(--color-surface-outline-border,#94B6C3)] text-[var(--color-text-heading,#0D2B45)] font-bold text-[10px] cursor-pointer hover:bg-[var(--color-surface-outline-border,#94B6C3)]/20 flex items-center gap-1 shadow-3xs"
                      >
                        <GraduationCap size={12} />
                        <span>Launch 5-Min Study Focus</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleDismissCheckIn();
                          onOpenPermissionSlip?.("Permission to catch up messy without judging past days.");
                        }}
                        className="px-3 py-1.5 rounded-xl border border-[var(--color-surface-outline-border,#94B6C3)] bg-[var(--color-surface-card,#F4F6F6)] text-[var(--color-text-heading,#0D2B45)] font-bold text-[10px] cursor-pointer flex items-center gap-1 shadow-3xs"
                      >
                        <Ticket size={12} />
                        <span>Get Catch-Up Permission Slip</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleDismissCheckIn}
                    className="px-3 py-1 rounded-xl bg-[#5A7D9A] hover:bg-[#4a6b88] bg-[var(--color-accent-action,#5A7D9A)] hover:bg-[var(--color-accent-action-hover,#4a6b88)] text-[#F4F6F6] text-[var(--color-accent-action-text,#F4F6F6)] text-[10px] font-bold cursor-pointer shadow-3xs"
                  >
                    Got it
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
