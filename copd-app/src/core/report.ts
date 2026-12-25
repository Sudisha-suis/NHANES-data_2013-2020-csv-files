import { assess, dayKey, lastDays, worstByDay } from "./assess";
import { active, relieverPerDay } from "./meds";
import type { Level, State } from "./types";
import type { Strings } from "../i18n";

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const LEVELS: Level[] = ["green", "yellow", "call", "red"];

export function summary(s: State, now = new Date()) {
  const days = lastDays(30, now), set = new Set(days);
  const zones = worstByDay(s.checkins, s.profile);
  const count = Object.fromEntries(LEVELS.map((l) => [l, days.filter((d) => zones.get(d) === l).length])) as Record<Level, number>;
  const inside = s.checkins.filter((c) => set.has(dayKey(c.at))).sort((a, b) => b.at.localeCompare(a.at));
  const o2 = inside.flatMap((c) => (c.spo2 === undefined ? [] : [c.spo2]));
  const puffs = relieverPerDay(s, days);
  return {
    days, count, checkedDays: days.filter((d) => zones.has(d)).length,
    notUsual: inside.map((c) => ({ c, level: assess(c, s.profile, s.checkins).level })).filter((x) => x.level !== "green"),
    o2: o2.length ? ([Math.min(...o2), Math.max(...o2)] as const) : null,
    puffs: puffs.reduce((a, b) => a + b, 0), puffDays: puffs.filter(Boolean).length,
    minutes: s.activities.filter((a) => set.has(dayKey(a.at))).reduce((n, a) => n + a.minutes, 0),
  };
}

export function signs(c: State["checkins"][number], t: Strings): string {
  const x: string[] = c.danger.map((d) => t[`d_${d}`]);
  if (c.breath) x.push(`${t.q_breath}: ${c.breath === 1 ? t.b1 : t.b2}`);
  if (c.phlegm) x.push(`${t.q_phlegm}: ${t.more}`);
  if (c.colour) x.push(`${t.q_colour}: ${t.changed}`);
  if (c.cough) x.push(`${t.q_cough}: ${t.more}`);
  if (c.reliever) x.push(`${t.q_reliever}: ${t.more}`);
  x.push(...c.other.map((o) => t[`o_${o}`]));
  if (c.spo2 !== undefined) x.push(`O₂ ${c.spo2}%`);
  return x.join("; ");
}

/** The body is shown in the app; `full` wraps it as a stand-alone file that any device can open and print. */
export function reportHtml(s: State, t: Strings, locale: string | undefined, now = new Date()) {
  const r = summary(s, now), p = s.profile;
  const date = (d: string | Date) => new Date(d).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  const text = (v: string) => (v ? esc(v).replace(/\n/g, "<br>") : esc(t.rNone));
  const row = (a: string, b: string) => `<tr><th scope="row">${esc(a)}</th><td>${b}</td></tr>`;
  const body = `<h1>${esc(t.rTitle)}</h1>
<p>${p.name ? `<b>${esc(p.name)}</b> · ` : ""}${esc(t.rPeriod)} · ${esc(t.made)} ${esc(date(now))}</p>
<table>${row(t.rDays, `${r.checkedDays} / 30`)}${LEVELS.map((l) => row(`${t[`zs_${l}`]}: ${t[`z_${l}`]}`, String(r.count[l]))).join("")}
${row(t.rRel, String(r.puffs))}${row(t.rRelDays, String(r.puffDays))}${row(t.rO2, r.o2 ? `${r.o2[0]}–${r.o2[1]}%` : esc(t.rNone))}${row(t.rMove, String(r.minutes))}</table>
<h2>${esc(t.rNot)}</h2>${r.notUsual.length ? `<table>${r.notUsual.map(({ c, level }) => row(`${date(c.at)} · ${t[`zs_${level}`]}`, esc(signs(c, t)) + (c.note ? `<br><i>${esc(c.note)}</i>` : ""))).join("")}</table>` : `<p>${esc(t.rNone)}</p>`}
<h2>${esc(t.rMeds)}</h2>${active(s.meds).length ? `<ul>${active(s.meds).map((m) => `<li>${esc([m.name, m.dose, m.kind === "daily" ? m.times.join(", ") || t.daily : t.relieverK].filter(Boolean).join(" · "))}</li>`).join("")}</ul>` : `<p>${esc(t.rNone)}</p>`}
<h2>${esc(t.conditions)}</h2><p>${text(p.conditions)}</p><h2>${esc(t.rQ)}</h2><p>${text(p.questions)}</p>
<p><small>${esc(t.rNote)}</small></p>`;
  const full = `<!doctype html><html lang="${p.lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(t.rTitle)}</title>
<style>body{font:16px/1.45 system-ui,sans-serif;max-width:46rem;margin:1.5rem auto;padding:0 1rem;color:#111;background:#fff}h1{font-size:1.5rem}h2{font-size:1.1rem;margin-top:1.4rem}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:.35rem .5rem;border-bottom:1px solid #ccc;font-weight:400}th{width:45%}</style>${body}</html>`;
  return { body, full };
}
