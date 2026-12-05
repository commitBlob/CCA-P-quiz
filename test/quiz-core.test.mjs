import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const QC = createRequire(import.meta.url)('../quiz-core.js');

const mk = (id, correct, n = 4) => ({
  id, question: `Q${id}`, options: Array.from({ length: n }, (_, i) => `o${i}`),
  correct, explanation: 'e', optionNotes: null,
});
const bank = Array.from({ length: 10 }, (_, i) => mk(i + 1, ['A']));
const seq = () => { let i = 0; return () => ((i++ * 0.37) % 1); };

test('Quiz has requested size with unique Questions', () => {
  const s = QC.createSession({ bank, mode: 'immediate', size: 6, rng: seq() });
  assert.equal(s.questionIds.length, 6);
  assert.equal(new Set(s.questionIds).size, 6);
  assert.equal(s.screen, 'question');
});

test('Quiz size is capped by Bank size', () => {
  const s = QC.createSession({ bank, mode: 'later', size: 60, rng: seq() });
  assert.equal(s.questionIds.length, 10);
});

test('selecting on a Single-answer Question replaces the Selection', () => {
  let s = QC.createSession({ bank, mode: 'later', size: 3, rng: seq() });
  s = QC.select(s, bank, 'A');
  s = QC.select(s, bank, 'B');
  assert.deepEqual(QC.view(s, bank).selection, ['B']);
});

test('Review at End: next past the last Question reaches Summary', () => {
  let s = QC.createSession({ bank, mode: 'later', size: 2, rng: seq() });
  s = QC.next(s); s = QC.next(s);
  assert.equal(s.screen, 'summary');
});

test('finish moves to Results and Score counts correct Grades', () => {
  let s = QC.createSession({ bank, mode: 'later', size: 3, rng: seq() });
  s = QC.select(s, bank, 'A'); s = QC.next(s);
  s = QC.select(s, bank, 'B'); s = QC.next(s);
  s = QC.select(s, bank, 'A'); s = QC.next(s);
  s = QC.finish(s);
  assert.equal(s.screen, 'results');
  assert.deepEqual(QC.score(s, bank), { score: 2, total: 3, percent: 67 });
});

// ---- Slice 2: Multiple-answer Questions
const multi = [mk(1, ['A', 'C', 'D'], 5), mk(2, ['B', 'D'])];
const fixed = () => 0.99; // keeps bank order (no swaps)

test('Multiple-answer: checkbox toggles Selection, kept sorted', () => {
  let s = QC.createSession({ bank: multi, mode: 'later', size: 2, rng: fixed });
  const first = QC.view(s, multi).question;
  const [l1, l2] = first.correct;
  s = QC.select(s, multi, l2);
  s = QC.select(s, multi, l1);
  assert.deepEqual(QC.view(s, multi).selection, [l1, l2].sort());
  s = QC.select(s, multi, l1);
  assert.deepEqual(QC.view(s, multi).selection, [l2]);
});

test('Select-N Cue derives from Correct Set size', () => {
  const s = QC.createSession({ bank: multi, mode: 'later', size: 2, rng: fixed });
  const v = QC.view(s, multi);
  assert.equal(v.needed, v.question.correct.length);
  assert.equal(v.isMultiple, v.question.correct.length > 1);
  assert.equal(v.chosen, 0);
});

test('Grade is all-or-nothing with Partial Detail', () => {
  const q = multi[0]; // A,C,D
  assert.deepEqual(QC.grade(q, ['A', 'C']), { correct: false, hits: 2, wrong: 0, missed: 1 });
  assert.deepEqual(QC.grade(q, ['A', 'C', 'D']), { correct: true, hits: 3, wrong: 0, missed: 0 });
  assert.deepEqual(QC.grade(q, ['A', 'B', 'C', 'D']), { correct: false, hits: 3, wrong: 1, missed: 0 });
  assert.deepEqual(QC.grade(q, undefined), { correct: false, hits: 0, wrong: 0, missed: 3 });
});

test('answeredCount ignores empty Selections', () => {
  let s = QC.createSession({ bank: multi, mode: 'later', size: 2, rng: fixed });
  const q = QC.view(s, multi).question;
  s = QC.select(s, multi, q.correct[0]);
  assert.equal(QC.view(s, multi).answeredCount, 1);
  s = QC.select(s, multi, q.correct[0]); // toggle off
  assert.equal(QC.view(s, multi).answeredCount, 0);
});

// ---- Slice 3: Immediate Feedback
test('Immediate: submit locks Answer; later select is ignored', () => {
  let s = QC.createSession({ bank, mode: 'immediate', size: 3, rng: seq() });
  s = QC.select(s, bank, 'A');
  s = QC.submit(s, bank);
  assert.equal(QC.view(s, bank).locked, true);
  s = QC.select(s, bank, 'B');
  assert.deepEqual(QC.view(s, bank).selection, ['A']);
});

test('Immediate: cannot submit empty Selection; cannot advance until locked', () => {
  let s = QC.createSession({ bank, mode: 'immediate', size: 3, rng: seq() });
  assert.equal(QC.view(s, bank).canSubmit, false);
  assert.equal(QC.view(s, bank).canNext, false);
  assert.equal(QC.submit(s, bank).currentIndex, 0);
  assert.equal(QC.submit(s, bank).locked[s.questionIds[0]], undefined);
  s = QC.select(s, bank, 'A');
  assert.equal(QC.view(s, bank).canSubmit, true);
  s = QC.submit(s, bank);
  assert.equal(QC.view(s, bank).canNext, true);
  assert.equal(QC.view(s, bank).canSubmit, false);
});

test('Immediate: Multi-answer Question with fewer picks than needed cannot lock', () => {
  const multiBank = [mk(1, ['A', 'C'])];
  let s = QC.createSession({ bank: multiBank, mode: 'immediate', size: 1, rng: seq() });
  s = QC.select(s, multiBank, 'A');
  assert.equal(QC.view(s, multiBank).incomplete, true);
  assert.equal(QC.submit(s, multiBank).locked[1], undefined);
  s = QC.select(s, multiBank, 'C');
  assert.equal(QC.view(s, multiBank).incomplete, false);
  assert.equal(QC.submit(s, multiBank).locked[1], true);
});

test('Multi-answer Question caps Selection at the number needed', () => {
  const multiBank = [mk(1, ['A', 'C'])];
  let s = QC.createSession({ bank: multiBank, mode: 'later', size: 1, rng: seq() });
  s = QC.select(s, multiBank, 'A');
  s = QC.select(s, multiBank, 'B');
  s = QC.select(s, multiBank, 'C');
  assert.deepEqual(QC.view(s, multiBank).selection, ['A', 'B']);
  s = QC.select(s, multiBank, 'A');
  s = QC.select(s, multiBank, 'C');
  assert.deepEqual(QC.view(s, multiBank).selection, ['B', 'C']);
});

test('Review at End: never locks, can always advance, no submit', () => {
  const s = QC.createSession({ bank, mode: 'later', size: 3, rng: seq() });
  const v = QC.view(s, bank);
  assert.equal(v.canNext, true);
  assert.equal(v.canSubmit, false);
});

test('Immediate: running Score counts only locked Answers', () => {
  let s = QC.createSession({ bank, mode: 'immediate', size: 3, rng: seq() });
  s = QC.select(s, bank, 'A'); s = QC.submit(s, bank);
  assert.deepEqual(QC.view(s, bank).runningScore, { correct: 1, locked: 1 });
});

// ---- Slice 4: Review at End navigation
test('go jumps to a Question and returns to the Question Screen', () => {
  let s = QC.createSession({ bank, mode: 'later', size: 4, rng: seq() });
  s = QC.next(s); s = QC.next(s); s = QC.next(s); s = QC.next(s);
  assert.equal(s.screen, 'summary');
  s = QC.go(s, 1);
  assert.equal(s.screen, 'question');
  assert.equal(s.currentIndex, 1);
});

test('prev stops at first Question', () => {
  let s = QC.createSession({ bank, mode: 'later', size: 4, rng: seq() });
  assert.equal(QC.prev(s).currentIndex, 0);
  s = QC.next(s);
  assert.equal(QC.prev(s).currentIndex, 0);
});

test('last Question labels Next as Review', () => {
  let s = QC.createSession({ bank, mode: 'later', size: 2, rng: seq() });
  assert.equal(QC.view(s, bank).isLast, false);
  s = QC.next(s);
  assert.equal(QC.view(s, bank).isLast, true);
});

// ---- Slice 5: persistence, Load More, Results paging
test('serialise/restore round-trips a Session', () => {
  let s = QC.createSession({ bank, mode: 'later', size: 3, rng: seq() });
  s = QC.select(s, bank, 'B');
  assert.deepEqual(QC.restore(QC.serialise(s)), s);
});

test('restore discards corrupt or wrong-version saves', () => {
  assert.equal(QC.restore('not json'), null);
  assert.equal(QC.restore(null), null);
  assert.equal(QC.restore(JSON.stringify({ version: 0, screen: 'question' })), null);
  assert.equal(QC.restore(JSON.stringify({ version: QC.VERSION })), null);
});

test('Load More appends an unused Question and never repeats', () => {
  let s = QC.createSession({ bank, mode: 'later', size: 8, rng: seq() });
  assert.equal(QC.view(s, bank).remaining, 2);
  s = QC.loadMore(s, bank, seq());
  s = QC.loadMore(s, bank, seq());
  assert.equal(s.questionIds.length, 10);
  assert.equal(new Set(s.questionIds).size, 10);
  assert.equal(QC.view(s, bank).remaining, 0);
  assert.equal(QC.loadMore(s, bank, seq()).questionIds.length, 10);
});

test('Results paging reveals 20 more per call', () => {
  const big = Array.from({ length: 50 }, (_, i) => mk(i + 1, ['A']));
  let s = QC.finish(QC.createSession({ bank: big, mode: 'later', size: 50, rng: seq() }));
  assert.equal(QC.resultsVisibleCount(s), 20);
  s = QC.showMoreResults(s);
  assert.equal(QC.resultsVisibleCount(s), 40);
  s = QC.showMoreResults(QC.showMoreResults(s));
  assert.equal(QC.resultsVisibleCount(s), 50);
});
