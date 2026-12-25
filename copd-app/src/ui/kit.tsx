import { createContext, type ComponentChildren } from "preact";
import { useContext, useEffect, useState } from "preact/hooks";
import type { Lang, Level, State } from "../core/types";
import { LOCALE, strings, type Strings } from "../i18n";
import { hush, speak } from "../platform";

export interface Ctx { s: State; t: Strings; set: (f: (s: State) => State) => void }
export const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);
export const go = (r: string) => { location.hash = r; };
export const back = () => history.back();

export const lines = (x: string) => x.split("\n");
export const locale = (l: Lang) => LOCALE[l];
export const fmtTime = (iso: string, l: Lang) => new Date(iso).toLocaleTimeString(locale(l), { hour: "numeric", minute: "2-digit" });
export const fmtDay = (iso: string, l: Lang) => new Date(iso).toLocaleDateString(locale(l), { weekday: "short", day: "numeric", month: "short" });
/** Local "YYYY-MM-DDTHH:MM", as the date-time box needs. */
export const toLocal = (iso: string) => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); };

export const ICON: Record<Level, string> = { green: "✓", yellow: "!", call: "☎", red: "✚" };

export function Page({ title, children, top }: { title: string; children: ComponentChildren; top?: boolean }) {
  const { t } = useApp();
  return <main id="main" tabIndex={-1}>
    {!top && <button class="link" onClick={back}>‹ {t.back}</button>}
    <h1>{title}</h1>{children}
  </main>;
}
export function Row({ title, sub, icon, onClick }: { title: string; sub?: string; icon?: string; onClick: () => void }) {
  return <button class="row" onClick={onClick}>{icon && <span class="ico" aria-hidden="true">{icon}</span>}<span class="grow"><b>{title}</b>{sub && <small>{sub}</small>}</span><span aria-hidden="true">›</span></button>;
}
export function Steps({ text }: { text: string }) { return <ol>{lines(text).map((x) => <li key={x}>{x}</li>)}</ol>; }

export function Choice<T extends string | number>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return <fieldset><legend>{label}</legend><div class="choices">{options.map(([v, l]) =>
    <button type="button" key={v} aria-pressed={v === value} class={v === value ? "on" : ""} onClick={() => onPick(v)}>{l}</button>)}</div></fieldset>;
}
export function Tick({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return <button type="button" role="checkbox" aria-checked={on} class={`tick ${on ? "on" : ""}`} onClick={onClick}><span class="box" aria-hidden="true">{on ? "✓" : ""}</span>{label}</button>;
}
export function Field({ label, value, onInput, type = "text", area, hint, error, mode }: { label: string; value: string; onInput: (v: string) => void; type?: "text" | "tel" | "datetime-local"; area?: boolean; hint?: string; error?: string; mode?: "numeric" | "tel" }) {
  const p = { value, "aria-invalid": !!error, onInput: (e: Event) => onInput((e.currentTarget as HTMLInputElement).value) };
  return <label class="field"><span>{label}</span>{area ? <textarea rows={4} {...p} /> : <input {...({ type, inputMode: mode, autocomplete: "off", ...p } as object)} />}
    {hint && <small>{hint}</small>}{error && <small class="err" role="alert">{error}</small>}</label>;
}
export function Listen({ text }: { text: string }) {
  const { s, t } = useApp();
  const [on, setOn] = useState(false);
  useEffect(() => () => { hush(); }, []);
  return <button class="link" onClick={() => {
    if (on) { hush(); setOn(false); return; }
    setOn(true);
    speak(text, { en: "en-US", es: "es-ES", hi: "hi-IN" }[s.profile.lang]).catch(() => {}).finally(() => setOn(false));
  }}><span aria-hidden="true">{on ? "■" : "🔊"}</span> {on ? t.stop : t.listen}</button>;
}
export const CallButton = ({ name, phone, big }: { name: string; phone: string; big?: boolean }) => {
  const { t } = useApp();
  return <a class={`btn ${big ? "danger huge" : "main"}`} href={`tel:${phone.replace(/[^\d+*#]/g, "")}`}>{t.call} {name} <b>{phone}</b></a>;
};
export { strings };
