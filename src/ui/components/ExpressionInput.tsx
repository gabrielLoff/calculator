interface ExpressionInputProps {
  value: string;
  onChange: (text: string) => void;
  onEvaluate: () => void;
  describedBy?: string;
}

export function ExpressionInput({
  value,
  onChange,
  onEvaluate,
  describedBy,
}: ExpressionInputProps) {
  return (
    <section className="region">
      <label htmlFor="expression-input">Expression</label>
      <input
        id="expression-input"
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
}
