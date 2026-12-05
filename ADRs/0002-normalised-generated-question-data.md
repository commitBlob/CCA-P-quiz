# ADR-0002: Normalised, generated question data

Status: Accepted

## Context
Source JSON has `correctAnswer` as comma string ("B,D"; three entries unsorted: "D,B", "D,A"), two explanation formats, 4- or 5-option questions. Foundations loads `questions.js` (global `QUESTIONS`) generated from JSON.

## Decision
Keep `ccar-p-questions.cleaned.json` as canonical. `scripts/build-questions.mjs` validates and emits `questions.js` with each question as `{id, question, options, correct: [sorted letters], type, explanation, optionNotes|null}`. Build fails loudly on invalid data (letter out of range, type/answer-count mismatch, duplicate id). `optionNotes` is a letter→text map when the explanation starts `A:` and parses cleanly; otherwise null and prose is shown.

## Consequences
- Runtime stays dumb: no parsing in browser.
- Regeneration step required after editing JSON; deploy ships committed `questions.js`.
- Per-option parse is best-effort; fallback is prose, never data loss.

## Alternatives considered
- Parse at runtime: duplicates logic, harder to test, slower start.
- Hand-fix JSON: loses upstream regeneration.
