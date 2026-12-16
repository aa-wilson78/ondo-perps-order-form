import figma from '@figma/code-connect';
import { LeverageControl } from './LeverageControl';


figma.connect(
  LeverageControl,
  'https://www.figma.com/design/AplMpp8tIJfDk0sK6HaciS/Ondo-Perps-Order-Form-%E2%80%93-Takehome?node-id=4040-2671&t=1QBVdLZSZtsmpBpu-4',
  {
    props: {
      tone: figma.enum('Tone', {
        positive: 'positive',
        negative: 'negative',
      }),
    },
  
    // Links the LeverageControl component set in Figma to the React component.
    // Value and Max are text properties in Figma ("20x"), but React needs numbers,
    // so the example hard-codes them. Recommend changing them to number properties
    // in Figma, with the "x" added in the layer.
    example: ({ tone }) => (
      <LeverageControl value={20} min={1} max={50} tone={tone} onChange={setLeverage} />
    ),
  },
);