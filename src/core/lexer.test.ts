import { describe, expect, it } from 'vitest';
import { tokenize } from './lexer';

describe('tokenize', () => {
  it('reads integers and decimals', () => {
    expect(tokenize('2 + 3.5 + .5')).toEqual({
      ok: true,
      tokens: [
        { kind: 'number', value: 2, position: 0 },
        { kind: 'plus', position: 2 },
        { kind: 'number', value: 3.5, position: 4 },
        { kind: 'plus', position: 8 },
        { kind: 'number', value: 0.5, position: 10 },
      ],
    });
  });

  it('accepts display glyphs for the operators (× ÷ −)', () => {
    expect(tokenize('6 × 2 ÷ 3 − 1')).toEqual({
      ok: true,
      tokens: [
        { kind: 'number', value: 6, position: 0 },
        { kind: 'star', position: 2 },
        { kind: 'number', value: 2, position: 4 },
        { kind: 'slash', position: 6 },
        { kind: 'number', value: 3, position: 8 },
        { kind: 'minus', position: 10 },
        { kind: 'number', value: 1, position: 12 },
      ],
    });
  });

  it('reads a negative sign as a minus token before a number', () => {
    expect(tokenize('−5')).toEqual({
      ok: true,
      tokens: [
        { kind: 'minus', position: 0 },
        { kind: 'number', value: 5, position: 1 },
      ],
    });
  });

  it('reads the power operator and identifiers', () => {
    expect(tokenize('2 ^ 3')).toEqual({
      ok: true,
      tokens: [
        { kind: 'number', value: 2, position: 0 },
        { kind: 'caret', position: 2 },
        { kind: 'number', value: 3, position: 4 },
      ],
    });
    expect(tokenize('sqrt(2)')).toEqual({
      ok: true,
      tokens: [
        { kind: 'name', name: 'sqrt', position: 0 },
        { kind: 'lparen', position: 4 },
        { kind: 'number', value: 2, position: 5 },
        { kind: 'rparen', position: 6 },
      ],
    });
  });

  it('rejects stray characters with a syntax error and position', () => {
    expect(tokenize('2 + $')).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax', position: 4 }),
    });
  });

  it('rejects implicit multiplication (2π is a syntax error)', () => {
    expect(tokenize('2π')).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
  });
});
