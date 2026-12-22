// Only Skating's kinds of deck (`Game.deckKinds`; packages/core/src/deck-kinds.ts), read off what each card prints and
// says (mechanics/line/cards.ts), so a card added to the pool is in its kinds with no line here: the four kinds of trick,
// each its own way to win (docs/yard/only-skating/engines.md); the Long Ride, which lands late and is paid for each ride
// and each hit taken on the way; the Groove, every kind at once for the mix's multiplier; and the pool's own, which ask for
// no kind of trick (docs/yard/only-skating/pool.md).

import type { CardId, DeckKind } from "../../../packages/core/src/index.ts";
import type { PoolCard } from "../mechanics/line/cards.ts";
import { POOL } from "../mechanics/line/cards.ts";
import type { ActKey, CountKey, Kind, Moment, Purse, Reader } from "../mechanics/types.ts";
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
const rides = (c: PoolCard): boolean => c.reader?.count === "ridden" || clauses(c).some((x) => RIDING.has(x.on) || x.do.some((d) => HANGS.has(d.act)));
const mixes = (c: PoolCard): boolean => printed(c).length > 1 || c.reader?.count === "kinds" || clauses(c).some((x) => x.do.some((d) => MIXES.has(d.act)));

/** Whether a card's clauses do, count or wait for one of these. */
const says = (o: { readonly acts?: readonly ActKey[]; readonly counts?: readonly CountKey[]; readonly on?: readonly Moment[] }) => (c: PoolCard): boolean =>
  clauses(c).some((x) => o.on?.includes(x.on) === true || x.do.some((d) => o.acts?.includes(d.act) === true || (d.per !== undefined && o.counts?.includes(d.per) === true)));
/** Whether a card is paid for from this purse. */
const paidIn = (purse: Purse) => (c: PoolCard): boolean => clauses(c).some((x) => x.purse === purse);
const either = (...of: readonly ((c: PoolCard) => boolean)[]) => (c: PoolCard): boolean => of.some((is) => is(c));

/** Every card a run may come by: the starter's are in every deck, and a `special` card no offer deals. */
const cards = (is: (c: PoolCard) => boolean): readonly CardId[] => CARD_KEYS.filter((k) => POOL[k].rarity !== "starter" && POOL[k].rarity !== "special" && is(POOL[k])).map(card);

/** The fewest cards that make a kind of deck one she can set out to draft. */
const ENOUGH = 3;

const KINDS_OF_DECK: readonly DeckKind[] = [
  { id: "spin", name: "Spins", cards: cards(isOf("spin")) },
  { id: "grind", name: "Grinds", cards: cards(isOf("grind")) },
  { id: "hands", name: "Hands", cards: cards(isOf("hands")) },
  { id: "flip", name: "Flips", cards: cards(isOf("flip")) },
  { id: "ride", name: "the Long Ride", cards: cards(rides) },
  { id: "groove", name: "the Groove", cards: cards(mixes) },
  { id: "slam", name: "the Slam", cards: cards(says({ acts: ["wipe", "softFall"], on: ["wipeOut"] })) },
  { id: "purse", name: "the Purse", cards: cards(either(paidIn("coin"), says({ acts: ["coin"] }))) },
  { id: "hand", name: "the Full Hand", cards: cards(either(paidIn("hand"), says({ counts: ["inHand"] }))) },
  { id: "small", name: "the Small Deck", cards: cards(either(says({ on: ["shuffle"] }), (c) => c.snaps !== undefined)) },
  { id: "quickfire", name: "Quickfire", cards: cards(says({ acts: ["land", "landAll"], counts: ["landings"] })) },
  { id: "burner", name: "the Burner", cards: cards(says({ acts: ["clear", "shave"], on: ["shed"] })) },
  { id: "crowd", name: "the Crowd", cards: cards(either((c) => c.calls === true, says({ acts: ["flinch"], counts: ["foes", "moreFoes", "foesHit", "coming"] }))) },
  { id: "blood", name: "the Blood Deck", cards: cards(says({ acts: ["lose"], on: ["hurt"], counts: ["lost"] })) },
  { id: "endless", name: "the Endless Trick", cards: cards(says({ acts: ["stays", "times", "again"], counts: ["before"] })) },
];

export const DECK_KINDS: readonly DeckKind[] = KINDS_OF_DECK.filter((k) => k.cards.length >= ENOUGH);
