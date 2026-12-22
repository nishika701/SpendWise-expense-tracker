import authDeskImg from '../assets/images/auth_editorial_desk_1797926260551.jpg';
import type { CurrencyCode } from '../types/expense';

export const AUTH_DESK_IMAGE_URL = authDeskImg;

export const DEFAULT_CATEGORIES = [
  'Food',
  'Housing',
  'Transport',
  'Utilities',
  'Healthcare',
  'Shopping',
  'Entertainment',
  'Education',
  'Travel',
  'Other',
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Housing: '#0F172A',
  Food: '#0F766E',
  Transport: '#334155',
  Utilities: '#475569',
  Healthcare: '#1E5F63',
  Shopping: '#64748B',
  Entertainment: '#3B526B',
  Education: '#1E3A5F',
  Travel: '#52657A',
  Other: '#94A3B8',
};

const FALLBACK_PALETTE = [
  '#0F172A',
  '#0F766E',
  '#334155',
  '#1E3A5F',
  '#475569',
  '#1E5F63',
  '#64748B',
  '#52657A',
];

export function getCategoryColor(category: string): string {
  const exact = CATEGORY_COLORS[category];
  if (exact) return exact;
  let hash = 0;
  for (let i = 0; i < category.length; i += 1) {
    hash = (hash * 31 + category.charCodeAt(i)) % FALLBACK_PALETTE.length;
  }
  return FALLBACK_PALETTE[Math.abs(hash)];
}

export const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; locale: string; label: string }> = {
  INR: { symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  USD: { symbol: '$', locale: 'en-US', label: 'USD ($)' },
  EUR: { symbol: '€', locale: 'de-DE', label: 'EUR (€)' },
  GBP: { symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
};

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;
