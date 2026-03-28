import { formatCurrency, formatDate, formatStorage, formatLimit, usagePercent } from '@/utils/format';

describe('formatCurrency', () => {
  it('formats cents to USD string', () => {
    expect(formatCurrency(2900)).toBe('$29.00');
    expect(formatCurrency(0)).toBe('$0.00');
  });
});

describe('formatDate', () => {
  it('returns em dash for null', () => {
    expect(formatDate(null)).toBe('—');
  });
  it('formats ISO date', () => {
    const result = formatDate('2025-06-01T00:00:00.000Z');
    expect(result).toMatch(/2025/);
  });
});

describe('formatStorage', () => {
  it('shows MB for values under 1024', () => {
    expect(formatStorage(500)).toBe('500 MB');
  });
  it('converts to GB for large values', () => {
    expect(formatStorage(2048)).toBe('2.0 GB');
  });
});

describe('formatLimit', () => {
  it('returns Unlimited for null', () => {
    expect(formatLimit(null)).toBe('Unlimited');
  });
  it('formats numbers with locale separators', () => {
    expect(formatLimit(1000)).toBe('1,000');
  });
});

describe('usagePercent', () => {
  it('returns null for unlimited (null limit)', () => {
    expect(usagePercent(500, null)).toBeNull();
  });
  it('calculates percentage correctly', () => {
    expect(usagePercent(50, 100)).toBe(50);
  });
  it('caps at 100%', () => {
    expect(usagePercent(200, 100)).toBe(100);
  });
});
