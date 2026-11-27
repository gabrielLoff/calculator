# Calculator

A scientific expression calculator built as a craftsmanship sample: a small but production-shaped
project meant to be read and reused. It is a React web app (TypeScript) over a UI-free core
library — the domain has zero React or DOM imports.

## Design record

The _what_ and _why_ live in the docs; this README is just the door:

- [`GLOSSARY.md`](GLOSSARY.md) — the domain language (Expression, Value, Display Value, Display
  Rule, Angle Unit, Memory, History, History Entry, Evaluation Error)
- [`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md) — architecture, module design, testing
  strategy, milestone plan
- [`docs/adr/`](docs/adr/) — the decisions a future reader would otherwise question (why native
  doubles instead of decimal arithmetic, why Evaluation Errors instead of IEEE passthrough)

## Getting started

Prerequisites: Node.js 18+ and npm 9.

```sh
npm install          # install dependencies
npm run dev          # start the dev server
npm test             # run the test suite once
npm run test:watch   # run tests in watch mode
npm run lint         # eslint
npm run format:check # prettier --check
npm run typecheck    # tsc --noEmit
npm run build        # typecheck + production build
npm run preview      # serve the production build
```

## Layout

`src/core` (pure domain) ← `src/app` (state + persistence wiring) ← `src/ui` (React components).
The dependency direction is one-way and enforced by ESLint.

## License

MIT — see [`LICENSE`](LICENSE).
