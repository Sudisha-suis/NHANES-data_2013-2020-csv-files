import { useState } from "preact/hooks";
import { latestToday, todayResult, type Result } from "../core/assess";
import { active } from "../core/meds";
import { newId } from "../core/state";
import { DANGER, OTHER, type CheckIn } from "../core/types";
import { CallButton, Choice, Field, ICON, Listen, Page, Row, Steps, Tick, go, lines, toLocal, useApp } from "./kit";
import { MedList } from "./Meds";

export function ZoneCard({ r, c }: { r: Result; c?: CheckIn }) {
  const { s, t } = useApp(), p = s.profile, l = r.level;
  const plan = l === "red" ? p.planRed : l === "green" ? "" : p.planYellow;
  const why = r.reasons.map((x) => t[`r_${x}`]);
  const said = [t[`z_${l}`], ...why, ...lines(t[`a_${l}`]), plan && `${t.myPlan}. ${plan}`].filter(Boolean).join(". ");
  return <section class={`zone ${l}`} role={l === "red" || l === "call" ? "alert" : undefined}>
    <h2><span class="badge" aria-hidden="true">{ICON[l]}</span>{t[`z_${l}`]}</h2>
    {why.map((x) => <p key={x}>{x}</p>)}
    {l === "red" && <CallButton big name="" phone={p.emergency} />}
    {(l === "call" || l === "yellow") && (p.careTeam.phone ? <CallButton name={p.careTeam.name} phone={p.careTeam.phone} /> : <p>{t.noPhone}</p>)}
    <h3>{t.doTitle}</h3><Steps text={t[`a_${l}`]} />
    {l !== "green" && <><h3>{t.myPlan}</h3><p class="pre">{plan || t.noPlan}</p></>}
    {l !== "green" && c?.spo2 !== undefined && <p><small>{t.o2Check}</small></p>}
    <Listen text={said} />
  </section>;
}

export function Today() {
  const { s, t } = useApp();
  const c = latestToday(s.checkins), r = todayResult(s.checkins, s.profile);
  const stale = s.checkins.length >= 7 && (!s.lastBackup || Date.now() - Date.parse(s.lastBackup) > 30 * 86_400_000);
  return <Page top title={s.profile.name ? `${t.hello}, ${s.profile.name}` : t.hello}>
    {r && <ZoneCard r={r} c={c} />}
    <button class="btn main huge" onClick={() => go("checkin")}>{r ? t.checkinAgain : t.checkin}{!r && <small>{t.checkinSub}</small>}</button>
    <button class="btn calm huge" onClick={() => go("breathless")}>{t.breathlessNow}<small>{t.breathlessSub}</small></button>
    <h2>{t.medsToday}</h2><MedList />
    {stale && <section class="card"><p>{t.backupNudge}</p><button class="btn" onClick={() => go("backup")}>{t.backupNow}</button></section>}
  </Page>;
}

const blank = (): CheckIn => ({ id: newId(), at: new Date().toISOString(), danger: [], breath: 0, phlegm: 0, colour: 0, cough: 0, reliever: 0, other: [], note: "" });
const flip = <T,>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);

export function CheckInForm({ id }: { id?: string }) {
  const { s, t, set } = useApp();
  const old = id ? s.checkins.find((c) => c.id === id) : undefined;
  const [c, setC] = useState<CheckIn>(() => old ?? blank());
  const [step, setStep] = useState(old ? 2 : 1);
  const [o2, setO2] = useState(old?.spo2 === undefined ? "" : String(old.spo2));
  const [at, setAt] = useState(toLocal(c.at));
  const [err, setErr] = useState<"o2" | "at" | "">("");
  const put = (x: Partial<CheckIn>) => setC({ ...c, ...x });

  const save = () => {
    const n = o2.trim() === "" ? undefined : Number(o2.trim().replace(",", ".").replace("%", ""));
    if (n !== undefined && !(n >= 50 && n <= 100)) return setErr("o2");
    const when = at === toLocal(c.at) ? new Date(c.at) : new Date(at);
    if (Number.isNaN(when.getTime()) || when.getTime() > Date.now() + 60_000) return setErr("at");
    const done = { ...c, spo2: n, at: when.toISOString(), note: c.note.trim() };
    set((x) => ({ ...x, checkins: [...x.checkins.filter((y) => y.id !== c.id), done] }));
    location.replace(old ? "#history" : "#today");
  };
  const danger = <div class="stack">{DANGER.map((d) => <Tick key={d} on={c.danger.includes(d)} label={t[`d_${d}`]} onClick={() => put({ danger: flip(c.danger, d) })} />)}</div>;

  if (step === 1) return <Page title={t.checkin}>
    <h2>{t.dangerQ}</h2>{danger}
    {c.danger.length ? <button class="btn danger huge" onClick={save}>{t.dangerGo}</button>
      : <button class="btn main huge" onClick={() => { setStep(2); scrollTo(0, 0); }}>{t.dangerNone}</button>}
  </Page>;

  const usual = !c.danger.length && !c.breath && !c.phlegm && !c.colour && !c.cough && !c.reliever && !c.other.length;
  const two = (k: "phlegm" | "colour" | "cough" | "reliever", yes: string) =>
    <Choice label={t[`q_${k}`]} value={c[k]} options={[[0, t.asUsual], [1, yes]]} onPick={(v) => put({ [k]: v })} />;
  return <Page title={t.checkin}>
    <h2>{t.usualQ}</h2>
    {usual && !old && <button class="btn main huge" onClick={save}>{t.allUsual}</button>}
    <Choice label={t.q_breath} value={c.breath} options={[[0, t.b0], [1, t.b1], [2, t.b2]]} onPick={(breath) => put({ breath })} />
    {two("phlegm", t.more)}{two("colour", t.changed)}{two("cough", t.more)}{two("reliever", t.more)}
    <h2>{t.q_other}</h2><div class="stack">{OTHER.map((o) => <Tick key={o} on={c.other.includes(o)} label={t[`o_${o}`]} onClick={() => put({ other: flip(c.other, o) })} />)}</div>
    <Field label={t.spo2} value={o2} mode="numeric" onInput={(v) => { setO2(v); setErr(""); }} error={err === "o2" ? t.spo2Bad : ""} />
    <Field label={t.note} value={c.note} area onInput={(note) => put({ note })} />
    <Field label={t.when} type="datetime-local" value={at} onInput={(v) => { setAt(v); setErr(""); }} error={err === "at" ? t.futureBad : ""} />
    {old && <><h2>{t.dangerQ}</h2>{danger}</>}
    <button class="btn main huge" onClick={save}>{t.save}</button>
    {old && <button class="btn del" onClick={() => { if (confirm(t.sureDel)) { set((x) => ({ ...x, checkins: x.checkins.filter((y) => y.id !== c.id) })); location.replace("#history"); } }}>{t.del}</button>}
  </Page>;
}

export function Emergency() {
  const { s, t } = useApp(), p = s.profile;
  return <Page title={t.sosTitle}>
    <CallButton big name="" phone={p.emergency} /><p><small>{t.sosDial}</small></p>
    <section class="card"><h2>{t.sosSay}</h2><p class="say">{t.sosScript}</p>
      <p>{t.sosO2} <b>{p.o2Low ? `${p.o2Low}%` : "—"}</b></p>
      {p.name && <p>{p.name}</p>}{p.conditions && <p class="pre">{p.conditions}</p>}
      {active(s.meds).length > 0 && <p>{t.rMeds}: {active(s.meds).map((m) => [m.name, m.dose].filter(Boolean).join(" ")).join("; ")}</p>}
      <Listen text={t.sosScript} /></section>
    <h2>{t.sosWhen}</h2><ul>{DANGER.map((d) => <li key={d}>{t[`d_${d}`]}</li>)}</ul>
    {[p.family, p.careTeam].filter((c) => c.phone).map((c) => <CallButton key={c.phone} name={c.name} phone={c.phone} />)}
    <Row title={t.breathlessNow} sub={t.breathlessSub} onClick={() => go("breathless")} />
  </Page>;
}
