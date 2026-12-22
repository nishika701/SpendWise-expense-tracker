import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CurrencyCode, Expense, MonthlyTotalPoint } from '../types/expense';
import { MONTH_NAMES, getCategoryColor } from '../utils/constants';
import { formatCompactCurrency, formatCurrency, formatDateReadable } from '../utils/formatters';

interface MonthlyViewProps {
  expenses: Expense[];
  selectedYear: number;
  selectedMonth: number;
  monthlyHistory: MonthlyTotalPoint[];
  currency: CurrencyCode;
  theme: 'light' | 'dark';
  onChangeMonthYear: (year: number, month: number) => void;
  onInspectExpense: (expense: Expense) => void;
}

export const MonthlyView: React.FC<MonthlyViewProps> = ({
  expenses,
  selectedYear,
  selectedMonth,
  monthlyHistory,
  currency,
  theme,
  onChangeMonthYear,
  onInspectExpense,
}) => {
  const prefix = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;

  const monthExpenses = useMemo(
    () =>
      expenses
        .filter((e) => e.date.startsWith(prefix))
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id),
    [expenses, prefix]
  );

  const monthTotal = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + e.amount, 0),
    [monthExpenses]
  );

  const previousMonthKey = useMemo(() => {
    const prevDate = new Date(selectedYear, selectedMonth - 2, 1);
    return `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
  }, [selectedYear, selectedMonth]);

  const previousMonthTotal = useMemo(
    () =>
      expenses
        .filter((e) => e.date.startsWith(previousMonthKey))
        .reduce((sum, e) => sum + e.amount, 0),
    [expenses, previousMonthKey]
  );

  const largestExpense = useMemo(() => {
    if (monthExpenses.length === 0) return null;
    return monthExpenses.reduce((max, e) => (e.amount > max.amount ? e : max), monthExpenses[0]);
  }, [monthExpenses]);

  const dailyData = useMemo(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    const map = new Map<number, number>();
    for (const e of monthExpenses) {
      const day = Number(e.date.split('-')[2]);
      if (Number.isFinite(day)) {
        map.set(day, (map.get(day) ?? 0) + e.amount);
      }
    }
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      return { day: String(day), total: Math.round((map.get(day) ?? 0) * 100) / 100 };
    });
  }, [monthExpenses, selectedYear, selectedMonth]);

  const monthCategories = useMemo(() => {
    const totals = new Map<string, number>();
    for (const e of monthExpenses) {
      totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
    }
    return Array.from(totals.entries())
      .map(([category, total]) => ({
        category,
        total,
        share: monthTotal > 0 ? (total / monthTotal) * 100 : 0,
        color: getCategoryColor(category),
      }))
      .sort((a, b) => b.total - a.total);
  }, [monthExpenses, monthTotal]);

  const availableYears = useMemo(() => {
    const set = new Set<number>([2024, 2025, 2026, 2027, selectedYear]);
    for (const e of expenses) {
      const y = Number(e.date.slice(0, 4));
      if (Number.isFinite(y)) set.add(y);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [expenses, selectedYear]);

  const stepMonth = (delta: number) => {
    const dt = new Date(selectedYear, selectedMonth - 1 + delta, 1);
    onChangeMonthYear(dt.getFullYear(), dt.getMonth() + 1);
  };

  const deltaPct =
    previousMonthTotal > 0
      ? ((monthTotal - previousMonthTotal) / previousMonthTotal) * 100
      : null;

  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const gridColor = theme === 'dark' ? '#1C222D' : '#EEF1F4';
  const barColor = theme === 'dark' ? '#F1F5F9' : '#0F172A';

  return (
    <div className="space-y-6">
      {/* Header & picker */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Monthly Statement
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Totals and daily spending activity for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            aria-label="Previous month"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <select
            value={selectedMonth}
            onChange={(e) => onChangeMonthYear(selectedYear, Number(e.target.value))}
            aria-label="Select month"
            className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] px-3 py-2 text-sm font-medium text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
          >
            {MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => onChangeMonthYear(Number(e.target.value), selectedMonth)}
            aria-label="Select year"
            className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            aria-label="Next month"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1319] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Unified hairline KPI strip */}
      <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800/80">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Monthly Total</p>
          <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums tracking-tight text-slate-950 dark:text-white">
            {formatCurrency(monthTotal, currency)}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono">{prefix}</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Transactions</p>
          <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums tracking-tight text-slate-950 dark:text-white">
            {monthExpenses.length}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            {monthCategories.length} {monthCategories.length === 1 ? 'category' : 'categories'}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Largest Entry</p>
          <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums tracking-tight text-slate-950 dark:text-white">
            {largestExpense ? formatCurrency(largestExpense.amount, currency) : '—'}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            {largestExpense ? largestExpense.title : 'No entries'}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">vs Prior Month</p>
          <p
            className={`mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums tracking-tight ${
              deltaPct === null
                ? 'text-slate-950 dark:text-white'
                : deltaPct > 0
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-[#0F766E] dark:text-[#2DD4BF]'
            }`}
          >
            {deltaPct === null
              ? '—'
              : `${deltaPct > 0 ? '+' : ''}${deltaPct.toFixed(1)}%`}
          </p>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Prior: {formatCurrency(previousMonthTotal, currency)}
          </p>
        </div>
      </section>

      {/* Chart + category share */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        <section className="xl:col-span-2 rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Daily Distribution
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
            Spending across each calendar day in {MONTH_NAMES[selectedMonth - 1]}
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  axisLine={false}
                  tickLine={false}
                  interval={2}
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
                    color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
                  }}
                  formatter={(value) => [formatCurrency(Number(value ?? 0), currency), 'Spent']}
                  labelFormatter={(label) => `${MONTH_NAMES[selectedMonth - 1]} ${label}, ${selectedYear}`}
                />
                <Bar dataKey="total" fill={barColor} radius={[3, 3, 0, 0]} maxBarSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Category Share
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
            {MONTH_NAMES[selectedMonth - 1]} breakdown
          </p>
          {monthCategories.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-10 text-center">
              No entries in this month.
            </p>
          ) : (
            <div className="space-y-4">
              {monthCategories.map((cat) => (
                <div key={cat.category}>
                  <div className="flex items-baseline justify-between gap-2 text-[13px] mb-1.5">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {cat.category}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {formatCurrency(cat.total, currency)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(cat.share, 2)}%`,
                        backgroundColor: theme === 'dark' ? '#94A3B8' : cat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Month entries table */}
      <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            {MONTH_NAMES[selectedMonth - 1]} {selectedYear} Entries
          </h3>
        </div>
        {monthExpenses.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions recorded for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-[#111720]">
                  <th className="py-2.5 pl-6 pr-3">ID</th>
                  <th className="py-2.5 px-3">Title</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 pl-3 pr-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                {monthExpenses.map((e) => (
                  <tr
                    key={e.id}
                    onClick={() => onInspectExpense(e)}
                    className="hover:bg-slate-50/90 dark:hover:bg-slate-800/35 cursor-pointer transition-colors"
                  >
                    <td className="py-3 pl-6 pr-3 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                      #{e.id}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-slate-100">
                      {e.title}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: getCategoryColor(e.category) }}
                          aria-hidden="true"
                        />
                        <span>{e.category}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDateReadable(e.date)}
                    </td>
                    <td className="py-3 pl-3 pr-6 text-right font-mono text-sm font-medium tabular-nums text-slate-950 dark:text-white whitespace-nowrap">
                      {formatCurrency(e.amount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recorded Months history */}
      {monthlyHistory.length > 0 && (
        <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              History by Month
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-[#111720]">
                  <th className="py-2.5 pl-6 pr-3">Month</th>
                  <th className="py-2.5 px-3 text-right">Entries</th>
                  <th className="py-2.5 pl-3 pr-6 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                {[...monthlyHistory].reverse().map((m) => {
                  const isCurrent = m.year === selectedYear && m.month === selectedMonth;
                  return (
                    <tr
                      key={m.key}
                      onClick={() => onChangeMonthYear(m.year, m.month)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-slate-100/80 dark:bg-slate-800/60'
                          : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/35'
                      }`}
                    >
                      <td className="py-3 pl-6 pr-3 font-medium text-slate-900 dark:text-slate-100">
                        {m.label}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                        {m.count}
                      </td>
                      <td className="py-3 pl-3 pr-6 text-right font-mono text-sm font-medium tabular-nums text-slate-950 dark:text-white">
                        {formatCurrency(m.total, currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
