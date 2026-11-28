import { useState } from 'react';
import {
  evaluate,
  memoryAdd,
  memoryClear,
  memorySubtract,
  toDisplayValue,
  toInputLiteral,
  type AngleUnit,
  type EvaluationError,
  type Memory,
  type Value,
} from '../core';

/** Calculator state and controls for the shell. The full state/actions shape from
 * docs/IMPLEMENTATION.md §4.1 lands with the state-reducer work (M6). */
export function useCalculator() {
  const [input, setInput] = useState('');
  // The last evaluated Value. A failed evaluation never yields one (ADR 0002), so it survives
  // errors until the next successful evaluation.
  const [lastValue, setLastValue] = useState<Value | null>(null);
  const [error, setError] = useState<EvaluationError | null>(null);
  const [angleUnit, setAngleUnit] = useState<AngleUnit>('deg');
  const [memory, setMemory] = useState<Memory>(memoryClear());

  const updateInput = (text: string) => {
    setInput(text);
    setError(null);
  };

  const evaluateInput = () => {
    const outcome = evaluate(input, { angleUnit });
    if (outcome.ok) {
      setLastValue(outcome.value);
      setError(null);
    } else {
      setError(outcome.error);
    }
  };

  // M+/M− act on the last evaluated Value; without one, or while an error is showing, they
  // are no-ops.
  const applyToMemory = (operation: (register: Memory, value: Value) => Memory) => {
    if (lastValue !== null && error === null) {
      setMemory(operation(memory, lastValue));
    }
  };

  const addMemory = () => applyToMemory(memoryAdd);
  const subtractMemory = () => applyToMemory(memorySubtract);
  const clearMemory = () => setMemory(memoryClear());

  const displayValue = error !== null || lastValue === null ? null : toDisplayValue(lastValue);

  return {
    input,
    updateInput,
    displayValue,
    error,
    evaluateInput,
    memoryDisplay: toDisplayValue(memory),
    memoryLiteral: toInputLiteral(memory),
    addMemory,
    subtractMemory,
    clearMemory,
    angleUnit,
    setAngleUnit,
  };
}
