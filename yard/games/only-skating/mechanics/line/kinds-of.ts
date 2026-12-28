// What a card of the pool is to a kind of deck, read off what it prints and what its clauses say (`cards.ts` `PoolCard`):
// which kind of trick it counts for, whether it rides, mixes, is paid for in coin. The kinds of deck are made of these
// (content/deck-kinds.ts), and a board part's row says by them which cards it works with (`parts.ts` `works`).

import type { ActKey, CountKey, Kind, Moment, Purse, Reader } from "../types.ts";
import { KINDS } from "../types.ts";
import type { CardKey } from "../../content/keys.ts";
import type { PoolCard } from "./cards.ts";

export type Reads = (c: PoolCard) => boolean;

/** A card as she has it. */
export type AsHeld = { readonly card: PoolCard; readonly tier: 0 | 1 };

/** What a clause waits for that only a ride brings: the ride itself, and their turn with her still in the air. */
const RIDING: ReadonlySet<Moment> = new Set(["ride", "hurt", "hit"]);
/** What a clause does with a ride's closing-in hit, with what a ride brings, and with the whole bar. */
const HANGS: ReadonlySet<ActKey> = new Set(["hang", "closingTimes", "lap"]);
const MIXES: ReadonlySet<ActKey> = new Set(["fill", "double"]);
/** The kind a reader counts, for the plain cards that print none; and the count that is a ride's. */
const COUNTS: Readonly<Partial<Record<Reader["count"], Kind>>> = { grindBlock: "grind", otherGrinds: "grind", otherSpins: "spin", otherFlips: "flip", handsWithGrip: "hands" };

const clauses = (c: PoolCard) => (c.fx ?? []).flat();
const printed = (c: PoolCard): readonly Kind[] => KINDS.filter((k) => (c.symbols ?? []).some((s) => (s[k] ?? 0) > 0));

/** A trick puts a symbol on the bar; a plain card puts none, and is no Style. */
export const isTrick: Reads = (c) => printed(c).length > 0;
export const isPlainCard: Reads = (c) => !isTrick(c) && c.style !== true && c.points !== undefined;
/**
 * The same of a card as she has it: one that a fix makes a trick is a plain card until it is fixed, and a Style is no trick.
 * Regression (played by thumb, 2026-12-28): Slate Tape gave Grip for three hand tricks in a deck of two, and drew three: the
 * third was a Boneless, which is a hand trick once it is fixed.
 */
export const putsNow = (k: Kind) => (c: AsHeld): boolean => (c.card.symbols?.[c.tier]?.[k] ?? 0) > 0;
export const isTrickNow = (c: AsHeld): boolean => KINDS.some((k) => putsNow(k)(c));
export const isPlainNow = (c: AsHeld): boolean => !isTrickNow(c) && c.card.style !== true && c.card.points !== undefined;
/** The kind a card is filed under, a Style's too: what the offers go by (`data.ts` `mostKind`). */
export const filedAs = (k: Kind) => (c: Pick<AsHeld, "card">): boolean => c.card.kind === k;
export const isStyle: Reads = (c) => c.style === true;
export const isOf = (k: Kind): Reads => (c) => c.kind === k || printed(c).includes(k) || (c.reader !== undefined && COUNTS[c.reader.count] === k);
export const rides: Reads = (c) => clauses(c).some((x) => RIDING.has(x.on) || x.do.some((d) => HANGS.has(d.act) || d.per === "ridden"));
export const mixes: Reads = (c) => printed(c).length > 1 || c.reader?.count === "kinds" || clauses(c).some((x) => x.do.some((d) => MIXES.has(d.act)));
/** Whether a card's clauses do, count or wait for one of these. */
export const says = (o: { readonly acts?: readonly ActKey[]; readonly counts?: readonly CountKey[]; readonly on?: readonly Moment[] }): Reads => (c) =>
  clauses(c).some((x) => o.on?.includes(x.on) === true || x.do.some((d) => o.acts?.includes(d.act) === true || (d.per !== undefined && o.counts?.includes(d.per) === true)));
/** Whether a card is paid for from this purse. */
export const paidIn = (purse: Purse): Reads => (c) => clauses(c).some((x) => x.purse === purse);
export const either = (...of: readonly Reads[]): Reads => (c) => of.some((is) => is(c));

/** The cards a card does something with, for one that is worth nothing without them: a page that offers it counts them in her deck. */
export const NEEDS: Readonly<Partial<Record<CardKey, (c: AsHeld) => boolean>>> = { lap_of_honour: (c) => says({ on: ["ride"] })(c.card), back_to_basics: isPlainNow };

export const falls = says({ acts: ["wipe", "softFall"], on: ["wipeOut"] });
export const spendsCoin = either(paidIn("coin"), says({ acts: ["coin"], on: ["paid"] }));
export const holdsHand = either(paidIn("hand"), says({ counts: ["inHand"], acts: ["handTimes"] }));
export const landsAgain = says({ acts: ["land", "landAll"], counts: ["landings"] });
export const burnsBar = says({ acts: ["clear", "shave"], on: ["shed"] });
export const fightsCrowds = either((c) => c.calls !== undefined, says({ acts: ["flinch", "landAll"], counts: ["foes", "moreFoes", "coming", "felled"] }));
export const bleeds = says({ acts: ["lose"], on: ["hurt"], counts: ["lost"] });
export const repeats = says({ acts: ["stays", "times", "again"], counts: ["before"] });
export const speaksOfBefore = says({ acts: ["again"], counts: ["before"] });
export const goesRound = either(says({ on: ["shuffle"] }), (c) => c.snaps !== undefined);
