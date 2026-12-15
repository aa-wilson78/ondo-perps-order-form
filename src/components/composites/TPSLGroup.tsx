import { ListRow } from '../primitives/ListRow';
import { TextField } from '../primitives/TextField';
import { Collapse } from '../Collapse';
import type { Side } from '../../lib/markets';
import './composites.css';

export interface TPSL { takeProfit: string; stopLoss: string }

export interface TPSLGroupProps {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  value: TPSL;
  onChange: (value: TPSL) => void;
  side: Side;
  markPrice: number;
  pricePrecision: number;
}

/** Percent move from mark to the trigger, in the trader's favor for TP and against for SL. */
const pctFrom = (price: string, mark: number, sign: 1 | -1) => {
  const p = Number(price);
  if (!(p > 0)) return '';
  return String(Math.round(((p / mark - 1) * 100 * sign) * 10) / 10);
};
const priceFrom = (pct: string, mark: number, sign: 1 | -1, precision: number) => {
  const n = Number(pct);
  if (pct === '' || !Number.isFinite(n)) return '';
  return (mark * (1 + (n / 100) * sign)).toFixed(precision);
};

/**
 * Figma TPSLGroup. TP and Gain %, SL and Loss % are two views of the same trigger and stay in sync.
 * Expanding does not move focus (motion spec 3).
 */
export function TPSLGroup({ expanded, onExpandedChange, value, onChange, side, markPrice, pricePrecision }: TPSLGroupProps) {
  const up = side === 'long' ? 1 : -1;
  const down = side === 'long' ? -1 : 1;
  const digits = (v: string) => v.replace(',', '.').replace(/[^0-9.]/g, '');
  return (
    <div className="perps-tpsl">
      <ListRow label="Take Profit / Stop Loss" checked={expanded} onChange={onExpandedChange} />
      <Collapse open={expanded}>
        <div className="perps-tpsl__grid">
          <TextField label="TP" inputMode="decimal" placeholder="0.00" value={value.takeProfit}
            aria-label="Take profit price" onChange={(v) => onChange({ ...value, takeProfit: digits(v) })} />
          <TextField label="Gain" inputMode="decimal" placeholder="0" suffix="%" value={pctFrom(value.takeProfit, markPrice, up)}
            aria-label="Take profit, percent gain"
            onChange={(v) => onChange({ ...value, takeProfit: priceFrom(digits(v), markPrice, up, pricePrecision) })} />
          <TextField label="SL" inputMode="decimal" placeholder="0.00" value={value.stopLoss}
            aria-label="Stop loss price" onChange={(v) => onChange({ ...value, stopLoss: digits(v) })} />
          <TextField label="Loss" inputMode="decimal" placeholder="0" suffix="%" value={pctFrom(value.stopLoss, markPrice, down)}
            aria-label="Stop loss, percent loss"
            onChange={(v) => onChange({ ...value, stopLoss: priceFrom(digits(v), markPrice, down, pricePrecision) })} />
        </div>
      </Collapse>
    </div>
  );
}
