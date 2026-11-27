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
  return { ok: true, value: evalExpression(parsed.expression) };
}

function evalExpression(expression: Expression): Value {
  if (expression.kind === 'number') {
    return expression.value;
  }
  return evalExpression(expression.left) + evalExpression(expression.right);
}
