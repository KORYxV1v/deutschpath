/* Spaced repetition: every word a lesson teaches enters a queue and comes back after
   0, 1, 3, 7 and 21 days. Wrong answers drop the word back to the start. */
(function () {
  const STEPS = [0, 1, 3, 7, 21];
  const day = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
  const state = () => (window.UI ? UI.state() : null);

  function wordFor(de) {
    if (!de) return null;
    const key = String(de).toLowerCase();
    return (window.DP.wordsByDe && DP.wordsByDe[key]) || null;
  }

  function touch(de, ok) {
    const S = state(); const w = wordFor(de);
    if (!S || !w) return;
    const rec = S.srs[w.de] || { box: 0, due: day(), seen: 0 };
    rec.seen++;
    rec.box = ok ? Math.min(STEPS.length - 1, rec.box + 1) : 0;
    rec.due = day() + STEPS[rec.box];
    S.srs[w.de] = rec;
  }

  function addLesson(lesson) {
    const S = state();
    if (!S || !lesson) return;
    for (const w of lesson.words) if (!S.srs[w.de]) S.srs[w.de] = { box: 0, due: day(), seen: 0 };
  }

  function dueWords() {
    const S = state();
    if (!S) return [];
    const t = day();
    return Object.keys(S.srs).filter(k => S.srs[k].due <= t).map(k => wordFor(k) || (window.DP.wordsByDe && DP.wordsByDe[k])).filter(Boolean);
  }

  /* a short session: words that are due, mixed by how well they are known */
  function items(limit = 15) {
    const list = dueWords().sort((a, b) => {
      const S = state();
      return (S.srs[a.de].box - S.srs[b.de].box) || (S.srs[a.de].due - S.srs[b.de].due);
    }).slice(0, limit);
    return list.map(w => {
      const box = state().srs[w.de].box;
      if (box >= 2) return { kind: "type", instruction: "اكتب الكلمة بالألماني" + (w.pos === "n" ? " (ومعاها الأداة)" : ""), promptAr: w.ar, answer: w.de };
      if (box === 1) return { kind: "choose", instruction: "اختار الكلمة الألماني الصح", promptAr: w.ar, options: window.DP.shuffle([w.de, ...others(w)], Math.random), answer: w.de };
      return { kind: "choose", instruction: "إيه معنى الكلمة دي؟", de: w.de, speak: w.de, ar: true, options: window.DP.shuffle([w.ar, ...othersAr(w)], Math.random), answer: w.ar };
    });
  }

  function others(w) {
    const all = window.DP.lessons.flatMap(l => l.words).filter(x => x.pos === w.pos && x.de !== w.de);
    const out = [];
    for (let i = 0; i < all.length && out.length < 3; i++) { const x = all[(i * 7 + w.de.length) % all.length]; if (x && x.de !== w.de && !out.includes(x.de)) out.push(x.de); }
    return out;
  }
  function othersAr(w) {
    const all = window.DP.lessons.flatMap(l => l.words).filter(x => x.pos === w.pos && x.ar !== w.ar);
    const out = [];
    for (let i = 0; i < all.length && out.length < 3; i++) { const x = all[(i * 5 + w.de.length) % all.length]; if (x && x.ar !== w.ar && !out.includes(x.ar)) out.push(x.ar); }
    return out;
  }

  window.SRS = { STEPS, touch, addLesson, dueWords, items, dueCount: () => dueWords().length, day };
})();
