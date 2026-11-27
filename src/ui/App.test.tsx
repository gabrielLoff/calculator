import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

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
