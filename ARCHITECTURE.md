# ARCHITECTURE

Greenfield module map. Static site, no build, no deps.

```
ccar-p-questions.cleaned.json  (canonical Bank source)
        │ scripts/build-questions.mjs  (validate + normalise)
        ▼
questions.js  → global QUESTIONS (normalised Bank)
quiz-core.js  → globalThis.QuizCore / module.exports   (deep module)
index.html    → UI: renders Screens from Session; calls QuizCore only
test/*.test.mjs → behaviour tests through QuizCore + build-questions public API
```

## Deep modules
### `QuizCore` (small interface, large hiding)
Interface:
- `createSession({bank, mode, size, rng})` → Session
- `select(session, bank, letter)` → Session (radio replace / checkbox toggle capped at Correct Set size; no-op when locked)
- `submit(session, bank)` → Session (lock current Answer, Immediate mode; no-op if Selection empty or incomplete)
- `go(session, indexOrDelta)`, `next`, `prev`
- `loadMore(session, bank, rng)` → Session
- `finish(session)` → Session on Results Screen
- `view(session, bank)` → derived render data: question, selection, locked, needed, chosen, incomplete, letters, canSubmit, canNext, remaining, answeredCount
- `grade(question, selection)` → `{correct, hits, wrong, missed}`
- `score(session, bank)` → `{score, total, percent}`
- `serialise(session)` / `restore(raw)` → string / Session|null (version-checked)

Hides: shuffle/pick without repeats, radio vs checkbox semantics, locking rules, all-or-nothing grading, state versioning.
Dependency category: **in-process**. No mocks. `rng` injectable for determinism.

### `build-questions` (build-time)
Interface: `normalise(rawQuestions)` → Bank (throws on invalid); CLI writes `questions.js`.
Hides: answer-string normalisation, Option Note parsing, validation.
Category: **in-process**; filesystem only in CLI wrapper.

### UI (`index.html`)
Shallow by design: template strings + event wiring + localStorage adapter + CSS theme. Reads nothing but `view()`. External boundaries: `localStorage` (thin adapter, faked with in-memory object in tests; not mocked internals) and `Analytics` (`analytics.js`: GA4 + Consent Mode v2, funnel events fired from actions; see ADR-0004).

## Test boundaries
- QuizCore: behaviour tests via public interface (e.g. "ticking A and C on A,C,D question grades incorrect").
- build-questions: tests with fixture Bank including `"D,B"`, 5-option, both explanation formats; plus one test asserting the shipped Bank passes (442 questions, ids unique).
- UI: headless Chrome smoke + screenshot per Screen at end (slices 6-7).

Decisions: ADR-0002, ADR-0003, ADR-0005.
