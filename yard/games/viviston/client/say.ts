// What the story says, found by a thing's id. `story/` holds the words; a thing it does not know yet says nothing.

import { SIGNAL_NAMES } from "../content/names.ts";
import { BEGIN_WORDS } from "../content/words.ts";
import { tongue } from "../content/game.ts";
import type { Observation } from "../rules/observe.ts";
import type { Act, StopKind } from "../rules/types.ts";
import { PEOPLE } from "../story/people.ts";
import { SHE_SAYS } from "../story/said.ts";
import type { Fact, Say } from "../story/seams.ts";
import { ALSO, DELIVERED, ENDINGS, LAST, SEAMS } from "../story/seams.ts";
import type { Signal } from "../story/signals.ts";
import { SIGNALS } from "../story/signals.ts";
import type { PageEvent } from "./engine.ts";
import { SAID } from "./words.ts";

export const beginWords: Readonly<Record<string, string>> = BEGIN_WORDS;

const plain = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);
const wentHome = (obs: Observation): boolean => obs.story.some((l) => l.what === "home");

/** Who comes back at a signal that has no painting of its own: their photograph, or the first time we met them. */
const AGAIN: Readonly<Record<string, string>> = { maudBack: "face/maud", wilfWrites: "face/wilf", wilfBack: "face/wilf", usherAgain: "log/usher", usherLast: "face/usher" } satisfies Partial<Record<keyof typeof SIGNALS, string>>;
/** Where a signal's picture may be, the best place first. */
export const picturesOf = (id: string): readonly string[] => [`log/${id}`, ...(AGAIN[id] === undefined ? [] : [AGAIN[id]])];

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
/** The one line after a choice, when it has one. */
const thenOf = (signal: string, choice: string): string | null => (SIGNALS as Readonly<Record<string, Signal>>)[signal]?.choices.find((c) => c.id === choice)?.then ?? null;

/** What somebody did before, and what is said as they come aboard. */
export function personSays(id: string): { readonly was: string; readonly aboard: string } | null {
  return (PEOPLE as Readonly<Record<string, { readonly was: string; readonly aboard: string }>>)[id] ?? null;
}

type Moment = keyof typeof SHE_SAYS;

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
    case "wilfAboard": case "nobodyHome": return !wentHome(obs);
    case "wilfHome": return wentHome(obs);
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
/** The last page. */
export function endOf(obs: Observation, won: boolean): Told {
  const id = won ? (obs.lights > 0 ? "wonLit" : "wonDark") : ([, "lostInTheLanes", "lostInTheRing", "lostInTheRoads"] as const)[obs.act] ?? "lostInTheRoads";
  const says = [...told(ENDINGS[id].says, obs), ...told(DELIVERED[won ? "won" : "lost"], obs).slice(0, 1), ...(won ? [...told(ALSO, obs).slice(0, 2), obs.lights > 0 ? LAST.lit : LAST.dark] : [])];
  return { slot: `log/${id}`, picture: ENDINGS[id].picture, says };
}

const AT_STOP: Readonly<Partial<Record<StopKind, Moment>>> = { quiet: "quietWater", port: "port", lifeboat: "lifeboat", graveyard: "graveyard" };
/** What this step gives her to say, the weightiest first. */
function moments(events: readonly PageEvent[], act: Act, now: Observation): Moment[] {
  const of = <E extends PageEvent["e"]>(e: E): Extract<PageEvent, { e: E }>[] => events.filter((x): x is Extract<PageEvent, { e: E }> => x.e === e);
  const boxes = of("containers");
  const parts = of("part");
  const dark = of("days").some((d) => d.lights > 0);
  const homes = parts.filter((p) => p.what === "home").length;
  const stop = of("stop").at(-1);
  return [
    ...(boxes.some((b) => b.n < 0) && now.containers === 1 ? ["lastContainer" as const] : []),
    ...(dark && now.lights === 0 ? ["lastLight" as const] : []),
    ...(homes > 0 ? [now.tally.home <= homes ? ("wilfGoesHome" as const) : ("goesHome" as const)] : []),
    ...(of("arm").length > 0 ? ["armGrown" as const] : []),
    ...(boxes.some((b) => b.why === "overboard") ? ["overboard" as const] : []),
    ...parts.flatMap((p): Moment[] => (p.what === "furthered" ? ["partFurther"] : p.what === "joined" ? [tongue.card(p.id, p.way).family === "taken" ? "partTaken" : "partGrown"] : [])),
    ...(act.do === "eat" ? ["wreckEaten" as const] : act.do === "strip" ? ["wreckStripped" as const] : []),
    ...(of("person").some((p) => p.what === "refused") ? ["lifeboatRefused" as const] : []),
    ...(of("fightWon").length > 0 ? ["fightWon" as const] : []),
    ...(of("fightBegun").length > 0 ? ["fightBegins" as const] : []),
    ...(stop === undefined ? [] : [AT_STOP[stop.kind]].filter((m) => m !== undefined)),
    ...(dark ? ["lightOut" as const] : []),
  ];
}
/** Her one line after a step: a choice's own, or the first of the moment's that she has not said in this run. */
export function answer(events: readonly PageEvent[], act: Act, now: Observation, before: Observation, told: ReadonlySet<string>): string | null {
  const own = act.do === "choose" && "at" in before.page && before.page.at === "signal" ? thenOf(before.page.id, act.id) : null;
  if (own !== null) return own;
  // Containers she had and has not any more come before anything she might say of them.
  const behind = events.find((e) => e.e === "behind");
  if (behind?.e === "behind") return SAID.behind(behind.n);
  for (const m of moments(events, act, now)) for (const line of SHE_SAYS[m]) if (!told.has(line)) return line;
  return null;
}
