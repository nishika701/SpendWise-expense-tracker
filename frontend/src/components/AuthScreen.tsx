import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Moon, Sun, User } from 'lucide-react';
import { authApi, getUserProfileFromToken, saveStoredToken } from '../services/api';
import type { UserProfile, ValidationErrors } from '../types/expense';
import { AUTH_DESK_IMAGE_URL } from '../utils/constants';
import { isValidEmail } from '../utils/formatters';

interface AuthScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAuthenticated: (user: UserProfile, token: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  theme,
  onToggleTheme,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setErrors({});
    setFormError(null);
    setSuccessMessage(null);
  };

  const validate = (): boolean => {
    const next: ValidationErrors = {};
    if (mode === 'register' && !name.trim()) {
      next.name = 'Full name is required.';
    }
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!isValidEmail(email)) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (mode === 'register' && password.length < 6) {
      next.password = 'Use at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const rawToken = await authApi.login({ email, password });
        const token =
          typeof rawToken === 'string'
            ? rawToken.trim()
            : (rawToken as unknown as { token?: string })?.token?.trim() || '';

        if (!token) {
          setFormError('Invalid response received from server.');
          return;
        }

        saveStoredToken(token);
        const profile = getUserProfileFromToken(token) ?? {
          id: email.trim().toLowerCase(),
          name: email.trim().split('@')[0],
          email: email.trim().toLowerCase(),
          createdAt: new Date().toISOString().slice(0, 10),
        };
        onAuthenticated(profile, token);
      } else {
        await authApi.register({ username: name, email, password });
        setMode('login');
        setPassword('');
        setErrors({});
        setSuccessMessage('Account created successfully. You can now sign in.');
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to reach server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setFormError(null);
    setSuccessMessage(null);
    setDemoLoading(true);
    try {
      const rawToken = await authApi.demoLogin();
      const token =
        typeof rawToken === 'string'
          ? rawToken.trim()
          : (rawToken as unknown as { token?: string })?.token?.trim() || '';

      if (!token) {
        setFormError('Invalid response received from server.');
        return;
      }

      saveStoredToken(token);
      const profile = getUserProfileFromToken(token) ?? {
        id: 'demo@spendwise.app',
        name: 'Demo User',
        email: 'demo@spendwise.app',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onAuthenticated(profile, token);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F8F9FA] dark:bg-[#0A0D12] text-slate-900 dark:text-slate-100">
      {/* Left editorial photography panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-slate-900">
        {!imgFailed ? (
          <img
            src={AUTH_DESK_IMAGE_URL}
            alt="Minimalist desk with linen ledger notebook and dark teal ceramic mug"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F766E] via-[#134E4A] to-[#0B1117]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/35" />

        <div className="relative z-10 p-10">
          <span className="font-display text-2xl font-bold tracking-tight text-white">
            SpendWise
          </span>
        </div>

        <div className="relative z-10 p-10 max-w-lg space-y-4">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white">
            Every personal expense, organized in one quiet ledger.
          </h1>
          <p className="text-base text-slate-200/90 leading-relaxed">
            Track spending by category, compare monthly totals, filter by date range, and edit entries inline. Your account is secured with JWT authentication and synced to the cloud.
          </p>
          <div className="pt-4 border-t border-white/15 flex items-center gap-4 text-xs text-slate-300">
            <span>JWT Secured</span>
            <span aria-hidden="true">·</span>
            <span>User-Scoped Ledgers</span>
            <span aria-hidden="true">·</span>
            <span>CSV Export</span>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-16">
        <div className="flex items-center justify-between">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white lg:hidden">
            SpendWise
          </span>
          <span className="hidden lg:inline text-sm text-slate-500 dark:text-slate-400">
            Personal Expense Tracker
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131B24] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>

        <div className="mx-auto w-full max-w-md py-10">
          <div className="space-y-2 mb-8">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {mode === 'login' ? 'Sign in to SpendWise' : 'Create your account'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {mode === 'login'
                ? 'Access your personal ledger, filters, and monthly summaries.'
                : 'Start a fresh expense ledger scoped exclusively to your email.'}
            </p>
          </div>

          {/* Mode switch */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2 px-4 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white dark:bg-[#131B24] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2 px-4 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white dark:bg-[#131B24] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {successMessage && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Full name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Sharma"
                    autoComplete="name"
                    className={`w-full rounded-lg border bg-white dark:bg-[#131B24] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                      errors.name
                        ? 'border-rose-500 dark:border-rose-500'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.name}</p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  autoComplete="email"
                  className={`w-full rounded-lg border bg-white dark:bg-[#131B24] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    errors.email
                      ? 'border-rose-500 dark:border-rose-500'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className={`w-full rounded-lg border bg-white dark:bg-[#131B24] pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    errors.password
                      ? 'border-rose-500 dark:border-rose-500'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{errors.password}</p>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
              >
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || demoLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 disabled:opacity-60 text-white dark:text-slate-900 text-sm font-medium py-2.5 px-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white"
            >
              <span>
                {submitting
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-5">
              <div className="relative flex items-center justify-center mb-4">
                <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
                <span className="bg-[#F8F9FA] dark:bg-[#0A0D12] px-3 text-xs text-slate-400 shrink-0">
                  or explore with sample data
                </span>
                <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              </div>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={submitting || demoLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131B24] hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-60 text-slate-800 dark:text-slate-100 text-sm font-medium py-2.5 px-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              >
                <User className="h-4 w-4 text-[#0F766E]" />
                <span>{demoLoading ? 'Launching demo...' : 'Try Demo Account'}</span>
              </button>
            </div>
          )}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-500">
          Powered by Spring Boot, PostgreSQL, and stateless JWT authentication.
        </p>
      </div>
    </div>
  );
};
