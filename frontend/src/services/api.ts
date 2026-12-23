/**
 * Centralized typed API service for the SpendWise Spring Boot backend.
 * Includes resilient VITE_API_URL normalization, JWT injection, and 401 handling.
 */
import type { Expense, ExpenseInput, UserProfile } from '../types/expense';

const TOKEN_STORAGE_KEY = 'spendwise_token';

const getApiBase = (): string => {
  const envUrl = import.meta.env.VITE_API_URL as string | undefined;
  if (!envUrl) {
    return '/api/v1';
  }
  let cleaned = envUrl.trim().replace(/\/+$/, '');

  // If protocol is missing (e.g. domain.up.railway.app), prepend https://
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://') && !cleaned.startsWith('/')) {
    cleaned = `https://${cleaned}`;
  }

  if (!cleaned.endsWith('/api/v1')) {
    cleaned = `${cleaned}/api/v1`;
  }
  return cleaned;
};

const API_BASE = getApiBase();

let onUnauthorizedCallback: (() => void) | null = null;

export function setUnauthorizedHandler(callback: () => void): void {
  onUnauthorizedCallback = callback;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveStoredToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getUserProfileFromToken(token: string): UserProfile | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );
    const payload = JSON.parse(jsonPayload) as {
      sub?: string;
      username?: string;
      email?: string;
      exp?: number;
      iat?: number;
    };

    // Check token expiration if present
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      clearStoredToken();
      return null;
    }

    const email = payload.email || payload.sub || '';
    const name = payload.username || (email ? email.split('@')[0] : 'User');
    return {
      id: email || name,
      name,
      email,
      createdAt: payload.iat ? new Date(payload.iat * 1000).toISOString().slice(0, 10) : '',
    };
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}, token: string | null = null): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearStoredToken();
    if (typeof onUnauthorizedCallback === 'function') {
      onUnauthorizedCallback();
    }
    throw new Error('Session expired. Please sign in again.');
  }

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof body === 'string'
        ? body || 'Request failed.'
        : (body as { message?: string; error?: string })?.message ||
          (body as { message?: string; error?: string })?.error ||
          'Request failed.';
    throw new Error(message);
  }

  return body as T;
}

export const authApi = {
  login: (data: { email: string; password: string }) =>
    request<string>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: data.email.trim(), password: data.password }),
    }),

  register: (data: { username: string; email: string; password: string }) =>
    request<string>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: data.username.trim(),
        email: data.email.trim(),
        password: data.password,
      }),
    }),

  demoLogin: () =>
    request<string>('/auth/demo', {
      method: 'POST',
    }),
};

export const expenseApi = {
  getAll: (token: string) => request<Expense[]>('/expenses', { method: 'GET' }, token),

  create: (payload: ExpenseInput, token: string) =>
    request<Expense>(
      '/expenses',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  update: (id: number, payload: ExpenseInput, token: string) =>
    request<Expense>(
      `/expenses/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  delete: (id: number, token: string) =>
    request<string>(
      `/expenses/${id}`,
      {
        method: 'DELETE',
      },
      token
    ),
};
