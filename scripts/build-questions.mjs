import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LETTERS = 'ABCDE';

function parseOptionNotes(explanation, optionCount) {
  if (!explanation.startsWith('A:')) return null;
  const notes = {};
  let from = 0;
  for (let i = 0; i < optionCount; i++) {
    const letter = LETTERS[i];
    const start = explanation.indexOf(`${letter}:`, from);
    if (start !== from && !(i > 0 && start > from)) return null;
    const next = i + 1 < optionCount ? explanation.indexOf(` ${LETTERS[i + 1]}:`, start + 2) : -1;
    if (i + 1 < optionCount && next === -1) return null;
    const end = next === -1 ? explanation.length : next;
    notes[letter] = explanation.slice(start + 2, end).trim();
    from = end + 1;
  }
  return notes;
}

export function normalise(raw) {
  const seen = new Set();
  return raw.map(r => {
    const where = `question id ${r.id}`;
    if (seen.has(r.id)) throw new Error(`duplicate ${where}`);
    seen.add(r.id);
    const valid = LETTERS.slice(0, r.options.length);
    const correct = [...new Set(String(r.correctAnswer).split(',').map(s => s.trim()))].sort();
    if (!correct.length || correct.some(l => !valid.includes(l))) {
      throw new Error(`${where}: letter out of range in "${r.correctAnswer}" for ${r.options.length} options`);
    }
    if (r.type === 'single' && correct.length !== 1) throw new Error(`${where}: single type needs one letter`);
    if (r.type === 'multiple' && correct.length < 2) throw new Error(`${where}: multiple type needs 2+ letters`);
    return {
      id: r.id,
      question: r.question,
      options: r.options,
      correct,
      explanation: r.explanation,
      optionNotes: parseOptionNotes(r.explanation, r.options.length),
    };
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = new URL('../ccar-p-questions.cleaned.json', import.meta.url);
  const bank = normalise(JSON.parse(readFileSync(src, 'utf8')));
  writeFileSync(new URL('../questions.js', import.meta.url), `const QUESTIONS = ${JSON.stringify(bank, null, 1)};\n`);
  console.log(`questions.js: ${bank.length} questions`);
}
