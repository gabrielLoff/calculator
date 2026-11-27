import { syntaxError, type EvaluationError } from './errors';
import type { Value } from './types';

export type Token =
  { kind: 'number'; value: Value; position: number } | { kind: 'plus'; position: number };

export type TokenizeResult = { ok: true; tokens: Token[] } | { ok: false; error: EvaluationError };

const NUMBER = /^\d+(\.\d+)?|^\.\d+/;

/** Turns Expression source into tokens; anything else is a syntax error with its position. */
export function tokenize(source: string): TokenizeResult {
  const tokens: Token[] = [];
  let index = 0;

  while (index < source.length) {
    const character = source[index];
    if (character === ' ') {
      index += 1;
      continue;
    }
    if (character === '+') {
      tokens.push({ kind: 'plus', position: index });
      index += 1;
      continue;
    }
    const match = NUMBER.exec(source.slice(index));
    if (match) {
      tokens.push({ kind: 'number', value: Number(match[0]), position: index });
      index += match[0].length;
      continue;
    }
    return { ok: false, error: syntaxError(`Unexpected character '${character}'`, index) };
  }
  return { ok: true, tokens };
}
