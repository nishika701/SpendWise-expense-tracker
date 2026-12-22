import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type {
  CategorySummary,
  CurrencyCode,
  Expense,
  MonthlyTotalPoint,
} from '../types/expense';
import { MONTH_NAMES, getCategoryColor } from '../utils/constants';
import { formatCompactCurrency, formatCurrency, formatDateReadable } from '../utils/formatters';

interface OverviewViewProps {
  expenses: Expense[];
  categorySummaries: CategorySummary[];
  monthlySeries: MonthlyTotalPoint[];
  selectedMonth: number;
  selectedYear: number;
  selectedMonthTotal: number;
  selectedMonthCount: number;
  previousMonthTotal: number;
  currency: CurrencyCode;
  theme: 'light' | 'dark';
  onChangeMonthYear: (year: number, month: number) => void;
  onAddExpense: () => void;
  onInspectExpense: (expense: Expense) => void;
  onJumpToExpenses: (category?: string) => void;
  onJumpToMonthly: (year: number, month: number) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  expenses,
  categorySummaries,
  monthlySeries,
  selectedMonth,
  selectedYear,
  selectedMonthTotal,
  selectedMonthCount,
  previousMonthTotal,
  currency,
  theme,
  onChangeMonthYear,
  onAddExpense,
  onInspectExpense,
  onJumpToExpenses,
  onJumpToMonthly,
}) => {
  const allTimeTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const averageExpense = expenses.length > 0 ? allTimeTotal / expenses.length : 0;
  const topCategory = categorySummaries[0] ?? null;

  const monthDelta =
    previousMonthTotal > 0
      ? ((selectedMonthTotal - previousMonthTotal) / previousMonthTotal) * 100
      : null;

  const recentExpenses = [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, 6);

  const stepMonth = (delta: number) => {
    const dt = new Date(selectedYear, selectedMonth - 1 + delta, 1);
    onChangeMonthYear(dt.getFullYear(), dt.getMonth() + 1);
  };

  const axisColor = theme === 'dark' ? '#64748B' : '#64748B';
  const gridColor = theme === 'dark' ? '#1C222D' : '#EEF1F4';
  const activeBarColor = theme === 'dark' ? '#F8FAFC' : '#0F172A';
  const inactiveBarColor = theme === 'dark' ? '#2A3342' : '#CBD5E1';

  if (expenses.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] p-14 text-center">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Your ledger is empty
        </h2>
        <p className="mt-2 max-w-md mx-auto text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Record your first expense to populate monthly totals, spending trends, and category breakdowns automatically.
        </p>
        <button
          type="button"
          onClick={onAddExpense}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 px-4 py-2 text-sm font-medium text-white dark:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add First Expense</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Executive intro row with inline month switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Financial Overview
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Showing totals and activity centered on {MONTH_NAMES[selectedMonth - 1]} {selectedYear}.
          </p>
        </div>

        <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] divide-x divide-slate-200 dark:divide-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            aria-label="Previous month"
            className="inline-flex h-9 w-9 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-3.5 text-xs font-medium text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
            {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
          </span>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            aria-label="Next month"
            className="inline-flex h-9 w-9 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Unified hairline-divided KPI strip (Stripe/Mercury pattern) */}
      <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800/80">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Selected Month
          </p>
          <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums tracking-tight text-slate-950 dark:text-white">
            {formatCurrency(selectedMonthTotal, currency)}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{selectedMonthCount}</span>{' '}
            {selectedMonthCount === 1 ? 'entry' : 'entries'}
            {monthDelta !== null && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span
                  className={
                    monthDelta > 0
                      ? 'text-amber-700 dark:text-amber-400 font-medium'
                      : 'text-[#0F766E] dark:text-[#2DD4BF] font-medium'
                  }
                >
                  {monthDelta > 0 ? `+${monthDelta.toFixed(1)}%` : `${monthDelta.toFixed(1)}%`} MoM
                </span>
              </>
            )}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Cumulative Spend
          </p>
          <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums tracking-tight text-slate-950 dark:text-white">
            {formatCurrency(allTimeTotal, currency)}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{expenses.length}</span> total expenses
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average Expense
          </p>
          <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums tracking-tight text-slate-950 dark:text-white">
            {formatCurrency(averageExpense, currency)}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Across <span className="font-mono tabular-nums">{categorySummaries.length}</span> categories
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Largest Category
          </p>
          <p className="mt-2 font-display text-[26px] font-semibold leading-none tracking-tight text-slate-950 dark:text-white truncate">
            {topCategory ? topCategory.category : '—'}
          </p>
          {topCategory && (
            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {formatCurrency(topCategory.total, currency)} · {topCategory.share.toFixed(1)}%
            </p>
          )}
        </div>
      </section>

      {/* Main analytics row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        <section className="xl:col-span-2 rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Monthly Spend Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click a bar to open that month’s detailed report
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpToMonthly(selectedYear, selectedMonth)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Full report</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-64 w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                  tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip
                  cursor={{
                    fill: theme === 'dark' ? 'rgba(148,163,184,0.06)' : 'rgba(15,23,42,0.03)',
                  }}
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#141B24' : '#FFFFFF',
                    borderColor: theme === 'dark' ? '#273140' : '#E2E8F0',
                    borderRadius: '6px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
                  }}
                  formatter={(value) => [formatCurrency(Number(value ?? 0), currency), 'Total']}
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload as MonthlyTotalPoint | undefined;
                    return row ? `${row.label} · ${row.count} entries` : '';
                  }}
                />
                <Bar
                  dataKey="total"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={44}
                  className="cursor-pointer"
                  onClick={(data) => {
                    const row = data as unknown as MonthlyTotalPoint;
                    if (row?.year && row?.month) {
                      onJumpToMonthly(row.year, row.month);
                    }
                  }}
                >
                  {monthlySeries.map((entry) => {
                    const isSelected =
                      entry.year === selectedYear && entry.month === selectedMonth;
                    return (
                      <Cell
                        key={entry.key}
                        fill={isSelected ? activeBarColor : inactiveBarColor}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Category Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Share of cumulative spend
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpToExpenses()}
              className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              Ledger
            </button>
          </div>

          <div className="space-y-4 flex-1">
            {categorySummaries.slice(0, 6).map((item, idx) => (
              <button
                key={item.category}
                type="button"
                onClick={() => onJumpToExpenses(item.category)}
                className="w-full text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200 rounded"
              >
                <div className="flex items-baseline justify-between gap-3 text-[13px] mb-1.5">
                  <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-slate-950 dark:group-hover:text-white truncate">
                    {item.category}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300 shrink-0">
                    {formatCurrency(item.total, currency)}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.max(item.share, 2)}%`,
                      backgroundColor:
                        theme === 'dark'
                          ? idx === 0
                            ? '#F1F5F9'
                            : idx === 1
                            ? '#2DD4BF'
                            : '#64748B'
                          : item.color,
                    }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {item.share.toFixed(1)}% · {item.count} {item.count === 1 ? 'entry' : 'entries'}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Recent ledger table */}
      <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Recent Transactions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select any row to inspect details or edit
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToExpenses()}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <span>All {expenses.length} entries</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pl-6 pr-3">ID</th>
                <th className="py-2.5 px-3">Title</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 pl-3 pr-6 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
              {recentExpenses.map((expense) => (
                <tr
                  key={expense.id}
                  onClick={() => onInspectExpense(expense)}
                  className="hover:bg-slate-50/90 dark:hover:bg-slate-800/35 cursor-pointer transition-colors"
                >
                  <td className="py-3 pl-6 pr-3 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap">
                    #{expense.id}
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                    {expense.title}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: getCategoryColor(expense.category) }}
                        aria-hidden="true"
                      />
                      <span>{expense.category}</span>
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {formatDateReadable(expense.date)}
                  </td>
                  <td className="py-3 pl-3 pr-6 text-right font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {formatCurrency(expense.amount, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
