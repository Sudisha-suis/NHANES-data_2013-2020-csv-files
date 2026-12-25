const PREFIX = "steady-breath-", CACHE = PREFIX + "8f3783330903";
const FILES = ["./","app.webmanifest","assets/index-BNvVAnE1.js","assets/index-JZ3Kfi8_.css","assets/web-CKUZPUrt.js","assets/web-CS-ttrum.js","assets/web-DAlO5OF8.js","assets/web-DWNt7cwS.js","assets/web-DgF7Wfzi.js","icon-180.png","icon-512.png","icon.svg"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))));
// Only our own old copies are removed: other sites can share this address.
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
