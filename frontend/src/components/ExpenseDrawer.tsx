import React, { useEffect } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import type { CurrencyCode, Expense } from '../types/expense';
import { getCategoryColor } from '../utils/constants';
import { formatCurrency, formatDateReadable } from '../utils/formatters';

interface ExpenseDrawerProps {
  expense: Expense | null;
  currency: CurrencyCode;
  categoryTotal: number;
  allTimeTotal: number;
  onClose: () => void;
  onEdit: (expense: Expense) => void;
  onRequestDelete: (expense: Expense) => void;
}

export const ExpenseDrawer: React.FC<ExpenseDrawerProps> = ({
  expense,
  currency,
  categoryTotal,
  allTimeTotal,
  onClose,
  onEdit,
  onRequestDelete,
}) => {
  useEffect(() => {
    if (!expense) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expense, onClose]);

  if (!expense) return null;

  const shareOfCategory = categoryTotal > 0 ? (expense.amount / categoryTotal) * 100 : 0;
  const shareOfTotal = allTimeTotal > 0 ? (expense.amount / allTimeTotal) * 100 : 0;

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label="Expense details">
      <div
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131B24] shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">Expense #{expense.id}</span>
            <span aria-hidden="true">·</span>
            <span>{expense.category}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail panel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
              {expense.title}
            </h2>
            <p className="mt-3 font-mono text-4xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">
              {formatCurrency(expense.amount, currency)}
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Recorded on {formatDateReadable(expense.date)} ({expense.date})
            </p>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
            <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500 dark:text-slate-400">Expense ID</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white">#{expense.id}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500 dark:text-slate-400">Category</dt>
                <dd className="inline-flex items-center gap-2 font-medium text-slate-900 dark:text-white">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: getCategoryColor(expense.category) }}
                    aria-hidden="true"
                  />
                  <span>{expense.category}</span>
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500 dark:text-slate-400">Date</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white">{expense.date}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500 dark:text-slate-400">Share of {expense.category}</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {shareOfCategory.toFixed(1)}%
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-500 dark:text-slate-400">Share of all-time total</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {shareOfTotal.toFixed(1)}%
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onEdit(expense)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 px-4 py-2.5 text-sm font-medium text-white dark:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit Expense</span>
          </button>
          <button
            type="button"
            onClick={() => onRequestDelete(expense)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 dark:border-rose-900/60 px-4 py-2.5 text-sm font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};
