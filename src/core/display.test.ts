import { describe, expect, it } from 'vitest';
import { toDisplayValue } from './display';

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
