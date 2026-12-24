// When the lesson is there: by itself before the first fight of somebody who has neither finished nor skipped it, and
// whenever the wiki's first page is asked for it.

import type { Observation } from "../../rules/observe.ts";
import type { Fight } from "../fight/seam.ts";
import { ownKey } from "../keys.ts";

const KEY = ownKey("lesson");
let seen = ((): boolean => { try { return localStorage.getItem(KEY) !== null; } catch { return false; } })();
let asked = false;
const hears = new Set<() => void>();
const tell = (): void => { for (const h of [...hears]) h(); };
export const hear = (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h));
export const now = (): "asked" | "seen" | "new" => (asked ? "asked" : seen ? "seen" : "new");

export function begin(): void { asked = true; tell(); }
export function leave(how: "done" | "skipped"): void {
  asked = false;
  seen = true;
  try { localStorage.setItem(KEY, how); } catch { /* It comes again another day. */ }
  tell();
}

const FIGHTS: ReadonlySet<string> = new Set(["fight", "hard", "boss"]);
/** Whether a run stands at its first fight, and nothing has been done there. */
export function first(obs: Observation | null): boolean {
  if (obs === null || !("at" in obs.page) || obs.page.at !== "fight") return false;
  const { turn, arms } = obs.page.fight as Fight;
  return turn === 1 && arms.every((a) => !a.acted) && obs.act === 1 && !obs.chart.stops.some((s) => s.been && !s.here && FIGHTS.has(s.kind));
}
