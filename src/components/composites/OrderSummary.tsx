import { KeyValueRow, type ValueTone } from '../primitives/KeyValueRow';
import { Chip } from '../primitives/Chip';
import type { Risk } from '../../lib/order';
import './composites.css';

export interface OrderSummaryProps {
  liquidation: string;
  margin: string;
  marginTone?: ValueTone;
  fee: string;
  risk: Risk;
  /** "5% from entry"; omitted when there is no order yet. */
  distance?: string;
  orderValue: string;
  price: string;
  netPosition: string;
}

/**
 * Figma OrderSummary: the risk chain first (liquidation, then margin), details after the divider.
 * Values update instantly; numbers never animate (motion spec principle).
 */
export function OrderSummary({ liquidation, margin, marginTone = 'default', fee, risk, distance, orderValue, price, netPosition }: OrderSummaryProps) {
  return (
    <section className="perps-summary" aria-label="Order summary">
      <dl className="perps-summary__risk">
        <div className="perps-summary__liquidation">
          <dt>Est. Liquidation Price</dt>
          <dd>
            <span className="perps-summary__big">{liquidation}</span>
            {distance && (
              <Chip tone={risk === 'high' ? 'warning' : 'neutral'} label={risk === 'high' ? `High risk · ${distance}` : `${distance} from entry`} />
            )}
          </dd>
        </div>
        <div className="perps-summary__margin">
          <dt>Margin Required</dt>
          <dd className={`perps-summary__mid perps-kv__value--${marginTone}`}>{margin}</dd>
        </div>
      </dl>
      <hr className="perps-summary__divider" />
      <dl className="perps-summary__details">
        <KeyValueRow label="Order Value" value={orderValue} />
        <KeyValueRow label="Est. Price" value={price} />
        <KeyValueRow label="Current Position" value="–" />
        <KeyValueRow label="Net Position" value={netPosition} />
        <KeyValueRow label={<>Fee (0.0158%) <Chip tone="promo" label="55% Off" /></>} value={fee} />
        <KeyValueRow label="Slippage" value="Est. — | Max 8%" />
      </dl>
    </section>
  );
}
