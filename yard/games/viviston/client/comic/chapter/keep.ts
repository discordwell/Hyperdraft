// The ledger of the run that is played, kept in its save (`Slice.kept`) and nowhere else. It stands beside the page's own
// memory and not in it, for that goes back with UNDO and this is to remember what was taken back.

import { ownKey } from "../../keys.ts";
import type { PageEvent } from "../../engine.ts";
import type { Observation } from "../../../rules/observe.ts";
import type { Arrival } from "../../../story/comic/pages/arrival.ts";
import { EMPTY, type Ledger, type Told, noted, read, turned } from "./ledger.ts";

let ledger: Ledger = EMPTY;
export const kept = (): Ledger => ledger;
export const readKept = (raw: unknown): void => { ledger = read(raw); };
/** The pages of this run so far. */
export const toldSoFar = (): readonly Told[] => ledger.told;

// How long he had a page before him: from when he could act on it, without the time in which nobody saw it.
let since: number | null = null, away: number | null = null;
export const mayAct = (): void => { since = performance.now(); };
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.hidden) away = performance.now(); else if (away !== null) { if (since !== null) since += performance.now() - away; away = null; } });
/** Nobody thinks about one press for longer than this; he has left it. */
const LEFT = 5 * 60_000;

export type Act = { readonly ledger: Ledger; readonly end: Observation };
const ended = ({ page }: Observation): boolean => "at" in page && page.at === "seam";
/** One step of the run. When an act ends with it, what was written of that act. */
export function wrote(step: { readonly key: string; readonly before: Observation; readonly after: Observation; readonly events: readonly PageEvent[] }): Act | null {
  const ms = since === null ? undefined : performance.now() - since; since = null;
  ledger = noted(ledger, step, ms !== undefined && ms < LEFT ? Math.round(ms) : undefined);
  if (step.events.some((e) => e.e === "act")) ledger = turned(ledger, null, step.after);
  return ended(step.after) && !ended(step.before) ? { ledger, end: step.after } : null;
}
/** She has come to the city. */
export const comesTo = (came: Arrival): void => { ledger = { ...ledger, came }; };
/** The page of an act, once it is put together: read again it is the same. */
export const tells = (told: Told): void => { ledger = { ...ledger, told: [...ledger.told.filter((t) => t.act !== told.act), told] }; };

const USED = ownKey("comic.used");
/** How often each form of words was shown on this device, by beat and form. */
export const used = (): Readonly<Record<string, number>> => { try { return JSON.parse(localStorage.getItem(USED) ?? "{}") as Record<string, number>; } catch { return {}; } };
export function uses(told: Told): void {
  const all = { ...used() }; for (const b of told.beats) all[`${b.id}/${b.form}`] = (all[`${b.id}/${b.form}`] ?? 0) + 1;
  try { localStorage.setItem(USED, JSON.stringify(all)); } catch { /* The next page may say one of them again. */ }
}
