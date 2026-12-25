import { useMemo, useState } from "preact/hooks";
import { assess, lastDays, worstByDay } from "../core/assess";
import { relieverPerDay } from "../core/meds";
import { reportHtml, signs } from "../core/report";
import type { Level } from "../core/types";
import { giveFile, isPhone, print } from "../platform";
import { Choice, Field, ICON, Page, Row, fmtDay, fmtTime, go, locale, toLocal, useApp } from "./kit";

const LEVELS: Level[] = ["green", "yellow", "call", "red"];
const noon = (day: string) => `${day}T12:00:00`;

function Weeks() {
  const { s, t } = useApp(), l = s.profile.lang, zones = worstByDay(s.checkins, s.profile);
  const [pick, setPick] = useState("");
  const say = (d: string) => { const z = zones.get(d); return `${fmtDay(noon(d), l)}: ${z ? `${t[`zs_${z}`]}. ${t[`z_${z}`]}` : t.noCheck}`; };
  return <section class="card"><h2>{t.days28}</h2>
    <div class="weeks">{lastDays(28).map((d) => { const z = zones.get(d);
      return <button key={d} class={`cell ${z ?? "none"}`} aria-label={say(d)} title={say(d)} onClick={() => setPick(d)}><small>{Number(d.slice(8))}</small><span aria-hidden="true">{z ? ICON[z] : "·"}</span></button>; })}</div>
    <p aria-live="polite" class="tip">{pick ? say(pick) : ""}</p>
    <ul class="legend">{LEVELS.map((z) => <li key={z}><span class={`key ${z}`} aria-hidden="true">{ICON[z]}</span>{t[`zs_${z}`]}: {t[`z_${z}`]}</li>)}</ul></section>;
}
function Puffs() {
  const { s, t } = useApp(), l = s.profile.lang, days = lastDays(14), v = relieverPerDay(s, days);
  const [pick, setPick] = useState(-1);
  if (!s.meds.some((m) => m.kind === "reliever")) return null;
  const max = Math.max(4, ...v), top = v.lastIndexOf(Math.max(...v));
  const say = (i: number) => `${fmtDay(noon(days[i]!), l)}: ${v[i]} ${t.puffs}`;
  return <section class="card"><h2>{t.relieverChart}</h2>
    <div class="bars">{v.map((n, i) => <button key={days[i]} class="col" aria-label={say(i)} title={say(i)} onClick={() => setPick(i)}>
      <span class="plot"><span class="num">{n && (i === top || i === pick) ? n : ""}</span><span class="bar" style={{ height: `${(n / max) * 80}%` }} /></span><small>{i % 3 === 1 ? Number(days[i]!.slice(8)) : "\u00a0"}</small></button>)}</div>
    <p aria-live="polite" class="tip">{pick >= 0 ? say(pick) : ""}</p></section>;
}
export function History() {
  const { s, t } = useApp(), l = s.profile.lang;
  const [n, setN] = useState(20);
  const all = useMemo(() => [
    ...s.checkins.map((c) => { const z = assess(c, s.profile, s.checkins).level; return { at: c.at, to: `checkin/${c.id}`, icon: ICON[z], cls: z as string, title: t[`z_${z}`], sub: [signs(c, t), c.note].filter(Boolean).join(" · ") }; }),
    ...s.doses.map((d) => { const m = s.meds.find((x) => x.id === d.medId); return { at: d.at, to: `dose/${d.id}`, icon: "💊", cls: "", title: m?.name ?? t.oldMed, sub: m?.kind === "daily" ? "" : `${d.puffs} ${t.puffs}` }; }),
    ...s.activities.map((a) => ({ at: a.at, to: `act/${a.id}`, icon: "🪑", cls: "", title: t.activity, sub: `${a.minutes} ${t.min} · ${t[`e${a.effort}`]}` })),
  ].sort((a, b) => b.at.localeCompare(a.at)), [s, t]);
  return <Page top title={t.tabHistory}>
    <Row icon="📄" title={t.report} sub={t.reportSub} onClick={() => go("report")} />
    <Weeks /><Puffs />
    <h2>{t.entries}</h2>{all.length ? <p>{t.entriesHint}</p> : <p>{t.noEntries}</p>}
    <div class="stack">{all.slice(0, n).map((e) => <button class="row" key={e.to} onClick={() => go(e.to)}>
      <span class={`key ${e.cls}`} aria-hidden="true">{e.icon}</span><span class="grow"><b>{e.title}</b><small>{fmtDay(e.at, l)}, {fmtTime(e.at, l)}{e.sub && ` · ${e.sub}`}</small></span><span aria-hidden="true">›</span></button>)}</div>
    {all.length > n && <button class="btn" onClick={() => setN(n + 50)}>{t.showMore}</button>}
  </Page>;
}
/** Fix or remove one dose or one exercise. */
export function EntryForm({ kind, id }: { kind: "doses" | "activities"; id?: string }) {
  const { s, t, set } = useApp();
  const old = kind === "doses" ? s.doses.find((d) => d.id === id) : s.activities.find((a) => a.id === id);
  const [at, setAt] = useState(old ? toLocal(old.at) : ""), [n, setN] = useState(old ? String("puffs" in old ? old.puffs : old.minutes) : "");
  const [effort, setEffort] = useState<0 | 1 | 2>(old && "effort" in old ? old.effort : 1), [err, setErr] = useState("");
  if (!old) return <Page title={t.entries}><p>{t.noEntries}</p></Page>;
  const med = "medId" in old ? s.meds.find((m) => m.id === old.medId) : undefined;
  const store = (next: typeof old | null) => {
    const f = <T extends { id: string }>(a: T[]) => a.flatMap((x) => (x.id === old.id ? (next ? [next as unknown as T] : []) : [x]));
    set((x) => (kind === "doses" ? { ...x, doses: f(x.doses) } : { ...x, activities: f(x.activities) }));
    history.back();
  };
  const save = () => {
    const num = Number(n), when = at === toLocal(old.at) ? new Date(old.at) : new Date(at), max = kind === "doses" ? 50 : 600;
    if (!(Number.isInteger(num) && num >= 1 && num <= max)) return setErr("n");
    if (Number.isNaN(when.getTime()) || when.getTime() > Date.now() + 60_000) return setErr("at");
    store("puffs" in old ? { ...old, at: when.toISOString(), puffs: num } : { ...old, at: when.toISOString(), minutes: num, effort });
  };
  return <Page title={kind === "doses" ? med?.name ?? t.oldMed : t.activity}>
    {med?.kind !== "daily" && <Field label={kind === "doses" ? t.puffs : t.minutes} value={n} mode="numeric" onInput={(v) => { setN(v); setErr(""); }} error={err === "n" ? (kind === "doses" ? t.countBad : t.minutesBad) : ""} />}
    {kind === "activities" && <Choice label={t.effort} value={effort} options={[[0, t.e0], [1, t.e1], [2, t.e2]]} onPick={setEffort} />}
    <Field label={t.when} type="datetime-local" value={at} onInput={(v) => { setAt(v); setErr(""); }} error={err === "at" ? t.futureBad : ""} />
    <button class="btn main huge" onClick={save}>{t.save}</button>
    <button class="btn del" onClick={() => { if (confirm(t.sureDel)) store(null); }}>{t.del}</button>
  </Page>;
}
export function Report() {
  const { s, t } = useApp(), r = reportHtml(s, t, locale(s.profile.lang));
  return <Page title={t.report}>
    <div class="noprint choices"><button class="btn main" onClick={() => giveFile("copd-report.html", r.full, "text/html")}>{t.share}</button>
      {!isPhone && <button class="btn" onClick={() => print()}>{t.print}</button>}</div>
    {/* Every value inside is escaped in core/report.ts */}
    <article class="paper" dangerouslySetInnerHTML={{ __html: r.body }} />
  </Page>;
}
