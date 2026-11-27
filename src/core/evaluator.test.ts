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
  });
});
