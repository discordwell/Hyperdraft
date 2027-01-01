// A card played into the line (synthesis 2.1, 9.1 `cardOp`): a trick's points and symbols, a reader's count as it is
// played (promise 18), a card act; what can be played (the rope); the turn's draw and energy after a ride. Unit `line-bar`.
//
// A card joins the line as it is played and deals nothing (promise 1). Its points are trick points when it prints a
// symbol and plain points when it prints none (2.3); a reader's points are trick points whatever the card prints. A
// reader reads the bar as the card is played, before the card's own print goes on, so it counts what other cards put on
// the bar and never its own (promise 18); no count it may name counts a card, so a plain card adds to none.
//
// The parts and blessings read here (the T4 architect's table): Shrine Nose and Cracked Deck as a trick joins; Night
// Wheels' card after a ride; a wipe-out's energy and Afterglow's after a ride. "After a ride" is read as the closing-in
// count above 0 at the turn's draw: only a landing sets it back, and a fight opens at 0 (promise 7).

import type { Amount, AmountNow, CardDef, CardFace, CardOpTextAt, CardUid, Effect, EncSim, EnemyUid, Game, PlayedTo } from "../../../../packages/core/src/index.ts";
import { addBlock, defOf, emitMech, faceOf, loseForRun, pushEffect, removable, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { daemonsCalled, blessingWorks } from "../state.ts";
import type { ActKey, Bar, CardLine, Clause, Do, Idle, Kind, LineState, LineView, Reader, Share } from "../types.ts";
import { CARD_ACTS, LINE, LINE_EV, barSize } from "../types.ts";
import { NO_SKIN, ONE_A_TURN, RIDE_FIRST, SKIN_COSTS, countsTimes, gotBetter, isPony, isSkin, mustRide, saysNo, skinned, trickDone } from "./boards.ts";
import type { At } from "./effects.ts";
import { ACTS, COUNTS, EARLY, LAP, PURSES, atNow, clausesOf, closingNow, comesHidden, costHeard, countSaid, countsFirst, fire, firePlay, heldNow, idleIn, inAPile, jammedAt, laidNow, loseHealth, perSaid, playedBack, priceNow, standing, stood } from "./effects.ts";
import { landMidTurn } from "./payload.ts";
import { blessingSize, holds, kindHere, printOf, putOnBar, seconds, symbolsHere } from "./bar.ts";
import { againNow, bringsNow, partsBring } from "./brings.ts";
import { isChip } from "./chipper.ts";
import { WAITED, costsNothing, eats, lineStarts, playedOnce, waited } from "./company.ts";
import { answerFirst, crowdCount, ofTheCall } from "./crowd.ts";
import { cardLineOf, heavyPoints, isPlain, pointsAt } from "./data.ts";
import { hushedNow, trickAgainst, trickTooMany } from "./habits.ts";
import { handTakes } from "./marks.ts";
import { partDid } from "./parts.ts";
import { lapEnds, lapRides } from "./ride.ts";
import { KIND_WORD, medalSaid } from "./say.ts";
import { notesTrick } from "./watched.ts";
import { spotDrawn, spotJoined, spotMinds, spotNumbers, spotPlayed, spotSkips, spotStops } from "./spots.ts";
import { playCounts, shareNext, shareNow, worn, wornBar, wornOps, wornStep } from "./stale.ts";
import { playOnCopy } from "./tried.ts";
import { lineTuning } from "./tuning.ts";
import { numberWord, trickOpWords } from "./words.ts";

const PLAYER = { unit: "player" } as const;

/** What a reader pays now at a tier: its step times its count (`effects.ts` `COUNTS`), rounded down, at this share of itself (stale.ts `wornStep`). */
export function readerPays(es: EncSim, s: LineState, by: CardUid, r: Reader, tier: number, share: number): number {
  const per = r.per[tier > 0 ? 1 : 0], n = COUNTS[r.count].read(atNow(es, s, by));
  const pays = share > 1 ? Math.floor(wornStep(per, share) * n + 1e-9) : per > 1 ? wornStep(per, share) * n : worn(Math.floor(per * n + 1e-9), share);
  const at = dataOf(es, by);
  return r.pays === "block" ? pays : pays * countsTimes(es.game, at !== null && barSize(symbolsHere(es, s, at.d, tier)) > 0);
}

/** A card's line data and tier by its uid, or null for a card that carries none. */
function dataOf(es: EncSim, uid: CardUid): { readonly d: CardLine; readonly tier: number } | null {
  if (es.run.deck[uid] === undefined) return null;
  const d = cardLineOf(es.game, defOf(es.game, es.run, uid));
  return d === null ? null : { d, tier: es.run.deck[uid]!.tier };
}

/** What a card puts on the bar where she skates now, or null for one that is no card of the line. What is roped off goes by it (`lineCanPlay`), and what will be (`shuts.ts`). */
export const putsHere = (es: EncSim, s: LineState, uid: CardUid): Bar | null => ((at) => (at === null ? null : symbolsHere(es, s, at.d, at.tier)))(dataOf(es, uid));

/** The kind of trick that scores nothing now: one the place has stopped up (`spotStops`), or on a heckled turn the last trick's in the line; null where nothing is stale. */
export function staleKind(es: EncSim, s: LineState): Kind | null {
  if (!s.heckled) return spotStops(es, s);
  const last = [...s.cards].reverse().find((c) => !c.plain);
  const at = last === undefined ? null : dataOf(es, last.uid as CardUid);
  return at === null ? null : kindHere(es, s, at.d, at.tier);
}

/** Whether a trick that joins the line now lies there for nothing: of a kind that is stale, or the one she is hushed at; and one of the kind he says No. to (`boards.ts`). */
function forNothing(es: EncSim, s: LineState, d: CardLine, tier: number): { readonly stale: boolean; readonly no: boolean } {
  const kind = kindHere(es, s, d, tier);
  return { stale: (kind !== null && kind === staleKind(es, s)) || hushedNow(es, s), no: barSize(symbolsHere(es, s, d, tier)) > 0 && saysNo(s, kind) };
}

/** The kind of trick a card of hers is if she plays it now; null for one that is none, and for one that would lie there for nothing (`forNothing`). */
export function trickKind(es: EncSim, s: LineState, uid: CardUid): Kind | null {
  const at = dataOf(es, uid);
  if (at === null || barSize(symbolsHere(es, s, at.d, at.tier)) === 0) return null;
  const { stale, no } = forNothing(es, s, at.d, at.tier);
  return stale || no ? null : kindHere(es, s, at.d, at.tier);
}

/** The points a card joins the line with, `n` its own, before it is asked whether it lies there for nothing: what her parts and its own cuts add to them, at this share of itself, and what a reader reads now. */
function pointsLaid(es: EncSim, s: LineState, uid: CardUid, n: number, share: number, { d, tier }: { readonly d: CardLine; readonly tier: number }): { readonly points: number; readonly read: number; readonly nose: number; readonly cracked: number; readonly heavy: number; readonly local: number; readonly jam: number } {
  const t = lineTuning(es.game), trick = barSize(wornBar(printOf(es, s, d, tier), share)) > 0, isTrick = barSize(symbolsHere(es, s, d, tier)) > 0, kind = kindHere(es, s, d, tier);
  const { nose, cracked } = trick ? partsBring(es, s, uid) : { nose: 0, cracked: 0 };
  const heavy = trick && holds(es, "heavy_wheels") ? heavyPoints(t, d.key, tier) : 0;
  const local = isTrick && kind !== null && kind === s.spot.kinds[0] && holds(es, "locals_only") ? t.parts.localsPoints : 0;
  // What the Notched Deck has cut into it, or The Same Ten put on it, is its own by now.
  const own = Math.max(0, n) + nose + cracked + heavy + local + (s.notches[uid] ?? 0) + (s.honed?.[uid] ?? 0);
  const points = worn(own * countsTimes(es.game, isTrick), share), read = d.reader === undefined || d.reader.pays === "block" ? 0 : readerPays(es, s, uid, d.reader, tier, share);
  const jam = share > 0 ? Math.max(0, jammedAt(es, s) - points - read) : 0;
  return { points: points + jam, read, nose, cracked, heavy, local, jam };
}

/**
 * The cards of her hand that would be none of the tricks this place counts, laid now, by uid, and why, in a sentence: a plain
 * one, one done so often that no symbol of it is left, or one that is worth too little for it. The place's own row says which
 * (`spot-verbs.ts` `skips`). Regression (somebody new to it, 2026-12-24): "While both stand, land four tricks, each worth
 * more", and an Ollie laid among them was counted for one.
 */
export function handSkipped(es: EncSim, s: LineState): LineView["skipped"] {
  return Object.fromEntries(es.enc.piles.hand.flatMap(({ uid }) => {
    const at = dataOf(es, uid);
    if (at === null) return [];
    const share = shareNext(es, s, uid).n, put = wornBar(printOf(es, s, at.d, at.tier), share), { points, read } = pointsLaid(es, s, uid, pointsAt(at.d, at.tier), share, at), { stale, no } = forNothing(es, s, at.d, at.tier);
    const plain = barSize(symbolsHere(es, s, at.d, at.tier)) === 0;
    const why = spotSkips(es, s, { uid: uid as number, key: at.d.key, tier: at.tier, points: no || (stale && barSize(put) > 0) ? 0 : points + read, plain, put, nth: s.tricksThisTurn + 1 });
    return why === null ? [] : [[String(uid), why]];
  }));
}

/** Every third trick of a turn is heard. */
export const THIRD = 3;
/** How far a turn with so many tricks is to the next one that a card or a Style waits for; null where it waits for none, or for no more this turn. */
export function toThird(fx: readonly Clause[], tricks: number): { readonly has: number; readonly asks: number } | null {
  const waits = fx.find((x) => x.on === "third");
  return waits === undefined || (waits.if === "early" && tricks >= EARLY) ? null : { has: tricks % THIRD, asks: THIRD };
}

/**
 * A card joins the line with `n` points: its reader reads first (the bar without its own print), then its print goes on
 * the bar. A trick (a card that prints) adds Shrine Nose's points
 * if it is the turn's first and Cracked Deck's for each blessing counted. A trick of the kind he says No. to
 * (`boards.ts`) lies in the line for nothing: no points, no symbols, and none of the turn's tricks. The same card again counts for its
 * `share` (`stale.ts`), and at none of it is no trick either. `round`: the round of the turn that its play closed (`wheel.ts`).
 */
function join(es: EncSim, s: LineState, uid: CardUid, n: number, x: Share, now = true, waited = false, round?: number): void {
  const at = dataOf(es, uid);
  if (at === null) throw new Error(`card ${uid} joins the line but carries no line data (line.check refuses it)`);
  const { d, tier } = at, share = x.n;
  const t = lineTuning(es.game);
  const add = wornBar(printOf(es, s, d, tier), share);
  const nth = spotNumbers(es, s) && barSize(add) > 0 ? { nth: s.tricksThisTurn + 1 } : {};
  const trick = barSize(add) > 0;
  const kind = kindHere(es, s, d, tier);
  const isTrick = barSize(symbolsHere(es, s, d, tier)) > 0;
  const none = forNothing(es, s, d, tier), { no } = none;
  const stale = trick && none.stale;
  const laid = pointsLaid(es, s, uid, n, share, at), { nose, cracked, heavy, local, jam } = laid;
  let { points, read } = laid;
  const guard = d.reader?.pays === "block" ? readerPays(es, s, uid, d.reader, tier, share) : null;
  if (guard !== null) addBlock(es, PLAYER, guard);
  if (stale || no) points = read = 0;
  if (isTrick) s.trickPoints += points + read;
  else {
    s.plainPoints += points;
    s.trickPoints += read;
  }
  s.cards.push({ uid: uid as number, key: d.key, tier, points: points + read, plain: !isTrick, ...(!isTrick && read > 0 ? { into: read } : {}), put: { ...add }, ...nth, ...(stale || no ? { stale: true } : {}), ...(share !== 1 ? { share } : {}), ...(x.lasts !== share ? { lasts: x.lasts } : {}), ...(round !== undefined ? { round } : {}), ...(waited ? { waited } : {}) });
  laidNow(s.cards.at(-1)!, points, stale || no ? 0 : jam, d.reader === undefined ? null : guard !== null ? { pays: "block", n: guard } : { pays: "points", n: read });
  if (add.spin > 0) s.windUps = 0;
  if (!stale) {
    partDid(es, "shrine_nose", nose);
    partDid(es, "cracked_deck", cracked);
    partDid(es, "heavy_wheels", heavy);
    partDid(es, "locals_only", local);
    if (!no) partDid(es, "jammed_scoreboard", jam);
  }
  if (holds(es, "bell_metal_bearings")) partDid(es, "bell_metal_bearings", seconds(s, add).length * t.parts.bellMetal);
  costHeard(es, s, uid);
  if (firstGrind(es, s, d, tier) && (faceOf(es.game, es.run, uid)?.cost ?? 0) > 0) stood(es, s, "freeGrind");
  putOnBar(es, s, add);
  if (isTrick && share > 0) trickDone(s, kind);
  if (share > 0) gotBetter(es, s, uid);
  emitMech(es, LINE, LINE_EV.trick, points + read, undefined, { card: uid });
  if (ofTheCall(s, s.cards.at(-1)!)) emitMech(es, LINE, LINE_EV.cheered, crowdCount(s));
  if (trick) trickAgainst(es, add);
  if (trick) trickTooMany(es, s);
  if (trick) spotJoined(es, s, now);
  if (es.enc.outcome !== null) return;
  if (trick) notesTrick(es, s, add);
  if (trick && now) handTakes(es, s, uid as number);
  if (trick && s.tricksThisTurn % THIRD === 0) fire(es, s, "third", { now });
  if (trick && s.tricksThisTurn === 1) fire(es, s, "first", { now });
}

/**
 * A trick happens again at the `share` it counted for: it joins once more for as much of its points, its other words (Block, a draw, its
 * clauses) done again to the same share, and is no staler for it (`stale.ts`). Out of her own turn (`now` false) the cards and the energy it gives wait for her next. True when it did.
 */
export function doAgain(es: EncSim, s: LineState, uid: CardUid, share: Share, now = true): boolean {
  const at = dataOf(es, uid);
  const face = es.run.deck[uid] === undefined ? null : faceOf(es.game, es.run, uid);
  if (at === null || face === null) return false;
  join(es, s, uid, pointsAt(at.d, at.tier), share, now);
  const rest = wornOps(face.effect, share.n).filter((op) => !(op.op === "mech" && op.id === LINE && op.ev === "trick")).flatMap((op) => {
    if (now) return [op];
    if (op.op === "draw" && typeof op.n === "number") return (s.next.draw += op.n), [];
    if (op.op === "gainEnergy" && typeof op.n === "number") return (s.next.energy += op.n), [];
    // What waits for her to pick a card waits for nothing in their turn.
    if (op.op === "scry" || op.op === "exhaustFromHand") return [];
    return op.op === "mech" && op.id === LINE && op.ev === "fx" ? [{ ...op, ev: "fxNext" }] : [op];
  });
  if (rest.length > 0) pushEffect(es, rest, { source: { src: "card", card: uid, attack: false }, target: null, subject: null, paired: false }, null);
  return true;
}

/** Whether a card puts something on the bar as it is played now. */
function printsNow(es: EncSim, s: LineState, card: CardUid): boolean {
  const at = dataOf(es, card);
  return at !== null && barSize(printOf(es, s, at.d, at.tier)) > 0;
}

/** What is added to a play after all its card does, the same card again, whatever that laid after it: by the Twin Tail, and by the board of one trick a turn. */
const TWIN = "twin";
const PONY = "pony";
/** The place counts the cards she plays (spots.ts `spotPlayed`): heard once all a card does is done. */
const PLACE = "place";
/** The play is counted, and a card she has played in this line before does less (`stale.ts`). A card that waited goes off once more for each turn it did; a trick that cost her nothing, under the Twin Tail, does what it does twice; and one trick a turn happens as often as its board says (core `playing`). */
export function linePlaying(es: EncSim, s: LineState, card: CardUid, cost: number, once: Effect): Effect {
  const effect = waited(s, card, wornOps(once, playCounts(es, s, card).n));
  const { twin, pony } = againNow(es, s, cost);
  const again = (ev: string): Effect[number] => ({ op: "mech", id: LINE, ev, n: 1 });
  const place = spotMinds(es, s) ? [again(PLACE)] : [];
  if (twin + pony === 0 || !printsNow(es, s, card)) return place.length === 0 ? effect : [...effect, ...place];
  return [...effect, ...Array.from({ length: pony }, () => again(PONY)), ...Array.from({ length: twin }, () => again(TWIN)), ...place];
}

/**
 * The line's card operations. `apply`: `trick` adds the card's points (trick or plain) and puts its print on the bar
 * (`bar.ts` `printOf`, `putOnBar`), with a reader's count read now, never its own print; a card act does what the registry says (`effects.ts`
 * `ACTS`), and `fx` runs its clauses, its print on the bar and the Block before it gained; `land` is the landing a Style
 * waits with until the card just played is done (`effects.ts` `landAfter`); the two steps of a lap (`ride.ts` `lapRides`, `lapEnds`); `fxNext` runs the clauses of a trick done again
 * out of her turn.
 * `text`: the operation's words, from `words.ts`.
 */
export const lineCardOp: {
  readonly apply: (es: EncSim, s: LineState, ev: string, n: number, at: { readonly card: CardUid; readonly target: EnemyUid | null }) => void;
  readonly text: (ev: string, n: Amount, said: (noun: (n: number) => string) => string, at?: CardOpTextAt) => string;
} = {
  apply: (es, s, ev, n, at) => {
    if (ev === "trick" || ev === WAITED) return join(es, s, at.card, n, shareNow(s, at.card), true, ev === WAITED, ev === WAITED ? undefined : s.playing?.round);
    if (ev === "land") return void landMidTurn(es, s, null);
    if (ev === LAP.rides) return lapRides(es, s, n);
    if (ev === LAP.ends) return lapEnds(es, s);
    if (ev === PLACE) return spotPlayed(es, s);
    if (ev === "fx" || ev === "fxNext") return firePlay(es, s, at.card, at.target, ev === "fx");
    if (ev === TWIN || ev === PONY) {
      const share = shareNow(s, at.card);
      if (doAgain(es, s, at.card, share) && share.n > 0 && ev === TWIN) partDid(es, "twin_tail", 1);
      return;
    }
    if (!(CARD_ACTS as readonly string[]).includes(ev)) throw new Error(`a card says ${ev} to the line, a word it does not know (line.check refuses it)`);
    const act = ev as ActKey;
    ACTS[act].apply(atNow(es, s, at.card), n, { act, n });
  },
  text: (ev, n, said, at) => trickOpWords(ev, n, said, at),
};

/** Whether a card would be, or is as it joins, the turn's first grind trick. */
const firstGrind = (es: EncSim, s: LineState, d: CardLine, tier: number): boolean => s.printed.grind === 0 && symbolsHere(es, s, d, tier).grind > 0;

/** A card with points and no symbol, which joins the line plain. */
function plainCard(es: EncSim, uid: CardUid): boolean {
  const at = dataOf(es, uid);
  return at !== null && isPlain(at.d, at.tier);
}

/** What a card printed at `cost` costs whoever holds these parts: nothing for a plain one under Razor Tail, else Flat Bar's for every one. */
const byParts = (game: Game, plain: boolean, cost: number, held: readonly string[]): number => (plain && held.includes("razor_tail") ? 0 : held.includes("flat_bar") ? lineTuning(game).parts.flatCost : cost);

/** The cost printed on a card of the hand as her parts have it, 0 on one that somebody has seen to. */
export const lineCosts = (es: EncSim, s: LineState, card: CardUid, face: CardFace): number => (costsNothing(s, card) || isChip(s, card) ? 0 : byParts(es.game, plainCard(es, card), face.cost, es.run.relics));

/**
 * The same out of a fight, and on an offered card (core `Mechanic.cardCost`). Regression (played by hand, 2026-12-27): with Razor
 * Tail an Ollie of her deck said that it Snaps, as the part has it, and 1 in its coin, which the part makes 0.
 */
export function lineCardCost(game: Game, card: CardDef, tier: number, cost: number, held: readonly string[]): number {
  const line = cardLineOf(game, card);
  return byParts(game, line !== null && isPlain(line, tier), cost, held);
}

/**
 * Where a card goes as its play finishes, by her parts: a plain one Snaps under Razor Tail, a copy out of the Wood Chipper
 * is gone, and the worms have the fight's first out of the deck for good, but never the last card that adds to a line, as
 * at the shop. A copy out of the Chipper is food as well, and costs the deck nothing: else the two parts starve each other.
 * A Style stays in play for this fight and is gone after it.
 */
export function linePlayedTo(es: EncSim, s: LineState, card: CardUid): PlayedTo | null {
  s.plays = (s.plays ?? 0) + 1;
  if (isSkin(es.game) && printsNow(es, s, card)) loseHealth(es, s, SKIN_COSTS);
  const face = faceOf(es.game, es.run, card);
  if (face === null) return null;
  const snaps = holds(es, "razor_tail") && plainCard(es, card);
  if (snaps) partDid(es, "razor_tail", 1);
  else if (face.cost > 0 && razorOff(es, card) > 0) partDid(es, "razor_tail", 2);
  if (!snaps && holds(es, "flat_bar") && face.cost !== lineTuning(es.game).parts.flatCost) partDid(es, "flat_bar", lineTuning(es.game).parts.flatCost);
  const chip = isChip(s, card);
  const eaten = s.plays === 1 && holds(es, "can_of_worms") && (chip || (es.run.deck[card]?.lifetime === "run" && removable(es.game, es.run).some((c) => c.uid === card)));
  if (eaten) {
    const gone = es.run.deck[card]!;
    eats(es, s, card);
    if (!chip) {
      s.lost = [...(s.lost ?? []), { card: gone.card, upgraded: gone.tier > 0 }];
      loseForRun(es, card);
    }
    partDid(es, "can_of_worms", barSize(lineStarts(s.company)));
  }
  playedOnce(s, card);
  return snaps || ((eaten || chip) && defOf(es.game, es.run, card).type !== "habit") ? "exhausted" : playedBack(es, card) ? "hand" : null;
}

/** What Razor Tail takes off a card's cost now: something off each on a fight's first turn (a plain one costs nothing under it, `lineCosts`). */
const razorOff = (es: EncSim, card: CardUid): number => (es.enc.turn === 1 && holds(es, "razor_tail") && !plainCard(es, card) ? lineTuning(es.game).parts.razorOff : 0);

/** What is off a card in hand whichever card of the turn it is: what its own words say (`cheaper`), and what Razor Tail takes off. */
const alwaysOff = (es: EncSim, s: LineState, card: CardUid): number => heldNow(es, s, card, "cheaper") + razorOff(es, card);

/** How much less a card in hand costs now: what is always off it, and all of it for the turn's first grind trick under Wax. */
export function lineCostLess(es: EncSim, s: LineState, card: CardUid, face: CardFace): number {
  const own = alwaysOff(es, s, card);
  const at = dataOf(es, card);
  const free = at !== null && firstGrind(es, s, at.d, at.tier) && standing(es, s, "freeGrind") > 0;
  return free ? Math.max(0, lineCosts(es, s, card, face)) : own;
}

/** What only the first card of the turn she plays gets off its cost, and what every card in her hand costs without it (types.ts `LineView.once`). */
export function onceOff(es: EncSim, s: LineState): LineView["once"] {
  const first = es.enc.turnState.played === 0 && blessingWorks(es, "upTheSleeve") ? blessingSize(es, "upTheSleeve", "less", 1) : 0;
  const waxed = s.printed.grind === 0 && standing(es, s, "freeGrind") > 0;
  const full: Record<string, number> = {};
  let grind = false;
  for (const h of es.enc.piles.hand) {
    const face = faceOf(es.game, es.run, h.uid);
    if (h.free === true || face === null || face.keywords.includes("unplayable")) continue;
    const costs = lineCosts(es, s, h.uid, face);
    const free = waxed && lineCostLess(es, s, h.uid, face) >= costs && costs > 0;
    const alone = Math.max(0, costs - alwaysOff(es, s, h.uid));
    if (alone > 0 && (free || first > 0)) full[String(h.uid)] = alone;
    grind ||= free && alone > 0;
  }
  return { first: Object.keys(full).length === 0 ? 0 : first, grind, full };
}

/** Why a card that only does something would do nothing now, or null: its price is more than she has, or it lands an empty line. */
function idle(es: EncSim, s: LineState, card: CardUid, face: CardFace): string | null {
  const says = clausesOf(es, card).filter((c) => c.on === "play");
  if (says.length === 0 || face.effect.some((op) => !(op.op === "mech" && op.id === LINE && op.ev === "fx"))) return null;
  const lands = (c: Clause): boolean => c.do.some((d) => d.act === "land" || d.act === "landAll");
  if (says.every(lands) && mustRide(es, s)) return RIDE_FIRST;
  if (says.every((c) => c.do.every((d) => d.act === "later")) && es.enc.piles.hand.every((h) => h.uid === card)) return "There is no other card in your hand.";
  if (says.every((c) => c.do.every((d) => d.act === "lap")) && s.cards.length === 0) return "Your line is empty.";
  if (says.every(lands) && s.cards.length === 0) return "Your line is empty: there is nothing to land.";
  if (!says.every((c) => priceNow(es, s, card, c) === null)) return null;
  const purse = PURSES[says[0]!.purse ?? "grip"];
  const held = purse.held(es, s, card);
  return `You have ${held === 0 ? "no" : `only ${held}`} ${purse.none}.`;
}

/** The most foes the stage has room for: past it, nobody else walks in on a card's word. */
const STAGE_HOLDS = 6;

/** Why a card cannot be played now: a trick of the kind roped off, one of the gods' called to a full stage, or a card that would do nothing at all. */
export function lineCanPlay(es: EncSim, s: LineState, card: CardUid, face: CardFace): string | null {
  const first = answerFirst(es, s);
  if (first !== null) return first;
  const called = daemonsCalled(face);
  if (called > 0 && es.enc.enemies.length + called > STAGE_HOLDS) return `There is no room for ${numberWord(called)} more.`;
  const at = dataOf(es, card);
  if (at === null) return es.run.deck[card] === undefined || defOf(es.game, es.run, card).type === "habit" ? null : idle(es, s, card, face);
  const off = s.ropedOff ?? "grind";
  if (s.roped && putsHere(es, s, card)![off] > 0) return `Roped: no ${KIND_WORD[off].many} this turn.`;
  if (isPony(es.game) && s.tricksThisTurn > 0 && printsNow(es, s, card)) return ONE_A_TURN;
  if (skinned(es) && printsNow(es, s, card)) return NO_SKIN;
  return null;
}

/**
 * The turn's draw: what a clause outside her turn owes it, Night Wheels' cards on a fight's first turn and after a ride, less what foes have taken of it, which is never the last. "After a ride" is `rode` (the turn just ended rode), never the closing-in count:
 * the same turns, but the count's job is the hit (T5 r7, content.counts-explained found it changing the hand).
 */
export function lineDraw(es: EncSim, s: LineState, chassis: number): number {
  for (const uid of s.next.back) if (inAPile(es)(uid as CardUid)) toHandOrDiscard(es, uid as CardUid);
  s.next.back = [];
  const night = (s.rode || es.enc.turn === 1) && holds(es, "night_wheels") ? lineTuning(es.game).parts.nightWheels : 0;
  partDid(es, "night_wheels", night);
  const owed = s.next.draw;
  s.next.draw = 0;
  const p = lineTuning(es.game).parts;
  const cargo = !holds(es, "cargo_shorts") ? 0 : es.enc.turn === 1 ? p.cargoFirst : -p.cargoFewer;
  partDid(es, "cargo_shorts", Math.max(0, cargo));
  const thin = holds(es, "thin_soles") ? p.thinDraw : 0;
  partDid(es, "thin_soles", thin);
  const due = Math.max(0, chassis + night + thin + owed + cargo);
  return due - Math.min(liftedFrom(es, s), Math.max(0, due - 1));
}

/** The cards foes who still stand have taken of her next draw (their word `lift`). */
export const liftedFrom = (es: EncSim, s: LineState): number => s.lifted.filter((by) => es.enc.enemies.some((e) => (e.uid as number) === by && e.hp > 0)).length;

const looseEnergy = (es: EncSim): number => (holds(es, "loose_trucks") ? lineTuning(es.game).parts.looseEnergy : 0);
const paidEnergy = (es: EncSim, s: LineState): number => (s.sponsored ? lineTuning(es.game).parts.stickerEnergy : 0);
/**
 * The energy every turn of hers has over the game's own: Loose Trucks', Pay to Play's in the fight it is paid for, and Frenzy's, which
 * the debt gives (debt/fight.ts `debtAfterDraw`). What a wipe-out takes of the next turn is told against it. Regression (2026-12-24,
 * somebody new): with Frenzy the energy she lost by a fall was nowhere on the page, since she began with the 3 every other board has.
 */
export const energyOver = (es: EncSim, s: LineState): number => looseEnergy(es) + paidEnergy(es, s) + (blessingWorks(es, "frenzy") ? blessingSize(es, "frenzy", "energy", 0) : 0);

/** After the turn's draw: the energy a clause outside her turn owes it, a wipe-out's energy less (promise 8), Afterglow's energy on a fight's first turn and after a ride, Pay to Play's and Loose Trucks' every turn. */
export function lineAfterDraw(es: EncSim, s: LineState): void {
  spotDrawn(es, s);
  let delta = 0;
  if (s.wipedOut) {
    delta -= Math.min(es.enc.player.energy, lineTuning(es.game).wipeOut.energy);
    s.wipedOut = false;
  }
  if ((s.rode || es.enc.turn === 1) && blessingWorks(es, "afterglow")) delta += blessingSize(es, "afterglow", "energy", 1);
  const over = looseEnergy(es);
  delta += paidEnergy(es, s) + over;
  partDid(es, "loose_trucks", over);
  delta = Math.max(-es.enc.player.energy, delta + s.next.energy);
  s.next.energy = 0;
  if (delta === 0) return;
  es.enc.player.energy += delta;
  es.log.emit({ e: "energy", delta, after: es.enc.player.energy });
}

/** What of the words of a card in hand would not happen, were it played now: each sentence, and why. */
export const idleNow = (es: EncSim, s: LineState, card: CardUid): readonly Idle[] => idleIn(es, s, card, () => void playOnCopy(es, card));
/**
 * What a card in hand counts to now ("(15 now)", after its count's words; core `amountNow`): what its reader or the first thing it counts brings as it
 * is played, all its times together (`tried.ts`); null for a card that counts nothing.
 */
export function readerNow(es: EncSim, s: LineState, card: CardUid): AmountNow | null {
  // Regression (2026-12-24): what comes before a card's own clause as it is played is all in its number. Quick Feet draws two on the third trick
  // and Blindside said 4 of a hand of 6; No Grinds takes Block first and Dead Weight said 7 for 5; Come At Me's own flip changes the Collection.
  // Points on a trick that scores nothing are none (Darkslide said 42 to a room that had just seen a grind).
  const reader = dataOf(es, card)?.d.reader, brings = bringsNow(es, s, card), n = brings.now?.count ?? 0;
  if (reader !== undefined) return { n, after: countSaid(reader.count) };
  // Regression (dealt, 2026-12-25): under the Best Trick Medal the words are others, and no number stood after them: a Bluntslide said 5 Block for 101.
  const after = (d: Do, c: Clause): string => (holds(es, "best_trick_medal") ? medalSaid(perSaid(d, c.purse)) : perSaid(d, c.purse));
  const lies = closingNow(es, s, card);
  if (lies !== null) return { n: lies.n * brings.goes, after: after(lies.d, lies.c) };
  const first = countsFirst(clausesOf(es, card));
  // A move of theirs that is hidden is not told by a card that counts what is coming.
  return first === null ? null : { n: first.d.per === "coming" && comesHidden(es) ? null : n, after: after(first.d, first.c) };
}
