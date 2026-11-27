import type { Value } from '../../core';

interface MemoryControlsProps {
  memory: Value;
}

export function MemoryControls({ memory }: MemoryControlsProps) {
  return (
    <section className="region" aria-label="Memory">
      <p>Memory: {memory} (placeholder)</p>
    </section>
  );
}
