import { TextField } from '../primitives/TextField';
import type { Market } from '../../lib/markets';
import type { Validation } from '../../lib/order';
import './composites.css';

export interface AmountFieldProps {
  market: Market;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Only pass a validation when its error should be visible (the form decides when). */
  validation?: Validation;
  onFix?: (size: number) => void;
  disabled?: boolean;
}

/** Arrows icon from the Figma suffix slot. The unit switch it implies is in the backlog. */
const SwapIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M3 5.5h9.5M10 3l2.5 2.5L10 8M13 10.5H3.5M6 8l-2.5 2.5L6 13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Figma AmountField: TextField with the market's unit, decimal keyboard, and the one-tap fix. */
export function AmountField({ market, value, onChange, onBlur, validation, onFix, disabled }: AmountFieldProps) {
  const error = !!validation?.message;
  return (
    <TextField
      label={`Amount ${market.baseAsset}`}
      value={value}
      placeholder="0.00"
      inputMode="decimal"
      autoComplete="off"
      state={disabled ? 'disabled' : error ? 'error' : 'default'}
      helper={validation?.message}
      action={validation?.action?.label}
      onAction={() => validation?.action && onFix?.(validation.action.size)}
      onChange={(v) => onChange(v.replace(',', '.').replace(/[^0-9.]/g, ''))}
      onBlur={onBlur}
      suffix={<SwapIcon />}
    />
  );
}
