import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

function typeExpression(source: string) {
  const input = screen.getByRole('textbox', { name: 'Expression' });
  fireEvent.change(input, { target: { value: source } });
  fireEvent.keyDown(input, { key: 'Enter' });
}

function displayText(): string | null | undefined {
  return screen.getByRole('region', { name: 'Display' }).textContent;
}

describe('App shell', () => {
  it('shows the six calculator regions with accessible names', () => {
    render(<App />);

    expect(screen.getByRole('textbox', { name: 'Expression' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Display' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Keypad' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Memory' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Angle unit' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'History' })).toBeTruthy();
  });
});

describe('Evaluating an expression', () => {
  it('shows the Display Value of a typed sum after Enter', () => {
    render(<App />);

    typeExpression('2 + 3');

    expect(displayText()).toBe('5');
  });

  it('shows the rounded Display Value, not the float artifact (ADR 0001)', () => {
    render(<App />);

    typeExpression('0.1 + 0.2');

    expect(displayText()).toBe('0.3');
  });

  it('evaluates a complex expression with precedence, parentheses, and glyphs', () => {
    render(<App />);

    typeExpression('2 + 3 × (4 − 1)');

    expect(displayText()).toBe('11');
  });

  it('shows no bogus value when the expression is malformed', () => {
    render(<App />);

    typeExpression('2 + 3');
    expect(displayText()).toBe('5');

    typeExpression('2 +');

    expect(displayText()).toBe('—');
  });
});
