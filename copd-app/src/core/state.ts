import { DANGER, OTHER, type Activity, type CheckIn, type Contact, type Dose, type Lang, type Med, type Profile, type State } from "./types";

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

const EMERGENCY: Record<string, string> = {
  US: "911", CA: "911", MX: "911", GB: "999", IE: "112", AU: "000", NZ: "111", IN: "112", ZA: "112",
  AR: "107", CL: "131", CO: "123", PE: "106", BD: "999", NP: "102", PK: "1122", JP: "119", CN: "120", BR: "192",
};
const EU = "AT BE BG HR CY CZ DE DK EE ES FI FR GR HU IT LT LU LV MT NL PL PT RO SE SI SK IS NO CH".split(" ");

/** First guess only; the person confirms the number during set-up. Blank when we do not know. */
export function guessEmergency(locale: string): string {
  const region = locale.split("-").slice(1).find((x) => /^[A-Z]{2}$/.test(x)) ?? "";
  return EMERGENCY[region] ?? (EU.includes(region) ? "112" : "");
}
export function guessLang(locale: string): Lang {
  const l = locale.slice(0, 2);
  return l === "es" || l === "hi" ? l : "en";
}
export function emptyState(locale = "en"): State {
  return {
    v: 1, checkins: [], meds: [], doses: [], activities: [],
    profile: {
      ready: false, lang: guessLang(locale), name: "", emergency: guessEmergency(locale),
      careTeam: { name: "", phone: "" }, family: { name: "", phone: "" },
      conditions: "", planYellow: "", planRed: "", questions: "", text: 1, theme: "auto", remindAt: "",
    },
  };
}

/* ---- Reading saved data or a backup file. Never trust its shape. ---- */
type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);
const str = (x: unknown, max = 4000) => (typeof x === "string" ? x.slice(0, max) : "");
const when = (x: unknown) => (typeof x === "string" && !Number.isNaN(Date.parse(x)) ? new Date(x).toISOString() : null);
const num = (x: unknown, lo: number, hi: number) => (typeof x === "number" && x >= lo && x <= hi ? x : undefined);
const oneOf = <T,>(x: unknown, ok: readonly T[], d: T): T => (ok.includes(x as T) ? (x as T) : d);
const some = <T,>(x: unknown, ok: readonly T[]): T[] => (Array.isArray(x) ? ok.filter((o) => x.includes(o)) : []);
const isTime = (x: unknown): x is string => typeof x === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const contact = (x: unknown): Contact => (isObj(x) ? { name: str(x.name, 200), phone: str(x.phone, 60) } : { name: "", phone: "" });
function rows<T>(x: unknown, f: (o: Obj, id: string) => T | null): T[] {
  if (!Array.isArray(x)) return [];
  return x.flatMap((o) => {
    if (!isObj(o) || typeof o.id !== "string" || !o.id) return [];
    const r = f(o, o.id.slice(0, 80));
    return r ? [r] : [];
  });
}

export function clean(raw: unknown): State | null {
  if (!isObj(raw) || raw.v !== 1 || !isObj(raw.profile)) return null;
  const p = raw.profile;
  const profile: Profile = {
    ready: p.ready === true, lang: oneOf(p.lang, ["en", "es", "hi"] as const, "en"),
    name: str(p.name, 200), emergency: str(p.emergency, 30), o2Low: num(p.o2Low, 70, 100),
    careTeam: contact(p.careTeam), family: contact(p.family), conditions: str(p.conditions),
    planYellow: str(p.planYellow), planRed: str(p.planRed), questions: str(p.questions),
    text: oneOf(p.text, [0, 1, 2] as const, 1), theme: oneOf(p.theme, ["auto", "light", "dark"] as const, "auto"),
    remindAt: isTime(p.remindAt) ? p.remindAt : "",
  };
  const bit = [0, 1] as const, tri = [0, 1, 2] as const;
  return {
    v: 1, profile, lastBackup: when(raw.lastBackup) ?? undefined,
    checkins: rows<CheckIn>(raw.checkins, (o, id) => {
      const at = when(o.at);
      return !at ? null : { id, at, danger: some(o.danger, DANGER), breath: oneOf(o.breath, tri, 0), phlegm: oneOf(o.phlegm, bit, 0),
        colour: oneOf(o.colour, bit, 0), cough: oneOf(o.cough, bit, 0), reliever: oneOf(o.reliever, bit, 0),
        other: some(o.other, OTHER), spo2: num(o.spo2, 50, 100), note: str(o.note) };
    }),
    meds: rows<Med>(raw.meds, (o, id) => ({
      id, name: str(o.name, 200), dose: str(o.dose, 200), kind: oneOf(o.kind, ["daily", "reliever"] as const, "daily"),
      times: Array.isArray(o.times) ? o.times.filter(isTime) : [], gone: o.gone === true || undefined, count: num(o.count, 0, 9999), countAt: when(o.countAt) ?? undefined,
    })),
    doses: rows<Dose>(raw.doses, (o, id) => {
      const at = when(o.at);
      return !at ? null : { id, at, medId: str(o.medId, 80), puffs: num(o.puffs, 1, 50) ?? 1 };
    }),
    activities: rows<Activity>(raw.activities, (o, id) => {
      const at = when(o.at);
      return !at ? null : { id, at, minutes: num(o.minutes, 1, 600) ?? 1, effort: oneOf(o.effort, tri, 0) };
    }),
  };
}

/** Adds a backup's records to what is here (e.g. phone + PC). This device's settings and versions win. */
export function merge(here: State, there: State): State {
  const join = <T extends { id: string }>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
  return {
    ...here, checkins: join(here.checkins, there.checkins), meds: join(here.meds, there.meds),
    doses: join(here.doses, there.doses), activities: join(here.activities, there.activities),
  };
}
