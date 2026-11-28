import type { EvalResult, Value } from './types';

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

export function outOfDomain(message: string): EvaluationError {
  return { kind: 'out-of-domain', message };
}

export function divisionByZero(): EvaluationError {
  return { kind: 'division-by-zero', message: 'Division by zero' };
}

export function overflow(): EvaluationError {
  return { kind: 'overflow', message: 'Overflow' };
}

/** Every Value leaving the evaluator is finite; ∞/NaN become overflow errors (ADR 0002). */
export function finiteValue(value: Value): EvalResult {
  return Number.isFinite(value) ? { ok: true, value } : { ok: false, error: overflow() };
}
