import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalise } from '../scripts/build-questions.mjs';

const raw = (over = {}) => ({
  id: 1, question: 'Q?', options: ['a', 'b', 'c', 'd'],
  correctAnswer: 'B', explanation: 'Correct: B. because', type: 'single', ...over,
});

test('single-answer question gets a one-letter Correct Set', () => {
  const [q] = normalise([raw()]);
  assert.deepEqual(q.correct, ['B']);
});

test('unsorted multi Correct Set is sorted', () => {
  const [q] = normalise([raw({ correctAnswer: 'D,B', type: 'multiple' })]);
  assert.deepEqual(q.correct, ['B', 'D']);
});

test('five-option question accepts letter E', () => {
  const [q] = normalise([raw({ options: ['a', 'b', 'c', 'd', 'e'], correctAnswer: 'E' })]);
  assert.deepEqual(q.correct, ['E']);
});

test('rejects a letter outside the Options', () => {
  assert.throws(() => normalise([raw({ correctAnswer: 'E' })]), /id 1.*letter/i);
});

test('rejects duplicate ids', () => {
  assert.throws(() => normalise([raw(), raw()]), /duplicate/i);
});

test('rejects single type with several letters, and multiple type with one', () => {
  assert.throws(() => normalise([raw({ correctAnswer: 'A,B' })]), /single/i);
  assert.throws(() => normalise([raw({ type: 'multiple', correctAnswer: 'A' })]), /multiple/i);
});

test('per-option explanation becomes Option Notes', () => {
  const [q] = normalise([raw({ explanation: 'A: wrong because x. B: right because y. C: nope. D: nah.' })]);
  assert.deepEqual(Object.keys(q.optionNotes), ['A', 'B', 'C', 'D']);
  assert.equal(q.optionNotes.B, 'right because y.');
});

test('prose explanation keeps prose and has no Option Notes', () => {
  const [q] = normalise([raw()]);
  assert.equal(q.optionNotes, null);
  assert.equal(q.explanation, 'Correct: B. because');
});

test('shipped Bank is valid: 442 questions, 92 multiple', () => {
  const bank = normalise(JSON.parse(readFileSync(new URL('../ccar-p-questions.cleaned.json', import.meta.url))));
  assert.equal(bank.length, 442);
  assert.equal(bank.filter(q => q.correct.length > 1).length, 92);
});
