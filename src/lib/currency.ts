const formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** 15000 -> "15,000 DZD" */
export function formatMoney(value: number) {
  return `${formatter.format(Math.round(value))} DZD`;
}

/** 15000 -> "15,000" (when the unit is already shown elsewhere) */
export function formatNumber(value: number) {
  return formatter.format(Math.round(value));
}

/** 1500000 -> "1.5M DZD", for tight chart axes and cramped cards. */
export function formatCompactMoney(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M DZD`;
  if (abs >= 10_000) return `${(value / 1000).toFixed(abs >= 100_000 ? 0 : 1)}K DZD`;
  return formatMoney(value);
}

/** Accepts "15 000", "15,000", "15.000" and returns 15000. */
export function parseMoney(input: string) {
  const digits = input.replace(/[^\d]/g, '');
  if (!digits) return 0;
  return Number.parseInt(digits, 10);
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}
