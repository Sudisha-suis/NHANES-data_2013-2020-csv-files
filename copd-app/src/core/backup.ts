import { clean } from "./state";
import type { State } from "./types";

/** A backup is one small file. With a password it is locked using AES-256-GCM (key: PBKDF2-SHA-256). */
const ROUNDS = 600_000;
const b64 = (u: Uint8Array) => { let s = ""; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const canLock = () => typeof crypto !== "undefined" && !!crypto.subtle;

async function key(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export async function pack(state: State, password: string): Promise<string> {
  if (!password) return JSON.stringify({ app: "steady-breath", state }, null, 1);
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(password, salt, ROUNDS), new TextEncoder().encode(JSON.stringify(state)));
  return JSON.stringify({ app: "steady-breath", locked: 1, rounds: ROUNDS, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) });
}
export type Unpacked = { ok: true; state: State } | { ok: false; why: "notBackup" | "needPassword" | "wrongPassword" };

export async function unpack(text: string, password: string): Promise<Unpacked> {
  let f: Record<string, unknown>;
  try { f = JSON.parse(text); } catch { return { ok: false, why: "notBackup" }; }
  if (!f || f.app !== "steady-breath") return { ok: false, why: "notBackup" };
  let raw: unknown = f.state;
  if (f.locked) {
    if (!password) return { ok: false, why: "needPassword" };
    const rounds = Number(f.rounds);
    if (!(rounds >= 1 && rounds <= 5_000_000)) return { ok: false, why: "notBackup" };
    try {
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(String(f.iv)) }, await key(password, unb64(String(f.salt)), rounds), unb64(String(f.data)));
      raw = JSON.parse(new TextDecoder().decode(plain));
    } catch { return { ok: false, why: "wrongPassword" }; }
  }
  const state = clean(raw);
  return state ? { ok: true, state } : { ok: false, why: "notBackup" };
}
