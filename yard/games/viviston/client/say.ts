// What the pages take from the story by a thing's id: the words of a signal, what somebody was, and which painting is shown.

import { SIGNAL_NAMES } from "../content/names.ts";
import { BEGIN_WORDS } from "../content/words.ts";
import type { Observation } from "../rules/observe.ts";
import { PEOPLE } from "../story/people.ts";
import type { Signal } from "../story/signals.ts";
import { SIGNALS } from "../story/signals.ts";
import type { PageEvent } from "./engine.ts";
import { END } from "./words.ts";

export const beginWords: Readonly<Record<string, string>> = BEGIN_WORDS;

const plain = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);
const wentHome = (obs: Observation): boolean => obs.story.some((l) => l.what === "home");

/** The signal's name, its picture in words, what we say of it, and what each choice is called. */
export function signalWords(id: string, obs: Observation): { readonly name: string; readonly picture: string; readonly says: readonly string[]; choice(id: string): string } {
  const s = (SIGNALS as Readonly<Record<string, Signal>>)[id];
  const name = (SIGNAL_NAMES as Readonly<Record<string, string>>)[id] ?? plain(id);
  if (s === undefined) return { name, picture: "", says: [], choice: plain };
  return {
    name, picture: s.picture, says: s.says,
    choice(c) { const it = s.choices.find((x) => x.id === c); return it === undefined ? plain(c) : wentHome(obs) && it.without !== undefined ? it.without : it.label; },
  };
}
/** What somebody did before they come aboard. */
export const wasOf = (id: string): string | null => (PEOPLE as Readonly<Record<string, { readonly was: string }>>)[id]?.was ?? null;

/** The painting of the way from this act into the next. */
export const wayOf = (obs: Observation): string => `log/${obs.act === 1 ? "toTheRing" : "toTheRoads"}`;
/** The painting of how a run ended. */
export const endOf = (obs: Observation, won: boolean): string => `log/${won ? (obs.lights > 0 ? "wonLit" : "wonDark") : ([, "lostInTheLanes", "lostInTheRing", "lostInTheRoads"] as const)[obs.act] ?? "lostInTheRoads"}`;
/** Whether this step leads to the last ship: it is shown over the page before its fight, with the one rule that is only there. */
export const meetsLast = (events: readonly PageEvent[], now: Observation): boolean => now.act === now.acts && events.some((e) => e.e === "fightBegun" && e.rank === "boss");

/** What the last turn of a lost fight took, out of how many wounds; nothing where the page no longer knows. */
export function bledOf(events: readonly unknown[]): string {
  const bled = (events as readonly { readonly t: string; readonly rib?: number | null; readonly n?: number }[]).filter((e) => e.t === "bleed" && (e.n ?? 0) > 0);
  const n = bled.reduce((sum, e) => sum + (e.n ?? 0), 0);
  return n === 0 ? "" : END.bled(n, new Set(bled.flatMap((e) => (typeof e.rib === "number" ? [e.rib] : []))).size);
}

/** Containers that found no rack in what was just done: the one thing that is told of it, for nothing shows it. */
export const behindOf = (events: readonly PageEvent[]): number => events.reduce((n, e) => (e.e === "behind" ? n + e.n : n), 0);
