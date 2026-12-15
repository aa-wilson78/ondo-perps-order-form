// Placeholder until the components are built (deliverable D, part 2).
// Shows the order logic working against the brief's example orders.
import { ACCOUNT, EXAMPLE_ORDERS, MARKETS } from './lib/markets';
import { deriveOrder, validateOrder } from './lib/order';

const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export function App() {
  return (
    <main className="placeholder">
      <h1>Order logic check</h1>
      <table>
        <thead>
          <tr><th>Order</th><th>Status</th><th>Margin</th><th>Liquidation</th><th>Message</th></tr>
        </thead>
        <tbody>
          {EXAMPLE_ORDERS.map((o, i) => {
            const market = MARKETS[o.market];
            const d = deriveOrder({ ...o, market });
            const v = validateOrder({ ...o, market, balance: ACCOUNT.availableBalance });
            return (
              <tr key={i}>
                <td>{`${o.side} ${o.size} ${market.baseAsset} @ ${o.leverage}x`}</td>
                <td>{v.status}</td>
                <td>{usd(d.marginRequired)}</td>
                <td>{usd(d.liquidationPrice)}</td>
                <td>{v.message ?? '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}
