const CACHE = "najm-calc-v10";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// فتح فوري من الذاكرة. التحديث الصامت للصفحة فقط، وبقية الملفات من الذاكرة مباشرة
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(hit => {
    if (r.mode === "navigate") {
      const net = fetch("./index.html", {cache: "no-cache"}).then(res => { if (res.ok) return caches.open(CACHE).then(c => c.put("./index.html", res)); }).catch(() => {});
      e.waitUntil(net);
    }
    return hit || fetch(r);
  }));
});
