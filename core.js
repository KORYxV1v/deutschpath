/* DeutschPath core: data parsing, exercise generation, offline corrector. Works in the browser and in node (tests). */
(function (g) {
  const LEVELS = ["A1", "A2", "B1", "B2"];
  const DP = g.DP = { LEVELS, units: [], lessons: [], pflegeRaw: [], P: {} };

  function word(s) {
    const i = s.indexOf("=");
    let de = s.slice(0, i).trim(); const ar = s.slice(i + 1).trim();
    let pos = "n", plural = "";
    if (de[0] === "+") { pos = "v"; de = de.slice(1); }
    else if (de[0] === "~") { pos = "a"; de = de.slice(1); }
    else if (de[0] === "!") { pos = "p"; de = de.slice(1); }
    else if (/^(der|die|das) /.test(de)) {
      const k = de.lastIndexOf("/");
      if (k > 0) { plural = de.slice(k + 1); de = de.slice(0, k); }
      if (plural === "-") plural = "";
    } else pos = "x";
    return { de, ar, pos, plural };
  }

  /* extra vocabulary, attached to the lesson it belongs to. Words already taught anywhere are skipped. */
  DP.addWords = function (pairs) {
    const seen = new Set();
    for (const l of DP.lessons) for (const w of l.words) seen.add(w.de.toLowerCase());
    let added = 0;
    for (const [id, list] of pairs) {
      const l = DP.lessons.find(x => x.id === id);
      if (!l) continue;
      for (const raw of String(list).split(";")) {
        const t = raw.trim(); if (!t) continue;
        const w = word(t);
        if (!w.de || !w.ar || seen.has(w.de.toLowerCase())) continue;
        l.words.push(w); seen.add(w.de.toLowerCase()); added++;
      }
    }
    return added;
  };

  DP.level = function (level, text) {
    let unit = null, lesson = null, n = 0;
    for (const raw of text.split("\n")) {
      const line = raw.trim(); if (!line) continue;
      const tag = line.slice(0, line.indexOf(" ")), body = line.slice(line.indexOf(" ") + 1);
      if (tag === "#U") {
        const [title, titleDe] = body.split("|"); n++;
        unit = { level, n, title, titleDe, lessons: [] }; DP.units.push(unit);
      } else if (tag === "G") {
        const [t, ...rest] = body.split("|"); unit.grammarTitle = t; unit.grammar = rest.join("|");
      } else if (tag === "#L") {
        lesson = { id: `${level.toLowerCase()}-u${unit.n}-l${unit.lessons.length + 1}`, level, unit, title: body, words: [], dialogue: [], drills: [] };
        unit.lessons.push(lesson); DP.lessons.push(lesson);
      } else if (tag === "R") lesson.rule = body;
      else if (tag === "w") lesson.words = body.split(";").map(word);
      else if (tag === "d") { const i = body.indexOf("="); lesson.dialogue.push([body.slice(0, i), body.slice(i + 1)]); }
      else if (tag === "q") { const [q, ...o] = body.split("|"); lesson.drills.push({ q, a: o[0], options: o }); }
    }
  };
  DP.pflege = function (text) {
    let t = null;
    for (const raw of text.split("\n")) {
      const line = raw.trim(); if (!line) continue;
      if (line.startsWith("#T ")) { const [title, titleDe] = line.slice(3).split("|"); t = { title, titleDe, vocab: [], dialogue: [] }; DP.pflegeRaw.push(t); }
      else if (line.startsWith("v ")) t.vocab = line.slice(2).split(";").map(s => s.split("="));
      else if (line.startsWith("d ")) t.dialogue.push(line.slice(2).split("|"));
    }
  };
  DP.passages = p => { DP.P = p; };

  /* ---------- random ---------- */
  function rng(seed) { let t = seed >>> 0 || 1; return () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296; }
  function shuffle(a, r) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const hash = s => [...s].reduce((x, c) => (Math.imul(x, 31) + c.charCodeAt(0)) >>> 0, 7);
  DP.rng = rng; DP.shuffle = shuffle; DP.hash = hash;

  /* ---------- distractors: same part of speech first from the same lesson, then unit, then level ---------- */
  function distractors(w, lesson, field, r, k = 3) {
    const out = [], seen = new Set([w[field]]);
    const same = x => x.pos === w.pos;
    const pools = [
      lesson.words.filter(same),
      lesson.unit.lessons.flatMap(l => l.words).filter(same),
      DP.units.filter(u => u.level === lesson.level).flatMap(u => u.lessons.flatMap(l => l.words)).filter(same),
      lesson.words
    ];
    for (const pool of pools) {
      for (const x of shuffle(pool, r)) { if (out.length >= k) return out; if (!seen.has(x[field])) { seen.add(x[field]); out.push(x[field]); } }
    }
    return out;
  }
  const choose = (instruction, props, answer, wrong, r) => Object.assign({ kind: "choose", instruction, answer, options: shuffle([answer, ...wrong], r) }, props);
  const tokens = s => s.replace(/[.!?,:;„“"]/g, "").split(/\s+/).filter(Boolean);

  /* 13 items: 10 vocabulary / sentence items + 3 drills on the lesson's grammar rule */
  DP.exercises = function (lesson, attempt) {
    const r = rng(hash(lesson.id) + attempt * 97);
    const W = shuffle(lesson.words, r), D = lesson.dialogue;
    const levelLines = lesson.unit.lessons.flatMap(l => l.dialogue);
    const sentWrong = (ar) => shuffle(levelLines.filter(x => x[1] !== ar), r).slice(0, 3).map(x => x[1]);
    const meaning = (w, listen) => choose(listen ? "اسمع واختار المعنى" : "إيه معنى الكلمة دي؟", listen ? { speak: w.de, ar: true } : { de: w.de, speak: w.de, ar: true }, w.ar, distractors(w, lesson, "ar", r), r);
    const reverse = w => choose("اختار الكلمة الألماني الصح", { promptAr: w.ar }, w.de, distractors(w, lesson, "de", r), r);
    const short = shuffle(D, r).sort((a, b) => tokens(a[0]).length - tokens(b[0]).length);
    const build = (s) => {
      const ans = tokens(s[0]);
      const extra = shuffle(levelLines.flatMap(x => tokens(x[0]).slice(1)).filter(t => !ans.includes(t)), r).slice(0, 2);
      return { kind: "build", instruction: "رتب الكلمات عشان تعمل الجملة", promptAr: s[1], words: shuffle([...ans, ...new Set(extra)], r), answerWords: ans };
    };
    const typed = W.find(w => w.pos !== "p" && !/[ ,?]/.test(w.de.replace(/^(der|die|das) /, ""))) || W[0];
    const drills = shuffle(lesson.drills, r).map(d => ({ kind: "choose", instruction: "طبّق القاعدة", de: d.q, options: shuffle(d.options, r), answer: d.a, rule: lesson.rule }));
    const L = shuffle(D, r);
    return [
      meaning(W[0]), reverse(W[1]), drills[0], meaning(W[2], true), build(short[0]),
      { kind: "match", instruction: "وصل كل كلمة بمعناها", pairs: W.slice(3, 7).map(w => [w.de, w.ar]) },
      drills[1], choose("اختار ترجمة الجملة", { de: L[0][0], speak: L[0][0], ar: true }, L[0][1], sentWrong(L[0][1]), r),
      { kind: "type", instruction: "اكتب الكلمة بالألماني" + (typed.pos === "n" ? " (ومعاها الأداة)" : ""), promptAr: typed.ar, answer: typed.de },
      build(short[1]), drills[2],
      choose("اسمع الجملة واختار معناها", { speak: L[1][0], ar: true }, L[1][1], sentWrong(L[1][1]), r),
      reverse(W[7]),
      ...((typeof window !== "undefined" && window.GRAM) ? window.GRAM.drillsFor(lesson, r) : [])
    ];
  };

  const fold = s => s.toLowerCase().replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/[.!?،,:;„“"]/g, "").replace(/\s+/g, " ").trim();
  DP.fold = fold;
  /* typed answers: umlaut spelled ae/oe/ue accepted; a noun needs its article, a wrong article is wrong */
  DP.matches = (given, answer) => fold(given) === fold(answer);
  DP.isUmlautSlip = (given, answer) => given.trim().toLowerCase().replace(/[.!?]/g, "") !== answer.toLowerCase().replace(/[.!?]/g, "") && DP.matches(given, answer);

  /* ---------- corrector ---------- */
  // inf: [du, er, participle] for verbs whose forms are not regular
  const IRR = {
    sein: ["bist", "ist"], haben: ["hast", "hat"], werden: ["wirst", "wird"], wissen: ["weißt", "weiß"],
    können: ["kannst", "kann"], müssen: ["musst", "muss"], dürfen: ["darfst", "darf"], sollen: ["sollst", "soll"], wollen: ["willst", "will"], mögen: ["magst", "mag"], möchten: ["möchtest", "möchte"],
    fahren: ["fährst", "fährt"], schlafen: ["schläfst", "schläft"], tragen: ["trägst", "trägt"], waschen: ["wäschst", "wäscht"], laufen: ["läufst", "läuft"], fallen: ["fällst", "fällt"], fangen: ["fängst", "fängt"], lassen: ["lässt", "lässt"], halten: ["hältst", "hält"], laden: ["lädst", "lädt"], raten: ["rätst", "rät"], wachsen: ["wächst", "wächst"],
    sprechen: ["sprichst", "spricht"], essen: ["isst", "isst"], nehmen: ["nimmst", "nimmt"], lesen: ["liest", "liest"], sehen: ["siehst", "sieht"], geben: ["gibst", "gibt"], helfen: ["hilfst", "hilft"], treffen: ["triffst", "trifft"], vergessen: ["vergisst", "vergisst"], werfen: ["wirfst", "wirft"], brechen: ["brichst", "bricht"], stehlen: ["stiehlst", "stiehlt"], empfehlen: ["empfiehlst", "empfiehlt"], gelten: ["giltst", "gilt"], sterben: ["stirbst", "stirbt"]
  };
  const MODALS = ["können", "müssen", "dürfen", "sollen", "wollen", "mögen", "möchten"];
  const VERBS = "sein haben werden wissen können müssen dürfen sollen wollen mögen möchten kommen heißen wohnen sprechen lernen zählen beginnen feiern leben besuchen treffen aussehen lieben liegen stehen putzen aufräumen kochen waschen essen trinken nehmen bestellen bezahlen kosten kaufen öffnen schließen passen anprobieren zahlen brauchen arbeiten machen helfen anfangen schreiben telefonieren fragen studieren lesen gehen abbiegen fahren abfahren ankommen umsteigen einsteigen laufen wehtun husten schlafen rauchen bleiben anrufen aufstehen aufwachen duschen frühstücken anziehen einkaufen fernsehen abholen spielen schwimmen tanzen singen mitkommen einladen träumen ausruhen sehen hören finden verstehen suchen denken glauben hoffen planen warten kennen spielen stellen tragen geben lachen weinen schenken gratulieren buchen packen fliegen landen reservieren genießen besichtigen erleben mitbringen mieten unterschreiben einziehen ausziehen umziehen hängen stören reparieren funktionieren tropfen wachsen klettern bestehen vergessen passieren verlieren vorschlagen absagen zusagen verschieben werden vorhaben versprechen schaffen regnen ausgehen erledigen vorbereiten verdienen wiederholen kündigen beantragen schicken antworten weiterleiten anhängen untersuchen niesen frieren einnehmen einreiben messen bluten brechen fallen abnehmen zunehmen eröffnen überweisen abheben einzahlen abschicken wiegen aufladen herunterladen umtauschen zurückgeben ausfüllen trennen sparen wegwerfen scheinen schneien vergleichen gefallen bevorzugen abschleppen aufgeben versuchen üben melden stehlen verzeihen erklären retten raten abschließen anerkennen teilnehmen verbessern erfüllen fördern erhalten nachschlagen durchfallen überzeugen einstellen befördern entscheiden verlangen wechseln gründen investieren speichern löschen anschließen einschalten veröffentlichen teilen kommentieren folgen berichten erfinden senden schützen ändern benutzen ablenken ersetzen vertrauen spenden unterstützen erziehen vermissen auswandern steigen sinken erzeugen verbrauchen verschmutzen vermeiden recyceln verschwenden reduzieren verbieten einführen bewirken malen ausstellen auftreten klatschen überraschen empfehlen übersetzen erzählen trainieren gewinnen verzichten überfordern einschlafen aufhören schaden übernehmen verschreiben meinen zustimmen widersprechen einsehen begründen beweisen bezweifeln vermuten unterbrechen zusammenfassen bestätigen liefern erstatten fordern nachholen nachreichen bedauern vereinbaren mitteilen beifügen zurücksenden vorstellen zeigen betragen verursachen führen beeinflussen nachfragen danken bitten halten erkennen reisen fügen beifügen behaupten einwenden widerlegen betonen lassen".split(" ");

  const PRON = ["ich", "du", "er", "sie", "es", "wir", "ihr"];
  const FORMS = new Map(); // form -> {inf}
  function conj(inf) {
    const irr = IRR[inf];
    let stem = inf.endsWith("en") ? inf.slice(0, -2) : inf.slice(0, -1);
    const e = /(t|d|chn|ffn|dn|tm)$/.test(stem) ? "e" : "";
    let ich = stem + "e", du = stem + e + (/(s|ß|z|x)$/.test(stem) ? "t" : "st"), er = stem + e + "t", wir = inf, ihr = stem + e + "t";
    if (/el$/.test(stem)) ich = stem.slice(0, -2) + "le";
    if (irr) { du = irr[0]; er = irr[1]; }
    if (inf === "sein") return { ich: "bin", du: "bist", er: "ist", wir: "sind", ihr: "seid" };
    if (MODALS.includes(inf) || inf === "wissen") ich = er;
    return { ich, du, er, wir, ihr };
  }
  const TABLE = {};
  const SEPPRE = /^(ab|an|auf|aus|bei|ein|fern|mit|nach|um|vor|weg|zu|zurück|herunter|weiter|durch)(?=.{3,}en$)/;
  for (const v of VERBS) {
    let base = v; const m = v.match(SEPPRE);
    // separable verbs are conjugated without the prefix in a main clause
    if (m && !["antworten"].includes(v)) base = v.slice(m[0].length);
    const f = conj(base);
    TABLE[base] = f;
    for (const x of [base, ...Object.values(f)]) if (!FORMS.has(x)) FORMS.set(x, base);
  }
  DP.conj = inf => TABLE[inf];

  let LEX = null;
  function lexicon() {
    if (LEX) return LEX;
    const nouns = new Map(), plurals = new Set(), words = new Set();
    const add = s => (s.match(/[A-Za-zÄÖÜäöüß]+/g) || []).forEach(t => words.add(t));
    const noun = (s, plural) => {
      const m = s.match(/^(der|die|das) ([A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]*)$/);
      if (m) nouns.set(m[2], { g: m[1], same: plural === m[2] });
      if (plural && m) plurals.add(plural);
    };
    for (const l of DP.lessons) {
      for (const w of l.words) { add(w.de); add(w.plural); if (w.pos === "n") noun(w.de, w.plural); }
      for (const d of l.dialogue) add(d[0]);
      for (const d of l.drills) add(d.a);
    }
    for (const t of DP.pflegeRaw) { for (const v of t.vocab) { add(v[0]); noun(v[0], ""); } for (const d of t.dialogue) add(d[1]); }
    for (const l of Object.values(DP.P)) for (const p of l) add(p.text);
    for (const f of FORMS.keys()) words.add(f);
    for (const f of BASE_UMLAUT) words.add(f);
    const folded = new Map();
    for (const w of words) if (/[äöüß]/i.test(w)) { const k = fold(w); if (!folded.has(k)) folded.set(k, w); const k2 = w.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "s"); if (!folded.has(k2)) folded.set(k2, w); }
    const lower = new Set([...words].filter(w => w[0] === w[0].toLowerCase()).map(w => w.toLowerCase()));
    return (LEX = { nouns, plurals, words, lower, folded });
  }
  DP.lexicon = lexicon;

  const PROPER = new Set("Ägypten Deutschland Österreich Berlin Kairo Hamburg München Köln Bonn Wien Jordanien Afrika".split(" "));
  const NOT_NOUN = new Set("recht arm reise essen leben morgen abend gut ernst leid schuld angst".split(" "));
  const BASE_UMLAUT = "Ägypten Österreich München Köln fünf zwölf dreißig für über früh spät schön müde Tür Küche Bücher Äpfel Frühstück können müssen dürfen möchte heißen heiße Straße Fuß groß weiß".split(" ");
  // real words that look like an umlaut-less spelling of another word
  const NOT_UMLAUT = new Set("schon konnte konnten musste mussten durfte wurde wurden war waren hatte hatten fahren fahre tragen waschen laufen fallen fangen halten laden raten wachsen schlafen mutter vater bruder tochter apfel mantel garten ofen boden vogel nagel hafen laden zahlen zahle zahlt schwul drucken fordern fordere nutzen losen uben offen schatzen ware waren wurde wurden konnte mochte musste durfte lasst las saat masse busse masse".split(" "));

  const MASC_ACC = { der: "den", ein: "einen", kein: "keinen", mein: "meinen", dein: "deinen", sein: "seinen", ihr: "ihren", unser: "unseren" };
  const DAT = { m: { der: "dem", den: "dem", das: "dem", ein: "einem", einen: "einem", mein: "meinem", meinen: "meinem", kein: "keinem" }, f: { die: "der", eine: "einer", meine: "meiner", keine: "keiner", deine: "deiner", seine: "seiner" } };
  const ALLOWED = {
    der: ["der", "den", "dem", "des", "ein", "einen", "einem", "eines", "kein", "keinen", "keinem", "mein", "meinen", "meinem"],
    die: ["die", "der", "eine", "einer", "keine", "keiner", "meine", "meiner"],
    das: ["das", "dem", "des", "ein", "einem", "eines", "kein", "keinem", "mein", "meinem"]
  };
  const ARTICLES = new Set([...ALLOWED.der, ...ALLOWED.die, ...ALLOWED.das]);
  const TIME = /^(heute|morgen|gestern|dann|danach|jetzt|nachmittags|abends|morgens|manchmal|oft|leider|später|zuerst|deshalb|trotzdem|außerdem|daher|zum schluss|am (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|abend|morgen|nachmittag|wochenende)|im (januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|sommer|winter|frühling|herbst)|um (eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|\d+)( uhr)?|nach der arbeit|in deutschland|in ägypten) /i;
  const SUB = ["weil", "dass", "wenn", "obwohl", "ob", "damit", "als", "bevor", "nachdem", "seitdem", "falls", "während", "sodass", "solange", "bis", "indem", "sofern"];

  const MOTION = /^(gegangen|gefahren|gekommen|geflogen|gelaufen|eingeschlafen|aufgestanden|aufgewacht|geblieben|geworden|gewesen|angekommen|umgestiegen|eingestiegen|ausgestiegen)$/i;
  const DATVERB = /^(helfe|hilfst|hilft|helfen|helft|danke|dankst|dankt|danken|gefallen|gefällt|gehöre|gehört|passe|passt|schmeckt|antworte|antwortet|gratuliere|gratuliert|folge|folgt)$/i;
  const COMMON = [
    [/\bich habe (\d+|\w+zehn|\w+zig) jahre( alt)?\b/i, "في الألماني السن بـ sein مش haben", m => `ich bin ${m[1]} Jahre alt`],
    [/\bich bin (hunger|durst)\b/i, "الجوع والعطش بـ haben", m => `ich habe ${cap(m[1])}`],
    [/\b(gehe|gehst|geht|gehen|fahre|fährst|fährt|fahren|komme|kommst|kommt) zu hause\b/i, "رايح البيت = nach Hause، و zu Hause يعني في البيت", m => `${m[1]} nach Hause`],
    [/\b(bin|bist|ist|sind|bleibe|bleibt) nach hause\b/i, "في البيت = zu Hause", m => `${m[1]} zu Hause`],
    [/\b(gehe|gehst|geht|fahre|fährt|fliege|fliegt|reise|reist) (zu|in) (deutschland|ägypten|berlin|kairo|hamburg|münchen)\b/i, "مع البلاد والمدن بنقول nach", m => `${m[1]} nach ${cap(m[3])}`],
    [/\bmehr gut\b/i, "المقارنة من gut هي besser", () => "besser"],
    [/\bmehr (groß|klein|alt|schnell|billig|warm|kalt)\b/i, "المقارنة بنهاية er مش بـ mehr", m => ({ groß: "größer", klein: "kleiner", alt: "älter", schnell: "schneller", billig: "billiger", warm: "wärmer", kalt: "kälter" })[m[1].toLowerCase()]],
    [/\bnicht (ein|eine|einen)\b/i, "نفي الاسم النكرة بـ kein مش nicht ein", m => "k" + m[1]],
    [/\bich bin (ein|eine) (krankenpfleger|krankenschwester|student|studentin|arzt|ärztin|lehrer|lehrerin)\b/i, "المهنة من غير أداة", m => `ich bin ${cap(m[2])}`],
    [/\bich bin (kalt|warm|heiß)\b/i, "حاسس بالبرد أو الحر = Mir ist ...", m => `mir ist ${m[1]}`],
    [/\bich bin gut\b(?! (in|im|bei))/i, "أنا كويس = Mir geht es gut", () => "mir geht es gut"],
    [/\bam nacht\b/i, "بالليل = in der Nacht", () => "in der Nacht"],
    [/\bin (der )?morgen\b/i, "الصبح = am Morgen", () => "am Morgen"],
    [/\bich heiße ist\b|\bmein name ist heißt\b/i, "يا Ich heiße يا Mein Name ist، مش الاتنين", () => "ich heiße"],
    [/\bfür (\d+|zwei|drei|vier|fünf) (jahre|monate) (lerne|wohne|arbeite|studiere)\b/i, "المدة اللي لسه مستمرة بـ seit", m => `seit ${m[1]} ${m[2] === "Jahre" || m[2] === "jahre" ? "Jahren" : "Monaten"} ${m[3]}`],
    [/\b(habe|hast|hat|haben|habt) (gegangen|gefahren|gekommen|geflogen|gelaufen|eingeschlafen|aufgestanden|aufgewacht|geblieben|geworden|gewesen|angekommen|umgestiegen|eingestiegen|ausgestiegen)\b/i, "أفعال الحركة في الماضي بتاخد sein مش haben", m => `${({habe:"bin",hast:"bist",hat:"ist",haben:"sind",habt:"seid"})[m[1].toLowerCase()]} ${m[2]}`],
    [/\b(bin|bist|ist|sind|seid) (\d+|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|dreizehn|vierzehn|fünfzehn|sechzehn|siebzehn|achtzehn|neunzehn|zwanzig|dreißig|vierzig) jahre\b(?! alt)/i, "السن: bin … Jahre alt", m => `${m[1]} ${m[2]} Jahre alt`],
    [/\b(helfe|hilfst|hilft|helfen|helft|danke|dankst|dankt|gefallen|gefällt|gehöre|gehört|passe|passt|schmeckt|antworte|antwortet|gratuliere|gratuliert|folge|folgt) der ([A-ZÄÖÜ][a-zäöüß]+)/, "بعد أفعال زي helfen و danken بنقول dem للمذكر", m => { const g = lexicon().nouns.get(m[2]); return g && g.g === "der" ? `${m[1]} dem ${m[2]}` : m[0]; }],
  ];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function sentences(text) { return text.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*/g)?.map(s => s.trim()).filter(Boolean) || []; }

  /* returns {corrected, issues:[{from,to,why}]} */
  DP.correct = function (text) {
    const L = lexicon(), issues = [];
    const say = (from, to, why) => { if (from !== to) issues.push({ from, to, why }); };
    const out = sentences(text).map(sentence => {
      let end = (sentence.match(/[.!?]+$/) || [""])[0];
      let s = sentence.slice(0, sentence.length - end.length);

      // spelling: umlaut / ß, then noun capitalisation
      s = s.replace(/[A-Za-zÄÖÜäöüß]+/g, (t, i) => {
        const low = t.toLowerCase();
        const known = L.words.has(t) || L.words.has(low) || L.words.has(cap(low));
        const fix = L.folded.get(fold(t)) || L.folded.get(low);
        if (!known && fix && !NOT_UMLAUT.has(low)) {
          const f = t[0] === t[0].toUpperCase() ? cap(fix) : fix;
          say(t, f, "الإملاء: خد بالك من الأوملاوت أو ß"); return f;
        }
        const c = cap(low);
        if (t[0] === low[0] && (L.nouns.has(c) || L.plurals.has(c) || PROPER.has(c)) && !L.lower.has(low) && !NOT_NOUN.has(low)) { say(t, c, "الأسماء في الألماني بتبدأ بحرف كبير"); return c; }
        return t;
      });

      for (const [re, why, fn] of COMMON) {
        const m = s.match(re);
        if (m) { let to = fn(m); if (m[0][0] === m[0][0].toUpperCase()) to = cap(to); say(m[0], to, why); s = s.replace(m[0], to); }
      }

      let w = s.split(" ").filter(Boolean);
      const bare = x => (x || "").replace(/[,;:„“"]/g, "");
      const punct = x => (x.match(/[,;:„“"]+$/) || [""])[0];
      const set = (i, v) => { w[i] = v + punct(w[i]); };

      // conjugation: subject pronoun next to the verb
      const LINK = /^(und|aber|oder|denn|sondern)$/;
      for (let i = 0; i < w.length; i++) {
        const p = bare(w[i]).toLowerCase();
        if (!PRON.includes(p)) continue;
        const prev = bare(w[i - 1]).toLowerCase();
        if (/^(von|mit|bei|zu|nach|aus|seit|für|ohne|gegen)$/.test(prev)) continue;
        if (prev === "und" && i > 1 && PRON.includes(bare(w[i - 2]).toLowerCase())) continue;
        const sub = SUB.includes(prev) && prev !== "als" || (prev === "als" && /,$/.test(w[i - 2] || ""));
        const first = i === 0 || LINK.test(prev) || sub || /[,;:]$/.test(w[i - 1] || "") && i + 1 < w.length;
        const afterTime = i > 0 && TIME.test(w.slice(0, i).join(" ") + " ");
        // subject first: the verb follows. Otherwise the verb stands before the pronoun.
        let j = first ? i + 1 : i - 1;
        if (afterTime && !FORMS.has(bare(w[j]).toLowerCase())) j = i + 1;
        const raw = bare(w[j]); if (!raw) continue;
        if (raw[0] !== raw[0].toLowerCase() && j !== 0) continue;
        const v = raw.toLowerCase(), inf = FORMS.get(v); if (!inf || v === "bitte") continue;
        if (["meinen", "sein"].includes(v) && /^[A-ZÄÖÜ]/.test(bare(w[j + 1]))) continue;
        if (sub && j < w.length - 1 && !/[,;]$/.test(w[j])) continue;   // the verb-final rule handles these
        if ((p === "sie" || p === "es" || p === "ihr") && j < i && prev !== v) continue;
        if (p === "ihr" && /^[A-ZÄÖÜ]/.test(bare(w[i + 1]))) continue;  // possessive
        if ((p === "es" || p === "sie" || p === "ihr") && j < i) continue;             // could be an object
        const f = TABLE[inf];
        let ok;
        if (p === "er" || p === "es") ok = [f.er];
        else if (p === "sie") ok = [f.er, f.wir];
        else if (p === "ihr") ok = [f.ihr];
        else ok = [f[p]];
        if (/^(war|hatte|wurde|konnte|musste|durfte|sollte|wollte|mochte|wäre|hätte|würde|könnte|müsste|dürfte|wüsste)/.test(v)) continue;
        if (v === "möchte" || v === "möchtest") ok = p === "du" ? ["möchtest"] : ok.concat("möchte");
        if ((p === "er" || p === "es" || p === "sie") && ["sei", "habe", "werde", "könne", "wisse"].includes(v)) continue; // reported speech
        if (!ok.includes(v)) {
          const to = raw[0] === raw[0].toUpperCase() ? cap(ok[0]) : ok[0];
          say(`${w[i]} ${w[j]}`, `${w[i]} ${to}`, `تصريف الفعل ${inf}: مع ${p} بنقول ${ok[0]}`);
          set(j, to);
        }
      }

      // verb second after a time / linking word
      const joined = w.join(" ") + " ";
      const tm = joined.match(TIME);
      if (tm) {
        const n = tm[0].trim().split(" ").length;
        const p = bare(w[n]).toLowerCase(), v = bare(w[n + 1]).toLowerCase();
        if (PRON.includes(p) && FORMS.has(v)) {
          const before = `${w[n]} ${w[n + 1]}`;
          [w[n], w[n + 1]] = [w[n + 1], p === "ich" ? "ich" : w[n].toLowerCase()];
          say(before, `${w[n]} ${w[n + 1]}`, "الفعل لازم يبقى تاني حاجة في الجملة: ظرف ← فعل ← فاعل");
        }
      }

      // verb final in subordinate clauses
      for (let i = 0; i < w.length; i++) {
        if (!SUB.includes(bare(w[i]).toLowerCase())) continue;
        const p = bare(w[i + 1]).toLowerCase(), v = bare(w[i + 2]).toLowerCase();
        if (!PRON.includes(p) || !FORMS.has(v) || punct(w[i + 2])) continue;
        let j = i + 2; while (j < w.length - 1 && !/[,;]$/.test(w[j])) j++;
        if (j <= i + 2) continue;
        const clause = w.slice(i, j + 1).join(" ");
        const verb = bare(w[i + 2]), tail = punct(w[j]);
        const rest = w.slice(i + 3, j + 1); rest[rest.length - 1] = bare(rest[rest.length - 1]);
        // leave it alone if the clause already ends in a finite verb
        const last = rest[rest.length - 1].toLowerCase();
        const finite = /^(war|waren|hatte|hätte|hätten|wäre|wären|würde|würden|könnte|könnten|müsste|sollte|sollten|konnte|konnten|wurde|wurden)/.test(last) || FORMS.has(last) && Object.values(TABLE[FORMS.get(last)]).includes(last) && !MODALS.includes(FORMS.get(v));
        if (finite) continue;
        w.splice(i + 2, j - i - 1, ...rest, verb + tail);
        say(clause, w.slice(i, j + 1).join(" "), `بعد ${bare(w[i]).toLowerCase()} الفعل بيروح آخر الجملة`);
      }

      // modal + infinitive: infinitive goes to the end
      for (let i = 0; i < w.length; i++) {
        const inf = FORMS.get(bare(w[i]).toLowerCase());
        if (!inf || !MODALS.includes(inf) || w.slice(0, i + 1).some(x => SUB.includes(bare(x).toLowerCase()))) continue;
        for (let j = i + 1; j < w.length - 1; j++) {
          if (/[,;]$/.test(w[j - 1])) break;
          const v = bare(w[j]);
          if (v !== v.toLowerCase() || !TABLE[v] || v === "sein" || punct(w[j])) continue;
          const rest = w.slice(j + 1);
          if (rest.some(x => /^(und|oder|aber|denn|sondern|als|wie)$/i.test(bare(x))) || w.slice(j, -1).some(x => /[,;]$/.test(x))) break;
          if (TABLE[bare(rest[rest.length - 1])] || ["gehen", "lassen"].includes(bare(rest[rest.length - 1]))) break;
          const before = w.slice(i).join(" ");
          w.splice(j, 1); w.push(v);
          say(before, w.slice(i).join(" "), "مع الفعل الناقص، المصدر بيروح آخر الجملة");
          break;
        }
      }

      // articles: gender, then accusative / dative
      for (let i = 1; i < w.length; i++) {
        const noun = bare(w[i]), info = L.nouns.get(noun);
        if (!info) continue;
        let k = i - 1, art = bare(w[k]).toLowerCase();
        if (!ARTICLES.has(art)) continue;
        if (info.same && art === "die") continue;                 // plural identical to singular
        if (L.plurals.has(noun) && !info.same) continue;
        const prev = bare(w[k - 1]).toLowerCase();
        const fix = (to, why) => { const t = w[k][0] === w[k][0].toUpperCase() ? cap(to) : to; say(`${w[k]} ${noun}`, `${t} ${noun}`, why); set(k, t); art = to; };
        const ambiguousPronoun = ["sein", "ihr"].includes(art);
        if (!ambiguousPronoun && !ALLOWED[info.g].includes(art)) {
          const def = /^(der|die|das|den|dem|des)$/.test(art);
          const stem = art.match(/^(k?ein|mein)/)?.[1];
          const to = def ? info.g : info.g === "die" ? (stem || "ein") + "e" : (stem || "ein");
          fix(to, `${noun} أداتها ${info.g}`);
        }
        const accVerb = w.slice(0, k).some(x => /^(habe|hast|hat|haben|habt|brauche|brauchst|braucht|brauchen|kaufe|kaufst|kauft|kaufen|nehme|nimmst|nimmt|nehmen|esse|isst|trinke|trinkst|trinkt|möchte|möchtest|möchten|suche|suchst|sucht|suchen|sehe|siehst|sieht|gibt)$/i.test(bare(x)));
        const adjacent = /^(habe|hast|hat|haben|habt|brauche|brauchst|braucht|brauchen|kaufe|kaufst|kauft|kaufen|nehme|nimmst|nimmt|nehmen|esse|isst|trinke|trinkst|trinkt|möchte|möchtest|suche|suchst|sucht|gibt|für|ohne|durch|gegen)$/.test(prev);
        const directly = adjacent || (accVerb && /^(ich|du|er|wir|sie|auch|gern|jetzt|noch|bitte)$/.test(prev) && k > 1);
        const hasSubject = /^(für|ohne|durch|gegen|gibt)$/.test(prev) || w.slice(0, k).some(x => /^(ich|du|er|wir|sie)$/i.test(bare(x)));
        if (info.g === "der" && directly && hasSubject && MASC_ACC[art]) fix(MASC_ACC[art], "حالة النصب (Akkusativ): المذكر بيتغير");
        if (/^(mit|bei|von|zu|aus|seit|nach)$/.test(prev) && !(prev === "nach" && /^(Ansicht|Meinung)$/.test(bare(w[k - 2])))) {
          const map = DAT[info.g === "die" ? "f" : "m"];
          if (map[art]) fix(map[art], `بعد ${prev} بييجي dativ`);
        }
      }

      s = w.join(" ");
      if (s && s[0] !== s[0].toUpperCase()) { say(s.split(" ")[0], cap(s.split(" ")[0]), "الجملة بتبدأ بحرف كبير"); s = cap(s); }
      if (s && !end && !/Grüßen/.test(sentence)) {
        const q = /^(wer|was|wo|wie|wann|warum|woher|wohin|welche[rs]?|ist|bist|hast|kannst|darf|können|möchtest|gibt|seid|sind|haben)\b/i.test(s);
        end = q ? "?" : ".";
        if (s.split(" ").length > 2) say(s.split(" ").pop(), s.split(" ").pop() + end, "متنساش علامة آخر الجملة");
      }
      return s + end;
    });
    return { corrected: out.join(" "), issues };
  };

  /* grammar-point presence check for writing tasks */
  DP.usedWords = (text, words) => {
    const f = " " + fold(text) + " ";
    return words.filter(w => {
      const base = w.de.replace(/^(der|die|das|sich) /, "");
      if (w.pos === "v") { const inf = base.replace(SEPPRE, ""); const t = TABLE[inf]; return (t ? [inf, ...Object.values(t)] : [base]).some(x => f.includes(" " + fold(x) + " ")); }
      return f.includes(" " + fold(base) + " ") || (w.plural && f.includes(" " + fold(w.plural) + " "));
    });
  };
})(typeof window !== "undefined" ? window : globalThis);
