import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { CategoriesView } from './components/CategoriesView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ExpenseDrawer } from './components/ExpenseDrawer';
import { ExpenseModal } from './components/ExpenseModal';
import { ExpensesView } from './components/ExpensesView';
import { MonthlyView } from './components/MonthlyView';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import {
  clearStoredToken,
  expenseApi,
  getStoredToken,
  getUserProfileFromToken,
  setUnauthorizedHandler,
} from './services/api';
import type {
  ActiveView,
  CategorySummary,
  CurrencyCode,
  Expense,
  ExpenseFilterState,
  ExpenseInput,
  MonthlyTotalPoint,
  UserProfile,
} from './types/expense';
import { MONTH_NAMES, SHORT_MONTH_NAMES, getCategoryColor } from './utils/constants';
import { getSavedCurrency, getSavedTheme, saveCurrency, saveTheme } from './utils/storage';

const INITIAL_FILTERS: ExpenseFilterState = {
  search: '',
  category: 'All',
  startDate: '',
  endDate: '',
  sortBy: 'date',
  sortDirection: 'desc',
};

const VIEW_TITLES: Record<ActiveView, string> = {
  overview: 'Overview',
  expenses: 'Expenses',
  categories: 'Categories',
  monthly: 'Monthly Summary',
};

export default function App() {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loadingExpenses, setLoadingExpenses] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('overview');
  const [filters, setFilters] = useState<ExpenseFilterState>(INITIAL_FILTERS);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());
  const [currency, setCurrency] = useState<CurrencyCode>(() => getSavedCurrency());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  // Modals & drawers
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [inspectedExpenseId, setInspectedExpenseId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  // Toast notification
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, isError ? 4200 : 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist currency choice
  useEffect(() => {
    saveCurrency(currency);
  }, [currency]);

  const handleSignOut = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setCurrentUser(null);
    setExpenses([]);
    setInspectedExpenseId(null);
    setModalOpen(false);
    setDeleteTarget(null);
    setMobileMenuOpen(false);
  }, []);

  // Register 401 auto-logout handler
  useEffect(() => {
    setUnauthorizedHandler(() => {
      handleSignOut();
      showToast('Session expired. Please sign in again.', true);
    });
  }, [handleSignOut, showToast]);

  const fetchExpenses = useCallback(
    async (authToken: string, syncMonthToLatest = false) => {
      setLoadingExpenses(true);
      try {
        const list = await expenseApi.getAll(authToken);
        const safeList = Array.isArray(list) ? list : [];
        setExpenses(safeList);
        if (syncMonthToLatest && safeList.length > 0) {
          const latest = [...safeList].sort((a, b) => b.date.localeCompare(a.date))[0];
          const [y, m] = latest.date.split('-').map(Number);
          if (Number.isFinite(y) && Number.isFinite(m) && m >= 1 && m <= 12) {
            setSelectedYear(y);
            setSelectedMonth(m);
          }
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load expenses.', true);
      } finally {
        setLoadingExpenses(false);
      }
    },
    [showToast]
  );

  // Hydrate initial session from saved JWT
  useEffect(() => {
    const saved = getStoredToken();
    if (saved) {
      const profile = getUserProfileFromToken(saved);
      if (profile) {
        setToken(saved);
        setCurrentUser(profile);
        fetchExpenses(saved, true).finally(() => setReady(true));
        return;
      }
      clearStoredToken();
    }
    setReady(true);
  }, [fetchExpenses]);

  // Keyboard shortcut: press "n" when not typing in a field to add a new expense
  useEffect(() => {
    if (!currentUser) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        modalOpen ||
        deleteTarget !== null
      ) {
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setModalMode('create');
        setEditingExpense(null);
        setModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentUser, modalOpen, deleteTarget]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleAuthenticated = async (user: UserProfile, authToken: string) => {
    setToken(authToken);
    setCurrentUser(user);
    setFilters(INITIAL_FILTERS);
    setInspectedExpenseId(null);
    setActiveView('overview');
    showToast(`Signed in as ${user.name}`);
    await fetchExpenses(authToken, true);
  };

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    for (const e of expenses) set.add(e.category);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    const list = expenses.filter((e) => {
      if (query && !e.title.toLowerCase().includes(query)) return false;
      if (filters.category !== 'All' && e.category !== filters.category) return false;
      if (filters.startDate && e.date < filters.startDate) return false;
      if (filters.endDate && e.date > filters.endDate) return false;
      return true;
    });

    const dir = filters.sortDirection === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      switch (filters.sortBy) {
        case 'amount':
          return (a.amount - b.amount) * dir || (a.id - b.id) * dir;
        case 'id':
          return (a.id - b.id) * dir;
        case 'title':
          return a.title.localeCompare(b.title) * dir;
        case 'category':
          return a.category.localeCompare(b.category) * dir || a.date.localeCompare(b.date) * -1;
        case 'date':
        default:
          return a.date.localeCompare(b.date) * dir || (a.id - b.id) * dir;
      }
    });
    return list;
  }, [expenses, filters]);

  const allTimeTotal = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const categorySummaries = useMemo<CategorySummary[]>(() => {
    const map = new Map<string, { total: number; count: number; maxAmount: number }>();
    for (const e of expenses) {
      const prev = map.get(e.category) ?? { total: 0, count: 0, maxAmount: 0 };
      map.set(e.category, {
        total: prev.total + e.amount,
        count: prev.count + 1,
        maxAmount: Math.max(prev.maxAmount, e.amount),
      });
    }
    return Array.from(map.entries())
      .map(([category, stats]) => ({
        category,
        total: Math.round(stats.total * 100) / 100,
        count: stats.count,
        average: stats.count > 0 ? stats.total / stats.count : 0,
        maxAmount: stats.maxAmount,
        share: allTimeTotal > 0 ? (stats.total / allTimeTotal) * 100 : 0,
        color: getCategoryColor(category),
      }))
      .sort((a, b) => b.total - a.total);
  }, [expenses, allTimeTotal]);

  const monthlyHistory = useMemo<MonthlyTotalPoint[]>(() => {
    const map = new Map<string, { year: number; month: number; total: number; count: number }>();
    for (const e of expenses) {
      const [yStr, mStr] = e.date.split('-');
      const year = Number(yStr);
      const month = Number(mStr);
      if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) continue;
      const key = `${yStr}-${mStr}`;
      const prev = map.get(key) ?? { year, month, total: 0, count: 0 };
      map.set(key, {
        year,
        month,
        total: prev.total + e.amount,
        count: prev.count + 1,
      });
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => ({
        key,
        year: item.year,
        month: item.month,
        label: `${MONTH_NAMES[item.month - 1]} ${item.year}`,
        shortLabel: `${SHORT_MONTH_NAMES[item.month - 1]} '${String(item.year).slice(-2)}`,
        total: Math.round(item.total * 100) / 100,
        count: item.count,
      }));
  }, [expenses]);

  const trendSeries = useMemo(() => monthlyHistory.slice(-6), [monthlyHistory]);

  const selectedMonthKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
  const selectedMonthPoint = monthlyHistory.find((m) => m.key === selectedMonthKey);
  const selectedMonthTotal = selectedMonthPoint?.total ?? 0;
  const selectedMonthCount = selectedMonthPoint?.count ?? 0;

  const previousMonthKey = useMemo(() => {
    const prev = new Date(selectedYear, selectedMonth - 2, 1);
    return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
  }, [selectedYear, selectedMonth]);
  const previousMonthTotal = monthlyHistory.find((m) => m.key === previousMonthKey)?.total ?? 0;

  const inspectedExpense = useMemo(
    () => (inspectedExpenseId !== null ? expenses.find((e) => e.id === inspectedExpenseId) ?? null : null),
    [expenses, inspectedExpenseId]
  );

  const inspectedCategoryTotal = useMemo(() => {
    if (!inspectedExpense) return 0;
    return categorySummaries.find((c) => c.category === inspectedExpense.category)?.total ?? 0;
  }, [inspectedExpense, categorySummaries]);

  // CRUD handlers connected to Spring Boot API
  const openCreateModal = () => {
    setModalMode('create');
    setEditingExpense(null);
    setModalOpen(true);
  };

  const openEditModal = (expense: Expense) => {
    setModalMode('edit');
    setEditingExpense(expense);
    setModalOpen(true);
  };

  const handleSaveExpense = async (input: ExpenseInput, expenseId?: number) => {
    if (!token) return;
    try {
      if (modalMode === 'edit' && expenseId !== undefined) {
        const updated = await expenseApi.update(expenseId, input, token);
        setExpenses((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
        showToast(`Updated "${updated.title}"`);
      } else {
        const created = await expenseApi.create(input, token);
        setExpenses((prev) => [created, ...prev]);
        const [y, m] = created.date.split('-').map(Number);
        if (Number.isFinite(y) && Number.isFinite(m)) {
          setSelectedYear(y);
          setSelectedMonth(m);
        }
        showToast(`Added "${created.title}"`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save expense.', true);
    }
  };

  const handlePatchField = async <K extends keyof ExpenseInput>(
    expenseId: number,
    field: K,
    value: ExpenseInput[K]
  ) => {
    if (!token) return;
    const existing = expenses.find((e) => e.id === expenseId);
    if (!existing) return;

    const payload: ExpenseInput = {
      title: existing.title,
      amount: existing.amount,
      category: existing.category,
      date: existing.date,
      [field]: value,
    };

    try {
      const updated = await expenseApi.update(expenseId, payload, token);
      setExpenses((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      showToast(`Updated ${field} for #${updated.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update expense.', true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!token || !deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await expenseApi.delete(target.id, token);
      setExpenses((prev) => prev.filter((e) => e.id !== target.id));
      if (inspectedExpenseId === target.id) {
        setInspectedExpenseId(null);
      }
      showToast(`Deleted "${target.title}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete expense.', true);
    }
  };

  const handleJumpToExpenses = (category?: string) => {
    if (category) {
      setFilters((prev) => ({ ...prev, category }));
    }
    setActiveView('expenses');
  };

  const handleJumpToMonthly = (year: number, month: number) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setActiveView('monthly');
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8F9] dark:bg-[#0B1117]">
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading workspace...</p>
      </div>
    );
  }

  if (!currentUser || !token) {
    return (
      <AuthScreen
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F8F9FA] dark:bg-[#0A0D12] text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        user={currentUser}
        onSignOut={handleSignOut}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        currency={currency}
        onChangeCurrency={setCurrency}
        expenseCount={expenses.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-[#0E1319]/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0 text-sm">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
                SpendWise
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white truncate">
                {VIEW_TITLES[activeView]}
              </h1>
              {loadingExpenses && (
                <span className="text-xs text-slate-400 dark:text-slate-500 ml-2">Syncing...</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            title="Add expense (shortcut: N)"
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 px-3.5 py-2 text-[13px] font-medium text-white dark:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white"
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
        </header>

        {/* Main content viewport */}
        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
          {activeView === 'overview' && (
            <OverviewView
              expenses={expenses}
              categorySummaries={categorySummaries}
              monthlySeries={trendSeries}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              selectedMonthTotal={selectedMonthTotal}
              selectedMonthCount={selectedMonthCount}
              previousMonthTotal={previousMonthTotal}
              currency={currency}
              theme={theme}
              onChangeMonthYear={(year, month) => {
                setSelectedYear(year);
                setSelectedMonth(month);
              }}
              onAddExpense={openCreateModal}
              onInspectExpense={(e) => setInspectedExpenseId(e.id)}
              onJumpToExpenses={handleJumpToExpenses}
              onJumpToMonthly={handleJumpToMonthly}
            />
          )}

          {activeView === 'expenses' && (
            <ExpensesView
              expenses={filteredExpenses}
              totalCount={expenses.length}
              availableCategories={availableCategories}
              filters={filters}
              currency={currency}
              onChangeFilters={(next) => setFilters((prev) => ({ ...prev, ...next }))}
              onResetFilters={() => setFilters(INITIAL_FILTERS)}
              onAddExpense={openCreateModal}
              onInspectExpense={(e) => setInspectedExpenseId(e.id)}
              onEditExpense={openEditModal}
              onPatchField={handlePatchField}
              onRequestDelete={setDeleteTarget}
            />
          )}

          {activeView === 'categories' && (
            <CategoriesView
              summaries={categorySummaries}
              currency={currency}
              theme={theme}
              onFilterByCategory={(cat) => handleJumpToExpenses(cat)}
              onAddExpense={openCreateModal}
            />
          )}

          {activeView === 'monthly' && (
            <MonthlyView
              expenses={expenses}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              monthlyHistory={monthlyHistory}
              currency={currency}
              theme={theme}
              onChangeMonthYear={(year, month) => {
                setSelectedYear(year);
                setSelectedMonth(month);
              }}
              onInspectExpense={(e) => setInspectedExpenseId(e.id)}
            />
          )}
        </main>
      </div>

      {/* Create / Edit Modal */}
      <ExpenseModal
        open={modalOpen}
        mode={modalMode}
        initialExpense={editingExpense}
        existingCategories={availableCategories}
        currency={currency}
        onSave={handleSaveExpense}
        onClose={() => setModalOpen(false)}
      />

      {/* Detail Inspect Drawer */}
      <ExpenseDrawer
        expense={inspectedExpense}
        currency={currency}
        categoryTotal={inspectedCategoryTotal}
        allTimeTotal={allTimeTotal}
        onClose={() => setInspectedExpenseId(null)}
        onEdit={(expense) => {
          setInspectedExpenseId(null);
          openEditModal(expense);
        }}
        onRequestDelete={(expense) => setDeleteTarget(expense)}
      />

      {/* Inline Delete Confirmation */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete expense?"
        description={
          deleteTarget
            ? `This will permanently remove "${deleteTarget.title}" (#${deleteTarget.id}) from your account ledger.`
            : ''
        }
        confirmLabel="Delete Expense"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-lg ${
            toast.isError
              ? 'border-rose-200 dark:border-rose-900/60 bg-rose-600 text-white'
              : 'border-slate-200 dark:border-slate-700 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
