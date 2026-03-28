/**
 * Formatting utilities for currency, dates, and storage.
 */

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(iso));
}

export function formatStorage(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb} MB`;
}

export function formatLimit(value: number | null): string {
  return value === null ? 'Unlimited' : value.toLocaleString();
}

export function usagePercent(used: number, limit: number | null): number | null {
  if (limit === null) return null;
  return Math.min(100, Math.round((used / limit) * 100));
}
