// The events and the stops of the road as the one wiki reads them (yard-trunk packages/wiki/src/entries.ts `Entries`:
// `events`, `eventKinds`, `stops`): the rows of road.ts and parts.ts in its form. An event is `v:<id>`, a stop `s:<id>`.
// The names in a text are left bare: whoever writes the file links them. Its types stand here until this branch has that
// file, field for field, and give way to it then.
//
// 2026-12-24, the owner: "if I had the cow who reveals unknown events, to actually be able to look up what those are in the wiki!"

import { EVENTS } from "../content/events/index.ts";
import { STOPS, stopSays } from "./parts.ts";
import type { Happening, HappeningWay } from "./road.ts";
import { HAPPENINGS } from "./road.ts";

type Address = `${"e" | "u" | "v"}:${string}`;
type Entry = { readonly id: string; readonly name: string; readonly waits?: { readonly act?: number }; readonly asks?: readonly string[] };
export type Way = { readonly name: string; readonly asks?: string; readonly gives: string; readonly leads?: readonly Address[] };
export type EventEntry = Entry & {
  readonly kind: string;
  readonly act?: number;
  readonly pic?: string;
  readonly says?: { readonly by?: string; readonly text: string };
  readonly text?: string;
  readonly ways?: readonly Way[];
  readonly note?: string;
};
export type EventKind = { readonly id: string; readonly name: string; readonly line?: string; readonly stop?: string; readonly pic?: string };
export type StopEntry = Entry & { readonly line: string; readonly pic?: string; readonly text?: readonly string[]; readonly word?: string };

/** The sign a stop has on the map, by the id it is listed under: the client's own (client/chart.tsx `mapGlyphs`). */
const SIGN: Readonly<Record<string, string>> = { fight: "hit", "hard-fight": "elite", "pick-up": "flatcar", wreck: "relic", water: "water", shop: "shop", unknown: "unknown" };

/** Each kind of stop there is on the way, but the boss at its end. */
export const stops: readonly StopEntry[] = STOPS.map(({ id, name, line }) => ({ id, name, line, pic: `glyph:${SIGN[id]}`, text: stopSays(id), word: id }));

export const eventKinds = [
  { id: "unknown", name: "At an Unknown stop", line: "None comes twice in a run.", stop: "unknown", pic: "glyph:unknown" },
  { id: "offer", name: "The Devil's offers", line: "He may stand at an Unknown stop, with two of them.", stop: "unknown", pic: "char/devil/idle" },
  { id: "wreck", name: "At a Wreck", stop: "wreck", pic: "glyph:relic" },
  { id: "rider", name: "At a Pick-up", line: "Two riders wait, and you can stop for one.", stop: "pick-up", pic: "glyph:flatcar" },
] as const satisfies readonly EventKind[];

const kindOf = (h: Happening): (typeof eventKinds)[number]["id"] => (Object.hasOwn(EVENTS, h.key) ? "unknown" : h.key === "deal" ? "offer" : h.key === "wreck" ? "wreck" : "rider");

/** What only some runs may choose says so before what it costs. */
const asksOf = (w: HappeningWay): string => [w.when, w.costs].filter((x) => x !== undefined && x !== "").join(": ");
const way = (w: HappeningWay): Way => ({ name: w.name, ...(asksOf(w) === "" ? {} : { asks: asksOf(w) }), gives: w.gives, ...(w.leads.length === 0 ? {} : { leads: w.leads as readonly Address[] }) });

export const events: readonly EventEntry[] = HAPPENINGS.map((h) => ({
  id: h.key,
  name: h.name,
  ...(h.act === 1 ? {} : { waits: { act: h.act } }),
  asks: h.asks,
  kind: kindOf(h),
  act: h.act,
  ...(h.picture === null ? {} : { pic: h.picture }),
  ...(h.says === null ? {} : { says: h.says }),
  text: h.where,
  ways: h.ways.map(way),
  note: h.note,
}));
