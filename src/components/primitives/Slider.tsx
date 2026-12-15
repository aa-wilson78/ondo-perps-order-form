import './Slider.css';

export interface SliderProps {
  tone?: 'positive' | 'negative';
  state?: 'idle' | 'disabled';
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  /** Read out by screen readers, e.g. "20x". */
  valueText: string;
  ariaLabel: string;
  /** True when the value changed from somewhere other than the slider: the thumb travels (motion spec 2b). */
  travel?: boolean;
}

const TICKS = 40;

/**
 * A native range input over the tick graphic, so keyboard, touch and screen readers work for free.
 * The filled ticks are a clipped copy of the track, so the fill animates as one clip instead of 40 ticks.
 */
export function Slider({ tone = 'positive', state = 'idle', min, max, value, onChange, valueText, ariaLabel, travel }: SliderProps) {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  const ticks = Array.from({ length: TICKS }, (_, i) => <span key={i} className="perps-slider__tick" />);
  return (
    <div
      className={`perps-slider perps-slider--${tone}${state === 'disabled' ? ' is-disabled' : ''}${travel ? ' is-travel' : ''}`}
      style={{ ['--pct' as string]: `${pct}%` }}
    >
      <div className="perps-slider__track" aria-hidden>{ticks}</div>
      <div className="perps-slider__fill" aria-hidden><div className="perps-slider__track">{ticks}</div></div>
      <span className="perps-slider__thumb" aria-hidden />
      <input
        className="perps-slider__input"
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        disabled={state === 'disabled'}
        aria-label={ariaLabel}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
