import { describe, expect, it } from 'vitest';
import { toDisplayValue, toInputLiteral } from './display';
import { evaluate } from './evaluator';

describe('toDisplayValue', () => {
  it('rounds float artifacts away (ADR 0001: 0.1 + 0.2 shows 0.3)', () => {
    expect(toDisplayValue(0.1 + 0.2)).toBe('0.3');
    expect(toDisplayValue(-(0.1 + 0.2))).toBe('-0.3');
  });

  it('shows at most 12 significant digits, trailing zeros stripped', () => {
    expect(toDisplayValue(1 / 3)).toBe('0.333333333333');
    expect(toDisplayValue(5)).toBe('5');
    expect(toDisplayValue(3.5)).toBe('3.5');
  });

  it('switches to scientific notation outside a readable magnitude', () => {
    expect(toDisplayValue(2 ** 100)).toBe('1.26765060023 × 10³⁰');
    expect(toDisplayValue(-(2 ** 100))).toBe('-1.26765060023 × 10³⁰');
    expect(toDisplayValue(1e12)).toBe('1 × 10¹²');
    expect(toDisplayValue(1e-15)).toBe('1 × 10⁻¹⁵');
    expect(toDisplayValue(1e-15 + 1)).toBe('1');
  });

  it('decides notation from the rounded magnitude, not the raw value', () => {
    expect(toDisplayValue(999999999999.5)).toBe('1 × 10¹²');
    expect(toDisplayValue(999999999999.4)).toBe('999999999999');
  });

  it('keeps plain decimal inside the readable range', () => {
    expect(toDisplayValue(5e-8)).toBe('0.00000005');
    expect(toDisplayValue(1e-9)).toBe('0.000000001');
  });

  it('renders zero as 0', () => {
    expect(toDisplayValue(0)).toBe('0');
  });
});

describe('toInputLiteral', () => {
  it('produces a plain-decimal literal at full double precision', () => {
    expect(toInputLiteral(5)).toBe('5');
    expect(toInputLiteral(0.1 + 0.2)).toBe('0.30000000000000004');
    expect(toInputLiteral(1e-15)).toBe('0.000000000000001');
  });

  it('never produces exponent notation and round-trips exactly', () => {
    for (const value of [2 ** 100, 1e-15, 1 / 3, -0.1 - 0.2, 1e21]) {
      const literal = toInputLiteral(value);
      expect(literal).not.toContain('e');
      expect(Number(literal)).toBe(value);
    }
  });

  it('round-trips through the expression grammar itself', () => {
    for (const value of [5, 0.1 + 0.2, 2 ** 100, 1e-15, -1 / 3]) {
      expect(evaluate(toInputLiteral(value), { angleUnit: 'deg' })).toEqual({
        ok: true,
        value,
      });
    }
  });
});
