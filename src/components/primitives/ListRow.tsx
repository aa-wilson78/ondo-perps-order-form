import { useId } from 'react';
import { Switch } from './Switch';
import './ListRow.css';

export interface ListRowProps {
  label: string;
  state?: 'default' | 'disabled';
  checked: boolean;
  onChange?: (checked: boolean) => void;
}

/** A label with a trailing Switch. The label names the switch for screen readers. */
export function ListRow({ label, state = 'default', checked, onChange }: ListRowProps) {
  const id = useId();
  return (
    <div className={`perps-list-row perps-list-row--${state}`}>
      <span id={id} className="perps-list-row__label">{label}</span>
      <Switch checked={checked} disabled={state === 'disabled'} onChange={onChange} labelledBy={id} />
    </div>
  );
}
