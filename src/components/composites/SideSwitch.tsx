import { SegmentedControl } from '../primitives/SegmentedControl';
import type { Side } from '../../lib/markets';

export function SideSwitch({ side, onChange }: { side: Side; onChange: (side: Side) => void }) {
  return (
    <SegmentedControl<Side>
      size="md"
      ariaLabel="Side"
      value={side}
      onChange={onChange}
      items={[
        { value: 'long', label: 'Long', tone: 'long' },
        { value: 'short', label: 'Short', tone: 'short' },
      ]}
    />
  );
}
