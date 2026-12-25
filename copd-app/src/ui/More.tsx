import { useRef, useState } from "preact/hooks";
import { canLock, pack, unpack } from "../core/backup";
import { parseTime } from "../core/meds";
import { emptyState, merge } from "../core/state";
import type { Contact, Profile, State } from "../core/types";
import { LANGS } from "../i18n";
import { giveFile, isAppleTab, isWeb } from "../platform";
import { Choice, Field, Page, Row, fmtDay, go, lines, useApp } from "./kit";

export function More() {
  const { t } = useApp();
  return <Page top title={t.tabMore}>
    <Row icon="📋" title={t.plan} sub={t.planSub} onClick={() => go("plan")} />
    <Row icon="📄" title={t.report} sub={t.reportSub} onClick={() => go("report")} />
    <Row icon="💾" title={t.backup} sub={t.backupSub} onClick={() => go("backup")} />
    <Row icon="⏰" title={t.reminders} onClick={() => go("reminders")} />
    <Row icon="🔎" title={t.display} onClick={() => go("display")} />
    <Row icon="ℹ️" title={t.about} onClick={() => go("about")} />
  </Page>;
}
const useProfile = () => {
  const { s, set } = useApp();
  return [s.profile, (x: Partial<Profile>) => set((o) => ({ ...o, profile: { ...o.profile, ...x } }))] as const;
};
/** Every letter is saved as it is typed: there is no Save button to forget. */
export function Plan() {
  const { t } = useApp(), [p, put] = useProfile();
  const [o2, setO2] = useState(p.o2Low ? String(p.o2Low) : ""), n = Number(o2.replace("%", ""));
  const [sos, setSos] = useState(p.emergency);
  const o2ok = o2.trim() === "" || (n >= 70 && n <= 100);
  const who = (k: "careTeam" | "family", a: string, b: string) => <>
    <Field label={a} value={p[k].name} onInput={(name) => put({ [k]: { ...p[k], name } as Contact })} />
    <Field label={b} type="tel" value={p[k].phone} onInput={(phone) => put({ [k]: { ...p[k], phone } as Contact })} /></>;
  return <Page title={t.plan}>
    <Field label={t.name} value={p.name} onInput={(name) => put({ name })} />
    <Field label={t.sosNumber} type="tel" value={sos} hint={t.sosHint} error={/\d/.test(sos) ? "" : t.sosNeed} onInput={(v) => { setSos(v); if (/\d/.test(v)) put({ emergency: v.trim() }); }} />
    {who("careTeam", t.careTeam, t.carePhone)}{who("family", t.family, t.familyPhone)}
    <Field label={t.o2Limit} mode="numeric" value={o2} error={o2ok ? "" : t.o2LimitBad} onInput={(v) => { setO2(v); const x = Number(v.replace("%", "")); if (v.trim() === "") put({ o2Low: undefined }); else if (x >= 70 && x <= 100) put({ o2Low: x }); }} />
    <p>{t.planHint}</p>
    <Field area label={t.planYellow} value={p.planYellow} onInput={(planYellow) => put({ planYellow })} />
    <Field area label={t.planRed} value={p.planRed} onInput={(planRed) => put({ planRed })} />
    <Field area label={t.conditions} value={p.conditions} onInput={(conditions) => put({ conditions })} />
    <Field area label={t.questions} value={p.questions} onInput={(questions) => put({ questions })} />
  </Page>;
}
export function Reminders({ allowed }: { allowed: boolean }) {
  const { t } = useApp(), [p, put] = useProfile();
  const [v, setV] = useState(p.remindAt), ok = v.trim() === "" || parseTime(v) !== null;
  if (isWeb) return <Page title={t.reminders}><p>{t.remindWeb}</p></Page>;
  return <Page title={t.reminders}>
    <Field label={t.remindCheck} value={v} error={ok ? "" : t.timesBad} onInput={(x) => { setV(x); if (x.trim() === "") put({ remindAt: "" }); }} />
    <button class="btn main" disabled={!ok} onClick={() => { const x = v.trim() ? parseTime(v) : ""; if (x !== null) { put({ remindAt: x }); setV(x); } }}>{t.save}</button>
    {p.remindAt && p.remindAt === v && <p role="status">✓ {t.saved}</p>}
    {!allowed && <p class="err" role="alert">{t.remindNo}</p>}
    <p>{t.remindMeds}</p>{window.desktop && <p>{t.remindPc}</p>}
  </Page>;
}
export function Display() {
  const { t } = useApp(), [p, put] = useProfile();
  return <Page title={t.display}>
    <Choice label={t.textSize} value={p.text} options={[[0, t.t0], [1, t.t1], [2, t.t2]]} onPick={(text) => put({ text })} />
    <Choice label={t.theme} value={p.theme} options={[["auto", t.auto], ["light", t.light], ["dark", t.dark]]} onPick={(theme) => put({ theme })} />
    <Choice label={t.language} value={p.lang} options={LANGS.map((l) => [l.id, l.label])} onPick={(lang) => put({ lang })} />
    {t.draftLang && <p class="err">{t.draftLang}</p>}
  </Page>;
}
export function Restore({ password, onDone }: { password: string; onDone: () => void }) {
  const { s, t, set } = useApp(), box = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState(""), [found, setFound] = useState<State | null>(null);
  const has = s.checkins.length + s.meds.length + s.doses.length + s.activities.length > 0;
  const use = (x: State) => { set(() => ({ ...x, profile: { ...x.profile, ready: true } })); setFound(null); setMsg(t.restored); onDone(); };
  const read = async (f: File) => {
    const r = await unpack(await f.text(), password);
    if (!r.ok) return setMsg(t[r.why]);
    setMsg("");
    if (has) setFound(r.state); else use(r.state);
  };
  return <>
    <button class="btn huge" onClick={() => box.current!.click()}>{t.restore}</button>
    <input ref={box} type="file" hidden onChange={(e) => { const i = e.currentTarget, f = i.files?.[0]; if (f) read(f); i.value = ""; }} />
    {found && <section class="card"><p>{t.chooseHow}</p><button class="btn main" onClick={() => use(merge(s, found))}>{t.mergeB}</button>
      <button class="btn del" onClick={() => use(found)}>{t.replaceB}</button><p><small>{t.mergeNote}</small></p></section>}
    {msg && <p role="status"><b>{msg}</b></p>}
  </>;
}
export function Backup() {
  const { s, t, set } = useApp();
  const [pw, setPw] = useState("");
  const make = async () => {
    const at = new Date().toISOString();
    if (await giveFile(`steady-breath-${at.slice(0, 10)}.json`, await pack({ ...s, lastBackup: at }, pw), "application/json")) set((x) => ({ ...x, lastBackup: at }));
  };
  return <Page title={t.backup}><p>{t.backupText}</p>
    {canLock() ? <Field label={t.password} hint={t.passwordHint} value={pw} onInput={setPw} /> : <p>{t.noLock}</p>}
    <button class="btn main huge" onClick={make}>{t.make}</button>
    {s.lastBackup && <p>{t.last}: {fmtDay(s.lastBackup, s.profile.lang)}</p>}
    <Restore password={pw} onDone={() => {}} /><hr />
    <button class="btn del" onClick={() => { if (confirm(t.eraseSure)) { set(() => emptyState(navigator.language)); go("today"); } }}>{t.erase}</button>
  </Page>;
}
export const SOURCES = ["GOLD Pocket Guide 2027 (goldcopd.org)", "American Lung Association, My COPD Action Plan (lung.org)", "NHS, COPD (nhs.uk)", "Cochrane Review: self-management for COPD, 2022"];
export function About() {
  const { t } = useApp();
  return <Page title={t.about}>{lines(t.aboutText).map((x) => <p key={x}>{x}</p>)}<p>{t.notDoctor}</p>{t.draftLang && <p>{t.draftLang}</p>}
    <h2>{t.sources}</h2><ul>{SOURCES.map((x) => <li key={x}>{x}</li>)}</ul><p><small>Steady Breath 0.1.0</small></p></Page>;
}
export function Welcome() {
  const { s, t, set } = useApp(), [p, put] = useProfile();
  const [err, setErr] = useState(false), [restore, setRestore] = useState(false), [pw, setPw] = useState("");
  return <main id="main"><h1>{t.welcome}</h1><p>{t.tagline}</p>
    {isAppleTab && <p class="alarm" role="note">{t.homeScreen}</p>}
    <ul class="promises">{[t.promise1, t.promise2, t.promise3].map((x) => <li key={x}>{x}</li>)}</ul>
    <Choice label={t.language} value={p.lang} options={LANGS.map((l) => [l.id, l.label])} onPick={(lang) => put({ lang })} />
    {t.draftLang && <p class="err">{t.draftLang}</p>}
    <Field label={t.sosNumber} type="tel" hint={t.sosHint} value={p.emergency} error={err ? t.sosNeed : ""} onInput={(emergency) => { put({ emergency }); setErr(false); }} />
    <p>{t.notDoctor}</p>
    <button class="btn main huge" onClick={() => { if (!/\d/.test(s.profile.emergency)) return setErr(true); set((x) => ({ ...x, profile: { ...x.profile, emergency: x.profile.emergency.trim(), ready: true } })); }}>{t.agree}</button>
    {restore ? <section class="card">{canLock() && <Field label={t.password} value={pw} onInput={setPw} />}<Restore password={pw} onDone={() => {}} /></section>
      : <button class="link" onClick={() => setRestore(true)}>{t.haveBackup}</button>}
  </main>;
}
