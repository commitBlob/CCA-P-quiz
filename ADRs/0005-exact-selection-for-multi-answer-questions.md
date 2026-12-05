# ADR-0005: Exact Selection size for multi-answer questions

Status: Accepted. Supersedes the "no hard cap on picks" and "Submit enabled when ≥1 option picked" lines in DECISIONS.md.

## Context
The real exam tells the candidate how many options to select and will not accept fewer. Original build let a Multiple-answer Question lock after one pick, which graded it wrong straight away and gave a harsher, less faithful experience than the exam. It also allowed more picks than the Correct Set size.

## Decision
- `select` ignores a pick that would take the Selection above the Correct Set size. Deselecting frees a slot. Applies in both Modes.
- `submit(session, bank)` refuses a Selection with fewer picks than the Correct Set size (Immediate Feedback only; Review at End has no Submit).
- `view` exposes `incomplete` (Multiple-answer Question, 0 < picks < needed). `canSubmit` stays true for any non-empty Selection so the click can explain why it is refused.
- UI shows a notice: "Select N more option(s)" on an incomplete Submit, "Maximum N options" on an over-pick.
- Single-answer Questions unchanged (radio replaces).

## Consequences
- Immediate Feedback Answers on Multiple-answer Questions always have exactly N picks.
- Review at End still allows an incomplete Selection to be left in place and shown on the Summary; it is not blocked on Next. Revisit if the exam does block it.
- `submit` signature gains a `bank` argument.
- Grading (ADR-0001) unchanged.

## Alternatives considered
- Disable the Submit button until N picks: silent, user cannot tell why.
- Let over-picks through and grade wrong: less exam-faithful, user rejected.
