// The Unknowns as the wiki of every game lists its events (packages/wiki/src/entries.ts `EventEntry`), and the stops of the
// map. Both are read off the game: the Unknowns from unknowns.ts, a stop's line from its term (content/terms.ts).

import type { EventEntry, EventKind, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import { STOP } from "../content/keys.ts";
import { KINDS } from "../content/map.ts";
import { TERM } from "../content/term-ids.ts";
import { terms } from "./terms.ts";
import { UNKNOWNS, UNPAID, bringsSaid } from "./unknowns.ts";

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

export const eventKinds: readonly EventKind[] = [
  { id: STOP.unknown, name: "Unknowns", line: `You see which one it is when you get there, and take one of its ways. ${UNPAID}`, stop: STOP.unknown, pic: "glyph:stop-unknown" },
];

export const events: readonly EventEntry[] = UNKNOWNS.map((u): EventEntry => {
  const brings = bringsSaid(u);
  return {
    id: u.id,
    name: u.name,
    kind: STOP.unknown,
    act: u.act,
    pic: `met/${u.id}`,
    ways: u.ways.map((w): Way => ({ name: w.name, ...(w.price === "free" ? {} : { asks: cap(w.price) }), gives: w.gives === "" ? "Nothing" : cap(w.gives) })),
    ...(brings === null ? {} : { note: brings }),
  };
});

const TERM_OF = { ...TERM, shop: TERM.cleaners };
export const stops: readonly StopEntry[] = Object.values(STOP).map((id) => ({ id, name: KINDS[id].word, line: terms.terms.find((t) => t.id === TERM_OF[id])!.short, pic: `glyph:stop-${id}`, word: TERM_OF[id] }));
