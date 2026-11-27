import type { EvaluationError } from './errors';

/** The number an Expression evaluates to, carried with full double precision. */
export type Value = number;

/** The unit in which trigonometric functions interpret their arguments. Defaults to degrees. */
export type AngleUnit = 'deg' | 'rad';

/** The outcome of evaluating an Expression: a Value or a typed Evaluation Error. */
export type EvalResult = { ok: true; value: Value } | { ok: false; error: EvaluationError };
