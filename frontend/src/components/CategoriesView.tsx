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
import { ArrowRight, Plus } from 'lucide-react';
import type { CategorySummary, CurrencyCode } from '../types/expense';
import { formatCompactCurrency, formatCurrency } from '../utils/formatters';

interface CategoriesViewProps {
  summaries: CategorySummary[];
  currency: CurrencyCode;
  theme: 'light' | 'dark';
  onFilterByCategory: (category: string) => void;
  onAddExpense: () => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  summaries,
  currency,
  theme,
  onFilterByCategory,
  onAddExpense,
}) => {
  const grandTotal = summaries.reduce((s, c) => s + c.total, 0);
  const totalEntries = summaries.reduce((s, c) => s + c.count, 0);

  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const gridColor = theme === 'dark' ? '#1C222D' : '#EEF1F4';

  if (summaries.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] p-14 text-center">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          No category data yet
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Add expenses to compute totals grouped by category.
        </p>
        <button
          type="button"
          onClick={onAddExpense}
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 px-4 py-2 text-sm font-medium text-white dark:text-slate-900"
        >
          <Plus className="h-4 w-4" />
          <span>Add Expense</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Categories
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {summaries.length} active categories across {totalEntries} recorded expenses.
          </p>
        </div>
        <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-slate-950 dark:text-white">
          {formatCurrency(grandTotal, currency)}
        </p>
      </div>

      <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] p-6">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-1">
          Spend by Category
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Click any bar to inspect matching transactions in the ledger
        </p>

        <div className="w-full" style={{ height: Math.max(220, summaries.length * 38) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={summaries}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="2 3" horizontal={false} stroke={gridColor} />
              <XAxis
                type="number"
                tickFormatter={(v) => formatCompactCurrency(Number(v), currency)}
                tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={108}
                tick={{ fill: theme === 'dark' ? '#E2E8F0' : '#334155', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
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
                labelStyle={{
                  color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
                }}
                itemStyle={{
                  color: theme === 'dark' ? '#E2E8F0' : '#0F172A',
                }}
                formatter={(value) => [formatCurrency(Number(value ?? 0), currency), 'Total']}
              />
              <Bar
                dataKey="total"
                radius={[0, 4, 4, 0]}
                maxBarSize={24}
                className="cursor-pointer"
                onClick={(data) => {
                  const row = data as unknown as CategorySummary;
                  if (row?.category) onFilterByCategory(row.category);
                }}
              >
                {summaries.map((item, idx) => (
                  <Cell
                    key={item.category}
                    fill={
                      theme === 'dark'
                        ? idx === 0
                          ? '#F1F5F9'
                          : idx === 1
                          ? '#2DD4BF'
                          : '#475569'
                        : item.color
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1319] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/80 dark:bg-[#111720]">
                <th className="py-2.5 pl-6 pr-3">Category</th>
                <th className="py-2.5 px-3 text-right">Entries</th>
                <th className="py-2.5 px-3 text-right">Average</th>
                <th className="py-2.5 px-3 text-right">Largest</th>
                <th className="py-2.5 px-3 text-right">Share</th>
                <th className="py-2.5 px-3 text-right">Total</th>
                <th className="py-2.5 pl-3 pr-6 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
              {summaries.map((item) => (
                <tr
                  key={item.category}
                  onClick={() => onFilterByCategory(item.category)}
                  className="hover:bg-slate-50/90 dark:hover:bg-slate-800/35 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span>{item.category}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                    {item.count}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatCurrency(item.average, currency)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatCurrency(item.maxAmount, currency)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                    {item.share.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-sm font-semibold tabular-nums text-slate-950 dark:text-white whitespace-nowrap">
                    {formatCurrency(item.total, currency)}
                  </td>
                  <td className="py-3.5 pl-3 pr-6 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white whitespace-nowrap">
                      <span>Filter</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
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
