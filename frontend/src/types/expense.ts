export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type SortField = 'date' | 'amount' | 'id' | 'title' | 'category';
export type SortDirection = 'asc' | 'desc';

export type ActiveView = 'overview' | 'expenses' | 'categories' | 'monthly';

export type EditableExpenseField = 'title' | 'amount' | 'category' | 'date';

export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string; // yyyy-MM-dd
}

export interface ExpenseInput {
  title: string;
  amount: number;
  category: string;
  date: string;
}

export interface StoredExpense extends Expense {
  userId: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface StoredAccount extends UserProfile {
  salt: string;
  passwordHash: string;
}

export interface ExpenseFilterState {
  search: string;
  category: string; // 'All' or specific category name
  startDate: string;
  endDate: string;
  sortBy: SortField;
  sortDirection: SortDirection;
}

export interface ValidationErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
  email?: string;
  password?: string;
  name?: string;
}

export interface CategorySummary {
  category: string;
  total: number;
  count: number;
  average: number;
  maxAmount: number;
  share: number; // 0..100
  color: string;
}

export interface MonthlyTotalPoint {
  key: string; // yyyy-MM
  year: number;
  month: number; // 1..12
  label: string; // e.g., "Dec 2026"
  shortLabel: string; // e.g., "Dec"
  total: number;
  count: number;
}
