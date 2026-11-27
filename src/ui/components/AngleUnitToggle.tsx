import type { AngleUnit } from '../../core';

interface AngleUnitToggleProps {
  unit: AngleUnit;
}

export function AngleUnitToggle({ unit }: AngleUnitToggleProps) {
  return (
    <section className="region" aria-label="Angle unit">
      <p>Angle unit: {unit} (placeholder)</p>
    </section>
  );
}
