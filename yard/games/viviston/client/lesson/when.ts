// When the tutorial is there: when somebody presses it, on the title or in the wiki, and never by itself (asked for so, 2026-12-24).

import { ownKey } from "../keys.ts";

const KEY = ownKey("lesson");
let been = ((): boolean => { try { return localStorage.getItem(KEY) !== null; } catch { return false; } })();
let asked = false;
const hears = new Set<() => void>();
const tell = (): void => { for (const h of [...hears]) h(); };
export const hear = (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h));
/** Whether it lies on the page now. */
export const lies = (): boolean => asked;
/** Whether it was ever opened here and left again, at its end or before. */
export const taught = (): boolean => been;

export function begin(): void { asked = true; tell(); }
export function leave(how: "done" | "skipped"): void {
  asked = false;
  been = true;
  try { localStorage.setItem(KEY, how); } catch { /* The title lights it again another day. */ }
  tell();
}
