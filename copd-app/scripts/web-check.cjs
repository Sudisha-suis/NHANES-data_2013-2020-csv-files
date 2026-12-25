// Opens the published copy (/docs) as an iPhone would, stops the server, and checks the app still opens. Run: npm run web && node scripts/web-check.cjs [folder]
const { chromium, devices } = require("playwright"); const assert = require("assert"); const http = require("http"); const fs = require("fs"); const path = require("path");
const BASE = "/some-repository/", out = process.argv[2], TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const server = http.createServer((q, r) => { const u = q.url.split("?")[0], f = path.join("../docs", u.slice(BASE.length) || "index.html"); if (!u.startsWith(BASE) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "text/plain" }).end(fs.readFileSync(f)); });
(async () => {
  await new Promise((r) => server.listen(0, r)); const url = `http://localhost:${server.address().port}${BASE}`;
  const b = await chromium.launch(), c = await b.newContext({ ...devices["iPhone 15"], locale: "en-US" }), problems = [];
  await c.addInitScript(() => Object.defineProperty(navigator, "standalone", { get: () => !!localStorage.getItem("test-icon"), configurable: true }));
  const p = await c.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => problems.push(String(e))); p.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  p.on("response", (r) => r.status() >= 400 && problems.push(r.url()));
  await p.goto(url); await p.getByText("Add to Home Screen").waitFor(); if (out) await p.screenshot({ path: path.join(out, "web-tab.png") });
  await p.evaluate(() => localStorage.setItem("test-icon", "1")); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload();
  await p.getByRole("button", { name: "I understand" }).waitFor(); assert.equal(await p.getByText("Add to Home Screen").count(), 0);
  await p.getByRole("button", { name: "I understand" }).click(); await p.goto(url + "#med"); await p.getByText("Reminders do not work in the web version").waitFor();
  await p.getByLabel(/^Name/).fill("Daily inhaler"); await p.getByLabel(/^Times/).fill("8"); await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("08:00").waitFor();
  await p.close(); server.closeAllConnections(); await new Promise((r) => server.close(r)); // no internet from here on
  const q = await c.newPage(); q.setDefaultTimeout(8000); q.on("pageerror", (e) => problems.push(String(e)));
  await q.goto(url + "#meds"); await q.getByText("Daily inhaler").waitFor(); if (out) await q.screenshot({ path: path.join(out, "web-offline.png") });
  assert.deepEqual(problems, []); await b.close(); console.log("Web version works offline and keeps its notes");
})().catch((e) => { console.error(e); process.exit(1); });
