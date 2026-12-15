import type { ButtonHTMLAttributes } from 'react';
import './Button.css';

export type ButtonVariant = 'long' | 'short' | 'inverse' | 'subtle';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string;
  variant?: ButtonVariant;
  /** Figma State=pressed is held on while an order is submitting. */
  busy?: boolean;
}

/** Hover and pressed come from CSS; disabled from the prop. They match Figma's State values. */
export function Button({ label, variant = 'subtle', busy, className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`perps-button perps-button--${variant}${busy ? ' is-busy' : ''} ${className}`.trim()}
      aria-busy={busy || undefined}
      {...rest}
    >
      {label}
    </button>
  );
}
