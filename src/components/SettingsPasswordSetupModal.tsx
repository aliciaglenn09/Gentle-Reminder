import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, ShieldCheck, CheckCircle2, Eye, EyeOff, HelpCircle, ArrowRight, X, Sparkles, KeyRound, ShieldOff } from 'lucide-react';
import { PRESET_SECURITY_QUESTIONS, saveSettingsLockData, isSettingsPasswordConfigured, getSettingsLockData } from '../utils/settingsLock';

interface SettingsPasswordSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  onRemovePassword?: () => void;
  isNightActive?: boolean;
}

export default function SettingsPasswordSetupModal({
  isOpen,
  onClose,
  onSuccess,
  onRemovePassword,
  isNightActive = false,
}: SettingsPasswordSetupModalProps) {
  const [step, setStep] = useState<'pin' | 'security_question' | 'confirmed'>('pin');

  // Step 1: PIN state
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  // Step 2: Security Question state
  const [selectedQuestion, setSelectedQuestion] = useState(PRESET_SECURITY_QUESTIONS[0]);
  const [customQuestion, setCustomQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [questionError, setQuestionError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPinError(null);

    // Validate 4-digit PIN
    const cleanedPin = pin.trim();
    const cleanedConfirm = confirmPin.trim();

    if (!/^\d{4}$/.test(cleanedPin)) {
      setPinError('Please enter a 4-digit numeric PIN.');
      return;
    }

    if (cleanedPin !== cleanedConfirm) {
      setPinError('PINs do not match. Please re-enter matching 4-digit PINs.');
      return;
    }

    // Proceed to Step 2: Security Question
    setStep('security_question');
  };

  const handleSecurityQuestionSubmit = (e: FormEvent) => {
    e.preventDefault();
    setQuestionError(null);

    const questionToSave =
      selectedQuestion === 'Write a custom question...'
        ? customQuestion.trim()
        : selectedQuestion.trim();

    if (!questionToSave) {
      setQuestionError('Please select or write a security question.');
      return;
    }

    if (!securityAnswer.trim()) {
      setQuestionError('Please provide an answer to your security question.');
      return;
    }

    // Save to local storage
    saveSettingsLockData(pin, questionToSave, securityAnswer);

    // Proceed to Confirmation
    setStep('confirmed');
    onSuccess?.();
  };

  const handleClose = () => {
    // Reset state on close
    setPin('');
    setConfirmPin('');
    setPinError(null);
    setCustomQuestion('');
    setSecurityAnswer('');
    setQuestionError(null);
    setStep('pin');
    onClose();
  };

  const isAlreadyConfigured = isSettingsPasswordConfigured();

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className={`w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border relative overflow-hidden text-left ${
            isNightActive
              ? 'bg-[#181110] border-[#2d1e1b] text-[#f4e2c6]'
              : 'bg-white border-[#edeae1] text-[#2c3e2b]'
          }`}
          id="settings-password-setup-modal"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={handleClose}
            className={`absolute top-4 right-4 p-2 rounded-full transition-colors cursor-pointer ${
              isNightActive
                ? 'hover:bg-[#2a1d1b] text-[#a89284] hover:text-[#f4e2c6]'
                : 'hover:bg-[#f1ede4] text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
            aria-label="Close setup modal"
            id="btn-close-password-setup"
          >
            <X size={18} />
          </button>

          {/* STEP 1: CREATE PIN */}
          {step === 'pin' && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                    isNightActive ? 'bg-[#2a1d1b] text-[#8ba88f]' : 'bg-[#dbf3e1] text-[#2c3e2b]'
                  }`}
                >
                  <Lock size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg leading-tight">
                      {isAlreadyConfigured ? 'Update Settings Password' : 'Set Up Settings Password'}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f1ede4] text-[#5a6a59]">
                      Step 1 of 2
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Create a password to protect your settings
                  </p>
                </div>
              </div>

              <form onSubmit={handlePinSubmit} className="space-y-4 pt-1">
                {/* PIN input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5a6a59]">
                    4-Digit PIN
                  </label>
                  <div className="relative">
                    <input
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={4}
                      value={pin}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setPin(val);
                        if (pinError) setPinError(null);
                      }}
                      placeholder="e.g. 1234"
                      autoFocus
                      className={`w-full px-4 py-3 rounded-2xl border text-lg tracking-widest font-mono transition-all focus:outline-hidden ${
                        isNightActive
                          ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                          : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                      }`}
                      id="input-settings-pin"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7e8c7d] hover:text-[#2c3e2b] p-1 cursor-pointer"
                      aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                    >
                      {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm PIN input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5a6a59]">
                    Confirm 4-Digit PIN
                  </label>
                  <input
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={4}
                    value={confirmPin}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setConfirmPin(val);
                      if (pinError) setPinError(null);
                    }}
                    placeholder="Re-enter 4-digit PIN"
                    className={`w-full px-4 py-3 rounded-2xl border text-lg tracking-widest font-mono transition-all focus:outline-hidden ${
                      isNightActive
                        ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                        : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                    }`}
                    id="input-settings-confirm-pin"
                  />
                </div>

                {pinError && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-semibold text-rose-500 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900/50"
                  >
                    {pinError}
                  </motion.p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={pin.length !== 4 || confirmPin.length !== 4}
                    className={`w-full py-3 px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      pin.length === 4 && confirmPin.length === 4
                        ? 'bg-[#8ba88f] hover:bg-[#729276] text-white shadow-md shadow-[#8ba88f]/20'
                        : 'bg-[#e5e0d4] text-[#8e8a80] cursor-not-allowed opacity-60'
                    }`}
                    id="btn-set-password-next"
                  >
                    <span>Set Password</span>
                    <ArrowRight size={16} />
                  </button>
                </div>

                {isAlreadyConfigured && onRemovePassword && (
                  <div className="pt-2 text-center border-t border-[#f1ede4] dark:border-[#2d1e1b]">
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        onRemovePassword();
                      }}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline cursor-pointer flex items-center justify-center gap-1.5 mx-auto py-1"
                      id="btn-modal-remove-password"
                    >
                      <ShieldOff size={13} />
                      <span>Remove Password Protection</span>
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* STEP 2: SECURITY QUESTION */}
          {step === 'security_question' && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                    isNightActive ? 'bg-[#2a1d1b] text-[#8ba88f]' : 'bg-[#dbf3e1] text-[#2c3e2b]'
                  }`}
                >
                  <HelpCircle size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg leading-tight">Security Question</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f1ede4] text-[#5a6a59]">
                      Step 2 of 2
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Choose a security question, in case you forget your password
                  </p>
                </div>
              </div>

              <form onSubmit={handleSecurityQuestionSubmit} className="space-y-4 pt-1">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5a6a59]">
                    Select a Security Question
                  </label>
                  <select
                    value={selectedQuestion}
                    onChange={(e) => {
                      setSelectedQuestion(e.target.value);
                      if (questionError) setQuestionError(null);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs font-medium transition-all focus:outline-hidden ${
                      isNightActive
                        ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                        : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                    }`}
                    id="select-security-question"
                  >
                    {PRESET_SECURITY_QUESTIONS.map((q) => (
                      <option key={q} value={q} className="py-1">
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedQuestion === 'Write a custom question...' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-1.5"
                  >
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5a6a59]">
                      Custom Question
                    </label>
                    <input
                      type="text"
                      value={customQuestion}
                      onChange={(e) => {
                        setCustomQuestion(e.target.value);
                        if (questionError) setQuestionError(null);
                      }}
                      placeholder="e.g. What is the name of your childhood street?"
                      autoFocus
                      className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs transition-all focus:outline-hidden ${
                        isNightActive
                          ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                          : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                      }`}
                      id="input-custom-security-question"
                    />
                  </motion.div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5a6a59]">
                    Your Answer
                  </label>
                  <input
                    type="text"
                    value={securityAnswer}
                    onChange={(e) => {
                      setSecurityAnswer(e.target.value);
                      if (questionError) setQuestionError(null);
                    }}
                    placeholder="Enter your security answer"
                    className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs transition-all focus:outline-hidden ${
                      isNightActive
                        ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                        : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                    }`}
                    id="input-security-answer"
                  />
                  <p className="text-[11px] text-[#7e8c7d]">
                    Answers are case-insensitive and stored securely on your device.
                  </p>
                </div>

                {questionError && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-semibold text-rose-500 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900/50"
                  >
                    {questionError}
                  </motion.p>
                )}

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('pin')}
                    className={`py-3 px-4 rounded-2xl font-bold text-xs border transition-all cursor-pointer ${
                      isNightActive
                        ? 'border-[#382622] hover:bg-[#221715] text-[#d4bead]'
                        : 'border-[#e5e0d4] hover:bg-[#faf8f5] text-[#5a6a59]'
                    }`}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={!securityAnswer.trim() || (selectedQuestion === 'Write a custom question...' && !customQuestion.trim())}
                    className={`flex-1 py-3 px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      securityAnswer.trim() && (selectedQuestion !== 'Write a custom question...' || customQuestion.trim())
                        ? 'bg-[#8ba88f] hover:bg-[#729276] text-white shadow-md shadow-[#8ba88f]/20'
                        : 'bg-[#e5e0d4] text-[#8e8a80] cursor-not-allowed opacity-60'
                    }`}
                    id="btn-save-security-question"
                  >
                    <ShieldCheck size={16} />
                    <span>Save</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 3: CONFIRMATION SCREEN */}
          {step === 'confirmed' && (
            <div className="text-center py-4 space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                className="w-16 h-16 rounded-full bg-[#dbf3e1] text-[#2c3e2b] mx-auto flex items-center justify-center shadow-md"
              >
                <CheckCircle2 size={36} className="text-[#2c3e2b]" />
              </motion.div>

              <div className="space-y-1.5">
                <h3 className="font-bold text-xl text-[#2c3e2b] dark:text-[#f4e2c6]">
                  Your settings are now protected.
                </h3>
                <p className="text-xs text-[#5a6a59] dark:text-[#a89284] max-w-xs mx-auto leading-relaxed">
                  Your 4-digit settings password and security question have been configured and saved securely on this device.
                </p>
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-3 px-6 rounded-2xl font-bold text-sm bg-[#8ba88f] hover:bg-[#729276] text-white transition-all cursor-pointer shadow-md shadow-[#8ba88f]/20"
                  id="btn-return-to-settings"
                >
                  Return to Settings
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
