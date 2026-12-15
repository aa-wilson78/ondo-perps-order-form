import type { ReactNode } from 'react';
import './KeyValueRow.css';

export type ValueTone = 'default' | 'muted' | 'warning' | 'positive' | 'negative';

export interface KeyValueRowProps {
  label: ReactNode;
  value: ReactNode;
  valueTone?: ValueTone;
}

/** A label/value pair. Rendered as dt/dd, so a group of rows must sit inside a <dl>. */
export function KeyValueRow({ label, value, valueTone = 'default' }: KeyValueRowProps) {
  return (
    <div className="perps-kv">
      <dt className="perps-kv__label">{label}</dt>
      <dd className={`perps-kv__value perps-kv__value--${valueTone}`}>{value}</dd>
    </div>
  );
}
