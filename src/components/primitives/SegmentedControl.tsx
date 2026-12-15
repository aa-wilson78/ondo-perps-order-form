import { useRef, type KeyboardEvent } from 'react';
import './SegmentedControl.css';

export type SegmentTone = 'neutral' | 'long' | 'short';

export interface SegmentItem<T extends string> {
  value: T;
  label: string;
  tone?: SegmentTone;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  size?: 'sm' | 'md';
  items: SegmentItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

/**
 * A radio group: arrow keys move and select, Tab leaves the group.
 * The selected background is one element that slides (motion spec 1).
 */
export function SegmentedControl<T extends string>({ size = 'md', items, value, onChange, ariaLabel }: SegmentedControlProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const index = items.findIndex((i) => i.value === value);
  const tone = items[index]?.tone ?? 'neutral';

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    for (let n = 1; n <= items.length; n++) {
      const next = (index + step * n + items.length) % items.length;
      if (!items[next].disabled) {
        onChange(items[next].value);
        refs.current[next]?.focus();
        return;
      }
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`perps-segmented perps-segmented--${size}`}
      style={{ ['--count' as string]: items.length, ['--index' as string]: Math.max(index, 0) }}
      onKeyDown={onKeyDown}
    >
      <span className={`perps-segmented__indicator perps-segmented__indicator--${tone}`} aria-hidden />
      {items.map((item, i) => {
        const selected = i === index;
        return (
          <button
            key={item.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            className={`perps-segmented__item perps-segmented__item--${item.tone ?? 'neutral'}${selected ? ' is-selected' : ''}`}
            onClick={() => onChange(item.value)}
          >
            {item.tone && item.tone !== 'neutral' && <span className="perps-segmented__dot" aria-hidden />}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
