import { describe, expect, it } from 'vitest';
import { ACCOUNT, EXAMPLE_ORDERS, MARKETS } from './markets';
import { clampLeverage, deriveOrder, maxAffordableSize, validateOrder } from './order';

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

describe('validateOrder: every example order in the brief lands in its expected state', () => {
  for (const o of EXAMPLE_ORDERS) {
    it(`${o.market} ${o.side} ${o.size} @ ${o.leverage}x -> ${o.expect}`, () => {
      const v = validateOrder({ ...o, market: MARKETS[o.market], balance: ACCOUNT.availableBalance });
      expect(v.status).toBe(o.expect);
    });
  }
});

describe('deriveOrder: brief formulas', () => {
  const btc = MARKETS['BTC-PERP'];
  it('BTC long 0.05 @ 20x', () => {
    const d = deriveOrder({ market: btc, side: 'long', size: 0.05, leverage: 20 });
    expect(round(d.orderValue)).toBe(3421.03);
    expect(round(d.marginRequired)).toBe(171.05);
    expect(round(d.fee)).toBe(0.54);
    expect(round(d.liquidationPrice)).toBe(64999.48);
    expect(d.liquidationDistance).toBe(0.05);
    expect(d.risk).toBe('default');
  });
  it('short liquidation sits above entry', () => {
    const d = deriveOrder({ market: btc, side: 'short', size: 2, leverage: 20 });
    expect(round(d.liquidationPrice)).toBe(71841.53);
    expect(round(d.marginRequired)).toBe(6842.05);
  });
  it('risk is high only above the market default leverage', () => {
    expect(deriveOrder({ market: btc, side: 'long', size: 0.05, leverage: 20 }).risk).toBe('default');
    expect(deriveOrder({ market: btc, side: 'long', size: 0.05, leverage: 21 }).risk).toBe('high');
    expect(deriveOrder({ market: MARKETS['SOL-PERP'], side: 'long', size: 1, leverage: 6 }).risk).toBe('high');
  });
  it('size changes margin but not liquidation', () => {
    const a = deriveOrder({ market: btc, side: 'long', size: 0.05, leverage: 20 });
    const b = deriveOrder({ market: btc, side: 'long', size: 0.1, leverage: 20 });
    expect(round(b.marginRequired)).toBe(342.1);
    expect(b.liquidationPrice).toBe(a.liquidationPrice);
  });
});

describe('fixes and messages match the Figma error states', () => {
  it('below minimum', () => {
    const v = validateOrder({ market: MARKETS['BTC-PERP'], side: 'long', size: 0.0005, leverage: 20, balance: 2500 });
    expect(v.message).toBe('Enter at least 0.0010 BTC.');
    expect(v.action).toEqual({ label: 'Use min', size: 0.001 });
  });
  it('above maximum', () => {
    const v = validateOrder({ market: MARKETS['ETH-PERP'], side: 'long', size: 600, leverage: 10, balance: 2500 });
    expect(v.message).toBe('Enter 500 ETH or less.');
    expect(v.action?.label).toBe('Use 500 ETH');
  });
  it('insufficient balance: Use max fits the margin at current leverage', () => {
    const v = validateOrder({ market: MARKETS['BTC-PERP'], side: 'short', size: 2, leverage: 20, balance: 2500 });
    expect(v.message).toBe('Not enough margin. Lower the amount or raise leverage.');
    expect(v.action?.size).toBe(0.7307);
    const fixed = validateOrder({ market: MARKETS['BTC-PERP'], side: 'short', size: v.action!.size, leverage: 20, balance: 2500 });
    expect(fixed.status).toBe('valid');
  });
  it('empty input shows no error', () => {
    expect(validateOrder({ market: MARKETS['BTC-PERP'], side: 'long', size: 0, leverage: 20, balance: 2500 }).status).toBe('empty');
  });
});

describe('helpers', () => {
  it('maxAffordableSize rounds down to size precision', () => {
    expect(maxAffordableSize(MARKETS['BTC-PERP'], 20, 2500)).toBe(0.7307);
  });
  it('clampLeverage keeps leverage in range', () => {
    expect(clampLeverage(MARKETS['SOL-PERP'], 50)).toBe(20);
    expect(clampLeverage(MARKETS['SOL-PERP'], 0)).toBe(1);
  });
});
