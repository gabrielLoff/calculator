import { describe, expect, it } from 'vitest';
import { appendEntry, restoreExpression, type HistoryEntry } from './history';

function entry(expression: string, value: number): HistoryEntry {
  return {
    expression,
    value,
    displayValue: String(value),
    evaluatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('History', () => {
  it('appends entries newest first', () => {
    let history: HistoryEntry[] = [];
    history = appendEntry(history, entry('1 + 1', 2));
    history = appendEntry(history, entry('2 + 2', 4));

    expect(history.map((item) => item.expression)).toEqual(['2 + 2', '1 + 1']);
  });

  it('evicts the oldest beyond 100 entries', () => {
    let history: HistoryEntry[] = [];
    for (let index = 0; index < 105; index += 1) {
      history = appendEntry(history, entry(String(index), index));
    }

    expect(history).toHaveLength(100);
    expect(history[0].expression).toBe('104');
    expect(history[99].expression).toBe('5');
  });

  it('restores the entry Expression', () => {
    expect(restoreExpression(entry('2 + 3', 5))).toBe('2 + 3');
  });
});
