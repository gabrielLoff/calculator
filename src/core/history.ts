import type { Value } from './types';

/** One record in the History (GLOSSARY.md): the Expression that was evaluated and the Value it
 * produced, with its Display Value for rendering (docs/IMPLEMENTATION.md §3.1). */
export interface HistoryEntry {
  expression: string;
  value: Value;
  displayValue: string;
  evaluatedAt: string;
}

const HISTORY_LIMIT = 100;

/** Appends to the History, newest first; the oldest entry is evicted beyond 100. */
export function appendEntry(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [entry, ...history].slice(0, HISTORY_LIMIT);
}

/** Selecting a History Entry restores its Expression to the input. */
export function restoreExpression(entry: HistoryEntry): string {
  return entry.expression;
}
