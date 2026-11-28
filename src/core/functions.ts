import { finiteValue, outOfDomain } from './errors';
import type { EvalResult, Value } from './types';

/** The function table from docs/IMPLEMENTATION.md §3.5. Each function honors its domain and
 * returns a typed Evaluation Error instead of ∞ or NaN (ADR 0002). */
type BuiltinFunction = (argument: Value) => EvalResult;

export const CONSTANTS: Record<string, Value> = {
  pi: Math.PI,
  e: Math.E,
};

const logarithm =
  (toLog: (argument: Value) => Value): BuiltinFunction =>
  (argument) =>
    argument <= 0
      ? { ok: false, error: outOfDomain('Logarithm of a non-positive number') }
      : finiteValue(toLog(argument));

export const FUNCTIONS: Record<string, BuiltinFunction> = {
  sqrt: (argument) =>
    argument < 0
      ? { ok: false, error: outOfDomain('Square root of a negative number') }
      : finiteValue(Math.sqrt(argument)),
  ln: logarithm(Math.log),
  log: logarithm(Math.log10),
  exp: (argument) => finiteValue(Math.exp(argument)),
  abs: (argument) => finiteValue(Math.abs(argument)),
};
