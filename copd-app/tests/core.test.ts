import { describe, expect, it } from "vitest";
import { assess, dayKey, lastDays, todayResult, worstByDay } from "../src/core/assess";
import { pack, unpack } from "../src/core/backup";
import { dosesLeft, parseTime, relieverPerDay } from "../src/core/meds";
import { reportHtml, summary } from "../src/core/report";
import { clean, emptyState, guessEmergency, merge } from "../src/core/state";
import { DANGER, OTHER, type CheckIn, type Level } from "../src/core/types";
import { strings } from "../src/i18n";

const NOW = new Date(2026, 5, 15, 12);
const at = (daysAgo: number, h = 9) => new Date(2026, 5, 15 - daysAgo, h).toISOString();
let n = 0;
const ci = (x: Partial<CheckIn> = {}): CheckIn => ({ id: `c${n++}`, at: at(0), danger: [], breath: 0, phlegm: 0, colour: 0, cough: 0, reliever: 0, other: [], note: "", ...x });
const zone = (x: Partial<CheckIn>, p = {}, earlier: CheckIn[] = []) => { const c = ci(x); return assess(c, p, [...earlier, c]).level; };
const RANK: Level[] = ["green", "yellow", "call", "red"];

describe("zones", () => {
  it("usual day is green", () => expect(zone({})).toBe("green"));
  it.each(DANGER)("danger sign %s alone is red", (d) => expect(zone({ danger: [d] })).toBe("red"));
  it.each(["phlegm", "colour", "cough", "reliever"] as const)("%s alone is yellow", (k) => expect(zone({ [k]: 1 })).toBe("yellow"));
  it.each(OTHER)("%s alone is yellow", (o) => expect(zone({ other: [o] })).toBe("yellow"));
  it("two main signs, or much worse breathing, means call today", () => {
    expect(zone({ phlegm: 1, colour: 1 })).toBe("call");
    expect(zone({ breath: 1, colour: 1 })).toBe("call");
    expect(zone({ breath: 2 })).toBe("call");
    expect(zone({ breath: 1, cough: 1 })).toBe("yellow");
  });
  it("oxygen: fallback limit", () => {
    expect(zone({ spo2: 88 })).toBe("green");
    expect(zone({ spo2: 87.9 })).toBe("call");
    expect(zone({ spo2: 87, breath: 2 })).toBe("red");
    expect(zone({ spo2: 85 })).toBe("call");
    expect(zone({ spo2: 84 })).toBe("red");
  });
  it("oxygen: a personal limit replaces the fallback in both directions", () => {
    expect(zone({ spo2: 91 }, { o2Low: 92 })).toBe("call");
    expect(zone({ spo2: 84 }, { o2Low: 82 })).toBe("green");
    expect(zone({ spo2: 81 }, { o2Low: 82 })).toBe("red");
  });
  it("second non-usual day in a row means call today", () => {
    expect(zone({ cough: 1 }, {}, [ci({ at: at(1), cough: 1 })])).toBe("call");
    expect(zone({ cough: 1 }, {}, [ci({ at: at(0, 7), cough: 1 })])).toBe("yellow"); // same day
    expect(zone({ cough: 1 }, {}, [ci({ at: at(3), cough: 1 })])).toBe("yellow"); // too long ago
    expect(zone({ cough: 1 }, {}, [ci({ at: at(2), cough: 1 }), ci({ at: at(1) })])).toBe("yellow"); // recovered between
  });
  it("adding a worse answer never lowers the zone (every combination)", () => {
    const bits = [0, 1] as const;
    for (const breath of [0, 1, 2] as const) for (const phlegm of bits) for (const colour of bits) for (const cough of bits) for (const reliever of bits) for (const spo2 of [undefined, 95, 87, 80]) {
      const base = { breath, phlegm, colour, cough, reliever, spo2 }, z = RANK.indexOf(zone(base));
      const worse: Partial<CheckIn>[] = [{ danger: ["chest"] }, { phlegm: 1 }, { colour: 1 }, { cough: 1 }, { reliever: 1 }, { other: ["cold"] }, { spo2: 80 }, ...(breath < 2 ? [{ breath: (breath + 1) as 1 | 2 }] : [])];
      for (const w of worse) expect(RANK.indexOf(zone({ ...base, ...w }))).toBeGreaterThanOrEqual(z);
    }
  });
  it("a later good check-in does not cancel a serious one the same day; deleting it does", () => {
    const bad = ci({ at: at(0, 8), danger: ["chest"] }), ok = ci({ at: at(0, 11) });
    expect(todayResult([bad, ok], {}, NOW)).toEqual({ level: "call", reasons: ["earlierToday"] });
    expect(todayResult([ok], {}, NOW)?.level).toBe("green");
    expect(todayResult([ci({ at: at(1) })], {}, NOW)).toBeUndefined();
    expect(worstByDay([bad, ok], {}).get(dayKey(NOW))).toBe("red");
  });
  it("day list survives clock changes", () => {
    const d = lastDays(400, NOW);
    expect(new Set(d).size).toBe(400);
    expect(d.at(-1)).toBe("2026-06-15");
  });
});

describe("medicines", () => {
  const med = { id: "m", name: "x", dose: "", kind: "reliever" as const, times: [], count: 100, countAt: at(2) };
  const dose = (id: string, d: number, puffs: number) => ({ id, medId: "m", at: at(d), puffs });
  it("counts down only from when the counter was set, and never below zero", () => {
    expect(dosesLeft(med, [dose("a", 5, 9), dose("b", 1, 2), dose("c", 0, 4)])).toBe(94);
    expect(dosesLeft({ ...med, count: 1 }, [dose("b", 1, 2)])).toBe(0);
    expect(dosesLeft({ ...med, count: undefined }, [])).toBeUndefined();
  });
  it("still counts puffs of a removed inhaler", () => expect(relieverPerDay({ meds: [{ ...med, gone: true }], doses: [dose("a", 0, 2)] }, lastDays(2, NOW))).toEqual([0, 2]));
  it.each([["8", "08:00"], ["830", "08:30"], ["8:30", "08:30"], ["20.30", "20:30"], ["25", null], ["8:75", null], ["", null], ["x", null]])("time %s", (a, b) => expect(parseTime(a)).toBe(b));
});

describe("backup", () => {
  const s = emptyState("en-GB");
  s.checkins.push(ci({ note: "नमस्ते ñ", spo2: 91 }));
  s.meds.push({ id: "m", name: "Tiotropium", dose: "1", kind: "daily", times: ["08:00"] });
  it("comes back the same, open and locked", async () => {
    expect(await unpack(await pack(s, ""), "")).toEqual({ ok: true, state: clean(s) });
    const f = await pack(s, "secret");
    expect(f).not.toContain("Tiotropium");
    expect(await unpack(f, "secret")).toEqual({ ok: true, state: clean(s) });
    expect(await unpack(f, "")).toEqual({ ok: false, why: "needPassword" });
    expect(await unpack(f, "nope")).toEqual({ ok: false, why: "wrongPassword" });
  });
  it("refuses other files and drops bad rows", async () => {
    for (const x of ["", "null", "[]", "{}", '{"app":"steady-breath"}', '{"app":"steady-breath","state":{"v":9}}']) expect(await unpack(x, "")).toEqual({ ok: false, why: "notBackup" });
    const c = clean({ v: 1, profile: { emergency: 5, o2Low: 999 }, checkins: [null, { id: "a" }, { id: "b", at: "bad" }, { id: "c", at: at(0), spo2: 500, danger: ["chest", "hack"] }], meds: "x" })!;
    expect(c.checkins).toHaveLength(1);
    expect(c.checkins[0]).toMatchObject({ danger: ["chest"], spo2: undefined });
    expect(c.profile.o2Low).toBeUndefined();
  });
  it("merging keeps both and this device's version", () => {
    const a = emptyState(), b = emptyState();
    a.checkins = [ci({ id: "same", note: "mine" })]; b.checkins = [ci({ id: "same", note: "old" }), ci({ id: "new" })];
    expect(merge(a, b).checkins.map((c) => c.id + c.note)).toEqual(["samemine", "new"]);
  });
  it("guesses the emergency number only when known", () => {
    expect(["en-US", "en-GB", "hi-IN", "de-DE", "en", "fr-XX"].map(guessEmergency)).toEqual(["911", "999", "112", "112", "", ""]);
  });
});

describe("report", () => {
  it("adds up and escapes what people type", () => {
    const s = emptyState();
    s.profile.name = "<img src=x onerror=alert(1)>";
    s.checkins = [ci({ cough: 1, note: "<script>", spo2: 90 }), ci({ at: at(5), spo2: 94 }), ci({ at: at(40), danger: ["chest"] })];
    const r = summary(s, NOW);
    expect(r).toMatchObject({ checkedDays: 2, o2: [90, 94], count: { green: 1, yellow: 1, call: 0, red: 0 } });
    const { full } = reportHtml(s, strings.en, "en", NOW);
    expect(full).not.toMatch(/<img|<script/);
  });
});

describe("translations", () => {
  it.each(["es", "hi"] as const)("%s: same number of steps and same blanks as English, nothing empty", (l) => {
    for (const [k, v] of Object.entries(strings.en)) {
      const x = strings[l][k as keyof typeof strings.en];
      if (k !== "draftLang") expect(x, k).not.toBe("");
      expect(x.split("\n").length, k).toBe(v.split("\n").length);
      expect(x.includes("{n}"), k).toBe(v.includes("{n}"));
    }
  });
});
