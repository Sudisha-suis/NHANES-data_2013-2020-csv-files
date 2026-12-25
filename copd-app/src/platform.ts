import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { LocalNotifications } from "@capacitor/local-notifications";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

/** The only file that knows which device we are on. */
export interface Reminder { time: string; body: string }
interface Desktop {
  load(): Promise<string | null>; save(s: string): Promise<void>;
  saveFile(name: string, text: string): Promise<boolean>; print(): Promise<void>;
  remind(title: string, list: Reminder[]): Promise<void>;
}
declare global { interface Window { desktop?: Desktop } }

const KEY = "steady-breath";
const native = Capacitor.isNativePlatform();
const desktop = window.desktop;
export const isPhone = native;
/** Opened as a web page (Safari, Chrome) or from a Home Screen icon. */
export const isWeb = !native && !desktop;
/** An iPhone or iPad browser tab. Its notes are kept apart from those of the Home Screen icon. */
export const isAppleTab = isWeb && "standalone" in navigator && !(navigator as { standalone?: boolean }).standalone && navigator.maxTouchPoints > 0;
/** Keeps a copy of the app on the device, so the web version opens without internet. */
export function keepOffline() {
  if (isWeb && import.meta.env.PROD && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}

export async function load(): Promise<string | null> {
  if (desktop) return desktop.load();
  if (native) return (await Preferences.get({ key: KEY })).value;
  return localStorage.getItem(KEY);
}
// Writes go one after another, so an older version can never land on top of a newer one.
let queue: Promise<unknown> = Promise.resolve();
export function save(text: string): Promise<void> {
  const run = async () => {
    if (desktop) await desktop.save(text);
    else if (native) await Preferences.set({ key: KEY, value: text });
    else localStorage.setItem(KEY, text);
  };
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p;
}

/** Hands a file to the person. Returns false if they cancelled. */
export async function giveFile(name: string, text: string, type: string): Promise<boolean> {
  if (desktop) return desktop.saveFile(name, text);
  if (native) {
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try { await Share.share({ files: [uri], title: name }); return true; } catch { return false; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return true;
}
export const print = () => (desktop ? desktop.print() : Promise.resolve(window.print()));

/** Replaces every reminder. Returns false when the device does not allow notifications. */
export async function setReminders(title: string, list: Reminder[]): Promise<boolean> {
  if (desktop) { await desktop.remind(title, list); return true; }
  if (!native) return true; // The web version cannot remind; the screens say so.
  const old = await LocalNotifications.getPending();
  if (old.notifications.length) await LocalNotifications.cancel({ notifications: old.notifications.map(({ id }) => ({ id })) });
  if (!list.length) return true;
  if ((await LocalNotifications.requestPermissions()).display !== "granted") return false;
  await LocalNotifications.schedule({
    notifications: list.map((r, i) => ({
      id: i + 1, title, body: r.body,
      schedule: { on: { hour: Number(r.time.slice(0, 2)), minute: Number(r.time.slice(3)) }, allowWhileIdle: true },
    })),
  });
  return true;
}

export async function speak(text: string, lang: string): Promise<void> {
  if (native) return TextToSpeech.speak({ text, lang, rate: 0.9 });
  if (!("speechSynthesis" in window)) return;
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = 0.9; u.onend = u.onerror = () => done();
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  });
}
export async function hush() {
  if (native) await TextToSpeech.stop().catch(() => {});
  else if ("speechSynthesis" in window) speechSynthesis.cancel();
}
