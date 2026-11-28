import { finiteValue, outOfDomain } from './errors';
import type { AngleUnit, EvalResult, Value } from './types';

/** The function table from docs/IMPLEMENTATION.md §3.5. Each function honors its domain and
 * returns a typed Evaluation Error instead of ∞ or NaN (ADR 0002). Trigonometry converts at
 * this boundary only; everything else is unitless. */
type BuiltinFunction = (argument: Value, angleUnit: AngleUnit) => EvalResult;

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

const trig =
  (toApply: (radians: Value) => Value): BuiltinFunction =>
  (argument, angleUnit) =>
    finiteValue(toApply(toRadians(argument, angleUnit)));

/** Inverse trig defined on [−1, 1] (asin, acos); outside it the domain error is reported. */
const inverseTrigOnUnitInterval =
  (toApply: (value: Value) => Value): BuiltinFunction =>
  (argument, angleUnit) => {
    if (Math.abs(argument) > 1) {
      return { ok: false, error: outOfDomain('Inverse trigonometric argument outside [−1, 1]') };
    }
    return finiteValue(fromRadians(toApply(argument), angleUnit));
  };

export const FUNCTIONS: Record<string, BuiltinFunction> = {
  sqrt: (argument) =>
    argument < 0
      ? { ok: false, error: outOfDomain('Square root of a negative number') }
      : finiteValue(Math.sqrt(argument)),
  ln: logarithm(Math.log),
  log: logarithm(Math.log10),
  exp: (argument) => finiteValue(Math.exp(argument)),
  abs: (argument) => finiteValue(Math.abs(argument)),
  sin: trig(Math.sin),
  cos: trig(Math.cos),
  tan: (argument, angleUnit) => {
    const radians = toRadians(argument, angleUnit);
    if (isOddMultipleOfRightAngle(radians)) {
      return { ok: false, error: outOfDomain('Tangent is undefined at an odd multiple of 90°') };
    }
    return finiteValue(Math.tan(radians));
  },
  asin: inverseTrigOnUnitInterval(Math.asin),
  acos: inverseTrigOnUnitInterval(Math.acos),
  atan: (argument, angleUnit) => finiteValue(fromRadians(Math.atan(argument), angleUnit)),
};

function toRadians(value: Value, angleUnit: AngleUnit): Value {
  return angleUnit === 'deg' ? (value * Math.PI) / 180 : value;
}

function fromRadians(radians: Value, angleUnit: AngleUnit): Value {
  return angleUnit === 'deg' ? (radians * 180) / Math.PI : radians;
}

/** The domain check is on the argument (§3.5), normalized to right-angle units so
 * floating-point π (e.g. `pi ÷ 2`) is still recognized. */
function isOddMultipleOfRightAngle(radians: Value): boolean {
  const quarterTurns = radians / (Math.PI / 2);
  const nearest = Math.round(quarterTurns);
  return Math.abs(quarterTurns - nearest) < 1e-10 && Math.abs(nearest) % 2 === 1;
}
