import { Button, type ButtonVariant } from '../primitives/Button';

export type TradeCTAMode = 'signIn' | 'fund' | 'long' | 'short' | 'blocked' | 'loading';

export interface TradeCTAProps {
  mode: TradeCTAMode;
  /** "BTC": used in "Long BTC" / "Short BTC". */
  asset: string;
  /** Side to show while blocked or loading. */
  side: 'long' | 'short';
  onClick?: () => void;
}

/** Figma TradeCTA. Each mode maps to a Button variant and label, exactly as in the component set. */
export function TradeCTA({ mode, asset, side, onClick }: TradeCTAProps) {
  const sideLabel = `${side === 'long' ? 'Long' : 'Short'} ${asset}`;
  const config: Record<TradeCTAMode, { label: string; variant: ButtonVariant }> = {
    signIn: { label: 'Sign in', variant: 'inverse' },
    fund: { label: 'Fund', variant: 'inverse' },
    long: { label: sideLabel, variant: 'long' },
    short: { label: sideLabel, variant: 'short' },
    blocked: { label: sideLabel, variant: side },
    loading: { label: 'Placing order…', variant: side },
  };
  const { label, variant } = config[mode];
  return (
    <Button
      type="submit"
      className="perps-trade-cta"
      label={label}
      variant={variant}
      disabled={mode === 'blocked'}
      busy={mode === 'loading'}
      onClick={(e) => { if (mode === 'loading') { e.preventDefault(); return; } onClick?.(); }}
    />
  );
}
