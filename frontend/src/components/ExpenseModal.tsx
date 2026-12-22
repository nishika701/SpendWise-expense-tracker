import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CurrencyCode, Expense, ExpenseInput, ValidationErrors } from '../types/expense';
import { CURRENCY_CONFIG, DEFAULT_CATEGORIES } from '../utils/constants';
import { getTodayIso, normalizeExpenseInput, validateExpenseInput } from '../utils/formatters';

interface ExpenseModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialExpense?: Expense | null;
  existingCategories: string[];
  currency: CurrencyCode;
  onSave: (input: ExpenseInput, expenseId?: number) => void;
  onClose: () => void;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  open,
  mode,
  initialExpense,
  existingCategories,
  currency,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('Food');
  const [customCategory, setCustomCategory] = useState('');
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [date, setDate] = useState(getTodayIso());
  const [errors, setErrors] = useState<ValidationErrors>({});

  const allCategories = Array.from(new Set([...DEFAULT_CATEGORIES, ...existingCategories])).sort();

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (mode === 'edit' && initialExpense) {
      setTitle(initialExpense.title);
      setAmount(String(initialExpense.amount));
      setDate(initialExpense.date);
      if (allCategories.includes(initialExpense.category)) {
        setCategory(initialExpense.category);
        setUseCustomCategory(false);
        setCustomCategory('');
      } else {
        setCategory('__custom__');
        setUseCustomCategory(true);
        setCustomCategory(initialExpense.category);
      }
    } else {
      setTitle('');
      setAmount('');
      setCategory('Food');
      setUseCustomCategory(false);
      setCustomCategory('');
      setDate(getTodayIso());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, initialExpense]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const resolvedCategory = useCustomCategory ? customCategory : category;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateExpenseInput({
      title,
      amount,
      category: resolvedCategory,
      date,
    });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const normalized = normalizeExpenseInput({
      title,
      amount,
      category: resolvedCategory,
      date,
    });
    onSave(normalized, mode === 'edit' ? initialExpense?.id : undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131B24] shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3
              id="expense-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-white"
            >
              {mode === 'create' ? 'Add Expense' : `Edit Expense #${initialExpense?.id}`}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {mode === 'create'
                ? 'Record a new transaction in your personal ledger.'
                : 'Replace all fields for this transaction.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div>
            <label
              htmlFor="expense-title"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Title
            </label>
            <input
              id="expense-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Groceries"
              autoFocus
              className={`w-full rounded-lg border bg-white dark:bg-[#0D131A] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                errors.title
                  ? 'border-rose-500 dark:border-rose-500'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            />
            {errors.title && (
              <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="expense-amount"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Amount ({CURRENCY_CONFIG[currency].symbol})
              </label>
              <input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1500.00"
                className={`w-full rounded-lg border bg-white dark:bg-[#0D131A] px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  errors.amount
                    ? 'border-rose-500 dark:border-rose-500'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              />
              {errors.amount && (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.amount}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="expense-date"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Date
              </label>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full rounded-lg border bg-white dark:bg-[#0D131A] px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  errors.date
                    ? 'border-rose-500 dark:border-rose-500'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              />
              {errors.date && (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.date}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="expense-category"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Category
            </label>
            <select
              id="expense-category"
              value={useCustomCategory ? '__custom__' : category}
              onChange={(e) => {
                if (e.target.value === '__custom__') {
                  setUseCustomCategory(true);
                } else {
                  setUseCustomCategory(false);
                  setCategory(e.target.value);
                }
              }}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D131A] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value="__custom__">Custom category...</option>
            </select>

            {useCustomCategory && (
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter custom category name"
                className="mt-2.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D131A] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              />
            )}
            {errors.category && (
              <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.category}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 px-5 py-2 text-sm font-medium text-white dark:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white"
            >
              {mode === 'create' ? 'Save Expense' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
