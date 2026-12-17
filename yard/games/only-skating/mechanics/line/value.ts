// The line's worth at a search's leaf, its progress and its parts' worth (unit line-value; 11.1 `value`, `progress`;
// X4-contract "A module's value at the leaf"), in the leaf's unit: one point of her health.
//
// `value`. The leaf (packages/sim/src/eval.ts `evaluate`) is read after the turn's end and their turn, so a line open
// there is a line she rode and that came through: it has not hit anyone yet, and a landing would have taken foe health
// at the leaf's price (`FOE_HP` a point). What the line is worth is what it lands for next turn over what a fresh line
// would land for: the tricks in it and the tricks the next hand likely adds, at the spin it keeps (less a half turn
// unwound, none with Air) with the next hand's spin on top, a quarter more with Air; a reader in it at what the next
// hand's tricks of its kind add; and a reader the next hand likely brings at what the line already holds of its count.
// That, at the leaf's price of foe health and `KEEP` of it (the line still has a turn to come through), and Hold left
// above what a fresh line starts with. The line carries nothing into the run (2.6: it ends with the fight), so
// `runWorth` multiplies no term, and a won fight's leaf prices it at nothing (promise 20). Sized by behaviour, never by
// a win rate (11.4): with it the searching player rides a line under cover where it lands without it, and over a run
// rides on between none and all of its turn ends (test/value.test.ts).
//
// `progress`: the share of the fight's starting foes' health the landings have taken. Only a landing takes foe health
// (promise 1), so the health off the foes the fight started with is the landings'. It never falls (promise 23): a foe
// that came in later is not of the start; and where a foe of the fight can mend (the Wrights, the Greedyguts, the Cook)
// a foe counts only once it is down, since with the line's state as the contract writes it nothing remembers the health
// a mend gave back. The change asked of the contract (this unit's report): LineState `start` and `taken`, set by
// `initLine` and `land`, and `progress` their share.
//
// `relicWorth`: each part the line reads by its id, in health a fight, from its own number in the tuning and how often
// a fight meets what it reads. Cracked Deck, Hook Bearings and Bailiff's Receipt are the debt's to price (debt/value.ts).

import type { CardId, CardUid, EncSim, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { caseDef, defOf, enemyDef, enemyMaxHp, faceOf } from "../../../../packages/core/src/index.ts";
import { PART_KEYS, type PartKey } from "../../content/keys.ts";
import { giftSizes, giftWorks } from "../state.ts";
import type { CardLine, LineCount, LineState, LineTuning, TrickKind } from "../types.ts";
import { TRICK_KINDS } from "../types.ts";
import { cardLineOf } from "./data.ts";
import { countOf, landingHalf, lineCount, spinTimes } from "./landing.ts";
import { afterUnwind } from "./ride.ts";
import { readerAt } from "./scales.ts";
import { newLineHold } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/** The leaf's price of a point of a foe's health (packages/sim/src/eval.ts `EVAL_WEIGHTS.enemyHp`). */
export const FOE_HP = 0.6;
/**
 * The share of an open line's next landing the leaf counts: the line still has their turn behind it and her next to
 * come (a polish, a heave, a net, a hand that cannot finish it). The T3 simulation's (sim7.py `line_worth`), with which
 * its searching player rode on about one turn end in seven (synthesis 15.6).
 */
export const KEEP = 0.85;
/** A Hold left on a riding line above what a fresh line starts with, in health: the T3 simulation's (sim7.py `leaf`). */
export const HOLD = 2;
/** The share of a reader drawn next turn that is played into the line (sim7.py `line_worth`'s reader in the hand). */
export const READER_PLAYED = 0.5;

// ---- the next hand ---------------------------------------------------------------------------------------------------

/** A card of the fight's deck as the line reads it: its line data and tier, its cost. */
type Held = { readonly line: CardLine; readonly tier: 0 | 1; readonly cost: number };

/** What the next hand likely holds, as the fight's deck stands (its cards, wherever they lie but the exhausted pile). */
export type NextHand = {
  /** The line's number the next hand's tricks likely add. */
  readonly adds: number;
  /** The half turns it likely winds (spin tricks and Wind Ups). */
  readonly half: number;
  /** Tricks of each kind it likely plays. */
  readonly kinds: Readonly<Record<TrickKind, number>>;
  /** The readers it likely brings, each at its step and count, weighed by the chance it is drawn. */
  readonly readers: readonly { readonly count: LineCount; readonly per: number; readonly drawn: number }[];
};

const tierOf = (es: EncSim, uid: CardUid): 0 | 1 => ((es.run.deck[uid]?.tier ?? 0) > 0 ? 1 : 0);

/** The fight's cards the line reads, wherever they lie but the exhausted pile. */
function deckOf(es: EncSim): Held[] {
  const p = es.enc.piles;
  const out: Held[] = [];
  for (const uid of [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard]) {
    const line = cardLineOf(es.game, defOf(es.game, es.run, uid));
    if (line === null) continue;
    out.push({ line, tier: tierOf(es, uid), cost: faceOf(es.game, es.run, uid)?.cost ?? 0 });
  }
  return out;
}

/**
 * The next hand, likely: each card is drawn at the hand's share of the deck, and of the tricks drawn she plays as many
 * as the turn's energy pays for at their average cost.
 */
export function nextHand(es: EncSim): NextHand {
  const p = es.enc.piles;
  const cards = p.hand.length + p.window.length + p.unseen.length + p.discard.length;
  const kinds = Object.fromEntries(TRICK_KINDS.map((k) => [k, 0])) as Record<TrickKind, number>;
  if (cards === 0) return { adds: 0, half: 0, kinds, readers: [] };
  const drawn = Math.min(1, es.game.content.tuning.draw / cards);
  const held = deckOf(es);
  const tricks = held.filter((h) => h.line.trick);
  const cost = tricks.length === 0 ? 1 : Math.max(0.5, tricks.reduce((n, h) => n + h.cost, 0) / tricks.length);
  const seen = drawn * tricks.length;
  const plays = Math.min(seen, es.game.content.economy.energy / cost);
  const played = seen === 0 ? 0 : plays / seen;
  for (const h of tricks) if (h.line.kind !== null) kinds[h.line.kind] += drawn * played;
  return {
    adds: tricks.reduce((n, h) => n + h.line.adds[h.tier], 0) * drawn * played,
    half: held.reduce((n, h) => n + (h.line.half ?? 0) + (h.line.acts?.includes("windUp") === true ? 1 : 0), 0) * drawn * played,
    kinds,
    readers: held.flatMap((h) => (h.line.reader === undefined ? [] : [{ count: h.line.reader.count, per: readerAt(lineTuning(es.game), h.line, h.tier)!.per, drawn }])),
  };
}

/** The spin multiplier at `half` half turns, a share of the way between whole half turns. */
export function timesAt(t: LineTuning, half: number): number {
  const h = Math.max(0, half);
  const lo = Math.floor(h);
  const f = h - lo;
  return f === 0 ? spinTimes(t, lo) : (1 - f) * spinTimes(t, lo) + f * spinTimes(t, lo + 1);
}

/** The counts that are the line's tricks: what a fresh line lacks of them, the carried line holds. */
const OF_TRICKS: ReadonlySet<LineCount> = new Set(["grinds", "flips", "kinds"]);

/** What the next hand's tricks add to a reader's count in the line: its kind's tricks, or the kinds the line lacks. */
function nextAdds(s: LineState, next: NextHand, count: LineCount): number {
  if (count === "grinds") return next.kinds.grind;
  if (count === "flips") return next.kinds.flip;
  if (count === "kinds") {
    const has = new Set(s.tricks.map((x) => x.kind));
    return TRICK_KINDS.filter((k) => !has.has(k)).reduce((n, k) => n + Math.min(1, next.kinds[k]), 0);
  }
  return 0;
}

/** The open line's worth at a leaf, in health. Reads the fight and the line, and writes nothing. */
export function lineValue(es: EncSim, s: LineState, runWorth?: number): number {
  // The line carries nothing into the run: no term is `runWorth`'s.
  void runWorth;
  if (es.enc.outcome !== null || s.tricks.length === 0) return 0;
  const t = lineTuning(es.game);
  const next = nextHand(es);
  const air = giftWorks(es, "air");
  // A line that rode comes through their turn: at her turn's start it unwinds (fork unwind), none with Air, and Air
  // lands it for a quarter more. At a search's leaf their turn has run and hers has not started; read in her turn, it
  // has unwound already. A line Wire Pads kept from a bail has not ridden: it starts again (ride.ts).
  const through = s.ridden > 0;
  const kept = through && !air && es.enc.phase === "enemy" ? landingHalf({ ...s, ...afterUnwind(t, s) }) : landingHalf(s);
  const rode = timesAt(t, kept + next.half);
  const fresh = timesAt(t, next.half);
  // A reader in the line reads the next hand's tricks of its kind; a reader the next hand brings reads what the line holds.
  let readers = 0;
  for (const x of s.tricks) {
    const d = es.run.deck[x.uid as CardUid] === undefined ? null : cardLineOf(es.game, defOf(es.game, es.run, x.uid as CardUid));
    // The step where the card's words and its landing read it (scales.ts `readerAt`: fork quick-line's `seven` arm).
    const r = d === null ? null : readerAt(t, d, x.tier);
    if (r !== null) readers += r.per * nextAdds(s, next, d!.reader!.count);
  }
  // Only the counts of tricks: what the line holds of the rest a fresh line reads as well (gifts, bails) or not at all.
  for (const r of next.readers) if (OF_TRICKS.has(r.count)) readers += READER_PLAYED * r.drawn * r.per * countOf(es, s, r.count);
  const lands = (lineCount(es, s) + next.adds + readers) * rode * (1 + (through && air ? giftSizes(es.game).air.lands : 0));
  const worth = Math.max(0, lands - next.adds * fresh);
  return FOE_HP * KEEP * worth + HOLD * Math.max(0, s.hold - newLineHold(es));
}

// ---- progress ---------------------------------------------------------------------------------------------------------

/**
 * The share of the fight's starting foes' health the landings have taken, 0 to 1. Each foe counts the most it has been
 * down after a landing (`mostTaken`) or now, whichever is more, and all of it once it is down, so a mend gives nothing
 * back and progress never falls (promise 23).
 */
export function lineProgress(es: EncSim, s: LineState): number {
  const kase = caseDef(es.game.content, es.enc.caseId);
  let start = 0;
  let taken = 0;
  es.enc.arrived.forEach((origin, i) => {
    const m = /^s(\d+)$/.exec(origin);
    const slot = m === null ? undefined : kase.enemies[Number(m[1])];
    if (slot === undefined) return;
    const on = es.enc.enemies.find((e) => e.uid === i + 1);
    const max = on?.maxHp ?? enemyMaxHp(es.game, es.run, enemyDef(es.game.content, slot.enemy));
    start += max;
    taken += on === undefined ? max : Math.min(max, Math.max(s.mostTaken[i] ?? 0, max - Math.max(0, on.hp)));
  });
  return start <= 0 ? 0 : Math.min(1, taken / start);
}

// ---- the parts ---------------------------------------------------------------------------------------------------------

/**
 * What a fight holds of what the parts read, at the probe pack's draft numbers (synthesis 15.6 and 15.7, the T3
 * simulation's whole runs): her turns, the tricks she plays a turn and the line she lands, the turns she rides, the
 * grinds and half turns she plays, her bails, and the share of landings that hold four kinds.
 */
export const A_FIGHT = {
  turns: 4,
  tricks: 2.5,
  line: 20,
  rides: 0.14,
  grinds: 2,
  half: 3,
  bails: 0.2,
  fourKinds: 0.1,
  /** Turns of a fight a second spin trick is played on. */
  twoSpins: 0.5,
} as const;
/** The share of turns whose first trick has a kind (Shrine Nose), in a deck that holds a route's cards beside the starter's plain ones. */
export const KINDED_FIRST = 0.5;
/** A point of her Block in health: about half of it meets a hit (the leaf's own share, eval.ts `effectWorth`'s 0.9 a card's Block over two). */
const BLOCK = 0.5;

/** Each part the line reads by its id, its worth in health a fight. */
function partsWorth(t: LineTuning): Readonly<Record<PartKey, number>> {
  const f = A_FIGHT;
  const p = t.parts;
  return {
    // A half turn more on the second spin trick of a turn: a quarter more of the line it lands.
    bell_metal_bearings: f.twoSpins * t.spinStep * f.line * FOE_HP,
    // A Hold on every new line.
    slate_grip_tape: p.slateGrip * HOLD * f.rides * f.turns,
    organ_pipe_trucks: p.trucksBlock * f.grinds * BLOCK,
    // Its 3 on a first trick of a kind: about one turn in two once a route's cards are in the deck.
    shrine_nose: p.shrineNose * f.turns * KINDED_FIRST * FOE_HP,
    trench_wheels: p.trenchWheels * f.turns * f.rides * FOE_HP,
    brass_kicktail: p.kicktailBlock * f.half * BLOCK,
    patchwork_deck: p.patchworkMore * f.line * f.fourKinds * f.turns * FOE_HP,
    wire_pads: p.wirePadsKeeps * f.line * f.bails * FOE_HP,
    marble_bearings: f.line * f.bails * FOE_HP,
    // The debt's to price (debt/value.ts): what they read is a debt or a gift.
    cracked_deck: 0,
    bailiffs_receipt: 0,
    hook_bearings: 0,
  };
}

/** A part the line reads by its id: its worth in health a fight; 0 for any other relic. */
export function lineRelicWorth(game: Game, relic: RelicId): number {
  const key = PART_KEYS.find((k) => k === (relic as string));
  return key === undefined ? 0 : partsWorth(lineTuning(game))[key];
}

// ---- the cards -----------------------------------------------------------------------------------------------------------

/**
 * What a reader's count is at a landing in the deck the reader is meant for (its route's: synthesis 15.4), on the same
 * reading of a fight as `A_FIGHT`: a route deck lands about one and a half tricks of its kind, two kinds, a spinning
 * line one landing in two; the line has ridden a fifth of a turn, bailed once in twenty landings, and holds half a gift.
 */
const COUNT_AT_LANDING: Readonly<Record<LineCount, number>> = { grinds: 1.5, flips: 1.5, ridden: 0.2, spinning: 0.5, kinds: 2, bails: 0.05, gifts: 0.5 };
/** The share of a spin trick's landings that its half turns help turn into a 720. */
const SEVEN20_SHARE = 0.25;
/** A card drawn, in foe health: the leaf's 3 health a card (debt/value.ts `CARD_WORTH`) at the leaf's price of foe health. */
const DRAW_WORTH = 3 / FOE_HP;

/**
 * What one play of a card does through the line, in foe health: the unit the run policy weighs a face's damage in (its
 * `misc` weight is `dmg`'s), since what a trick adds the landing deals (T5 r3, looker-rules finding 2, ask
 * T5-card-worth-check: the line gave no `cardWorth`, so the run policy scored a trick's "+N to the line" as nothing,
 * fixed Brace 74 times of 84 and no trick, and removed a 540 at a shop 52 times of 82). A trick: its number at the
 * landing's usual spin, and a reader its step at the count a landing of its route holds; each half turn it winds: a
 * quarter more of a landing's line, and its share of the 720's jump; a Hold: what a Hold left is worth at the leaf, on
 * the share of turns a line rides; Wind Up its half turn on a line that holds a spin trick one landing in two; Scout the
 * Spot a card drawn; Crooked Grind's draw on a ridden line. Block, draws, energy and statuses on its face are core's,
 * weighed by the policy as any face's.
 */
export function lineCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const def = game.content.cards[card];
  if (def === undefined) return 0;
  const d = cardLineOf(game, def);
  if (d === null) return 0;
  const t = lineTuning(game);
  const tier = upgraded ? 1 : 0;
  const f = A_FIGHT;
  const times = timesAt(t, f.half / f.turns);
  const jump = Math.max(0, spinTimes(t, t.seven20) - spinTimes(t, t.seven20 - 1) - t.spinStep);
  const perHalf = t.spinStep * f.line + (jump * f.line * SEVEN20_SHARE) / t.seven20;
  let worth = 0;
  if (d.trick) {
    const r = readerAt(t, d, tier);
    const read = r === null ? 0 : r.once ? r.per * Math.min(1, COUNT_AT_LANDING[d.reader!.count]) : r.per * COUNT_AT_LANDING[d.reader!.count];
    worth += (d.adds[tier] + read) * times;
  }
  worth += (d.half ?? 0) * perHalf;
  worth += ((d.hold ?? 0) * HOLD * f.rides) / FOE_HP;
  for (const act of d.acts ?? []) {
    if (act === "windUp") worth += 0.5 * perHalf;
    else if (act === "scout") worth += DRAW_WORTH;
    else if (act === "drawIfRidden") worth += f.rides * DRAW_WORTH;
  }
  return worth;
}
