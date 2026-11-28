import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluator';

const degrees = { angleUnit: 'deg' } as const;

describe('evaluate', () => {
  it('evaluates a sum', () => {
    expect(evaluate('2 + 3', degrees)).toEqual({ ok: true, value: 5 });
  });

  it('evaluates sums of decimal numbers at full double precision (ADR 0001)', () => {
    expect(evaluate('0.1 + 0.2', degrees)).toEqual({ ok: true, value: 0.30000000000000004 });
    expect(evaluate('7.5 + 2.25', degrees)).toEqual({ ok: true, value: 9.75 });
  });

  it('evaluates a chain of sums', () => {
    expect(evaluate('1 + 2 + 3', degrees)).toEqual({ ok: true, value: 6 });
    expect(evaluate('  42  ', degrees)).toEqual({ ok: true, value: 42 });
  });

  it('honors precedence and parentheses', () => {
    expect(evaluate('2 + 3 × 4', degrees)).toEqual({ ok: true, value: 14 });
    expect(evaluate('2 + 3 × (4 − 1)', degrees)).toEqual({ ok: true, value: 11 });
    expect(evaluate('(2 + 3) × 4', degrees)).toEqual({ ok: true, value: 20 });
    expect(evaluate('7 ÷ 2', degrees)).toEqual({ ok: true, value: 3.5 });
  });

  it('handles unary minus and subtraction left-associatively', () => {
    expect(evaluate('−5 + 3.5', degrees)).toEqual({ ok: true, value: -1.5 });
    expect(evaluate('2 - -3', degrees)).toEqual({ ok: true, value: 5 });
    expect(evaluate('1 - 2 - 3', degrees)).toEqual({ ok: true, value: -4 });
    expect(evaluate('12 ÷ 2 ÷ 3', degrees)).toEqual({ ok: true, value: 2 });
  });

  it('reports division by zero as a typed error, never ∞ (ADR 0002)', () => {
    expect(evaluate('1 ÷ 0', degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'division-by-zero' }),
    });
    expect(evaluate('0 ÷ 0', degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'division-by-zero' }),
    });
  });

  it('reports overflow as a typed error, never ∞ (ADR 0002)', () => {
    expect(evaluate(`${'1' + '0'.repeat(308)} × 10`, degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'overflow' }),
    });
    expect(evaluate('9'.repeat(400), degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'overflow' }),
    });
  });

  it('rejects malformed input with a typed syntax error instead of a wrong number', () => {
    expect(evaluate('2 +', degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
    expect(evaluate('2 + x', degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
    expect(evaluate('2 3', degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
    expect(evaluate('2 + 3)', degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax' }),
    });
  });
});
