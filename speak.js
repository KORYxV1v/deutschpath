/* Version 2: speaking, shadowing, a 2-minute daily recording and Goethe B2 Sprechen/Schreiben practice.
   Recordings never leave the device. Nothing here grades a voice: the learner listens and self-checks. */
(function () {
  const U = window.UI, { screens, shell, go, back, esc, de, spk, META } = U;
  const $app = document.getElementById("app");
  const CAN = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

  /* ---------- recordings on this device (IndexedDB) ---------- */
  const KEEP = 7;
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((ok, no) => { const r = indexedDB.open("dp2-audio", 1); r.onupgradeneeded = () => r.result.createObjectStore("daily", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    return dbp;
  }
  async function tx(mode, fn) { const d = await db(); return new Promise((ok, no) => { const t = d.transaction("daily", mode), q = fn(t.objectStore("daily")); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); }
  const allDaily = async () => ((await tx("readonly", s => s.getAll())) || []).sort((a, b) => b.id - a.id);
  async function addDaily(rec) { await tx("readwrite", s => s.put(rec)); for (const x of (await allDaily()).slice(KEEP)) await tx("readwrite", s => s.delete(x.id)); }
  window.dpWipe = () => { tx("readwrite", s => s.clear()).catch(() => {}); };

  /* ---------- recorder: one at a time ---------- */
  let active = null, clips = {}, note = "", gen = 0;
  function stop() { if (active && active.r.state !== "inactive") active.r.stop(); }
  async function record(slot, maxSec, done) {
    if (active) return stop();
    const mine = ++gen;
    if (window.speechSynthesis) speechSynthesis.cancel();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (mine !== gen || active) { stream.getTracks().forEach(t => t.stop()); return; }
      const r = new MediaRecorder(stream), chunks = [], started = Date.now();
      const tick = setInterval(() => { const s = Math.floor((Date.now() - started) / 1000), el = document.getElementById("rectime"); if (el) el.textContent = mmss(s); if (s >= maxSec) stop(); }, 250);
      active = { r, slot };
      r.ondataavailable = e => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        clearInterval(tick); stream.getTracks().forEach(t => t.stop()); active = null;
        const blob = new Blob(chunks, { type: r.mimeType || "audio/webm" });
        if (blob.size) done(blob, Math.round((Date.now() - started) / 1000));
      };
      r.start(); note = ""; U.render();
    } catch (e) {
      note = "مقدرتش أوصل للميكروفون. اسمح للموقع يستخدمه من إعدادات المتصفح، أو سجّل بتطبيق التسجيل في موبايلك وارجع علّم القايمة.";
      U.render();
    }
  }
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const setClip = (slot, blob) => { if (clips[slot]) URL.revokeObjectURL(clips[slot]); clips[slot] = URL.createObjectURL(blob); };
  window.dpLeave = () => { gen++; if (active) { active.r.ondataavailable = null; const r = active.r; r.onstop = () => { r.stream.getTracks().forEach(t => t.stop()); active = null; }; r.stop(); } Object.values(clips).forEach(u => URL.revokeObjectURL(u)); clips = {}; note = ""; };

  const recorder = (slot, max, label = "سجّل") => !CAN
    ? `<p class="fb no">المتصفح ده مبيسجلش صوت. سجّل بتطبيق التسجيل في موبايلك واسمع نفسك.</p>`
    : `<div class="recbox"><button type="button" class="btn ${active && active.slot === slot ? "rec" : ""}" data-rec="${slot}" data-max="${max}" ${active && active.slot !== slot ? "disabled" : ""}>${active && active.slot === slot ? `[[ico:stop]] وقف التسجيل <span id="rectime" dir="ltr">0:00</span>` : `[[ico:mic]] ${clips[slot] ? "سجّل تاني" : label}`}</button>${clips[slot] ? `<audio controls src="${clips[slot]}" id="au-${slot}"></audio>` : ""}</div>`;
  const checks = list => `<div class="card"><b>اسمع نفسك وعلّم</b>${list.map(t => `<label class="check"><input type="checkbox"> <span>${t}</span></label>`).join("")}<p class="dim small">دي مراجعة ذاتية. التطبيق مبيقيّمش صوتك.</p></div>`;

  /* ---------- daily speaking prompt ---------- */
  const PROMPTS = {
    A1: [["Stell dich vor: Name, Land, Beruf.", "عرّف بنفسك: اسمك، بلدك، شغلك."], ["Beschreibe deine Familie.", "اوصف عيلتك."], ["Was machst du am Morgen?", "بتعمل إيه الصبح؟"], ["Was isst und trinkst du gern?", "بتحب تاكل وتشرب إيه؟"], ["Beschreibe dein Zimmer.", "اوصف أوضتك."]],
    A2: [["Was hast du gestern gemacht?", "عملت إيه امبارح؟"], ["Erzähle von deinem letzten Urlaub.", "احكي عن آخر إجازة."], ["Was möchtest du nächstes Jahr machen?", "عايز تعمل إيه السنة الجاية؟"], ["Du bist krank. Was sagst du beim Arzt?", "إنت عيان، هتقول إيه للدكتور؟"], ["Vergleiche zwei Städte.", "قارن بين مدينتين."]],
    B1: [["Warum lernst du Deutsch?", "بتتعلم ألماني ليه؟"], ["Was würdest du mit viel Geld machen?", "لو معاك فلوس كتير هتعمل إيه؟"], ["Beschreibe einen Menschen, der wichtig für dich ist.", "اوصف حد مهم في حياتك."], ["Handy im Unterricht: ja oder nein?", "الموبايل في المحاضرة: آه ولا لأ؟"], ["Wie bleibt man gesund?", "الواحد يحافظ على صحته إزاي؟"]],
    B2: [["Sollte man im Schichtdienst weniger Stunden arbeiten?", "المفروض ساعات شغل الورديات تقل؟"], ["Welche Vorteile und Nachteile hat es, im Ausland zu arbeiten?", "مميزات وعيوب الشغل برة؟"], ["Verändert künstliche Intelligenz die Pflege?", "الذكاء الاصطناعي هيغير التمريض؟"], ["Wie kann man Stress im Beruf reduzieren?", "إزاي نقلل ضغط الشغل؟"], ["Was bedeutet für dich ein guter Arbeitsplatz?", "يعني إيه مكان شغل كويس؟"]]
  };
  let lv = null, promptShift = 0, shadowI = 0;
  const level = () => lv || (DP.lessons.find(l => !U.state().done[l.id]) || DP.lessons[199]).level;
  const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
  const lessonFor = l => DP.lessons.find(x => x.level === l && !U.state().done[x.id]) || DP.lessons.find(x => x.level === l);
  const chips = () => U.levelChips(level(), "none").replace(/data-act="none" data-v/g, "data-lv");

  screens.speak = () => {
    const l = level(), list = PROMPTS[l], p = list[(dayNo() + promptShift) % list.length], les = lessonFor(l);
    shell(`${back("home")}<h2>التحدث</h2>${chips()}
      <div class="card hero"><p class="dim">سؤال النهارده</p><p class="big">${de(p[0])} ${spk(p[0])}</p><p class="center">${esc(p[1])}</p>
      <p class="dim">استخدم كلمات من درس «${esc(les.title)}»: ${les.words.slice(0, 5).map(w => de(w.de)).join(" · ")}</p>
      ${recorder("prompt", 180)}${note ? `<p class="fb no">${esc(note)}</p>` : ""}
      <button type="button" class="link" data-s="other">سؤال تاني [[ico:refresh]]</button></div>
      ${checks(["استخدمت 3 كلمات على الأقل من الدرس", "الفعل المتصرف كان تاني حاجة في الجملة", `طبّقت قاعدة الدرس: ${esc(les.rule)}`, "اتكلمت من غير ما أقرا"])}
      <button type="button" class="card tile" data-go="shadow"><div class="row"><b>[[ico:loop]] التكرار ورا النموذج</b>${de("Shadowing", "dim")}</div></button>
      <button type="button" class="card tile" data-go="daily"><div class="row"><b>[[ico:clock]] تسجيل الدقيقتين اليومي</b><span class="dim">اسمع تقدمك</span></div></button>`, "home");
  };

  screens.shadow = () => {
    const les = lessonFor(level()), s = les.dialogue[shadowI % les.dialogue.length];
    shell(`${back("speak")}<h2>التكرار ورا النموذج</h2>${chips()}<p class="dim">درس «${esc(les.title)}»، جملة ${shadowI % 4 + 1} من 4. اسمع، كرر وسجّل، وبعدين اسمع الاتنين ورا بعض.</p>
      <div class="card center">${spk(s[0], true)}<p class="big">${de(s[0])}</p><p class="dim">${esc(s[1])}</p></div>
      ${recorder("shadow", 30, "كرر وسجّل")}${note ? `<p class="fb no">${esc(note)}</p>` : ""}
      ${clips.shadow && window.speechSynthesis ? `<button type="button" class="btn ghost" data-s="both">[[ico:play]] النموذج وبعده صوتي</button>` : ""}
      <button type="button" class="btn ghost" data-s="nextline">الجملة اللي بعدها</button>`, "home");
  };

  /* ---------- two-minute habit ---------- */
  let history = null, saveError = false;
  async function loadHistory() { try { history = await allDaily(); } catch (e) { history = []; saveError = true; } }
  screens.daily = () => {
    if (history === null) { loadHistory().then(() => U.view() === "daily" && U.render()); }
    const items = history || [], todayDone = items.some(x => x.day === U.today());
    shell(`${back("speak")}<h2>تسجيل الدقيقتين</h2><p>كل يوم اتكلم ألماني لحد دقيقتين عن يومك. بنحتفظ بآخر ${KEEP} تسجيلات على موبايلك بس.</p>
      <div class="card">${todayDone ? `<p class="fb good">سجلت النهارده [[ico:check]]</p>` : `<p class="dim">لسه مسجلتش النهارده.</p>`}${recorder("daily", 120, "ابدأ الدقيقتين")}${note ? `<p class="fb no">${esc(note)}</p>` : ""}</div>
      ${saveError ? `<p class="fb no">المتصفح مانع حفظ التسجيلات (وضع خاص؟). تقدر تسمع التسجيل دلوقتي بس مش هيتحفظ.</p>` : ""}
      <div class="card"><b>آخر المحاولات</b>${items.map(x => { const slot = "h" + x.id; if (!clips[slot]) setClip(slot, x.blob); return `<div class="take"><div class="row"><span dir="ltr">${esc(x.day)} · ${mmss(x.sec)}</span><button type="button" class="link danger" data-s="del:${x.id}">امسح</button></div><audio controls preload="metadata" src="${clips[slot]}"></audio></div>`; }).join("") || `<p class="dim">مفيش تسجيلات لسه.</p>`}</div>
      <p class="dim small">التسجيلات مبتترفعش على أي سيرفر، ومش داخلة في ملف تصدير التقدم. لو مسحت بيانات المتصفح هتتمسح.</p>`, "home");
  };

  /* ---------- Goethe B2 ---------- */
  const WRITE = [
    { t1: ["Forumsbeitrag: Arbeiten im Schichtdienst", ["Äußern Sie Ihre Meinung zum Schichtdienst.", "Nennen Sie Gründe, warum viele Berufe Schichtdienst brauchen.", "Nennen Sie andere Arbeitszeitmodelle.", "Nennen Sie Vorteile dieser Modelle."],
      "Meiner Meinung nach ist der Schichtdienst anstrengend, aber in vielen Berufen notwendig. Kranke Menschen brauchen auch in der Nacht Hilfe. Deshalb müssen Krankenhäuser, die Polizei und die Feuerwehr rund um die Uhr arbeiten. Für die Beschäftigten hat das allerdings Folgen: Viele schlafen schlecht und sehen ihre Familie seltener.\n\nEs gibt jedoch andere Modelle. Man kann zum Beispiel feste Dienstpläne einführen, die lange im Voraus bekannt sind. Eine weitere Möglichkeit ist die Teilzeit. Außerdem wünschen sich manche Menschen nur Frühdienste, während andere lieber nachts arbeiten.\n\nDer Vorteil solcher Modelle besteht darin, dass man sein Privatleben besser planen kann. Wer selbst mitentscheiden darf, ist oft zufriedener und bleibt länger im Beruf. Davon profitieren auch die Patientinnen und Patienten, weil ausgeruhtes Personal aufmerksamer arbeitet.\n\nZusammenfassend lässt sich sagen, dass wir den Schichtdienst nicht abschaffen können. Wir sollten ihn aber so organisieren, dass die Gesundheit der Beschäftigten geschützt wird. Dafür braucht man vor allem genug Personal."],
      t2: ["Nachricht an die Stationsleitung, Frau Berger: Sie können nächste Woche einen Dienst nicht übernehmen.", ["Erklären Sie Ihre Situation.", "Bitten Sie um Verständnis.", "Machen Sie einen Vorschlag.", "Zeigen Sie Verständnis für die Lage auf der Station."],
      "Sehr geehrte Frau Berger,\n\nleider kann ich meinen Frühdienst am nächsten Dienstag nicht übernehmen. An diesem Vormittag habe ich meine mündliche Prüfung, deren Termin ich erst gestern bekommen habe.\n\nIch bitte Sie um Verständnis, denn die Prüfung ist für meine Anerkennung sehr wichtig. Ich habe bereits mit meinem Kollegen Herrn Yilmaz gesprochen. Er kann meinen Dienst übernehmen, und ich arbeite dafür am Samstag für ihn. Selbstverständlich informiere ich auch das Team über die Änderung.\n\nMir ist bewusst, dass die Station zurzeit wenig Personal hat. Deshalb wollte ich Ihnen so früh wie möglich Bescheid geben. Sind Sie mit diesem Tausch einverstanden?\n\nMit freundlichen Grüßen\nKarim Adel"] },
    { t1: ["Forumsbeitrag: Lernen mit dem Handy", ["Äußern Sie Ihre Meinung zu Lern-Apps.", "Nennen Sie Gründe, warum sie so beliebt sind.", "Nennen Sie andere Möglichkeiten, eine Sprache zu lernen.", "Nennen Sie Vorteile dieser Möglichkeiten."],
      "In letzter Zeit lernen immer mehr Menschen Sprachen mit dem Handy. Ich finde Lern-Apps sehr nützlich, aber sie allein reichen meiner Meinung nach nicht aus.\n\nDie Programme sind beliebt, weil man überall und jederzeit üben kann. Viele sind außerdem kostenlos oder günstig. Kurze Übungen passen gut in den Alltag, zum Beispiel in die Pause oder in die Busfahrt.\n\nTrotzdem gibt es andere gute Möglichkeiten. Man kann einen Sprachkurs besuchen, sich mit einem Tandempartner treffen oder Filme in der fremden Sprache ansehen.\n\nDer große Vorteil eines Kurses ist, dass eine Lehrkraft die Fehler erklärt. Im Gespräch mit einem Tandempartner lernt man, spontan zu reagieren, was mit einer App kaum möglich ist. Filme helfen dabei, die Aussprache und typische Redewendungen kennenzulernen.\n\nZum Schluss möchte ich sagen, dass die beste Lösung eine Mischung ist. Die App eignet sich für die Wörter, aber sprechen lernt man vor allem mit Menschen. Deshalb würde ich allen empfehlen, beides zu verbinden."],
      t2: ["Nachricht an Ihren Vorgesetzten, Herrn Wolf: Sie möchten an einer Fortbildung teilnehmen.", ["Beschreiben Sie die Fortbildung.", "Begründen Sie Ihr Interesse.", "Bitten Sie um Erlaubnis.", "Schlagen Sie eine Lösung für die Arbeit in dieser Zeit vor."],
      "Sehr geehrter Herr Wolf,\n\nim Mai findet eine zweitägige Fortbildung zum Thema Wundversorgung statt. Dort lernt man neue Methoden und übt sie auch praktisch.\n\nIch interessiere mich sehr dafür, weil wir auf unserer Station viele Patienten mit chronischen Wunden betreuen. Die neuen Kenntnisse könnte ich anschließend an das Team weitergeben, zum Beispiel in einer kurzen Besprechung.\n\nWürden Sie mir erlauben, an diesen zwei Tagen teilzunehmen? Frau Schulz hat mir angeboten, meine Dienste zu übernehmen. Im Juni würde ich dafür zwei Dienste von ihr übernehmen.\n\nIch würde mich sehr über Ihre Zustimmung freuen. Vielen Dank im Voraus.\n\nMit freundlichen Grüßen\nNour Hassan"] }
  ];
  const TALK = [
    { a: ["Gesund leben im Beruf", ["Beschreiben Sie mehrere Bereiche, zum Beispiel Schlaf, Ernährung, Bewegung.", "Beschreiben Sie einen Bereich genauer.", "Nennen Sie Vor- und Nachteile und bewerten Sie diese."],
      "Ich möchte heute über das Thema „Gesund leben im Beruf“ sprechen. Zuerst nenne ich drei Bereiche, danach spreche ich genauer über den Schlaf, und am Ende sage ich meine Meinung.\n\nZu einem gesunden Leben gehören Schlaf, Ernährung und Bewegung. Gerade wer im Schichtdienst arbeitet, hat mit allen drei Bereichen Schwierigkeiten.\n\nBesonders wichtig ist meiner Ansicht nach der Schlaf. Nach einer Nachtschicht sollte das Zimmer dunkel und ruhig sein. Außerdem hilft es, immer ähnliche Rituale zu haben.\n\nDer Vorteil ist, dass man sich besser konzentrieren kann und weniger Fehler macht. Ein Nachteil ist, dass man manchmal auf Treffen mit Freunden verzichten muss. Trotzdem lohnt es sich, weil die Gesundheit wichtiger ist.\n\nZusammenfassend kann man sagen, dass schon kleine Gewohnheiten viel bewirken. Vielen Dank für Ihre Aufmerksamkeit."],
      b: ["Sollen Handys am Arbeitsplatz verboten werden?", ["Ablenkung oder Hilfe?", "Erreichbarkeit für die Familie", "Datenschutz", "Gibt es Kompromisse?"],
      ["Ich bin gegen ein komplettes Verbot, weil das Handy im Notfall wichtig sein kann.", "Da stimme ich dir nur teilweise zu. Im Patientenzimmer lenkt es stark ab.", "Du hast recht. Wir könnten aber vereinbaren, dass man es nur in der Pause benutzt.", "Zusammenfassend bin ich für klare Regeln, aber gegen ein Verbot."]] },
    { a: ["Weiterbildung im Beruf", ["Beschreiben Sie mehrere Möglichkeiten.", "Beschreiben Sie eine Möglichkeit genauer.", "Nennen Sie Vor- und Nachteile und bewerten Sie diese."],
      "Mein Thema ist die Weiterbildung im Beruf. Zuerst stelle ich verschiedene Möglichkeiten vor, dann beschreibe ich eine davon genauer.\n\nMan kann Seminare besuchen, online lernen oder von erfahrenen Kolleginnen und Kollegen lernen.\n\nIch möchte genauer auf das Online-Lernen eingehen. Dabei sieht man Videos und löst Aufgaben, wann es einem passt.\n\nDer Vorteil ist die Flexibilität, und man spart Fahrtkosten. Ein Nachteil besteht darin, dass man viel Disziplin braucht und Fragen nicht sofort stellen kann. Ich halte das Online-Lernen dennoch für sinnvoll, wenn man es mit praktischen Übungen verbindet.\n\nDamit bin ich am Ende meines Vortrags. Haben Sie noch Fragen?"],
      b: ["Sollte jeder ein Jahr im Ausland arbeiten?", ["Sprache und Kultur", "Kosten", "Familie und Freunde", "Chancen im Beruf"],
      ["Ich finde, ein Jahr im Ausland ist eine große Chance, weil man die Sprache schnell lernt.", "Das mag sein, aber nicht jeder kann seine Familie so lange verlassen.", "Das verstehe ich. Deshalb sollte es freiwillig sein und gut unterstützt werden.", "Am Ende sind wir uns einig: empfehlen ja, verpflichten nein."]] }
  ];
  const REDEMITTEL = ["Ich möchte heute über … sprechen.", "Meiner Meinung nach …", "Ein Vorteil ist, dass …", "Da bin ich anderer Meinung.", "Du hast recht, aber …", "Zusammenfassend kann man sagen, dass …"];
  const OFFICIAL = "https://www.goethe.de/ins/de/de/prf/prf/gzb2/ue9.html";
  const para = s => `<div class="de block model" dir="ltr">${esc(s).replace(/\n/g, "<br>")}</div>`;
  const points = a => `<ul dir="ltr" class="pts">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  let setI = 0;
  const setTabs = () => `<div class="tabs">${[0, 1].map(i => `<button type="button" class="chip ${setI === i ? "on" : ""}" data-s="set:${i}">نموذج ${i + 1}</button>`).join("")}</div>`;

  screens.goethe = () => shell(`${back("home")}<h2>تحضير Goethe B2</h2>
    <p>تدريب على قسمي الكتابة والمحادثة بنفس تقسيم الامتحان. المهام والإجابات النموذجية من تأليف التطبيق، مش من معهد Goethe.</p>
    <div class="card"><b>شكل الورقة</b><div class="row"><span>${de("Schreiben")} (جزئين)</span><span>75 دقيقة</span></div><p class="dim small">${de("Teil 1")}: مشاركة في منتدى، 150 كلمة على الأقل. ${de("Teil 2")}: رسالة في سياق الشغل، 100 كلمة على الأقل.</p><div class="row"><span>${de("Sprechen")} (جزئين)</span><span>حوالي 15 دقيقة</span></div><p class="dim small">${de("Teil 1")}: عرض حوالي 4 دقايق. ${de("Teil 2")}: مناقشة حوالي 5 دقايق. وقبلهم 15 دقيقة تحضير. النجاح في كل قسم من 60 من 100.</p></div>
    <button type="button" class="card tile" data-go="gwrite"><b>[[ico:pen]] Schreiben</b></button><button type="button" class="card tile" data-go="gtalk"><b>[[ico:chat]] Sprechen</b></button>
    <a class="card tile" href="${OFFICIAL}" target="_blank" rel="noopener"><b>[[ico:doc]] نماذج الامتحان الرسمية من Goethe</b><br><span class="dim">محتاجة نت. راجعها كمان عشان أي تغيير في النظام.</span></a>`, "home");

  screens.gwrite = () => {
    const w = WRITE[setI];
    shell(`${back("goethe")}<h2>${de("Schreiben")}</h2>${setTabs()}
      ${[["t1", "Teil 1", 150], ["t2", "Teil 2", 100]].map(([k, name, n]) => `<div class="card"><b>${de(name)} · على الأقل ${n} كلمة</b><p class="de block" dir="ltr">${esc(w[k][0])}</p>${points(w[k][1])}<button type="button" class="btn" data-s="gw:${k}:${n}">اكتب وصحّح</button><details><summary>إجابة نموذجية (بعد ما تكتب)</summary>${para(w[k][2])}</details></div>`).join("")}`, "home");
  };
  screens.gtalk = () => {
    const t = TALK[setI];
    shell(`${back("goethe")}<h2>${de("Sprechen")}</h2>${setTabs()}
      <div class="card"><b>${de("Teil 1")} · عرض (حوالي 4 دقايق)</b><p class="de block" dir="ltr">${esc(t.a[0])}</p>${points(t.a[1])}${recorder("t1", 270, "سجّل العرض")}<details><summary>نموذج مختصر</summary>${spk(t.a[2])}${para(t.a[2])}<p class="dim small">النموذج أقصر من 4 دقايق. زود أمثلة من عندك.</p></details></div>
      <div class="card"><b>${de("Teil 2")} · مناقشة (حوالي 5 دقايق)</b><p class="de block" dir="ltr">${esc(t.b[0])}</p>${points(t.b[1])}<p class="dim small">الأحسن تعملها مع زميل. لوحدك: قول رأيك، رد على الرأي التاني، ولخص.</p>${recorder("t2", 330, "سجّل المناقشة")}<details><summary>مثال على الحوار</summary>${t.b[2].map((x, i) => `<div class="line">${spk(x)}<div><small class="dim">${i % 2 ? "ب" : "أ"}</small> ${de(x, "block")}</div></div>`).join("")}</details></div>
      ${note ? `<p class="fb no">${esc(note)}</p>` : ""}
      <div class="card"><b>تعبيرات مفيدة</b>${REDEMITTEL.map(x => `<div class="word">${spk(x)}${de(x)}</div>`).join("")}</div>
      ${checks(["عملت مقدمة وخاتمة", "غطيت كل النقط المطلوبة", "استخدمت روابط زي weil و obwohl و außerdem", "الفعل كان في مكانه الصح", "في المناقشة رديت على رأي الطرف التاني"])}`, "home");
  };

  /* ---------- events ---------- */
  $app.addEventListener("click", async e => {
    const el = e.target.closest("button"); if (!el) return;
    const d = el.dataset;
    if (d.lv) { window.dpLeave(); lv = d.lv; shadowI = 0; return U.render(); }
    if (d.rec) {
      const slot = d.rec, page = U.view();
      return record(slot, +d.max, async (blob, sec) => {
        setClip(slot, blob);
        if (slot === "daily") {
          try { await addDaily({ id: Date.now(), day: U.today(), sec, blob }); history = await allDaily(); delete clips.daily; saveError = false; }
          catch (err) { saveError = true; }
          U.addXP(5);
        }
        if (U.view() === page) U.render();
      });
    }
    if (!d.s) return;
    const [cmd, a, b] = d.s.split(":");
    if (cmd === "other") { window.dpLeave(); promptShift++; U.render(); }
    if (cmd === "nextline") { window.dpLeave(); shadowI++; U.render(); }
    if (cmd === "set") { window.dpLeave(); setI = +a; U.render(); }
    if (cmd === "del") { if (!confirm("تمسح التسجيل ده؟")) return; try { await tx("readwrite", s => s.delete(+a)); history = await allDaily(); } catch (err) { saveError = true; } U.render(); }
    if (cmd === "both") {
      const les = lessonFor(level()), s = les.dialogue[shadowI % les.dialogue.length][0];
      U.speak(s, () => { const au = document.getElementById("au-shadow"); if (au) au.play().catch(() => {}); });
    }
    if (cmd === "gw") { const w = WRITE[setI][a]; U.write({ prompt: w[0] + " " + w[1].join(" "), min: +b, ltr: true }); }
  });
  window.DP_GOETHE = { WRITE, TALK, REDEMITTEL, PROMPTS };
})();

/* ---------- install on the phone ---------- */
(function () {
  let deferred = null;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; paint(); });
  addEventListener("appinstalled", () => { deferred = null; paint(); });
  function paint() {
    const box = document.getElementById("inst"); if (!box) return;
    const box2 = document.getElementById("inst2");
    if (box2) {
      box2.hidden = !!standalone;
      box2.className = "card";
      box2.innerHTML = svg(`<b>تثبيت التطبيق</b>` + (deferred ? `<button type="button" class="btn" data-act="install">تثبيت DeutschPath</button>`
        : `<p class="dim small">${ios ? "سفاري: زرار المشاركة [[ico:up]] ثم «إضافة إلى الشاشة الرئيسية»." : "من قايمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»."}</p>`));
    }
    if (standalone || !(deferred || ios)) { box.hidden = true; return; }
    box.hidden = false;
    box.className = "card hero";
    box.innerHTML = svg(`<div class="row"><b>ثبّت التطبيق على موبايلك</b><span class="dim small">يفتح زي أي أبليكيشن</span></div>` +
      (deferred ? `<button type="button" class="btn" data-act="install">تثبيت DeutschPath</button>`
        : `<p class="dim small">من زرار المشاركة في سفاري: «إضافة إلى الشاشة الرئيسية».</p>`));
  }
  document.getElementById("app").addEventListener("click", e => {
    const el = e.target.closest("button"); if (!el || el.dataset.act !== "install" || !deferred) return;
    const p = deferred; deferred = null;
    p.prompt(); p.userChoice.then(() => paint()).catch(() => paint());
  });
  new MutationObserver(paint).observe(document.getElementById("app"), { childList: true });
  addEventListener("load", paint);
})();

