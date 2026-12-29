/* DeutschPath UI. Static, no server: progress is kept in localStorage. */
(function () {
  const $app = document.getElementById("app");
  const L = DP.LEVELS;
  const META = {
    A1: { title: "المبتدئ", desc: "تحيات، عيلة، أكل، ويومك العادي", color: "#15965e" },
    A2: { title: "الأساسي", desc: "سفر، صحة، شغل، وحكاية اللي حصل امبارح", color: "#1283bc" },
    B1: { title: "المتوسط", desc: "جامعة، مقابلات شغل، ونقاشات حقيقية", color: "#6d4ac8" },
    B2: { title: "فوق المتوسط", desc: "مجتمع، اقتصاد، علم، وكتابة", color: "#d96c00" }
  };
  const PFLEGE = DP_ORIG.pflege.concat(DP.pflegeRaw);
  const LEBEN = DP_ORIG.leben;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const de = (s, cls = "") => `<span class="de ${cls}" dir="ltr">${esc(s)}</span>`;

  /* ---------- state ---------- */
  const KEY = "dp2-state";
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const fresh = () => ({ v: 1, name: "", welcomed: false, xp: 0, streak: 0, lastDay: "", day: { d: "", xp: 0 }, done: {}, mistakes: {}, stars: {}, srs: {}, exams: [], goal: 30, rate: 0.9 });
  const isObj = x => x && typeof x === "object" && !Array.isArray(x);
  function sanitize(x) {
    const s = fresh(); if (!isObj(x)) return s;
    for (const k of Object.keys(s)) {
      const v = x[k]; if (v === undefined) continue;
      if (Array.isArray(s[k])) { if (Array.isArray(v)) s[k] = v.filter(isObj); }
      else if (isObj(s[k])) { if (isObj(v)) s[k] = v; }
      else if (typeof v === typeof s[k]) s[k] = v;
    }
    return s;
  }
  let S;
  try { S = sanitize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = fresh(); }
  DP.wordsByDe = {}; for (const l of DP.lessons) for (const w of l.words) DP.wordsByDe[w.de.toLowerCase()] = w;
  let storageOK = true;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { storageOK = false; } };
  function addXP(n) {
    const t = today();
    if (S.lastDay !== t) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
      S.streak = S.lastDay === ys ? S.streak + 1 : 1; S.lastDay = t;
    }
    if (S.day.d !== t) S.day = { d: t, xp: 0 };
    S.xp += n; S.day.xp += n; save();
  }
  const doneCount = () => DP.lessons.filter(l => S.done[l.id]).length;
  const nextLesson = () => DP.lessons.find(l => !S.done[l.id]) || DP.lessons[DP.lessons.length - 1];
  const me = () => S.name || "يا بطل";

  /* ---------- audio ---------- */
  const TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  function speak(text, after, rate) {
    if (!TTS) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = rate || S.rate;
    const v = speechSynthesis.getVoices().find(v => /^de/i.test(v.lang)); if (v) u.voice = v;
    if (after) u.onend = after;
    speechSynthesis.speak(u);
  }
  if (TTS) speechSynthesis.getVoices();
  const spk = (t, big) => TTS ? `<span class="spk2"><button type="button" class="spk ${big ? "big" : ""}" data-say="${esc(t)}" aria-label="اسمع عادي">[[ico:speaker]]</button><button type="button" class="spk slow ${big ? "big" : ""}" data-say-slow="${esc(t)}" aria-label="اسمع بالراحة">[[ico:slow]]</button></span>` : "";
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const svg = h => String(h).replace(/\[\[ico:(\w+)\]\]/g, (_, n) => (window.ico ? window.ico(n) : ""));

  /* ---------- shell ---------- */
  let view = { name: "home" }, lid = null;
  const NAV = [["home", "الرئيسية", "M12 3l9 8h-3v9h-4v-6H10v6H6v-9H3z"], ["learn", "التعلم", "M12 3 2 8l10 5 8-4v6h2V8zm-6 8.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5l-6 3z"], ["review", "المراجعة", "M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm3 3h10V6H7zm0 4h7v-2H7z"], ["profile", "حسابي", "M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z"]];
  const stats = () => `<div class="stats"><span class="pill gold">[[ico:fire]] ${S.streak}</span><span class="pill">[[ico:bolt]] <b dir="ltr">${S.xp} XP</b></span><span class="pill gold">[[ico:star]] <b dir="ltr">${doneCount()}/${DP.lessons.length}</b></span></div>`;
  function shell(html, tab) {
    $app.innerHTML = svg(`<div class="wrap">${tab ? stats() : ""}${html}</div>` + (tab ? `<nav>${NAV.map(([id, t, p]) => `<button type="button" data-go="${id}" class="${tab === id ? "on" : ""}" ${tab === id ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${p}"/></svg>${t}</button>`).join("")}</nav>` : ""));
  }
  let timer = null;
  function go(name, extra) { clearInterval(timer); if (window.dpLeave) window.dpLeave(); if (TTS) speechSynthesis.cancel(); view = Object.assign({ name }, extra); render(); window.scrollTo(0, 0); }
  const back = (to, label = "رجوع") => `<button type="button" class="link" data-go="${to}">[[ico:arrow]] ${label}</button>`;
  const levelChips = (cur, act) => `<div class="chips" dir="ltr">${L.map(l => `<button type="button" class="chip" data-act="${act}" data-v="${l}" style="${cur === l ? `background:${META[l].color};border-color:${META[l].color};color:#fff` : ""}" aria-pressed="${cur === l}">${l}</button>`).join("")}</div>`;
  let level = "A1";

  /* ---------- screens ---------- */
  const screens = {};
  screens.welcome = () => shell(`<div class="land">
    <i class="blob b1"></i><i class="blob b2"></i><i class="blob b3"></i><i class="blob b4"></i>
    <p class="brand" dir="ltr">DeutschPath</p><span class="flag" dir="ltr"><i></i><i></i><i></i></span>
    <div class="bubbles" dir="ltr"><span>Hallo!</span><span>Guten Tag</span><span>Danke!</span></div>
    <h1>من أول كلمة ألماني<br>إلى مستوى <span dir="ltr">B2</span></h1>
    <p class="dim">مسار من A1 لحد B2: ${DP.lessons.length} درس في ${DP.units.length} وحدة، كل درس بكلماته وحواره وقاعدته، ومصحح فوري للأخطاء الشائعة، وامتحانات تدريبية بنظام Goethe، ومسار خاص لألماني التمريض.</p>
    <div class="levels" dir="ltr">${L.map(l => `<span style="background:${META[l].color}">${l}</span>`).join("")}</div>
    <input id="name" class="field" maxlength="30" placeholder="اسمك إيه؟ (اختياري)" value="${esc(S.name)}">
    <button type="button" class="btn" data-act="start">ابدأ التعلم</button>
    <p class="dim small">تقدمك بيتحفظ على جهازك، من غير تسجيل دخول.</p></div>`);

  screens.home = () => {
    const n = nextLesson(), goalXP = S.day.d === today() ? S.day.xp : 0;
    shell(`<h2>أهلًا ${esc(me())} [[ico:hand]]</h2>
    <div id="inst" hidden></div>
    ${window.SRS && SRS.dueCount() ? `<button type="button" class="card tile" data-go="srs"><div class="row"><b>[[ico:refresh]] كلمات مستحقة للمراجعة</b><span class="tag" style="background:var(--orange)">${SRS.dueCount()}</span></div><p class="dim small">الكلمة بترجع بعد يوم، 3 أيام، أسبوع، 21 يوم.</p></button>` : ""}
    <div class="card"><div class="row"><b>هدف النهارده</b><b dir="ltr">${goalXP}/${S.goal} XP</b></div><div class="bar"><i style="width:${Math.min(100, goalXP / S.goal * 100)}%"></i></div></div>
    <div class="card hero"><p class="dim">${n.level} · ${esc(n.unit.title)}</p><h3>${esc(n.title)}</h3><button type="button" class="btn" data-lesson="${n.id}">${doneCount() ? "كمّل الدرس" : "ابدأ أول درس"}</button></div>
    ${L.map(l => { const ls = DP.lessons.filter(x => x.level === l), d = ls.filter(x => S.done[x.id]).length; return `<button type="button" class="card tile" data-act="level" data-v="${l}"><div class="row"><b><span class="tag" style="background:${META[l].color}">${l}</span> ${META[l].title}</b><span class="dim">${d}/${ls.length}</span></div><div class="bar"><i style="width:${d / ls.length * 100}%;background:${META[l].color}"></i></div></button>`; }).join("")}
    <div class="grid2"><button type="button" class="card tile" data-go="speak">[[ico:mic]]<b>التحدث</b><span class="dim">سؤال كل يوم</span></button>
    <button type="button" class="card tile" data-go="goethe">[[ico:medal]]<b>تحضير Goethe B2</b><span class="dim">كتابة ومحادثة</span></button>
    <button type="button" class="card tile" data-go="pflege">[[ico:stetho]]<b>ألماني التمريض</b><span class="dim">${PFLEGE.length} موقف</span></button>
    <button type="button" class="card tile" data-go="exam">[[ico:pen]]<b>امتحان تجريبي</b><span class="dim">بنظام Goethe</span></button>
    <button type="button" class="card tile" data-go="leben">[[ico:flagDE]]<b>الحياة في ألمانيا</b><span class="dim">${LEBEN.length} موقف</span></button>
    <button type="button" class="card tile" data-go="placement">[[ico:target]]<b>حدد مستواك</b><span class="dim">١٢ سؤال</span></button></div>`, "home");
  };

  screens.learn = () => {
    const units = DP.units.filter(u => u.level === level), next = nextLesson();
    shell(`<h2>خريطة التعلم</h2>${levelChips(level, "level")}<p class="dim">${META[level].desc}</p>
    ${units.map(u => `<section class="card unit"><div class="unit-h" style="background:${META[level].color}"><small>الوحدة ${u.n} · ${de(u.titleDe)}</small><b>${esc(u.title)}</b><small>${esc(u.grammarTitle)}</small></div>
      ${u.lessons.map((l, i) => `<button type="button" class="lesson ${S.done[l.id] ? "done" : l === next ? "next" : ""}" data-lesson="${l.id}"><i>${S.done[l.id] ? "[[ico:check]]" : i + 1}</i><span>${esc(l.title)}</span></button>`).join("")}</section>`).join("")}`, "learn");
  };

  const sec = (n, t, en, body, open) => `<details class="card" ${open ? "open" : ""}><summary><b>${n}. ${t}</b> <small class="dim">${en}</small></summary>${body}</details>`;
  const star = w => `<button type="button" class="star" data-star="${esc(w.de)}" aria-label="علّم الكلمة">${S.stars[w.de] ? "[[ico:star]]" : "[[ico:starO]]"}</button>`;
  const wordRow = w => `<div class="word">${spk(w.de)}<span class="de${w.de.length > 14 ? " long" : ""}" dir="ltr" lang="de"><b>${esc(w.de)}</b>${w.plural && w.plural !== "-" ? `<small>die ${esc(w.plural)}</small>` : ""}</span>${star(w)}<span class="ar">${esc(w.ar)}</span></div>`;
  const line = ([g, a], i, who = true) => `<div class="line">${spk(g)}<div>${who ? `<small class="dim">${i % 2 ? "ب" : "أ"}</small> ` : ""}${de(g, "block")}<span class="dim">${esc(a)}</span></div></div>`;

  screens.srs = () => {
    const n = window.SRS ? SRS.dueCount() : 0;
    shell(`${back("home")}<h2>مراجعة الكلمات</h2>
      <p class="dim">كل كلمة بتتعلمها بترجع لك بعد يوم، 3 أيام، أسبوع، وبعد 21 يوم. لو غلطت فيها ترجع تبدأ من الأول.</p>
      ${n ? `<div class="card"><div class="row"><b>مستحق النهارده</b><b>${n}</b></div><button type="button" class="btn" data-act="srsstart">ابدأ ${Math.min(n, 15)} كلمة</button></div>`
        : `<p class="fb good">مفيش كلمات مستحقة دلوقتي. خلّص درس وارجع بكرة.</p>`}
      <p class="dim small">المراجعة دي للكلمات. غلطات الجمل والقواعد بتروح تبويب «المراجعة».</p>`, "review");
  };

  screens.lesson = () => {
    const l = view.lesson;
    shell(`${back("learn", "خريطة التعلم")}<p class="dim">${l.level} · الوحدة ${l.unit.n}: ${esc(l.unit.title)}</p><h2>${esc(l.title)}</h2>
    ${sec(1, "مقدمة الدرس والهدف", "Ziel", `<p>يا ${esc(S.name || "بطل")}، في آخر الدرس هتعرف ${l.words.length} كلمات جديدة، وتطبق القاعدة دي: <b>${esc(l.rule)}</b></p>`, 1)}
    ${sec(2, "المفردات", "Wortschatz", l.words.map(wordRow).join(""), 1)}
    ${sec(3, "القاعدة", "Grammatik", (() => {
      const g = window.GRAM && window.GRAM.grammarFor(l);
      return `<p class="rule">${esc(l.rule)}</p>
      ${g ? `<h4>${esc(g.t)}</h4><p>${esc(g.why)}</p><p class="diff">${esc(g.ar)}</p>
      <h4>أمثلة</h4>${g.ex.map(e => `<div class="line">${spk(e[0])}<div>${de(e[0], "block")}<span class="dim">${esc(e[1])}</span></div></div>`).join("")}` : ""}
      <h4>${esc(l.unit.grammarTitle)}</h4><p>${esc(l.unit.grammar)}</p>`; })())}
    ${sec(4, "الاستماع", "Hören", TTS ? `<p class="dim">اسمع الأول من غير ما تبص على الحوار.</p><button type="button" class="btn ghost" data-say="${esc(l.dialogue.map(d => d[0]).join(" "))}">[[ico:speaker]] اسمع الحوار كله</button>` : `<p>المتصفح ده مبيشغلش صوت. اقرا الحوار تحت بصوت عالي.</p>`)}
    ${sec(5, "النطق", "Aussprache", l.words.slice(0, 4).map(w => `<div class="word">${spk(w.de)}<span class="de" dir="ltr"><b>${esc(w.de)}</b></span>${SR ? `<button type="button" class="mic" data-mic="${esc(w.de)}" aria-label="انطق">[[ico:mic]]</button><span class="ar dim"></span>` : ""}</div>`).join("") + `<p class="dim small">${SR ? "دوس على الميكروفون وانطق الكلمة. التقييم تقريبي." : "اسمع الكلمة وكررها بصوت عالي."}</p>`)}
    ${sec(6, "الحوار", "Dialog", l.dialogue.map((d, i) => line(d, i)).join(""))}
    ${sec(7, "القراءة", "Lesen", `<p class="de block" dir="ltr">${esc(l.dialogue.map(d => d[0]).join(" "))}</p><details class="inner"><summary>الترجمة</summary><p>${esc(l.dialogue.map(d => d[1]).join(" "))}</p></details>`)}
    ${sec(8, "الكتابة والتصحيح", "Schreiben", `<p>${esc(writingPrompt(l))}</p><textarea id="wtext" class="field" dir="ltr" rows="4" spellcheck="false" maxlength="1500" placeholder="Ich heiße …">${esc(lid === l.id ? wtext : "")}</textarea><div class="keys" dir="ltr">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-key="${c}">${c}</button>`).join("")}</div><button type="button" class="btn" data-act="lcorrect" data-v="${l.id}">صحّح كتابتي</button>${lid === l.id && wres ? result(wres, wtext) : ""}
  <p class="dim small">المصحح بيكشف الأخطاء الشائعة (ترتيب الفعل، التصريف، الحالة، الأداة، الأوملاوت، حروف الأسماء). مش ضمان إن الجملة سليمة 100%.</p>`, lid === l.id && wres ? 1 : 0)}
    ${sec(9, "جرّب الكلام", "Sprechen", `<p>موقف بسيط تكتب فيه دورك، والطرف التاني بيرد. تصحيح فوري لكل جملة.</p><button type="button" class="btn ghost" data-act="lchat" data-v="${l.id}">[[ico:chat]] ابدأ المحادثة</button>`)}
    ${sec(10, "أهم النقط", "Zusammenfassung", `<ul><li>${esc(l.rule)}</li><li>${esc(l.unit.grammarTitle)}</li>${l.words.slice(0, 4).map(w => `<li>${de(w.de)} = ${esc(w.ar)}</li>`).join("")}</ul>`)}
    <div class="sticky"><button type="button" class="btn" data-act="quiz" data-v="${l.id}">ابدأ اختبار الدرس</button></div>`);
  };
  const writingPrompt = l => `اكتب ${{ A1: "3 جمل بسيطة", A2: "5 جمل", B1: "فقرة قصيرة (حوالي 60 كلمة)", B2: "نص منظم (حوالي 100 كلمة)" }[l.level]} عن «${l.title}»، استخدم 3 كلمات على الأقل من الدرس وطبّق القاعدة.`;

  /* ---------- quiz engine: lessons, mistakes, placement and exams all use it ---------- */
  let Q = null;
  function startQuiz(items, opt) {
    Q = Object.assign({ items, i: 0, hearts: 5, right: 0, answered: 0, xp: 0, results: [], sel: null, built: [], matched: [], pick: null, miss: 0, checked: false, typed: "" }, opt);
    if (Q.minutes) Q.end = Date.now() + Q.minutes * 60000;
    go("quiz");
    if (Q.end) timer = setInterval(() => { const el = document.getElementById("clock"); const s = Math.max(0, Math.round((Q.end - Date.now()) / 1000)); if (el) el.textContent = `${String(s / 60 | 0).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; if (!s) finish(); }, 500);
    autoPlay();
  }
  const autoPlay = () => { const it = Q && Q.items[Q.i]; if (view.name === "quiz" && it && it.speak) speak(it.speak); };
  screens.quiz = () => {
    const it = Q.items[Q.i]; let body = "";
    const prompt = `${it.passage ? `<p class="card de block" dir="ltr">${esc(it.passage)}</p>` : ""}
      ${it.speak && !it.de ? (TTS ? `<div class="center">${spk(it.speak, true)}</div>` : `<p class="big">${de(it.speak)}</p>`) : ""}
      ${it.de ? `<p class="big">${it.speak ? spk(it.speak) : ""} <span dir="auto" class="q">${esc(it.de)}</span></p>` : ""}${it.promptAr ? `<p class="big">${esc(it.promptAr)}</p>` : ""}`;
    if (it.kind === "choose") body = `<div class="opts">${it.options.map((o, k) => `<button type="button" class="opt ${Q.checked ? (o === it.answer && !Q.exam ? "ok" : Q.sel === k && !Q.exam ? "bad" : "") : Q.sel === k ? "sel" : ""}" data-opt="${k}" dir="auto" ${Q.checked ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`;
    if (it.kind === "type") body = `<input id="typed" class="field" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Schreib hier…" value="${esc(Q.typed)}" ${Q.checked ? "disabled" : ""}><div class="keys" dir="ltr">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-key="${c}">${c}</button>`).join("")}</div>`;
    if (it.kind === "build") body = `<div class="answer" dir="ltr">${Q.built.map((k, p) => `<button type="button" class="token" data-unbuild="${p}">${esc(it.words[k])}</button>`).join("")}</div><div class="bank" dir="ltr">${it.words.map((w, k) => `<button type="button" class="token" data-build="${k}" ${Q.built.includes(k) || Q.checked ? "disabled" : ""}>${esc(w)}</button>`).join("")}</div>`;
    if (it.kind === "match") {
      if (!it.right) it.right = DP.shuffle(it.pairs.map((_, k) => k), DP.rng(DP.hash(it.pairs.join())));
      body = `<p class="dim">دوس على الكلمة الألماني وبعدين معناها بالعربي.</p><div class="match"><div>${it.pairs.map((p, k) => `<button type="button" class="opt ${Q.matched.includes(k) ? "ok" : Q.pick === k ? "sel" : ""}" data-left="${k}" dir="ltr" ${Q.matched.includes(k) ? "disabled" : ""}>${esc(p[0])}</button>`).join("")}</div><div>${it.right.map(k => `<button type="button" class="opt ${Q.matched.includes(k) ? "ok" : ""}" data-right="${k}" ${Q.matched.includes(k) ? "disabled" : ""}>${esc(it.pairs[k][1])}</button>`).join("")}</div></div>`;
    }
    const ready = it.kind === "choose" ? Q.sel !== null : it.kind === "type" ? true : it.kind === "build" ? Q.built.length > 0 : Q.matched.length === it.pairs.length;
    const res = Q.results[Q.i];
    shell(`<div class="qtop">${Q.exam ? `<b id="clock" dir="ltr">--:--</b>` : `<b class="hearts">[[ico:heart]] ${Q.hearts}</b>`}<div class="bar"><i style="width:${Q.i / Q.items.length * 100}%"></i></div><button type="button" class="x" data-act="quit" aria-label="خروج">[[ico:x]]</button></div>
      ${it.section ? `<p class="dim">${esc(it.section)} · ${Q.i + 1}/${Q.items.length}</p>` : ""}<h3>${esc(it.instruction)}</h3>${prompt}${body}
      ${Q.checked && !Q.exam ? `<div class="fb ${res.ok ? "good" : "no"}"><b>${res.ok ? esc(["أحسنت", "صح مية مية", "برافو عليك", "ممتاز"][Q.i % 4]) + (S.name ? " يا " + esc(S.name) : " يا بطل") + "!" : "مش صح، بس هتتعلمها."}</b>${res.ok ? (res.note ? `<p>${esc(res.note)}</p>` : "") : `<p>الإجابة: ${de(res.answer)}</p>${it.rule ? `<p>القاعدة: ${esc(it.rule)}</p>` : ""}`}</div>` : ""}
      <div class="sticky"><button type="button" class="btn" data-act="${Q.checked ? "next" : "check"}" ${ready || Q.checked ? "" : "disabled"}>${Q.checked ? "كمّل" : Q.exam ? "التالي" : "اتأكد"}</button></div>`);
  };
  const answerText = it => it.kind === "build" ? it.answerWords.join(" ") : it.kind === "match" ? it.pairs.map(p => p.join(" = ")).join("، ") : it.answer;
  function check() {
    const it = Q.items[Q.i]; let ok = false, note = "";
    if (it.kind === "choose") ok = it.options[Q.sel] === it.answer;
    if (it.kind === "build") ok = Q.built.map(k => it.words[k]).join(" ").toLowerCase() === it.answerWords.join(" ").toLowerCase();
    if (it.kind === "match") ok = Q.miss < 2;
    if (it.kind === "type") { ok = DP.matches(Q.typed, it.answer); if (ok && DP.isUmlautSlip(Q.typed, it.answer)) note = `اتحسبت. الكتابة المظبوطة: ${it.answer}`; else if (ok && /^(der|die|das) /.test(it.answer) && !Q.typed.includes(it.answer.split(" ")[1])) note = `خد بالك: الاسم بحرف كبير: ${it.answer}`; }
    Q.checked = true; Q.answered++;
    Q.results[Q.i] = { ok, note, answer: answerText(it), section: it.section };
    const key = (it.instruction + "|" + (it.de || it.promptAr || it.speak || "") + "|" + answerText(it)).slice(0, 300);
    if (ok) { Q.right++; Q.xp += it.kind === "type" || it.kind === "build" ? 2 : 1; if (Q.mistakes) delete S.mistakes[key]; }
    else if (it.kind !== "match") {
      S.mistakes[key] = { kind: it.kind === "build" ? "build" : it.kind, instruction: it.instruction, de: it.de, speak: it.speak, promptAr: it.promptAr, passage: it.passage, options: it.options, answer: it.answer, words: it.words, answerWords: it.answerWords, rule: it.rule };
      if (!Q.exam) Q.hearts--;
    }
    if (window.SRS && !Q.exam) SRS.touch(it.de || (it.kind === "type" ? it.answer : null), ok);
    save();
    if (Q.exam) return next();
    render();
  }
  function next() {
    if (!Q.exam && Q.hearts <= 0) return finish(true);
    if (Q.i + 1 >= Q.items.length) return finish();
    Q.i++; Q.sel = null; Q.built = []; Q.matched = []; Q.pick = null; Q.miss = 0; Q.checked = false; Q.typed = "";
    render(); window.scrollTo(0, 0); autoPlay();
  }
  function finish(dead) {
    clearInterval(timer);
    const q = Q, pct = Math.round(q.right / (q.exam || q.placement ? q.items.length : Math.max(1, q.answered)) * 100);
    if (q.lesson && !dead) { const p = S.done[q.lesson.id]; S.done[q.lesson.id] = Math.max(pct, p || 1); if (window.SRS) SRS.addLesson(q.lesson); }
    if (!dead) addXP(q.xp + (q.lesson ? 5 : 0));
    if (q.exam) S.exams.unshift({ level: q.exam, pct, d: today() });
    S.exams = S.exams.slice(0, 20); save();
    go("result", { q, pct, dead });
  }
  screens.result = () => {
    const { q, pct, dead } = view;
    let extra = "";
    if (q.placement) { const scores = L.map(l => q.results.filter((r, i) => r && r.ok && q.items[i].level === l).length); let k = scores.findIndex(s => s < 2); if (k < 0) k = 3; level = L[k]; extra = `<p class="big">ابدأ من <b>${L[k]}</b></p><p class="dim">ده تقدير سريع، مش اختبار رسمي.</p>`; }
    if (q.exam) { const secs = [...new Set(q.items.map(i => i.section))]; extra = secs.map(s => { const idx = q.items.map((it, i) => it.section === s ? i : -1).filter(i => i >= 0), r = idx.filter(i => q.results[i]?.ok).length; return `<div class="card row"><b>${esc(s)}</b><span dir="ltr">${r}/${idx.length}</span></div>`; }).join("") + `<p class="big">${pct >= 60 ? "نجحت في التدريب [[ico:sparkle]]" : "محتاج تدريب كمان"}</p><p class="dim">ده امتحان تدريبي مش شهادة رسمية من معهد Goethe. الغلطات اتحفظت في المراجعة.</p><button type="button" class="btn ghost" data-act="examwrite" data-v="${q.exam}">قسم الكتابة (Schreiben)</button>`; }
    const nl = q.lesson ? DP.lessons[DP.lessons.indexOf(q.lesson) + 1] : null;
    shell(`<div class="center"><p class="trophy">${dead ? "[[ico:heartO]]" : "[[ico:trophy]]"}</p><h2>${dead ? "القلوب خلصت" : "خلصت، " + esc(me()) + "!"}</h2>
      <div class="grid2"><div class="card"><span class="dim">الدقة</span><b class="big">${pct}%</b></div><div class="card"><span class="dim">النقاط</span><b class="big" dir="ltr">+${dead ? 0 : q.xp + (q.lesson ? 5 : 0)} XP</b></div></div></div>${extra}
      ${dead && q.lesson ? `<button type="button" class="btn" data-act="quiz" data-v="${q.lesson.id}">حاول تاني</button>` : nl ? `<button type="button" class="btn" data-lesson="${nl.id}">الدرس اللي بعده</button>` : ""}
      <button type="button" class="btn ghost" data-go="${q.exam ? "exam" : q.mistakes ? "review" : q.lesson || q.placement ? "learn" : "home"}">رجوع</button>`);
  };

  /* ---------- exam & placement ---------- */
  function examItems(lv, attempt) {
    const r = DP.rng(DP.hash(lv) + attempt * 131), ls = DP.shuffle(DP.lessons.filter(l => l.level === lv), r);
    const ps = DP.P[lv], p = ps[attempt % ps.length];
    const items = p.q.map(q => ({ kind: "choose", section: "Lesen (قراءة)", instruction: "اقرا النص وجاوب: " + q[0], passage: p.text, options: DP.shuffle(q.slice(1), r), answer: q[1] }));
    const pick = (start, n, kinds, section) => ls.slice(start, start + n).forEach((l, i) => { const ex = DP.exercises(l, attempt); items.push(Object.assign({}, ex[kinds[i % kinds.length]], { section })); });
    pick(0, 6, [11, 3], "Hören (استماع)");
    pick(6, 8, [2, 6, 10], "Grammatik (قواعد)");
    pick(14, 6, [0, 1], "Wortschatz (مفردات)");
    return items;
  }
  screens.exam = () => shell(`${back("home")}<h2>امتحانات تدريبية بنظام Goethe</h2><p class="dim">قراءة واستماع وقواعد ومفردات بمؤقت 45 دقيقة، وبعدها قسم الكتابة بالمصحح. ده تدريب مش شهادة رسمية، ومش نسخة من امتحان Goethe الحقيقي. المحادثة (Sprechen) مش داخلة.</p>
    ${L.map(l => `<button type="button" class="card tile" data-act="exam" data-v="${l}"><div class="row"><b><span class="tag" style="background:${META[l].color}">${l}</span> امتحان ${META[l].title}</b><span class="dim">24 سؤال</span></div></button>`).join("")}
    ${S.exams.length ? `<div class="card"><b>محاولاتك</b>${S.exams.slice(0, 6).map(e => `<div class="row"><span>${esc(e.level)} · ${esc(e.d)}</span><b dir="ltr">${Number(e.pct) || 0}%</b></div>`).join("")}</div>` : ""}`, "home");
  screens.placement = () => shell(`${back("home")}<h2>حدد مستواك</h2><p>24 سؤال: كلمات وقواعد، من A1 لحد B2. النتيجة تقدير سريع مش اختبار رسمي.</p><button type="button" class="btn" data-act="placement">ابدأ</button>`);
  function placementItems() {
    /* 5 questions per level: two on words the level teaches, three on its grammar */
    const r = DP.rng(Date.now() & 0xffffff);
    const pick = (lv) => DP.shuffle(DP.lessons.filter(l => l.level === lv), r).slice(0, 3);
    return L.flatMap(lv => pick(lv).flatMap((l, i) => {
      const ex = DP.exercises(l, 1 + i);
      return [Object.assign({}, i === 0 ? ex[0] : ex[2], { level: lv, rule: null }),
              Object.assign({}, i === 1 ? ex[1] : ex[8], { level: lv, rule: null })];
    }));
  }

  /* ---------- corrector + scripted dialogues ---------- */
  let tab = "write", wl = null, wtext = "", wres = null, chat = null;
  const scenarios = () => [...PFLEGE, ...LEBEN];
  screens.tutor = () => {
    const tabs = `<div class="tabs">${[["write", "كتابة وتصحيح"], ["chat", "محادثة"]].map(([k, t]) => `<button type="button" class="chip ${tab === k ? "on" : ""}" data-act="tab" data-v="${k}">${t}</button>`).join("")}</div>`;
    let body = "";
    if (tab === "write") {
      body = `${wl ? `<div class="card"><b>المطلوب</b><p ${wl.ltr ? 'dir="ltr"' : ""}>${esc(wl.prompt)}</p>${wl.min ? `<p class="dim">على الأقل ${wl.min} كلمة</p>` : ""}${wl.words ? `<p class="dim">كلمات تساعدك: ${wl.words.map(w => de(w.de)).join(" · ")}</p>` : ""}</div>` : `<p class="dim">اكتب أي جمل بالألماني.</p>`}
      <textarea id="wtext" class="field" dir="ltr" rows="6" spellcheck="false" maxlength="3000" placeholder="Ich heiße …">${esc(wtext)}</textarea>
      <div class="keys" dir="ltr">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-key="${c}">${c}</button>`).join("")}</div>
      <button type="button" class="btn" data-act="correct">صحّح</button>${wres ? result(wres, wtext) : ""}`;
    } else if (!chat) {
      body = `<p class="dim">اختار موقف. الطرف التاني ردوده متحضرة مسبقًا، وإنت بتكتب دورك والمصحح بيراجعه.</p>${scenarios().map((s, i) => `<button type="button" class="card tile" data-act="chat" data-v="${i}"><div class="row"><b>${esc(s.title)}</b>${de(s.titleDe, "dim")}</div></button>`).join("")}`;
    } else {
      const s = scenarios()[chat.i], d = s.dialogue, turn = d[chat.pos];
      body = `<button type="button" class="link" data-act="endchat">[[ico:arrow]] موقف تاني</button><h3>${esc(s.title)}</h3>
        ${chat.log.map(m => m.me ? `<div class="msg me" dir="ltr">${esc(m.me)}</div>${m.fix}` : `<div class="msg">${spk(m.de)} ${de(m.de, "block")}<small class="dim">${esc(m.ar)}</small></div>`).join("")}
        ${turn ? `<div class="card"><b>دورك:</b> قول بالألماني «${esc(turn[2])}»</div><textarea id="reply" class="field" dir="ltr" rows="2" spellcheck="false" maxlength="400"></textarea><div class="keys" dir="ltr">${["ä", "ö", "ü", "ß"].map(c => `<button type="button" data-key="${c}">${c}</button>`).join("")}</div><button type="button" class="btn" data-act="reply">ابعت</button><button type="button" class="btn ghost" data-act="hint">مش عارف، وريني الجملة</button>` : `<div class="fb good"><b>خلصت المحادثة، برافو ${esc(me())}!</b></div>`}`;
    }
    shell(`<h2>المحادثة والتصحيح</h2><p class="dim">مصحح جوه التطبيق شغال من غير نت: بيكشف الأخطاء الشائعة (ترتيب الفعل، التصريف، الحالة، الأداة، الأوملاوت، حروف الأسماء). مش ذكاء اصطناعي، فلو مطلعش غلط ده مش ضمان إن الجملة كاملة.</p>${tabs}${body}`, "tutor");
  };
  function issueList(r) { return r.issues.map(x => `<li><s class="de block" dir="ltr">${esc(x.from)}</s><b class="de block" dir="ltr">${esc(x.to)}</b><small>${esc(x.why)}</small></li>`).join(""); }
  function result(r, text) {
    const used = wl && wl.words ? DP.usedWords(text, wl.words) : null;
    const n = text.trim().split(/\s+/).length;
    return `<div class="fb ${r.issues.length ? "no" : "note"}">${wl && wl.min ? `<p><b>عدد الكلمات: ${n} من ${wl.min}</b></p>` : ""}${r.issues.length ? `<b>ملاحظات: ${r.issues.length}</b><ul>${issueList(r)}</ul><b>الجملة بعد التصحيح</b><p class="de block" dir="ltr">${esc(r.corrected)}</p>` : `<b>ملقيتش أخطاء من الأنواع اللي المصحح بيعرفها.</b><p>ده مش معناه إن الجملة صح. المصحح بيعرف مجموعة أخطاء شائعة بس (ترتيب الفعل، التصريف، الحالة، الأداة، الإملاء)، ومش بيقيس المعنى ولا كل القواعد. راجعها مع مدرس أو قارنها بنموذج قبل ما تعتمد عليها.</p>`}
      ${used ? `<p>استخدمت ${used.length} من كلمات الدرس${used.length ? ": " + used.map(w => de(w.de)).join("، ") : ""}. ${used.length < 3 ? "حاول توصل لـ 3." : "تمام!"}</p>` : ""}${wl && wl.rule ? `<p>راجع بنفسك إنك طبقت: ${esc(wl.rule)}</p>` : ""}</div>`;
  }
  function startChat(i) {
    const s = scenarios()[i];
    // learner turns are the "Du" lines; everything else is played by the app
    const d = s.dialogue.map(x => [x[0], x[1], x[2]]);
    chat = { i, pos: 0, log: [] }; advance(d);
  }
  function advance() { const d = scenarios()[chat.i].dialogue; while (d[chat.pos] && d[chat.pos][0] !== "Du") { chat.log.push({ de: d[chat.pos][1], ar: d[chat.pos][2] }); chat.pos++; } }
  function reply(text) {
    const turn = scenarios()[chat.i].dialogue[chat.pos], r = DP.correct(text), same = DP.fold(text) === DP.fold(turn[1]);
    const fix = `<div class="fb ${r.issues.length ? "no" : "good"}">${same ? "<b>مطابق للرد النموذجي [[ico:check]]</b>" : r.issues.length ? `<ul>${issueList(r)}</ul>` : "<b>ملقيتش أخطاء شائعة.</b>"}${same ? "" : `<p>رد نموذجي: ${de(turn[1])}</p>`}</div>`;
    chat.log.push({ me: text, fix }); chat.pos++; advance(); addXP(2); render();
    window.scrollTo(0, document.body.scrollHeight);
  }

  /* ---------- review ---------- */
  let card = null;
  const allWords = () => DP.lessons.flatMap(l => l.words);
  function dueWords() {
    const now = Date.now();
    const learned = DP.lessons.filter(l => S.done[l.id]).flatMap(l => l.words).map(w => w.de);
    const set = new Set([...Object.keys(S.stars), ...learned]);
    return allWords().filter(w => set.has(w.de) && (!S.srs[w.de] || S.srs[w.de].due <= now));
  }
  screens.review = () => {
    const m = Object.keys(S.mistakes).length, due = dueWords(), stars = allWords().filter(w => S.stars[w.de]);
    let flash = "";
    if (card) flash = `<div class="card flash">${spk(card.w.de)}<p class="big">${de(card.w.de)}</p>${card.open ? `<p class="big">${esc(card.w.ar)}</p><div class="grid2"><button type="button" class="btn ghost" data-act="rate" data-v="0">نسيتها</button><button type="button" class="btn" data-act="rate" data-v="1">عارفها</button></div>` : `<button type="button" class="btn" data-act="flip">وريني المعنى</button>`}</div>`;
    shell(`<h2>المراجعة</h2>
      <div class="card"><b>غلطاتي (${m})</b><p class="dim">كل سؤال غلطت فيه، ولما تجاوبه صح بيتشال.</p><button type="button" class="btn" data-act="mistakes" ${m ? "" : "disabled"}>${m ? "راجع غلطاتك" : "مفيش غلطات دلوقتي"}</button></div>
      <div class="card"><b>كروت المراجعة المتباعدة (${due.length} مستنية)</b><p class="dim">من الدروس اللي خلصتها والكلمات المعلّمة.</p>${card ? "" : `<button type="button" class="btn" data-act="cards" ${due.length ? "" : "disabled"}>ابدأ</button>`}</div>${flash}
      <div class="card"><b>كلماتي المعلّمة (${stars.length})</b>${stars.map(wordRow).join("") || `<p class="dim">دوس [[ico:starO]] جنب أي كلمة.</p>`}</div>`, "review");
  };

  /* ---------- profile ---------- */
  screens.profile = () => {
    const n = doneCount();
    const badges = [["أول خطوة", n >= 1], ["أسبوع نار", S.streak >= 7], ["وحدة كاملة", DP.units.some(u => u.lessons.every(l => S.done[l.id]))], ["ربع الطريق", n >= 50], ["نص الطريق", n >= 100], ["نجم XP", S.xp >= 500], ["بطل الامتحان", S.exams.some(e => e.pct >= 60)], ["B2 كامل", n >= 200]];
    shell(`<h2>حسابي</h2>
      <div class="card"><label>اسمك<input id="pname" class="field" maxlength="30" value="${esc(S.name)}"></label>
      <label>الهدف اليومي<select id="goal" class="field">${[10, 20, 30, 50, 80].map(g => `<option value="${g}" ${S.goal === g ? "selected" : ""}>${g} XP</option>`).join("")}</select></label>
      ${TTS ? `<label>سرعة الصوت<select id="rate" class="field">${[[0.7, "بطيء"], [0.9, "عادي"], [1.05, "سريع"]].map(([v, t]) => `<option value="${v}" ${S.rate === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>` : ""}</div>
      <div class="card"><b>الإنجازات</b><div class="badges">${badges.map(([t, ok]) => `<span class="${ok ? "ok" : ""}">${ok ? "[[ico:medal]]" : "[[ico:lock]]"} ${t}</span>`).join("")}</div></div>
      <div class="card"><b>نسخة احتياطية</b><p class="dim">تقدمك محفوظ على الجهاز ده بس. صدّره لو هتغير موبايلك أو هتمسح بيانات المتصفح.</p>
      <button type="button" class="btn ghost" data-act="export">تصدير التقدم</button><label class="btn ghost filebtn">استيراد تقدم<input type="file" id="import" accept=".json,application/json"></label>
      <div id="inst2" hidden></div>
      <button type="button" class="link danger" data-act="reset">تصفير كل التقدم</button></div>
      ${storageOK ? "" : `<p class="fb no">المتصفح مانع الحفظ (وضع خاص؟). التقدم هيضيع لما تقفل.</p>`}`, "profile");
  };

  /* ---------- scenarios ---------- */
  const list = (title, sub, items, key) => shell(`${back("home")}<h2>${title}</h2>${de(sub, "dim block")}${items.map((s, i) => `<button type="button" class="card tile" data-act="scen" data-v="${key}:${i}"><div class="row"><b>${i + 1}. ${esc(s.title)}</b>${de(s.titleDe, "dim")}</div></button>`).join("")}`, "home");
  screens.pflege = () => list("الألمانية للتمريض", "Deutsch für Pflege", PFLEGE, "pflege");
  screens.leben = () => list("الحياة في ألمانيا", "Leben in Deutschland", LEBEN, "leben");
  screens.scenario = () => {
    const s = (view.set === "pflege" ? PFLEGE : LEBEN)[view.i], idx = view.set === "pflege" ? view.i : PFLEGE.length + view.i;
    shell(`${back(view.set)}<h2>${esc(s.title)}</h2>${de(s.titleDe, "dim block")}
      <div class="card"><b>الكلمات</b>${s.vocab.map(([g, a]) => wordRow({ de: g, ar: a })).join("").replace(/<button type="button" class="star"[^>]*>.<\/button>/g, "")}</div>
      <div class="card"><b>الحوار</b>${s.dialogue.map(([w, g, a]) => `<div class="line">${spk(g)}<div><small class="dim">${w === "Du" ? "إنت" : esc(w)}</small> ${de(g, "block")}<span class="dim">${esc(a)}</span></div></div>`).join("")}</div>
      <button type="button" class="btn" data-act="scenchat" data-v="${idx}">مثّل دورك</button>`);
  };

  function render() { (screens[view.name] || screens.home)(); }

  /* ---------- events ---------- */
  const lessonById = id => DP.lessons.find(l => l.id === id);
  $app.addEventListener("click", e => {
    const el = e.target.closest("button"); if (!el) return;
    const d = el.dataset, v = d.v;
    if (d.say !== undefined) return speak(d.say);
    if (d.saySlow !== undefined) return speak(d.saySlow, null, 0.55);
    if (d.go) { card = null; return go(d.go); }
    if (d.lesson) return go("lesson", { lesson: lessonById(d.lesson) });
    if (d.star) { if (S.stars[d.star]) delete S.stars[d.star]; else S.stars[d.star] = 1; save(); el.innerHTML = svg(S.stars[d.star] ? "[[ico:star]]" : "[[ico:starO]]"); return; }
    if (d.mic) return listen(el, d.mic);
    if (d.key) { const f = $app.querySelector("#typed,#reply,#wtext"); if (f && !f.disabled) { const a = f.selectionStart; f.setRangeText(d.key, a, f.selectionEnd, "end"); f.focus(); if (f.id === "typed") Q.typed = f.value; if (f.id === "wtext") wtext = f.value; } return; }
    if (d.opt !== undefined) { Q.sel = +d.opt; return render(); }
    if (d.build !== undefined) { Q.built.push(+d.build); return render(); }
    if (d.unbuild !== undefined) { if (!Q.checked) Q.built.splice(+d.unbuild, 1); return render(); }
    if (d.left !== undefined) { Q.pick = +d.left; speak(Q.items[Q.i].pairs[Q.pick][0]); return render(); }
    if (d.right !== undefined) { if (Q.pick === null) return; const k = +d.right, it = Q.items[Q.i]; if (it.pairs[k][1] === it.pairs[Q.pick][1]) { Q.matched.push(Q.pick); Q.pick = null; render(); } else { Q.miss++; el.classList.add("bad", "shake"); } return; }
    switch (d.act) {
      case "start": S.name = document.getElementById("name").value.trim(); S.welcomed = true; save(); return go("home");
      case "level": level = v; return go("learn");
      case "quiz": { const l = lessonById(v); return startQuiz(DP.exercises(l, 1 + Math.floor(Math.random() * 1000)), { lesson: l }); }
      case "check": return check();
      case "next": return next();
      case "quit": if (confirm("تخرج من الاختبار؟ الإجابات دي مش هتتحسب.")) go(Q.exam ? "exam" : Q.mistakes ? "review" : Q.lesson ? "learn" : "home"); return;
      case "exam": return startQuiz(examItems(v, S.exams.filter(x => x.level === v).length), { exam: v, minutes: 45 });
      case "placement": return startQuiz(placementItems(), { placement: true, exam: null });
      case "mistakes": return startQuiz(Object.values(S.mistakes).slice(0, 15).map(x => Object.assign({}, x)), { mistakes: true });
      case "write": { const l = lessonById(v); wl = { prompt: writingPrompt(l), words: l.words, rule: l.rule }; wtext = ""; wres = null; tab = "write"; return go("tutor"); }
      case "lcorrect": { const l = lessonById(v); wl = { prompt: writingPrompt(l), words: l.words, rule: l.rule }; lid = l.id; wres = DP.correct(wtext || ""); return render(); }
      case "lchat": { lid = v; tab = "chat"; startChat(0); return go("tutor"); }
      case "srsstart": return startQuiz(SRS.items(15), { srs: true });
      case "examwrite": wl = { prompt: { A1: "اكتب رسالة قصيرة لصاحبك: اعزمه على عيد ميلادك وقوله اليوم والساعة والمكان (حوالي 30 كلمة).", A2: "اكتب إيميل لمديرك: اعتذر عن الغياب عشان عيان واسأل عن جدول الأسبوع الجاي (حوالي 40 كلمة).", B1: "اكتب رأيك: الشغل بالورديات له مميزات ولا عيوب أكتر؟ (حوالي 80 كلمة).", B2: "اكتب مقال رأي: هل ألمانيا لازم تستقطب تمريض من برة؟ (حوالي 150 كلمة)." }[v] }; wtext = ""; wres = null; tab = "write"; return go("tutor");
      case "tab": tab = v; return render();
      case "correct": wtext = document.getElementById("wtext").value; if (!wtext.trim()) return; wres = DP.correct(wtext); addXP(2); return render();
      case "chat": startChat(+v); return render();
      case "scenchat": tab = "chat"; startChat(+v); return go("tutor");
      case "endchat": chat = null; return render();
      case "reply": { const t = document.getElementById("reply").value.trim(); if (t) reply(t); return; }
      case "hint": { const f = document.getElementById("reply"), t = scenarios()[chat.i].dialogue[chat.pos][1]; f.placeholder = t; return speak(t); }
      case "scen": { const [set, i] = v.split(":"); return go("scenario", { set, i: +i }); }
      case "cards": card = { w: dueWords()[0], open: false }; return render();
      case "flip": card.open = true; return render();
      case "rate": { const k = card.w.de, box = +v ? Math.min(5, ((S.srs[k] && S.srs[k].box) || 0) + 1) : 0; S.srs[k] = { box, due: Date.now() + [0.007, 1, 2, 4, 9, 21][box] * 864e5 }; addXP(+v); const n = dueWords()[0]; card = n ? { w: n, open: false } : null; return render(); }
      case "export": { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `deutschpath-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); return; }
      case "reset": if (confirm("متأكد؟ كل تقدمك وتسجيلاتك هتتمسح.")) { if (window.dpWipe) window.dpWipe(); S = fresh(); save(); go("welcome"); } return;
    }
  });
  $app.addEventListener("input", e => { if (e.target.id === "typed") Q.typed = e.target.value; if (e.target.id === "wtext") wtext = e.target.value; });
  $app.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "typed" && !Q.checked) { e.preventDefault(); check(); } });
  $app.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "pname") { S.name = t.value.trim(); save(); }
    if (t.id === "goal") { S.goal = +t.value; save(); }
    if (t.id === "rate") { S.rate = +t.value; save(); }
    if (t.id === "import" && t.files[0]) {
      const file = t.files[0]; if (file.size > 2e6) return alert("الملف كبير، مش شكل ملف تقدم.");
      file.text().then(x => { const o = JSON.parse(x); if (!isObj(o) || o.v !== 1 || !isObj(o.done)) throw 0; S = sanitize(o); save(); alert("تم استيراد تقدمك."); go("home"); }).catch(() => alert("الملف ده مش ملف تقدم من التطبيق."));
    }
  });
  function listen(btn, target) {
    const out = btn.parentElement.querySelector(".ar");
    try {
      const r = new SR(); r.lang = "de-DE"; r.maxAlternatives = 3; out.textContent = "بسمعك…";
      r.onresult = ev => { const heard = [...ev.results[0]].map(a => a.transcript); const bare = s => DP.fold(s).replace(/^(der|die|das) /, ""); out.textContent = heard.some(h => bare(h) === bare(target)) ? "نطقك واضح [[ico:thumbsup]]" : `سمعت: ${heard[0]}. جرب تاني.`; };
      r.onerror = () => { out.textContent = "التسجيل مش متاح هنا، كرر ورا الصوت."; };
      r.onend = () => { if (out.textContent === "بسمعك…") out.textContent = "ما سمعتكش، جرب تاني."; };
      r.start();
    } catch (e) { out.textContent = "التسجيل مش متاح هنا، كرر ورا الصوت."; }
  }
  window.UI = { screens, shell, go, render, back, esc, de, spk, speak, META, today, levelChips, addXP,
    state: () => S, view: () => view.name,
    write: task => { wl = task; wtext = ""; wres = null; tab = "write"; go("tutor"); } };
  view = { name: S.welcomed ? "home" : "welcome" };
  render();
})();

