// The law of every skating game: the same trick again in one line is worth less each time (`LineTuning.stale`). The very
// same card counts whole, then half, a quarter, and then for nothing, in all it does but the cards it draws, which stay
// whole, and the energy it gives, which stays whole until the card counts for nothing. A deck of a few cards may go round
// for as long as its cards draw each other, and pays for about two laps.
//
// The owner, 2026-12-23: "So help figure out how to keep the fun but give it some challenge".
//
// It goes by plays: one is counted as it begins (`cardop.ts` `linePlaying`), and whatever says it happens again counts as
// that play did and uses nothing up. A landing makes everything fresh but what she has done in this same turn, so a card
// that lands the line in the middle of a turn does not start the lap over.

import type { CardUid, Effect, EncSim, Op } from "../../../../packages/core/src/index.ts";
import type { ActKey, Bar, BarRead, ByTier, CardLine, Clause, LineCard, LineState, LineTuning, LineView } from "../types.ts";
import { CARD_ACTS, KINDS, LINE, emptyBar } from "../types.ts";
import { clausesOf } from "./effects.ts";
import { shareWord } from "./say.ts";
import { lineTuning } from "./tuning.ts";

/** So much of a thing at this share of it, the half rounded up: a trick that lays one symbol lays it twice, one that lays two lays two, one, one. */
export const worn = (n: number, share: number): number => (share === 1 ? n : Math.round(n * share));

export function wornBar(bar: BarRead, share: number): Bar {
  const out = emptyBar();
  for (const k of KINDS) out[k] = worn(bar[k], share);
  return out;
}

/** What a play goes by: the card itself, or every card of its name. */
const keyOf = (es: EncSim, uid: CardUid): string => (lineTuning(es.game).stale.by === "card" ? String(uid) : (es.run.deck[uid]?.card ?? String(uid)));

/** How often she has played it in this line or this turn, whichever is more: a line goes on over turns, and a turn over a landing in the middle of it. */
function doneBefore(es: EncSim, s: LineState, uid: CardUid): number {
  const key = keyOf(es, uid);
  return Math.max(s.done?.line[key] ?? 0, s.done?.turn[key] ?? 0);
}

const shareAfter = (es: EncSim, uid: CardUid, before: number): number => {
  const { steps } = lineTuning(es.game).stale;
  return neverStale(es, uid) ? 1 : steps[Math.min(before, steps.length - 1)]!;
};

/** Whether a card says of itself that it never goes stale. */
export const neverStale = (es: EncSim, uid: CardUid): boolean => clausesOf(es, uid).some((c) => c.do.some((d) => d.act === "neverStale"));

/** How much of itself a card counts for if she plays it now. */
export const shareNext = (es: EncSim, s: LineState, uid: CardUid): number => shareAfter(es, uid, doneBefore(es, s, uid));

/** How much of itself each card of her hand would count for now, by uid, where that is less than the whole; and which of those she did before this turn alone. */
export function wornNow(es: EncSim, s: LineState): Pick<LineView, "worn" | "wornBefore"> {
  const used = es.enc.piles.hand.map((h) => ({ uid: h.uid, share: shareNext(es, s, h.uid) })).filter((h) => h.share < 1);
  return {
    worn: Object.fromEntries(used.map((h) => [String(h.uid), h.share])),
    wornBefore: used.filter((h) => (s.done?.turn[keyOf(es, h.uid)] ?? 0) === 0).map((h) => String(h.uid)),
  };
}

/** How much of itself the card being played counts for. */
export const shareNow = (es: EncSim, s: LineState, uid: CardUid): number => shareAfter(es, uid, Math.max(0, doneBefore(es, s, uid) - 1));

/** A play begins, and is counted: how much of the card it is. */
export function playCounts(es: EncSim, s: LineState, uid: CardUid): number {
  const share = shareNext(es, s, uid);
  const key = keyOf(es, uid);
  const { line, turn } = s.done ?? NONE;
  s.done = { line: { ...line, [key]: (line[key] ?? 0) + 1 }, turn: { ...turn, [key]: (turn[key] ?? 0) + 1 } };
  return share;
}
const NONE: NonNullable<LineState["done"]> = { line: {}, turn: {} };

/** One card of hers has become another in the middle of her turn (the Stamp of Approval): the new one is as used as the old one was, or a deck that lands itself is made fresh as it goes. */
export function staleTurnsInto(es: EncSim, s: LineState, from: CardUid, to: CardUid): void {
  const was = s.done?.turn[keyOf(es, from)] ?? 0;
  if (was > 0) s.done = { ...s.done!, turn: { ...s.done!.turn, [keyOf(es, to)]: Math.max(was, s.done!.turn[keyOf(es, to)] ?? 0) } };
}

/** Her line has landed. */
export function staleLands(es: EncSim, s: LineState): void {
  if (s.done !== undefined && lineTuning(es.game).stale.fresh !== "fight") s.done = { ...s.done, line: {} };
}

/** Her turn starts: what she did on a line that rode on is still done, and with no line there is nothing it was done in. */
export function staleTurns(es: EncSim, s: LineState): void {
  if (s.done === undefined) return;
  const { fresh } = lineTuning(es.game).stale;
  s.done = { line: fresh === "turn" || (fresh === "line" && s.cards.length === 0) ? {} : s.done.line, turn: {} };
}

/** How much of itself a trick in the line counts for: less than the whole for one done again, nothing for one that was hushed, heckled or refused. */
export const shareOf = (c: LineCard | null): number => c?.share ?? 1;

/** Whether a card lies in the line for anything at all: one played past its last step is no trick of the line's. */
export const counts = (c: LineCard): boolean => c.share !== 0;
/** Whether it still does what cannot be halved (it stays as she lands, nothing leaves the bar while it is there). */
export const holdsOn = (c: LineCard): boolean => worn(1, shareOf(c)) > 0;

/** What stays as printed while the card counts for anything, as she plays it: the cards and the energy, and what only moves cards about or takes symbols off the bar. */
const WHOLE: ReadonlySet<ActKey> = new Set(["draw", "energy", "scry", "redeal", "top", "hand", "later", "clear", "shave"]);
/** Of those, what is worth something later: it is as printed only where it comes at once. */
const AT_ONCE: ReadonlySet<ActKey> = new Set(["draw", "energy"]);
/**
 * And what a card that counts for nothing does all the same: it only moves cards about. It gives no energy, or two that give back what
 * they cost never end a turn; and it takes nothing off the bar, or Primo, which is dearer for each flip there, is never dear.
 */
const STILL: ReadonlySet<ActKey> = new Set(["draw", "scry", "redeal", "top", "hand"]);

/** Whether an act is done as printed by a card at this share of itself: `now`, as she plays it, in her own turn. */
export const staysWhole = (act: ActKey, now: boolean, share: number): boolean => WHOLE.has(act) && (now || !AT_ONCE.has(act)) && (share > 0 || STILL.has(act));
/** The energy a card's face gives at once, at this share. */
export const energyLeft = (n: number, share: number): number => (share > 0 ? n : 0);

/** A card's own operations at this share: its Block, its energy, what it sets for next turn and what it says to the line. Its points and its clauses are the line's to count (`cardop.ts` `join`, `effects.ts` `fire`). */
export function wornOps(effect: Effect, share: number): Effect {
  if (share === 1) return effect;
  return effect.flatMap((op): Op[] => {
    if (op.op === "block" && typeof op.amount === "number") return some({ ...op, amount: worn(op.amount, share) }, worn(op.amount, share));
    if (op.op === "gainEnergy" && typeof op.n === "number") return some(op, energyLeft(op.n, share));
    if (op.op === "delay") return op.effect.flatMap((o) => (o.op === "gainEnergy" && typeof o.n === "number" ? some({ ...op, effect: [{ ...o, n: worn(o.n, share) }] }, worn(o.n, share)) : [op]));
    if (op.op === "mech" && op.id === LINE && (CARD_ACTS as readonly string[]).includes(op.ev) && typeof op.n === "number") return some({ ...op, n: worn(op.n, share) }, worn(op.n, share));
    return [op];
  });
}
const some = (op: Op, n: number): Op[] => (n > 0 ? [op] : []);

// ---- what it says ----------------------------------------------------------------------------------------------------------

/** A clause at this share, as it is said: an amount for each thing counted keeps its fraction, since the count is rounded and never the step. */
function wornClause(c: Clause, share: number): Clause[] {
  if (c.on === "held") return [c];
  const does = c.do.flatMap((d) => (c.on === "play" && staysWhole(d.act, c.next === undefined, share) ? [d] : [{ ...d, n: d.per === undefined ? worn(d.n, share) : d.n * share }].filter((x) => x.n > 0)));
  return does.length === 0 ? [] : [{ ...c, do: does }];
}
export const wornFx = (fx: ByTier<readonly Clause[]>, share: number): ByTier<readonly Clause[]> => [fx[0].flatMap((c) => wornClause(c, share)), fx[1].flatMap((c) => wornClause(c, share))];

/** A card's line data at this share, but for its own points, which are counted with what her parts add to them (`data.ts` `lineHeld`). */
export function wornLine(d: CardLine, share: number): CardLine {
  if (share === 1) return d;
  const each = <T, U>(of: ByTier<T>, f: (x: T) => U): ByTier<U> => [f(of[0]), f(of[1])];
  return {
    ...d,
    symbols: each(d.symbols, (s) => wornBar({ ...emptyBar(), ...s }, share)),
    ...(d.reader === undefined ? {} : { reader: { ...d.reader, per: each(d.reader.per, (n) => n * share) } }),
    ...(d.fx === undefined ? {} : { fx: wornFx(d.fx, share) }),
  };
}

/** What a play comes to at this share: "half", "a quarter", "nothing". */
const comesTo = (share: number): string => (share === 0 ? "nothing" : shareWord(share));

/** The steps in words: "half, then a quarter, then nothing". */
export const stepsSaid = (t: LineTuning): string => t.stale.steps.slice(1).filter((x, i, all) => x !== all[i - 1]).map(comesTo).join(", then ");

/** What stands under the pointer over a trick that lies in the line and is stale. */
export const staleLine = (share: number): string => `Again in this line: it ${countsSaid(share)}`;
const countsSaid = (share: number): string => `counts ${share === 0 ? "for nothing" : comesTo(share)}.`;

/** 2026-12-23, the owner's own words: "Done it already this turn."; and of a card she did before this turn, in a line that has lain over it, "Done it already this line." */
export const AGAIN = { turn: "Done it already this turn.", line: "Done it already this line." } as const;
/** What stands under the pointer over a card of her hand that is stale; the page shows its stamp and the share alone. */
export const againLine = (share: number, when: keyof typeof AGAIN): string => `${AGAIN[when]} It ${countsSaid(share)}`;

/** The mark's figure: "½", "¼", "0". */
export const shareSign = (share: number): string => ({ 0.5: "\u00bd", 0.25: "\u00bc", 0.75: "\u00be" })[share] ?? (share === 0 ? "0" : `${Math.round(share * 100)}%`);
