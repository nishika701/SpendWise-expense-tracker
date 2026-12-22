import type { CurrencyCode, Expense, ExpenseInput, ValidationErrors } from '../types/expense';
import { CURRENCY_CONFIG, SHORT_MONTH_NAMES } from './constants';

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const cfg = CURRENCY_CONFIG[currency];
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode): string {
  const cfg = CURRENCY_CONFIG[currency];
  if (Math.abs(amount) >= 1000) {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  }
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateReadable(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!Number.isFinite(year) || monthIdx < 0 || monthIdx > 11 || !Number.isFinite(day)) {
    return dateStr;
  }
  return `${SHORT_MONTH_NAMES[monthIdx]} ${day}, ${year}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function validateExpenseInput(input: {
  title: string;
  amount: string | number;
  category: string;
  date: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!input.title.trim()) {
    errors.title = 'Title is required.';
  } else if (input.title.trim().length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  const parsedAmount = typeof input.amount === 'number' ? input.amount : Number(input.amount);
  if (input.amount === '' || input.amount === null || input.amount === undefined) {
    errors.amount = 'Amount is required.';
  } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than 0.';
  }

  if (!input.category.trim()) {
    errors.category = 'Category is required.';
  } else if (input.category.trim().length > 40) {
    errors.category = 'Category must be 40 characters or fewer.';
  }

  if (!input.date.trim()) {
    errors.date = 'Date is required.';
  } else if (!isValidIsoDate(input.date.trim())) {
    errors.date = 'Use a valid date in yyyy-MM-dd format.';
  }

  return errors;
}

export function normalizeExpenseInput(raw: {
  title: string;
  amount: string | number;
  category: string;
  date: string;
}): ExpenseInput {
  return {
    title: raw.title.trim(),
    amount: Math.round(Number(raw.amount) * 100) / 100,
    category: raw.category.trim(),
    date: raw.date.trim(),
  };
}

export function exportExpensesToCsv(expenses: Expense[], filename = 'spendwise-expenses.csv'): void {
  const headers = ['ID', 'Title', 'Amount', 'Category', 'Date'];
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = expenses.map((e) => [e.id, e.title, e.amount.toFixed(2), e.category, e.date].map(escape).join(','));
  const csv = [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
