(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.QuizCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const VERSION = 1;
  const LETTERS = 'ABCDE';

  function shuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function byId(bank, id) { return bank.find(q => q.id === id); }

  function createSession({ bank, mode, size = 60, rng = Math.random }) {
    const ids = shuffle(bank.map(q => q.id), rng).slice(0, size);
    return {
      version: VERSION, screen: 'question', mode,
      questionIds: ids, usedIds: ids.slice(),
      currentIndex: 0, answers: {}, locked: {}, resultsOffset: 0,
    };
  }

  function currentId(s) { return s.questionIds[s.currentIndex]; }

  function select(s, bank, letter) {
    const id = currentId(s);
    if (s.locked[id]) return s;
    const question = byId(bank, id);
    const current = s.answers[id] || [];
    let next;
    if (question.correct.length === 1) next = [letter];
    else if (current.includes(letter)) next = current.filter(l => l !== letter);
    else if (current.length >= question.correct.length) return s;
    else next = [...current, letter].sort();
    const answers = { ...s.answers };
    if (next.length) answers[id] = next; else delete answers[id];
    return { ...s, answers };
  }

  function isIncomplete(question, selection) {
    return question.correct.length > 1 && selection.length > 0 && selection.length < question.correct.length;
  }

  function submit(s, bank) {
    const id = currentId(s);
    const selection = s.answers[id] || [];
    if (s.mode !== 'immediate' || s.locked[id] || !selection.length) return s;
    if (isIncomplete(byId(bank, id), selection)) return s;
    return { ...s, locked: { ...s.locked, [id]: true } };
  }

  function go(s, index) {
    if (index < 0 || index >= s.questionIds.length) return s;
    return { ...s, screen: 'question', currentIndex: index };
  }

  function next(s) {
    if (s.currentIndex < s.questionIds.length - 1) return { ...s, currentIndex: s.currentIndex + 1 };
    return { ...s, screen: 'summary' };
  }

  function prev(s) { return go(s, s.currentIndex - 1); }

  function finish(s) { return { ...s, screen: 'results', resultsOffset: 0 }; }

  function loadMore(s, bank, rng = Math.random) {
    const used = new Set(s.usedIds);
    const pool = bank.filter(q => !used.has(q.id));
    if (!pool.length) return s;
    const [pick] = shuffle(pool.map(q => q.id), rng);
    return { ...s, questionIds: [...s.questionIds, pick], usedIds: [...s.usedIds, pick] };
  }

  const RESULTS_PAGE = 20;
  function resultsVisibleCount(s) {
    return Math.min(s.questionIds.length, (s.resultsOffset || 0) + RESULTS_PAGE);
  }
  function showMoreResults(s) { return { ...s, resultsOffset: (s.resultsOffset || 0) + RESULTS_PAGE }; }

  function grade(question, selection) {
    const sel = selection || [];
    const hits = sel.filter(l => question.correct.includes(l)).length;
    const wrong = sel.length - hits;
    const missed = question.correct.length - hits;
    return { correct: wrong === 0 && missed === 0, hits, wrong, missed };
  }

  function score(s, bank) {
    const total = s.questionIds.length;
    const score = s.questionIds.filter(id => grade(byId(bank, id), s.answers[id]).correct).length;
    return { score, total, percent: total ? Math.round((score / total) * 100) : 0 };
  }

  function view(s, bank) {
    const id = currentId(s);
    const question = byId(bank, id);
    const selection = s.answers[id] || [];
    const locked = !!s.locked[id];
    const immediate = s.mode === 'immediate';
    const lockedIds = s.questionIds.filter(i => s.locked[i]);
    return {
      question, selection, locked,
      index: s.currentIndex, total: s.questionIds.length,
      isMultiple: question.correct.length > 1,
      needed: question.correct.length,
      chosen: selection.length,
      incomplete: isIncomplete(question, selection),
      isLast: s.currentIndex === s.questionIds.length - 1,
      canSubmit: immediate && !locked && selection.length > 0,
      canNext: !immediate || locked,
      answeredCount: Object.keys(s.answers).length,
      remaining: bank.length - s.usedIds.length,
      runningScore: {
        correct: lockedIds.filter(i => grade(byId(bank, i), s.answers[i]).correct).length,
        locked: lockedIds.length,
      },
    };
  }

  function serialise(s) { return JSON.stringify(s); }

  function restore(raw) {
    try {
      const s = JSON.parse(raw);
      const ok = s && s.version === VERSION && ['question', 'summary', 'results'].includes(s.screen)
        && Array.isArray(s.questionIds) && Array.isArray(s.usedIds) && s.answers && s.locked;
      return ok ? s : null;
    } catch (e) { return null; }
  }

  return {
    VERSION, LETTERS, createSession, select, submit, go, next, prev, finish, loadMore,
    resultsVisibleCount, showMoreResults, grade, score, view, serialise, restore,
  };
});
