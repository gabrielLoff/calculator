import { syntaxError, type EvaluationError } from './errors';
import type { Value } from './types';

export type Token =
  | { kind: 'number'; value: Value; position: number }
  | { kind: 'name'; name: string; position: number }
  | { kind: 'plus'; position: number }
  | { kind: 'minus'; position: number }
  | { kind: 'star'; position: number }
  | { kind: 'slash'; position: number }
  | { kind: 'caret'; position: number }
  | { kind: 'lparen'; position: number }
  | { kind: 'rparen'; position: number };

export type TokenizeResult = { ok: true; tokens: Token[] } | { ok: false; error: EvaluationError };

const NUMBER = /^\d+(\.\d+)?|^\.\d+/;
const NAME = /^[a-zA-Z]+/;

const SYMBOLS: Record<string, (position: number) => Token> = {
  '+': (position) => ({ kind: 'plus', position }),
  '-': (position) => ({ kind: 'minus', position }),
  '−': (position) => ({ kind: 'minus', position }),
  '*': (position) => ({ kind: 'star', position }),
  '×': (position) => ({ kind: 'star', position }),
  '/': (position) => ({ kind: 'slash', position }),
  '÷': (position) => ({ kind: 'slash', position }),
  '^': (position) => ({ kind: 'caret', position }),
  '(': (position) => ({ kind: 'lparen', position }),
  ')': (position) => ({ kind: 'rparen', position }),
};

/** Turns Expression source into tokens; anything else is a syntax error with its position.
 * Display glyphs (× ÷ −) are accepted as their ASCII operators (docs/IMPLEMENTATION.md §3.3). */
export function tokenize(source: string): TokenizeResult {
  const tokens: Token[] = [];
  let index = 0;

  while (index < source.length) {
    const character = source[index];
    if (character === ' ') {
      index += 1;
      continue;
    }
    const symbol = SYMBOLS[character];
    if (symbol) {
      tokens.push(symbol(index));
      index += 1;
      continue;
    }
    const number = NUMBER.exec(source.slice(index));
    if (number) {
      tokens.push({ kind: 'number', value: Number(number[0]), position: index });
      index += number[0].length;
      continue;
    }
    const name = NAME.exec(source.slice(index));
    if (name) {
      tokens.push({ kind: 'name', name: name[0], position: index });
      index += name[0].length;
      continue;
    }
    return { ok: false, error: syntaxError(`Unexpected character '${character}'`, index) };
  }
  return { ok: true, tokens };
}
