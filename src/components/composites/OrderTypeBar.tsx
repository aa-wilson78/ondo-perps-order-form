import { SegmentedControl } from '../primitives/SegmentedControl';
import { Button } from '../primitives/Button';
import './composites.css';

export type OrderType = 'market' | 'limit' | 'twap';

/** Market only in this take-home; Limit and TWAP are shown disabled (backlog). */
export function OrderTypeBar({ leverage, onLeverageClick }: { leverage: number; onLeverageClick?: () => void }) {
  return (
    <div className="perps-order-type-bar">
      <SegmentedControl<OrderType>
        size="sm"
        ariaLabel="Order type"
        value="market"
        onChange={() => {}}
        items={[
          { value: 'market', label: 'Market' },
          { value: 'limit', label: 'Limit', disabled: true },
          { value: 'twap', label: 'TWAP', disabled: true },
        ]}
      />
      <Button
        className="perps-order-type-bar__margin"
        variant="subtle"
        label={`Cross ${leverage}x`}
        aria-label={`Cross ${leverage}x, edit leverage`}
        onClick={onLeverageClick}
      />
    </div>
  );
}
