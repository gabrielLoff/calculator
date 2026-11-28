import type { HistoryEntry } from '../../core';

interface HistoryPanelProps {
  entries: readonly HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
}

export function HistoryPanel({ entries, onSelect }: HistoryPanelProps) {
  return (
    <section className="region" aria-label="History">
      {entries.length === 0 ? (
        <p>—</p>
      ) : (
        <ul>
          {entries.map((entry, index) => (
            <li key={`${entry.evaluatedAt}-${index}`}>
              <button type="button" onClick={() => onSelect(entry)}>
                {entry.expression} = {entry.displayValue}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
