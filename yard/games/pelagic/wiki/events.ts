// The Unknowns as the wiki of every game lists its events (packages/wiki/src/entries.ts `EventEntry`), and the stops of the
// map. Both are read off the game: the Unknowns from unknowns.ts, a stop's line from its term (content/terms.ts).

import type { EventEntry, EventKind, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import { STOP } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { KINDS, MAP } from "../content/map.ts";
import { TERM } from "../content/term-ids.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { numberWord } from "../mechanics/fall/words.ts";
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
const eco = game.content.economy, { boss } = fallTuning(game).catch;
/** The last stop of an act has no word of its own: its page in RULES (content/terms.ts) is told here. */
const BOSS: StopEntry = {
  id: "boss",
  name: MAP.last.word,
  line: `A Boss is the hunter at the foot of an act. In Acts 1 and 2 it pays ${boss} catch, one of two keepsakes that only it gives, and one of ${numberWord(eco.offerSize)} rare cards.`,
  pic: "place/boss",
  text: terms.pages!.find((p) => p.id === "boss")!.text.split("\n"),
};
export const stops: readonly StopEntry[] = [...Object.values(STOP).map((id): StopEntry => ({ id, name: KINDS[id].word, line: terms.terms.find((t) => t.id === TERM_OF[id])!.short, pic: `place/${id}`, word: TERM_OF[id] })), BOSS];
