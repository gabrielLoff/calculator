import { useState } from 'react';
import {
  evaluate,
  toDisplayValue,
  type AngleUnit,
  type EvaluationError,
  type Value,
} from '../core';

/** Calculator state and controls for the shell. The full state/actions shape from
 * docs/IMPLEMENTATION.md §4.1 lands with the state-reducer work (M6). */
export function useCalculator() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<Value | null>(null);
  const [error, setError] = useState<EvaluationError | null>(null);
  const memory: Value = 0;
  const angleUnit: AngleUnit = 'deg';

  const updateInput = (text: string) => {
    setInput(text);
    setError(null);
  };

  const evaluateInput = () => {
    const outcome = evaluate(input, { angleUnit });
    if (outcome.ok) {
      setResult(outcome.value);
      setError(null);
    } else {
      setResult(null);
      setError(outcome.error);
    }
  };

  const displayValue = result === null ? null : toDisplayValue(result);

  return { input, updateInput, displayValue, error, evaluateInput, memory, angleUnit };
}
