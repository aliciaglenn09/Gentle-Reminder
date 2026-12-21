import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  Plus, 
  Check, 
  Trash2, 
  Edit3, 
  User, 
  Users, 
  Baby, 
  Heart, 
  Clock, 
  Sparkles, 
  ChevronRight, 
  X,
  Stethoscope,
  Smile,
  ShieldCheck
} from 'lucide-react';
import { 
  AppointmentItem, 
  AppointmentTarget, 
  HouseholdCircumstances, 
  HouseholdReferenceInfo 
} from '../types';

interface AppointmentReminderModuleProps {
  householdReferenceInfo: HouseholdReferenceInfo;
  onUpdateHouseholdReferenceInfo: (info: HouseholdReferenceInfo) => void;
  householdCircumstances?: HouseholdCircumstances;
  onUpdateHouseholdCircumstances?: (circumstances: HouseholdCircumstances) => void;
  isNightActive?: boolean;
}

export const RECURRENCE_OPTIONS = [
  { value: 'months_1', label: 'Monthly', months: 1 },
  { value: 'months_2', label: 'Every 2 months', months: 2 },
  { value: 'months_3', label: 'Every 3 months', months: 3 },
  { value: 'months_6', label: 'Every 6 months', months: 6 },
  { value: 'yearly', label: 'Yearly', months: 12 },
  { value: 'years_2', label: 'Every 2 years', months: 24 },
  { value: 'as_needed', label: 'As needed', months: 0 },
];

export interface SuggestedAppointment {
  id: string;
  target: AppointmentTarget;
  title: string;
  intervalValue: string;
  intervalLabel: string;
  description: string;
}

export const SUGGESTED_APPOINTMENTS: Record<AppointmentTarget, SuggestedAppointment[]> = {
  me: [
    { id: 'me-physical', target: 'me', title: 'Annual Physical', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Routine preventive wellness exam with PCP' },
    { id: 'me-dental', target: 'me', title: 'Dental Cleaning & Exam', intervalValue: 'months_6', intervalLabel: 'Every 6 months', description: 'Regular cleaning, x-rays, and cavity check' },
    { id: 'me-eye', target: 'me', title: 'Eye Exam', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Vision check and prescription update' },
    { id: 'me-derm', target: 'me', title: 'Dermatology Skin Check', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Full body mole and skin health checkup' },
    { id: 'me-gyn', target: 'me', title: 'Gynecology / Well-Woman', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Annual reproductive health checkup' },
    { id: 'me-therapy', target: 'me', title: 'Therapy / Psychiatry Check-in', intervalValue: 'months_3', intervalLabel: 'Every 3 months', description: 'Mental health and medication review' },
  ],
  partner: [
    { id: 'partner-physical', target: 'partner', title: 'Annual Physical', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Routine preventive wellness exam' },
    { id: 'partner-dental', target: 'partner', title: 'Dental Cleaning & Exam', intervalValue: 'months_6', intervalLabel: 'Every 6 months', description: 'Teeth cleaning and oral health check' },
    { id: 'partner-eye', target: 'partner', title: 'Eye Exam', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Vision check and prescription' },
    { id: 'partner-derm', target: 'partner', title: 'Dermatology Skin Check', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Annual skin cancer screening' },
    { id: 'partner-therapy', target: 'partner', title: 'Therapy Check-in', intervalValue: 'months_3', intervalLabel: 'Every 3 months', description: 'Mental health checkup' },
  ],
  child: [
    { id: 'child-pediatrician', target: 'child', title: 'Pediatrician Well-Visit', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Growth, development, and preventive check' },
    { id: 'child-dental', target: 'child', title: 'Pediatric Dental Checkup', intervalValue: 'months_6', intervalLabel: 'Every 6 months', description: 'Teeth cleaning and fluoride check' },
    { id: 'child-vision', target: 'child', title: 'Vision Screening', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'School vision check' },
    { id: 'child-vaccine', target: 'child', title: 'Vaccination & Booster Check', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Flu shot & school immunization record' },
  ],
  pet: [
    { id: 'pet-vet', target: 'pet', title: 'Vet Wellness Checkup', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Annual physical exam & core vaccines' },
    { id: 'pet-dental', target: 'pet', title: 'Pet Dental Cleaning', intervalValue: 'yearly', intervalLabel: 'Yearly', description: 'Tartar check and dental scaling' },
    { id: 'pet-grooming', target: 'pet', title: 'Grooming Session', intervalValue: 'months_2', intervalLabel: 'Every 2 months', description: 'Nail trim, coat wash & ear cleaning' },
    { id: 'pet-preventative', target: 'pet', title: 'Flea, Tick & Heartworm Check', intervalValue: 'months_1', intervalLabel: 'Monthly', description: 'Preventative dose & prescription check' },
    { id: 'pet-senior', target: 'pet', title: 'Senior Vet Health Panel', intervalValue: 'months_6', intervalLabel: 'Every 6 months', description: 'Bloodwork and joint mobility check for older pets' },
  ],
};

export function calculateNextDueDate(lastDateStr: string, intervalValue: string): string {
  if (!lastDateStr) return '';
  const last = new Date(lastDateStr);
  if (isNaN(last.getTime())) return '';

  const opt = RECURRENCE_OPTIONS.find(o => o.value === intervalValue);
  const monthsToAdd = opt ? opt.months : 12;

  if (monthsToAdd === 0) return ''; // as_needed

  const next = new Date(last);
  next.setMonth(next.getMonth() + monthsToAdd);
  return next.toISOString().split('T')[0];
}

export function formatFriendlyDate(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getDaysRemainingText(dateStr?: string): { text: string; isOverdue: boolean } {
  if (!dateStr) return { text: '', isOverdue: false };
  const target = new Date(dateStr);
  if (isNaN(target.getTime())) return { text: '', isOverdue: false };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);

  const diffMs = target.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    return { text: `Overdue by ${abs} ${abs === 1 ? 'day' : 'days'}`, isOverdue: true };
  } else if (diffDays === 0) {
    return { text: 'Due today', isOverdue: false };
  } else if (diffDays === 1) {
    return { text: 'Due tomorrow', isOverdue: false };
  } else {
    return { text: `Due in ${diffDays} days`, isOverdue: false };
  }
}

export default function AppointmentReminderModule({
  householdReferenceInfo,
  onUpdateHouseholdReferenceInfo,
  householdCircumstances,
  onUpdateHouseholdCircumstances,
  isNightActive = false,
}: AppointmentReminderModuleProps) {
  const [selectedTarget, setSelectedTarget] = useState<AppointmentTarget>('me');
  const [filterTarget, setFilterTarget] = useState<string>('all');
  const [isAddingCustom, setIsAddingCustom] = useState<boolean>(false);
  const [editingAppt, setEditingAppt] = useState<AppointmentItem | null>(null);

  // Form State
  const [formForWho, setFormForWho] = useState<AppointmentTarget>('me');
  const [formPersonName, setFormPersonName] = useState<string>('Me');
  const [formType, setFormType] = useState<string>('');
  const [formInterval, setFormInterval] = useState<string>('yearly');
  const [formLastDate, setFormLastDate] = useState<string>('');
  const [formNextDueDate, setFormNextDueDate] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');

  // Inline member name editor
  const [editingMemberCategory, setEditingMemberCategory] = useState<'partner' | 'child' | 'pet' | null>(null);
  const [newMemberNameInput, setNewMemberNameInput] = useState<string>('');

  const appointments = householdReferenceInfo.appointments || [];

  // Parse available persons
  const getPersonOptions = (target: AppointmentTarget): { name: string; target: AppointmentTarget }[] => {
    if (target === 'me') {
      return [{ name: 'Me', target: 'me' }];
    }
    if (target === 'partner') {
      const name = householdCircumstances?.partnerName?.trim() || 'Partner';
      return [{ name, target: 'partner' }];
    }
    if (target === 'child') {
      const names = householdCircumstances?.children?.names || [];
      if (names.length > 0) {
        return names.map(n => ({ name: n, target: 'child' }));
      }
      const ages = householdCircumstances?.children?.ages?.trim();
      if (ages) {
        return [{ name: `Child (${ages})`, target: 'child' }];
      }
      return [{ name: 'Child', target: 'child' }];
    }
    if (target === 'pet') {
      const names = householdCircumstances?.pets?.names || [];
      if (names.length > 0) {
        return names.map(n => ({ name: n, target: 'pet' }));
      }
      const species = householdCircumstances?.pets?.species || [];
      if (species.length > 0) {
        return species.map(s => ({
          name: `${s.charAt(0).toUpperCase() + s.slice(1)}`,
          target: 'pet'
        }));
      }
      return [{ name: 'Pet', target: 'pet' }];
    }
    return [{ name: 'Me', target: 'me' }];
  };

  const handleSelectSuggested = (sug: SuggestedAppointment) => {
    const persons = getPersonOptions(sug.target);
    const personName = persons[0]?.name || 'Me';
    
    setFormForWho(sug.target);
    setFormPersonName(personName);
    setFormType(sug.title);
    setFormInterval(sug.intervalValue);
    setFormLastDate('');
    setFormNextDueDate('');
    setFormNotes(sug.description);
    setIsAddingCustom(true);
    setEditingAppt(null);
  };

  const handleLastDateChange = (dateVal: string) => {
    setFormLastDate(dateVal);
    if (dateVal && formInterval) {
      const computedNext = calculateNextDueDate(dateVal, formInterval);
      if (computedNext) {
        setFormNextDueDate(computedNext);
      }
    }
  };

  const handleIntervalChange = (intVal: string) => {
    setFormInterval(intVal);
    if (formLastDate) {
      const computedNext = calculateNextDueDate(formLastDate, intVal);
      if (computedNext) {
        setFormNextDueDate(computedNext);
      }
    }
  };

  const handleSaveAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formType.trim()) return;

    const opt = RECURRENCE_OPTIONS.find(o => o.value === formInterval);
    const recurrenceLabel = opt ? opt.label : 'Yearly';

    if (editingAppt) {
      const updated = appointments.map(a => 
        a.id === editingAppt.id 
          ? {
              ...a,
              forWho: formForWho,
              personName: formPersonName,
              appointmentType: formType.trim(),
              recurrenceInterval: formInterval,
              recurrenceLabel,
              lastDate: formLastDate || undefined,
              nextDueDate: formNextDueDate || undefined,
              notes: formNotes.trim() || undefined,
            }
          : a
      );
      onUpdateHouseholdReferenceInfo({ ...householdReferenceInfo, appointments: updated });
    } else {
      const newAppt: AppointmentItem = {
        id: `appt-${Date.now()}`,
        forWho: formForWho,
        personName: formPersonName,
        appointmentType: formType.trim(),
        recurrenceInterval: formInterval,
        recurrenceLabel,
        lastDate: formLastDate || undefined,
        nextDueDate: formNextDueDate || undefined,
        notes: formNotes.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      onUpdateHouseholdReferenceInfo({ ...householdReferenceInfo, appointments: [...appointments, newAppt] });
    }

    setIsAddingCustom(false);
    setEditingAppt(null);
    resetForm();
  };

  const resetForm = () => {
    setFormType('');
    setFormLastDate('');
    setFormNextDueDate('');
    setFormNotes('');
  };

  const handleMarkDoneToday = (appt: AppointmentItem) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const nextDue = calculateNextDueDate(todayStr, appt.recurrenceInterval);

    const updated = appointments.map(a => 
      a.id === appt.id 
        ? {
            ...a,
            lastDate: todayStr,
            nextDueDate: nextDue || a.nextDueDate,
            isCompleted: false,
          }
        : a
    );
    onUpdateHouseholdReferenceInfo({ ...householdReferenceInfo, appointments: updated });
  };

  const handleDeleteAppt = (id: string) => {
    const updated = appointments.filter(a => a.id !== id);
    onUpdateHouseholdReferenceInfo({ ...householdReferenceInfo, appointments: updated });
  };

  const handleStartEdit = (appt: AppointmentItem) => {
    setEditingAppt(appt);
    setFormForWho(appt.forWho);
    setFormPersonName(appt.personName);
    setFormType(appt.appointmentType);
    setFormInterval(appt.recurrenceInterval);
    setFormLastDate(appt.lastDate || '');
    setFormNextDueDate(appt.nextDueDate || '');
    setFormNotes(appt.notes || '');
    setIsAddingCustom(true);
  };

  const handleAddMemberName = (category: 'partner' | 'child' | 'pet') => {
    if (!newMemberNameInput.trim() || !onUpdateHouseholdCircumstances || !householdCircumstances) return;
    const cleanName = newMemberNameInput.trim();

    const curr = { ...householdCircumstances };
    if (category === 'partner') {
      curr.partnerName = cleanName;
      curr.hasSpouseOrPartner = true;
    } else if (category === 'child') {
      const prevNames = curr.children?.names || [];
      curr.children = {
        hasChildren: true,
        ages: curr.children?.ages,
        names: Array.from(new Set([...prevNames, cleanName]))
      };
    } else if (category === 'pet') {
      const prevNames = curr.pets?.names || [];
      curr.pets = {
        hasPets: true,
        species: curr.pets?.species || ['dog'],
        names: Array.from(new Set([...prevNames, cleanName]))
      };
    }

    onUpdateHouseholdCircumstances(curr);
    setNewMemberNameInput('');
    setEditingMemberCategory(null);
  };

  // Filter appointments for display
  const filteredAppointments = appointments.filter(a => {
    if (filterTarget === 'all') return true;
    return a.forWho === filterTarget;
  });

  return (
    <div className={`p-5 rounded-3xl border space-y-6 ${
      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
    }`} id="appointment-reminder-module">
      
      {/* Module Title & Banner */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed pb-4 ${
        isNightActive ? 'border-[#3a2825]' : 'border-[#edeae1]'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calendar className="text-[#8ba88f]" size={20} />
            <h3 className="font-extrabold text-base tracking-tight">Appointment Reminders & Check-ins</h3>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
              isNightActive ? 'bg-[#281a17] text-[#e6855e]' : 'bg-[#e6ede8] text-[#58735c]'
            }`}>
              Opt-in Module
            </span>
          </div>
          <p className="text-xs opacity-80 leading-relaxed">
            Keep track of recurring medical, dental, vision, pediatric, and vet checkups for everyone in your household.
          </p>
        </div>

        <button
          onClick={() => {
            setIsAddingCustom(true);
            setEditingAppt(null);
            setFormForWho(selectedTarget);
            const persons = getPersonOptions(selectedTarget);
            setFormPersonName(persons[0]?.name || 'Me');
            resetForm();
          }}
          className="px-3.5 py-2 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-bold transition-all cursor-pointer shadow-3xs flex items-center justify-center gap-1.5 shrink-0"
        >
          <Plus size={14} />
          <span>Add Custom Appointment</span>
        </button>
      </div>

      {/* WHO IS THIS FOR? Selector Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className={`text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 ${
            isNightActive ? 'text-[#a89284]' : 'text-[#58735c]'
          }`}>
            <Users size={14} />
            <span>Who is this for?</span>
          </label>
          <span className="text-[11px] opacity-70">Pulls directly from Household & Life</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { key: 'me', label: 'Me', icon: User },
            { 
              key: 'partner', 
              label: householdCircumstances?.partnerName ? `Partner (${householdCircumstances.partnerName})` : 'Partner', 
              icon: Users 
            },
            { 
              key: 'child', 
              label: householdCircumstances?.children?.names?.length 
                ? `Children (${householdCircumstances.children.names.join(', ')})` 
                : 'Child', 
              icon: Baby 
            },
            { 
              key: 'pet', 
              label: householdCircumstances?.pets?.names?.length 
                ? `Pets (${householdCircumstances.pets.names.join(', ')})` 
                : 'Pet', 
              icon: Heart 
            },
          ].map((item) => {
            const IconComp = item.icon;
            const isSelected = selectedTarget === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSelectedTarget(item.key as AppointmentTarget)}
                className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? (isNightActive 
                        ? 'bg-[#281a17] border-[#8ba88f] text-[#f4e2c6] shadow-3xs' 
                        : 'bg-[#e6ede8] border-[#8ba88f] text-[#2c3e2b] shadow-3xs font-extrabold')
                    : (isNightActive 
                        ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8] hover:border-[#5a3e38]' 
                        : 'bg-white border-[#edeae1] text-[#2c3e2b] hover:border-[#dcd5c5] hover:bg-[#faf8f5] shadow-3xs')
                }`}
                id={`btn-target-${item.key}`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <IconComp size={16} className={isSelected ? 'text-[#8ba88f]' : 'text-[#7e8c7d]'} />
                  {isSelected && <Check size={14} className="text-[#8ba88f]" />}
                </div>
                <span className={`text-xs truncate ${isSelected ? 'font-extrabold' : 'font-semibold text-[#2c3e2b]'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Member Name Adder if Partner/Child/Pet missing custom names */}
        {selectedTarget !== 'me' && (
          <div className={`p-3 rounded-2xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
            isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#f8f6f0] border-[#edeae1]'
          }`}>
            <span className="font-medium opacity-80">
              {selectedTarget === 'partner' && `Partner Name: ${householdCircumstances?.partnerName || 'Not specified'}`}
              {selectedTarget === 'child' && `Children Names: ${householdCircumstances?.children?.names?.join(', ') || 'Not specified'}`}
              {selectedTarget === 'pet' && `Pet Names: ${householdCircumstances?.pets?.names?.join(', ') || 'Not specified'}`}
            </span>

            {editingMemberCategory === selectedTarget ? (
              <div className="flex items-center gap-2 w-full sm:w-auto mt-1 sm:mt-0">
                <input
                  type="text"
                  value={newMemberNameInput}
                  onChange={(e) => setNewMemberNameInput(e.target.value)}
                  placeholder={`e.g. ${selectedTarget === 'partner' ? 'Alex' : selectedTarget === 'child' ? 'Leo' : 'Max (Dog)'}`}
                  className={`px-2.5 py-1 rounded-lg border text-xs focus:outline-hidden ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
                <button
                  onClick={() => handleAddMemberName(selectedTarget as any)}
                  className="px-2.5 py-1 rounded-lg bg-[#8ba88f] text-white font-bold cursor-pointer"
                >
                  Save Name
                </button>
                <button
                  onClick={() => setEditingMemberCategory(null)}
                  className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEditingMemberCategory(selectedTarget as any)}
                className="text-xs font-bold text-[#8ba88f] hover:underline cursor-pointer flex items-center gap-1"
              >
                <Edit3 size={12} />
                <span>+ Set Member Name</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* SUGGESTED APPOINTMENT TYPES (Tap-to-Add, Never Assumed) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h4 className={`text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 ${
            isNightActive ? 'text-[#a89284]' : 'text-[#58735c]'
          }`}>
            <Sparkles size={14} />
            <span>Suggested Appointments for {selectedTarget === 'me' ? 'Self' : selectedTarget.charAt(0).toUpperCase() + selectedTarget.slice(1)} (Tap to Add)</span>
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {SUGGESTED_APPOINTMENTS[selectedTarget].map((sug) => {
            const isAlreadyAdded = appointments.some(
              a => a.forWho === sug.target && a.appointmentType.toLowerCase() === sug.title.toLowerCase()
            );

            return (
              <motion.button
                key={sug.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                disabled={isAlreadyAdded}
                onClick={() => handleSelectSuggested(sug)}
                className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between h-full transition-all cursor-pointer ${
                  isAlreadyAdded
                    ? (isNightActive 
                        ? 'opacity-50 bg-[#1a1210] border-dashed border-[#3a2825] cursor-not-allowed' 
                        : 'opacity-50 bg-gray-50 border-dashed border-gray-300 cursor-not-allowed')
                    : isNightActive
                    ? 'bg-[#221614] border-[#3a2825] hover:border-[#8ba88f]'
                    : 'bg-[#fbfaf5] border-[#f1ede4] hover:border-[#8ba88f] hover:bg-white shadow-3xs'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="font-extrabold text-xs leading-snug">{sug.title}</h5>
                    {isAlreadyAdded ? (
                      <span className="text-[10px] font-extrabold text-[#8ba88f] flex items-center gap-1 shrink-0">
                        <Check size={12} /> Added
                      </span>
                    ) : (
                      <span className="p-1 rounded-lg bg-[#8ba88f]/15 text-[#8ba88f] shrink-0">
                        <Plus size={12} />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] opacity-75 leading-normal line-clamp-2">{sug.description}</p>
                </div>

                <div className={`mt-3 pt-2 border-t border-dashed flex items-center justify-between text-[10px] font-bold ${
                  isNightActive ? 'border-[#3a2825] text-[#a89284]' : 'border-[#edeae1] text-[#58735c]'
                }`}>
                  <span>Interval: {sug.intervalLabel}</span>
                  <ChevronRight size={12} />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* EDIT / CREATE APPOINTMENT MODAL / DRAWER */}
      <AnimatePresence>
        {isAddingCustom && (
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onSubmit={handleSaveAppointment}
            className={`p-4 rounded-2xl border space-y-4 ${
              isNightActive ? 'bg-[#120a08] border-[#3a2825]' : 'bg-[#f8f6f0] border-[#e2dcce]'
            }`}
          >
            <div className={`flex items-center justify-between border-b border-dashed pb-2 ${
              isNightActive ? 'border-[#3a2825]' : 'border-[#edeae1]'
            }`}>
              <h4 className="font-extrabold text-xs flex items-center gap-1.5">
                <Stethoscope size={15} className="text-[#8ba88f]" />
                <span>{editingAppt ? 'Edit Appointment' : 'Add Appointment Reminder'}</span>
              </h4>
              <button
                type="button"
                onClick={() => { setIsAddingCustom(false); setEditingAppt(null); }}
                className={`p-1 rounded-lg cursor-pointer ${
                  isNightActive ? 'hover:bg-[#281a17] text-gray-400' : 'hover:bg-gray-200 text-gray-500'
                }`}
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Who is this for?</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={formForWho}
                    onChange={(e) => {
                      const w = e.target.value as AppointmentTarget;
                      setFormForWho(w);
                      const opts = getPersonOptions(w);
                      setFormPersonName(opts[0]?.name || 'Me');
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs focus:outline-hidden ${
                      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                    }`}
                  >
                    <option value="me">Me</option>
                    <option value="partner">Partner</option>
                    <option value="child">Child</option>
                    <option value="pet">Pet</option>
                  </select>

                  <input
                    type="text"
                    value={formPersonName}
                    onChange={(e) => setFormPersonName(e.target.value)}
                    placeholder="Specific Name (e.g. Leo)"
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs focus:outline-hidden font-medium ${
                      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Appointment Type / Name *</label>
                <input
                  type="text"
                  required
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                  placeholder="e.g. Dental Cleaning, Vet Checkup"
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs focus:outline-hidden font-medium ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Recurrence Interval</label>
                <select
                  value={formInterval}
                  onChange={(e) => handleIntervalChange(e.target.value)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs focus:outline-hidden ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                >
                  {RECURRENCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Last Appointment Date (Optional)</label>
                <input
                  type="date"
                  value={formLastDate}
                  onChange={(e) => handleLastDateChange(e.target.value)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs focus:outline-hidden ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Next Scheduled / Due Date</label>
                <input
                  type="date"
                  value={formNextDueDate}
                  onChange={(e) => setFormNextDueDate(e.target.value)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs focus:outline-hidden ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Doctor / Location / Notes (Optional)</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Dr. Smith at Main Dental Clinic"
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs focus:outline-hidden ${
                    isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-white' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => { setIsAddingCustom(false); setEditingAppt(null); }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  isNightActive ? 'text-gray-300 border-[#3a2825]' : 'text-gray-600 border-[#edeae1]'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-extrabold cursor-pointer transition-all shadow-3xs"
              >
                {editingAppt ? 'Save Changes' : 'Save Appointment'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* APPOINTMENTS LIST */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <h4 className={`text-xs font-extrabold uppercase tracking-wider ${
              isNightActive ? 'text-[#a89284]' : 'text-[#58735c]'
            }`}>
              Your Scheduled & Tracked Appointments
            </h4>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              isNightActive ? 'bg-[#281a17] text-[#a89284]' : 'bg-[#8ba88f]/20 text-[#58735c]'
            }`}>
              {filteredAppointments.length}
            </span>
          </div>

          {/* Filter Bar - Matching light pill style and horizontally scrollable */}
          <div className={`flex p-1 rounded-full gap-1 overflow-x-auto no-scrollbar transition-colors max-w-full ${
            isNightActive ? 'bg-[#281a17]' : 'bg-[#f1ede4]'
          }`} id="appointment-filter-row">
            {[
              { value: 'all', label: 'All' },
              { value: 'me', label: 'Me' },
              { 
                value: 'partner', 
                label: householdCircumstances?.partnerName ? `Partner (${householdCircumstances.partnerName})` : 'Partner' 
              },
              { 
                value: 'child', 
                label: householdCircumstances?.children?.names?.length 
                  ? `Child (${householdCircumstances.children.names[0]})` 
                  : 'Child' 
              },
              { 
                value: 'pet', 
                label: householdCircumstances?.pets?.names?.length 
                  ? `Pet (${householdCircumstances.pets.names[0]})` 
                  : 'Pet' 
              },
            ].map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilterTarget(f.value)}
                className={`px-3.5 sm:px-4 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center justify-center ${
                  filterTarget === f.value
                    ? (isNightActive ? 'bg-[#1c1210] text-[#f4e2c6] shadow-3xs' : 'bg-white text-[#2c3e2b] shadow-3xs')
                    : (isNightActive ? 'text-[#a89284] hover:text-[#f4e2c6]' : 'text-[#7e8c7d] hover:text-[#2c3e2b]')
                }`}
                id={`tab-appointment-filter-${f.value}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredAppointments.length === 0 ? (
          <div className={`p-8 rounded-2xl border text-center space-y-2 ${
            isNightActive ? 'bg-[#120a08] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#f1ede4]'
          }`}>
            <Calendar size={28} className="mx-auto text-[#aba595] opacity-60" />
            <p className={`text-xs font-extrabold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#58735c]'}`}>
              No appointments tracked yet for this filter.
            </p>
            <p className="text-[11px] text-[#7e8c7d] max-w-sm mx-auto">
              Tap any suggested appointment type above or click "Add Custom Appointment" to set up reminders.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredAppointments.map((appt) => {
              const daysInfo = getDaysRemainingText(appt.nextDueDate);

              return (
                <div
                  key={appt.id}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                    daysInfo.isOverdue
                      ? (isNightActive ? 'border-[#e6855e]/50 bg-[#251715]' : 'border-[#e6855e]/50 bg-[#fff8f5]')
                      : isNightActive
                      ? 'bg-[#120a08] border-[#2d1e1b]'
                      : 'bg-[#fbfaf5] border-[#f1ede4]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full capitalize ${
                        isNightActive ? 'bg-[#281a17] text-[#f4e2c6]' : 'bg-[#8ba88f]/20 text-[#2c3e2b]'
                      }`}>
                        {appt.personName || appt.forWho}
                      </span>
                      <h5 className={`font-extrabold text-xs sm:text-sm ${
                        isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                      }`}>
                        {appt.appointmentType}
                      </h5>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isNightActive ? 'bg-[#2a1d1a] text-gray-300' : 'bg-gray-200 text-gray-700'
                      }`}>
                        {appt.recurrenceLabel}
                      </span>
                    </div>

                    <div className={`flex flex-wrap items-center gap-3 text-[11px] ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                    }`}>
                      {appt.lastDate && (
                        <span className="flex items-center gap-1">
                          <Clock size={11} />
                          <span>Last done: {formatFriendlyDate(appt.lastDate)}</span>
                        </span>
                      )}
                      {appt.nextDueDate && (
                        <span className={`font-semibold flex items-center gap-1 ${
                          daysInfo.isOverdue 
                            ? 'text-[#e6855e] font-extrabold' 
                            : (isNightActive ? 'text-[#e3ccb8]' : 'text-[#58735c]')
                        }`}>
                          <span>Next due: {formatFriendlyDate(appt.nextDueDate)}</span>
                          {daysInfo.text && <span>({daysInfo.text})</span>}
                        </span>
                      )}
                      {appt.notes && (
                        <span className="italic opacity-80 max-w-xs truncate">
                          • {appt.notes}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={`flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-dashed ${
                    isNightActive ? 'border-[#3a2825]' : 'border-[#edeae1]'
                  }`}>
                    <button
                      onClick={() => handleMarkDoneToday(appt)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        isNightActive 
                          ? 'bg-[#281a17] hover:bg-[#8ba88f] text-[#f4e2c6] hover:text-white' 
                          : 'bg-[#8ba88f]/20 hover:bg-[#8ba88f] hover:text-white text-[#2c3e2b]'
                      }`}
                      title="Mark done today and advance next due date"
                    >
                      <Check size={13} />
                      <span>Done Today</span>
                    </button>
                    <button
                      onClick={() => handleStartEdit(appt)}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        isNightActive ? 'hover:bg-[#281a17] text-gray-400' : 'hover:bg-gray-200 text-gray-500'
                      }`}
                      title="Edit"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteAppt(appt.id)}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        isNightActive ? 'hover:bg-[#3a1816] text-red-400' : 'hover:bg-red-100 text-red-500'
                      }`}
                      title="Remove"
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
  );
}
