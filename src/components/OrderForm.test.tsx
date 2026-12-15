// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { OrderForm, type OrderFormPreset } from './OrderForm';

afterEach(cleanup);
// jsdom has no canvas; axe only uses it for an icon-font heuristic.
HTMLCanvasElement.prototype.getContext = (() => null) as never;

const BTC: OrderFormPreset = { market: 'BTC-PERP', side: 'long', amount: '0.05', leverage: 20 };
const setup = (preset: Partial<OrderFormPreset> = {}, props: Partial<Parameters<typeof OrderForm>[0]> = {}) =>
  render(<OrderForm preset={{ ...BTC, ...preset }} signedIn balance={2500} marketClosed={false} {...props} />);


const amount = () => screen.getByLabelText(/^Amount/);

async function axeViolations(container: HTMLElement) {
  // jsdom has no layout, so contrast is checked by tokens/scripts/contrast.mjs instead.
  const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

describe('OrderForm: accessibility (axe)', () => {
  const states: Array<[string, Partial<OrderFormPreset>, Partial<Parameters<typeof OrderForm>[0]>?]> = [
    ['validLong', {}],
    ['signedOut', { amount: '' }, { signedIn: false }],
    ['belowMinimum', { amount: '0.0005', amountTouched: true }],
    ['insufficientBalance', { side: 'short', amount: '2.0' }],
    ['marketClosed', {}, { marketClosed: true }],
    ['tpslExpanded', { tpslExpanded: true, tpsl: { takeProfit: '75262.55', stopLoss: '' } }],
  ];
  it.each(states)('%s has no axe violations', async (_, preset, props) => {
    const { container } = setup(preset, props);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('OrderForm: behavior', () => {
  it('shows the brief numbers for the valid long example', () => {
    setup();
    const summary = within(screen.getByRole('region', { name: 'Order summary' }));
    expect(summary.getByText('$64,999.48')).toBeTruthy();
    expect(summary.getByText('171.05 USDC')).toBeTruthy();
    expect(summary.getByText('0.54 USDC')).toBeTruthy();
    expect(summary.getByText('5% from entry')).toBeTruthy();
  });

  it('switching side changes liquidation and the CTA', () => {
    setup();
    fireEvent.click(screen.getByRole('radio', { name: 'Short' }));
    expect(screen.getByText('$71,841.53')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Short BTC' })).toBeTruthy();
  });

  it('below minimum waits for blur, blocks the CTA, and Use min fixes it', () => {
    setup({ amount: '' });
    fireEvent.change(amount(), { target: { value: '0.0005' } });
    expect(screen.queryByText('Enter at least 0.0010 BTC.')).toBeNull();
    expect((screen.getByRole('button', { name: 'Long BTC' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.blur(amount());
    expect(screen.getByText('Enter at least 0.0010 BTC.')).toBeTruthy();
    expect(amount().getAttribute('aria-invalid')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Use min' }));
    expect((amount() as HTMLInputElement).value).toBe('0.001');
    expect((screen.getByRole('button', { name: 'Long BTC' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('insufficient margin shows while typing and Use max makes it valid', () => {
    setup({ side: 'short', amount: '' });
    fireEvent.change(amount(), { target: { value: '2.0' } });
    expect(screen.getByText('Not enough margin. Lower the amount or raise leverage.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Use max' }));
    expect((amount() as HTMLInputElement).value).toBe('0.7307');
    expect((screen.getByRole('button', { name: 'Short BTC' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('leverage above the market default shows the high-risk chip', () => {
    setup();
    fireEvent.change(screen.getByRole('slider', { name: 'Leverage' }), { target: { value: '50' } });
    expect(screen.getByText('High risk · 2%')).toBeTruthy();
    expect(screen.getByText('$67,052.09')).toBeTruthy();
  });

  it('typed leverage clamps to the market range on Enter', () => {
    setup();
    const box = screen.getByLabelText('Leverage, 1x to 50x') as HTMLInputElement;
    fireEvent.focus(box);
    fireEvent.change(box, { target: { value: '80' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    fireEvent.blur(box);
    expect(box.value).toBe('50x');
    expect((screen.getByRole('slider', { name: 'Leverage' }) as HTMLInputElement).value).toBe('50');
  });

  it('market closed warns but keeps the CTA enabled', () => {
    setup({}, { marketClosed: true });
    expect(screen.getByRole('status').textContent).toMatch(/market is closed/);
    expect((screen.getByRole('button', { name: 'Long BTC' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('CTA modes: sign in, fund, loading', () => {
    const { rerender } = setup({ amount: '' }, { signedIn: false });
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
    rerender(<OrderForm key="fund" preset={BTC} signedIn balance={0} marketClosed={false} />);
    expect(screen.getByRole('button', { name: 'Fund' })).toBeTruthy();
    rerender(<OrderForm key="trade" preset={BTC} signedIn balance={2500} marketClosed={false} />);
    fireEvent.submit(screen.getByRole('form'));
    expect(screen.getByRole('button', { name: 'Placing order…' }).getAttribute('aria-busy')).toBe('true');
  });

  it('side switch is a radio group that follows arrow keys', () => {
    setup();
    const long = screen.getByRole('radio', { name: 'Long' });
    fireEvent.keyDown(long, { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: 'Short' }).getAttribute('aria-checked')).toBe('true');
  });

  it('TP and Gain stay in sync', () => {
    setup({ tpslExpanded: true });
    fireEvent.change(screen.getByLabelText('Take profit, percent gain'), { target: { value: '10' } });
    expect((screen.getByLabelText('Take profit price') as HTMLInputElement).value).toBe('75262.6');
  });
});
