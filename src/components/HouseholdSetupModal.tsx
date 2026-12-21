import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HouseholdCircumstances, LivingSituation, PetSpecies, SemesterRange, SemesterProgressFormat } from '../types';
import { Home, Car, Baby, Users, Heart, Sparkles, Check, ChevronRight, X, ShieldAlert, GraduationCap, Calendar, Plus, Trash2, Clock } from 'lucide-react';

interface HouseholdSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCircumstances?: HouseholdCircumstances;
  onSaveCircumstances: (circumstances: HouseholdCircumstances) => void;
}

export default function HouseholdSetupModal({
  isOpen,
  onClose,
  currentCircumstances,
  onSaveCircumstances,
}: HouseholdSetupModalProps) {
  // Step 0 = Initial Opt-In prompt
  // Step 1 = Living Situation
  // Step 2 = Vehicles
  // Step 3 = Children
  // Step 4 = Spouse / Partner
  // Step 5 = Pets
  // Step 6 = School Status
  const [step, setStep] = useState<number>(0);

  // Form state
  const [livingSituation, setLivingSituation] = useState<LivingSituation[]>(
    currentCircumstances?.livingSituation || []
  );
  const [hasVehicle, setHasVehicle] = useState<'none' | 'one_or_more' | undefined>(
    currentCircumstances?.hasVehicle
  );
  const [hasChildren, setHasChildren] = useState<boolean>(
    currentCircumstances?.children?.hasChildren || false
  );
  const [childrenAges, setChildrenAges] = useState<string>(
    currentCircumstances?.children?.ages || ''
  );
  const [hasSpouseOrPartner, setHasSpouseOrPartner] = useState<boolean>(
    currentCircumstances?.hasSpouseOrPartner || false
  );
  const [hasPets, setHasPets] = useState<boolean>(
    currentCircumstances?.pets?.hasPets || false
  );
  const [petSpecies, setPetSpecies] = useState<PetSpecies[]>(
    currentCircumstances?.pets?.species || []
  );
  const [inSchool, setInSchool] = useState<boolean>(
    currentCircumstances?.school?.inSchool || false
  );
  const [progressFormat, setProgressFormat] = useState<SemesterProgressFormat>(
    currentCircumstances?.school?.progressFormat || 'bar'
  );
  const [semesters, setSemesters] = useState<SemesterRange[]>(
    currentCircumstances?.school?.semesters || []
  );

  // Form for adding new semester range
  const [newSemName, setNewSemName] = useState<string>('');
  const [newSemStart, setNewSemStart] = useState<string>('');
  const [newSemEnd, setNewSemEnd] = useState<string>('');

  if (!isOpen) return null;

  const handleExitFlow = () => {
    // Exits flow without turning on opted-in if at step 0, or keeping existing if present
    onClose();
    setStep(0);
  };

  const handleOptIn = () => {
    setStep(1);
  };

  const handleToggleLiving = (value: LivingSituation) => {
    setLivingSituation((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const handleTogglePetSpecies = (species: PetSpecies) => {
    setPetSpecies((prev) =>
      prev.includes(species) ? prev.filter((s) => s !== species) : [...prev, species]
    );
  };

  const handleAddSemester = () => {
    if (!newSemStart || !newSemEnd) return;
    const newSem: SemesterRange = {
      id: `sem-${Date.now()}`,
      name: newSemName.trim() || `Semester ${semesters.length + 1}`,
      startDate: newSemStart,
      endDate: newSemEnd,
    };
    setSemesters([...semesters, newSem]);
    setNewSemName('');
    setNewSemStart('');
    setNewSemEnd('');
  };

  const handleRemoveSemester = (id: string) => {
    setSemesters(semesters.filter((s) => s.id !== id));
  };

  const handleFinish = () => {
    const finalCircumstances: HouseholdCircumstances = {
      hasOptedIn: true,
      livingSituation,
      hasVehicle,
      children: {
        hasChildren,
        ages: childrenAges,
      },
      hasSpouseOrPartner,
      pets: {
        hasPets,
        species: petSpecies,
      },
      school: {
        inSchool,
        progressFormat,
        semesters,
        assignments: currentCircumstances?.school?.assignments || [],
        lastMidSemesterCheckInDate: currentCircumstances?.school?.lastMidSemesterCheckInDate,
        lastMidSemesterCheckInStatus: currentCircumstances?.school?.lastMidSemesterCheckInStatus,
      },
    };
    onSaveCircumstances(finalCircumstances);
    onClose();
    setStep(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-lg bg-white dark:bg-[#1c1210] border border-[#f1ede4] dark:border-[#3a2825] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header Bar */}
        <div className="p-5 pb-3 border-b border-[#f1ede4] dark:border-[#2d1e1b] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#e6ede8] dark:bg-[#2d1e1b] text-[#58735c] dark:text-[#e6855e]">
              <Home size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#2c3e2b] dark:text-[#f4e2c6]">
                Household Suggestions
              </h3>
              <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0]">
                {step === 0 ? 'Optional setup' : `Question ${step} of 6 (Skippable)`}
              </p>
            </div>
          </div>

          <button
            onClick={handleExitFlow}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#2d1e1b] text-gray-500 transition-colors cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* STEP 0: OPT-IN PROMPT */}
          {step === 0 && (
            <div className="space-y-4 text-center py-2">
              <div className="w-14 h-14 bg-[#e6ede8] dark:bg-[#2d1e1b] text-[#8ba88f] dark:text-[#e6855e] rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
                <Sparkles size={28} />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                  Personalize Your Chore Canvas?
                </h4>
                <p className="text-xs sm:text-sm text-[#5a6a59] dark:text-[#fceee0] leading-relaxed max-w-sm mx-auto">
                  Want personalized chore suggestions based on your household? You can set this up now or find it anytime in Settings.
                </p>
              </div>

              <div className="pt-3 space-y-2.5 max-w-xs mx-auto">
                <button
                  onClick={handleOptIn}
                  className="w-full py-3 px-4 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Yes, set up suggestions</span>
                  <ChevronRight size={16} />
                </button>

                <button
                  onClick={handleExitFlow}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#edeae1] dark:border-[#523832] hover:bg-gray-50 dark:hover:bg-[#281a17] text-xs font-semibold text-[#7e8c7d] dark:text-[#fceee0] transition-all cursor-pointer"
                >
                  I'll set this up later
                </button>
              </div>
            </div>
          )}

          {/* STEP 1: LIVING SITUATION */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                  <Home size={16} className="text-[#8ba88f]" />
                  What is your living situation?
                </h4>
                <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0]">
                  Select all that apply to tailor yard, building, and supply reminders.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                {[
                  { value: 'house', label: 'House / Single-family home' },
                  { value: 'apartment', label: 'Apartment / Condo' },
                  { value: 'roommates', label: 'Living with roommates' },
                ].map((item) => {
                  const isSelected = livingSituation.includes(item.value as LivingSituation);
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleToggleLiving(item.value as LivingSituation)}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                          : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0] hover:border-[#d6cebf]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${isSelected ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                        {isSelected && <Check size={12} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: VEHICLES */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                  <Car size={16} className="text-[#8ba88f]" />
                  Do you have any vehicles?
                </h4>
                <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0]">
                  Helps suggest oil changes, registration, and tire pressure checks.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                {[
                  { value: 'none', label: 'No vehicles' },
                  { value: 'one_or_more', label: 'One or more vehicles' },
                ].map((item) => {
                  const isSelected = hasVehicle === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setHasVehicle(item.value as 'none' | 'one_or_more')}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                          : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0] hover:border-[#d6cebf]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${isSelected ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                        {isSelected && <Check size={12} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: CHILDREN */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                  <Baby size={16} className="text-[#8ba88f]" />
                  Do you have children in your household?
                </h4>
                <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0]">
                  Helps add gentle parenting & laundry reminders.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => setHasChildren(false)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    !hasChildren
                      ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6]'
                      : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0]'
                  }`}
                >
                  <span>No children in household</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${!hasChildren ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                    {!hasChildren && <Check size={12} />}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setHasChildren(true)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    hasChildren
                      ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6]'
                      : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0]'
                  }`}
                >
                  <span>Has children</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${hasChildren ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                    {hasChildren && <Check size={12} />}
                  </div>
                </button>

                {hasChildren && (
                  <div className="p-3 bg-[#fbfaf5] dark:bg-[#251816] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] space-y-2 mt-2">
                    <label className="text-[11px] font-bold text-[#7e8c7d] dark:text-[#a89284]">
                      Ages or notes (optional):
                    </label>
                    <input
                      type="text"
                      value={childrenAges}
                      onChange={(e) => setChildrenAges(e.target.value)}
                      placeholder="e.g. Toddler & School age"
                      className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-[#1c1210] border border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                    />
                    <p className="text-[10px] text-[#8a8370] dark:text-[#a89284] italic leading-relaxed pt-1 border-t border-[#f1ede4] dark:border-[#3a2825]">
                      Note: A dedicated Parent module expansion may provide even deeper age-specific routines in future updates — keeping this base version useful but not exhaustive.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: SPOUSE / PARTNER */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                  <Users size={16} className="text-[#8ba88f]" />
                  Is there a spouse or partner in your household?
                </h4>
                <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0]">
                  Helps add shared planning & quiet quality time ideas.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                {[
                  { value: true, label: 'Yes, partner in household' },
                  { value: false, label: 'No' },
                ].map((item) => {
                  const isSelected = hasSpouseOrPartner === item.value;
                  return (
                    <button
                      key={String(item.value)}
                      type="button"
                      onClick={() => setHasSpouseOrPartner(item.value)}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                          : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0] hover:border-[#d6cebf]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${isSelected ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                        {isSelected && <Check size={12} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: PETS */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                  <Heart size={16} className="text-[#8ba88f]" />
                  Do you have pets?
                </h4>
                <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0]">
                  Helps add flea preventative, litter box, and vet checkup prompts.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => setHasPets(false)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    !hasPets
                      ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6]'
                      : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0]'
                  }`}
                >
                  <span>No pets</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${!hasPets ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                    {!hasPets && <Check size={12} />}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setHasPets(true)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    hasPets
                      ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6]'
                      : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0]'
                  }`}
                >
                  <span>Has pets</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${hasPets ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                    {hasPets && <Check size={12} />}
                  </div>
                </button>

                {hasPets && (
                  <div className="p-3 bg-[#fbfaf5] dark:bg-[#251816] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] space-y-2 mt-2">
                    <label className="text-[11px] font-bold text-[#7e8c7d] dark:text-[#fceee0]">
                      Species (select all that apply):
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: 'dog', label: 'Dog' },
                        { value: 'cat', label: 'Cat' },
                        { value: 'other', label: 'Other' },
                      ].map((item) => {
                        const isSelected = petSpecies.includes(item.value as PetSpecies);
                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => handleTogglePetSpecies(item.value as PetSpecies)}
                            className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#8ba88f] text-white border-[#8ba88f]'
                                : 'bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0]'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                    {petSpecies.includes('other') && (
                      <p className="text-[10px] text-[#8a8370] dark:text-[#a89284] italic leading-relaxed pt-1.5 border-t border-[#f1ede4] dark:border-[#3a2825]">
                        Other Pet module (fish, birds, small mammals, reptiles) provides generic care reminders. Note: This category may expand with more species-specific detail in future updates.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 6: SCHOOL / STUDENT STATUS */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-2">
                  <GraduationCap size={16} className="text-[#8ba88f]" />
                  Are you currently in school?
                </h4>
                <p className="text-xs text-[#7e8c7d] dark:text-[#fceee0]">
                  Tailors study routines & assignment check-ins. These suggestions stay dormant outside of your semester dates.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => setInSchool(false)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    !inSchool
                      ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                      : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0] hover:border-[#d6cebf]'
                  }`}
                >
                  <span>No, not in school</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${!inSchool ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                    {!inSchool && <Check size={12} />}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setInSchool(true)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    inSchool
                      ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                      : 'bg-white dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#fceee0] hover:border-[#d6cebf]'
                  }`}
                >
                  <span>Yes, currently in school</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${inSchool ? 'bg-[#8ba88f] border-[#8ba88f] text-white' : 'border-gray-300'}`}>
                    {inSchool && <Check size={12} />}
                  </div>
                </button>

                {inSchool && (
                  <div className="p-4 bg-[#fbfaf5] dark:bg-[#251816] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] space-y-3 mt-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                        <Calendar size={14} className="text-[#8ba88f]" />
                        <span>Semester Date Ranges</span>
                      </label>
                      <span className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                        {semesters.length} {semesters.length === 1 ? 'term' : 'terms'} configured
                      </span>
                    </div>

                    {/* List of existing semesters */}
                    {semesters.length > 0 && (
                      <div className="space-y-2">
                        {semesters.map((sem) => {
                          const todayStr = new Date().toISOString().split('T')[0];
                          const isActive = sem.startDate <= todayStr && sem.endDate >= todayStr;
                          const isUpcoming = sem.startDate > todayStr;

                          return (
                            <div
                              key={sem.id}
                              className="p-3 bg-white dark:bg-[#1c1210] rounded-xl border border-[#f1ede4] dark:border-[#3a2825] flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                                    {sem.name || 'Semester'}
                                  </span>
                                  {isActive && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e6ede8] text-[#3e5e40] dark:bg-[#2e3b2e] dark:text-[#a5d6a7]">
                                      🟢 Active Window
                                    </span>
                                  )}
                                  {isUpcoming && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                                      ⏳ Upcoming
                                    </span>
                                  )}
                                  {!isActive && !isUpcoming && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 dark:bg-[#2a1c1a] dark:text-gray-400">
                                      ⏸️ Ended (Dormant)
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                                  {sem.startDate} to {sem.endDate}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleRemoveSemester(sem.id)}
                                className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2e1d1b] transition-colors cursor-pointer"
                                title="Remove semester"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Add / Update Semester Form */}
                    <div className="pt-2 border-t border-[#f1ede4] dark:border-[#3a2825] space-y-2">
                      <p className="text-[11px] font-bold text-[#5a6a59] dark:text-[#e3ccb8]">
                        {semesters.length === 0 ? 'Enter your semester start and end dates:' : 'Add another term or update dates:'}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={newSemName}
                          onChange={(e) => setNewSemName(e.target.value)}
                          placeholder="Term (e.g. Fall 2026)"
                          className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-[#1c1210] border border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                        />
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-[#7e8c7d] dark:text-[#a89284] block">Start Date</span>
                          <input
                            type="date"
                            value={newSemStart}
                            onChange={(e) => setNewSemStart(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-white dark:bg-[#1c1210] border border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-[#7e8c7d] dark:text-[#a89284] block">End Date</span>
                          <input
                            type="date"
                            value={newSemEnd}
                            onChange={(e) => setNewSemEnd(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-white dark:bg-[#1c1210] border border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6] focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddSemester}
                        disabled={!newSemStart || !newSemEnd}
                        className="w-full py-2 px-3 rounded-xl bg-[#8ba88f] hover:bg-[#729276] disabled:opacity-50 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs mt-1"
                      >
                        <Plus size={14} />
                        <span>Add Semester Range</span>
                      </button>
                    </div>

                    {/* Progress Indicator Format Selection */}
                    <div className="pt-2 border-t border-[#f1ede4] dark:border-[#3a2825] space-y-1.5">
                      <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center justify-between">
                        <span>Preferred Semester Progress Format</span>
                      </label>
                      <p className="text-[10px] text-[#7e8c7d] dark:text-[#a89284]">
                        Select one format to display cleanly throughout your app:
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
                        {[
                          { id: 'bar', label: 'Percentage Bar', icon: '📊' },
                          { id: 'ring', label: 'Percentage Ring', icon: '⭕' },
                          { id: 'days', label: 'Days Remaining', icon: '📅' },
                          { id: 'weeks', label: 'Weeks Remaining', icon: '🗓️' },
                        ].map((fmt) => (
                          <button
                            key={fmt.id}
                            type="button"
                            onClick={() => setProgressFormat(fmt.id as SemesterProgressFormat)}
                            className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-0.5 ${
                              progressFormat === fmt.id
                                ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                                : 'bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] text-[#5a6a59] dark:text-[#a89284]'
                            }`}
                          >
                            <span className="text-sm">{fmt.icon}</span>
                            <span>{fmt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="text-[10px] text-[#8a8370] dark:text-[#a89284] italic leading-relaxed pt-1 border-t border-[#f1ede4] dark:border-[#3a2825]">
                      Activation window: School suggestions only surface between semester start and end dates. Outside this window, suggestions stay dormant.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Buttons */}
        {step > 0 && (
          <div className="p-4 bg-[#fbfaf5] dark:bg-[#180f0e] border-t border-[#f1ede4] dark:border-[#2d1e1b] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleExitFlow}
              className="text-xs font-semibold text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 underline cursor-pointer px-2"
            >
              I'll set this up later
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(s + 1, 6))}
                className="px-3.5 py-1.5 rounded-xl border border-[#edeae1] dark:border-[#523832] hover:bg-gray-100 dark:hover:bg-[#2d1e1b] text-xs font-semibold text-[#5a6a59] dark:text-[#fceee0] cursor-pointer"
              >
                Skip this question
              </button>

              {step < 6 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="px-4 py-1.5 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="px-5 py-1.5 rounded-xl bg-[#c27052] hover:bg-[#a95d41] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1"
                >
                  <span>Finish Setup</span>
                  <Check size={14} />
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
