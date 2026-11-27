import type { AngleUnit, Value } from '../core';

/** A slice of the calculator state from docs/IMPLEMENTATION.md §4.1. Real state and actions arrive with the evaluation work. */
export interface CalculatorState {
  input: string;
  memory: Value;
  angleUnit: AngleUnit;
}

export function useCalculator(): CalculatorState {
  return { input: '', memory: 0, angleUnit: 'deg' };
}
