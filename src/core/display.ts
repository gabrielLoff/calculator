import type { Value } from './types';

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
};

/** The Display Rule (ADR 0001): a Value shown as a Display Value — at most 12 significant
 * digits, trailing zeros stripped, scientific notation outside a readable magnitude. The
 * notation is decided from the rounded magnitude so rendering never crosses the threshold. */
export function toDisplayValue(value: Value): string {
  if (value === 0) {
    return '0';
  }
  const rounded = Number(value.toPrecision(12));
  const magnitude = Math.abs(rounded);
  if (magnitude >= 1e12 || magnitude < 1e-9) {
    const { mantissa, exponent } = parseExponential(rounded.toExponential(11));
    return `${trimZeros(mantissa)} × 10${toSuperscript(exponent)}`;
  }
  const precise = value.toPrecision(12);
  return precise.includes('e') ? expandExponential(precise) : trimZeros(precise);
}

/** The literal form of a Value inside an Expression (e.g. for MR): plain decimal, full double
 * precision, never exponent notation — unlike the Display Value, it must parse back to the
 * same Value (only −0 normalizes to 0, as in the Display Rule). */
export function toInputLiteral(value: Value): string {
  const shortest = String(value);
  return shortest.includes('e') ? expandExponential(shortest) : shortest;
}

function trimZeros(numerical: string): string {
  return numerical.includes('.') ? numerical.replace(/0+$/, '').replace(/\.$/, '') : numerical;
}

function toSuperscript(exponent: number): string {
  return String(exponent)
    .split('')
    .map((character) => SUPERSCRIPTS[character])
    .join('');
}

/** Splits toPrecision/toExponential output (e.g. "5.00000000000e-8") into its parts. */
function parseExponential(precise: string): { mantissa: string; exponent: number } {
  const [mantissa, exponentRaw] = precise.split('e');
  return { mantissa, exponent: Number(exponentRaw) };
}

/** Expands toPrecision's exponential form into plain decimal (e.g. 5e-8 → 0.00000005). */
function expandExponential(precise: string): string {
  const { mantissa, exponent } = parseExponential(precise);
  const sign = mantissa.startsWith('-') ? '-' : '';
  const digits = mantissa.replace('-', '').replace('.', '');
  const pointIndex = 1 + exponent;

  let plain: string;
  if (pointIndex <= 0) {
    plain = `0.${'0'.repeat(-pointIndex)}${digits}`;
  } else if (pointIndex >= digits.length) {
    plain = `${digits}${'0'.repeat(pointIndex - digits.length)}`;
  } else {
    plain = `${digits.slice(0, pointIndex)}.${digits.slice(pointIndex)}`;
  }
  return sign + trimZeros(plain);
}
