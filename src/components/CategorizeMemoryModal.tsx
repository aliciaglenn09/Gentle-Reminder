import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MemoryItem, TabItem } from '../types';
import { Brain, Layers, X, Plus, Tag, FileText, Check, Sparkles } from 'lucide-react';

interface CategorizeMemoryModalProps {
  isOpen: boolean;
  memory: MemoryItem | null;
  existingTabs: TabItem[];
  onClose: () => void;
  onConfirm: (data: { category: string; notes?: string; whyItMatters?: string }) => void;
  isNightActive?: boolean;
}

export default function CategorizeMemoryModal({
  isOpen,
  memory,
  existingTabs,
  onClose,
  onConfirm,
  isNightActive = false,
}: CategorizeMemoryModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Miscellaneous');
  const [customCategory, setCustomCategory] = useState<string>('');
  const [isCreatingCustom, setIsCreatingCustom] = useState<boolean>(false);
  const [jotDownNote, setJotDownNote] = useState<string>('');
  const [whyItMatters, setWhyItMatters] = useState<string>('');

  // Collect unique categories from existing open loops tabs
  const userCategories = Array.from(
    new Set(existingTabs.map((t) => t.category).filter((c): c is string => Boolean(c) && c.trim() !== ''))
  );

  // Default preset categories
  const defaultPresets = ['Miscellaneous', 'Other', 'Work', 'Personal', 'Ideas', 'Chores & Home', 'Important'];

  // Combined list of unique category suggestions
  const allCategoryPresets = Array.from(new Set([...defaultPresets, ...userCategories]));

  useEffect(() => {
    if (memory) {
      // Suggest category based on sourceApp or default
      const defaultCat = memory.sourceApp ? `${memory.sourceApp} Anchor` : 'Miscellaneous';
      setSelectedCategory(defaultCat);
      setCustomCategory('');
      setIsCreatingCustom(false);
      setJotDownNote('');
      setWhyItMatters('');
    }
  }, [memory]);

  if (!isOpen || !memory) return null;

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    setIsCreatingCustom(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = isCreatingCustom
      ? customCategory.trim() || 'Miscellaneous'
      : selectedCategory.trim() || 'Miscellaneous';

    onConfirm({
      category: finalCategory,
      notes: jotDownNote.trim() || undefined,
      whyItMatters: whyItMatters.trim() || undefined,
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className={`w-full max-w-lg rounded-3xl border shadow-xl overflow-hidden flex flex-col max-h-[90vh] ${
            isNightActive
              ? 'bg-[#1e1412] border-[#3a2825] text-[#e3ccb8]'
              : 'bg-white border-[#edeae1] text-[#2c3e2b]'
          }`}
          id="modal-categorize-memory"
        >
          {/* Header */}
          <div className={`p-5 sm:p-6 border-b flex items-center justify-between ${
            isNightActive ? 'border-[#3a2825] bg-[#241715]' : 'border-[#f1ede4] bg-[#fbfaf5]'
          }`}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#fbe5db] dark:bg-[#3a201c] flex items-center justify-center text-[#c27052] shrink-0">
                <Layers size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold flex items-center gap-1.5">
                  Categorize Open Loop
                </h3>
                <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  Moving memory anchor to Open Loops tab
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className={`p-2 rounded-full transition-colors ${
                isNightActive ? 'hover:bg-[#3a2825] text-[#a89284]' : 'hover:bg-[#f1ede4] text-[#7e8c7d]'
              }`}
              title="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body content */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto">
            {/* Memory Anchor Preview */}
            <div className={`p-4 rounded-2xl border ${
              isNightActive ? 'bg-[#2a1d1b] border-[#3a2825]' : 'bg-[#fffdfb] border-[#f1ede4]'
            } space-y-1.5`}>
              <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-wider text-[#c27052]">
                <span className="flex items-center gap-1">
                  <Brain size={12} />
                  <span>{memory.sourceApp || 'Working Memory'} Anchor</span>
                </span>
                <span className="text-[#8ba88f]">Converting to Loop</span>
              </div>
              <p className={`text-sm font-semibold break-words ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                "{memory.text}"
              </p>
            </div>

            {/* Category Selection */}
            <div className="space-y-3">
              <label className="text-xs font-bold flex items-center gap-1.5 text-[#5a6a59] dark:text-[#c4ab99]">
                <Tag size={13} className="text-[#c27052]" />
                <span>Select or Create Category:</span>
              </label>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-2">
                {allCategoryPresets.map((cat) => {
                  const isSelected = !isCreatingCustom && selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                        isSelected
                          ? 'bg-[#c27052] text-white border-[#c27052] shadow-xs'
                          : isNightActive
                          ? 'bg-[#2a1d1b] border-[#3a2825] text-[#e3ccb8] hover:border-[#c27052]'
                          : 'bg-[#fbfaf5] border-[#edeae1] text-[#5a6a59] hover:bg-[#f6f2e8] hover:text-[#2c3e2b]'
                      }`}
                    >
                      {isSelected && <Check size={11} />}
                      <span>{cat}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIsCreatingCustom(true)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                    isCreatingCustom
                      ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-xs'
                      : 'bg-[#f1ede4] border-[#e2dcce] text-[#2c3e2b] hover:bg-[#e6e0d2]'
                  }`}
                >
                  <Plus size={11} />
                  <span>+ New Category</span>
                </button>
              </div>

              {/* Custom Category Input if active */}
              {isCreatingCustom && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="pt-1"
                >
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Type custom category name (e.g. Books, Shopping, Travel)..."
                    className={`w-full p-2.5 px-4 rounded-xl border text-xs font-medium focus:outline-hidden focus:border-[#8ba88f] transition-all ${
                      isNightActive
                        ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4e2c6] placeholder-[#a89284]'
                        : 'bg-white border-[#edeae1] text-[#2c3e2b] placeholder-[#aba595]'
                    }`}
                    autoFocus
                  />
                </motion.div>
              )}
            </div>

            {/* Jot down notes / details */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold flex items-center gap-1.5 text-[#5a6a59] dark:text-[#c4ab99]">
                <FileText size={13} className="text-[#8ba88f]" />
                <span>Jot down extra notes or details (optional):</span>
              </label>
              <textarea
                value={jotDownNote}
                onChange={(e) => setJotDownNote(e.target.value)}
                placeholder="Add any thoughts, links, or context you want saved with this open loop..."
                rows={2}
                className={`w-full p-3 rounded-2xl border text-xs font-medium focus:outline-hidden focus:border-[#8ba88f] transition-all resize-none ${
                  isNightActive
                    ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4e2c6] placeholder-[#a89284]'
                    : 'bg-white border-[#edeae1] text-[#2c3e2b] placeholder-[#aba595]'
                }`}
              />
            </div>

            {/* Why it matters */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold flex items-center gap-1.5 text-[#5a6a59] dark:text-[#c4ab99]">
                <Sparkles size={13} className="text-[#d9a406]" />
                <span>Why does this loop matter? (optional):</span>
              </label>
              <input
                type="text"
                value={whyItMatters}
                onChange={(e) => setWhyItMatters(e.target.value)}
                placeholder="e.g. Needed for next week's presentation / keeps brain calm..."
                className={`w-full p-2.5 px-4 rounded-xl border text-xs font-medium focus:outline-hidden focus:border-[#d9a406] transition-all ${
                  isNightActive
                    ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4e2c6] placeholder-[#a89284]'
                    : 'bg-white border-[#edeae1] text-[#2c3e2b] placeholder-[#aba595]'
                }`}
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#f1ede4] dark:border-[#3a2825]">
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  isNightActive
                    ? 'text-[#a89284] hover:bg-[#2a1d1b]'
                    : 'text-[#7e8c7d] hover:bg-[#f1ede4]'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-[#c27052] hover:bg-[#a65d43] active:bg-[#8a4a34] text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                <Layers size={14} />
                <span>Save to Open Loops</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
