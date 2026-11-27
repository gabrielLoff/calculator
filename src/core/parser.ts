import { syntaxError, type EvaluationError } from './errors';
import type { Token } from './lexer';
import type { Value } from './types';

export type Expression =
  { kind: 'number'; value: Value } | { kind: 'sum'; left: Expression; right: Expression };

export type ParseResult =
  { ok: true; expression: Expression } | { ok: false; error: EvaluationError };

/** Parses tokens into an Expression tree: sum := number ('+' number)* */
export function parse(tokens: Token[]): ParseResult {
  if (tokens.length === 0) {
    return { ok: false, error: syntaxError('Empty expression') };
  }

  let index = 0;

  const parseNumber = (): ParseResult => {
    const token = tokens[index];
    if (!token || token.kind !== 'number') {
      return { ok: false, error: syntaxError('Expected a number', token?.position ?? undefined) };
    }
    index += 1;
    return { ok: true, expression: { kind: 'number', value: token.value } };
  };

  let left = parseNumber();
  if (!left.ok) {
    return left;
  }

  while (index < tokens.length) {
    const token = tokens[index];
    if (token.kind !== 'plus') {
      return { ok: false, error: syntaxError("Expected '+'", token.position) };
    }
    index += 1;
    const right = parseNumber();
    if (!right.ok) {
      return right;
    }
    left = {
      ok: true,
      expression: { kind: 'sum', left: left.expression, right: right.expression },
    };
  }

  return left;
}
