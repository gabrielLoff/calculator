import { describe, expect, it } from 'vitest';
import { memoryAdd, memoryClear, memorySubtract, type Memory } from './memory';

describe('Memory register', () => {
  it('starts empty at zero (MC)', () => {
    expect(memoryClear()).toBe(0);
    expect(memoryAdd(memoryClear(), 5)).toBe(5);
  });

  it('adds and subtracts a Value (M+ / M−)', () => {
    const memory: Memory = memoryAdd(memoryClear(), 5);
    expect(memoryAdd(memory, 3)).toBe(8);
    expect(memorySubtract(memory, 3)).toBe(2);
    expect(memorySubtract(memory, 5)).toBe(0);
  });

  it('accumulates across operations', () => {
    let memory: Memory = memoryClear();
    memory = memoryAdd(memory, 5);
    memory = memoryAdd(memory, 5);
    memory = memorySubtract(memory, 3);
    expect(memory).toBe(7);
  });

  it('carries a Value at full double precision (ADR 0001)', () => {
    const memory = memoryAdd(memoryClear(), 0.1 + 0.2);
    expect(memory).toBe(0.30000000000000004);
    expect(memorySubtract(memory, 0.1 + 0.2)).toBe(0);
  });
});
