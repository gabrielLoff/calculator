import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

function typeExpression(source: string) {
  const input = expressionInput();
  fireEvent.change(input, { target: { value: source } });
  fireEvent.keyDown(input, { key: 'Enter' });
}

function expressionInput(): HTMLInputElement {
  return screen.getByRole('textbox', { name: 'Expression' }) as HTMLInputElement;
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

  it('evaluates scientific expressions with the Display Rule', () => {
    render(<App />);

    typeExpression('sqrt(2)');
    expect(displayText()).toBe('1.41421356237');

    typeExpression('ln(e)');
    expect(displayText()).toBe('1');

    typeExpression('exp(1)');
    expect(displayText()).toBe('2.71828182846');

    typeExpression('sqrt(4) + abs(−3)');
    expect(displayText()).toBe('5');
  });

  it('evaluates power with the recorded precedence', () => {
    render(<App />);

    typeExpression('2 ^ 3 ^ 2');
    expect(displayText()).toBe('512');

    typeExpression('−2 ^ 2');
    expect(displayText()).toBe('-4');
  });

  it('switches the Angle Unit through the toggle and re-evaluates accordingly', () => {
    render(<App />);

    typeExpression('sin(30)');
    expect(displayText()).toBe('0.5');

    typeExpression('asin(0.5)');
    expect(displayText()).toBe('30');

    fireEvent.click(screen.getByRole('button', { name: 'Radians' }));
    typeExpression('sin(30)');
    expect(displayText()).toBe('-0.988031624093');

    typeExpression('sin(pi ÷ 2)');
    expect(displayText()).toBe('1');

    fireEvent.click(screen.getByRole('button', { name: 'Degrees' }));
    typeExpression('sin(30)');
    expect(displayText()).toBe('0.5');
  });
});

describe('Memory', () => {
  function memoryText(): string | null | undefined {
    return screen.getByText(/^Memory:/).textContent;
  }

  it('adds the last evaluated Value and recalls it at the cursor (M+ / MR)', () => {
    render(<App />);

    typeExpression('2 + 3');
    fireEvent.click(screen.getByRole('button', { name: 'M+' }));
    expect(memoryText()).toBe('Memory: 5');

    fireEvent.change(expressionInput(), { target: { value: '1 + ' } });
    fireEvent.click(screen.getByRole('button', { name: 'MR' }));
    expect(expressionInput().value).toBe('1 + 5');

    fireEvent.keyDown(expressionInput(), { key: 'Enter' });
    expect(displayText()).toBe('6');
  });

  it('inserts the recall at the caret position, not just at the end', () => {
    render(<App />);

    typeExpression('2 + 3');
    fireEvent.click(screen.getByRole('button', { name: 'M+' }));

    fireEvent.change(expressionInput(), { target: { value: '7' } });
    expressionInput().setSelectionRange(0, 0);
    fireEvent.click(screen.getByRole('button', { name: 'MR' }));

    expect(expressionInput().value).toBe('57');
  });

  it('subtracts and clears the register (M− / MC)', () => {
    render(<App />);

    typeExpression('2 + 3');
    fireEvent.click(screen.getByRole('button', { name: 'M+' }));
    fireEvent.click(screen.getByRole('button', { name: 'M−' }));
    expect(memoryText()).toBe('Memory: 0');

    fireEvent.click(screen.getByRole('button', { name: 'M+' }));
    fireEvent.click(screen.getByRole('button', { name: 'MC' }));
    expect(memoryText()).toBe('Memory: 0');
  });

  it('ignores M+ and M− without a result or while an error is showing', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'M+' }));
    fireEvent.click(screen.getByRole('button', { name: 'M−' }));
    expect(memoryText()).toBe('Memory: 0');

    typeExpression('1 ÷ 0');
    fireEvent.click(screen.getByRole('button', { name: 'M+' }));
    fireEvent.click(screen.getByRole('button', { name: 'M−' }));
    expect(memoryText()).toBe('Memory: 0');
  });

  it('still uses the last evaluated Value once an error has receded', () => {
    render(<App />);

    typeExpression('2 + 3');
    typeExpression('1 ÷ 0');
    fireEvent.change(expressionInput(), { target: { value: '1' } });

    fireEvent.click(screen.getByRole('button', { name: 'M+' }));

    expect(memoryText()).toBe('Memory: 5');
  });
});

describe('History', () => {
  function historyEntries(): HTMLElement[] {
    return within(screen.getByRole('region', { name: 'History' })).getAllByRole('button');
  }

  it('adds History Entries newest first with their Display Values', () => {
    render(<App />);

    typeExpression('2 + 3');
    typeExpression('7 × 8');

    const entries = historyEntries();
    expect(entries).toHaveLength(2);
    expect(entries[0].textContent).toBe('7 × 8 = 56');
    expect(entries[1].textContent).toBe('2 + 3 = 5');
  });

  it('restores an entry Expression to the input when selected', () => {
    render(<App />);

    typeExpression('2 + 3');
    typeExpression('7 × 8');
    fireEvent.change(expressionInput(), { target: { value: '9' } });

    fireEvent.click(screen.getByRole('button', { name: '2 + 3 = 5' }));

    expect(expressionInput().value).toBe('2 + 3');
  });

  it('adds nothing when evaluation fails (ADR 0002)', () => {
    render(<App />);

    typeExpression('2 + 3');
    typeExpression('1 ÷ 0');

    expect(historyEntries()).toHaveLength(1);
  });
});

describe('Evaluation errors', () => {
  it('shows the typed error message and keeps the input for correction (ADR 0002)', () => {
    render(<App />);

    typeExpression('1 ÷ 0');

    expect(screen.getByRole('alert').textContent).toContain('Division by zero');
    expect(expressionInput().value).toBe('1 ÷ 0');
    expect(displayText()).not.toContain('∞');
    expect(displayText()).not.toContain('NaN');
  });

  it('shows a syntax error message and keeps the input for correction', () => {
    render(<App />);

    typeExpression('2 +');

    expect(screen.getByRole('alert').textContent).toContain('Unexpected end of expression');
    expect(expressionInput().value).toBe('2 +');
    expect(displayText()).not.toMatch(/\d/);
  });

  it('recedes the error as soon as the input is edited', () => {
    render(<App />);

    typeExpression('1 ÷ 0');
    expect(screen.getByRole('alert')).toBeTruthy();

    fireEvent.change(expressionInput(), { target: { value: '1 ÷ 2' } });

    expect(screen.queryByRole('alert')).toBeNull();
  });
});
