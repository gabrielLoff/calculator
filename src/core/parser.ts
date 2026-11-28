import { syntaxError, type EvaluationError } from './errors';
import type { Token } from './lexer';
import type { Value } from './types';

/** A named reference in the source (function call or constant), with its position. */
export type NameRef = { name: string; position: number };

export type Expression =
  | { kind: 'number'; value: Value }
  | ({ kind: 'constant' } & NameRef)
  | ({ kind: 'call' } & NameRef & { argument: Expression })
  | { kind: 'negate'; operand: Expression }
  | { kind: 'power'; left: Expression; right: Expression }
  | { kind: 'sum'; left: Expression; right: Expression }
  | { kind: 'difference'; left: Expression; right: Expression }
  | { kind: 'product'; left: Expression; right: Expression }
  | { kind: 'quotient'; left: Expression; right: Expression };

export type ParseResult =
  { ok: true; expression: Expression } | { ok: false; error: EvaluationError };

type BinaryKind = Extract<Expression, { left: Expression }>['kind'];

/** Parses tokens into an Expression tree (docs/IMPLEMENTATION.md §3.4):
 *
 *     expression := term (('+' | '-') term)*
 *     term       := unary (('*' | '/') unary)*
 *     unary      := '-' unary | power
 *     power      := primary ('^' unary)?        // right-associative
 *     primary    := number | constant | function-call | '(' expression ')'
 *
 * Power binds tighter than unary minus, so `-2^2` evaluates to -4.
 */
export function parse(tokens: Token[]): ParseResult {
  if (tokens.length === 0) {
    return { ok: false, error: syntaxError('Empty expression') };
  }
  let index = 0;

  const peek = (): Token | undefined => tokens[index];

  const consumeRparen = (start: Token): EvaluationError | null => {
    const closing = peek();
    if (closing?.kind !== 'rparen') {
      return syntaxError("Expected ')'", start.position);
    }
    index += 1;
    return null;
  };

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
    return parsePower();
  };

  const parsePower = (): ParseResult => {
    const base = parsePrimary();
    if (!base.ok) {
      return base;
    }
    const token = peek();
    if (token?.kind !== 'caret') {
      return base;
    }
    index += 1;
    const exponent = parseUnary();
    return exponent.ok
      ? {
          ok: true,
          expression: { kind: 'power', left: base.expression, right: exponent.expression },
        }
      : exponent;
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
    if (token.kind === 'name') {
      index += 1;
      const next = peek();
      if (next?.kind !== 'lparen') {
        return {
          ok: true,
          expression: { kind: 'constant', name: token.name, position: token.position },
        };
      }
      index += 1;
      const argument = parseExpression();
      if (!argument.ok) {
        return argument;
      }
      const rparenError = consumeRparen(token);
      return rparenError
        ? { ok: false, error: rparenError }
        : {
            ok: true,
            expression: {
              kind: 'call',
              name: token.name,
              position: token.position,
              argument: argument.expression,
            },
          };
    }
    if (token.kind === 'lparen') {
      index += 1;
      const inner = parseExpression();
      if (!inner.ok) {
        return inner;
      }
      const rparenError = consumeRparen(token);
      return rparenError ? { ok: false, error: rparenError } : inner;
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
