import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, Calendar, Store, Plus, Check, Trash2, Clock, AlertCircle, 
  Sparkles, ArrowRight, RotateCcw, Archive, FileText, ShoppingBag, 
  CheckCircle2, DollarSign, ExternalLink
} from 'lucide-react';

export interface ReturnItem {
  id: string;
  itemName: string;
  store: string;
  purchaseDate?: string;
  windowDays?: number;
  returnByDate: string; // YYYY-MM-DD
  notes?: string;
  price?: string;
  status: 'active' | 'returned' | 'kept' | 'dismissed';
  createdAt: string;
}

const STORAGE_KEY = 'gentle_reminder_return_windows_v1';

const INITIAL_SAMPLE_ITEMS: ReturnItem[] = [
  {
    id: 'sample-1',
    itemName: 'Ergonomic Desk Chair',
    store: 'Target',
    purchaseDate: '2026-08-01',
    windowDays: 30,
    returnByDate: '2026-08-31',
    notes: 'Order #48291. Keep original box in closet.',
    price: '$120.00',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-2',
    itemName: 'Noise Canceling Earbuds',
    store: 'Amazon',
    purchaseDate: '2026-07-28',
    windowDays: 30,
    returnByDate: '2026-08-27',
    notes: 'Digital receipt in email',
    price: '$49.99',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-3',
    itemName: 'Trail Running Shoes',
    store: 'REI',
    purchaseDate: '2026-07-10',
    windowDays: 90,
    returnByDate: '2026-10-08',
    notes: 'Member return policy — up to 1 year',
    price: '$135.00',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
];

interface ReturnWindowTrackerProps {
  isNightActive?: boolean;
  prefilledItemName?: string | null;
}

export default function ReturnWindowTrackerModule({ 
  isNightActive = false,
  prefilledItemName = null,
}: ReturnWindowTrackerProps) {
  const [items, setItems] = useState<ReturnItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_SAMPLE_ITEMS;
    } catch (e) {
      return INITIAL_SAMPLE_ITEMS;
    }
  });

  const [activeTab, setActiveTab] = useState<'active' | 'handled' | 'all'>('active');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);

  // Form State
  const [itemName, setItemName] = useState<string>('');
  const [store, setStore] = useState<string>('');
  const [dateMode, setDateMode] = useState<'calc' | 'exact'>('calc');
  
  // Mode A: Purchase Date + Window Days
  const [purchaseDate, setPurchaseDate] = useState<string>('');
  const [windowDays, setWindowDays] = useState<string>('');
  
  // Mode B: Exact Return By Date
  const [exactReturnByDate, setExactReturnByDate] = useState<string>('');

  const [notes, setNotes] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Sync localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      // ignore
    }
  }, [items]);

  // Handle prefilled item name if passed from other tools (e.g., Declutter Decider)
  useEffect(() => {
    if (prefilledItemName && prefilledItemName.trim()) {
      setItemName(prefilledItemName.trim());
      setShowAddForm(true);
    }
  }, [prefilledItemName]);

  const resetForm = () => {
    setItemName('');
    setStore('');
    setPurchaseDate('');
    setWindowDays('');
    setExactReturnByDate('');
    setDateMode('calc');
    setNotes('');
    setPrice('');
    setFormError(null);
  };

  const handleToggleAddForm = () => {
    if (!showAddForm) {
      resetForm();
      setShowAddForm(true);
    } else {
      setShowAddForm(false);
      setFormError(null);
    }
  };

  // Helper to calculate calculated return by date
  const getCalculatedReturnByDate = (pDateStr: string, daysVal: number | string): string => {
    if (!pDateStr) return '';
    const numDays = typeof daysVal === 'number' ? daysVal : parseInt(daysVal, 10);
    if (isNaN(numDays)) return '';
    const date = new Date(pDateStr + 'T00:00:00');
    if (isNaN(date.getTime())) return '';
    date.setDate(date.getDate() + numDays);
    return date.toISOString().split('T')[0];
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      if (!itemName.trim()) {
        setFormError('Please enter an item name.');
        return;
      }

      let finalReturnByDate = '';

      if (dateMode === 'calc') {
        if (!purchaseDate) {
          setFormError('Please select a purchase date or switch to Exact Return-By Date.');
          return;
        }
        if (!windowDays) {
          setFormError('Please enter the return window in days (e.g. 30).');
          return;
        }
        finalReturnByDate = getCalculatedReturnByDate(purchaseDate, windowDays);
        if (!finalReturnByDate) {
          setFormError('Invalid date or return window calculation.');
          return;
        }
      } else {
        if (!exactReturnByDate) {
          setFormError('Please select an exact return-by date.');
          return;
        }
        finalReturnByDate = exactReturnByDate;
      }

      const numDaysParsed = windowDays ? parseInt(String(windowDays), 10) : undefined;

      const newItem: ReturnItem = {
        id: `return-${Date.now()}`,
        itemName: itemName.trim(),
        store: store.trim() || 'Store',
        purchaseDate: dateMode === 'calc' && purchaseDate ? purchaseDate : undefined,
        windowDays: dateMode === 'calc' && !isNaN(numDaysParsed || NaN) ? numDaysParsed : undefined,
        returnByDate: finalReturnByDate,
        notes: notes.trim() || undefined,
        price: price.trim() || undefined,
        status: 'active',
        createdAt: new Date().toISOString(),
      };

      setItems((prev) => [newItem, ...prev]);

      // Reset Form & Close
      resetForm();
      setShowAddForm(false);
    } catch (err: any) {
      console.error('Failed to save purchase return:', err);
      setFormError('An unexpected error occurred while saving. Please try again.');
    }
  };

  const updateStatus = (id: string, newStatus: ReturnItem['status']) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Quick preset handlers
  const applyPreset = (presetStore: string, days: number) => {
    setStore(presetStore);
    setWindowDays(String(days));
    setDateMode('calc');
    setFormError(null);
  };

  // Calculate days remaining relative to today
  const getDaysRemaining = (returnByDateStr: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(returnByDateStr + 'T00:00:00');
    const diffMs = target.getTime() - today.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  };

  const formatDateDisplay = (dateStr: string): string => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Sort active items by soonest returnByDate first
  const activeItems = items
    .filter((i) => i.status === 'active')
    .sort((a, b) => getDaysRemaining(a.returnByDate) - getDaysRemaining(b.returnByDate));

  const handledItems = items
    .filter((i) => i.status !== 'active')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const displayedList = activeTab === 'active' ? activeItems : activeTab === 'handled' ? handledItems : items;

  return (
    <div className={`p-5 sm:p-6 rounded-3xl border space-y-6 ${
      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-dashed border-[#edeae1] dark:border-[#3a2825]">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
            <Package size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
              <span>Return Window Tracker</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-[#8ba88f]/20 text-[#58735c] dark:text-[#a89284]">
                No Guilt, Gentle Deadlines
              </span>
            </h3>
            <p className="text-xs opacity-80 leading-relaxed">
              Track purchase return windows effortlessly. Keep what brings value, return what doesn't, with zero shame if a window passes.
            </p>
          </div>
        </div>

        <button
          type="button"
          id="btn-track-purchase"
          onClick={handleToggleAddForm}
          className="px-3.5 py-2 rounded-2xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 shadow-3xs"
        >
          <Plus size={15} />
          <span>{showAddForm ? 'Cancel Track' : 'Track Purchase'}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 bg-white dark:bg-[#221614] p-1 rounded-2xl border border-[#edeae1] dark:border-[#3a2825]">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'active'
                ? 'bg-[#8ba88f] text-white shadow-3xs'
                : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            Active Windows ({activeItems.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('handled')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'handled'
                ? 'bg-[#8ba88f] text-white shadow-3xs'
                : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            Handled & Kept ({handledItems.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#8ba88f] text-white shadow-3xs'
                : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
          >
            All ({items.length})
          </button>
        </div>
      </div>

      {/* Add New Return Item Modal / Card */}
      {showAddForm && (
        <form onSubmit={handleAddItem} className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825] space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-xs text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
              <ShoppingBag size={15} className="text-[#8ba88f]" />
              <span>Track a New Purchase Return Window</span>
            </h4>
            <span className="text-[10px] text-[#7e8c7d]">Fields require manual entry (no pre-filled assumptions)</span>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-rose-500" />
              <span className="font-semibold">{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-[#7e8c7d] block mb-1">Item Name *</label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => {
                  setItemName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder='e.g., "Winter boots", "Ergonomic keyboard"'
                className="w-full p-2.5 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] font-medium"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#7e8c7d] block mb-1">Store / Merchant</label>
              <input
                type="text"
                value={store}
                onChange={(e) => setStore(e.target.value)}
                placeholder='e.g., "Target", "Amazon", "REI", "Nordstrom"'
                className="w-full p-2.5 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] font-medium"
              />
            </div>
          </div>

          {/* Quick Store Presets */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-[#7e8c7d] block">Quick Store Presets (Tap to fill store & days):</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('Amazon', 30)}
                className="px-2.5 py-1 rounded-lg border border-[#edeae1] dark:border-[#3a2825] text-[10px] font-bold bg-[#fbfaf5] dark:bg-[#1c1210] hover:border-[#8ba88f] cursor-pointer"
              >
                Amazon (30 days)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('Target', 90)}
                className="px-2.5 py-1 rounded-lg border border-[#edeae1] dark:border-[#3a2825] text-[10px] font-bold bg-[#fbfaf5] dark:bg-[#1c1210] hover:border-[#8ba88f] cursor-pointer"
              >
                Target (90 days)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('REI', 365)}
                className="px-2.5 py-1 rounded-lg border border-[#edeae1] dark:border-[#3a2825] text-[10px] font-bold bg-[#fbfaf5] dark:bg-[#1c1210] hover:border-[#8ba88f] cursor-pointer"
              >
                REI (1 Year)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('Standard Store', 14)}
                className="px-2.5 py-1 rounded-lg border border-[#edeae1] dark:border-[#3a2825] text-[10px] font-bold bg-[#fbfaf5] dark:bg-[#1c1210] hover:border-[#8ba88f] cursor-pointer"
              >
                14 Days
              </button>
              <button
                type="button"
                onClick={() => applyPreset('Standard Store', 30)}
                className="px-2.5 py-1 rounded-lg border border-[#edeae1] dark:border-[#3a2825] text-[10px] font-bold bg-[#fbfaf5] dark:bg-[#1c1210] hover:border-[#8ba88f] cursor-pointer"
              >
                30 Days
              </button>
            </div>
          </div>

          {/* Date Calculation Method Toggle */}
          <div className="p-3 rounded-2xl bg-[#fbfaf5] dark:bg-[#1c1210] border border-[#edeae1] dark:border-[#3a2825] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                How would you like to set the return deadline?
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setDateMode('calc')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer ${
                    dateMode === 'calc'
                      ? 'bg-[#8ba88f] text-white'
                      : 'bg-white dark:bg-[#221614] text-[#7e8c7d]'
                  }`}
                >
                  Purchase Date + Days
                </button>
                <button
                  type="button"
                  onClick={() => setDateMode('exact')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer ${
                    dateMode === 'exact'
                      ? 'bg-[#8ba88f] text-white'
                      : 'bg-white dark:bg-[#221614] text-[#7e8c7d]'
                  }`}
                >
                  Exact Return-By Date
                </button>
              </div>
            </div>

            {dateMode === 'calc' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[10px] font-bold text-[#7e8c7d] block mb-1">Purchase Date *</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => {
                      setPurchaseDate(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    className="w-full p-2 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#7e8c7d] block mb-1">Return Window (Days) *</label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={windowDays}
                    onChange={(e) => {
                      setWindowDays(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder='e.g., 30'
                    className="w-full p-2 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] font-extrabold"
                  />
                </div>
                <div className="col-span-full text-[11px] font-bold text-[#8ba88f]">
                  Calculated Return-By Date:{' '}
                  <span>
                    {purchaseDate && windowDays
                      ? formatDateDisplay(getCalculatedReturnByDate(purchaseDate, windowDays))
                      : 'Select purchase date & window days to calculate'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="pt-1">
                <label className="text-[10px] font-bold text-[#7e8c7d] block mb-1">Exact Return-By Date *</label>
                <input
                  type="date"
                  value={exactReturnByDate}
                  onChange={(e) => {
                    setExactReturnByDate(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="w-full sm:w-1/2 p-2 rounded-xl border text-xs bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825] font-semibold"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-[#7e8c7d] block mb-1">Price / Cost (optional)</label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder='e.g., "$45.00"'
                className="w-full p-2.5 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825]"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#7e8c7d] block mb-1">Notes / Receipt details (optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder='e.g., "Order #91238, receipt in Gmail, box in garage"'
                className="w-full p-2.5 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-dashed border-[#edeae1] dark:border-[#3a2825]">
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setFormError(null);
              }}
              className="px-4 py-2.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-save-return-item"
              className="px-5 py-2.5 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-extrabold shadow-3xs cursor-pointer flex items-center gap-1.5 transition-all active:scale-95"
            >
              <Check size={14} />
              <span>Save Return Deadline</span>
            </button>
          </div>
        </form>
      )}

      {/* Items List */}
      <div className="space-y-3">
        <AnimatePresence>
          {displayedList.length > 0 ? (
            displayedList.map((item) => {
              const daysLeft = getDaysRemaining(item.returnByDate);
              const isPast = daysLeft < 0;
              const isUrgent = daysLeft >= 0 && daysLeft <= 3;
              const isUpcoming = daysLeft > 3 && daysLeft <= 7;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    item.status !== 'active'
                      ? 'bg-gray-50/50 dark:bg-[#150d0c]/50 border-gray-200 dark:border-[#2d1e1b] opacity-75'
                      : isUrgent
                      ? 'bg-amber-500/10 border-amber-500/40 dark:bg-amber-500/15'
                      : 'bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#edeae1] dark:bg-[#281a17] text-[#58735c] dark:text-[#a89284] flex items-center gap-1">
                          <Store size={10} />
                          <span>{item.store}</span>
                        </span>

                        {item.price && (
                          <span className="text-[11px] font-extrabold text-[#7e8c7d]">
                            {item.price}
                          </span>
                        )}
                      </div>

                      <h4 className="font-extrabold text-sm text-[#2c3e2b] dark:text-[#f4e2c6] leading-snug">
                        {item.itemName}
                      </h4>
                    </div>

                    {/* Deadline Status Badge */}
                    <div className="shrink-0 flex items-center gap-2">
                      {item.status === 'returned' && (
                        <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center gap-1">
                          <CheckCircle2 size={13} />
                          <span>Returned ✓</span>
                        </span>
                      )}

                      {item.status === 'kept' && (
                        <span className="px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-400 text-xs font-bold flex items-center gap-1">
                          <Package size={13} />
                          <span>Kept Item</span>
                        </span>
                      )}

                      {item.status === 'dismissed' && (
                        <span className="px-3 py-1 rounded-full bg-gray-500/15 border border-gray-500/30 text-gray-600 dark:text-gray-400 text-xs font-bold">
                          Dismissed
                        </span>
                      )}

                      {item.status === 'active' && (
                        <div className="flex items-center gap-1.5">
                          {isPast ? (
                            <span className="px-3 py-1 rounded-full bg-gray-500/15 border border-gray-400/30 text-gray-600 dark:text-gray-400 text-xs font-bold">
                              Window Passed ({formatDateDisplay(item.returnByDate)})
                            </span>
                          ) : isUrgent ? (
                            <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs font-extrabold flex items-center gap-1 animate-pulse">
                              <AlertCircle size={13} />
                              <span>
                                {daysLeft === 0 ? 'Closes Today!' : daysLeft === 1 ? 'Closes Tomorrow!' : `Closing in ${daysLeft} days`}
                              </span>
                            </span>
                          ) : isUpcoming ? (
                            <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold">
                              Closing in {daysLeft} days
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full bg-[#8ba88f]/15 border border-[#8ba88f]/30 text-[#58735c] dark:text-[#a89284] text-xs font-extrabold flex items-center gap-1">
                              <Clock size={12} />
                              <span>{daysLeft} days left ({formatDateDisplay(item.returnByDate)})</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Notes / Details */}
                  {item.notes && (
                    <div className="text-xs text-[#7e8c7d] bg-[#fbfaf5] dark:bg-[#1a110f] p-2.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] flex items-center gap-1.5">
                      <FileText size={13} className="shrink-0 text-[#8ba88f]" />
                      <span>{item.notes}</span>
                    </div>
                  )}

                  {/* Action Controls */}
                  <div className="pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825] flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] text-[#7e8c7d] flex items-center gap-2">
                      <span>Return-by: <strong className="font-semibold text-[#2c3e2b] dark:text-[#f4e2c6]">{formatDateDisplay(item.returnByDate)}</strong></span>
                      {item.windowDays && <span>({item.windowDays}d window)</span>}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.status === 'active' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(item.id, 'returned')}
                            className="px-3 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <Check size={13} />
                            <span>Mark Returned</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => updateStatus(item.id, 'kept')}
                            className="px-3 py-1 rounded-xl bg-[#edeae1] dark:bg-[#281a17] hover:bg-gray-200 text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold transition-colors cursor-pointer"
                          >
                            Keeping It
                          </button>
                        </>
                      )}

                      {item.status !== 'active' && (
                        <button
                          type="button"
                          onClick={() => updateStatus(item.id, 'active')}
                          className="px-2.5 py-1 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b] cursor-pointer flex items-center gap-1"
                        >
                          <RotateCcw size={12} />
                          <span>Reopen</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteItem(item.id)}
                        className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                        title="Delete item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="py-10 text-center space-y-2 bg-white dark:bg-[#120a08] rounded-2xl border border-[#edeae1] dark:border-[#3a2825] p-6">
              <Package size={28} className="mx-auto text-[#8ba88f] opacity-60" />
              <p className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                No purchase return windows listed in this view.
              </p>
              <p className="text-[11px] text-[#7e8c7d]">
                Tap "Track Purchase" above to set a quiet, helpful reminder for any return deadline.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
