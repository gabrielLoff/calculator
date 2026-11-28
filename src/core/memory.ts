import type { Value } from './types';

/** The Memory register (GLOSSARY.md): a single Value manipulated by MC, MR, M+ and M−. */
export type Memory = Value;

/** M+: adds the given Value (the last evaluated one) to the register. */
export function memoryAdd(memory: Memory, value: Value): Memory {
  return memory + value;
}

/** M−: subtracts the given Value from the register. */
export function memorySubtract(memory: Memory, value: Value): Memory {
  return memory - value;
}

/** MC: empties the register. */
export function memoryClear(): Memory {
  return 0;
}
