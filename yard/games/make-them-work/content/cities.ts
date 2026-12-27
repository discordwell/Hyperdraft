// Where the run goes: a small town, then three cities, each larger than the one before. One of its act's list is drawn
// for each run; how its plan is drawn is client/plans.ts. Every stop on it is an appointment in the calendar of whoever
// waits at the end of the act: it has its hour, one sees who or what it is, and where somebody is double-booked the way
// forks (letter 692).

import type { Chart, Die, MapOf, Stop, StopKind } from "../../../packages/run/src/index.ts";
import { ahead, pick, rows } from "../../../packages/run/src/index.ts";
import { GROUPS } from "../fight/people.ts";
import type { Mine } from "./index.ts";
import { RIVAL } from "./who.ts";

/** `sight`: what is seen or heard there as he gets up. Nobody explains it. */
export type City = { readonly act: number; readonly name: string; readonly sight: string };

export const CITIES: Readonly<Record<string, City>> = {
  dayton: { act: 1, name: "Dayton, Ohio", sight: "A wing sticks out of a neighbour's garage." },
  madison: { act: 1, name: "Madison, Wisconsin", sight: "A plastic flamingo in your grass. Only the head shows." },
  muncie: { act: 1, name: "Muncie, Indiana", sight: `A man with a notebook on the sidewalk, looking from ${RIVAL} to you.` },
  akron: { act: 1, name: "Akron, Ohio", sight: `${RIVAL} mows the devil strip too.` },
  duluth: { act: 1, name: "Duluth, Minnesota", sight: `The bridge is up. ${RIVAL} runs on the spot in front of it.` },
  syracuse: { act: 1, name: "Syracuse, New York", sight: "A traffic light with the green on top." },
  binghamton: { act: 1, name: "Binghamton, New York", sight: "A carousel, and a line of people each holding one piece of litter." },
  yakima: { act: 1, name: "Yakima, Washington", sight: "A sign: THE PALM SPRINGS OF WASHINGTON." },
  lincoln: { act: 1, name: "Lincoln, Nebraska", sight: "The lunch board of the diner: chili with a cinnamon roll." },
  mobile: { act: 1, name: "Mobile, Alabama", sight: `Beads in the tree. ${RIVAL} is up there getting them out.` },
  pueblo: { act: 1, name: "Pueblo, Colorado", sight: "A burger in a bowl, somewhere under the chile." },
  altoona: { act: 1, name: "Altoona, Pennsylvania", sight: "Square pizza with a slab of yellow cheese on it. They know." },
  saltlake: { act: 2, name: "Salt Lake City", sight: "Somebody walks down the corridor in ski boots. It is 5:30." },
  raleigh: { act: 2, name: "Raleigh", sight: "Somebody is defending his doctorate to the ice machine. It is 5:30." },
  pittsburgh: { act: 2, name: "Pittsburgh", sight: "Six alarms next door, four minutes apart. It is 5:30." },
  austin: { act: 3, name: "Austin", sight: "A man screams in an ice bath. Then he does it again for the camera. It is 4:30." },
  boston: { act: 3, name: "Boston", sight: "Rowers on the river, and somebody small with a megaphone. It is 4:30." },
  washington: { act: 3, name: "Washington", sight: "Through the wall: \"Let's circle back.\" It is 4:30." },
  newyork: { act: 4, name: "New York", sight: "A mower, far above you. It is seven on the dot." },
  sanfrancisco: { act: 4, name: "San Francisco", sight: "A calm voice through the wall, all night." },
};

const promised = (fights: number, most: number) => [{ kinds: ["fight", "hard"] as const, least: fights, most }, { kinds: ["unknown"] as const, least: 1, most: 3 }];
/** What the acts have in common: offices everywhere, a job fair on every way, a break room before the last building. */
const act = (n: number, wide: readonly number[], fair: readonly [number, number], fights: readonly [number, number]): MapOf<Mine> =>
  rows<Mine>({
    rows: n, ends: wide.slice(0, 2), wide, ways: { apart: 2, fork: 2, join: 1 }, whole: { 0: "fight", [n - 1]: "rest" }, across: [{ kind: "shop", from: fair[0], to: fair[1] }],
    others: { fight: { weight: 5 }, unknown: { weight: 4 }, hard: { weight: 3, from: 2 }, rest: { weight: 1, from: 3 } },
    promises: promised(...fights), once: ["shop", "hard", "rest"], forks: "differ",
  });

const ACTS: readonly { readonly rows: number; readonly map: MapOf<Mine> }[] = [
  { rows: 5, map: act(5, [2, 3], [2, 3], [1, 3]) },
  { rows: 6, map: act(6, [2, 3], [2, 4], [2, 4]) },
  { rows: 7, map: act(7, [3], [2, 5], [2, 5]) },
  { rows: 8, map: act(8, [3, 4], [2, 6], [3, 6]) },
];
/** How many stops each act has, its last building counted. */
export const DEPTHS: readonly number[] = ACTS.map((a) => a.rows + 1);

/** The hours of each act's appointments, stop by stop. The first act is the rival's Saturday; every one after begins earlier than a person should be up. */
export const HOURS: readonly (readonly string[])[] = [
  ["7:00", "7:40", "8:30", "10:00", "11:00", "12:00"],
  ["5:30", "7:00", "8:30", "10:00", "12:00", "2:00", "4:00"],
  ["4:30", "6:00", "7:30", "9:00", "11:00", "1:00", "3:00", "5:00"],
  ["3:00", "4:30", "6:00", "8:00", "10:00", "12:00", "2:00", "4:00", "6:00"],
];
export const DAYS: readonly string[] = ["Saturday", "Tuesday", "Thursday", "Friday"];

/** What the plan puts on a stop beside its kind. `bus`: the night bus is parked outside this fight, and she fights it beside him; one in each act. */
export type More = { readonly city: string; readonly bus?: true };
/** How many fights of the run are won before this one, near enough: an act has nine rows at most. */
export const wonOf = (o: { readonly act: number; readonly chart: { readonly stops: readonly { readonly been: string; readonly kind: string }[] } }): number => (o.act - 1) * 4 + o.chart.stops.filter((s) => s.been === "taken" && (s.kind === "fight" || s.kind === "hard" || s.kind === "boss")).length - 1;
export const moreOf = (s: Pick<Stop<string>, "more">): More | undefined => s.more as More | undefined;

type Laid = Stop<StopKind<Mine>>;
/** Says at every fight who is in it, so that one sees it ahead: nobody twice on one way where the act has somebody else, and the mild one first. */
function met(d: Die, act: number, stops: readonly Laid[]): ReadonlyMap<string, string> {
  const who = new Map<string, string>(), before = new Map<string, ReadonlySet<string>>();
  for (const s of [...stops].sort((a, b) => a.row - b.row)) {
    const seen = new Set(stops.filter((x) => x.next.includes(s.id)).flatMap((x) => [...(before.get(x.id) ?? []), who.get(x.id) ?? []].flat()));
    before.set(s.id, seen);
    if (s.kind !== "fight" && s.kind !== "hard") continue;
    const all = Object.keys(GROUPS).filter((id) => GROUPS[id]!.act === act && GROUPS[id]!.rank === s.kind);
    const soft = all.filter((id) => GROUPS[id]!.soft === true), rest = all.filter((id) => GROUPS[id]!.soft !== true), here = [...who].filter(([id]) => stops.find((x) => x.id === id)?.row === s.row).map(([, g]) => g);
    const fresh = rest.filter((id) => !seen.has(id));
    const other = (of: readonly string[]): string[] => of.filter((id) => !here.includes(id));
    // Two doors beside each other are never the same office while there is another one.
    who.set(s.id, pick(d, (s.row === 0 && s.kind === "fight" ? [other(soft), other(rest), soft] : [other(fresh), fresh, rest]).find((x) => x.length > 0) ?? all));
  }
  return who;
}

/** Who is at the end of the last act is a matter of which city it is (the owner, 2026-12-27: "eventually ending in either New York or San Francisco"). */
const LAST: Readonly<Record<string, readonly string[]>> = { newyork: ["rooflawn", "plsfix", "smalltable"], sanfrancisco: ["posted", "lighthouse"] };

export const map: MapOf<Mine> = {
  kinds: ACTS[0]!.map.kinds,
  ahead: ({ chart, path }) => ahead(chart, path),
  draw(d, n) {
    const city = pick(d, Object.keys(CITIES).filter((id) => CITIES[id]!.act === n));
    const { stops } = ACTS[n - 1]!.map.draw(d, n), who = met(d, n, stops);
    const last = LAST[city] === undefined ? {} : { group: pick(d, LAST[city]) };
    const fights = stops.filter((s) => who.has(s.id)), later = fights.filter((s) => s.row > 0);
    const bus = pick(d, later.length > 0 ? later : fights).id;
    return { stops: stops.map((s) => ({ ...s, ...(s.kind === "boss" ? last : who.has(s.id) ? { group: who.get(s.id)! } : {}), more: { city, ...(s.id === bus ? { bus: true } : {}) } })) };
  },
};

/** Which city a chart is of. */
export const cityOf = (chart: Pick<Chart<StopKind<Mine>>, "stops">): string => moreOf(chart.stops[0] ?? {})?.city ?? "dayton";
