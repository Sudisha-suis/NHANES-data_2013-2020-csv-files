import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";

/** Writes dist/sw.js: saves every file of this build, so the web version works without internet. */
const offline = (): Plugin => ({
  name: "offline", apply: "build",
  closeBundle() {
    const files = (readdirSync("dist", { recursive: true, withFileTypes: true }))
      .filter((f) => f.isFile() && f.name !== "sw.js").map((f) => join(f.parentPath, f.name).slice(5).replaceAll("\\", "/")).sort();
    const hash = createHash("sha256");
    for (const f of files) hash.update(f).update(readFileSync(join("dist", f)));
    writeFileSync("dist/sw.js", `const PREFIX = "steady-breath-", CACHE = PREFIX + "${hash.digest("hex").slice(0, 12)}";
const FILES = ${JSON.stringify(["./", ...files.filter((f) => f !== "index.html")])};
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))));
// Only our own old copies are removed: other sites can share this address.
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
`);
  },
});
export default defineConfig({
  base: "./",
  plugins: [offline()],
  oxc: { jsx: { runtime: "automatic", importSource: "preact" } },
  build: { target: "es2022", assetsInlineLimit: 0 },
});
