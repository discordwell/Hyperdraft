// The kinds of card a piece's own words name: a part, a gift of the gods' or a card on offer counts those of her deck under
// its words (fit.ts, client/fit.tsx), and says nothing else of what it goes with.
//
// The owner, 2026-12-28 (BRIEF 5.237), of that count: "I do like my "unstated combos" where you kind of have to figure it
// out. [...] yes, keep the feature, keep building the feature, but make sure that you're not relying on the feature." So the
// list is closed, and each kind has the `word` that has to stand on the piece itself (test/run.test.ts holds every piece to
// it). Whatever else a piece is good for is its row's `suits` (parts.ts), which no screen tells.

import type { ActKey, CountKey, Kind } from "../types.ts";
import { KINDS } from "../types.ts";
import type { PoolCard } from "./cards.ts";
import type { Held, HeldCard } from "./parts.ts";
import { KIND_WORD, figure } from "./say.ts";
import { LINE_TUNING } from "./tuning.ts";

export type Name = Kind | "style" | "plain" | "saysRide" | "free" | "dear" | "copied" | "most";

type NameRow = {
  /** What stands on every piece that names them. */
  readonly word: string;
  /** What the count calls them, before "in your deck". */
  readonly called: (h: Held) => string;
  readonly is: (c: HeldCard, h: Held) => boolean;
};

const printsAt = (c: HeldCard, k: Kind): boolean => (c.card.symbols?.[c.tier]?.[k] ?? 0) > 0;
const clausesAt = (c: HeldCard) => c.card.fx?.[c.tier] ?? [];
/** Whether it puts a symbol of the kind on the bar as she has it: the one it prints, or one its clauses put there. */
const puts = (k: Kind) => (c: HeldCard): boolean => printsAt(c, k) || clausesAt(c).some((x) => x.do.some((d) => (d.act === "put" || d.act === "become") && d.kind === k));
const trick = (c: HeldCard): boolean => KINDS.some((k) => printsAt(c, k));
export const plainNow = (c: HeldCard): boolean => c.card.style !== true && c.card.points !== undefined && !trick(c);
/** The kind she holds most of, as the offers go by it (data.ts `mostKind`). */
const mostOf = (h: Held): Kind => ((n: (k: Kind) => number) => [...KINDS].sort((a, b) => n(b) - n(a))[0]!)((k) => h.cards.filter((c) => c.card.kind === k).length);
const ofKind = (k: Kind): NameRow => ({ word: KIND_WORD[k].one, called: () => KIND_WORD[k].many, is: puts(k) });
const DEAR = LINE_TUNING.parts.heavyCost;

export const NAMES: Readonly<Record<Name, NameRow>> = {
  spin: ofKind("spin"),
  grind: ofKind("grind"),
  hands: ofKind("hands"),
  flip: ofKind("flip"),
  style: { word: "Style", called: () => "Styles", is: (c) => c.card.style === true },
  plain: { word: "plain card", called: () => "plain cards", is: plainNow },
  // What a trick does on a ride, and as a foe hits her on one: both begin with the word (effects.ts `MOMENTS`).
  saysRide: { word: "says Ride", called: () => "cards that say Ride", is: (c) => c.card.style !== true && clausesAt(c).some((x) => x.on === "ride" || x.on === "hit") },
  // By the cost on its face. What another part of hers makes free is for her to see; what one makes dear is no such trick.
  free: { word: "cost 0", called: () => "tricks that cost 0", is: (c, h) => trick(c) && (c.free === true || (c.card.cost[c.tier] === 0 && !h.parts.includes("flat_bar"))) },
  dear: { word: `cost is ${figure(DEAR)} or more`, called: () => `tricks that cost ${figure(DEAR)} or more`, is: (c) => trick(c) && c.card.cost[c.tier] >= DEAR },
  copied: { word: "every copy", called: () => "unfixed cards with a copy", is: (c, h) => c.tier === 0 && h.cards.some((o) => o !== c && o.key === c.key && o.tier === 0) },
  most: { word: "the kind you hold most of", called: (h) => KIND_WORD[mostOf(h)].many, is: (c, h) => c.card.kind === mostOf(h) },
};

/** What a card's words name as they count something, and as they say what is so. */
const COUNTED: Readonly<Partial<Record<CountKey, Name>>> = {
  otherSpins: "spin", spins: "spin", otherGrinds: "grind", grinds: "grind", grindBlock: "grind", handsWithGrip: "hands", hands: "hands",
  otherFlips: "flip", flips: "flip", otherFlipsTurn: "flip", styles: "style",
};
const SAID: Readonly<Partial<Record<ActKey, Name>>> = { pastTwo: "spin", freeGrind: "grind", flipTimes: "flip", turn: "flip", styleTimes: "style", plainTimes: "plain", plainAdds: "plain", lap: "saysRide" };

/** The kind of card a card's own words name at a tier, out of the data they are made from; null for one that names none but itself. */
export function namedBy(card: PoolCard, tier: 0 | 1): Name | null {
  // One that turns the whole bar into a kind counts what it has made of it, and names none of hers.
  const done = (card.fx?.[tier] ?? []).filter((x) => !x.do.some((d) => d.act === "become")).flatMap((x) => x.do);
  const said = done.map((d) => SAID[d.act] ?? (d.act === "stays" && d.keeps === "spins" ? "spin" : undefined) ?? (d.per === undefined ? undefined : COUNTED[d.per]));
  return [card.reader === undefined ? undefined : COUNTED[card.reader.count], ...said].find((n) => n !== undefined) ?? null;
}
