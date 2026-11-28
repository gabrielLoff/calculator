interface MemoryControlsProps {
  memoryDisplay: string;
  onClear: () => void;
  onRecall: () => void;
  onAdd: () => void;
  onSubtract: () => void;
}

export function MemoryControls({
  memoryDisplay,
  onClear,
  onRecall,
  onAdd,
  onSubtract,
}: MemoryControlsProps) {
  return (
    <section className="region" aria-label="Memory">
      <p>Memory: {memoryDisplay}</p>
      <button type="button" onClick={onClear}>
        MC
      </button>
      <button type="button" onClick={onRecall}>
        MR
      </button>
      <button type="button" onClick={onAdd}>
        M+
      </button>
      <button type="button" onClick={onSubtract}>
        M−
      </button>
    </section>
  );
}
