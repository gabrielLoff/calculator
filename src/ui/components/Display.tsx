interface DisplayProps {
  value: string | null;
}

export function Display({ value }: DisplayProps) {
  return (
    <section className="region" aria-label="Display">
      <p>{value ?? '—'}</p>
    </section>
  );
}
