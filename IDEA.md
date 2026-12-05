# IDEA — CCA Professional Practice Quiz

## Problem
Maro is preparing for the CCA Professional exam. A practice bank of 442 questions exists (`ccar-p-questions.cleaned.json`) but no way to drill it. Foundations quiz app (60 random questions, immediate/review modes, resume, load-more) cannot run it: it assumes exactly one correct answer, four options, and one explanation format. Professional bank has 92 multiple-answer questions (2-3 correct), 17 five-option questions, and two explanation formats.

## Who / today
Single user (Maro), self-study. Today: reads JSON by hand or reuses Foundations app, which mis-scores multi-answer questions.

## Success criteria
- Drill any slice of the 442-question bank with exam-faithful scoring: multi-answer questions score all-or-nothing.
- Every question renders correctly: radios for single, checkboxes for multiple, with visible "select N" cue; 4 or 5 options.
- Explanations render for both source formats (per-option and prose).
- Progress survives refresh (localStorage), separate from Foundations app.
- Zero-install static site, deployable to GitHub Pages like Foundations.
- Cyberpunk HUD look (palette, fonts, chamfered borders, scanlines, restrained glitch) that stays readable (WCAG AA body text, honours `prefers-reduced-motion`).

## Out of scope
See DECISIONS.md.
