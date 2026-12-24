// What the pages take from the story by a thing's id: the words of a signal, what somebody was, and which painting is shown.

import { SIGNAL_NAMES } from "../content/names.ts";
import { BEGIN_WORDS, COMES_BACK } from "../content/words.ts";
import type { Observation } from "../rules/observe.ts";
import { PEOPLE } from "../story/people.ts";
import type { Signal } from "../story/signals.ts";
import { SIGNALS } from "../story/signals.ts";
import type { PageEvent } from "./engine.ts";
import { END } from "./words.ts";

export { COMES_BACK };
export const beginWords: Readonly<Record<string, string>> = BEGIN_WORDS;

const plain = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);

/** The signal's name, its picture in words, what we say of it, and what each choice is called. */
export function signalWords(id: string): { readonly name: string; readonly picture: string; readonly says: readonly string[]; choice(id: string): string } {
  const s = (SIGNALS as Readonly<Record<string, Signal>>)[id];
  const name = (SIGNAL_NAMES as Readonly<Record<string, string>>)[id] ?? plain(id);
  if (s === undefined) return { name, picture: "", says: [], choice: plain };
  return {
    name, picture: s.picture, says: s.says,
    choice: (c) => s.choices.find((x) => x.id === c)?.label ?? plain(c),
  };
}
/** What somebody did before they come aboard. */
export const wasOf = (id: string): string | null => (PEOPLE as Readonly<Record<string, { readonly was: string }>>)[id]?.was ?? null;

/** The ship that lay across the way out of the act she has just left, whichever it was in this run (asked for so, 2026-12-23). */
export const lastBoss = (obs: Observation | null): string | null => { const l = obs?.story.findLast((x) => x.what === "won" && x.rank === "boss"); return l?.what === "won" ? l.id : null; };
/** The painting of the way from this act into the next. */
export const wayOf = (obs: Observation): string => `log/${obs.act === 1 ? "toTheRing" : "toTheRoads"}`;
/** Whether this step leads to the last ship: it is shown over the page before its fight, with the one rule that is only there. */
/** The one that lies behind the last ship comes right out of that fight, and no page is between them (asked for so, 2026-12-24). */
export const meetsLast = (events: readonly PageEvent[], now: Observation): boolean => now.act === now.acts && events.some((e) => e.e === "fightBegun" && e.rank === "boss") && !events.some((e) => e.e === "fightWon");

/** What the last turn of a lost fight took, out of how many wounds; nothing where the page no longer knows. */
export function bledOf(events: readonly unknown[]): string {
  const bled = (events as readonly { readonly t: string; readonly rib?: number | null; readonly n?: number }[]).filter((e) => e.t === "bleed" && (e.n ?? 0) > 0);
  const n = bled.reduce((sum, e) => sum + (e.n ?? 0), 0);
  return n === 0 ? "" : END.bled(n, new Set(bled.flatMap((e) => (typeof e.rib === "number" ? [e.rib] : []))).size);
}

/** Containers that found no rack in what was just done: the one thing that is told of it, for nothing shows it. */
export const behindOf = (events: readonly PageEvent[]): number => events.reduce((n, e) => (e.e === "behind" ? n + e.n : n), 0);
