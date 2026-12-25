import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { active } from "../core/meds";
import type { State } from "../core/types";
import { save, setReminders, type Reminder } from "../platform";
import { C, go, strings } from "./kit";
import { CheckInForm, Emergency, Today } from "./Today";
import { MedForm, Meds } from "./Meds";
import { Breathless, Help, Inhalers, Move } from "./Help";
import { EntryForm, History, Report } from "./History";
import { About, Backup, Display, More, Plan, Reminders, Welcome } from "./More";

const TABS = [["today", "tabToday", "☀"], ["meds", "tabMeds", "💊"], ["help", "tabHelp", "💨"], ["history", "tabHistory", "📅"], ["more", "tabMore", "☰"]] as const;
const PARENT: Record<string, string> = { "": "today", checkin: "today", med: "meds", dose: "history", act: "history", breathless: "help", inhalers: "help", move: "help", report: "history", plan: "more", backup: "more", reminders: "more", display: "more", about: "more" };
const read = () => location.hash.replace(/^#/, "") || "today";

export function App({ initial }: { initial: State }) {
  const [s, setS] = useState(initial), [route, setRoute] = useState(read), [bad, setBad] = useState(false), [allowed, setAllowed] = useState(true);
  const p = s.profile, t = strings[p.lang], first = useRef(true);
  const ctx = useMemo(() => ({ s, t, set: (f: (s: State) => State) => setS(f) }), [s, t]);

  useEffect(() => { const f = () => { setRoute(read()); scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  // Layout effect: runs at once, so closing the app straight after typing loses nothing.
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    save(JSON.stringify(s)).then(() => setBad(false), () => setBad(true));
  }, [s]);
  useEffect(() => { document.getElementById("main")?.focus({ preventScroll: true }); }, [route]);
  useEffect(() => {
    const d = document.documentElement;
    d.lang = p.lang; d.dataset.theme = p.theme; d.dataset.text = String(p.text);
  }, [p.lang, p.theme, p.text]);

  const reminders: Reminder[] = [
    ...(p.remindAt ? [{ time: p.remindAt, body: t.remindBodyCheck }] : []),
    ...[...new Set(active(s.meds).flatMap((m) => m.times))].map((time) => ({ time, body: t.remindBodyMed })),
  ];
  const key = p.ready ? JSON.stringify(reminders) : "";
  useEffect(() => { if (key) setReminders(t.remindTitle, reminders).then(setAllowed, () => setAllowed(false)); }, [key]);

  if (!p.ready) return <C.Provider value={ctx}>{bad && <p class="alarm" role="alert">{t.saveFailed}</p>}<Welcome /></C.Provider>;
  const [name = "today", id] = route.split("/");
  const tab = PARENT[name] ?? name;
  const screen = () => {
    switch (name) {
      case "checkin": return <CheckInForm key={route} id={id} />;
      case "sos": return <Emergency />;
      case "meds": return <Meds />;
      case "med": return <MedForm key={route} id={id} />;
      case "dose": return <EntryForm key={route} kind="doses" id={id} />;
      case "act": return <EntryForm key={route} kind="activities" id={id} />;
      case "help": return <Help />;
      case "breathless": return <Breathless />;
      case "inhalers": return <Inhalers />;
      case "move": return <Move />;
      case "history": return <History />;
      case "report": return <Report />;
      case "more": return <More />;
      case "plan": return <Plan />;
      case "backup": return <Backup />;
      case "reminders": return <Reminders allowed={allowed} />;
      case "display": return <Display />;
      case "about": return <About />;
      default: return <Today />;
    }
  };
  return <C.Provider value={ctx}>
    <header><span>Steady Breath</span>{name !== "sos" && <button class="sos" onClick={() => go("sos")}>✚ {t.sos}</button>}</header>
    {bad && <p class="alarm" role="alert">{t.saveFailed}</p>}
    {screen()}
    <nav>{TABS.map(([r, k, i]) => <button key={r} aria-current={tab === r ? "page" : undefined} onClick={() => go(r)}><span aria-hidden="true">{i}</span>{t[k]}</button>)}</nav>
  </C.Provider>;
}
