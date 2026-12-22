// What the story says, found by a thing's id. `story/` holds the words; a thing it does not know yet says nothing.

import { SIGNAL_NAMES } from "../content/names.ts";
import { BEGIN_WORDS } from "../content/words.ts";
import { tongue } from "../content/game.ts";
import type { Observation } from "../rules/observe.ts";
import type { Act, StopKind } from "../rules/types.ts";
import { PEOPLE } from "../story/people.ts";
import { SHE_SAYS, SHE_SAYS_IN } from "../story/said.ts";
import type { Fact, Say } from "../story/seams.ts";
import { ALSO, DELIVERED, ENDINGS, INSIDE, LAST, LAST_MEETING, PROVOST, SEAMS } from "../story/seams.ts";
import type { Signal } from "../story/signals.ts";
import { SIGNALS } from "../story/signals.ts";
import type { PageEvent } from "./engine.ts";
import { END, SAID } from "./words.ts";

export const beginWords: Readonly<Record<string, string>> = BEGIN_WORDS;

const plain = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);
const wentHome = (obs: Observation): boolean => obs.story.some((l) => l.what === "home");
/** Wilf is the first to go home in any run, whoever that is, and he may come back. */
const wilfHere = (obs: Observation): boolean => !wentHome(obs) || obs.people.some((p) => p.id === "wilf");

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
export function personSays(id: string): { readonly was: string; readonly aboard: string; readonly onHer: string } | null {
  return (PEOPLE as Readonly<Record<string, { readonly was: string; readonly aboard: string; readonly onHer: string }>>)[id] ?? null;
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

const AT_STOP: Readonly<Partial<Record<StopKind, Moment>>> = { quiet: "quietWater", port: "port", lifeboat: "lifeboat", graveyard: "graveyard" };
type Gives = { readonly weighty: readonly Moment[]; readonly small: readonly Moment[] };
/** What this step gives her to say: first what weighs, in its order, and then what may as well pass. */
function moments(events: readonly PageEvent[], act: Act, now: Observation): Gives {
  const of = <E extends PageEvent["e"]>(e: E): Extract<PageEvent, { e: E }>[] => events.filter((x): x is Extract<PageEvent, { e: E }> => x.e === e);
  const boxes = of("containers");
  const parts = of("part");
  const dark = of("days").some((d) => d.lights > 0);
  const homes = parts.filter((p) => p.what === "home").length;
  const stop = of("stop").at(-1);
  const fights = of("fightBegun").length > 0, wilf = wilfHere(now);
  const at = stop === undefined ? undefined : AT_STOP[stop.kind];
  return {
    weighty: [
      ...(boxes.some((b) => b.n < 0) && now.containers === 1 ? ["lastContainer" as const] : []),
      ...(dark && now.lights === 0 ? ["lastLight" as const] : []),
      ...(homes > 0 ? [now.tally.home <= homes ? ("wilfGoesHome" as const) : ("goesHome" as const)] : []),
      ...(of("arm").length > 0 ? ["armGrown" as const] : []),
      ...(boxes.some((b) => b.why === "overboard") ? ["overboard" as const] : []),
      ...(parts.some((p) => p.what === "overboard") ? ["partOverboard" as const] : []),
    ],
    small: [
      ...parts.flatMap((p): Moment[] => (p.what === "furthered" ? ["partFurther"] : p.what === "joined" ? [tongue.card(p.id, p.way).family === "taken" ? "partTaken" : "partGrown"] : [])),
      ...(act.do === "eat" ? ["wreckEaten" as const] : act.do === "strip" ? ["wreckStripped" as const] : act.do === "heal" ? ["healed" as const] : act.do === "deal" && boxes.some((b) => b.why === "paid") ? ["bought" as const] : []),
      ...(act.do === "nobody" && of("person").length > 0 ? ["lifeboatRefused" as const] : []),
      ...(of("fightWon").length > 0 ? ["fightWon" as const] : []),
      ...(fights ? ["fightBegins" as const, ...(wilf ? ["wilfFightBegins" as const] : [])] : []),
      ...(at === undefined ? [] : [at]),
      ...(dark ? ["lightOut" as const] : []),
      // A signal has words of its own.
      ...(stop !== undefined && stop.kind !== "signal" ? ["sailing" as const, ...(wilf ? ["wilfSailing" as const] : [])] : []),
    ],
  };
}
/** How often a small moment is not let pass. */
const SPEAKS = 0.65;
/** A number from 0 to 1 that is the same for the same step of the same run: an act taken back and done again says the same. */
function chance(word: string, now: Observation, told: ReadonlySet<string>): number {
  let h = 0x811c9dc5;
  for (const c of `${word}|${now.act}|${now.day}|${now.blood}|${told.size}|${now.deck.map((x) => x.id).join()}|${now.chart.at}|${now.chart.stops[1]?.x}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32;
}
/** Her one line after a step: a choice's own, or one of the moment's that she has not said in this run, this act's before any act's. */
export function answer(events: readonly PageEvent[], act: Act, now: Observation, before: Observation, told: ReadonlySet<string>): string | null {
  const own = act.do === "choose" && "at" in before.page && before.page.at === "signal" ? thenOf(before.page.id, act.id) : null;
  if (own !== null) return own;
  // Containers she had and has not any more come before anything she might say of them.
  const behind = events.find((e) => e.e === "behind");
  if (behind?.e === "behind") return SAID.behind(behind.n);
  const { weighty, small } = moments(events, act, now);
  const from = Math.floor(chance("small", now, told) * small.length);
  for (const m of [...weighty, ...(chance("pass", now, told) < SPEAKS ? [...small.slice(from), ...small.slice(0, from)] : [])]) {
    for (const lines of [now.act === 2 || now.act === 3 ? (SHE_SAYS_IN[now.act][m] ?? []) : [], SHE_SAYS[m]]) {
      const left = lines.filter((x) => !told.has(x));
      const line = left[Math.floor(chance(m, now, told) * left.length)];
      if (line !== undefined) return line;
    }
  }
  return null;
}
