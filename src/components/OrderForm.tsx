import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MARKETS, type Side } from '../lib/markets';
import { clampLeverage, deriveOrder, validateOrder } from '../lib/order';
import { EMPTY, percent, usd, usdc } from '../lib/format';
import { KeyValueRow } from './primitives/KeyValueRow';
import { ListRow } from './primitives/ListRow';
import { Alert } from './primitives/Alert';
import { Collapse } from './Collapse';
import { OrderTypeBar } from './composites/OrderTypeBar';
import { SideSwitch } from './composites/SideSwitch';
import { AmountField } from './composites/AmountField';
import { LeverageControl } from './composites/LeverageControl';
import { TPSLGroup, type TPSL } from './composites/TPSLGroup';
import { OrderSummary } from './composites/OrderSummary';
import { TradeCTA, type TradeCTAMode } from './composites/TradeCTA';
import './OrderForm.css';

export interface OrderFormPreset {
  market: keyof typeof MARKETS;
  side: Side;
  amount: string;
  leverage: number;
  /** Start as if the trader already left the amount field (shows the below-minimum error). */
  amountTouched?: boolean;
  tpslExpanded?: boolean;
  tpsl?: TPSL;
}

export interface OrderFormProps {
  preset: OrderFormPreset;
  signedIn: boolean;
  balance: number;
  marketClosed: boolean;
  onSignIn?: () => void;
  onFund?: () => void;
}

/**
 * The only stateful piece. Every number comes from deriveOrder, every error from validateOrder;
 * components just display them, so the form can't disagree with the brief's formulas.
 */
export function OrderForm({ preset, signedIn, balance, marketClosed, onSignIn, onFund }: OrderFormProps) {
  const market = MARKETS[preset.market];
  const [side, setSide] = useState<Side>(preset.side);
  const [amount, setAmount] = useState(preset.amount);
  const [leverage, setLeverage] = useState(clampLeverage(market, preset.leverage));
  const [touched, setTouched] = useState(!!preset.amountTouched);
  const [reduceOnly, setReduceOnly] = useState(false);
  const [tpslExpanded, setTpslExpanded] = useState(!!preset.tpslExpanded);
  const [tpsl, setTpsl] = useState<TPSL>(preset.tpsl ?? { takeProfit: '', stopLoss: '' });
  const [submitting, setSubmitting] = useState(false);
  const leverageBox = useRef<HTMLInputElement>(null);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const size = Number(amount) || 0;
  const order = deriveOrder({ market, side, size, leverage });
  const validation = validateOrder({ market, side, size, leverage, balance });

  // Below minimum waits for blur (the trader may still be typing "0.00…"); the others show while typing.
  const showError = validation.status === 'belowMinimum' ? touched : validation.status !== 'valid' && validation.status !== 'empty';
  const hasOrder = signedIn && size > 0;

  const mode: TradeCTAMode = !signedIn ? 'signIn'
    : balance <= 0 ? 'fund'
    : submitting ? 'loading'
    : validation.status !== 'valid' ? 'blocked'
    : side;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'signIn') return onSignIn?.();
    if (mode === 'fund') return onFund?.();
    if (mode !== 'long' && mode !== 'short') return;
    setSubmitting(true);
    timer.current = window.setTimeout(() => setSubmitting(false), 1200);
  };

  const tone = side === 'long' ? 'positive' : 'negative';

  return (
    <form className="perps-order-form" aria-label={`${market.symbol} order`} onSubmit={onSubmit} noValidate>
      <OrderTypeBar leverage={leverage} onLeverageClick={() => leverageBox.current?.focus()} />
      <SideSwitch side={side} onChange={setSide} />

      <div className="perps-order-form__group">
        <dl className="perps-order-form__balance">
          <KeyValueRow label="Available Perps Margin" value={signedIn ? usdc(balance) : EMPTY} />
        </dl>
        <AmountField
          market={market}
          value={amount}
          disabled={!signedIn}
          onChange={setAmount}
          onBlur={() => setTouched(true)}
          validation={showError ? validation : undefined}
          onFix={(s) => { setAmount(String(s)); setTouched(true); }}
        />
      </div>

      <LeverageControl
        ref={leverageBox}
        value={leverage}
        min={market.leverage.min}
        max={market.leverage.max}
        tone={tone}
        onChange={setLeverage}
      />

      <div className="perps-order-form__toggles">
        <ListRow label="Reduce Only" checked={reduceOnly} onChange={setReduceOnly} />
        <TPSLGroup
          expanded={tpslExpanded}
          onExpandedChange={setTpslExpanded}
          value={tpsl}
          onChange={setTpsl}
          side={side}
          markPrice={market.markPrice}
          pricePrecision={market.pricePrecision}
        />
      </div>

      <OrderSummary
        liquidation={hasOrder ? usd(order.liquidationPrice) : EMPTY}
        distance={hasOrder ? percent(order.liquidationDistance) : undefined}
        risk={order.risk}
        margin={hasOrder ? usdc(order.marginRequired) : EMPTY}
        marginTone={validation.status === 'insufficientBalance' ? 'negative' : 'default'}
        orderValue={hasOrder ? usd(order.orderValue) : EMPTY}
        price={hasOrder ? usd(market.markPrice) : EMPTY}
        netPosition={hasOrder ? `${side === 'long' ? 'Long' : 'Short'} ${amount} ${market.baseAsset}` : EMPTY}
        fee={hasOrder ? usdc(order.fee) : EMPTY}
      />

      <Collapse open={marketClosed}>
        <div className="perps-order-form__alert">
          <Alert
            severity="warning"
            body="This underlying market is closed. Liquidity and some safeguards are limited after hours."
            action="Learn more"
          />
        </div>
      </Collapse>

      <TradeCTA mode={mode} side={side} asset={market.baseAsset} />
    </form>
  );
}
