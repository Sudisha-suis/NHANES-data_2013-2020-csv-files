// Walks through the real app in Chromium. Run: npm run build && node scripts/e2e.cjs [folder for screenshots]
const { chromium, devices } = require("playwright"); const assert = require("assert"); const http = require("http"); const fs = require("fs"); const path = require("path");
const out = process.argv[2]; const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = http.createServer((q, r) => { const f = path.join("dist", q.url === "/" ? "index.html" : q.url.split("?")[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "text/plain" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => server.listen(0, r)); const url = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch(), problems = [];
  const open = async (opts = {}) => { const c = await b.newContext({ ...devices["Pixel 7"], locale: "en-US", ...opts }); const p = await c.newPage(); p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => problems.push(String(e))); p.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); }); p.on("request", (q) => { if (!q.url().startsWith(url) && !/^(blob|data):/.test(q.url())) problems.push("outside request " + q.url()); }); p.on("dialog", (d) => d.accept()); await p.goto(url); return p; };
  const shot = async (p, n) => out && p.screenshot({ path: path.join(out, n + ".png"), fullPage: true });
  const tap = (p, name, exact = false) => p.getByRole("button", { name, exact }).first().click();
  const wide = async (p, where) => { const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(o <= 0, `${where} is ${o}px too wide`); };
  const p = await open();
  assert.equal(await p.getByLabel(/Emergency number/).inputValue(), "911"); await shot(p, "01-welcome"); await tap(p, "I understand");
  // usual day: two taps after opening the check-in
  await tap(p, "Daily check-in"); await shot(p, "02-danger"); await tap(p, "None of these"); await shot(p, "03-usual"); await tap(p, "Everything is as usual");
  await p.getByRole("heading", { name: "Your usual day" }).waitFor();
  // plan is saved without a save button, and survives a restart
  await p.goto(url + "#plan"); await p.getByLabel("Care team phone").fill("555 0100"); await p.getByLabel("Care team name").fill("Dr Lee"); await p.getByLabel("My name").fill("Sam"); await p.getByLabel(/yellow or orange/).fill("Call the clinic nurse."); await p.getByLabel(/lowest oxygen/).fill("90"); await p.reload(); assert.equal(await p.getByLabel(/yellow or orange/).inputValue(), "Call the clinic nurse.");
  await p.getByLabel(/lowest oxygen/).fill("9"); await p.getByText("from 70 to 100").waitFor(); await shot(p, "04-plan");
  // medicines
  await tap(p, "Medicines"); await tap(p, "Add a medicine"); await tap(p, "Save", true); await p.getByText("Please type a name").waitFor();
  await p.getByLabel(/^Name/).fill("Daily inhaler"); await p.getByLabel(/^Times/).fill("8, 20:30"); await tap(p, "Save", true); await p.getByText("08:00 · 20:30").waitFor();
  await tap(p, "Add a medicine"); await p.getByLabel(/^Name/).fill("Blue inhaler"); await tap(p, "Reliever, only"); await p.getByLabel(/Doses left/).fill("24"); await tap(p, "Save", true);
  await tap(p, "I took it"); await tap(p, "2 puffs"); await tap(p, "2 puffs"); await p.getByText("20 doses left. Running low").waitFor(); await shot(p, "05-medicines");
  // worse later the same day
  await tap(p, "Today"); await tap(p, "Check in again"); await tap(p, "None of these"); await tap(p, "Much worse"); await p.getByLabel(/Oxygen level/).fill("300"); await tap(p, "Save", true); await p.getByText("from 50 to 100").waitFor(); await p.getByLabel(/Oxygen level/).fill("89"); await tap(p, "Save", true);
  await p.getByRole("heading", { name: "Get emergency help now" }).waitFor(); assert.equal(await p.locator(".zone.red a").getAttribute("href"), "tel:911"); await shot(p, "06-red");
  await p.goto(url + "#move"); await p.getByText("a day to rest").waitFor();
  await tap(p, "Emergency"); await p.getByText("90%").waitFor(); await shot(p, "07-emergency");
  await p.goto(url + "#breathless"); await tap(p, "Start"); await p.getByText("Breathe out slowly").first().waitFor(); await shot(p, "08-breathless");
  // edit and delete any entry
  await tap(p, "History"); await shot(p, "09-history"); await p.locator(".stack .row", { hasText: "Get emergency" }).click(); await tap(p, "A bit worse"); await p.getByLabel(/Oxygen level/).fill("95"); await tap(p, "Save", true); await p.locator(".stack .row", { hasText: "Not your usual day" }).waitFor();
  await p.locator(".stack .row", { hasText: "Blue inhaler" }).first().click(); await tap(p, "Delete", true); assert.equal(await p.locator(".stack .row", { hasText: "Blue inhaler" }).count(), 1);
  await tap(p, "Medicines"); await p.getByText("22 doses left").waitFor();
  // exercise is now allowed, in small amounts
  await p.goto(url + "#move"); await p.getByText("up to 20 seconds").waitFor(); await p.getByLabel("Minutes").fill("5"); await tap(p, "Save", true); await p.getByText("5 min").waitFor();
  await tap(p, "Report for my doctor"); await p.getByText("COPD diary summary").waitFor(); await shot(p, "10-report");
  // locked backup, opened on a second, empty device
  await p.goto(url + "#backup"); await p.getByLabel("Password").fill("pw"); const d = p.waitForEvent("download"); await tap(p, "Make a backup file"); const file = await (await d).path(); assert(!fs.readFileSync(file, "utf8").includes("Dr Lee"));
  const q = await open({ viewport: { width: 1100, height: 850 }, isMobile: false }); await tap(q, "I have a backup"); await q.locator("input[type=file]").setInputFiles(file); await q.getByText("has a password").waitFor(); await q.getByLabel("Password").fill("pw"); await q.locator("input[type=file]").setInputFiles(file); await q.getByText("Hello, Sam").waitFor(); await shot(q, "11-second-device");
  // every screen, language and text size must fit a small phone
  await p.setViewportSize({ width: 320, height: 640 });
  for (const lang of [["English"], ["Español"], ["हिन्दी"]]) { await p.goto(url + "#display"); await tap(p, lang[0]); await p.locator("fieldset").first().getByRole("button").nth(2).click();
    for (const r of ["today", "checkin", "meds", "med", "help", "breathless", "inhalers", "move", "history", "report", "more", "plan", "backup", "reminders", "display", "about", "sos"]) { await p.goto(url + "#" + r); await p.waitForTimeout(40); await wide(p, `${lang} ${r}`); if (r === "today") await shot(p, "12-" + lang[0]); } }
  await p.goto(url + "#display"); await p.locator("fieldset").nth(1).getByRole("button").nth(2).click(); await p.goto(url + "#history"); await shot(p, "13-dark");
  assert.deepEqual(problems, []); await b.close(); server.close(); console.log("All app checks passed");
})().catch((e) => { console.error(e); process.exit(1); });
