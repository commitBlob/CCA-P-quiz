# ADR-0003: Testable core module, no build step

Status: Accepted

## Context
Foundations is one 600-line HTML file with logic and UI interleaved; untestable without a browser. Project is a static site for GitHub Pages; user wants zero install.

## Decision
`quiz-core.js`: pure functions (pick, grade, score, state transitions, serialise/migrate), exported via `globalThis.QuizCore` and `module.exports`. `index.html` holds UI only. Tests in `test/*.test.mjs` run with built-in `node --test`. No npm dependencies.

## Consequences
- Behaviour tests run in milliseconds; UI verified by a headless smoke check.
- One extra script tag; still deployable as plain files.

## Alternatives considered
- Single file: untestable logic.
- Vite/TS toolchain: overkill for static quiz, breaks "open index.html offline".
