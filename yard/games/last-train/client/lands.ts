// Which land the line runs through at a stop. An act is a journey of four stretches passed in order, each unlike the one
// before, so whoever looks up knows how far she has come; and whoever waits at its end has a land of his own, that no run
// has seen before it meets him (29 December 2026). The act's night holds through all of it: violet, iron blue, bottle green.
// How each is painted and cut: art/lands.py. What moves in it: rail/land.ts.

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { LtObs } from "./shape.tsx";
import { encounterOf } from "./table.tsx";

type ActNo = 1 | 2 | 3;
type Stretch = { readonly from: number; readonly land: string };

/** Each act's stretches, by the map's row each begins on (0 the act's first stop, 10 its last station). */
const ROAD = {
  1: [{ from: 0, land: "yards" }, { from: 3, land: "bottoms" }, { from: 6, land: "backs" }, { from: 9, land: "stumps" }],
  2: [{ from: 0, land: "flats" }, { from: 3, land: "commute" }, { from: 6, land: "mill" }, { from: 9, land: "baggage" }],
  3: [{ from: 0, land: "rims" }, { from: 3, land: "moonback" }, { from: 6, land: "frozen" }, { from: 9, land: "trestle" }],
} as const satisfies Readonly<Record<ActNo, readonly Stretch[]>>;

/** The land a boss waits in, where he has one of his own. */
const BOSS = {
  a1_hangman: "siding",
  a1_queen: "landing",
  a1_show: "bottles",
  a2_town: "models",
  a2_furnace: "leftovers",
  a2_copies: "casts",
  a3_devil: "rim",
  a3_devil_table: "house",
  a3_devil_moon: "flies",
} as const satisfies Readonly<Record<string, string>>;

/**
 * What a fight has in its name stands in the country it is fought in, whatever stretch that is (art/lands.py `PLACES`): the
 * yard's gate, the fence its riders are putting up, the crossing and the dairy the milk train is due through.
 */
const NAMED = {
  a1_gate: "gate",
  a1_fences: "wire",
  a1_crossing: "dairy",
  a1_paint: "rodeo",
  a1_gap: "torn",
  a1_notice: "farm",
  a2_slag: "slag",
  a2_cold: "ice",
  a2_table: "roundhouse",
  a2_wire: "haywire",
  a2_band: "bandstand",
  a2_committee: "meeting",
  a3_saws: "sawn",
  a3_ties: "ties",
  a3_mail: "post",
  a3_veil: "graves",
  a3_birds: "nests",
  a3_hounds: "kennels",
} as const satisfies Readonly<Record<string, string>>;

export type LandId = (typeof ROAD)[ActNo][number]["land"] | (typeof BOSS)[keyof typeof BOSS];

/** The land each act's line begins in: what the act's other lands share with it (the track, the wayside, the smoke) is cut with it. */
export const HOME = { 1: "yards", 2: "flats", 3: "rims" } as const satisfies Readonly<Record<ActNo, LandId>>;

const actNo = (act: number): ActNo => Math.max(1, Math.min(3, act)) as ActNo;
const bossLand = (id: string | undefined): LandId | undefined => (id === undefined ? undefined : (BOSS as Readonly<Record<string, LandId>>)[id]);
/** Where whoever waits at the end of this run's act does. */
const lastLand = (o: LtObs, act: number): LandId | undefined => bossLand(o.bosses?.[act - 1] ?? (game.content.acts.find((x) => x.act === act)?.boss.fallback as string | undefined));

/** The land at a row of an act's map. */
export const landOnRow = (act: number, row: number): LandId => ROAD[actNo(act)].filter((s) => s.from <= Math.max(0, row)).at(-1)!.land;

/** The land she is in. */
export function landAt(o: LtObs): LandId {
  const { act, map } = o.inner.run;
  const stop = map?.stops.find((s) => s.id === map.at);
  // What a boss's fight paid is taken in his land still: she stands on his stop.
  return bossLand(encounterOf(o)?.case.id as string | undefined) ?? (stop?.kind === LAST_STOP ? lastLand(o, act) : undefined) ?? landOnRow(act, stop?.row ?? 0);
}

/** What the fight she is in has in its name, by its picture's; undefined for none. */
export const standsIn = (o: LtObs): string | undefined => (NAMED as Readonly<Record<string, string>>)[encounterOf(o)?.case.id ?? ""];

/** The lands from her next stop to the end of the act's line, in their order. */
export function landsAhead(o: LtObs): readonly LandId[] {
  const { act, map } = o.inner.run;
  const row = map?.stops.find((s) => s.id === map.at)?.row ?? -1;
  const boss = lastLand(o, act);
  const rows = Array.from({ length: Math.max(0, (map?.rows ?? 0) - row - 1) }, (_, i) => landOnRow(act, row + 1 + i));
  return [...new Set([...rows, ...(boss === undefined ? [] : [boss])])];
}

/** A land's painting, the whole of it at rest: what stands in for it until its strips are here, and behind a stop's page. */
export const PLATES: Readonly<Record<LandId, string>> = {
  yards: "bg/low_country/line",
  bottoms: "bg/low_country/bottoms",
  backs: "bg/low_country/backs",
  stumps: "bg/low_country/stumps",
  flats: "bg/steerworks/flats",
  commute: "bg/steerworks/commute",
  mill: "bg/steerworks/mill",
  baggage: "bg/steerworks/baggage",
  rims: "bg/over_the_moon/trestles",
  moonback: "bg/over_the_moon/moonback",
  frozen: "bg/over_the_moon/frozen",
  trestle: "bg/over_the_moon/trestle",
  siding: "bg/low_country/siding",
  landing: "bg/low_country/landing",
  bottles: "bg/low_country/bottles",
  models: "bg/steerworks/models",
  leftovers: "bg/steerworks/leftovers",
  casts: "bg/steerworks/casts",
  rim: "bg/over_the_moon/rim",
  house: "bg/over_the_moon/house",
  flies: "bg/over_the_moon/flies",
};

/** A land by its name, as a scene hands it on (scene.tsx `Running.place`). */
export const landNamed = (name: string): LandId => (Object.hasOwn(PLATES, name) ? (name as LandId) : HOME[1]);
/** The painting of the land she is in. */
export const plateAt = (o: LtObs): string => PLATES[landAt(o)];
