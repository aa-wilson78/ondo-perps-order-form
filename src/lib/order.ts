// Order logic: pure functions, no UI. Components only display what these return,
// so every number on the form follows the brief's formulas by construction.

import type { Market, Side } from './markets';

export interface OrderInput {
  market: Market;
  side: Side;
  /** Size in the base asset (BTC, ETH, SOL). */
  size: number;
  leverage: number;
}

export type Risk = 'default' | 'high';

export interface DerivedOrder {
  orderValue: number;
  marginRequired: number;
  fee: number;
  liquidationPrice: number;
  /** Distance from entry to liquidation, as a fraction (0.05 = 5%). */
  liquidationDistance: number;
  risk: Risk;
}

/** Brief formulas, plus the risk rule: High risk when leverage is above the market's default. */
export function deriveOrder({ market, side, size, leverage }: OrderInput): DerivedOrder {
  const orderValue = size * market.markPrice;
  const liquidationDistance = 1 / leverage;
  return {
    orderValue,
    marginRequired: orderValue / leverage,
    fee: orderValue * market.feeRate,
    liquidationPrice: side === 'long'
      ? market.markPrice * (1 - liquidationDistance)
      : market.markPrice * (1 + liquidationDistance),
    liquidationDistance,
    risk: leverage > market.leverage.default ? 'high' : 'default',
  };
}

export type OrderError = 'belowMinimum' | 'aboveMaximum' | 'insufficientBalance';

export interface Validation {
  /** 'empty' means nothing entered yet: no error shown, CTA not actionable. */
  status: 'empty' | 'valid' | OrderError;
  message?: string;
  /** The one-tap fix shown next to the message. */
  action?: { label: string; size: number };
}

export interface ValidationInput extends OrderInput {
  balance: number;
}

/** Trim trailing zeros only for whole numbers, so 500.000 reads "500" but 0.0010 keeps its precision. */
export const formatSize = (size: number, precision: number) =>
  Number.isInteger(size) ? String(size) : size.toFixed(precision);

/** Largest size the balance covers at this leverage, rounded down to the market's size precision. */
export function maxAffordableSize(market: Market, leverage: number, balance: number) {
  const factor = 10 ** market.sizePrecision;
  return Math.floor(((balance * leverage) / market.markPrice) * factor) / factor;
}

/** Checks, in order: minimum, maximum, then margin. Messages and fixes match the Figma error states. */
export function validateOrder(input: ValidationInput): Validation {
  const { market, size, leverage, balance } = input;
  const unit = market.baseAsset;
  if (!(size > 0)) return { status: 'empty' };

  if (size < market.minOrderSize) {
    const min = formatSize(market.minOrderSize, market.sizePrecision);
    return {
      status: 'belowMinimum',
      message: `Enter at least ${min} ${unit}.`,
      action: { label: 'Use min', size: market.minOrderSize },
    };
  }
  if (size > market.maxOrderSize) {
    const max = formatSize(market.maxOrderSize, market.sizePrecision);
    return {
      status: 'aboveMaximum',
      message: `Enter ${max} ${unit} or less.`,
      action: { label: `Use ${max} ${unit}`, size: market.maxOrderSize },
    };
  }
  if (deriveOrder(input).marginRequired > balance) {
    return {
      status: 'insufficientBalance',
      message: 'Not enough margin. Lower the amount or raise leverage.',
      action: { label: 'Use max', size: maxAffordableSize(market, leverage, balance) },
    };
  }
  return { status: 'valid' };
}

/** Keeps leverage inside the market's range when switching markets or typing a value. */
export const clampLeverage = (market: Market, leverage: number) =>
  Math.min(market.leverage.max, Math.max(market.leverage.min, Math.round(leverage)));
