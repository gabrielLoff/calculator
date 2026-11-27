# Native doubles with a Display Rule, not decimal arithmetic

A calculator that shows `0.30000000000000004` for `0.1 + 0.2` looks broken, so the natural instinct is exact decimal or rational arithmetic. We decided to compute with native IEEE 754 doubles and confine the problem to a pure **Display Rule** (at most 12 significant digits, scientific notation outside a readable range) that turns a **Value** into a **Display Value** at the presentation boundary. The float artifacts are real but bounded and predictable, while decimal libraries add a dependency and their own rounding-mode edge cases — and hiding the issue behind one would teach less than modeling the rounding explicitly.

## Considered Options

- **`decimal.js` (or similar)** — exact decimal results; rejected because the dependency and its precision/rounding modes add more conceptual weight than the artifact it removes.
- **Exact rationals** — mathematically purest; rejected because `1/3` staying a fraction is not what a calculator user expects to see, and the conversion layer is where all the complexity ends up anyway.
- **Raw double output (JS `toString`)** — rejected as user-hostile; the Display Rule exists precisely to prevent it.
