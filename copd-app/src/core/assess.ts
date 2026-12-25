import type { CheckIn, Level, Profile } from "./types";

/**
 * Turns one check-in into a zone. Deliberately simple, fixed and cautious: no scores, no prediction,
 * and it never suggests a drug or a dose. See docs/SAFETY.md for the source of every rule.
 */
export type Reason =
  | "danger" | "o2VeryLow" | "o2LowAndBreathless"
  | "muchWorse" | "o2Low" | "twoSigns" | "secondDay" | "earlierToday" | "someWorse" | "asUsual";

export interface Result { level: Level; reasons: Reason[] }

/** Used only when the care team has not given a personal limit (GOLD: SaO2 < 88% = arterial hypoxaemia). */
export const DEFAULT_O2_LOW = 88;
const O2_VERY_LOW = 85;
const DAY = 86_400_000;

export function dayKey(iso: string | Date): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Zone from this check-in's own answers, ignoring earlier days. */
function single(c: CheckIn, p: Pick<Profile, "o2Low">): Result {
  const low = p.o2Low ?? DEFAULT_O2_LOW;
  const o2Low = c.spo2 !== undefined && c.spo2 < low;
  const red: Reason[] = [];
  if (c.danger.length) red.push("danger");
  // A personal limit can be lower than 85, so both must be crossed.
  if (c.spo2 !== undefined && c.spo2 < O2_VERY_LOW && o2Low) red.push("o2VeryLow");
  if (o2Low && c.breath === 2) red.push("o2LowAndBreathless");
  if (red.length) return { level: "red", reasons: red };

  const call: Reason[] = [];
  if (c.breath === 2) call.push("muchWorse");
  if (o2Low) call.push("o2Low");
  // The three main flare-up signs: breathlessness, amount of phlegm, colour of phlegm.
  if ((c.breath > 0 ? 1 : 0) + c.phlegm + c.colour >= 2) call.push("twoSigns");
  if (call.length) return { level: "call", reasons: call };

  if (c.breath || c.phlegm || c.colour || c.cough || c.reliever || c.other.length)
    return { level: "yellow", reasons: ["someWorse"] };
  return { level: "green", reasons: ["asUsual"] };
}

/** Full zone: a yellow day straight after another non-green day becomes "call today". */
export function assess(c: CheckIn, p: Pick<Profile, "o2Low">, all: CheckIn[]): Result {
  const r = single(c, p);
  if (r.level !== "yellow") return r;
  const t = new Date(c.at).getTime();
  const today = dayKey(c.at);
  const earlier = all
    .filter((x) => x.id !== c.id && dayKey(x.at) !== today && new Date(x.at).getTime() < t && t - new Date(x.at).getTime() <= 2 * DAY)
    .sort((a, b) => b.at.localeCompare(a.at))[0];
  if (earlier && single(earlier, p).level !== "green") return { level: "call", reasons: ["secondDay"] };
  return r;
}

const RANK: Record<Level, number> = { green: 0, yellow: 1, call: 2, red: 3 };

/** The worst zone of each local day, so a later "fine" cannot hide an earlier warning in the history. */
export function worstByDay(all: CheckIn[], p: Pick<Profile, "o2Low">): Map<string, Level> {
  const m = new Map<string, Level>();
  for (const c of all) {
    const k = dayKey(c.at), l = assess(c, p, all).level, prev = m.get(k);
    if (!prev || RANK[l] > RANK[prev]) m.set(k, l);
  }
  return m;
}

export function latestToday(all: CheckIn[], now = new Date()): CheckIn | undefined {
  const k = dayKey(now);
  return all.filter((c) => dayKey(c.at) === k).sort((a, b) => b.at.localeCompare(a.at))[0];
}

/** What the Today screen shows. A later "fine" cannot cancel a serious result from earlier the same day. */
export function todayResult(all: CheckIn[], p: Pick<Profile, "o2Low">, now = new Date()): Result | undefined {
  const last = latestToday(all, now);
  if (!last) return undefined;
  const r = assess(last, p, all), worst = worstByDay(all, p).get(dayKey(now))!;
  if (RANK[r.level] < RANK.call && RANK[worst] >= RANK.call) return { level: "call", reasons: ["earlierToday"] };
  return r;
}

/** The last `n` local days, oldest first. */
export function lastDays(n: number, now = new Date()): string[] {
  return Array.from({ length: n }, (_, i) =>
    dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i), 12)));
}
