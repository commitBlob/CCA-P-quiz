# DECISIONS

## Resolved
- Parity with Foundations: 60 random questions per quiz, Immediate Feedback + Review at End modes, load-one-more, resume via localStorage, paged results → user brief
- Multi-answer scoring all-or-nothing; results also show partial detail (picks right/wrong), score unaffected → exam fidelity, user-confirmed (see ADR-0001)
- Source JSON stays canonical; build script normalises + validates → generates `questions.js` (see ADR-0002)
- Pure logic in `quiz-core.js`, UI in `index.html`, tests via `node --test`, no deps, no bundler (see ADR-0003)
- Single-answer = radio, multiple = checkbox; "SELECT N" badge from answer-set size; live "k/N selected" counter; picks capped at N (extra pick ignored + notice); counter turns yellow when k ≠ N (see ADR-0005)
- Immediate mode: Submit clickable when ≥1 option picked; on a multi-answer question with k < N it is refused with a "select more" notice; otherwise answer locks on submit (see ADR-0005)
- Review at End: incomplete multi-answer Selections are not blocked (open question: does the exam block them?)
- Options: 4 or 5 supported; letters derived from index
- Explanations: per-option map when source is `A: … B: …`; prose block when source is `Correct: X. …`. Immediate mode shows whole explanation after submit
- Storage key `ccap_quiz_state` (separate from Foundations `ccaf_quiz_state`), state carries `version: 1`; mismatched version discards save
- Theme: Orbitron (headings), JetBrains Mono (data/HUD), Inter (body) via Google Fonts with system fallbacks. Offline degrades to fallbacks
- Palette per brief: bg #0a0a12, indigo panels, cyan #00f0ff primary, magenta #ff2a6d wrong/danger, purple #7b2fff secondary, yellow #f9f002 warnings only
- Shapes: 1px outlines, `clip-path` chamfered corners, no border-radius
- Effects: CSS-only scanlines + SVG-noise grain overlays (pointer-events none); glitch on hover and screen transitions, short duration; ALL motion and flicker disabled under `prefers-reduced-motion`
- Accessibility: WCAG AA text contrast (assumed from truncated brief), visible focus ring, correct/incorrect not conveyed by colour alone (✓/✗ glyph + label)
- HUD: status bar (session id, mode, Q n/N, answered, score-so-far in immediate mode), grid-line background, terminal-style status lines
- Deploy: same GitHub Pages workflow, copies `index.html quiz-core.js questions.js ccar-p-questions.cleaned.json`
- `wip_assets/` ignored (not copied, not deployed)

## Out of scope
- Domain/topic filtering, timers, exam simulation, accounts, analytics, question editing, wrong-answers-only retake, cross-importing Foundations bank, i18n

## ADRs
- ADR-0001 all-or-nothing multi-answer scoring
- ADR-0002 normalised generated question data
- ADR-0003 testable core module, no build step
- ADR-0004 GA4 with consent mode
- ADR-0005 exact selection size for multi-answer questions
