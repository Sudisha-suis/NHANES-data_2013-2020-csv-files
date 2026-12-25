import { useState } from "preact/hooks";
import { dayKey } from "../core/assess";
import { active, dosesLeft, dosesOn, parseTime } from "../core/meds";
import { newId } from "../core/state";
import type { Med } from "../core/types";
import { isWeb } from "../platform";
import { Choice, Field, Page, fmtTime, go, useApp } from "./kit";

export function MedList({ manage }: { manage?: boolean }) {
  const { s, t, set } = useApp(), day = dayKey(new Date());
  const log = (m: Med, puffs: number) => set((x) => ({ ...x, doses: [...x.doses, { id: newId(), medId: m.id, at: new Date().toISOString(), puffs }] }));
  const meds = active(s.meds);
  if (!meds.length) return <><p>{t.noMeds}</p>{!manage && <button class="btn" onClick={() => go("med")}>+ {t.addMed}</button>}</>;
  return <div class="stack">{meds.map((m) => {
    const today = dosesOn(m, s.doses, day), left = dosesLeft(m, s.doses);
    const done = m.kind === "daily" && today.length >= Math.max(1, m.times.length);
    return <section class="card med" key={m.id}>
      <div class="between"><span><b>{m.name}</b>{m.dose && <small>{m.dose}</small>}{m.times.length > 0 && <small>{m.times.join(" · ")}</small>}</span>
        {manage && <button class="btn" onClick={() => go(`med/${m.id}`)}>{t.edit}</button>}</div>
      {m.kind === "daily"
        ? <button class={`btn ${done ? "" : "main"}`} onClick={() => log(m, 1)}>{done ? `✓ ${t.takenAt} (${t.today}). +1` : t.taken}</button>
        : <div class="choices"><span>{t.logPuffs} ({t.puffs}):</span>{[1, 2, 4].map((n) => <button key={n} aria-label={`${n} ${t.puffs}`} onClick={() => log(m, n)}>{n}</button>)}</div>}
      {today.map((d) => <button class="link" key={d.id} onClick={() => go(`dose/${d.id}`)}>✓ {fmtTime(d.at, s.profile.lang)}{m.kind === "reliever" ? ` · ${d.puffs} ${t.puffs}` : ""} ({t.edit})</button>)}
      {left !== undefined && <p class={left <= 20 ? "err" : ""}><small>{t.left.replace("{n}", String(left))}{left <= 20 ? `. ${t.low}` : ""}</small></p>}
    </section>;
  })}</div>;
}
export function Meds() {
  const { t } = useApp();
  return <Page top title={t.tabMeds}><MedList manage /><button class="btn main huge" onClick={() => go("med")}>+ {t.addMed}</button></Page>;
}
export function MedForm({ id }: { id?: string }) {
  const { s, t, set } = useApp(), old = s.meds.find((m) => m.id === id);
  const shown = old ? dosesLeft(old, s.doses) : undefined;
  const [m, setM] = useState<Med>(() => old ?? { id: newId(), name: "", dose: "", kind: "daily", times: [] });
  const [times, setTimes] = useState(m.times.join(", ")), [count, setCount] = useState(shown === undefined ? "" : String(shown));
  const [err, setErr] = useState<"name" | "times" | "count" | "">("");
  const save = () => {
    if (!m.name.trim()) return setErr("name");
    const list = m.kind === "daily" ? times.split(/[,;]+/).filter((x) => x.trim()).map(parseTime) : [];
    if (list.includes(null)) return setErr("times");
    const n = count.trim() === "" ? undefined : Number(count);
    if (n !== undefined && !(Number.isInteger(n) && n >= 0 && n <= 9999)) return setErr("count");
    const next: Med = { ...m, name: m.name.trim(), dose: m.dose.trim(), times: [...new Set(list as string[])].sort() };
    // Only restart the counter when the person really changed the number.
    if (n !== shown) { next.count = n; next.countAt = n === undefined ? undefined : new Date().toISOString(); }
    set((x) => ({ ...x, meds: old ? x.meds.map((y) => (y.id === m.id ? next : y)) : [...x.meds, next] }));
    back();
  };
  const back = () => location.replace("#meds");
  return <Page title={old ? t.edit : t.addMed}>
    <Field label={t.medName} value={m.name} onInput={(name) => { setM({ ...m, name }); setErr(""); }} error={err === "name" ? t.medNeed : ""} />
    <Field label={t.medDose} value={m.dose} onInput={(dose) => setM({ ...m, dose })} />
    <Choice label={t.medKind} value={m.kind} options={[["daily", t.daily], ["reliever", t.relieverK]]} onPick={(kind) => setM({ ...m, kind })} />
    {m.kind === "daily" && <Field label={t.medTimes} value={times} onInput={(v) => { setTimes(v); setErr(""); }} error={err === "times" ? t.timesBad : ""} />}
    {isWeb && m.kind === "daily" && <p>{t.remindWeb}</p>}
    <Field label={t.medCount} value={count} mode="numeric" onInput={(v) => { setCount(v); setErr(""); }} error={err === "count" ? t.countBad : ""} />
    <button class="btn main huge" onClick={save}>{t.save}</button>
    {old && <button class="btn del" onClick={() => { if (confirm(t.medDelNote)) { set((x) => ({ ...x, meds: x.meds.map((y) => (y.id === m.id ? { ...y, gone: true } : y)) })); back(); } }}>{t.del}</button>}
  </Page>;
}
