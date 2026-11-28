import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface ExpressionInputHandle {
  /** Inserts text at the caret — MR uses this to recall the Memory Value into the Expression. */
  insertAtCursor: (text: string) => void;
}

interface ExpressionInputProps {
  value: string;
  onChange: (text: string) => void;
  onEvaluate: () => void;
  describedBy?: string;
}

export const ExpressionInput = forwardRef<ExpressionInputHandle, ExpressionInputProps>(
  function ExpressionInput({ value, onChange, onEvaluate, describedBy }, ref) {
    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
      insertAtCursor: (text: string) => {
        const input = inputRef.current;
        if (!input) {
          return;
        }
        const start = input.selectionStart ?? value.length;
        const end = input.selectionEnd ?? start;
        onChange(value.slice(0, start) + text + value.slice(end));
        input.focus();
      },
    }));

    return (
      <section className="region">
        <label htmlFor="expression-input">Expression</label>
        <input
          id="expression-input"
          ref={inputRef}
          type="text"
          value={value}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              onEvaluate();
            }
          }}
        />
      </section>
    );
  },
);
