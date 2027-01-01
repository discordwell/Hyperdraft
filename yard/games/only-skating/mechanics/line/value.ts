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
// lands without it.
//
// `progress`: the most health taken off the case's own foes so far, over their health (promise 40). A foe off the board
// counts whole; one on it counts the most it has been down, so a mend gives nothing back, and a foe that came in later is
// none of the case's, so an arrival does not lower it.
//
// `relicWorth`: what a part is worth a fight, from its own numbers and a usual fight of the probe pack (`A_FIGHT`). A3 and T5 measure the fight; these are the draft's.

import type { CardId, CardUid, DeckCard, EncSim, EnemyId, EnemyUid, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { defOf, enemyDef, enemyMaxHp, faceOf, slotHealth, waveSlots } from "../../../../packages/core/src/index.ts";
import type { Bar, BarRead, Kind, LineState, LineTuning, Moment } from "../types.ts";
import { KINDS, emptyBar } from "../types.ts";
import { decayOf, holds, spinTimes } from "./bar.ts";
import { liftedFrom } from "./cardop.ts";
import { crowdAdds, deckTricks, ofTheCall } from "./crowd.ts";
import { cardFxOf, cardLineOf, isPlain, symbolsAt } from "./data.ts";
import { debtsOwed, lineOf, lineRunOf } from "../state.ts";
import { daemonsToCome } from "./daemons.ts";
import { NO_COMPANY, companyWorth, lineStarts, noCompany, waitsAdds, waitsWorth } from "./company.ts";
import type { Prices } from "./effects.ts";
import { ACTS, COUNTS, clausesOf, fxWorth, jammedAt } from "./effects.ts";
import { lineDeckWorth } from "./deck.ts";
import { cardsFor, heldOf } from "./fit.ts";
import { ownFoes, risesYet, secondPart } from "./habits.ts";
import { landingUntold } from "./landing.ts";
import type { UsualFight } from "./parts.ts";
import { PART_ROWS, partKey } from "./parts.ts";
import { owedBlock, receiverOf, velvetOf } from "./park.ts";
import { landable, thingInReach } from "./payload.ts";
import { closingHit, fallTakes, lineKeepsBlock, rideTakes } from "./ride.ts";
import { spotBrings, spotNet, spotStays, spotWorth } from "./spots.ts";
import { lineTuning } from "./tuning.ts";

/** The leaf's price of a point of a foe's health (packages/sim/src/eval.ts `EVAL_WEIGHTS.enemyHp`). */
export const FOE_HP = 0.6;
/** A point of her Block in health: about half of it meets a hit. */
export const BLOCK_HP = 0.5;
/** Block past this meets no hit: about two turns of the hardest rooms' hits. Unbounded, a player whose Block stays rides on behind a foe with two health to pile up more. */
const BLOCK_ENOUGH = 80;
/** A foe on the Tow Rope as her turn comes round: a hit still to come that is not hers, in health. */
const TOWED_HP = 6;
/** The share of turn ends the searching player rides on (synthesis 2.4): how often a Grip held meets a ride. */
export const RIDE_SHARE = 0.37;
/** The rides on one line that cost its worth nothing, and the share of it each ride after them takes; on a line that takes all it can reach already, every ride does. */
const RIDES_FREE = 3;
const TIRES = 0.2;
/** A card drawn, in health. */
export const CARD_HP = 3;
/** A coin, in health: the price the player's own policy puts on it (packages/sim/src/eval.ts `optionalGold`). */
export const COIN_HP = 0.1;

// ---- the next hand ---------------------------------------------------------------------------------------------------

/** What the next hand likely adds to a line: trick points, plain points, and symbols by kind (fractions: an expectation); and how many of its tricks have a symbol of each kind (`of`). */
export type NextHand = { readonly tricks: number; readonly plain: number; readonly bar: BarRead; readonly of: BarRead };

/**
 * The next hand, likely, on `energy`, `more` cards past the turn's own draw: the cards she draws from (the draw pile, and the discard pile when the draw pile
 * holds fewer than a hand), each drawn at the hand's share of them; of those drawn she plays as many as the energy pays
 * for at their average cost. `first`: the points the first card of the line has that they join; under the Jammed Scoreboard none
 * of them brings fewer, and on an empty line the best of the hand goes first. Under Hand-Me-Downs those she does not play lie on the bar too.
 */
export function nextHand(es: EncSim, energy: number, more = 0, first = 0): NextHand {
  const p = es.enc.piles;
  const draw = es.game.content.tuning.draw + more;
  const top = [...p.window, ...p.unseen];
  const pool = top.length >= draw ? top : [...top, ...p.discard];
  const bar = emptyBar(), of = emptyBar();
  if (pool.length === 0 || energy <= 0) return { tricks: 0, plain: 0, bar, of };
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
  const least = !holds(es, "jammed_scoreboard") ? 0 : first > 0 ? first : (held.map((h) => h.d.points[h.tier]).sort((a, b) => b - a)[Math.floor(held.length / drawn)] ?? 0);
  const left = holds(es, "hand_me_downs") ? chance * (1 - played) : 0;
  let tricks = 0;
  let plain = 0;
  for (const h of held) {
    const share = chance * played, points = Math.max(least, h.d.points[h.tier]);
    if (isPlain(h.d, h.tier)) plain += share * points;
    else tricks += share * points;
    const s = symbolsAt(h.d, h.tier);
    for (const k of KINDS) {
      bar[k] += (share + left) * s[k];
      if (s[k] > 0) of[k] += share;
    }
  }
  return { tricks, plain, bar, of };
}

/** That hand with the card the Picker holds for her, which goes off as often as it has waited and once. */
function withWaiting(es: EncSim, s: LineState, hand: NextHand): NextHand {
  const w = waitsAdds(es, s);
  if (w === null) return hand;
  const bar = { ...hand.bar } as Bar;
  for (const k of KINDS) bar[k] += w.bar[k];
  return { ...hand, tricks: hand.tricks + w.tricks, plain: hand.plain + w.plain, bar };
}

// ---- a landing next turn -------------------------------------------------------------------------------------------------

/** The foes' health and Block standing: what any landing can take at most. */
const standing = (es: EncSim): number => es.enc.enemies.filter((e) => e.hp > 0).reduce((n, e) => n + e.hp + e.block, 0);

/** Her Highness's health while it is still in Velvet, and the Block it comes out in for what she owes: she stops at 1, so the fight has all of it to go. */
function inVelvet(es: EncSim): number {
  const id = velvetOf(es) === null ? null : receiverOf(es.game);
  return id === null || es.enc.enemies.some((e) => e.enemy === id) ? 0 : enemyMaxHp(es.game, es.run, enemyDef(es.game.content, id)) + owedBlock(es, debtsOwed(es).length);
}

/** The foes of the rooms still to come, by the health each comes in with. */
const waiting = (es: EncSim): readonly { readonly enemy: EnemyId; readonly hp: number }[] =>
  es.enc.waves.flatMap((w, i) => (w.came > 0 ? [] : waveSlots(es, i).map((x) => ({ enemy: x.enemy, hp: slotHealth(es.run, x).hp ?? enemyMaxHp(es.game, es.run, enemyDef(es.game.content, x.enemy)) }))));

/** The health that is still to be got back up with, by the foes standing and by those of the rooms to come: owed from the first turn, so meeting one of them costs nothing. */
const toRise = (es: EncSim, s: LineState): number =>
  es.enc.enemies.reduce((n, e) => n + (e.hp > 0 ? risesYet(es, s, e) : 0), 0) + waiting(es).reduce((n, e) => n + secondPart(es.game, es.run.act, e.enemy, e.hp), 0);

/** The health of the foes still to come: those a cleared room brings in, the one in Velvet, the second part of each that gets back up, and whoever of the gods' own comes after another. */
const toCome = (es: EncSim, s: LineState): number => inVelvet(es) + toRise(es, s) + daemonsToCome(es) + waiting(es).reduce((n, e) => n + e.hp, 0);

/** What a line of these points and this bar takes off the foes, landed on the best one she may land on, or on the thing in the row; `mult`, what the cards still to come add to its multiplier. */
function landsFor(es: EncSim, s: LineState, tricks: number, plain: number, bar: BarRead, mult: number): number {
  const line: LineState = { ...s, trickPoints: tricks, plainPoints: plain, bar: { ...bar }, mult: s.mult + mult };
  let best = 0;
  for (const foe of landable(es, s)) best = Math.max(best, landingUntold(es, line, foe as EnemyUid as number).takes);
  const thing = thingInReach(es, s);
  if (thing === null) return best;
  // Suet's pot goes over at one landing of all its heat, so a line on its way there is worth its share of that. Read as nothing, no card is worth playing before a pot she can't tip this turn, and the player rides on behind her Block until they have closed in.
  const way = thing.all === undefined ? 1 : Math.min(1, landingUntold(es, line, null).deals / thing.all);
  return Math.max(best, way * landingUntold(es, line, null, thing).takes);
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
  const mult = crowdNext(es, s);
  const at = landsFor(es, s, t, p, lo, mult);
  return share <= 1e-9 ? at : (1 - share) * at + share * landsFor(es, s, t, p, { ...lo, spin: lo.spin + 1 }, mult);
}

/** Tricks of the called kind among the cards she plays in a turn, likely: her deck's share of them. */
function callsATurn(es: EncSim, s: LineState): number {
  if (s.called == null) return 0;
  const cards = Object.values(es.run.deck).filter((c) => c.lifetime === "run").length;
  return (deckTricks(es, s)[s.called] / Math.max(1, cards)) * Math.min(es.game.content.tuning.draw, es.game.content.economy.energy);
}

/** What the crowd likely adds to this line's multiplier for the next hand's tricks of the called kind, on top of those in it. */
function crowdNext(es: EncSim, s: LineState): number {
  if (s.called == null) return 0;
  const t = lineTuning(es.game);
  const n = s.cards.filter((c) => ofTheCall(s, c)).length;
  return crowdAdds(t, n + callsATurn(es, s)) - crowdAdds(t, n);
}

/** Two rides' cards in one line, over the few landings the last fight takes: what her call is worth before any trick of it is played, in health, so that the kind her deck is made of is called and not the hand's. */
const CALL_LANDINGS = 3;
function callWorth(es: EncSim, s: LineState, hand: NextHand): number {
  if (s.called == null) return 0;
  return FOE_HP * CALL_LANDINGS * 2 * hand.tricks * crowdAdds(lineTuning(es.game), 2 * callsATurn(es, s));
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
 * one, else the wipe-out, free where Death Grip is armed and unspent. Nothing after a landing, or where she can't wipe out.
 */
export function dueAtStart(es: EncSim, s: LineState): { readonly grip: boolean; readonly wipeOut: boolean; readonly free: boolean } {
  const takes = rideTakes(es, s);
  if (takes !== "fall") return { grip: takes === "grip", wipeOut: false, free: false };
  return { grip: false, wipeOut: true, free: s.deathGrip.armed && !s.deathGrip.spent };
}

/** The line as a landing leaves it, for the same fight: no cards or points, no symbols but the worms', the closing-in count back to 0. */
function freshOf(s: LineState, t: LineTuning): LineState {
  return { ...s, cards: [], trickPoints: 0, plainPoints: 0, bar: lineStarts(s.company), closing: 0, held: 0, mult: 0, windUps: 0, ridden: 0, rode: false, riding: null, tookOnRide: false, grip: s.grip };
}

/** What a net of the place's will cost her next turn, in health: each trick of the kind it went over that the next hand likely has and she has the energy for. */
function netCosts(es: EncSim, s: LineState, hand: NextHand): number {
  const net = spotNet(es, s);
  return net === null || net.over === null ? 0 : net.costs * hand.of[net.over];
}

/** The open line's worth at a leaf, in health. Reads the fight and the line, and writes nothing. */
export function lineValue(es: EncSim, s: LineState, runWorth?: number): number {
  // The line carries nothing into the run: no term is `runWorth`'s.
  void runWorth;
  if (es.enc.outcome !== null) return 0;
  const t = lineTuning(es.game);
  const energy = es.game.content.economy.energy;
  const due = dueAtStart(es, s);
  const wipe = due.wipeOut && !due.free ? { hp: fallTakes(es, s), energy: t.wipeOut.energy } : { hp: 0, energy: 0 };
  const fresh = freshOf(s, t);
  const handFresh = nextHand(es, energy);
  // What a clause owes her next turn, for better or worse, and the wipe-out's energy.
  const owed = s.next.energy - wipe.energy;
  const more = s.next.draw - liftedFrom(es, s);
  const first = jammedAt(es, s);
  const handOpen = withWaiting(es, s, owed !== 0 || more !== 0 || first > 0 ? nextHand(es, energy + owed, more, first) : handFresh);
  // The Block she has left falls off as her turn starts, and is on the line by then.
  const falls = holds(es, "magazine_shin_guards") ? Math.max(0, es.enc.player.block - lineKeepsBlock(es, s)) : 0;
  const open = landsNext(es, s, s.trickPoints + falls, s.plainPoints, barAtStart(es, s), handOpen);
  const plain = landsNext(es, fresh, 0, 0, fresh.bar, handFresh);
  // A Grip's worth: the wipe-out it saves on the share of turns she rides, the energy at what a turn's landing is worth.
  const energyHp = (FOE_HP * plain) / Math.max(1, energy);
  const grip = RIDE_SHARE * (t.wipeOut.hp + t.wipeOut.energy * energyHp);
  // What an open line is worth over an empty one wears off as she rides on it: without this a player whom nothing hurts rides for
  // ever. One that is enough as it lies gains nothing by another turn, and the fight's clock runs on: without this a line of ten
  // times the last boss's health was ridden for three turns, and again, until they closed in on her on turn 23.
  const enough = landsFor(es, s, s.trickPoints, s.plainPoints, barAtStart(es, s), 0) >= open;
  const keeps = Math.max(0, 1 - TIRES * Math.max(0, s.ridden - (enough ? 0 : RIDES_FREE)));
  let v = FOE_HP * (open - plain) * (open > plain ? keeps : 1);
  v -= Math.max(0, closingHit(es, s) - closingHit(es, { ...s, closing: 0 }));
  // What Dead Hang holds is owed at any landing but the one that ends the fight, and none does while a room is still to come.
  if (open < standing(es) + toCome(es, s)) v -= s.held;
  v -= wipe.hp;
  if (due.grip) v -= grip;
  v += BLOCK_HP * keeps * Math.min(es.enc.player.block, lineKeepsBlock(es, s), BLOCK_ENOUGH);
  v -= netCosts(es, s, handOpen);
  if (s.towed !== undefined) v += TOWED_HP;
  // What waits for the wipe-out her next turn starts with, and the coin her cards took.
  if (due.wipeOut) v += FOE_HP * es.enc.piles.habits.reduce((n, uid) => n + saysAt(es, uid, "wipeOut", pricesOf(t)), 0);
  v += takenOut(es, s);
  v += COIN_HP * spotWorth(es, s);
  v += callWorth(es, s, handFresh);
  v += CARD_HP * staysNext(es, s);
  // A landing on her at 1 brings it out, and reads as no loss: without this a player who can live there rides for ever.
  v -= FOE_HP * inVelvet(es);
  // The same of one that falls and gets back up, and of whoever the place has still to bring in: Suet's next pot comes with a man.
  v -= FOE_HP * (toRise(es, s) + spotBrings(es, s) + daemonsToCome(es));
  return Number.isFinite(v) ? v : 0;
}

/** The tricks the place has left in her hand, read once her turn is over: each a card more for the next, as far as a hand has room beside its draw. The one that waits for her is counted with that hand (`withWaiting`). */
function staysNext(es: EncSim, s: LineState): number {
  if (es.enc.phase === "player") return 0;
  const { economy, tuning } = es.game.content;
  return Math.min(economy.handCap - tuning.draw, spotStays(es, s).filter((uid) => uid !== s.company.waits?.uid).length);
}

/** What one card's clauses for a moment are worth as it comes, in foe health. */
const saysAt = (es: EncSim, uid: CardUid, on: Moment, p: Prices): number => clausesOf(es, uid).reduce((n, c) => n + (c.on === on ? c.do.reduce((m, d) => m + ACTS[d.act].worth(d.n * (d.per === undefined ? 1 : COUNTS[d.per].usual), p, d), 0) : 0), 0);

/** What `value` is at a won leaf (core `wonValue`): what her cards took of the run's coin; the line ends with the fight and carries nothing else out. */
export function lineWonValue(es: EncSim, s: LineState): number {
  return takenOut(es, s) + COIN_HP * spotWorth(es, s);
}

/** The fights a run still has before it from the middle of each act, which a card taken out of the deck would have been in: six or seven an act, and none after the last park. */
const FIGHTS_AHEAD: Readonly<Record<number, number>> = { 1: 16, 2: 11, 3: 7, 4: 0 };
const fightsAhead = (es: EncSim): number => FIGHTS_AHEAD[es.run.act] ?? 0;

function companyGives(es: EncSim, s: LineState): number {
  const w = usualFight(lineTuning(es.game));
  const before = lineRunOf(es.run)?.company ?? NO_COMPANY;
  return companyWorth(es, s, before, w, fightsAhead(es)) + waitsWorth(es, s, w);
}

/** What the fight has cost the run beside her health, in health: coin her cards took, and the cards the Wood Chipper and the worms did, by what they were to her deck: a gain where the deck is better without it; less what whoever came up with her has done for the fights after it. */
function takenOut(es: EncSim, s: LineState): number {
  const coin = (s.paid === 0 ? 0 : -COIN_HP * s.paid) + (noCompany(s.company) ? 0 : companyGives(es, s));
  if ((s.lost ?? []).length === 0) return coin;
  const left = Object.values(es.run.deck).filter((c) => c.lifetime === "run").map((c) => ({ card: c.card, upgraded: c.tier > 0 }));
  return coin + fightsAhead(es) * (lineDeckWorth(es.game, left) - lineDeckWorth(es.game, [...left, ...s.lost]));
}

// ---- progress ---------------------------------------------------------------------------------------------------------

/** The most health taken off the case's own foes so far, over their health (promise 40): never falls; a mend or an arrival does not lower it. */
export function lineProgress(es: EncSim, s: LineState): number {
  let start = 0;
  let taken = 0;
  for (const { uid, max, back, on } of ownFoes(es)) {
    // One that gets back up has that health to lose too, and has lost all of its first once it is up.
    const up = on !== undefined && s.gotUp.includes(uid);
    start += max + back;
    taken += on === undefined ? max + back : up ? max + Math.max(0, back - on.hp - risesYet(es, s, on)) : Math.min(max, Math.max(s.mostTaken[uid - 1] ?? 0, max - Math.max(0, on.hp)));
  }
  return start <= 0 ? 0 : Math.min(1, taken / start);
}

// ---- a fight of the probe pack -----------------------------------------------------------------------------------------

/**
 * A fight of the probe pack, as the parts and cards read it: her turns; landings and rides (she rides on 37% of turn
 * ends, 2.4); tricks a turn; the trick points and spins a landing holds; spins and grinds played; Ultimates and
 * three-kind landings; rides paid for before a landing; blessings held; the share of a spin's landings it helps to a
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
  ridden: 1.2,
  blessings: 1,
  seven20Share: 0.25,
  block: 6,
  /** A fight's chance of a wipe-out (Death Grip). */
  wipeOuts: 0.5,
  /** What the foes hit her for in a turn. */
  hits: 11,
} as const;

/** The line's multiplier at a fight's usual landing, as it reads trick points: spin's figure and the additions (LN665). */
const usualTimes = (t: LineTuning): number =>
  spinTimes(t, A_FIGHT.spins, false) + t.adds.perTrick * A_FIGHT.symbols + (t.adds.kinds[A_FIGHT.kinds] ?? 0);

/** What one symbol adds through the additions (LN665), in foe health: its quarter, and its share of a new kind's step. */
const mixWorth = (t: LineTuning): number =>
  A_FIGHT.line * (t.adds.perTrick + A_FIGHT.newKind * ((t.adds.kinds[A_FIGHT.kinds + 1] ?? 0) - (t.adds.kinds[A_FIGHT.kinds] ?? 0)));

/** One spin symbol on a landing, in foe health: spin's step on the line, and its share of the 720's jump. */
function spinWorth(t: LineTuning): number {
  const c = t.spin.plain;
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
  const lands = landsNext(es, freshOf(s, t), 0, 0, lineStarts(s.company), nextHand(es, es.game.content.economy.energy));
  const left = Math.min(2 * A_FIGHT.turns, Math.max(0, (standing(es) + toCome(es, s)) / Math.max(1, lands) - 1));
  return (STYLE_SHARE * FOE_HP * fxWorth(cardFxOf(def)?.fx[tier] ?? [], true, pricesOf(t)) * left) / A_FIGHT.turns;
}

// ---- the parts ---------------------------------------------------------------------------------------------------------

/**
 * What a part saves her a fight for each point it takes from the foes, and for each card or energy it gives her, in health.
 * Far under what a turn's search counts them at (`FOE_HP`, `CARD_HP`): that is a point now, and this is one of the
 * hundred and fifty a fight of Acts 2 and 3 asks for, whose fights cost her about ten. At the search's prices the player
 * took any part that adds points before the Block that kept her standing (players/again.ts `--ones`).
 */
const PART_FOE = 0.1;
const PART_CARD = 1.2;
/** Rides a fight, and the turns a landed line has ridden: this player's, who rides on far less than a player may. */
const PART_RIDES = { rides: 0.5, ridden: 0.4 } as const;
/** The run's weights (packages/sim) were set on parts that came to about twenty a fight; a part here comes to about five. */
const PART_SCALE = 4;
/** A fight of the probe pack as the parts price themselves by it (`parts.ts` `PartRow.worth`), everything in her health. */
const usualFight = (t: LineTuning): UsualFight => ({ ...A_FIGHT, ...PART_RIDES, times: usualTimes(t), foe: PART_FOE, block: BLOCK_HP, card: PART_CARD, energy: PART_CARD, grip: gripHp(t), symbol: (k) => symbolWorth(t, k) * PART_FOE });

/**
 * What a part the line reads is worth a fight, in health (core `relicWorth`); 0 for any other relic. Its row says what it
 * is worth to a usual deck. To the deck she holds it is worth as much more or less as that deck has more or fewer of the
 * cards it works with than a usual one does (`fit.ts`), and at the most `MOST_FIT` times.
 */
export function lineRelicWorth(game: Game, relic: RelicId, deck?: readonly DeckCard[]): number {
  const key = partKey(relic);
  const t = lineTuning(game);
  if (key === null) return 0;
  const row = PART_ROWS[key];
  const held = deck === undefined ? null : heldOf(deck);
  const usual = PART_SCALE * row.worth(usualFight(t), t.parts, t, held);
  if (held === null || row.suits === undefined || held.size === 0) return usual;
  const share = cardsFor(key, held) / held.size;
  return usual * Math.min(MOST_FIT, share / (row.wants ?? USUAL_FIT));
}
const USUAL_FIT = 0.3;
const MOST_FIT = 2.5;
