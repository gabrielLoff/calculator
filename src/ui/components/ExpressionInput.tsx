interface ExpressionInputProps {
  value: string;
}

export function ExpressionInput({ value }: ExpressionInputProps) {
  return (
    <section className="region">
      <label htmlFor="expression-input">Expression</label>
      <input id="expression-input" type="text" value={value} readOnly />
    </section>
  );
}
