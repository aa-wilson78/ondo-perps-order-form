import figma from '@figma/code-connect';
import { TradeCTA } from './TradeCTA';

// Links the TradeCTA component set in Figma to the React component.
// Open decision: side and asset aren't Figma properties, so the example shows
// placeholders. Either derive side from Mode, add a Side property in Figma,
// or let mode alone carry the side in the React API.
figma.connect(
  TradeCTA,
  'https://www.figma.com/design/AplMpp8tIJfDk0sK6HaciS/Ondo-Perps-Order-Form-%E2%80%93-Takehome?node-id=4044-555',
  {
    props: {
      mode: figma.enum('Mode', {
        signIn: 'signIn',
        fund: 'fund',
        long: 'long',
        short: 'short',
        blocked: 'blocked',
        loading: 'loading',
      }),
    },
    example: ({ mode }) => <TradeCTA mode={mode} side="long" asset="BTC" />,
  },
);
