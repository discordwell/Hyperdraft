// Who sleeps in which house.

import type { MapState, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, aheadOf, relicId, shuffled } from "../../../packages/core/src/index.ts";
import { DEVELOPERS, type Developer, calledIn } from "./developers.ts";
import { LAST_ACT, metBefore, nightOf } from "./night.ts";
import { RELICS } from "./relics.ts";
import type { Place } from "./stops.ts";

/** The kinds of stop somebody sleeps behind, and what the map says stands there: a fight, a hard one, the act's last. */
export const HOUSE: ReadonlyMap<string, Place> = new Map([["fight", "house"], ["hard", "hard"], [LAST_STOP, "boss"]]);

type Stop = MapState["stops"][number];

/** Those a run knows: one that had its first house behind it on 25 December 2026, 23:30 UTC, goes on with the first 24, for its map names who lives in each house. */
const LATER = ["darnell", "dolores", "camille", "madison", "klaus", "priya", "wei", "yuki", "hank", "luca"];
const everybody = (run: RunState): readonly Developer[] => { const night = nightOf(run); return night?.all34 === true || (run.act === 1 && night?.bested === undefined) ? DEVELOPERS : DEVELOPERS.filter((d) => !LATER.includes(d.id)); };

/** Who sleeps in the last house of each act, chosen as the night begins: with everybody on the way, Acts 2 and 3 had met them all by then and nobody was left for it. */
const atTheEnd = (run: RunState): readonly Developer[] => {
  const all = shuffled(run.seed, "santa/last" as never, everybody(run)), last = LAST_ACT - 2;
  // After the third there is one fight more: nobody is there whose present is for the next few of them (a player, 2026-12-27). A night that began before keeps who it has.
  return nightOf(run)?.fits !== true ? all.slice(0, last + 1) : [...all.slice(0, last), all.slice(last).find((d) => (RELICS.find((r) => r.id === relicId(d.id))?.fights ?? 0) < 2) ?? all[last]!];
};

const count = (of: readonly number[], n: number): number => of.filter((x) => x === n).length;

/**
 * Which of `n` people sleeps in each house. There are more houses than people: the same one may live in several that no road joins, and is still
 * met once. A road has eight houses at the most and a night three acts, so the 34 people are enough for every house there is. Those one has to
 * choose between are different people too, wherever there are enough of them.
 */
function handOut(map: MapState, houses: readonly Stop[], n: number): readonly number[] {
  const all = houses.map((_, i) => i);
  if (houses.length <= n) return all;
  const ahead = houses.map((h) => aheadOf(map, h.id)), joined = all.map((a) => all.filter((b) => ahead[a]!.has(houses[b]!.id) || ahead[b]!.has(houses[a]!.id)));
  // Which house of the longest road to it each one is: two with the same number are on no road together, so each number is one person.
  const nth: number[] = [];
  for (const i of all) nth.push(1 + Math.max(-1, ...joined[i]!.filter((j) => j < i).map((j) => nth[j]!)));
  let who: readonly number[] = nth;
  // Whoever is left over takes a house from the one who has the most.
  for (let next = Math.max(...nth) + 1; next < n; next++) {
    const most = who.reduce((a, b) => (count(who, b) > count(who, a) ? b : a)), at = who.lastIndexOf(most);
    who = who.map((w, i) => (i === at ? next : w));
  }
  const choices = [map.stops.filter((s) => s.row === 0).map((s) => s.id), ...map.stops.map((s) => s.to)].map((c) => all.filter((i) => c.includes(houses[i]!.id)));
  const twice = (w: readonly number[]): number => choices.reduce((t, c) => t + c.length - new Set(c.map((i) => w[i])).size, 0);
  // Two of them change places in all their houses that roads join, one after another: nobody is met twice by that. For as long as some choice gets better by it.
  const swapped = (from: number, other: number): readonly number[] => {
    const mine = who[from]!, chain = [from];
    for (const at of chain) for (const j of joined[at]!) if (!chain.includes(j) && who[j] !== who[at] && (who[j] === mine || who[j] === other)) chain.push(j);
    return who.map((w, i) => (!chain.includes(i) ? w : w === mine ? other : mine));
  };
  for (let was = Infinity; twice(who) < was; ) {
    was = twice(who);
    for (const i of all) for (let other = 0; other < n; other++) if (other !== who[i]) { const then = swapped(i, other); if (twice(then) < twice(who)) who = then; }
  }
  return who;
}

/** The last answer of `livesHere`: a page asks for it with every look at the run. */
let kept: { readonly of: string; readonly home: ReadonlyMap<string, Developer> } | null = null;

/** The houses of this act, by stop, each with the developer who fell asleep there: from the act's first step on, and the same to its end. */
export function livesHere(run: RunState): ReadonlyMap<string, Developer> {
  const map = run.map, home = new Map<string, Developer>();
  // In the last house nobody is asleep who could be given one: what stands there is Krampus.
  if (map === undefined || !map.stops.some((s) => s.kind === "fight")) return home;
  const before = metBefore(run), of = JSON.stringify([run.seed, run.act, before, map.stops.map((s) => [s.id, s.kind, s.to])]);
  if (kept?.of === of) return kept.home;
  const held = atTheEnd(run), last = map.stops.find((s) => s.kind === LAST_STOP), waits = held[run.act - 1];
  const people = shuffled(run.seed, `santa/houses/${run.act}` as never, everybody(run).filter((d) => !before.includes(d.id))).filter((d) => !held.includes(d));
  if (last !== undefined && waits !== undefined) home.set(last.id, waits);
  const houses = map.stops.filter((s) => HOUSE.has(s.kind) && !home.has(s.id)).sort((a, b) => a.row - b.row), who = handOut(map, houses, people.length);
  for (const [i, house] of houses.entries()) { const d = people[who[i]!]; if (d !== undefined) home.set(house.id, d); }
  // Nobody's name is on two houses of a night: another in each act, and another again for the second house of one of them.
  const often = new Map<string, number>();
  for (const [stop, d] of home) { const n = often.get(d.id) ?? 0; often.set(d.id, n + 1); home.set(stop, calledIn(d, run.act, n)); }
  kept = { of, home };
  return home;
}

/** Who sleeps in the house at this stop, by its id; null where there is no fight. Nobody lives in two houses of one road, or is met again in a later act. */
export const livesAt = (run: RunState, stop: string): Developer | null => livesHere(run).get(stop) ?? null;
