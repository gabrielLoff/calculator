import { syntaxError, type EvaluationError } from './errors';
import type { Token } from './lexer';
import type { Value } from './types';

export type Expression =
  | { kind: 'number'; value: Value }
  | { kind: 'negate'; operand: Expression }
  | { kind: 'sum'; left: Expression; right: Expression }
  | { kind: 'difference'; left: Expression; right: Expression }
  | { kind: 'product'; left: Expression; right: Expression }
  | { kind: 'quotient'; left: Expression; right: Expression };

export type ParseResult =
  { ok: true; expression: Expression } | { ok: false; error: EvaluationError };

type BinaryKind = Extract<Expression, { left: Expression }>['kind'];

/** Parses tokens into an Expression tree (docs/IMPLEMENTATION.md §3.4, without power):
 *
 *     expression := term (('+' | '-') term)*
 *     term       := unary (('*' | '/') unary)*
 *     unary      := '-' unary | primary
 *     primary    := number | '(' expression ')'
 *
 * Power (`^`) arrives with the scientific work (M3) and must bind tighter than unary minus,
 * so `-2^2` keeps evaluating to -4 per §3.4.
 */
export function parse(tokens: Token[]): ParseResult {
  if (tokens.length === 0) {
    return { ok: false, error: syntaxError('Empty expression') };
  }
  let index = 0;

  const peek = (): Token | undefined => tokens[index];

  const parseBinaryLevel = (
    parseOperand: () => ParseResult,
    operators: Partial<Record<Token['kind'], BinaryKind>>,
  ): ParseResult => {
    let left = parseOperand();
    if (!left.ok) {
      return left;
    }
    let token = peek();
    while (token) {
      const kind = operators[token.kind];
      if (!kind) {
        break;
      }
      index += 1;
      const right = parseOperand();
      if (!right.ok) {
        return right;
      }
      left = {
        ok: true,
        expression: { kind, left: left.expression, right: right.expression },
      };
      token = peek();
    }
    return left;
  };

  const parseExpression = (): ParseResult =>
    parseBinaryLevel(parseTerm, { plus: 'sum', minus: 'difference' });

  const parseTerm = (): ParseResult =>
    parseBinaryLevel(parseUnary, { star: 'product', slash: 'quotient' });

  const parseUnary = (): ParseResult => {
    const token = peek();
    if (token?.kind === 'minus') {
      index += 1;
      const operand = parseUnary();
      return operand.ok
        ? { ok: true, expression: { kind: 'negate', operand: operand.expression } }
        : operand;
    }
    return parsePrimary();
  };

  const parsePrimary = (): ParseResult => {
    const token = peek();
    if (!token) {
      return { ok: false, error: syntaxError('Unexpected end of expression') };
    }
    if (token.kind === 'number') {
      index += 1;
      return { ok: true, expression: { kind: 'number', value: token.value } };
    }
    if (token.kind === 'lparen') {
      index += 1;
      const inner = parseExpression();
      if (!inner.ok) {
        return inner;
      }
      const closing = peek();
      if (closing?.kind !== 'rparen') {
        return { ok: false, error: syntaxError("Expected ')'", token.position) };
      }
      index += 1;
      return inner;
    }
    return { ok: false, error: syntaxError('Expected a number', token.position) };
  };

  const parsed = parseExpression();
  if (!parsed.ok) {
    return parsed;
  }
  const leftover = peek();
  if (leftover) {
    return { ok: false, error: syntaxError('Unexpected token', leftover.position) };
  }
  return parsed;
}
