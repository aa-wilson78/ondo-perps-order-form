import type { ReactNode } from 'react';
import './Collapse.css';

/**
 * Height + opacity reveal used by the helper row, TP/SL fields and the alert.
 * Opens at base/enter and closes at fast/exit (motion spec 3, 4 and 5).
 * Closed content is inert, so it leaves the tab order and the accessibility tree.
 */
export function Collapse({ open, speed = 'base', children }: {
  open: boolean;
  /** Entrance duration: 'base' for layout entrances, 'fast' for field errors. */
  speed?: 'base' | 'fast';
  children: ReactNode;
}) {
  const inert = open ? {} : { inert: '' };
  return (
    <div className={`perps-collapse perps-collapse--${speed}${open ? ' is-open' : ''}`} {...inert}>
      <div className="perps-collapse__inner">{children}</div>
    </div>
  );
}
