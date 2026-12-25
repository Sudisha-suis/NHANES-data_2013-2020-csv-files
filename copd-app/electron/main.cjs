const { app, BrowserWindow, Notification, dialog, ipcMain, net, protocol, session, shell } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const DIST = path.join(__dirname, "..", "dist");
const file = () => path.join(app.getPath("userData"), "diary.json");
let win, reminders = [], title = "", lastMinute = "";

// A private, secure address for the app's own files. Nothing is loaded from the internet.
protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.setAppUserModelId("org.steadybreath.app"); // needed for Windows notifications

function handle(name, fn) {
  ipcMain.handle(name, (e, ...a) => {
    if (!e.senderFrame || !e.senderFrame.url.startsWith("app://steady/")) throw new Error("blocked");
    return fn(...a);
  });
}
handle("load", async () => {
  try { return await fs.readFile(file(), "utf8"); }
  catch (e) { if (e.code === "ENOENT") return null; throw e; }
});
// Write to a new file, then swap: a power cut can never leave half a diary.
handle("save", async (text) => {
  const tmp = file() + ".tmp";
  const h = await fs.open(tmp, "w");
  try { await h.writeFile(text, "utf8"); await h.sync(); } finally { await h.close(); }
  await fs.rename(tmp, file());
});
handle("saveFile", async (name, text) => {
  const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath("documents"), path.basename(name)) });
  if (r.canceled || !r.filePath) return false;
  await fs.writeFile(r.filePath, text, "utf8");
  return true;
});
handle("print", () => new Promise((done) => win.webContents.print({}, () => done())));
handle("remind", (t, list) => {
  title = t;
  reminders = Array.isArray(list) ? list.filter((r) => /^\d\d:\d\d$/.test(r.time)).map((r) => ({ time: r.time, body: String(r.body) })) : [];
});
function tick() {
  const d = new Date(), now = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  if (now === lastMinute) return;
  lastMinute = now;
  for (const r of reminders) if (r.time === now) {
    const n = new Notification({ title, body: r.body });
    n.on("click", () => { if (win) { win.restore(); win.focus(); } });
    n.show();
  }
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    protocol.handle("app", (req) => {
      const p = path.normalize(path.join(DIST, decodeURIComponent(new URL(req.url).pathname)));
      if (p !== DIST && !p.startsWith(DIST + path.sep)) return new Response("", { status: 403 });
      return net.fetch(pathToFileURL(p).toString());
    });
    session.defaultSession.setPermissionRequestHandler((_w, _p, cb) => cb(false));
    win = new BrowserWindow({
      width: 1000, height: 860, minWidth: 360, minHeight: 500, title: "Steady Breath", autoHideMenuBar: true,
      icon: path.join(__dirname, "..", "build", "icon.png"),
      webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, sandbox: true, nodeIntegration: false },
    });
    win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    win.webContents.on("will-navigate", (e, url) => {
      if (url.startsWith("app://steady/")) return;
      e.preventDefault();
      if (url.startsWith("tel:")) shell.openExternal(url);
    });
    win.on("closed", () => { win = null; });
    win.loadURL("app://steady/index.html");
    setInterval(tick, 5000);
  });
  app.on("window-all-closed", () => app.quit());
}
