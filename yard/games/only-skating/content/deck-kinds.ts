// Only Skating's six kinds of deck (`Game.deckKinds`; packages/core/src/deck-kinds.ts), read off what each card prints and
// says (mechanics/line/cards.ts), so a card added to the pool is in its kinds with no line here: the four kinds of trick,
// each its own way to win (docs/yard/only-skating/engines.md); the Long Ride, which lands late and is paid for each ride
// and each hit taken on the way; and the Groove, every kind at once for the mix's multiplier.

import type { CardId, DeckKind } from "../../../packages/core/src/index.ts";
import type { PoolCard } from "../mechanics/line/cards.ts";
import { POOL } from "../mechanics/line/cards.ts";
import type { ActKey, Kind, Moment, Reader } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { CARD_KEYS, card } from "./keys.ts";

/** What a clause waits for that only a ride brings: the ride itself, and their turn with her still in the air. */
const RIDING: ReadonlySet<Moment> = new Set(["ride", "hurt", "hit"]);
/** What a clause does with a ride's closing-in hit, and with the whole bar. */
const HANGS: ReadonlySet<ActKey> = new Set(["hang"]);
const MIXES: ReadonlySet<ActKey> = new Set(["fill", "double"]);
/** The kind a reader counts, for the plain cards that print none; and the count that is a ride's. */
const COUNTS: Readonly<Partial<Record<Reader["count"], Kind>>> = { grindBlock: "grind", otherGrinds: "grind", otherSpins: "spin", otherFlips: "flip", handsWithGrip: "hands" };

const clauses = (c: PoolCard) => (c.fx ?? []).flat();
const printed = (c: PoolCard): readonly Kind[] => KINDS.filter((k) => (c.symbols ?? []).some((s) => (s[k] ?? 0) > 0));

const isOf = (k: Kind) => (c: PoolCard): boolean => c.kind === k || printed(c).includes(k) || (c.reader !== undefined && COUNTS[c.reader.count] === k);
const rides = (c: PoolCard): boolean => c.reader?.count === "paidRides" || clauses(c).some((x) => RIDING.has(x.on) || x.do.some((d) => HANGS.has(d.act)));
const mixes = (c: PoolCard): boolean => printed(c).length > 1 || c.reader?.count === "kinds" || clauses(c).some((x) => x.do.some((d) => MIXES.has(d.act)));

/** Every card a run may come by: the starter's are in every deck, and a `special` card no offer deals. */
const cards = (is: (c: PoolCard) => boolean): readonly CardId[] => CARD_KEYS.filter((k) => POOL[k].rarity !== "starter" && POOL[k].rarity !== "special" && is(POOL[k])).map(card);

export const DECK_KINDS: readonly DeckKind[] = [
  { id: "spin", name: "Spins", cards: cards(isOf("spin")) },
  { id: "grind", name: "Grinds", cards: cards(isOf("grind")) },
  { id: "hands", name: "Hands", cards: cards(isOf("hands")) },
  { id: "flip", name: "Flips", cards: cards(isOf("flip")) },
  { id: "ride", name: "the Long Ride", cards: cards(rides) },
  { id: "groove", name: "the Groove", cards: cards(mixes) },
];
