import { useEffect, useState } from "preact/hooks";
import { todayResult } from "../core/assess";
import { newId } from "../core/state";
import { CallButton, Choice, Field, Listen, Page, Row, Steps, go, lines, useApp } from "./kit";

export function Help() {
  const { t } = useApp();
  return <Page top title={t.helpTitle}>
    <button class="btn calm huge" onClick={() => go("breathless")}>{t.breathlessNow}<small>{t.breathlessSub}</small></button>
    <Row icon="💨" title={t.inhalers} sub={t.inhalersSub} onClick={() => go("inhalers")} />
    <Row icon="🪑" title={t.move} sub={t.moveSub} onClick={() => go("move")} />
  </Page>;
}
function Pacer() {
  const { t } = useApp();
  const [n, setN] = useState(-1); // second within a 6-second breath; -1 = not started
  useEffect(() => {
    if (n < 0) return;
    const id = setTimeout(() => setN((n + 1) % 6), 1000);
    return () => clearTimeout(id);
  }, [n]);
  const out = n >= 2;
  return <section class="pacer">
    <div class={`ball ${n < 0 ? "" : out ? "out" : "in"}`} aria-hidden="true">{n < 0 ? "" : out ? 6 - n : 2 - n}</div>
    <p class="say">{n < 0 ? t.pacerHint : out ? t.pacerOut : t.pacerIn}</p>
    <button class="btn main" onClick={() => setN(n < 0 ? 0 : -1)}>{n < 0 ? t.pacerStart : t.stop}</button>
  </section>;
}
export function Breathless() {
  const { s, t } = useApp();
  return <Page title={t.breathlessNow}>
    <Pacer /><h2>{t.posTitle}</h2><Steps text={t.posSteps} />
    <section class="zone red"><p>{t.breathlessWarn}</p><CallButton big name="" phone={s.profile.emergency} /></section>
    <Listen text={[t.pacerIn, t.pacerOut, ...lines(t.posSteps), t.breathlessWarn].join(". ")} />
    <button class="btn huge" onClick={() => go("today")}>{t.better}</button>
  </Page>;
}
const KINDS = ["mdi", "spacer", "dpi", "smi", "neb"] as const;
export function Inhalers() {
  const { t } = useApp();
  return <Page title={t.inhalers}><p>{t.inhalerNote}</p>{KINDS.map((k) =>
    <details class="card" key={k}><summary><b>{t[`i_${k}`]}</b></summary><Steps text={t[`is_${k}`]} /><Listen text={lines(t[`is_${k}`]).join(". ")} /></details>)}</Page>;
}
export function Move() {
  const { s, t, set } = useApp(), r = todayResult(s.checkins, s.profile);
  const [min, setMin] = useState(""), [effort, setEffort] = useState<0 | 1 | 2>(1), [bad, setBad] = useState(false);
  if (!r) return <Page title={t.move}><p>{t.moveAskFirst}</p><button class="btn main huge" onClick={() => go("checkin")}>{t.checkin}</button></Page>;
  if (r.level === "call" || r.level === "red") return <Page title={t.move}><section class={`zone ${r.level}`}><p>{t.moveRest}</p><button class="btn" onClick={() => go("today")}>{t.tabToday}</button></section></Page>;
  const save = () => {
    const minutes = Number(min);
    if (!(Number.isInteger(minutes) && minutes >= 1 && minutes <= 600)) return setBad(true);
    set((x) => ({ ...x, activities: [...x.activities, { id: newId(), at: new Date().toISOString(), minutes, effort }] }));
    location.replace("#history");
  };
  const each = t.moveEach.replace("{n}", r.level === "green" ? "60" : "20");
  return <Page title={t.move}>
    {r.level === "yellow" && <section class="zone yellow"><p>{t.moveYellow}</p></section>}
    <p>{t.moveSafe}</p><p>{each}</p><Steps text={t.moves} /><Listen text={[t.moveSafe, each, ...lines(t.moves)].join(". ")} />
    <h2>{t.moveLog}</h2>
    <Field label={t.minutes} value={min} mode="numeric" onInput={(v) => { setMin(v); setBad(false); }} error={bad ? t.minutesBad : ""} />
    <Choice label={t.effort} value={effort} options={[[0, t.e0], [1, t.e1], [2, t.e2]]} onPick={setEffort} />
    <button class="btn main huge" onClick={save}>{t.save}</button>
  </Page>;
}
