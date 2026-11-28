import { tokenize } from './lexer';
import { parse, type Expression } from './parser';
import type { AngleUnit, EvalResult, Value } from './types';

/** Evaluates Expression source to a Value or a typed Evaluation Error (ADR 0002). */
export function evaluate(source: string, options: { angleUnit: AngleUnit }): EvalResult {
  // The Angle Unit applies to trigonometric functions (arriving with the scientific work);
  // arithmetic does not consult it yet.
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
  kind: 'sum' | 'difference' | 'product' | 'quotient',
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
      if (right === 0) {
        return { ok: false, error: { kind: 'division-by-zero', message: 'Division by zero' } };
      }
      return finiteValue(left / right);
  }
}

/** Every Value leaving the evaluator is finite; ∞/NaN become overflow errors (ADR 0002). */
function finiteValue(value: Value): EvalResult {
  return Number.isFinite(value)
    ? { ok: true, value }
    : { ok: false, error: { kind: 'overflow', message: 'Overflow' } };
}
