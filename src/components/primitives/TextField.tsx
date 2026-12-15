import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Collapse } from '../Collapse';
import { useLatched } from '../useLatched';
import './TextField.css';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Message under the field. In the error state it is announced and tied to the input. */
  helper?: string;
  action?: string;
  showAction?: boolean;
  onAction?: () => void;
  /** Figma State. empty, focus and filled come from the input itself; only error and disabled are set. */
  state?: 'default' | 'error' | 'disabled';
  /** Figma "Suffix icon" instance swap. */
  suffix?: ReactNode;
}

export function TextField({
  label, value, onChange, helper, action, showAction = true, onAction, state = 'default', suffix, ...input
}: TextFieldProps) {
  const id = useId();
  const helperId = `${id}-helper`;
  const shown = useLatched(helper ? { helper, action } : undefined);
  const error = state === 'error';
  return (
    <div className={`perps-text-field perps-text-field--${state}`}>
      <div className="perps-text-field__field">
        <label htmlFor={id} className="perps-text-field__label">{label}</label>
        <input
          id={id}
          className="perps-text-field__input"
          value={value}
          disabled={state === 'disabled'}
          aria-invalid={error || undefined}
          aria-describedby={helper ? helperId : undefined}
          onChange={(e) => onChange(e.target.value)}
          {...input}
        />
        {suffix && <span className="perps-text-field__suffix">{suffix}</span>}
      </div>
      <Collapse open={!!helper} speed="fast">
        <div className="perps-text-field__helper-row">
          <span id={helperId} className="perps-text-field__helper" aria-live="polite">{shown?.helper}</span>
          {showAction && shown?.action && (
            <button type="button" className="perps-text-field__action" onClick={onAction}>{shown.action}</button>
          )}
        </div>
      </Collapse>
    </div>
  );
}
