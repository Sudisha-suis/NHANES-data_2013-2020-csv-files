import { dayKey } from "./assess";
import type { Dose, Med, State } from "./types";

export const active = (meds: Med[]) => meds.filter((m) => !m.gone);

/** Doses left on the counter, worked out from the log so that fixing a mistake also fixes the count. */
export function dosesLeft(m: Med, doses: Dose[]): number | undefined {
  if (m.count === undefined || !m.countAt) return undefined;
  const used = doses.filter((d) => d.medId === m.id && d.at >= m.countAt!).reduce((n, d) => n + d.puffs, 0);
  return Math.max(0, m.count - used);
}
export const dosesOn = (m: Med, doses: Dose[], day: string) =>
  doses.filter((d) => d.medId === m.id && dayKey(d.at) === day).sort((a, b) => a.at.localeCompare(b.at));

export function relieverPerDay(s: Pick<State, "meds" | "doses">, days: string[]): number[] {
  const ids = new Set(s.meds.filter((m) => m.kind === "reliever").map((m) => m.id));
  return days.map((k) => s.doses.filter((d) => ids.has(d.medId) && dayKey(d.at) === k).reduce((n, d) => n + d.puffs, 0));
}
/** "8", "830", "8:30", "20.30" → "HH:MM". Typing beats scrolling a wheel. */
export function parseTime(raw: string): string | null {
  const m = raw.trim().match(/^(\d{1,2})(?:[:.\s]?(\d{2}))?$/);
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2] ?? 0);
  return h < 24 && min < 60 ? `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}` : null;
}
