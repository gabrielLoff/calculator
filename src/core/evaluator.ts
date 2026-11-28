import { divisionByZero, finiteValue, outOfDomain, overflow, syntaxError } from './errors';
import { CONSTANTS, FUNCTIONS } from './functions';
import { tokenize } from './lexer';
import { parse, type Expression, type NameRef } from './parser';
import type { AngleUnit, EvalResult, Value } from './types';

/** Evaluates Expression source to a Value or a typed Evaluation Error (ADR 0002). */
export function evaluate(source: string, options: { angleUnit: AngleUnit }): EvalResult {
  // The Angle Unit applies to trigonometric functions (arriving with the scientific work);
  // the current function set does not consult it yet.
  void options;

  const lexed = tokenize(source);
  if (!lexed.ok) {
    return { ok: false, error: lexed.error };
  }
  const parsed = parse(lexed.tokens);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }
  return evalExpression(parsed.expression);
}

function evalExpression(expression: Expression): EvalResult {
  switch (expression.kind) {
    case 'number':
      return finiteValue(expression.value);
    case 'constant': {
      const value = CONSTANTS[expression.name];
      return value === undefined ? unknownName(expression) : finiteValue(value);
    }
    case 'call': {
      const fn = FUNCTIONS[expression.name];
      if (!fn) {
        return unknownName(expression);
      }
      const argument = evalExpression(expression.argument);
      return argument.ok ? fn(argument.value) : argument;
    }
    case 'negate': {
      const operand = evalExpression(expression.operand);
      return operand.ok ? finiteValue(-operand.value) : operand;
    }
    default: {
      const left = evalExpression(expression.left);
      if (!left.ok) {
        return left;
      }
      const right = evalExpression(expression.right);
      if (!right.ok) {
        return right;
      }
      return applyBinary(expression.kind, left.value, right.value);
    }
  }
}

function applyBinary(
  kind: 'sum' | 'difference' | 'product' | 'quotient' | 'power',
  left: Value,
  right: Value,
): EvalResult {
  switch (kind) {
    case 'sum':
      return finiteValue(left + right);
    case 'difference':
      return finiteValue(left - right);
    case 'product':
      return finiteValue(left * right);
    case 'quotient':
      return right === 0 ? { ok: false, error: divisionByZero() } : finiteValue(left / right);
    case 'power': {
      const result = Math.pow(left, right);
      if (Number.isNaN(result)) {
        return {
          ok: false,
          error: outOfDomain('Power of a negative base with a non-integer exponent'),
        };
      }
      if (!Number.isFinite(result)) {
        return left === 0 && right < 0
          ? { ok: false, error: divisionByZero() }
          : { ok: false, error: overflow() };
      }
      return { ok: true, value: result };
    }
  }
}

function unknownName(ref: NameRef): EvalResult {
  return { ok: false, error: syntaxError(`Unknown name '${ref.name}'`, ref.position) };
}
