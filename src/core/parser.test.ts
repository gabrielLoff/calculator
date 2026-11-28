import { tokenize } from './lexer';
import { describe, expect, it } from 'vitest';
import { parse } from './parser';

function parseSource(source: string) {
  const lexed = tokenize(source);
  return lexed.ok ? parse(lexed.tokens) : lexed;
}

describe('parse', () => {
  it('binds multiplication and division tighter than addition and subtraction', () => {
    expect(parseSource('2 + 3 × 4')).toEqual({
      ok: true,
      expression: {
        kind: 'sum',
        left: { kind: 'number', value: 2 },
        right: {
          kind: 'product',
          left: { kind: 'number', value: 3 },
          right: { kind: 'number', value: 4 },
        },
      },
    });
    expect(parseSource('2 × 3 + 4')).toEqual({
      ok: true,
      expression: {
        kind: 'sum',
        left: {
          kind: 'product',
          left: { kind: 'number', value: 2 },
          right: { kind: 'number', value: 3 },
        },
        right: { kind: 'number', value: 4 },
      },
    });
  });

  it('lets parentheses override precedence', () => {
    expect(parseSource('(2 + 3) × 4')).toEqual({
      ok: true,
      expression: {
        kind: 'product',
        left: {
          kind: 'sum',
          left: { kind: 'number', value: 2 },
          right: { kind: 'number', value: 3 },
        },
        right: { kind: 'number', value: 4 },
      },
    });
  });

  it('treats a leading minus as unary negation', () => {
    expect(parseSource('−5 + 3.5')).toEqual({
      ok: true,
      expression: {
        kind: 'sum',
        left: { kind: 'negate', operand: { kind: 'number', value: 5 } },
        right: { kind: 'number', value: 3.5 },
      },
    });
    expect(parseSource('2 - -3')).toEqual({
      ok: true,
      expression: {
        kind: 'difference',
        left: { kind: 'number', value: 2 },
        right: { kind: 'negate', operand: { kind: 'number', value: 3 } },
      },
    });
  });

  it('associates subtraction and division to the left', () => {
    expect(parseSource('1 - 2 - 3')).toEqual({
      ok: true,
      expression: {
        kind: 'difference',
        left: {
          kind: 'difference',
          left: { kind: 'number', value: 1 },
          right: { kind: 'number', value: 2 },
        },
        right: { kind: 'number', value: 3 },
      },
    });
  });

  it('binds power tighter than unary minus and associates it to the right', () => {
    expect(parseSource('2 ^ 3 ^ 2')).toEqual({
      ok: true,
      expression: {
        kind: 'power',
        left: { kind: 'number', value: 2 },
        right: {
          kind: 'power',
          left: { kind: 'number', value: 3 },
          right: { kind: 'number', value: 2 },
        },
      },
    });
    expect(parseSource('−2 ^ 2')).toEqual({
      ok: true,
      expression: {
        kind: 'negate',
        operand: {
          kind: 'power',
          left: { kind: 'number', value: 2 },
          right: { kind: 'number', value: 2 },
        },
      },
    });
  });

  it('parses function calls and constants', () => {
    expect(parseSource('sqrt(2)')).toEqual({
      ok: true,
      expression: {
        kind: 'call',
        name: 'sqrt',
        position: 0,
        argument: { kind: 'number', value: 2 },
      },
    });
    expect(parseSource('pi')).toEqual({
      ok: true,
      expression: { kind: 'constant', name: 'pi', position: 0 },
    });
  });

  it('reports unbalanced parentheses as syntax errors with a position', () => {
    expect(parseSource('(2 + 3')).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax', position: 0 }),
    });
    expect(parseSource('2 + )')).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax', position: 4 }),
    });
  });

  it('reports empty input as a syntax error', () => {
    expect(parseSource('')).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
  });

  it('rejects implicit multiplication (no juxtaposition of terms)', () => {
    expect(parseSource('2π')).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
    expect(parseSource('2pi')).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
    expect(parseSource('3(4+5)')).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
  });
});
