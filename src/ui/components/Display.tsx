interface DisplayError {
  id: string;
  message: string;
}

interface DisplayProps {
  value: string | null;
  error: DisplayError | null;
}

export function Display({ value, error }: DisplayProps) {
  return (
    <section className="region" aria-label="Display">
      {error === null ? (
        <p>{value ?? '—'}</p>
      ) : (
        <p role="alert" id={error.id}>
          {error.message}
        </p>
      )}
    </section>
  );
}
