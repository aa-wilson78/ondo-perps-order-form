import './Switch.css';

export interface SwitchProps {
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  /** Id of the visible label (ListRow passes its own). */
  labelledBy?: string;
}

export function Switch({ checked, disabled, onChange, labelledBy }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      disabled={disabled}
      className={`perps-switch${checked ? ' is-checked' : ''}`}
      onClick={() => onChange?.(!checked)}
    >
      <span className="perps-switch__knob" />
    </button>
  );
}
