# PLAN — tracer-bullet vertical slices

Terms per UBIQUITOUS_LANGUAGE.md. Status: HITL = needs human look; AFK = autonomous.

| # | Slice | End-to-end behaviour | Complexity | Deps | Mode |
|---|---|---|---|---|---|
| 1 | Tracer: single-answer Quiz | Build normalised Bank (validated) → Start Screen → 60-Question Quiz with radio Options → Next → Results Score | M | – | AFK |
| 2 | Multiple-answer Questions | Correct Set arrays, checkbox, Select-N Cue + counter, all-or-nothing Grade, Partial Detail on Results | M | 1 | AFK |
| 3 | Immediate Feedback | Submit locks Answer; correct/incorrect marks (glyph + colour); Explanation as Option Notes or Prose | M | 2 | AFK |
| 4 | Review at End | Summary Screen, jump to Question, Submit All | S | 2 | AFK |
| 5 | Session persistence | localStorage save/resume, Reset, Load More, Results paging, version discard | M | 3,4 | AFK |
| 6 | Cyberpunk HUD theme | Tokens, chamfered 1px Neon borders, scanlines+grain, HUD bar, glitch hover/transition, Reduced Motion, contrast audit, screenshots | L | 5 | HITL (visual) |
| 7 | Ship | README, deploy workflow, disclaimer, shipped-Bank test, cleanup | S | 6 | AFK |

## Slice acceptance (behaviour tests)
1. `normalise` turns "D,B" into [B,D]; rejects letter out of range; 442-Question Bank loads; Quiz of 60 has unique ids; single-answer Selection graded.
2. Select A,C on A,C,D → incorrect with hits 2/missed 1; A,C,D → correct; Select-N Cue from Correct Set size; radio replaces, checkbox toggles.
3. Locked Answer ignores further select; canNext false until locked in Immediate Mode; Option Notes parsed for "A:" format, null for "Correct:" format.
4. Review Mode: next past last → Summary; goTo index; finish → Results with Grades.
5. serialise→restore round-trip; wrong version → null; loadMore never repeats ids and stops at Bank size.
6. Contrast script: body text ≥4.5:1, large text ≥3:1; no animation under Reduced Motion; screenshots of 4 Screens.
7. Shipped Bank test green; workflow lists all files.
