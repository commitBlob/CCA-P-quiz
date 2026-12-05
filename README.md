# CCA Professional Practice Quiz

An unofficial practice quiz for the Claude Certified Architect (CCA) Professional exam. Runs entirely in the browser: no install, no server. Cyberpunk HUD theme.

## How to run

Clone the repo and open `index.html`. Fonts (Orbitron, JetBrains Mono, Inter) load from Google Fonts; offline, the app falls back to system fonts.

## Features

- 60 random questions per quiz from a bank of 442 (350 single-answer, 92 multiple-answer)
- **Multiple-answer questions**: checkboxes, a `SELECT N` badge and live `SELECTED k/N` counter. You cannot pick more than N, and in Immediate Feedback you cannot submit with fewer than N (a notice tells you to select more)
- **All-or-nothing scoring**: a multiple-answer question scores only when the selection equals the correct set. Results show hits / wrong / missed as feedback
- **Immediate Feedback** mode: lock each answer, see correct set and explanation (per-option notes where the source provides them)
- **Review at End** mode: answer everything, review the summary, submit
- Question map HUD, session saved to `localStorage` (key `ccap_quiz_state`), resume after refresh
- Load one more question beyond the initial set, without repeats
- Respects `prefers-reduced-motion` (scanline flicker, glitch and cursor animations switch off)

## Project structure

| File | Purpose |
|------|---------|
| `index.html` | UI and theme |
| `analytics.js` | GA4 + Consent Mode v2 banner, funnel events (set `GA_ID`) |
| `quiz-core.js` | Pure quiz logic: selection, grading, scoring, session state |
| `questions.js` | Generated global `QUESTIONS` (do not edit by hand) |
| `ccar-p-questions.cleaned.json` | Canonical question data |
| `scripts/build-questions.mjs` | Validates and normalises the JSON, writes `questions.js` |
| `test/` | `node --test` behaviour tests |
| `STATE.md`, `IDEA.md`, `DECISIONS.md`, `ADRs/`, `UBIQUITOUS_LANGUAGE.md`, `ARCHITECTURE.md`, `PLAN.md` | Agentic-pipeline artefacts |

## Develop

```
node scripts/build-questions.mjs      # regenerate questions.js after editing the JSON
node --test test/*.test.mjs           # run tests (Node 20+)
```

## Disclaimer

Unofficial study tool. Questions may not reflect the actual CCA Professional exam.
