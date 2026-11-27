/** The kinds of Evaluation Error the calculator reports (docs/IMPLEMENTATION.md §3.2). */
export type EvaluationErrorKind = 'syntax' | 'division-by-zero' | 'out-of-domain' | 'overflow';

/** A classified failure of evaluating an Expression. It never yields a Value or a History Entry
 * (ADR 0002: failures are explained, never rendered as ∞ or NaN). */
export interface EvaluationError {
  kind: EvaluationErrorKind;
  message: string;
  position?: number;
}

export function syntaxError(message: string, position?: number): EvaluationError {
  return { kind: 'syntax', message, position };
}
