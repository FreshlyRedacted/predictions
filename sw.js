const C = "picklab-v3";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(["./", "assets/logo.png", "assets/icon.png"]))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;      // live scores etc. go straight out
  const p = u.pathname;
  if (!(p === "/" || p === "/index.html" || p === "/weekly.json" || p.startsWith("/assets/") || p.startsWith("/games/") || p.endsWith(".webmanifest"))) return;
  const key = u.origin + p;                                                     // one entry per file, whatever the query
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, k))); }
    return r;
  }).catch(() => caches.match(key).then(r => r || caches.match("./"))));
});
