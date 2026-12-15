import { useState } from 'react';
import { OrderForm, type OrderFormPreset } from './components/OrderForm';
import { EXAMPLE_ORDERS, ACCOUNT } from './lib/markets';
import './styles/app.css';

/** The 9 OrderForm states from Figma, plus the account conditions each needs. */
const STATES: Array<{ id: string; preset: OrderFormPreset; signedIn?: boolean; marketClosed?: boolean }> = [
  { id: 'signedOut', signedIn: false, preset: { market: 'BTC-PERP', side: 'long', amount: '', leverage: 20 } },
  { id: 'validLong', preset: { market: 'BTC-PERP', side: 'long', amount: '0.05', leverage: 20 } },
  { id: 'validShort', preset: { market: 'BTC-PERP', side: 'short', amount: '0.05', leverage: 20 } },
  { id: 'highRisk', preset: { market: 'BTC-PERP', side: 'long', amount: '0.05', leverage: 50 } },
  { id: 'belowMinimum', preset: { market: 'BTC-PERP', side: 'long', amount: '0.0005', leverage: 20, amountTouched: true } },
  { id: 'aboveMaximum', preset: { market: 'ETH-PERP', side: 'long', amount: '600', leverage: 10 } },
  { id: 'insufficientBalance', preset: { market: 'BTC-PERP', side: 'short', amount: '2.0', leverage: 20 } },
  { id: 'marketClosed', marketClosed: true, preset: { market: 'BTC-PERP', side: 'long', amount: '0.05', leverage: 20 } },
  { id: 'tpslExpanded', preset: { market: 'BTC-PERP', side: 'long', amount: '0.05', leverage: 20, tpslExpanded: true, tpsl: { takeProfit: '75262.55', stopLoss: '' } } },
];

const EXAMPLES = EXAMPLE_ORDERS.map((o, i) => ({
  id: `example-${i + 1}`,
  label: `${o.market} ${o.side} ${o.size} @ ${o.leverage}x`,
  expect: o.expect,
  preset: {
    market: o.market, side: o.side, amount: String(o.size), leverage: o.leverage, amountTouched: true,
    tpslExpanded: o.takeProfit !== undefined,
    tpsl: { takeProfit: o.takeProfit ? String(o.takeProfit) : '', stopLoss: o.stopLoss ? String(o.stopLoss) : '' },
  } satisfies OrderFormPreset,
}));

export function App() {
  const [active, setActive] = useState('validLong');
  const [preset, setPreset] = useState<OrderFormPreset>(STATES[1].preset);
  const [signedIn, setSignedIn] = useState(true);
  const [marketClosed, setMarketClosed] = useState(false);
  const [funded, setFunded] = useState(true);
  const [version, setVersion] = useState(0);

  const load = (id: string, p: OrderFormPreset, opts: { signedIn?: boolean; marketClosed?: boolean } = {}) => {
    setActive(id);
    setPreset(p);
    setSignedIn(opts.signedIn ?? true);
    setMarketClosed(opts.marketClosed ?? false);
    setFunded(true);
    setVersion((v) => v + 1); // remount so the form starts from the preset
  };

  return (
    <div className="app">
      <aside className="app__panel" aria-label="State panel">
        <h1 className="app__title">Ondo Perps order form</h1>
        <p className="app__note">Pick a Figma state or an example order from the brief, then interact with the form.</p>

        <h2 className="app__heading">Figma states</h2>
        <div className="app__chips">
          {STATES.map((s) => (
            <button key={s.id} type="button" aria-pressed={active === s.id} className="app__chip"
              onClick={() => load(s.id, s.preset, s)}>{s.id}</button>
          ))}
        </div>

        <h2 className="app__heading">Example orders (brief)</h2>
        <div className="app__list">
          {EXAMPLES.map((e) => (
            <button key={e.id} type="button" aria-pressed={active === e.id} className="app__row"
              onClick={() => load(e.id, e.preset)}>
              <span>{e.label}</span><span className="app__expect">{e.expect}</span>
            </button>
          ))}
        </div>

        <h2 className="app__heading">Account</h2>
        <label className="app__toggle"><input type="checkbox" checked={signedIn} onChange={(e) => setSignedIn(e.target.checked)} /> Signed in</label>
        <label className="app__toggle"><input type="checkbox" checked={funded} onChange={(e) => setFunded(e.target.checked)} /> Funded ({ACCOUNT.availableBalance.toLocaleString('en-US')} USDC, off = 0)</label>
        <label className="app__toggle"><input type="checkbox" checked={marketClosed} onChange={(e) => setMarketClosed(e.target.checked)} /> Underlying market closed</label>
      </aside>

      <main className="app__stage">
        <OrderForm
          key={version}
          preset={preset}
          signedIn={signedIn}
          balance={funded ? ACCOUNT.availableBalance : 0}
          marketClosed={marketClosed}
          onSignIn={() => setSignedIn(true)}
          onFund={() => setFunded(true)}
        />
      </main>
    </div>
  );
}
