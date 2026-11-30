/**
 * Format an amount in Indonesian Rupiah (e.g., "Rp 145.000").
 * Handles zero, negative, and non-finite inputs gracefully.
 */
export function formatIDR(amount: number): string {
  if (!Number.isFinite(amount)) {
    return 'Rp 0';
  }

  const rounded = Math.round(amount);
  if (rounded === 0) {
    return 'Rp 0';
  }

  if (rounded < 0) {
    return `-Rp ${Math.abs(rounded).toLocaleString('id-ID')}`;
  }

  return `Rp ${rounded.toLocaleString('id-ID')}`;
}
