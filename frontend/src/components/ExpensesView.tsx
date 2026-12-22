import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Download,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CurrencyCode,
  EditableExpenseField,
  Expense,
  ExpenseFilterState,
  ExpenseInput,
  SortField,
} from '../types/expense';
import { DEFAULT_CATEGORIES, getCategoryColor } from '../utils/constants';
import {
  exportExpensesToCsv,
  formatCurrency,
  isValidIsoDate,
} from '../utils/formatters';

interface ExpensesViewProps {
  expenses: Expense[];
  totalCount: number;
  availableCategories: string[];
  filters: ExpenseFilterState;
  currency: CurrencyCode;
  onChangeFilters: (next: Partial<ExpenseFilterState>) => void;
  onResetFilters: () => void;
  onAddExpense: () => void;
  onInspectExpense: (expense: Expense) => void;
  onEditExpense: (expense: Expense) => void;
  onPatchField: <K extends keyof ExpenseInput>(
    expenseId: number,
    field: K,
    value: ExpenseInput[K]
  ) => void;
  onRequestDelete: (expense: Expense) => void;
}

const SORT_LABELS: Record<SortField, string> = {
  date: 'Date',
  amount: 'Amount',
  id: 'ID',
  title: 'Title',
  category: 'Category',
};

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  expenses,
  totalCount,
  availableCategories,
  filters,
  currency,
  onChangeFilters,
  onResetFilters,
  onAddExpense,
  onInspectExpense,
  onEditExpense,
  onPatchField,
  onRequestDelete,
}) => {
  const [editingCell, setEditingCell] = useState<{
    id: number;
    field: EditableExpenseField;
  } | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [cellError, setCellError] = useState<string | null>(null);

  const allCategoryOptions = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...availableCategories])
  ).sort();

  const quickTabs = ['All', ...availableCategories.slice(0, 6)];
  const filteredSum = expenses.reduce((sum, e) => sum + e.amount, 0);

  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.category !== 'All' ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate);

  const handleSortToggle = (field: SortField) => {
    if (filters.sortBy === field) {
      onChangeFilters({
        sortDirection: filters.sortDirection === 'asc' ? 'desc' : 'asc',
      });
    } else {
      onChangeFilters({
        sortBy: field,
        sortDirection: field === 'title' || field === 'category' ? 'asc' : 'desc',
      });
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (filters.sortBy !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 opacity-35" />;
    }
    return filters.sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-slate-900 dark:text-white" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-slate-900 dark:text-white" />
    );
  };

  const startInlineEdit = (expense: Expense, field: EditableExpenseField) => {
    setEditingCell({ id: expense.id, field });
    setDraftValue(String(expense[field]));
    setCellError(null);
  };

  const cancelInlineEdit = () => {
    setEditingCell(null);
    setDraftValue('');
    setCellError(null);
  };

  const commitInlineEdit = () => {
    if (!editingCell) return;
    const { id, field } = editingCell;

    if (field === 'title') {
      const trimmed = draftValue.trim();
      if (!trimmed) {
        setCellError('Required');
        return;
      }
      onPatchField(id, 'title', trimmed);
    } else if (field === 'amount') {
      const num = Number(draftValue);
      if (!draftValue.trim() || !Number.isFinite(num) || num <= 0) {
        setCellError('> 0');
        return;
      }
      onPatchField(id, 'amount', Math.round(num * 100) / 100);
    } else if (field === 'category') {
      const trimmed = draftValue.trim();
      if (!trimmed) {
        setCellError('Required');
        return;
      }
      onPatchField(id, 'category', trimmed);
    } else if (field === 'date') {
      const trimmed = draftValue.trim();
      if (!isValidIsoDate(trimmed)) {
        setCellError('Invalid');
        return;
      }
      onPatchField(id, 'date', trimmed);
    }

    cancelInlineEdit();
  };

  const handleCellKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitInlineEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelInlineEdit();
    }
  };

  return (
    <div className="space-y-5">
      {/* Title row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Expense Ledger
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Filter, sort, export, or click any cell to edit a single field inline.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => exportExpensesToCsv(expenses)}
            disabled={expenses.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Quick category filter tabs */}
      {availableCategories.length > 0 && (
        <div
          className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200/80 dark:border-slate-800/80"
          role="tablist"
          aria-label="Filter by category"
        >
          {quickTabs.map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilters({ category: cat })}
                className={`relative px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {cat}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-[5px] h-[2px] bg-slate-900 dark:bg-white rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Search & Filter bar */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3">
        <div className="xl:col-span-4 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChangeFilters({ search: e.target.value })}
            placeholder="Search by title..."
            aria-label="Search expenses by title"
            className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
          />
        </div>

        <div className="xl:col-span-2">
          <select
            value={filters.category}
            onChange={(e) => onChangeFilters({ category: e.target.value })}
            aria-label="All categories dropdown"
            className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] px-3 py-2 text-sm text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
          >
            <option value="All">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="xl:col-span-2">
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => onChangeFilters({ startDate: e.target.value })}
            aria-label="Start date"
            title="Start date"
            className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
          />
        </div>

        <div className="xl:col-span-2">
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => onChangeFilters({ endDate: e.target.value })}
            aria-label="End date"
            title="End date"
            className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
          />
        </div>

        <div className="xl:col-span-2 flex items-center gap-2">
          <select
            value={filters.sortBy}
            onChange={(e) => onChangeFilters({ sortBy: e.target.value as SortField })}
            aria-label="Sort expenses by"
            className="flex-1 min-w-0 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] px-3 py-2 text-sm text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
          >
            {(Object.keys(SORT_LABELS) as SortField[]).map((field) => (
              <option key={field} value={field}>
                Sort: {SORT_LABELS[field]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                sortDirection: filters.sortDirection === 'asc' ? 'desc' : 'asc',
              })
            }
            aria-label={`Sort direction: ${filters.sortDirection === 'asc' ? 'ascending' : 'descending'}`}
            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
          >
            {filters.sortDirection === 'asc' ? (
              <ArrowUp className="h-4 w-4" />
            ) : (
              <ArrowDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </section>

      {/* Ledger Table */}
      <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] overflow-hidden">
        {expenses.length === 0 ? (
          <div className="p-14 text-center">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {totalCount === 0 ? 'No expenses recorded' : 'No matching expenses'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {totalCount === 0
                ? 'Add your first transaction to begin tracking expenses.'
                : 'Adjust your search query, category filter, or date range.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="rounded-md border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={onAddExpense}
                className="inline-flex items-center gap-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 px-4 py-2 text-sm font-medium text-white dark:text-slate-900"
              >
                <Plus className="h-4 w-4" />
                <span>Add Expense</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-[#111720]">
                    <th className="py-2.5 pl-5 pr-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSortToggle('id')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        <span>ID</span>
                        {renderSortIcon('id')}
                      </button>
                    </th>
                    <th className="py-2.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSortToggle('title')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        <span>Title</span>
                        {renderSortIcon('title')}
                      </button>
                    </th>
                    <th className="py-2.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSortToggle('category')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        <span>Category</span>
                        {renderSortIcon('category')}
                      </button>
                    </th>
                    <th className="py-2.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSortToggle('date')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        <span>Date</span>
                        {renderSortIcon('date')}
                      </button>
                    </th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSortToggle('amount')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        <span>Amount</span>
                        {renderSortIcon('amount')}
                      </button>
                    </th>
                    <th className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                  {expenses.map((expense) => {
                    const isEditingTitle =
                      editingCell?.id === expense.id && editingCell.field === 'title';
                    const isEditingCategory =
                      editingCell?.id === expense.id && editingCell.field === 'category';
                    const isEditingDate =
                      editingCell?.id === expense.id && editingCell.field === 'date';
                    const isEditingAmount =
                      editingCell?.id === expense.id && editingCell.field === 'amount';

                    return (
                      <tr
                        key={expense.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-2.5 pl-5 pr-3 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap">
                          #{expense.id}
                        </td>

                        {/* Title */}
                        <td className="py-2.5 px-3 min-w-[200px]">
                          {isEditingTitle ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={draftValue}
                                onChange={(e) => setDraftValue(e.target.value)}
                                onKeyDown={handleCellKeyDown}
                                autoFocus
                                className="w-full rounded border border-slate-900 dark:border-slate-200 bg-white dark:bg-[#0A0D12] px-2 py-1 text-sm text-slate-900 dark:text-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={commitInlineEdit}
                                aria-label="Save title"
                                className="p-1 text-[#0F766E] dark:text-[#2DD4BF] hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={cancelInlineEdit}
                                aria-label="Cancel edit"
                                className="p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                              {cellError && (
                                <span className="text-[11px] text-rose-600">{cellError}</span>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startInlineEdit(expense, 'title')}
                              title="Click to edit title"
                              className="group/cell inline-flex items-center gap-2 text-left font-medium text-slate-900 dark:text-slate-100 hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors max-w-[290px]"
                            >
                              <span className="truncate">{expense.title}</span>
                              <Pencil className="h-3 w-3 opacity-0 group-hover/cell:opacity-50 shrink-0 transition-opacity" />
                            </button>
                          )}
                        </td>

                        {/* Category */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {isEditingCategory ? (
                            <div className="flex items-center gap-1.5">
                              <select
                                value={draftValue}
                                onChange={(e) => setDraftValue(e.target.value)}
                                onKeyDown={handleCellKeyDown}
                                autoFocus
                                className="rounded border border-slate-900 dark:border-slate-200 bg-white dark:bg-[#0A0D12] px-2 py-1 text-xs text-slate-900 dark:text-white focus:outline-none"
                              >
                                {allCategoryOptions.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={commitInlineEdit}
                                aria-label="Save category"
                                className="p-1 text-[#0F766E] dark:text-[#2DD4BF] hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={cancelInlineEdit}
                                aria-label="Cancel edit"
                                className="p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startInlineEdit(expense, 'category')}
                              title="Click to edit category"
                              className="group/cell inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors"
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: getCategoryColor(expense.category) }}
                                aria-hidden="true"
                              />
                              <span>{expense.category}</span>
                            </button>
                          )}
                        </td>

                        {/* Date */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {isEditingDate ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="date"
                                value={draftValue}
                                onChange={(e) => setDraftValue(e.target.value)}
                                onKeyDown={handleCellKeyDown}
                                autoFocus
                                className="rounded border border-slate-900 dark:border-slate-200 bg-white dark:bg-[#0A0D12] px-2 py-1 text-xs font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={commitInlineEdit}
                                aria-label="Save date"
                                className="p-1 text-[#0F766E] dark:text-[#2DD4BF] hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={cancelInlineEdit}
                                aria-label="Cancel edit"
                                className="p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                              {cellError && (
                                <span className="text-[11px] text-rose-600">{cellError}</span>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startInlineEdit(expense, 'date')}
                              title="Click to edit date"
                              className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
                            >
                              {expense.date}
                            </button>
                          )}
                        </td>

                        {/* Amount */}
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {isEditingAmount ? (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={draftValue}
                                onChange={(e) => setDraftValue(e.target.value)}
                                onKeyDown={handleCellKeyDown}
                                autoFocus
                                className="w-28 rounded border border-slate-900 dark:border-slate-200 bg-white dark:bg-[#0A0D12] px-2 py-1 text-right text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={commitInlineEdit}
                                aria-label="Save amount"
                                className="p-1 text-[#0F766E] dark:text-[#2DD4BF] hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={cancelInlineEdit}
                                aria-label="Cancel edit"
                                className="p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                              {cellError && (
                                <span className="text-[11px] text-rose-600">{cellError}</span>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startInlineEdit(expense, 'amount')}
                              title="Click to edit amount"
                              className="font-mono text-sm font-medium tabular-nums text-slate-950 dark:text-white hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors"
                            >
                              {formatCurrency(expense.amount, currency)}
                            </button>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => onInspectExpense(expense)}
                              aria-label={`Inspect ${expense.title}`}
                              title="Inspect details"
                              className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditExpense(expense)}
                              aria-label={`Edit ${expense.title}`}
                              title="Edit expense"
                              className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestDelete(expense)}
                              aria-label={`Delete ${expense.title}`}
                              title="Delete expense"
                              className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Quiet summary footer */}
            <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-[#111720] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Showing <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">{expenses.length}</span> of{' '}
                <span className="font-mono tabular-nums">{totalCount}</span> expenses
              </span>
              <span>
                Filtered subtotal:{' '}
                <strong className="font-mono tabular-nums text-slate-950 dark:text-white font-semibold">
                  {formatCurrency(filteredSum, currency)}
                </strong>
              </span>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
