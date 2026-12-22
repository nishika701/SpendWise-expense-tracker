import type { CurrencyCode } from '../types/expense';

const STORAGE_KEYS = {
  theme: 'spendwise_theme_v1',
  currency: 'spendwise_currency_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

export function getSavedTheme(): 'light' | 'dark' {
  const saved = safeRead<string | null>(STORAGE_KEYS.theme, null);
  if (saved === 'dark' || saved === 'light') return saved;
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  safeWrite(STORAGE_KEYS.theme, theme);
}

export function getSavedCurrency(): CurrencyCode {
  const saved = safeRead<string | null>(STORAGE_KEYS.currency, null);
  if (saved === 'INR' || saved === 'USD' || saved === 'EUR' || saved === 'GBP') return saved;
  return 'INR';
}

export function saveCurrency(currency: CurrencyCode): void {
  safeWrite(STORAGE_KEYS.currency, currency);
}
