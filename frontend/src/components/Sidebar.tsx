import React, { useState } from 'react';
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Moon,
  PieChart,
  ReceiptText,
  Sun,
  X,
} from 'lucide-react';
import type { ActiveView, CurrencyCode, UserProfile } from '../types/expense';
import { CURRENCY_CONFIG } from '../utils/constants';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  user: UserProfile;
  onSignOut: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  expenseCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: ActiveView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', icon: ReceiptText },
  { id: 'categories', label: 'Categories', icon: PieChart },
  { id: 'monthly', label: 'Monthly', icon: CalendarDays },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  user,
  onSignOut,
  theme,
  onToggleTheme,
  currency,
  onChangeCurrency,
  expenseCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleNav = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0E1319] border-r border-slate-200/90 dark:border-slate-800/80">
      {/* Brand mark */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200/70 dark:border-slate-800/70">
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="inline-flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200 rounded"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-display text-xs font-bold tracking-tight shrink-0"
          >
            S
          </span>
          <span className="font-display text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            SpendWise
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-0.5" aria-label="Primary navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200 ${
                isActive
                  ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>{label}</span>
              </span>
              {id === 'expenses' && (
                <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                  {expenseCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Preferences */}
      <div className="px-4 py-4 border-t border-slate-200/70 dark:border-slate-800/70 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="currency-select"
            className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
          >
            Currency
          </label>
          <select
            id="currency-select"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            className="rounded-md border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#131921] px-2 py-1 text-xs font-mono text-slate-800 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
          >
            {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => (
              <option key={code} value={code}>
                {CURRENCY_CONFIG[code].label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131921] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
        >
          <span>Theme</span>
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            {theme === 'light' ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                <span>Dark</span>
              </>
            )}
          </span>
        </button>
      </div>

      {/* User account footer */}
      <div className="p-4 border-t border-slate-200/70 dark:border-slate-800/70">
        <div className="flex items-center gap-2.5 mb-3">
          {user.avatarUrl && !avatarFailed ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-8 w-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-slate-900 dark:bg-slate-200 text-white dark:text-slate-900 flex items-center justify-center text-[11px] font-semibold shrink-0">
              {initials || 'SW'}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-slate-900 dark:text-white truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {user.email}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-56 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
