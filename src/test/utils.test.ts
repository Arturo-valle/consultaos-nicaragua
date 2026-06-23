import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, getInitials, getStatusColor, getStatusLabel } from '@/lib/utils';

describe('formatCurrency', () => {
  it('formats NIO currency correctly', () => {
    const result = formatCurrency(500);
    expect(result).toContain('500');
  });

  it('formats zero correctly', () => {
    const result = formatCurrency(0);
    expect(result).toContain('0');
  });

  it('formats large numbers', () => {
    const result = formatCurrency(15000);
    expect(result).toContain('15');
  });
});

describe('getInitials', () => {
  it('returns initials from full name', () => {
    expect(getInitials('Juan Pérez')).toBe('JP');
  });

  it('returns single initial for single name', () => {
    expect(getInitials('Juan')).toBe('J');
  });

  it('handles empty string', () => {
    expect(getInitials('')).toBe('');
  });

  it('handles three names', () => {
    expect(getInitials('Juan Carlos Pérez')).toBe('JC');
  });
});

describe('getStatusLabel', () => {
  it('returns correct label for verified', () => {
    expect(getStatusLabel('verified')).toBeTruthy();
  });

  it('returns correct label for pending', () => {
    expect(getStatusLabel('pending')).toBeTruthy();
  });

  it('returns correct label for rejected', () => {
    expect(getStatusLabel('rejected')).toBeTruthy();
  });
});

describe('getStatusColor', () => {
  it('returns a CSS class string', () => {
    const color = getStatusColor('verified');
    expect(typeof color).toBe('string');
    expect(color.length).toBeGreaterThan(0);
  });
});
