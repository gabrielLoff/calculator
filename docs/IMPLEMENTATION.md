# Implementation Plan & Architecture

How the calculator sample will be built. The _what_ and _why_ live in [`GLOSSARY.md`](../GLOSSARY.md) and [`docs/adr/`](./adr/); this document is the _how_.

**Summary**: a scientific expression calculator — a React web app (TypeScript) over a UI-free core library. Core owns all domain behavior (lexing, parsing, evaluation, display rounding, memory, history) and has zero React/DOM imports. The app layer wires core to React state and `localStorage`. Everything is covered by Vitest; the UI gets component tests via React Testing Library.

---

## 1. Architecture overview

```mermaid
graph TD
    subgraph Browser["Browser"]
        UI["src/ui — React components<br/>Display, Keypad, HistoryPanel, MemoryControls, AngleUnitToggle"]
        APP["src/app — wiring<br/>calculator reducer, useCalculator hook,<br/>persistence port + localStorage adapter"]
        LS[("localStorage")]
    end

    subgraph Core["src/core — pure domain, no React/DOM"]
        PIPE["Evaluation pipeline<br/>lexer → parser → evaluator"]
        FN["functions<br/>scientific function table"]
        ERR["errors<br/>EvaluationError taxonomy"]
        DISP["display<br/>Display Rule"]
        MEM["memory<br/>register ops"]
        HIST["history<br/>entries + eviction"]
    end

    UI --> APP
    APP --> PIPE
    APP --> DISP
    APP --> MEM
    APP --> HIST
    PIPE --> FN
    PIPE --> ERR
    APP <--> LS
```

**Dependency rule (the sample's central lesson)**: `ui → app → core`, never the reverse. `src/core` is importable by any host — the React app is just one consumer.

### Evaluation pipeline

```mermaid
graph LR
    SRC["Expression<br/>(input text)"] --> LEX["lexer<br/>source → Token[]"]
    LEX --> PARSE["parser<br/>Token[] → AST<br/>precedence + parens"]
    PARSE --> EVAL["evaluator<br/>AST → Value | EvaluationError<br/>honors Angle Unit"]
    EVAL --> DISP["Display Rule<br/>Value → Display Value"]
    DISP --> HIST["History Entry<br/>appended on success"]
```

### Evaluate-a-request flow

```mermaid
sequenceDiagram
    actor U as User
    participant UI as React UI
    participant H as useCalculator (app)
    participant C as core.evaluate
    participant P as persistence port

    U->>UI: types "sin(30) + √2", presses Enter
    UI->>H: dispatch({ type: "evaluate" })
    H->>C: evaluate(source, { angleUnit })
    alt success
        C-->>H: { ok: true, value }
        H->>H: round via Display Rule<br/>append History Entry<br/>keep input text
        H->>P: save({ memory, angleUnit, history })
        H-->>UI: new state
        UI-->>U: Display Value shown, History updated
    else failure
        C-->>H: { ok: false, error }
        H->>H: set error<br/>(no History Entry, Memory untouched)
        H-->>UI: new state
        UI-->>U: error message, input preserved for correction
    end
```

### State & persistence boundary

```mermaid
flowchart LR
    subgraph S["CalculatorState"]
        direction TB
        T["Transient<br/>• input (Expression text)<br/>• current result<br/>• current error"]
        D["Durable (localStorage)<br/>• memory (Value)<br/>• angleUnit ('deg' | 'rad')<br/>• history (HistoryEntry[], cap 100)"]
    end
    D -.saved after each change.-> LS[("localStorage")]
    LS -.loaded on startup.-> D
```

---

## 2. Project layout

```
calculadora/
├── GLOSSARY.md
├── LICENSE                      (MIT)
├── README.md                    (architecture + how to run/test)
├── docs/
│   ├── IMPLEMENTATION.md        (this file)
│   └── adr/
│       ├── 0001-native-doubles-with-a-display-rule.md
│       └── 0002-evaluation-errors-instead-of-ieee-passthrough.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .eslintrc.cjs / .prettierrc
├── .gitignore
└── src/
    ├── main.tsx                 (React entry)
    ├── test/
    │   └── setup.ts             (Vitest setup: RTL cleanup after each test)
    ├── core/                    ← pure domain, no React/DOM imports
    │   ├── types.ts             (Value, AngleUnit, EvalResult, …)
    │   ├── errors.ts            (EvaluationError taxonomy + constructors)
    │   ├── lexer.ts             (source → Token[])
    │   ├── parser.ts            (Token[] → AST)
    │   ├── functions.ts         (scientific function table, angle handling)
    │   ├── evaluator.ts         (AST → EvalResult)
    │   ├── display.ts           (Display Rule: Value → Display Value)
    │   ├── memory.ts            (Memory register ops)
    │   ├── history.ts           (History ops + 100-entry eviction)
    │   └── index.ts             (public API surface)
    ├── app/                     ← wiring: state + persistence
    │   ├── state.ts             (CalculatorState, actions, reducer)
    │   ├── persistence.ts       (CalculatorStore port + localStorage adapter)
    │   └── useCalculator.ts     (React hook binding reducer + persistence)
    └── ui/                      ← presentational React components
        ├── App.tsx
        ├── components/
        │   ├── ExpressionInput.tsx
        │   ├── Display.tsx
        │   ├── Keypad.tsx
        │   ├── MemoryControls.tsx
        │   ├── AngleUnitToggle.tsx
        │   └── HistoryPanel.tsx
        └── styles.css
```

Tests live beside the code as `*.test.ts(x)` (co-located), so every module's contract is readable next to its implementation.

---

## 3. Core module design

### 3.1 `types.ts`

```ts
type Value = number; // full double precision (ADR 0001)
type AngleUnit = 'deg' | 'rad';

type EvalResult = { ok: true; value: Value } | { ok: false; error: EvaluationError };

interface HistoryEntry {
  expression: string; // the Expression source
  value: Value; // the Value it produced
  displayValue: string; // its Display Value (for rendering)
  evaluatedAt: string; // ISO timestamp (display only)
}
```

### 3.2 `errors.ts` — the taxonomy (ADR 0002)

```ts
type EvaluationErrorKind =
  | 'syntax' // "2 +", "3 (", stray characters
  | 'division-by-zero' // 1 ÷ 0
  | 'out-of-domain' // √(−1), ln(0), asin(2), tan(90°)
  | 'overflow'; // result is not finite (exp(1000))

interface EvaluationError {
  kind: EvaluationErrorKind;
  message: string; // human-readable, shown in the UI
  position?: number; // source offset, when known (for syntax errors)
}
```

Rules (settled in Q12): a failure never yields a **Value** or **History Entry**, never touches **Memory**, and the input stays editable. `∞`/`NaN` never reach the UI: the evaluator converts non-finite outcomes into `overflow` / `out-of-domain` errors at the boundary.

### 3.3 `lexer.ts`

- Input: raw source string. Output: `Token[]` or a `syntax` **Evaluation Error**.
- Tokens: numbers (`12`, `3.14`, `.5`), identifiers (`sin`, `sqrt`, `pi`, `e`, …), operators `+ - * / ^`, parens, `,` reserved (unused), end.
- Tolerant of display glyphs: `×`, `÷`, `−` are accepted as `*`, `/`, `-`. The keypad displays glyphs but inserts ASCII; typed input may contain either.
- No implicit multiplication: `2π` and `3(4+5)` are `syntax` errors (deliberate; keeps the parser honest and small).

### 3.4 `parser.ts`

- Precedence-climbing parser producing an AST. Grammar sketch:

```
expression := term (('+' | '-') term)*
term       := unary (('*' | '/') unary)*
unary      := '-' unary | power
power      := primary ('^' unary)?        // right-associative
primary    := number | constant | function-call | '(' expression ')'
```

- Notable semantics: `-2^2 = -4` (unary binds looser than `^`); `2^3^2 = 512` (right-assoc); unbalanced parens and empty operands are `syntax` errors with `position`.
- Functions call with a single parenthesized argument, e.g. `sin(30)`, `sqrt(2)`.

### 3.5 `functions.ts`

| Name                   | Meaning                                | Domain errors                                                    |
| ---------------------- | -------------------------------------- | ---------------------------------------------------------------- |
| `sin`, `cos`, `tan`    | trig, argument in **Angle Unit**       | `tan` of 90° + k·180° (deg) or π/2 + k·π (rad) → `out-of-domain` |
| `asin`, `acos`, `atan` | inverse trig, result in **Angle Unit** | `asin`/`acos` outside [−1, 1] → `out-of-domain`                  |
| `sqrt`                 | square root                            | negative → `out-of-domain`                                       |
| `ln`, `log`            | natural / base-10 log                  | ≤ 0 → `out-of-domain`                                            |
| `exp`                  | eˣ                                     | non-finite result → `overflow`                                   |
| `abs`                  | absolute value                         | —                                                                |
| `pi`, `e`              | constants π, e                         | —                                                                |

Angle conversion happens only at the trig boundary (`deg → rad` on input for trig, `rad → deg` on output for inverse trig); evaluation itself is always radians internally.

### 3.6 `evaluator.ts`

```ts
function evaluate(source: string, options: { angleUnit: AngleUnit }): EvalResult;
```

Pure and synchronous. Division checks the evaluated divisor for `0` → `division-by-zero`. Every non-finite intermediate or final result is converted to `overflow` (or `out-of-domain` where the cause is the function's domain) before leaving the evaluator.

### 3.7 `display.ts` — the Display Rule (ADR 0001)

```ts
function toDisplayValue(value: Value): string;
```

- At most **12 significant digits**; trailing zeros stripped (`1 ÷ 3` → `0.333333333333`, `0.1 + 0.2` → `0.3`).
- Scientific notation outside a readable magnitude: `|x| ≥ 10¹²` or `0 < |x| < 10⁻⁹`, rendered as `1.26765060023 × 10³⁰` (pretty glyph form in UI; the raw `e`-notation is never shown).
- `0` renders as `0`. Negative values keep their sign in either regime.

### 3.8 `memory.ts`

```ts
type Memory = Value; // the register
function memoryAdd(m: Memory, v: Value): Memory; // M+
function memorySubtract(m: Memory, v: Value): Memory; // M−
// MC sets the register to 0; MR is an *input* operation (see app layer).
```

Settled semantics: `M+`/`M−` act on the last evaluated **Value** (no-op when none exists or an error is showing). `MR` does not feed the evaluator — it inserts the register's **Value** at the cursor of the input field (an editing operation owned by `app`/`ui`).

### 3.9 `history.ts`

```ts
function appendEntry(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[];
function restoreExpression(entry: HistoryEntry): string;
```

Newest first; `appendEntry` evicts the oldest beyond **100 entries**. Only successful evaluations append (Q12). `restoreExpression` returns the entry's `expression` — selecting an entry puts it back in the input.

---

## 4. App layer

### 4.1 `state.ts`

```ts
interface CalculatorState {
  input: string; // current Expression text (transient)
  result: { value: Value; display: string } | null;
  error: EvaluationError | null;
  memory: Value; // durable
  angleUnit: AngleUnit; // durable
  history: HistoryEntry[]; // durable
}

type Action =
  | { type: 'input/set'; text: string }
  | { type: 'input/insert'; text: string } // keypad & MR insert at cursor
  | { type: 'evaluate' }
  | { type: 'clear' } // Esc: input + error + result
  | { type: 'memory/clear' | 'memory/add' | 'memory/subtract' }
  | { type: 'angleUnit/set'; unit: AngleUnit }
  | { type: 'history/restore'; index: number }
  | { type: 'hydrate'; state: PersistedState }; // from storage on startup
```

A single pure reducer keeps every behavior testable without React. Evaluate keeps the input text as-is (the **Expression** stays editable); only `clear` empties it.

### 4.2 `persistence.ts`

```ts
interface PersistedState {
  memory: Value;
  angleUnit: AngleUnit;
  history: HistoryEntry[];
}

interface CalculatorStore {
  load(): PersistedState | null; // null → fresh calculator
  save(state: PersistedState): void;
}

function localStorageStore(key = 'calculadora:v1'): CalculatorStore;
```

The port is deliberately narrow: the app depends on `CalculatorStore`; `localStorage` is one adapter (tests use an in-memory one). Corrupt/unreadable storage degrades to a fresh calculator rather than crashing.

### 4.3 `useCalculator.ts`

One hook owning the reducer, hydration on mount, and saving the durable slice after each change (debounced is unnecessary at this size; save on state change is fine). Exposes state + actions to `App`.

---

## 5. UI layer

| Component         | Responsibility                                                                           | A11y notes                                                |
| ----------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `App`             | composes the layout; keyboard handling (Enter → evaluate, Esc → clear)                   | single `<main>` landmark                                  |
| `ExpressionInput` | editable text field, source of truth; tracks the cursor so keypad/MR insert at the caret | `<label>`, `aria-describedby` for errors                  |
| `Display`         | shows the **Display Value** (or the error message)                                       | error via `role="alert"`                                  |
| `Keypad`          | buttons for digits, operators, functions, parens, `=`, `C`                               | every button has an accessible name; focus visible        |
| `MemoryControls`  | `MC`, `MR`, `M+`, `M−`                                                                   | reports register state via text                           |
| `AngleUnitToggle` | DEG / RAD switch                                                                         | `role="radiogroup"` or toggle buttons with `aria-pressed` |
| `HistoryPanel`    | lists **History Entries**; selecting one restores its **Expression**                     | list semantics; each entry a button                       |

Layout is CSS grid, phone-width usable, no framework CSS. Keypad inserts ASCII characters but labels itself with math glyphs (`×`, `÷`, `−`, `√`, `π`).

---

## 6. Testing strategy

Vitest everywhere; React Testing Library for components. No e2e, no coverage gates (Q15).

| Area        | File                      | Key cases                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lexer       | `core/lexer.test.ts`      | numbers/decimals/negatives, identifiers (`sqrt`, `pi`), `^` token, glyph tolerance (`× ÷ −`), stray chars → syntax error                                                                                                                                                                                                                                                                                                           |
| Parser      | `core/parser.test.ts`     | precedence (`2+3*4`), parens, right-assoc `2^3^2`, `-2^2 = -4`, unbalanced/empty → syntax + position, implicit multiplication (`2π`, `2pi`, `3(4+5)`) → syntax                                                                                                                                                                                                                                                                     |
| Evaluator   | `core/evaluator.test.ts`  | all operators; divide-by-zero; `√(−1)`, `ln(0)`, `asin(2)`; `tan(90°)` deg and `tan(π/2)` rad; `exp(1000)` and arithmetic overflow (e.g. `10^308 × 10`, an over-long literal) → overflow; DEG vs RAD (`sin(30)` = 0.5 vs −0.988…); typed kind + message; syntax errors carry a position where known; name resolution (unknown names → syntax); constants; power domain (`(−8) ^ 0.5` → out-of-domain, `0 ^ -1` → division-by-zero) |
| Display     | `core/display.test.ts`    | the Q13 probes: `1/3`, `0.1+0.2`, `2^100`, `1e-15`; sign handling; zero                                                                                                                                                                                                                                                                                                                                                            |
| Memory      | `core/memory.test.ts`     | add/subtract/clear; identity of register semantics                                                                                                                                                                                                                                                                                                                                                                                 |
| History     | `core/history.test.ts`    | append order, no entry on error, 100-cap eviction, restore                                                                                                                                                                                                                                                                                                                                                                         |
| Reducer     | `app/state.test.ts`       | every action; error leaves memory/history untouched; evaluate keeps input                                                                                                                                                                                                                                                                                                                                                          |
| Persistence | `app/persistence.test.ts` | round-trip; corrupt JSON → fresh state                                                                                                                                                                                                                                                                                                                                                                                             |
| UI flows    | `ui/App.test.tsx`         | typing + Enter evaluates; keypad inserts at cursor; error shown with input preserved; history click restores; MR inserts at cursor; DEG/RAD toggle changes results; reload restores durable state (with in-memory store)                                                                                                                                                                                                           |

---

## 7. Toolchain & versions

Node 18.19 / npm 9 on this machine, so the Node-18-compatible line is pinned:

| Tool                   | Version line               | Why                                             |
| ---------------------- | -------------------------- | ----------------------------------------------- |
| TypeScript             | ~5.4                       | —                                               |
| React                  | 18.3.x                     | stable, pairs cleanly with Vite 5 / RTL 14      |
| Vite                   | 5.x                        | Vite 6/7 require Node 20+                       |
| Vitest                 | 2.x                        | Node 18 compatible; same config surface as Vite |
| @testing-library/react | 14.x                       | pairs with React 18                             |
| ESLint                 | 8.x + `@typescript-eslint` | flat-config-free, boring                        |
| Prettier               | 3.x                        | —                                               |

Scripts: `npm run dev`, `npm run build`, `npm run preview`, `npm test`, `npm run test:watch`, `npm run typecheck`, `npm run lint`, `npm run format`, `npm run format:check`.

---

## 8. Implementation order

| Milestone                                        | Deliverable                                                                                                                                                     | Exit criterion                                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **M1 — Scaffold** _(issues #1–#2, done)_         | Vite+TS+React+Vitest project, ESLint/Prettier, `git init`, `.gitignore`, MIT LICENSE, README stub                                                               | `npm test` and `npm run dev` run; first commit                                                |
| **M2 — Evaluation core** _(issues #3–#5, done)_  | Sliced vertically: evaluate seam + **Display Rule** (M4 folded into the first slice per ADR 0001), full arithmetic grammar, **Evaluation Errors** (arith kinds) | each slice demoable end-to-end via the UI; suites green                                       |
| **M3 — Scientific layer** _(issues #6–#7, done)_ | Sliced vertically: functions/constants/power + domain errors, then trig with the **Angle Unit** toggle                                                          | each slice demoable end-to-end via the UI; DEG/RAD + domain-error suites green                |
| **M4 — Display Rule**                            | _folded into M2's first slice (issue #3)_                                                                                                                       | Q13 probes green as part of #3                                                                |
| **M5 — Memory & History** _(issues #8–#9)_       | Sliced vertically: **Memory** register (MC/MR/M+/M−) and **History** log + restore                                                                              | each slice demoable end-to-end via the UI; suites green, incl. eviction and no-entry-on-error |
| **M6 — App wiring**                              | `state`, `persistence`, `useCalculator`                                                                                                                         | reducer + persistence suites green                                                            |
| **M7 — UI**                                      | components, keyboard handling, styles                                                                                                                           | RTL flows green                                                                               |
| **M8 — Polish**                                  | a11y baseline, responsive pass, README architecture write-up, final lint                                                                                        | manual check against Q18 boundary                                                             |

Each milestone lands as at least one clean commit; core milestones (M2–M5) never import from `app/` or `ui/`.

---

## 9. Deliberate non-goals (Q18)

i18n, theming/dark mode, accounts/cloud sync, any backend (the app is static), PWA/offline install, arbitrary-precision arithmetic (ADR 0001), unit conversion, plotting, customizable precision. Implicit multiplication and multi-argument functions are also out — the grammar above is the contract.
