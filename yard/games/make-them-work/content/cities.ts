// Where the run goes: a small town, then three cities, each larger than the one before. One of its act's list is drawn
// for each run; how its plan is drawn is client/plans.ts. Every stop on it is an appointment in the calendar of whoever
// waits at the end of the act: it has its hour, one sees who or what it is, and where somebody is double-booked the way
// forks (letter 692).

import type { Chart, Die, MapOf, RunState, Stop, StopKind } from "../../../packages/run/src/index.ts";
import { ahead, pick, rows } from "../../../packages/run/src/index.ts";
import { BUILDINGS, GROUPS, readWho, standsIn } from "../fight/people.ts";
import type { Mine } from "./index.ts";
import { RIVAL } from "./who.ts";

/** `sight`: what is going on there as he gets up, where it is funny. */
export type City = { readonly act: number; readonly past?: true; readonly name: string; readonly sight?: string; /** What the whole act is called, where it is not only a city, what is said of it as it begins, and of every bed there but the last. */ readonly land?: { readonly name: string; readonly says: string; readonly bed: string } };
/** Act 4 has a name of its own (the owner, 2026-12-30: "it will be called The Frontier"), and one of its places is drawn. */
// The first line is main's, 30 December 2026: "They have started without it" had meant nothing to two of two players ("Without what?").
const FRONTIER = { name: "The Frontier", says: "The road ends here. Nobody waited for it.", bed: "The hotel isn't finished. Your room has three walls and a very good view." } as const;

export const CITIES: Readonly<Record<string, City>> = {
  dayton: { act: 1, name: "Dayton, Ohio" },
  madison: { act: 1, name: "Madison, Wisconsin" },
  muncie: { act: 1, name: "Muncie, Indiana" },
  akron: { act: 1, name: "Akron, Ohio" },
  duluth: { act: 1, name: "Duluth, Minnesota", sight: `The bridge is up. ${RIVAL} is running on the spot in front of it.` },
  syracuse: { act: 1, name: "Syracuse, New York" },
  binghamton: { act: 1, name: "Binghamton, New York" },
  yakima: { act: 1, name: "Yakima, Washington" },
  lincoln: { act: 1, name: "Lincoln, Nebraska" },
  mobile: { act: 1, name: "Mobile, Alabama", sight: `There are still beads in the trees. ${RIVAL} is up there getting them out.` },
  pueblo: { act: 1, name: "Pueblo, Colorado" },
  altoona: { act: 1, name: "Altoona, Pennsylvania" },
  saltlake: { act: 2, name: "Salt Lake City", sight: "Somebody walks down the corridor in ski boots." },
  raleigh: { act: 2, name: "Raleigh", sight: "Somebody is defending his doctorate to the ice machine." },
  pittsburgh: { act: 2, name: "Pittsburgh", sight: "Next door an alarm goes off every four minutes." },
  austin: { act: 3, name: "Austin", sight: "A man screams in an ice bath. Then he does it again for the camera." },
  boston: { act: 3, name: "Boston", sight: "On the river, somebody small is shouting at eight people in a boat." },
  washington: { act: 3, name: "Washington", sight: "Through the wall: \"Let's circle back.\"" },
  newyork: { act: 3, name: "New York", sight: "Far above you somebody is mowing a roof. It is half past four." },
  // Until The Frontier came: no new run is sent there, and one that stands in it goes on.
  sanfrancisco: { act: 4, name: "San Francisco", past: true },
  grandtotal: { act: 4, land: FRONTIER, name: "Grand Total", sight: "The sign at the edge of town says how many people live here. It is a very long sign." },
  openrange: { act: 4, land: FRONTIER, name: "Open Range", sight: "Last night there were four of them outside. This morning there are sixty." },
  careful: { act: 4, land: FRONTIER, name: "Careful", sight: "There is a very small tree in a pot outside your door. The label says: Careful." },
};

const promised = (fights: readonly [number, number], met: number) => [{ kinds: ["fight", "hard"] as const, least: fights[0], most: fights[1] }, { kinds: ["unknown", "ride"] as const, least: met, most: 3 }];
/** What the acts have in common: offices everywhere, a closing-down sale on every way, a bed before the last building. `unknown` is an elevator, `ride` a bus (events.ts). `met`: how many of those any way has at the least. */
const act = (n: number, wide: readonly number[], fair: readonly [number, number], fights: readonly [number, number], met = 1): MapOf<Mine> =>
  rows<Mine>({
    rows: n, ends: wide.slice(0, 2), wide, ways: { apart: 2, fork: 2, join: 1 }, whole: { 0: "fight", [n - 1]: "rest" }, across: [{ kind: "shop", from: fair[0], to: fair[1] }],
    others: { fight: { weight: 5 }, unknown: { weight: 2.2 }, ride: { weight: 2 }, hard: { weight: 3, from: 2 }, rest: { weight: 1, from: 3 } },
    promises: promised(fights, met), once: ["shop", "hard", "rest"], forks: "differ",
  });

// The first act was the shortest of all our games: four offers, and five cards joined in it. Now it has a fight and an encounter more (main, 2026-12-29, after the owner's
// "I do like the slightly longer slightly more complicated acts"; docs/yard/balance/pools.md).
const ACTS: readonly { readonly rows: number; readonly map: MapOf<Mine> }[] = [
  { rows: 7, map: act(7, [2, 3], [2, 5], [2, 3], 2) },
  // As long as the first since each city has rooms of its own to show (the coordinator, 2026-12-30: "longer and a bit more complicated, as act 1 has become").
  // Three fights on every way: with two at the least four of ten had no more than that (counted on 30 December 2026).
  { rows: 7, map: act(7, [2, 3], [2, 5], [3, 4], 2) },
  // Eight stops and then the boss, as act 1 has grown (main, 30 December 2026: "Whoever leaves act 1 should think: oh, it goes on").
  { rows: 8, map: act(8, [3], [2, 6], [3, 5], 2) },
  { rows: 8, map: act(8, [3, 4], [2, 6], [3, 6]) },
];
/** How many stops each act has, its last building counted. */
export const DEPTHS: readonly number[] = ACTS.map((a) => a.rows + 1);

/** The hours of each act's appointments, stop by stop. The first act is the rival's Saturday; every one after begins earlier than a person should be up. */
export const HOURS: readonly (readonly string[])[] = [
  ["7:00", "7:40", "8:20", "9:00", "9:45", "10:30", "11:15", "12:00"],
  ["5:30", "6:30", "7:30", "8:45", "10:00", "11:30", "1:30", "4:00"],
  ["4:30", "5:30", "6:45", "8:00", "9:30", "11:00", "1:00", "3:00", "5:00"],
  ["3:00", "4:30", "6:00", "8:00", "10:00", "12:00", "2:00", "4:00", "6:00"],
];
/** The hour of an appointment. A calendar that an earlier build wrote may have fewer, and its last building has the last hour all the same. */
export const hourOf = (act: number, s: { readonly row: number; readonly kind: string }): string => (s.kind === "boss" ? HOURS[act - 1]?.at(-1) : HOURS[act - 1]?.[s.row]) ?? "";
export const DAYS: readonly string[] = ["Saturday", "Tuesday", "Thursday", "Friday"];

/** What the plan puts on a stop beside its kind. `bus`: the night bus is parked outside this fight, and she fights it beside him; one in each act. */
export type More = { readonly city: string; readonly bus?: true };
export const moreOf = (s: Pick<Stop<string>, "more">): More | undefined => s.more as More | undefined;

type Laid = Stop<StopKind<Mine>>;
/** Says at every fight who is in it, so that one sees it ahead: nobody twice on one way where the act has somebody else, and the mild one first. */
function met(d: Die, act: number, city: string, stops: readonly Laid[]): { readonly who: ReadonlyMap<string, string>; /** On how many ways through the act one building comes twice. */ readonly twice: number } {
  // `led`: every way to a stop, by the buildings on it.
  const who = new Map<string, string>(), led = new Map<string, readonly (readonly string[])[]>();
  for (const s of [...stops].sort((a, b) => a.row - b.row)) {
    const from = stops.filter((x) => x.next.includes(s.id)), ways = from.length === 0 ? [[]] : from.flatMap((x) => led.get(x.id)!.map((w) => [...w, ...(who.has(x.id) ? [who.get(x.id)!] : [])])), seen = new Set(ways.flat());
    led.set(s.id, ways);
    if (s.kind !== "fight" && s.kind !== "hard") continue;
    const all = Object.keys(GROUPS).filter((id) => GROUPS[id]!.act === act && GROUPS[id]!.rank === s.kind && standsIn(id, city));
    const soft = all.filter((id) => GROUPS[id]!.soft === true), rest = all.filter((id) => GROUPS[id]!.soft !== true), here = [...who].filter(([id]) => stops.find((x) => x.id === id)?.row === s.row).map(([, g]) => g);
    const fresh = rest.filter((id) => !seen.has(id));
    // Nor does one meet the same boss again on one way while there is another one.
    const top = (id: string): string => readWho(BUILDINGS[id]!.top[0])[0], bosses = new Set([...seen].map(top)), anew = (of: readonly string[]): string[] => other(of).filter((id) => !bosses.has(top(id)));
    const other = (of: readonly string[]): string[] => of.filter((id) => !here.includes(id));
    // Where every building has been on some way here, it is one that has been on the fewest: a city has not many of its own.
    const met = (id: string): number => ways.filter((w) => w.includes(id)).length, least = (of: readonly string[]): string[] => ((few) => of.filter((id) => met(id) === few))(Math.min(...of.map(met)));
    // Two doors beside each other are never the same office while there is another one.
    const some = (s.row === 0 && s.kind === "fight" ? [other(soft), other(rest), soft] : [anew(fresh), anew(all.filter((id) => !seen.has(id))), other(fresh), other(all.filter((id) => !seen.has(id))), least(other(all)), other(rest), other(all), fresh, rest]).find((x) => x.length > 0) ?? all;
    // Three times in four it is a building of the city's own, where both are left; in The Frontier always.
    const own = some.filter((id) => BUILDINGS[id]!.city !== undefined);
    who.set(s.id, pick(d, own.length > 0 && own.length < some.length && (CITIES[city]!.land !== undefined || pick(d, [true, true, true, false])) ? own : some));
  }
  return { who, twice: stops.filter((s) => s.kind === "boss").flatMap((s) => led.get(s.id)!).filter((w) => new Set(w).size < w.length).length };
}

/** Who is at the end of an act is a matter of which city it is (the owner, 2026-12-27: "eventually ending in either New York or San Francisco"); a city that is not here has any boss of its act. */
const LAST: Readonly<Record<string, readonly string[]>> = { saltlake: ["retreat"], raleigh: ["cartbarn"], pittsburgh: ["thirteenth"], newyork: ["fatherslawn"], careful: ["bigtree"], sanfrancisco: ["posted", "lighthouse"], openrange: ["lobby"], grandtotal: ["hundredzeros"], austin: ["questions"], boston: ["market"], washington: ["breakfast"] };

/** The stops at the next hour on the other streets: where a bus can let him off if he stays on it. None where nothing but a bed would come after them: another street has to have more on it than one stop. */
export function elsewhere({ chart: { stops }, path }: Pick<RunState<Mine>, "chart" | "path">): readonly Laid[] {
  const at = stops.find((s) => s.id === path.at(-1)), beds = Math.max(...stops.filter((s) => s.kind !== "boss").map((s) => s.row));
  return at === undefined || at.row + 2 >= beds ? [] : stops.filter((s) => s.row === at.row + 1 && !at.next.includes(s.id));
}

/** Whether one of its ways goes past a luxury apartment and another one does not: whoever goes there gives something else up for it. */
function apart(stops: readonly { readonly id: string; readonly row: number; readonly kind: string; readonly next: readonly string[] }[]): boolean {
  const ways = (id: string): readonly boolean[] => {
    const s = stops.find((x) => x.id === id)!, on = [...new Set(s.next.flatMap(ways))];
    return s.kind === "hard" ? [true] : on.length > 0 ? on : [false];
  };
  return new Set(stops.filter((s) => s.row === 0).flatMap((s) => ways(s.id))).size === 2;
}

/** Whether no way on from a stop leads past a shop any more: what is paid in dollars there buys nothing in this act, and in the last one nothing at all. */
export function noShopAfter(stops: readonly { readonly id: string; readonly kind: string; readonly next: readonly string[] }[], id: string): boolean {
  return (stops.find((x) => x.id === id)?.next ?? []).every((n) => stops.find((x) => x.id === n)?.kind !== "shop" && noShopAfter(stops, n));
}
/** So many lines of his list an apartment makes better where no shop comes after it any more: it paid dollars, and "that was no choice" (a player on Hard, 2026-12-30). */
export const NO_SHOP = 2;
/** So many stops one may have to go in a row with nothing to choose, the last building counted. */
const FORCED = 3;
/** The longest road on it without a fork. */
function forced(stops: readonly { readonly id: string; readonly next: readonly string[] }[]): number {
  const from = (id: string): number => (({ next }) => (next.length === 1 ? 1 + from(next[0]!) : 0))(stops.find((x) => x.id === id)!);
  return Math.max(...stops.map((s) => from(s.id)));
}

export const map: MapOf<Mine> = {
  kinds: ACTS[0]!.map.kinds,
  ahead: (s) => [...ahead(s.chart, s.path), ...(s.own.roams === true ? elsewhere(s) : [])].sort((a, b) => a.col - b.col),
  draw(d, n) {
    const city = pick(d, Object.keys(CITIES).filter((id) => CITIES[id]!.act === n && CITIES[id]!.past !== true));
    let { stops } = ACTS[n - 1]!.map.draw(d, n);
    // Whoever finds somebody higher up in the first act may build the whole run on them, and an apartment is where they are at home (main, 2026-12-28).
    const fits = (s: typeof stops): number => forced(s) + (n === 1 && !apart(s) ? 100 : 0);
    // After the first elevator of an act there was no choice left to its end (a player at a desk, 2026-12-30): on half of all ways one went four stops or more without one.
    for (let i = 0; i < 60 && fits(stops) > FORCED; i++) ((x) => fits(x) < fits(stops) && (stops = x))(ACTS[n - 1]!.map.draw(d, n).stops);
    // A city has few rooms of its own: it is drawn again until no way leads through one of them twice, or as good as that goes.
    let best = met(d, n, city, stops);
    for (let i = 0; i < TRIES && best.twice > 0; i++) ((x) => x.twice < best.twice && (best = x))(met(d, n, city, stops));
    const { who } = best;
    const last = LAST[city] === undefined ? {} : { group: pick(d, LAST[city]) };
    const fights = stops.filter((s) => who.has(s.id)), later = fights.filter((s) => s.row > 0);
    const bus = pick(d, later.length > 0 ? later : fights).id;
    return { stops: stops.map((s) => ({ ...s, ...(s.kind === "boss" ? last : who.has(s.id) ? { group: who.get(s.id)! } : {}), more: { city, ...(s.id === bus ? { bus: true } : {}) } })) };
  },
};

const TRIES = 40;
/** Which city a chart is of. */
export const cityOf = (chart: Pick<Chart<StopKind<Mine>>, "stops">): string => moreOf(chart.stops[0] ?? {})?.city ?? "dayton";
