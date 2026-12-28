// Card zones: drawing, shuffling, discarding, the hand cap (rules 8, 14,
// 16-20, 25, 63, 88-89, 144). Unit: drink, scry and pairs (U4).
//
// Every move goes through `take` and emits one `cardMoved` (or `shuffled`), so
// the event fold sees every zone change. A card in no pile, such as one just
// created, moves `from: "deck"`.

import type { CardUid, EnemyUid } from "../ids.ts";
import { dealRule } from "../content.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState, GameState, HandCard } from "../state.ts";
import type { Zone } from "../events.ts";
import { rollShuffle } from "../rng.ts";
import { rngKeys } from "../rng-keys.ts";
import { deckCards, defOf, dropFromRun, faceOf, newestOf } from "./lookup.ts";
import { hasStatic, staticsOf } from "./in-force.ts";
import { fireHook } from "./triggers.ts";
import { drive } from "./interpreter.ts";
import { aboutToPlay } from "./intents.ts";
import { checkPairOnDraw, makePaired } from "./pairs.ts";
import type { DrunkChances } from "./drunk.ts";
import { rollMarks } from "./drunk.ts";
import { mechKeptHand, mechSitsOut, runCardDrawn, runCardExhausted, runShuffled } from "../mechanic.ts";

/**
 * Rule 95's first step: every deck card into the draw pile by shuffle 1
 * (rngKeys.shuffle(enc.key, 1), forced orders honoured), but for those a module
 * says sit out (mechanic.ts `sitsOut`) and the newest one where a rule puts it in your hand (`newestInHand`). Window empty.
 */
export function formDrawPile(es: EncSim): void {
  const piles = es.enc.piles;
  const newest = hasStatic(es, "newestInHand") ? newestOf(es.game, es.run) : undefined;
  const out = mechSitsOut(es.game, es.run);
  const order = rollShuffle(es.run, rngKeys.shuffle(es.enc.key, 1), deckCards(es.run).flatMap((c) => (out.has(c.uid) ? [] : [c.uid]))).filter((uid) => uid !== newest?.uid);
  es.enc.shuffles = 1;
  piles.window = [];
  const dealt = dealtOf(es);
  piles.unseen = order.slice(0, dealt ?? order.length);
  if (dealt !== undefined) es.enc.undealt = order.slice(dealt);
  es.log.emit({ e: "shuffled", from: "deck", order: [...piles.unseen] });
  if (newest !== undefined) toHandOrDiscard(es, newest.uid);
}

/** How many cards of the deck the case plays with (content CaseDef.dealt), or undefined for all of it. */
const dealtOf = (es: EncSim): number | undefined => es.game.content.cases[es.enc.caseId]?.dealt;

/** How many of the coming cards lie face up now (content CaseDef.faceUp); undefined in a case that lays none out. */
export function faceUpNow(es: EncSim): number | undefined {
  const up = es.game.content.cases[es.enc.caseId]?.faceUp;
  return up === "his" ? es.enc.enemies.reduce((n, e) => n + aboutToPlay(es, e), 0) : up;
}

/**
 * Where a case plays with the coming cards face up (content CaseDef.faceUp), turns up as many as are short of it: at the
 * fight's start, as a turn has drawn, and wherever one has left the top of the pile; or as many as are short of `want` (the `turnUp`
 * operation). It shuffles nothing: with the pile out, none lies there.
 */
export function turnUp(es: EncSim, want = faceUpNow(es) ?? 0): void {
  const { piles } = es.enc;
  while (piles.window.length < want && piles.unseen.length > 0) {
    const uid = piles.unseen.shift()!;
    piles.window.push(uid);
    es.log.emit({ e: "cardMoved", card: uid, from: "unseen", to: "window", index: piles.window.length - 1 });
  }
}

/**
 * Draws up to n cards one at a time to the right end of the hand (rule 14):
 * front of the window first (rule 88); an empty draw pile shuffles the discard
 * pile in (rule 19) unless it is empty too, which ends the draw (rule 20); a
 * full hand ends the draw and leaves the card on top (rule 18). After each
 * card: pairs.checkPairOnDraw, then `cardDrawn` triggers. Returns cards drawn.
 *
 * `chances` is rule 13's draw only (rules 166, 169): each card that is not
 * Junk is rolled for a miss (an Attack card) and for dead symbols as it joins
 * the hand, keyed by its place in this draw, before its pair is checked (rule
 * 168: dead symbols pair with nothing). Every other draw passes none, so its
 * cards never miss and never have dead symbols.
 *
 * Each card's triggers finish before the next card is drawn, on a stack of
 * their own, so Master Plan pairs a card before the next card is checked
 * against it, and the running effect's stack is not touched. Triggers never
 * pause (DESIGN.md section 5, choice 8). A trigger that ends the encounter
 * ends the draw (rule 39).
 */
export function drawCards(es: EncSim, n: number, chances: DrunkChances | null = null): number {
  const piles = es.enc.piles;
  const hooks: EncSim = { ...es, stack: [] };
  let drawn = 0;
  while (drawn < n) {
    // Rule 18 before rule 19: with a full hand nothing is drawn, so nothing is shuffled.
    if (piles.hand.length >= es.game.content.economy.handCap) {
      es.log.emit({ e: "handFull" });
      break;
    }
    const shuffles = es.enc.shuffles;
    if (piles.window.length === 0 && piles.unseen.length === 0) {
      shuffleDiscardIntoDraw(es); // rule 19
      if (piles.unseen.length === 0) break; // rule 20: nothing to shuffle (ask T3-played-out: or only cards played this turn)
    }
    const fromWindow = piles.window.length > 0; // rule 88
    const uid = fromWindow ? piles.window.shift() : piles.unseen.shift();
    if (uid === undefined) throw new Error("drawCards: draw pile emptied under us");
    const card: HandCard = { uid, paired: false };
    if (chances !== null) rollMarks(es, card, drawn, chances);
    piles.hand.push(card);
    const index = piles.hand.length - 1;
    es.log.emit({ e: "cardMoved", card: uid, from: fromWindow ? "window" : "unseen", to: "hand", index });
    if (card.miss === true || card.dead === true) es.log.emit({ e: "marked", card: uid, miss: card.miss === true, dead: card.dead === true });
    drawn += 1;
    checkPairOnDraw(hooks, index);
    if (es.enc.turnState.drawsPaired === true) makePaired(hooks, uid);
    runHooks(hooks);
    fireHook(hooks, { on: "cardDrawn", card: uid });
    runHooks(hooks);
    runCardDrawn(hooks, uid);
    runHooks(hooks);
    // Heard once its card is in the hand, so what a shuffle draws never takes the card it was made for.
    if (es.enc.shuffles !== shuffles) runShuffled(hooks);
    runHooks(hooks);
    if (es.enc.outcome !== null) break;
    turnUp(es);
  }
  return drawn;
}

/**
 * Rules 19 and 90: the discard pile becomes the unseen draw pile in rolled
 * order, below the window. A draw (rule 19) shuffles only an empty draw pile; a
 * scry (rule 90) shuffles once it has revealed every unseen card, so the window
 * and the cards it revealed stay on top. Under `playedStaysOut` (ask
 * T3-played-out) the cards played this turn stay in the discard pile, and a
 * pile that holds only those shuffles nothing.
 */
export function shuffleDiscardIntoDraw(es: EncSim): void {
  if (es.enc.piles.unseen.length > 0) throw new Error("shuffleDiscardIntoDraw: unseen cards are left (rules 19 and 90 shuffle only below the last of them)");
  shuffleIn(es);
}

/**
 * The discard pile is shuffled into whatever is left of the unseen draw pile, below the window: a module's act, where a
 * card of its game says so. Returns the cards that went in, what a module adds to them among them (mechanic.ts
 * `shuffling`); with none, nothing is shuffled. Under `playedStaysOut` the cards played this turn stay out of it too.
 */
export function shuffleIn(es: EncSim): number {
  const piles = es.enc.piles;
  const out = es.enc.turnState.out ?? [];
  const goes = (uid: CardUid): boolean => !out.includes(uid);
  if (!piles.discard.some(goes) || dealtOf(es) !== undefined) return 0;
  const taken = piles.discard.filter(goes);
  const kept = piles.discard.filter((uid) => !goes(uid));
  const n = es.enc.shuffles + 1;
  const order = rollShuffle(es.run, rngKeys.shuffle(es.enc.key, n), [...piles.unseen, ...taken]);
  es.enc.shuffles = n;
  piles.discard = kept;
  piles.unseen = order;
  es.log.emit({ e: "shuffled", from: "discard", order: [...order] });
  return taken.length;
}

/**
 * Rule 16: a played card leaves the hand at once into `piles.resolving`.
 * Throws if it is not in the hand or another card is resolving. A spent card
 * (rule 25) goes straight to the discard pile with `toDiscard`.
 */
export function removeFromHand(es: EncSim, uid: CardUid): void {
  const piles = es.enc.piles;
  const rest = piles.hand.filter((h) => h.uid !== uid);
  if (rest.length === piles.hand.length) throw new Error(`removeFromHand: card ${uid} is not in the hand`);
  if (piles.resolving !== null) throw new Error(`removeFromHand: card ${piles.resolving} is still resolving`);
  piles.hand = rest;
  piles.resolving = uid;
  es.log.emit({ e: "cardMoved", card: uid, from: "hand", to: "resolving", index: 0 });
}

/** Puts a card on the discard pile from wherever it is. */
export function toDiscard(es: EncSim, uid: CardUid): void {
  const piles = es.enc.piles;
  if (isFleeting(es, uid)) return vanish(es, uid);
  move(es, uid, "discard", () => piles.discard.push(uid) - 1);
}

/** Cards are spent: counted for the case, and kept in mind for the turn after (the `takeBack` operation). */
export function noteSpent(es: EncSim, uids: readonly CardUid[]): void {
  if (uids.length === 0) return;
  es.enc.spent = (es.enc.spent ?? 0) + uids.length;
  es.enc.turnState.spentNow = [...(es.enc.turnState.spentNow ?? []), ...uids];
}

/**
 * A step of the case filled: the cards whose face says so come back from the discard pile and cost nothing (content
 * CardFace.returns), as far as the hand has room. The one being played, which may have filled it, comes back as its play
 * finishes (encounter.ts finishCardPlay).
 */
export function comeBackOnStep(es: EncSim): void {
  const { piles } = es.enc;
  const comes = (u: CardUid): boolean => faceOf(es.game, es.run, u)?.returns === "stepFilled";
  if (piles.resolving !== null && comes(piles.resolving)) es.enc.turnState.comesBack = "free";
  for (const uid of piles.discard.filter(comes)) {
    if (piles.hand.length >= es.game.content.economy.handCap) return;
    toHandFree(es, uid);
  }
}

/** To the hand, where it costs nothing until it is used; with the hand full, to the discard pile like any other. */
export function toHandFree(es: EncSim, uid: CardUid): void {
  toHandOrDiscard(es, uid);
  const back = es.enc.piles.hand.find((h) => h.uid === uid);
  if (back !== undefined) back.free = true;
}

/** Rule 6 as V13 extends it: a card Exhausted from the hand by an effect, until the encounter ends. */
export function toExhausted(es: EncSim, uid: CardUid): void {
  const piles = es.enc.piles;
  move(es, uid, "exhausted", () => piles.exhausted.push(uid) - 1);
  noteExhausted(es);
  runCardExhausted(es, uid);
}

/** One more card Exhausted this turn. */
export function noteExhausted(es: EncSim): void {
  es.enc.turnState.exhausted = (es.enc.turnState.exhausted ?? 0) + 1;
}

const isFleeting = (es: EncSim, uid: CardUid): boolean => faceOf(es.game, es.run, uid)?.keywords.includes("fleeting") === true;

/** A fleeting card leaves the fight and the run, to no pile. */
function vanish(es: EncSim, uid: CardUid): void {
  move(es, uid, "gone", () => 0);
  dropFromRun(es, uid);
}

/**
 * The card being played is used up as its play finishes (encounter.ts `finishCardPlay`), though its face does not say
 * `exhaust`: for a card a module uses up on a count of its own (beast's Squeeze In, on its second play of a fight).
 */
export function useUpAsPlayed(es: EncSim, uid: CardUid): void {
  if (es.enc.piles.resolving !== uid) throw new Error(`card ${uid} is not resolving`);
  if (!usedUpAsPlayed(es, uid)) (es.enc.turnState.usedUp ??= []).push(uid);
}

/** Whether `useUpAsPlayed` took this card. */
export const usedUpAsPlayed = (es: EncSim, uid: CardUid): boolean => es.enc.turnState.usedUp?.includes(uid) === true;

/**
 * A card a module takes out of the run's deck in a fight (ask last-train T3-lose-for-run): Exhausted for the rest of the
 * fight (a card being played goes where its play sends it) and gone from the deck as the fight ends, as a card for the
 * fight alone goes (rule 144), its going logged there as a removal (`cardRemoved`). Once the fight has closed (a
 * module's `run.close`, after rule 97 has taken the fight's own cards out: `EncSim.closed`; LN360), it leaves the deck
 * at once, as `dropFromRun` takes it.
 */
export function loseForRun(es: EncSim, uid: CardUid): void {
  const card = es.run.deck[uid];
  if (card === undefined) return;
  if (es.closed === true) return dropFromRun(es, uid);
  es.run.deck[uid] = { ...card, lifetime: "encounter" };
  if (es.enc.piles.resolving !== uid && zoneOf(es.enc, uid) !== "exhausted") toExhausted(es, uid);
}

/** Out of every pile and into the hands of whoever takes it (engine/taken.ts). */
export function toTaken(es: EncSim, uid: CardUid, by: EnemyUid, keeps = false): void {
  move(es, uid, "taken", () => (es.enc.taken ??= []).push({ card: uid, by, ...(keeps ? { keeps: true as const } : {}) }) - 1);
}

/** Rule 89: on top of the draw pile, joining the front of the window. */
export function toDrawTop(es: EncSim, uid: CardUid): void {
  const piles = es.enc.piles;
  if (isFleeting(es, uid)) return vanish(es, uid);
  move(es, uid, "window", () => {
    piles.window.unshift(uid);
    return 0;
  });
}

/**
 * Rule 144: to the right end of the hand, or the discard pile if the hand is
 * full. Adding a card is not drawing it, so rule 91 does not pair it. `at`:
 * where in the hand instead, from 0, for a card that goes back to its place.
 */
export function toHandOrDiscard(es: EncSim, uid: CardUid, at?: number): void {
  const piles = es.enc.piles;
  if (piles.hand.length >= es.game.content.economy.handCap) {
    toDiscard(es, uid);
    return;
  }
  move(es, uid, "hand", () => {
    const index = Math.min(at ?? piles.hand.length, piles.hand.length);
    piles.hand.splice(index, 0, { uid, paired: false });
    return index;
  });
}

/**
 * Rule 21 step 7: "the rest of your hand is discarded except Pocket cards"
 * (rule 8), the cards a module keeps (`keepsHand`) and the cards endOfTurnKeep
 * statics keep (V31). Spent cards have already left the hand. A Pocket card, or one kept "in your hand", stays
 * where it is in the row, as one that came back from whoever held it does, and stays Paired (rule 93: it has not left the hand).
 * The keep statics pick in turn, relics in the order got and then Habits in
 * the order played, each from the cards not yet kept; `leftmost` and
 * `rightmost` never name Junk. Cards kept "on top of your draw pile" go there
 * with the leftmost on top; the rest go to the discard pile left to right.
 */
export function discardHandAtEndOfTurn(es: EncSim): void {
  for (const h of es.enc.piles.hand.filter((x) => isFleeting(es, x.uid))) vanish(es, h.uid);
  for (const _ of staticsOf(es, "endOfTurnExhaust")) {
    const first = es.enc.piles.hand[0];
    if (first !== undefined) toExhausted(es, first.uid);
  }
  const { thrown, toTop } = handAtEndOfTurn(es);
  const forGood = dealRule(es.game, "thrownIsGone") === true;
  for (const uid of thrown) forGood ? loseForRun(es, uid) : toDiscard(es, uid);
  for (let i = toTop.length - 1; i >= 0; i--) toDrawTop(es, toTop[i]!);
}

/** These cards of the hand in this order, and the rest after them as they are. */
const laidBy = (hand: readonly HandCard[], order: readonly CardUid[]): HandCard[] => {
  const at = (h: HandCard): number => ((i) => (i < 0 ? order.length : i))(order.indexOf(h.uid));
  return [...hand].sort((a, b) => at(a) - at(b));
};

/**
 * The hand lies as the player has laid it until what is given back is called: then it lies as it came, so no view has to
 * be told of another order (actions.ts `hand`).
 */
export function layHand(es: Pick<EncSim, "enc">, order: readonly CardUid[]): () => void {
  const { piles } = es.enc;
  let came: readonly CardUid[] | null = piles.hand.map((h) => h.uid);
  piles.hand = laidBy(piles.hand, order);
  return () => {
    if (came !== null) piles.hand = laidBy(piles.hand, came);
    came = null;
  };
}

/** The same fight with the hand laid so, for whoever asks what the turn would do if it ended with it (actions.ts `hand`). */
export function withHand(state: GameState, order: readonly CardUid[]): GameState {
  if (state.screen.screen !== "encounter") return state;
  const { screen } = state, { enc } = screen;
  return { ...state, screen: { ...screen, enc: { ...enc, piles: { ...enc.piles, hand: laidBy(enc.piles.hand, order) } } } };
}

/** The cards of the hand as it stands that the turn's end throws away, left to right, and those it puts on top of the draw pile. The rest stay. */
export function handAtEndOfTurn(es: EncSim): { readonly thrown: readonly CardUid[]; readonly toTop: readonly CardUid[] } {
  const candidates = es.enc.piles.hand.filter((h) => !faceOf(es.game, es.run, h.uid)?.keywords.includes("pocket"));
  const kept = new Set<CardUid>([...mechKeptHand(es), ...candidates.filter((h) => h.free === true || es.enc.turnState.handStays === true).map((h) => h.uid)]);
  const toTop: CardUid[] = [];
  for (const keep of staticsOf(es, "endOfTurnKeep")) {
    const open = candidates.filter((h) => !kept.has(h.uid));
    const notJunk = open.filter((h) => defOf(es.game, es.run, h.uid).type !== "junk");
    const named =
      keep.which === "all" ? open : keep.which === "paired" ? open.filter((h) => h.paired) : [keep.which === "leftmost" ? notJunk[0] : notJunk[notJunk.length - 1]];
    for (const h of named) {
      if (h === undefined) continue;
      kept.add(h.uid);
      if (keep.to === "drawTop") toTop.push(h.uid);
    }
  }
  const uids = candidates.map((h) => h.uid);
  return { thrown: uids.filter((u) => !kept.has(u)), toTop: uids.filter((u) => toTop.includes(u)) };
}

/** Where a card is now. A card in no pile (just created, or outside the encounter) is in the "deck". */
export function zoneOf(enc: EncounterState, uid: CardUid): Zone {
  const piles = enc.piles;
  if (piles.window.includes(uid)) return "window";
  if (piles.unseen.includes(uid)) return "unseen";
  if (piles.hand.some((h) => h.uid === uid)) return "hand";
  if (piles.discard.includes(uid)) return "discard";
  if (piles.exhausted.includes(uid)) return "exhausted";
  if (piles.habits.includes(uid)) return "habits";
  if (piles.resolving === uid) return "resolving";
  if (enc.taken?.some((t) => t.card === uid) === true) return "taken";
  const choice = enc.pending?.choice;
  if (choice?.choice === "scryPlace" && choice.revealed.includes(uid)) return "revealed";
  return "deck";
}

/** A card that stays in play goes there from wherever it is, unplayed (a relic that has one out as a fight opens). */
export const toHabits = (es: EncSim, uid: CardUid): void => move(es, uid, "habits", () => es.enc.piles.habits.push(uid) - 1);

/** Runs the trigger frames a draw pushed onto its own stack. */
function runHooks(hooks: EncSim): void {
  if (hooks.stack.length === 0) return;
  drive(hooks);
  if (hooks.enc.pending !== null) throw new Error("a trigger paused during a draw; only card effects may pause");
}

const holderOf = (enc: EncounterState, uid: CardUid): EnemyUid | undefined => (enc.taken === undefined ? undefined : enc.taken.find((t) => t.card === uid)?.by);

/** Takes the card out of its zone, lets `put` place it and return its index, and emits the move. */
function move(es: EncSim, uid: CardUid, to: Zone, put: () => number): void {
  const had = holderOf(es.enc, uid);
  const from = take(es.enc, uid);
  const index = put();
  const by = holderOf(es.enc, uid) ?? had;
  es.log.emit({ e: "cardMoved", card: uid, from, to, index, ...(by === undefined ? {} : { by }) });
}

function take(enc: EncounterState, uid: CardUid): Zone {
  const piles = enc.piles;
  const from = zoneOf(enc, uid);
  switch (from) {
    case "window":
      piles.window = piles.window.filter((u) => u !== uid);
      break;
    case "unseen":
      piles.unseen = piles.unseen.filter((u) => u !== uid);
      break;
    case "hand":
      piles.hand = piles.hand.filter((h) => h.uid !== uid);
      break;
    case "discard":
      piles.discard = piles.discard.filter((u) => u !== uid);
      break;
    case "exhausted":
      piles.exhausted = piles.exhausted.filter((u) => u !== uid);
      break;
    case "habits":
      piles.habits = piles.habits.filter((u) => u !== uid);
      if (enc.habitsTwice?.includes(uid) === true) enc.habitsTwice = enc.habitsTwice.filter((u) => u !== uid);
      break;
    case "resolving":
      piles.resolving = null;
      break;
    case "taken":
      enc.taken = enc.taken!.filter((t) => t.card !== uid);
      if (enc.taken.length === 0) delete enc.taken;
      break;
    case "revealed":
      throw new Error(`card ${uid} is shown by a pending scry; only placeScried moves it`);
    case "deck":
    case "gone":
      break;
  }
  return from;
}
