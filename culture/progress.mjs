import {byKey} from './bank.mjs';

const score = n => Number.isInteger(n) && n >= 0 && n <= 3;
function decode(raw) {
  try {
    const row = JSON.parse(raw);
    if (row && score(row.best) && score(row.last) && row.best >= row.last &&
        Number.isSafeInteger(row.attempts) && row.attempts > 0 &&
        (row.best === 3 ? Number.isFinite(new Date(row.earned).getTime()) && row.earned > 0 : row.earned === null)) {
      return row;
    }
  } catch { /* Ignore a damaged entry without affecting other stops. */ }
}

export function passport(storage = () => globalThis.localStorage) {
  const memory = new Map();
  const prefix = 'rabicit:culture:v1:';
  let temporary = false;
  function read(key) {
    if (!temporary) {
      try {
        const row = decode(storage().getItem(prefix + key));
        if (row) memory.set(key, row);
        else memory.delete(key);
      } catch { temporary = true; }
    }
    return memory.get(key);
  }
  function complete(key, last) {
    if (!byKey.has(key) || !score(last)) throw new RangeError('Geçersiz quiz sonucu');
    const old = read(key);
    const row = {best: Math.max(old?.best ?? 0, last), last, attempts: (old?.attempts ?? 0)+1,
      earned: old?.earned ?? (last === 3 ? Date.now() : null)};
    memory.set(key, row);
    if (!temporary) {
      try { storage().setItem(prefix + key, JSON.stringify(row)); }
      catch { temporary = true; }
    }
    return row;
  }
  return { read, complete, get temporary() { return temporary; } };
}

export function attempt(stop, book) {
  let correct = 0;
  let next = 0;
  const questions = stop.questions.map(q => {
    const choices = [...q.choices];
    for (let i=choices.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [choices[i],choices[j]] = [choices[j],choices[i]];
    }
    return {...q,choices};
  });
  function answer(index, choice) {
    const q = questions[index];
    if (!q || index !== next || !q.choices.includes(choice)) return;
    const right = choice === q.answer;
    if (right) correct++;
    next++;
    return {right, result: next === questions.length ? book.complete(stop.key, correct) : null};
  }
  return {questions, answer};
}
