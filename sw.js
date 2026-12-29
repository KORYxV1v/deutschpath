const C = "dp-99269";
const A = ["./", "./style.css", "./core.js", "./grammar.js", "./icons.js", "./app.js", "./speak.js", "./srs.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./a1.js", "./a2.js", "./b1.js", "./b2.js", "./extra.js", "./orig.js", "./vocab1.js", "./vocab2.js", "./vocab3.js", "./vocab4.js", "./vocab5.js", "./index.html"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(A)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => { const c2 = res.clone(); caches.open(C).then(c => c.put("./index.html", c2)); return res; })
      .catch(() => caches.match("./index.html").then(x => x || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c2 = res.clone(); caches.open(C).then(c => c.put(r, c2)); return res; })));
});
