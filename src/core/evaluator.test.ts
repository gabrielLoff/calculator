import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluator';

const degrees = { angleUnit: 'deg' } as const;

/** The typed error contract: a kind and a non-empty human-readable message (ADR 0002). */
function typedError(kind: string) {
  return expect.objectContaining({ kind, message: expect.stringMatching(/\S/) });
}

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

  it('evaluates scientific functions and constants', () => {
    expect(evaluate('sqrt(4)', degrees)).toEqual({ ok: true, value: 2 });
    expect(evaluate('sqrt(2)', degrees)).toEqual({ ok: true, value: 1.4142135623730951 });
    expect(evaluate('abs(−3.5)', degrees)).toEqual({ ok: true, value: 3.5 });
    expect(evaluate('ln(1)', degrees)).toEqual({ ok: true, value: 0 });
    expect(evaluate('log(100)', degrees)).toEqual({ ok: true, value: 2 });
    expect(evaluate('exp(0)', degrees)).toEqual({ ok: true, value: 1 });
    expect(evaluate('pi', degrees)).toEqual({ ok: true, value: 3.141592653589793 });
    expect(evaluate('e', degrees)).toEqual({ ok: true, value: 2.718281828459045 });
  });

  it('evaluates power right-associatively, tighter than unary minus', () => {
    expect(evaluate('2 ^ 3 ^ 2', degrees)).toEqual({ ok: true, value: 512 });
    expect(evaluate('−2 ^ 2', degrees)).toEqual({ ok: true, value: -4 });
    expect(evaluate('2 ^ -2', degrees)).toEqual({ ok: true, value: 0.25 });
  });

  it('evaluates trigonometry in the current Angle Unit', () => {
    expect(evaluate('sin(30)', degrees)).toEqual({ ok: true, value: expect.closeTo(0.5, 15) });
    expect(evaluate('sin(30)', { angleUnit: 'rad' })).toEqual({
      ok: true,
      value: expect.closeTo(-0.988, 2),
    });
    expect(evaluate('sin(pi ÷ 2)', { angleUnit: 'rad' })).toEqual({
      ok: true,
      value: expect.closeTo(1, 15),
    });
    expect(evaluate('cos(60)', degrees)).toEqual({ ok: true, value: expect.closeTo(0.5, 15) });
    expect(evaluate('tan(45)', degrees)).toEqual({ ok: true, value: expect.closeTo(1, 15) });
    expect(evaluate('tan(30)', degrees)).toEqual({ ok: true, value: expect.closeTo(0.577, 2) });
    expect(evaluate('atan(1)', degrees)).toEqual({ ok: true, value: expect.closeTo(45, 12) });
  });

  it('returns inverse trig results in the current Angle Unit', () => {
    expect(evaluate('asin(0.5)', degrees)).toEqual({ ok: true, value: expect.closeTo(30, 12) });
    expect(evaluate('asin(0.5)', { angleUnit: 'rad' })).toEqual({
      ok: true,
      value: expect.closeTo(0.5235987755982988, 15),
    });
    expect(evaluate('acos(0)', degrees)).toEqual({ ok: true, value: expect.closeTo(90, 12) });
    expect(evaluate('asin(sin(30))', degrees)).toEqual({ ok: true, value: expect.closeTo(30, 12) });
    expect(evaluate('asin(sin(pi ÷ 2))', { angleUnit: 'rad' })).toEqual({
      ok: true,
      value: expect.closeTo(1.5707963267948966, 15),
    });
  });

  it('reports trig domain violations as typed out-of-domain errors (ADR 0002)', () => {
    expect(evaluate('tan(90)', degrees)).toEqual({ ok: false, error: typedError('out-of-domain') });
    expect(evaluate('tan(270)', degrees)).toEqual({
      ok: false,
      error: typedError('out-of-domain'),
    });
    expect(evaluate('tan(pi ÷ 2)', { angleUnit: 'rad' })).toEqual({
      ok: false,
      error: typedError('out-of-domain'),
    });
    expect(evaluate('asin(2)', degrees)).toEqual({ ok: false, error: typedError('out-of-domain') });
    expect(evaluate('acos(−2)', degrees)).toEqual({
      ok: false,
      error: typedError('out-of-domain'),
    });
  });

  it('reports domain violations as typed out-of-domain errors (ADR 0002)', () => {
    expect(evaluate('sqrt(−1)', degrees)).toEqual({
      ok: false,
      error: typedError('out-of-domain'),
    });
    expect(evaluate('ln(0)', degrees)).toEqual({ ok: false, error: typedError('out-of-domain') });
    expect(evaluate('log(−2)', degrees)).toEqual({ ok: false, error: typedError('out-of-domain') });
    expect(evaluate('(−8) ^ 0.5', degrees)).toEqual({
      ok: false,
      error: typedError('out-of-domain'),
    });
    expect(evaluate('exp(1000)', degrees)).toEqual({ ok: false, error: typedError('overflow') });
  });

  it('reports unknown names as typed syntax errors', () => {
    expect(evaluate('foo(2)', degrees)).toEqual({ ok: false, error: typedError('syntax') });
    expect(evaluate('foo', degrees)).toEqual({ ok: false, error: typedError('syntax') });
    expect(evaluate('pi(2)', degrees)).toEqual({ ok: false, error: typedError('syntax') });
  });

  it('reports division by zero as a typed error, never ∞ (ADR 0002)', () => {
    expect(evaluate('1 ÷ 0', degrees)).toEqual({
      ok: false,
      error: typedError('division-by-zero'),
    });
    expect(evaluate('0 ÷ 0', degrees)).toEqual({
      ok: false,
      error: typedError('division-by-zero'),
    });
    expect(evaluate('0 ^ -1', degrees)).toEqual({
      ok: false,
      error: typedError('division-by-zero'),
    });
  });

  it('reports overflow as a typed error, never ∞ (ADR 0002)', () => {
    expect(evaluate(`${'1' + '0'.repeat(308)} × 10`, degrees)).toEqual({
      ok: false,
      error: typedError('overflow'),
    });
    expect(evaluate('9'.repeat(400), degrees)).toEqual({
      ok: false,
      error: typedError('overflow'),
    });
  });

  it('rejects malformed input with a typed syntax error instead of a wrong number', () => {
    expect(evaluate('2 +', degrees)).toEqual({ ok: false, error: typedError('syntax') });
    expect(evaluate('2 + x', degrees)).toEqual({ ok: false, error: typedError('syntax') });
    expect(evaluate('2 3', degrees)).toEqual({ ok: false, error: typedError('syntax') });
    expect(evaluate('2 + 3)', degrees)).toEqual({ ok: false, error: typedError('syntax') });
  });

  it('carries a position on syntax errors where one is known', () => {
    expect(evaluate('2 + $', degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax', position: 4 }),
    });
    expect(evaluate('(2 + 3', degrees)).toEqual({
      ok: false,
      error: expect.objectContaining({ kind: 'syntax', position: 0 }),
    });
    expect(evaluate('2 +', degrees)).toEqual({
      ok: false,
      error: { kind: 'syntax', message: expect.stringMatching(/\S/) },
    });
  });
});
