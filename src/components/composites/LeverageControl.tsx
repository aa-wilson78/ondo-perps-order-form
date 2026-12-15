import { useEffect, useId, useRef, useState, forwardRef } from 'react';
import { Slider } from '../primitives/Slider';
import './composites.css';

export interface LeverageControlProps {
  value: number;
  min: number;
  max: number;
  tone: 'positive' | 'negative';
  onChange: (value: number) => void;
  disabled?: boolean;
}

/**
 * Figma LeverageControl: the slider sets leverage, and the value box can be typed into.
 * Dragging is 1:1 (spec 2a). A typed value commits on Enter or blur and the thumb travels to it (spec 2b).
 */
export const LeverageControl = forwardRef<HTMLInputElement, LeverageControlProps>(function LeverageControl(
  { value, min, max, tone, onChange, disabled }, boxRef,
) {
  const labelId = useId();
  const [draft, setDraft] = useState(`${value}x`);
  const [travel, setTravel] = useState(false);
  const editing = useRef(false);

  useEffect(() => { if (!editing.current) setDraft(`${value}x`); }, [value]);

  const commit = () => {
    editing.current = false;
    const n = Math.round(Number(draft.replace(/[^0-9.]/g, '')));
    const next = Number.isFinite(n) && n > 0 ? Math.min(max, Math.max(min, n)) : value;
    setTravel(true);
    onChange(next);
    setDraft(`${next}x`);
  };

  return (
    <div className="perps-leverage" role="group" aria-labelledby={labelId}>
      <span id={labelId} className="perps-leverage__label">Leverage</span>
      <div className="perps-leverage__row">
        <div className="perps-leverage__slider">
          <Slider
            tone={tone}
            state={disabled ? 'disabled' : 'idle'}
            min={min}
            max={max}
            value={value}
            travel={travel}
            ariaLabel="Leverage"
            valueText={`${value}x`}
            onChange={(v) => { setTravel(false); onChange(v); }}
          />
          <div className="perps-leverage__range" aria-hidden>
            <span>{min}x</span><span>{max}x</span>
          </div>
        </div>
        <input
          ref={boxRef}
          className="perps-leverage__box"
          aria-label={`Leverage, ${min}x to ${max}x`}
          inputMode="numeric"
          disabled={disabled}
          value={draft}
          onFocus={(e) => { editing.current = true; e.target.select(); }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
        />
      </div>
    </div>
  );
});
