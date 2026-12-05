# ADR-0001: All-or-nothing scoring for multi-answer questions

Status: Accepted

## Context
92 of 442 questions need 2-3 correct options. Foundations scores one letter equality. Practice must mirror exam grading to give honest readiness signal.

## Decision
A question scores 1 only if the selected set equals the correct set exactly. Otherwise 0. No negative marking. Results show partial detail (correct picks, wrong picks, missed) as feedback only.

## Consequences
- Score comparable to exam-style grading; harsher than partial credit.
- Core exposes `gradeAnswer(question, selected)` returning `{correct, hits, wrong, missed}`; UI uses detail, scoring uses `correct`.

## Alternatives considered
- Partial credit: inflates score, hides gaps.
- Penalty per wrong pick: adds unneeded complexity, not specified by user.
