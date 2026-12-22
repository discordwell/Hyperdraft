// The line's worth at the search's leaf, its progress, and what its cards and parts are worth to the run policy
// (synthesis 9.1 `value`, `progress`; X4-contract; promise 40). Unit `line-view`.
//
// `value`, in the leaf's unit, one point of her health. The leaf (packages/sim/src/eval.ts `evaluate`) is read once the
// turn has ended and their turn has run, before her next turn's start. So a line open there is a line she rode: it has
// hit no one yet, the closing-in hit and their hits are in her health already, and her next turn's start has still to
// spend a Grip or wipe her out and take decay off the bar (9.1). What the line is worth is what it lands for next turn
// over what a fresh line would land for, both with the hand she likely draws next, each capped at the foes' health
// standing, at the leaf's price of foe health. From that come off what lies past the leaf and is the line's: the closing
// -in hit grown past a fresh line's (the price of one more turn up), what Dead Hang holds unless that landing ends the
// fight, and the wipe-out or the Grip her next turn's start will take. Block Last Rail or Scab Over keeps through that
// start is added, since the leaf counts no Block of hers. A landing leaves a fresh line, worth nothing. The line carries
// nothing into the run (it ends with the fight), so no term is `runWorth`'s, and a won leaf prices it at nothing.
// Sized by behaviour, never by a win rate (X4-contract): with it the searching player rides a line under cover where it
// lands without it (test/value.test.ts).
//
// `progress`: the most health taken off the case's own foes so far, over their health (promise 40). A foe off the board
// counts whole; one on it counts the most it has been down, so a mend gives nothing back, and a foe that came in later is
// none of the case's, so an arrival does not lower it.
//
// `cardWorth` and `relicWorth`: what one play of a card and a part a fight are worth, from each one's own numbers and a
// fight of the probe pack (`A_FIGHT`). A3 and T5 measure the fight; these are the draft's.

import type { CardId, CardUid, EncSim, EnemyUid, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { caseDef, defOf, enemyDef, enemyMaxHp, faceOf } from "../../../../packages/core/src/index.ts";
import type { PartKey } from "../../content/keys.ts";
import { PART_KEYS } from "../../content/keys.ts";
import type { Bar, BarRead, Kind, LineState, LineTuning, Moment } from "../types.ts";
import { KINDS, emptyBar } from "../types.ts";
import { decayOf, spinTimes } from "./bar.ts";
import { cardFxOf, cardLineOf, isPlain, symbolsAt } from "./data.ts";
import { lineOf } from "../state.ts";
import type { Prices } from "./effects.ts";
import { ACTS, COUNTS, clausesOf, fxWorth } from "./effects.ts";
import { landingOf } from "./landing.ts";
import { landable } from "./payload.ts";
import { closingHit, fallTakes, lineKeepsBlock } from "./ride.ts";
import { lineTuning } from "./tuning.ts";

/** The leaf's price of a point of a foe's health (packages/sim/src/eval.ts `EVAL_WEIGHTS.enemyHp`). */
export const FOE_HP = 0.6;
/** A point of her Block in health: about half of it meets a hit. */
export const BLOCK_HP = 0.5;
/** The share of turn ends the searching player rides on (synthesis 2.4, the session arm): how often a Grip held meets a ride. */
export const RIDE_SHARE = 0.37;
/** A card drawn, in health. */
export const CARD_HP = 3;
/** A coin, in health: the price the player's own policy puts on it (packages/sim/src/eval.ts `optionalGold`). */
export const COIN_HP = 0.1;

// ---- the next hand ---------------------------------------------------------------------------------------------------

/** What the next hand likely adds to a line: trick points, plain points, and symbols by kind (fractions: an expectation). */
export type NextHand = { readonly tricks: number; readonly plain: number; readonly bar: BarRead };

/**
 * The next hand, likely, on `energy`, `more` cards past the turn's own draw: the cards she draws from (the draw pile, and the discard pile when the draw pile
 * holds fewer than a hand), each drawn at the hand's share of them; of those drawn she plays as many as the energy pays
 * for at their average cost.
 */
export function nextHand(es: EncSim, energy: number, more = 0): NextHand {
  const p = es.enc.piles;
  const draw = es.game.content.tuning.draw + more;
  const top = [...p.window, ...p.unseen];
  const pool = top.length >= draw ? top : [...top, ...p.discard];
  const bar = emptyBar();
  if (pool.length === 0 || energy <= 0) return { tricks: 0, plain: 0, bar };
  const held = pool.flatMap((uid) => {
    const d = cardLineOf(es.game, defOf(es.game, es.run, uid));
    if (d === null) return [];
    const tier: 0 | 1 = (es.run.deck[uid]?.tier ?? 0) > 0 ? 1 : 0;
    return [{ d, tier, cost: Math.max(0, faceOf(es.game, es.run, uid)?.cost ?? 1) }];
  });
  const drawn = Math.min(draw, pool.length);
  const chance = drawn / pool.length;
  const cost = held.length === 0 ? 1 : Math.max(0.5, held.reduce((n, h) => n + h.cost, 0) / held.length);
  const played = Math.min(1, energy / cost / drawn);
  let tricks = 0;
  let plain = 0;
  for (const h of held) {
    const share = chance * played;
    if (isPlain(h.d, h.tier)) plain += share * h.d.points[h.tier];
    else tricks += share * h.d.points[h.tier];
    const s = symbolsAt(h.d, h.tier);
    for (const k of KINDS) bar[k] += share * s[k];
  }
  return { tricks, plain, bar };
}

// ---- a landing next turn -------------------------------------------------------------------------------------------------

/** The foes' health and Block standing: what any landing can take at most. */
const standing = (es: EncSim): number => es.enc.enemies.filter((e) => e.hp > 0).reduce((n, e) => n + e.hp + e.block, 0);

/** What a line of these points and this bar lands for on the best foe she may land on, capped at what stands. */
function landsFor(es: EncSim, s: LineState, tricks: number, plain: number, bar: BarRead): number {
  const line: LineState = { ...s, trickPoints: tricks, plainPoints: plain, bar: { ...bar } };
  const cap = standing(es);
  let best = 0;
  for (const foe of landable(es, s)) best = Math.max(best, Math.min(cap, landingOf(es, line, foe as EnemyUid as number).deals));
  return best;
}

/**
 * What a line of `tricks`, `plain` and `bar` with the next hand on it lands for next turn. Symbols the hand brings are
 * an expectation; spin's count is read between the two whole counts beside it (so a spin short of the 720 is worth its
 * chance of the jump), and every other kind at the whole count below it.
 */
function landsNext(es: EncSim, s: LineState, tricks: number, plain: number, bar: BarRead, next: NextHand): number {
  const lo = emptyBar();
  for (const k of KINDS) lo[k] = Math.floor(bar[k] + next.bar[k] + 1e-9);
  const share = bar.spin + next.bar.spin - lo.spin;
  const t = tricks + next.tricks;
  const p = plain + next.plain;
  const at = landsFor(es, s, t, p, lo);
  return share <= 1e-9 ? at : (1 - share) * at + share * landsFor(es, s, t, p, { ...lo, spin: lo.spin + 1 });
}

/** The bar as her next turn opens: decay off it after a ride (`bar.ts` `decayOf`, the function her turn's start applies). */
function barAtStart(es: EncSim, s: LineState): Bar {
  const bar: Bar = { ...s.bar };
  if (!s.rode) return bar;
  const d = decayOf(es, s);
  for (const k of KINDS) bar[k] = Math.max(0, bar[k] - d.takes[k] - (k === "flip" ? d.flipsSpent : 0));
  return bar;
}

/**
 * What her next turn's start owes for the turn she rode (2.4): a Grip spent where their turn took health and she holds
 * one, else the wipe-out, free where Death Grip is armed and unspent. Nothing after a landing.
 */
export function dueAtStart(s: LineState): { readonly grip: boolean; readonly wipeOut: boolean; readonly free: boolean } {
  if (!s.rode || !s.tookOnRide) return { grip: false, wipeOut: false, free: false };
  if (s.grip > 0) return { grip: true, wipeOut: false, free: false };
  return { grip: false, wipeOut: true, free: s.deathGrip.armed && !s.deathGrip.spent };
}

/** The line as a landing leaves it, for the same fight: no cards, points or symbols, the closing-in count back to 0. */
function freshOf(s: LineState, t: LineTuning): LineState {
  return { ...s, cards: [], trickPoints: 0, plainPoints: 0, bar: emptyBar(), closing: 0, held: 0, mult: 0, windUps: 0, paidRides: 0, rode: false, riding: null, tookOnRide: false, grip: t.bargain === "codex" ? 0 : s.grip };
}

/** The open line's worth at a leaf, in health. Reads the fight and the line, and writes nothing. */
export function lineValue(es: EncSim, s: LineState, runWorth?: number): number {
  // The line carries nothing into the run: no term is `runWorth`'s.
  void runWorth;
  if (es.enc.outcome !== null) return 0;
  const t = lineTuning(es.game);
  const energy = es.game.content.economy.energy;
  const due = dueAtStart(s);
  const wipe = due.wipeOut && !due.free ? { hp: fallTakes(es, s), energy: t.wipeOut.energy } : { hp: 0, energy: 0 };
  const fresh = freshOf(s, t);
  const handFresh = nextHand(es, energy);
  // What a clause owes her next turn, for better or worse, and the wipe-out's energy.
  const owed = s.next.energy - wipe.energy;
  const handOpen = owed !== 0 || s.next.draw !== 0 ? nextHand(es, energy + owed, s.next.draw) : handFresh;
  const open = landsNext(es, s, s.trickPoints, s.plainPoints, barAtStart(es, s), handOpen);
  const plain = landsNext(es, fresh, 0, 0, emptyBar(), handFresh);
  // A Grip's worth: the wipe-out it saves on the share of turns she rides, the energy at what a turn's landing is worth.
  const energyHp = (FOE_HP * plain) / Math.max(1, energy);
  const grip = RIDE_SHARE * (t.wipeOut.hp + t.wipeOut.energy * energyHp);
  let v = FOE_HP * (open - plain);
  v -= Math.max(0, closingHit(es, s) - closingHit(es, { ...s, closing: 0 }));
  if (open < standing(es)) v -= s.held;
  v -= wipe.hp;
  if (due.grip) v -= grip;
  // The codex arm: Grip lasts until she lands, so an open line keeps the Grip a landing would lose.
  if (t.bargain === "codex") v += grip * Math.max(0, s.grip - (due.grip ? 1 : 0));
  v += BLOCK_HP * Math.min(es.enc.player.block, lineKeepsBlock(es, s));
  // What waits for the wipe-out her next turn starts with, and the coin her cards took.
  if (due.wipeOut) v += FOE_HP * es.enc.piles.habits.reduce((n, uid) => n + saysAt(es, uid, "wipeOut", pricesOf(t)), 0);
  v -= COIN_HP * s.paid;
  return Number.isFinite(v) ? v : 0;
}

/** What one card's clauses for a moment are worth as it comes, in foe health. */
const saysAt = (es: EncSim, uid: CardUid, on: Moment, p: Prices): number => clausesOf(es, uid).reduce((n, c) => n + (c.on === on ? c.do.reduce((m, d) => m + ACTS[d.act].worth(d.n * (d.per === undefined ? 1 : COUNTS[d.per].usual), p, d), 0) : 0), 0);

/** What `value` is at a won leaf (core `wonValue`): what her cards took of the run's coin; the line ends with the fight and carries nothing else out. */
export function lineWonValue(_es: EncSim, s: LineState): number {
  return s.paid === 0 ? 0 : -COIN_HP * s.paid;
}

// ---- progress ---------------------------------------------------------------------------------------------------------

/** The most health taken off the case's own foes so far, over their health (promise 40): never falls; a mend or an arrival does not lower it. */
export function lineProgress(es: EncSim, s: LineState): number {
  const kase = caseDef(es.game.content, es.enc.caseId);
  let start = 0;
  let taken = 0;
  es.enc.arrived.forEach((origin, i) => {
    const m = /^s(\d+)$/.exec(origin);
    const slot = m === null ? undefined : kase.enemies[Number(m[1])];
    if (slot === undefined) return;
    const on = es.enc.enemies.find((e) => (e.uid as number) === i + 1);
    const max = on?.maxHp ?? enemyMaxHp(es.game, es.run, enemyDef(es.game.content, slot.enemy));
    if (max <= 0) return;
    start += max;
    taken += on === undefined ? max : Math.min(max, Math.max(s.mostTaken[i] ?? 0, max - Math.max(0, on.hp)));
  });
  return start <= 0 ? 0 : Math.min(1, taken / start);
}

// ---- a fight of the probe pack -----------------------------------------------------------------------------------------

/**
 * A fight of the probe pack, as the parts and cards read it: her turns; landings and rides (she rides on 37% of turn
 * ends, 2.4); tricks a turn; the trick points and spins a landing holds; spins and grinds played; Ultimates and
 * three-kind landings; rides paid for before a landing; blessings awake; the share of a spin's landings it helps to a
 * 720; Block she holds. The draft's reading; A3 and T5 measure it.
 */
export const A_FIGHT = {
  turns: 4,
  landings: 2.5,
  rides: 1.5,
  tricks: 2,
  line: 20,
  spins: 1.5,
  /** Symbols a landing's bar holds, and its kinds (LN665's additions read both). */
  symbols: 3,
  kinds: 2,
  /** The share of a symbol's plays that put a new kind on the bar. */
  newKind: 0.4,
  spinsPlayed: 3,
  grindsPlayed: 2,
  ultimates: 0.3,
  threeKinds: 0.5,
  paidRides: 0.4,
  blessings: 1,
  seven20Share: 0.25,
  block: 6,
  /** A fight's chance of a wipe-out (Death Grip). */
  wipeOuts: 0.5,
} as const;

/** The line's multiplier at a fight's usual landing, as it reads trick points: spin's figure and the additions (LN665). */
const usualTimes = (t: LineTuning): number =>
  spinTimes(t, t.bargain, A_FIGHT.spins, false) + t.adds.perTrick * A_FIGHT.symbols + (t.adds.kinds[A_FIGHT.kinds] ?? 0);

/** What one symbol adds through the additions (LN665), in foe health: its quarter, and its share of a new kind's step. */
const mixWorth = (t: LineTuning): number =>
  A_FIGHT.line * (t.adds.perTrick + A_FIGHT.newKind * ((t.adds.kinds[A_FIGHT.kinds + 1] ?? 0) - (t.adds.kinds[A_FIGHT.kinds] ?? 0)));

/** One spin symbol on a landing, in foe health: spin's step on the line, and its share of the 720's jump. */
function spinWorth(t: LineTuning): number {
  const c = t.spin[t.bargain].plain;
  const jump = Math.max(0, c.at720 - (1 + c.step * (t.seven20 - 1)));
  return A_FIGHT.line * (c.step + (A_FIGHT.seven20Share * jump) / t.seven20);
}

/** A Grip in health: the wipe-out it saves on the share of turns she rides (energy at a card's worth). */
const gripHp = (t: LineTuning): number => RIDE_SHARE * (t.wipeOut.hp + t.wipeOut.energy * CARD_HP);

/** One symbol of a kind on a landing, in foe health: its job (spin's step, grind's kept Block, a Grip, a save). */
function symbolWorth(t: LineTuning, k: Kind): number {
  const mix = mixWorth(t);
  if (k === "spin") return mix + spinWorth(t);
  if (k === "grind") return mix + (RIDE_SHARE * A_FIGHT.block * BLOCK_HP) / (t.seven20 * FOE_HP);
  if (k === "hands") return mix + gripHp(t) / FOE_HP;
  return mix + (RIDE_SHARE * spinWorth(t)) / 2;
}

/** What each thing an act gives is worth in foe health (`effects.ts` `ACTS` prices itself by these), from a fight of the pack. */
const pricesOf = (t: LineTuning): Prices => ({
  point: usualTimes(t),
  block: BLOCK_HP / FOE_HP,
  grip: gripHp(t) / FOE_HP,
  draw: CARD_HP / FOE_HP,
  energy: CARD_HP / FOE_HP,
  health: 1 / FOE_HP,
  symbol: (k) => symbolWorth(t, k),
  wipeOut: (A_FIGHT.wipeOuts * (t.wipeOut.hp + t.wipeOut.energy * CARD_HP)) / FOE_HP,
  blockHeld: (A_FIGHT.block * BLOCK_HP) / FOE_HP,
  windUp: 0.5 * spinWorth(t),
  coin: COIN_HP / FOE_HP,
});

/** What a card's price is made of, each in foe health as the rules say it, then the cards it draws, the energy it costs, and 1 for a Style and 1 for a card that is not a starter's. */
export type PriceParts = { readonly points: number; readonly plain: number; readonly spin: number; readonly grind: number; readonly hands: number; readonly flip: number; readonly read: number; readonly says: number; readonly style: number; readonly draws: number; readonly energy: number; readonly styles: number; readonly offered: number };

/**
 * How much of each part a fight pays, in the run policy's `misc` (0.875 a point of foe health, 1.6 a point of hers a
 * fight). Fitted on 5,000 fights of random decks through Acts 1 and 2 on Hard (players/worths.ts, 2026-12-22), where the
 * rules' own sizes had put a card's price nowhere near what it does (a correlation of 0.13): a card in the deck is one
 * card of many, seen in some fights and played in fewer, a Style is played in place of a trick, a reader is mostly read
 * beside less than its route's landing, a card drawn is one more she has no energy to play (this takes back what the
 * policy gives any draw), an energy buys a whole card, and a run's cards are better than the starter's, so one
 * more is worth having. Refit with that file when the pool changes.
 */
const PAYS: PriceParts = { points: 0.3, plain: 0.3, spin: 0.1, grind: 0.3, hands: 0.1, flip: 0.1, read: 0, says: 0.1, style: 0.1, draws: -3, energy: -3.5, styles: -6.5, offered: 6 };

/**
 * A card's price in its parts, by the rules: a trick's points at a landing's usual spin, a plain card's after it; each
 * symbol it prints at its kind's worth; a reader at its count in its route's landing; its clauses and acts as the
 * registry prices them (`effects.ts` `fxWorth`), a Style's over a fight. Block, draws and energy on its face are core's,
 * which the policy weighs as any face's.
 */
export function priceParts(game: Game, card: CardId, upgraded: boolean): PriceParts {
  const none: PriceParts = { points: 0, plain: 0, spin: 0, grind: 0, hands: 0, flip: 0, read: 0, says: 0, style: 0, draws: 0, energy: 0, styles: 0, offered: 0 };
  const def = game.content.cards[card];
  if (def === undefined || def.type === "junk") return none;
  const t = lineTuning(game);
  const tier = upgraded ? 1 : 0;
  const prices = pricesOf(t);
  const style = def.type === "habit";
  const said = fxWorth(cardFxOf(def)?.fx[tier] ?? [], style, prices);
  const d = cardLineOf(game, def);
  const face = upgraded ? def.upgraded : def.base;
  const is = { draws: face.effect.reduce((n, op) => n + (op.op === "draw" && typeof op.n === "number" ? op.n : 0), 0), energy: face.cost, styles: style ? 1 : 0, offered: def.rarity === "starter" ? 0 : 1 };
  if (d === null) return { ...none, [style ? "style" : "says"]: said, ...is };
  const times = usualTimes(t);
  const plain = isPlain(d, tier);
  const s = symbolsAt(d, tier);
  const read = d.reader === undefined ? 0 : d.reader.per[tier] * COUNTS[d.reader.count].usual * (d.reader.pays === "points" ? times : BLOCK_HP / FOE_HP);
  return {
    points: plain ? 0 : d.points[tier] * times,
    plain: plain ? d.points[tier] : 0,
    ...(Object.fromEntries(KINDS.map((k) => [k, s[k] * symbolWorth(t, k)])) as Record<Kind, number>),
    read,
    says: (style ? 0 : said) + (d.acts ?? []).reduce((n, act) => n + ACTS[act].worth(1, prices, { act, n: 1 }), 0),
    style: style ? said : 0,
    ...is,
  };
}

/**
 * What one play of a card does through the line, in foe health: the unit the run policy weighs a face's damage in (its
 * `misc` weight is `dmg`'s), since what a trick adds the landing deals. Its parts, each at what a fight pays of it.
 */
export function lineCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const parts = priceParts(game, card, upgraded);
  return (Object.keys(PAYS) as (keyof PriceParts)[]).reduce((n, k) => n + PAYS[k] * parts[k], 0);
}

/**
 * How much of a Style's worth over a fight the player counts on. Fitted on the engines' decks (players/engines.ts, Act 1 on
 * Hard and its boss): at 1 and 0.6 she plays one into fights that end before it pays, half a health a fight worse; at 0.3
 * the boss goes the same.
 */
const STYLE_SHARE = 0.3;

/**
 * What a Style in hand is worth in play for the rest of the fight, in health (core `habitWorth`): its clauses at the
 * registry's prices, a fight's worth of them by the turns still to come after this one. Those are the foes' health over
 * what a new line of a likely hand lands for.
 */
export function lineHabitWorth(es: EncSim, card: CardUid): number {
  const def = defOf(es.game, es.run, card);
  if (def.type !== "habit") return 0;
  const t = lineTuning(es.game);
  const tier = (es.run.deck[card]?.tier ?? 0) > 0 ? 1 : 0;
  const s = lineOf(es);
  if (s === null) return 0;
  const lands = landsNext(es, freshOf(s, t), 0, 0, emptyBar(), nextHand(es, es.game.content.economy.energy));
  const left = Math.min(2 * A_FIGHT.turns, Math.max(0, standing(es) / Math.max(1, lands) - 1));
  return (STYLE_SHARE * FOE_HP * fxWorth(cardFxOf(def)?.fx[tier] ?? [], true, pricesOf(t)) * left) / A_FIGHT.turns;
}

// ---- the parts ---------------------------------------------------------------------------------------------------------

/** Each part the line reads by its key, its worth in health a fight, from its own number in the tuning and a fight of the probe pack. */
function partsWorth(t: LineTuning): Readonly<Record<PartKey, number>> {
  const f = A_FIGHT;
  const p = t.parts;
  const times = usualTimes(t);
  const symbol = (k: Kind): number => symbolWorth(t, k) * FOE_HP;
  return {
    // The second trick of a kind each turn puts one more of it (LN663): on about two turns in five, a symbol of the
    // kinds' mean worth, landed in a landing's share of them.
    bell_metal_bearings: f.turns * 0.4 * p.bellMetal * (KINDS.reduce((n, k) => n + symbol(k), 0) / KINDS.length) * (f.landings / f.turns),
    folded_deck: f.rides * p.foldedDeck * symbol("spin"),
    slate_tape: p.slateTape * gripHp(t),
    organ_trucks: f.grindsPlayed * p.organTrucks * BLOCK_HP,
    gods_wheels: t.bargain === "codex" ? 2 * CARD_HP : f.landings * f.line * times * p.wheelsShare * f.blessings * FOE_HP,
    cracked_deck: f.turns * f.tricks * p.crackedDeck * f.blessings * times * FOE_HP,
    wire_pads: p.wirePads * BLOCK_HP,
    shrine_nose: f.turns * p.shrineNose * times * FOE_HP,
    brass_kicktail: f.spinsPlayed * p.brassKicktail * BLOCK_HP,
    toe_caps: f.turns * p.toeCaps * BLOCK_HP,
    night_wheels: f.rides * p.nightWheels * CARD_HP,
    marble_bearings: f.ultimates * p.marbleBearings * BLOCK_HP,
    patchwork_deck: f.threeKinds * p.patchworkDeck * BLOCK_HP,
    trench_wheels: f.landings * f.paidRides * p.trenchWheels * times * FOE_HP,
  };
}

/** What a part the line reads is worth a fight, in health (core `relicWorth`); 0 for any other relic. */
export function lineRelicWorth(game: Game, relic: RelicId): number {
  const key = PART_KEYS.find((k) => k === (relic as string));
  return key === undefined ? 0 : partsWorth(lineTuning(game))[key];
}
