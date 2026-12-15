import './Chip.css';

export type ChipTone = 'promo' | 'warning' | 'danger' | 'neutral';

export function Chip({ label, tone = 'neutral' }: { label: string; tone?: ChipTone }) {
  return <span className={`perps-chip perps-chip--${tone}`}>{label}</span>;
}
