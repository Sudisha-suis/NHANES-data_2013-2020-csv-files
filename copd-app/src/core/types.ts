/** Everything the app remembers. One plain object, so it can be backed up and moved as one file. */
export type Lang = "en" | "es" | "hi";
export type Level = "green" | "yellow" | "call" | "red";

export const DANGER = ["rest", "words", "blue", "confused", "chest", "blood", "fever"] as const;
export type Danger = (typeof DANGER)[number];
export const OTHER = ["cold", "ankles", "sleep", "energy"] as const;
export type Other = (typeof OTHER)[number];

export interface CheckIn {
  id: string;
  at: string; // ISO time
  danger: Danger[];
  breath: 0 | 1 | 2; // usual, a bit worse, much worse
  phlegm: 0 | 1;
  colour: 0 | 1;
  cough: 0 | 1;
  reliever: 0 | 1;
  other: Other[];
  spo2?: number;
  note: string;
}
export interface Med {
  id: string;
  name: string;
  dose: string;
  kind: "daily" | "reliever";
  times: string[]; // "HH:MM"
  /** Dose counter: `count` doses were left at `countAt`. */
  count?: number;
  countAt?: string;
  /** Removed by the person, but kept so that past doses still count in the history and the report. */
  gone?: true;
}
export interface Dose { id: string; medId: string; at: string; puffs: number }
export interface Activity { id: string; at: string; minutes: number; effort: 0 | 1 | 2 }
export interface Contact { name: string; phone: string }

export interface Profile {
  ready: boolean;
  lang: Lang;
  name: string;
  emergency: string;
  o2Low?: number; // lowest reading the care team is happy with
  careTeam: Contact;
  family: Contact;
  conditions: string;
  planYellow: string; // the clinician's own written instructions
  planRed: string;
  questions: string;
  text: 0 | 1 | 2;
  theme: "auto" | "light" | "dark";
  remindAt: string; // "" = off
}
export interface State {
  v: 1;
  profile: Profile;
  checkins: CheckIn[];
  meds: Med[];
  doses: Dose[];
  activities: Activity[];
  lastBackup?: string;
}
