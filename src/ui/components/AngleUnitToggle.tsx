import type { AngleUnit } from '../../core';

interface AngleUnitToggleProps {
  unit: AngleUnit;
  onChange: (unit: AngleUnit) => void;
}

export function AngleUnitToggle({ unit, onChange }: AngleUnitToggleProps) {
  return (
    <section className="region" aria-label="Angle unit">
      <button type="button" aria-pressed={unit === 'deg'} onClick={() => onChange('deg')}>
        Degrees
      </button>
      <button type="button" aria-pressed={unit === 'rad'} onClick={() => onChange('rad')}>
        Radians
      </button>
    </section>
  );
}
