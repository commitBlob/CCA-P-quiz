# Ubiquitous Language

## Question bank
| Term | Definition | Avoid |
|---|---|---|
| **Bank** | Full set of 442 normalised Questions in `questions.js`. | pool, dataset, DB |
| **Question** | One exam item: stem, 4-5 Options, Correct Set, Explanation. | item, problem |
| **Single-answer Question** | Question whose Correct Set has one letter. Radio input. | single choice |
| **Multiple-answer Question** | Question whose Correct Set has 2+ letters. Checkbox input. | multi-select, multi-choice |
| **Option** | One lettered candidate answer (A-E) of a Question. | choice, answer (alone) |
| **Correct Set** | Sorted letters that must all be selected, none other. | answer key, correctAnswer |
| **Explanation** | Why the Correct Set is right. Either **Option Notes** or **Prose**. | rationale |
| **Option Note** | Per-Option explanation parsed from `A: …` format. | per-option comment |

## Taking a quiz
| Term | Definition | Avoid |
|---|---|---|
| **Quiz** | Ordered list of Questions drawn from the Bank for one attempt. Default 60. | test, exam, run |
| **Mode** | **Immediate Feedback** (reveal after each Submit) or **Review at End** (reveal after Submit All). | type |
| **Selection** | Letters currently ticked on a Question. Never larger than the Correct Set size. | choice, response |
| **Incomplete Selection** | Non-empty Selection on a Multiple-answer Question with fewer letters than the Correct Set. Cannot be submitted in Immediate Feedback. | partial answer |
| **Answer** | Selection that has been locked (Immediate) or submitted (Review). | guess |
| **Select-N Cue** | Badge + counter showing how many Options a Multiple-answer Question needs. | hint |
| **Load More** | Append one unused Question to the running Quiz. | add question |
| **Session** | Saved state of a Quiz in localStorage; resumable. | save, progress blob |
| **Screen** | One of Start, Question, Summary, Results. | page, view |

## Grading
| Term | Definition | Avoid |
|---|---|---|
| **Grade** | Verdict on one Answer: correct only if Selection equals Correct Set. | mark |
| **Partial Detail** | Per-Answer counts: hits, wrong picks, missed. Feedback only. | partial credit (scoring) |
| **Score** | Count of correct Grades over Quiz length. | points |

## Presentation
| Term | Definition | Avoid |
|---|---|---|
| **HUD** | Top status bar: session id, Mode, position, answered count. | header, navbar |
| **Neon** | Glow styling on interactive elements. | glow effect |
| **Reduced Motion** | `prefers-reduced-motion: reduce`; all animation off. | |

## Relationships
- Bank 1 → * Question; Question 1 → 4..5 Option; Question 1 → 1 Correct Set (size ≥1).
- Quiz 1 → N Question (N ≥ 60 after Load More); Quiz 1 → 1 Mode; Quiz 1 → 1 Session.
- Question 0..1 → 1 Answer per Quiz.

## Example dialogue
> **Dev:** User ticks A and C on a Multiple-answer Question; Correct Set is A,C,D. Score?
> **Domain:** Grade is incorrect. Score gains 0. Partial Detail shows 2 hits, 0 wrong picks, 1 missed.
> **Dev:** And in Immediate Feedback?
> **Domain:** Submit locks the Answer, reveals the Correct Set and Explanation.
> **Dev:** Source says "D,B". Fine?
> **Domain:** Build normalises Correct Set to B,D before the Bank ships.

## Flagged ambiguities
- "Answer" used for both Option and locked Selection in the Foundations code. Rule: Option = candidate, Answer = locked Selection.
- "Select 2" text in stems vs Correct Set size: Select-N Cue derives from Correct Set size, never from stem text (some stems say "TWO").
