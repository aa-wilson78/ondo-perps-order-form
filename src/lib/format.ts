// Display formatting. Kept apart from order.ts so the math stays testable without strings.

const money = (n: number, decimals = 2) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** $64,999.48 */
export const usd = (n: number) => `$${money(n)}`;

/** 171.05 USDC; whole amounts drop the decimals (2,500 USDC). */
export const usdc = (n: number) =>
  `${Number.isInteger(Math.round(n * 100) / 100) ? money(n, 0) : money(n)} USDC`;

/** 5% (whole percents) or 2.5% */
export const percent = (fraction: number) => `${Math.round(fraction * 1000) / 10}%`;

export const EMPTY = '–';
