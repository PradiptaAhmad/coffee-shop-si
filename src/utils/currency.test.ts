import { describe, expect, it } from 'vitest';
import { formatIDR } from './currency';

describe('formatIDR', () => {
  it('formats zero cleanly', () => {
    expect(formatIDR(0)).toBe('Rp 0');
    expect(formatIDR(-0)).toBe('Rp 0');
  });

  it('formats standard specialty coffee prices in Indonesian Rupiah', () => {
    expect(formatIDR(38000)).toBe('Rp 38.000');
    expect(formatIDR(145000)).toBe('Rp 145.000');
    expect(formatIDR(1250000)).toBe('Rp 1.250.000');
  });

  it('rounds decimals and handles negative or non-finite values gracefully', () => {
    expect(formatIDR(145000.4)).toBe('Rp 145.000');
    expect(formatIDR(145000.6)).toBe('Rp 145.001');
    expect(formatIDR(-15000)).toBe('-Rp 15.000');
    expect(formatIDR(Number.NaN)).toBe('Rp 0');
    expect(formatIDR(Number.POSITIVE_INFINITY)).toBe('Rp 0');
  });
});
