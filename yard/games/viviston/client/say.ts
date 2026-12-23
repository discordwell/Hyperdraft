// What the story says, found by a thing's id. `story/` holds the words; a thing it does not know yet says nothing.

import { SIGNAL_NAMES } from "../content/names.ts";
import { BEGIN_WORDS } from "../content/words.ts";
import { tongue } from "../content/game.ts";
import type { Observation } from "../rules/observe.ts";
import { PEOPLE } from "../story/people.ts";
import type { Fact, Say } from "../story/seams.ts";
import { ALSO, DELIVERED, ENDINGS, INSIDE, LAST, LAST_MEETING, PROVOST, SEAMS } from "../story/seams.ts";
import type { Signal } from "../story/signals.ts";
import { SIGNALS } from "../story/signals.ts";
import type { PageEvent } from "./engine.ts";
import { END } from "./words.ts";

export const beginWords: Readonly<Record<string, string>> = BEGIN_WORDS;

const plain = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);
const wentHome = (obs: Observation): boolean => obs.story.some((l) => l.what === "home");
/** Wilf is the first to go home in any run, whoever that is, and he may come back. */
const wilfHere = (obs: Observation): boolean => !wentHome(obs) || obs.people.some((p) => p.id === "wilf");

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
/** What somebody did before, and what is said as they come aboard. */
export function personSays(id: string): { readonly was: string; readonly aboard: string; readonly look: string } | null {
  return (PEOPLE as Readonly<Record<string, { readonly was: string; readonly aboard: string; readonly look: string }>>)[id] ?? null;
}

/** The days of the shortest way through the act she is in. */
function shortest(obs: Observation): number {
  const { stops } = obs.chart;
  const far = new Map(stops.map((s) => [s.id, s.kind === "gate" ? 0 : Infinity]));
  // As many rounds as there are stops: every way has settled by then.
  for (const _ of stops) for (const s of stops) for (const lane of s.lanes) far.set(lane.to, Math.min(far.get(lane.to) ?? Infinity, (far.get(s.id) ?? Infinity) + lane.days));
  return far.get(stops.find((s) => s.kind === "boss")?.id ?? "") ?? 0;
}
function holds(fact: Fact, obs: Observation): boolean {
  const n = obs.containers;
  const joined = obs.deck.filter((c) => c.from !== "start");
  const taken = joined.filter((c) => tongue.card(c.id, c.way).family === "taken").length;
  switch (fact) {
    // Read after the first act only, so all the days sailed are that act's.
    case "shortWay": return obs.tally.days.lanes <= shortest(obs) + 4;
    case "longWay": return !holds("shortWay", obs);
    case "freedSome": return obs.tally.won.hard > 0;
    case "freedNone": return obs.tally.won.hard === 0;
    case "lit": return obs.lights > 0;
    case "dark": return obs.lights === 0;
    case "some": return n > 0;
    case "over": return n > 9;
    case "many": return n >= 7 && n <= 9;
    case "few": return n >= 2 && n <= 6;
    case "one": return n === 1;
    case "none": return n === 0;
    case "mostlyTaken": return joined.length >= 8 && taken * 3 >= joined.length * 2;
    case "mostlyGrown": return joined.length >= 8 && taken * 3 <= joined.length;
    case "stillSmall": return joined.length < 8;
    case "wilfAboard": return wilfHere(obs);
    case "wilfHome": return !wilfHere(obs);
    case "nobodyHome": return !wentHome(obs);
    case "maudAboard": return obs.people.some((p) => p.id === "maud");
    case "usherAboard": return obs.people.some((p) => p.id === "usher");
  }
}
const told = (lines: readonly Say[], obs: Observation): string[] => lines.flatMap((l) => (typeof l === "string" ? [l] : holds(l.if, obs) ? [l.says.replace("{n}", String(obs.containers))] : []));

export type Told = { readonly slot: string; readonly picture: string; readonly says: readonly string[] };
/** The page between two acts. */
export function seamOf(obs: Observation): Told {
  const id = obs.act === 1 ? "toTheRing" : "toTheRoads";
  return { slot: `log/${id}`, picture: SEAMS[id].picture, says: told(SEAMS[id].says, obs) };
}
/** What is told once round the last fight, over the page it falls on: before it their last meeting, after it who it was. */
export type SceneId = "lastMeeting" | "provostHands";
export function sceneOf(id: SceneId, obs: Observation): Told {
  const all = id === "lastMeeting" ? [LAST_MEETING] : [INSIDE, PROVOST];
  return { slot: `log/${id}`, picture: all.at(-1)?.picture ?? "", says: all.flatMap((s) => told(s.says, obs)) };
}
/** The scene that this step leads to. */
export function sceneAfter(events: readonly PageEvent[], now: Observation): SceneId | null {
  if (now.act !== now.acts) return null;
  return events.some((e) => e.e === "fightBegun" && e.rank === "boss") ? "lastMeeting" : events.some((e) => e.e === "end" && e.won) ? "provostHands" : null;
}
/** The last page. */
export function endOf(obs: Observation, won: boolean): Told {
  const id = won ? (obs.lights > 0 ? "wonLit" : "wonDark") : ([, "lostInTheLanes", "lostInTheRing", "lostInTheRoads"] as const)[obs.act] ?? "lostInTheRoads";
  const says = [...told(ENDINGS[id].says, obs), ...told(DELIVERED[won ? "won" : "lost"], obs).slice(0, 1), ...(won ? [...told(ALSO, obs).slice(0, 2), obs.lights > 0 ? LAST.lit : LAST.dark] : [])];
  return { slot: `log/${id}`, picture: ENDINGS[id].picture, says };
}

/** What the last turn of a lost fight took, out of how many wounds; nothing where the page no longer knows. */
export function bledOf(events: readonly unknown[]): string {
  const bled = (events as readonly { readonly t: string; readonly rib?: number | null; readonly n?: number }[]).filter((e) => e.t === "bleed" && (e.n ?? 0) > 0);
  const n = bled.reduce((sum, e) => sum + (e.n ?? 0), 0);
  return n === 0 ? "" : END.bled(n, new Set(bled.flatMap((e) => (typeof e.rib === "number" ? [e.rib] : []))).size);
}

/** Containers that found no rack in what was just done: the one thing that is told of it, for nothing shows it. */
export const behindOf = (events: readonly PageEvent[]): number => events.reduce((n, e) => (e.e === "behind" ? n + e.n : n), 0);
