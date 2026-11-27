## Agent skills

### Issue tracker

Issues are tracked as GitHub issues in `gabrielLoff/calculator`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical labels with role-equal names: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the repo root, ADRs in `docs/adr/`. See `docs/agents/domain.md`.

## Commands

- `npm test` — full suite (Vitest, tests co-located as `*.test.ts(x)`). One file: `npx vitest run src/core/display.test.ts`.
- `npm run typecheck` — **tests do not typecheck.** Vitest transpiles without checking, so stale call sites stay green until `tsc` runs. After any signature change, run this (or `npm run build`, which typechecks too).
- `npm run lint` — also enforces the layering rule below.
- `npm run format` before `npm run format:check` — Prettier covers Markdown and will rewrite `docs/*.md`.
- Node is pinned to the 18-compatible line (Vite 5, Vitest 2, ESLint 8, React 18; see `engines`). Do not bump to Vite 6/7 or ESLint 9 — they require Node 20+, and this machine runs Node 18.

## Architecture

- Strict one-way dependencies: `ui → app → core`, enforced by `no-restricted-imports` in `.eslintrc.cjs` — violations fail `npm run lint`. `src/core` is pure domain: no React/DOM imports.
- The Display Rule (`Value` → `Display Value`) runs in `src/app` (the `useCalculator` hook), never in `src/ui`. UI components receive display strings; the flow is drawn in `docs/IMPLEMENTATION.md` §4.3.
- Work is milestone-driven: `docs/IMPLEMENTATION.md` §8 is the roadmap, and the next task is the `ready-for-agent` GitHub issue whose blockers are all closed. Tickets are cut with `/to-tickets` and built with `/implement` (TDD at approved seams, then a two-axis code review).

## Binding design contracts

- Read `GLOSSARY.md` before naming domain concepts — it defines the vocabulary (`Expression`, `Value`, `Display Value`, `Evaluation Error`, …) and lists `_Avoid_` synonyms. Use it in code, tests, and issue text.
- ADR 0001: compute with native doubles; rounding lives only in the Display Rule. No decimal libraries, no raw float output.
- ADR 0002: failures are typed `Evaluation Error`s (syntax / division-by-zero / out-of-domain / overflow), never rendered as `∞`/`NaN`. A failed evaluation never touches Memory or History.
- When adding tests, keep `docs/IMPLEMENTATION.md` §6 (planned test matrix) in sync.
