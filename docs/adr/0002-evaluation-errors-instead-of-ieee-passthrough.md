# Evaluation Errors instead of IEEE passthrough

JavaScript doubles give `1 / 0 === Infinity`, `Math.sqrt(-1) === NaN`, and `Math.tan(Math.PI / 2)` a huge finite number, but a calculator must _explain_ failure, not render `∞` or `NaN`. We decided that every failure is a typed, classified **Evaluation Error** (syntax, division by zero, out of domain, overflow): `1 ÷ 0`, `√(−1)`, `tan(90°)`, and incomplete input all report their kind to the user, never yield a **Value** or **History Entry**, and leave **Memory** untouched. This makes the calculator's contract stricter than the underlying float semantics — deliberately, so error behavior is a tested domain concept rather than whatever IEEE 754 happens to produce.

## Considered Options

- **IEEE passthrough** — display whatever the float says (`∞`, `NaN`); rejected as user-hostile and untestable as behavior.
- **Result/Either return type** — same policy, different plumbing; not a separate decision: the core returns errors in a typed way, but throwing typed errors vs. an Either wrapper is an implementation detail, not a contract.
