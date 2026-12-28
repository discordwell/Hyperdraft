// The hand: what is drawn, gained, spent and lost of cards, energy, health and money; what a card drawn is heard as; and
// what holds of the hand and the draw. Playing a card and laying one are play.ts.
//
// - A draw is one thing: every card of it is in the hand before the first of them is heard, and each is heard with its
//   own number, so "your third card this turn" is one card.
// - Cards drawn and energy gained once the turn is ending are kept for the next turn, for they would go with the hand.
//   They are drawn cards all the same: counted, and heard. What is promised for the next turn (`next`) is not drawn now.
// - The cards a `couple` takes from the hand, the discard pile or among those destroyed are chosen as it begins, so a card
//   that one of them puts there as it activates is not one of them; each still has to be there as its turn comes. Off the
//   draw pile it is the top card each time.

import type { ActOf, Drew, TrainCtx } from "../../types.ts";
import { SCALE_COUNTS, at, countOf, flatActs } from "../../types.ts";
import type { Doing } from "../acts.ts";
import { amount, byOf, cowsGiving, cowsOf, doAll } from "../acts.ts";
import { cindersRide, costsLessNow, couple, settleIn, stand } from "../couple.ts";
import { counted, cowsGive, inner, withCows } from "../face.ts";
import { isBottle } from "../foe-words/bottles.ts";
import { happens, hear, tallied } from "../hear.ts";
import { isBack, laysCounted } from "../lays.ts";
import { emptyPlaces, firstEmpty } from "../places.ts";
import type { Family, Part } from "../rows.ts";
import type { Chain } from "../run.ts";
import { giveEnergy, leave, newChain } from "../run.ts";
import { isBoxcar } from "../side.ts";
import { coupledFlatcars, flatcarOf } from "../who.ts";
import { LASTS, alone, cards, clause, numberWord, ordinal, times } from "../say.ts";
import { MEANS, ONE_MORE, PRICE, TURNS } from "../worth.ts";

/** In a reading of the turn ahead nobody knows which cards these are, off the draw pile (types.ts `blind`). */
export const nobodyKnows = (ctx: TrainCtx, cards: readonly { readonly uid: number }[]): void => void ctx.s.blind?.push(...cards.map((c) => c.uid));

/** Cards the train draws: now, or as the turn ends for the next turn, told at once in the foes' turn (types.ts `next`). */
function draws(ctx: TrainCtx, n: number): Drew {
  if (n <= 0) return { n: 0, cinders: 0 };
  if (ctx.s.turn.ending === null) {
    const had = ctx.port.hand().length;
    const drew = ctx.port.draw(n);
    nobodyKnows(ctx, ctx.port.hand().slice(had));
    return drew;
  }
  ctx.s.next.draw += n;
  if (ctx.s.turn.lineup !== null) ctx.port.emit("later", n);
  return { n, cinders: 0 };
}

/** Each time the discard pile has gone into the draw pile since the last look is heard: a draw that ran out sent it, core's own as a turn starts among them, or an act did. */
export function hearShuffles(ctx: TrainCtx, chain: Chain): void {
  while (countOf(ctx.s.fight, "shuffled") < ctx.port.shuffles()) happens(ctx, "shuffled", {}, chain);
}

/** Each card of a draw is counted and heard, `past` for one past the turn's first hand; the shuffle it made, if any, before them. */
function hearDrawn(ctx: TrainCtx, drew: Drew, past: boolean, chain: Chain): void {
  hearShuffles(ctx, chain);
  if (drew.n <= 0) return;
  const nth = tallied(ctx, "drawn", drew.n);
  const nthPast = past ? tallied(ctx, "drawnPast", drew.n) : null;
  const nthCinder = drew.cinders > 0 ? tallied(ctx, "cinderDrawn", drew.cinders) : null;
  const each = (n: number, times: { readonly turn: number; readonly fight: number }, what: "drawn" | "drawnPast" | "cinderDrawn"): void => {
    if (!ctx.port.uses(what)) return;
    for (let i = 0; i < n; i++) hear(ctx, what, {}, { turn: times.turn + i, fight: times.fight + i }, chain);
  };
  each(drew.n, nth, "drawn");
  if (nthPast !== null) each(drew.n, nthPast, "drawnPast");
  if (nthCinder !== null) each(drew.cinders, nthCinder, "cinderDrawn");
}

/** Draws n cards past the turn's first hand. Returns how many there were. */
export function drawCards(ctx: TrainCtx, n: number, chain: Chain): number {
  const drew = draws(ctx, n);
  hearDrawn(ctx, drew, true, chain);
  return drew.n;
}

/** The turn's first hand, heard before the pass: a carriage Drag holds hears it, and one a foe stands on does not. */
export const hearFirstHand = (ctx: TrainCtx, drew: Drew): void => hearDrawn(ctx, drew, false, newChain("start"));

/** The whole hand, or one Cinder of it, goes to the discard pile. The cards laid this turn are out of the hand it counts, so they stay laid. */
function discards(ctx: TrainCtx, a: ActOf<"discard">, d: Doing): void {
  laysCounted(ctx);
  const hand = a.what === "hand" ? ctx.port.hand() : ctx.port.hand().filter((c) => c.cinder).slice(0, 1);
  const going = hand.map((c) => c.uid);
  d.took = going.length;
  for (const uid of going) ctx.port.toDiscard(uid);
  if (going.length > 0 && a.then !== undefined) doAll(ctx, a.then, d);
}

/** Draws until the hand holds n. The cards laid this turn have left it, so they stay laid. */
function drawsTo(ctx: TrainCtx, a: ActOf<"drawTo">, d: Doing): void {
  laysCounted(ctx);
  drawCards(ctx, a.n - ctx.port.hand().length, d.chain);
}

function shuffles(ctx: TrainCtx, chain: Chain): void {
  ctx.port.shuffle();
  hearShuffles(ctx, chain);
}

/** The top card of the draw pile, the discard pile shuffled in first where it has none; null with no card in either, and where nobody can say which it is (value.ts). */
function topCard(ctx: TrainCtx, chain: Chain): number | null {
  const top = ctx.port.drawPile()[0];
  if (top !== undefined) return top;
  shuffles(ctx, chain);
  return ctx.port.over() ? null : (ctx.port.drawPile()[0] ?? null);
}

/** Whether a card is in the discard pile or the draw pile: not in the hand, on the train, on the Hangman's hook or burned. */
export const inPile = (ctx: TrainCtx, card: number): boolean => ctx.port.discarded().includes(card) || ctx.port.inDrawPile(card);

/** The cards that couple by themselves as this fight starts. */
const startCoupled = (ctx: TrainCtx): readonly number[] => ctx.port.bolted().flatMap((b) => (b.card !== undefined && flatActs(b.rules).some((a) => a.do === "couple" && a.from === "self") ? [b.card] : []));

/**
 * The act `couple` from `self`, as a fight starts: the card stands coupled, the top n cards of the draw pile ahead of it, front
 * first. None activates as it does: the first pass comes to them. On a train too short for all of them it has a place before
 * they do, and with none it is drawn as any card is. What is spoken for (hear.ts `Spoken`) stays free, and a card is
 * passed over that is promised to the hand, that couples by itself as well, or that never couples.
 */
function startsCoupled(ctx: TrainCtx, n: number, d: Doing): void {
  const { s, port } = ctx;
  const self = d.at.face === "bolted" ? d.at.card : undefined;
  if (self === undefined || !port.inDrawPile(self)) return;
  const { places, cards } = d.about?.spoken ?? { places: [], cards: [] };
  const free = emptyPlaces(s).filter((f) => !places.includes(f));
  const others = [...startCoupled(ctx), ...cards];
  const ahead = port.drawPile().filter((uid) => !others.includes(uid) && !isBottle(ctx, uid)).slice(0, Math.min(n, free.length - 1));
  if (free.length === 0 || cards.includes(self)) return;
  for (const [i, card] of [...ahead, self].entries()) {
    couple(ctx, { card, flatcar: free[i]! });
    settleIn(ctx, card, 0, d.chain);
  }
}

/** Cards couple on the empty carriages from the front, free. Which carriages were empty was read, so the cards laid this turn stay laid. */
function couples(ctx: TrainCtx, a: ActOf<"couple">, d: Doing): void {
  const { s, port, t } = ctx;
  if (a.from === "self") return startsCoupled(ctx, a.n, d);
  laysCounted(ctx);
  if (a.from === "cinder") return cindersRide(ctx, a.n, d.chain);
  // As a turn starts none activates: its pass is about to come to it.
  const fires = d.chain.how === "run" || d.chain.how === "start" || !t.firesAtCoupling ? 0 : (a.times ?? 1);
  /** One card couples; false where it can't, for the fight is over or no carriage is empty. */
  const one = (card: number): boolean => {
    const flatcar = port.over() ? null : firstEmpty(ctx.s);
    if (flatcar === null) return false;
    if (a.from === "draw") nobodyKnows(ctx, [{ uid: card }]);
    couple(ctx, { card, flatcar });
    settleIn(ctx, card, fires, d.chain);
    return true;
  };
  if (a.from === "draw") {
    for (let left = a.n === "all" ? s.flatcars : a.n; left > 0 && !port.over() && firstEmpty(ctx.s) !== null; left--) {
      const card = topCard(ctx, d.chain);
      if (card === null || !one(card)) return;
    }
    return;
  }
  const inHand = (): readonly number[] => port.hand().map((c) => c.uid);
  const there = (card: number): boolean => (a.from === "hand" ? inHand().includes(card) : a.from === "discard" ? port.discarded().includes(card) : inHand().includes(card) || inPile(ctx, card));
  // A Highball's Cinders lie on top of what she discarded: a card that couples off that pile passes over them.
  const all = (a.from === "hand" ? inHand() : a.from === "discard" ? port.discarded().filter((uid) => !port.card(uid).cinder).reverse() : [...new Set([...s.fight.gone].reverse())].filter(there)).filter((card) => !isBottle(ctx, card));
  for (const card of a.n === "all" ? all : all.slice(0, a.n)) if (there(card) && !one(card)) return;
}

/**
 * The act `change`. Which cards of the hand and which carriages is settled as it begins, so what a carriage draws as it goes
 * is no part of it, and none that comes to the hand couples again. A foe's bottle is never coupled, and stays in the hand.
 * As the turn ends what comes off is promised to the next one's hand: with this one's it would go.
 */
function changes(ctx: TrainCtx, a: ActOf<"change">, d: Doing): void {
  const { s, port, t } = ctx;
  laysCounted(ctx);
  const held = port.hand().map((c) => c.uid).filter((uid) => !isBottle(ctx, uid));
  const train = coupledFlatcars(ctx).map((f) => s.cars[at(f)]!).filter((uid) => !isBoxcar(ctx, uid));
  for (const uid of held) port.couple(uid);
  const got: number[] = [];
  for (const uid of train) {
    const f = port.over() ? null : flatcarOf(ctx, uid);
    if (f !== null && leave(ctx, f, "hand", d.chain) !== null) got.push(uid);
  }
  const ending = s.turn.ending !== null && s.turn.lineup === null;
  for (const uid of got) if (port.hand().some((c) => c.uid === uid)) {
    if (!ending) costsLessNow(ctx, uid, a.less ?? 0);
    else if (!s.next.hand.includes(uid)) s.next.hand.push(uid);
  }
  for (const uid of held) {
    const flatcar = port.over() ? null : firstEmpty(ctx.s);
    if (flatcar === null) {
      port.toHand(uid);
      continue;
    }
    stand(ctx, { card: uid, flatcar });
    settleIn(ctx, uid, t.firesAtCoupling ? 1 : 0, d.chain);
  }
}

/** This card, or the one heard, comes back from the discard pile: to the hand, or to its place on the train as the next turn starts. One the Hangman's hook holds stays there. */
function comesBack(ctx: TrainCtx, a: ActOf<"return">, d: Doing): void {
  const { s, port } = ctx;
  const card = a.who === "heard" ? (d.about?.card ?? null) : d.at.face === "bolted" ? null : d.at.card;
  if (card === null) return;
  const held = port.hand().some((c) => c.uid === card);
  if (!held && !port.discarded().includes(card)) return;
  if (a.to === "train") {
    const flatcar = (a.who === "heard" ? d.about?.flatcar : null) ?? (d.at.face === "coupled" ? d.at.flatcar : null);
    // Two that bring back one card bring it once: onto the train where one of them does, to where it stood last.
    if (flatcar !== null) {
      s.next.back = [...s.next.back.filter((b) => b.card !== card), { card, flatcar }];
      s.next.hand = s.next.hand.filter((c) => c !== card);
    }
    return;
  }
  const { free } = a;
  if (free !== undefined) {
    const on = s.turn.ending === null ? s.turn : s.next;
    on.free = { ...on.free, [String(card)]: on.free?.[String(card)] === "both" ? "both" : free };
  }
  // The hand is about to go: it is in the next one's.
  if (s.turn.ending !== null && s.turn.lineup === null) {
    if (!s.next.hand.includes(card) && !s.next.back.some((b) => b.card === card)) s.next.hand.push(card);
    return;
  }
  if (held || port.room() <= 0) return;
  port.toHand(card);
  isBack(ctx, card);
  port.emit("returned", 0, { card });
}

/** What is told of a promise made in the foes' turn; one made before is told as the turn ends, its whole (whistle.ts). */
const LATER = { draw: "later", energy: "laterEnergy", block: "laterBlock" } as const;

function promises(ctx: TrainCtx, a: ActOf<"next">, d: Doing): void {
  const { next, turn } = ctx.s;
  if (a.what === "noPass") {
    next.noPass = true;
    return;
  }
  if (a.what === "noHand") {
    // A carriage that does a card's Play line says so by `about` (acts.ts `doesPlayLine`).
    const dealt = d.at.face === "played" && d.about?.card !== d.at.card;
    if (dealt || next.noHand === undefined) next.noHand = dealt ? "card" : "carriage";
    return;
  }
  if (a.what === "passes") {
    next.passes = Math.max(next.passes ?? 1, amount(ctx, d, a));
    return;
  }
  const n = amount(ctx, d, a, a.what === "block" ? cowsOf(ctx, d) : a.what === "draw" ? cowsGiving(ctx, d) : 0);
  if (n <= 0) return;
  next[a.what] += n;
  if (turn.lineup !== null) ctx.port.emit(LATER[a.what], n);
}

/** What a `couple` says: where the cards come from, and the empty carriages they couple on; of new Cinders, what they do. */
function coupleSays(a: ActOf<"couple">): Part {
  if (a.from === "self") return alone(`this card starts the fight coupled, and the top ${a.n === 1 ? "card of your draw pile couples" : `${a.n} cards of your draw pile couple`} ahead of it`);
  // 24 December 2026: the words of the order for Dead Ringers.
  if (a.from === "cinder") return alone(`couple ${a.n === 1 ? "a new Cinder" : `${a.n} new Cinders`} behind your back carriage`, `${a.n === 1 ? "it" : "each"} does once what that carriage does`);
  const one = a.n === 1;
  const on = one ? "an empty carriage" : "empty carriages";
  const some = (which: string): string => (a.n === "all" ? "every card" : one ? `the ${which} card` : `the ${which} ${a.n} cards`);
  const said = {
    draw: `couple ${some("top")} of your draw pile on ${on}`,
    discard: `couple ${some("last")} in your discard pile on ${on}`,
    lost: `${some("last")} destroyed this fight ${one || a.n === "all" ? "couples" : "couple"} again on ${on}`,
    hand: `couple ${a.n === "all" ? "the rest of your hand" : `${some("first")} in your hand`} on ${on}`,
  }[a.from];
  return (a.times ?? 1) === 1 ? alone(said) : alone(said, `${one ? "it" : "each"} activates ${times(a.times!)} as it couples`);
}

/** The cards a `couple` finds room for in a typical fight, and those still in the hand as one is played. */
const ROOM = 2;
const HELD = 3;
/** The act `stand`: the card played takes the first empty carriage, a dead one; a card whose own carriage does its Play line is dead where it stands or is laid. */
function standsDead(ctx: TrainCtx, d: Doing): void {
  const { s, port, t } = ctx;
  if (d.at.face !== "played") return;
  const { card } = d.at;
  if (flatcarOf(ctx, card) === null && !s.laid.some((l) => l.card === card)) {
    const flatcar = port.playing(card) ? firstEmpty(ctx.s) : null;
    if (flatcar === null) return;
    s.cars[at(flatcar)] = card;
    s.order.push(card);
    if (t.carHit === "hold") s.holds[at(flatcar)] = t.hold;
    port.emit("couple", 1, { card, flatcar });
  }
  s.dead = [...(s.dead ?? []).filter((uid) => uid !== card), card];
}

/** What a turn's hand is worth to a train that has something else to do with the turn: the five cards drawn, less what the energy would buy of them all the same. */
const HAND_WORTH = 4 * PRICE.draw;

export const HAND: Family<
  "draw" | "energy" | "loseHealth" | "heal" | "scrip" | "discard" | "drawTo" | "shuffle" | "couple" | "stand" | "away" | "change" | "return" | "next",
  "drawn" | "drawnPast" | "hand" | "energy" | "scrip" | "health",
  "drawn" | "drawnPast" | "cinderDrawn" | "shuffled" | "fight" | "won",
  "moreDraw" | "keepHand" | "keepEnergy" | "handBack" | "moreEnergy" | "noHand"
> = {
  acts: {
    draw: {
      does: (ctx, a, d: Doing) => void drawCards(ctx, amount(ctx, d, a, cowsGiving(ctx, d)), d.chain),
      // 2026-12-13, LN216: one card is "a card", as the owner's Salvage Crew says it.
      says: (a, w, prev) => {
        // The hand has just been thrown away, card for card: "draw that many cards and 2 more".
        if (a.per === "took" && a.n === 1 && a.every === undefined && prev?.do === "discard" && prev.what === "hand") return alone(`draw that many cards${a.plus === undefined ? "" : ` and ${a.plus} more`}`);
        return counted(cowsGive(a, w), w, (n) => `draw ${cards(n)}`);
      },
      worth: (a, v) => v.count(a) * PRICE.draw,
    },
    energy: {
      does: (ctx, a, d: Doing) => giveEnergy(ctx, amount(ctx, d, a)),
      says: (a, w) => (a.per === "tookCost" && a.n === 1 && a.every === undefined ? clause(`gain energy equal to its cost${a.plus === undefined ? "" : ` and ${a.plus} more`}`) : counted(a, w, (n) => `gain ${n} energy`)),
      worth: (a, v) => v.count(a) * PRICE.energy,
    },
    // What it costs stands by itself: "Lose 6 health. Draw 3 cards and gain 1 energy."
    loseHealth: {
      does: (ctx, a, d: Doing) => ctx.port.loseHp(amount(ctx, d, a), byOf(d)),
      says: (a, w) => {
        const said = counted(a, w, (n) => `lose ${n} health`);
        return said.alone ? said : alone(said.clause);
      },
      worth: (a, v) => -v.count(a) * PRICE.health,
    },
    heal: {
      does: (ctx, a, d: Doing) => ctx.port.heal(amount(ctx, d, a)),
      says: (a, w) => counted(a, w, (n) => `heal ${n}`),
      worth: (a, v) => v.count(a) * PRICE.health,
    },
    scrip: {
      does: (ctx, a, d: Doing) => ctx.port.gainMoney(amount(ctx, d, a)),
      says: (a, w) => counted(a, w, (n) => `gain ${n} money`),
      worth: (a, v) => v.count(a) * PRICE.money,
    },
    discard: {
      does: discards,
      says: (a, w) => {
        const then = a.then === undefined ? "" : inner(a.then, w);
        if (a.what === "hand") return alone("discard your hand", ...(then === "" ? [] : [then]));
        return then === "" ? clause("discard a Cinder") : alone(`if you hold a Cinder, discard it and ${then}`);
      },
      // A card thrown away costs most of what drawing it is worth; a Cinder is a burn she is spared.
      worth: (a, v) => {
        v.took = a.what === "hand" ? HELD : 1;
        const then = v.acts(a.then ?? []);
        return a.what === "hand" ? then - (2 / 3) * HELD * PRICE.draw : MEANS.cinders * (PRICE.health + then);
      },
      grows: (a) => (a.what === "hand" ? SCALE_COUNTS.hand : undefined),
    },
    drawTo: {
      does: drawsTo,
      says: (a) => clause(`draw until you hold ${a.n} cards`),
      worth: (a) => Math.max(0, a.n - HELD) * PRICE.draw,
    },
    shuffle: { does: (ctx, _a, d: Doing) => shuffles(ctx, d.chain), says: () => alone("shuffle your discard pile into your draw pile"), worth: () => 1 },
    couple: {
      does: couples,
      says: coupleSays,
      // Each is a card laid for nothing: an activation or more now, and one in each pass to come.
      // A new Cinder does what the back carriage does once, and then stands there for a hit or for Drag.
      // One that starts the fight coupled has neither a draw nor its energy to pay, and is there from the first pass on.
      worth: (a) => (a.from === "self" ? (1 + a.n) * (PRICE.draw + PRICE.energy + ONE_MORE) : a.from === "cinder" ? a.n * ONE_MORE * 1.2 : Math.min(a.n === "all" ? ROOM : a.n, ROOM) * ONE_MORE * (1 + (a.times ?? 1))),
    },
    // 27 December 2026, "you have to earn it": the seat is Second Wind's price, a carriage that works for what it gives at once.
    stand: {
      does: (ctx, _a, d: Doing) => standsDead(ctx, d),
      says: () => alone("this card then stands on your train as a dead carriage"),
      worth: () => -2 * ONE_MORE,
    },
    away: { does: () => undefined, says: () => alone("this card is then gone for the rest of the fight"), worth: () => -1 },
    change: {
      does: changes,
      says: (a) => alone("your hand and your train change places", ...(a.less === undefined ? [] : [`the cards you get cost ${a.less} less to play this turn`])),
      // The hand couples and activates once, and the energy left plays the best of what the train was.
      worth: (a) => (HELD * ONE_MORE + PRICE.energy) + (a.less ?? 0) * 2 * PRICE.energy,
    },
    return: {
      does: comesBack,
      says: (a, _w, prev) => {
        const free = a.free === undefined ? "" : `, free${a.free === "both" ? "" : " to couple"} that turn`;
        // Said of the card, once something has been done to it: "its card comes back upgraded for this fight".
        if (a.who === "heard" && prev?.do === "tune") return clause(`its card comes back upgraded for this fight${free}`);
        return clause(`${a.who === "heard" ? "it" : "this card"} ${a.to === "hand" ? `comes back to your hand${free}` : "couples again as your next turn starts"}`);
      },
      worth: (a) => (a.to === "hand" ? PRICE.draw + (a.free === undefined ? 0 : a.free === "both" ? 1.5 * PRICE.energy : PRICE.energy) : 2 * ONE_MORE),
    },
    next: {
      does: promises,
      says: (a, w) => {
        if (a.what === "noPass") return alone("your train doesn't activate as your next turn starts");
        if (a.what === "noHand") return alone("next turn you draw no hand");
        if (a.what === "passes") return alone(`next turn your train makes ${numberWord(a.n)} passes`);
        const { what } = a;
        const said = counted(what === "block" ? withCows(a, w) : what === "draw" ? cowsGive(a, w) : a, w, (n) => (what === "draw" ? `draw ${n} more ${n === 1 ? "card" : "cards"} next turn` : `gain ${n} more ${what === "block" ? "Block" : "energy"} next turn`));
        return said.alone ? said : alone(said.clause);
      },
      // Tomorrow's is worth a little less than today's. A pass missed is one activation of each carriage.
      worth: (a, v) => (a.what === "noPass" ? -3 * ONE_MORE : a.what === "noHand" ? -HAND_WORTH : a.what === "passes" ? 3 * ONE_MORE * (v.count(a) - 1) : 0.9 * v.count(a) * PRICE[a.what]),
    },
  },
  tallies: {
    drawnPast: {
      reads: (ctx) => ctx.s.turn.count.drawnPast ?? 0,
      each: "extra card drawn this turn",
      many: "extra cards drawn this turn",
      asks: (least) => (least === 1 ? "if you've drawn an extra card this turn" : `if you've drawn ${numberWord(least)} extra cards this turn`),
      mean: 1,
      found: 0.5,
      grows: SCALE_COUNTS.drawnPast,
    },
    drawn: {
      reads: (ctx) => ctx.s.turn.count.drawn ?? 0,
      each: "card you've drawn this turn",
      many: "cards you've drawn this turn",
      asks: (least) => `if you've drawn ${least === 1 ? "a card" : `${numberWord(least)} cards`} this turn`,
      mean: 6.5,
      found: 1,
      grows: SCALE_COUNTS.drawn,
    },
    // A card being played has left the hand, so to the player who holds it these are the other cards. Cinders are cards.
    hand: {
      reads: (ctx) => ctx.port.hand().length,
      each: { played: "other card in your hand", coupled: "card in your hand" },
      many: "cards in your hand",
      asks: (least) => `if you hold ${least === 1 ? "a card" : `${numberWord(least)} cards or more`}`,
      mean: HELD,
      grows: SCALE_COUNTS.hand,
    },
    energy: {
      reads: (ctx) => ctx.port.energy(),
      each: "energy you have left",
      many: "energy you have left",
      whole: "your energy",
      asks: (least) => `if you have ${least} energy or more left`,
      mean: 1,
      found: 0.5,
      grows: SCALE_COUNTS.energy,
    },
    scrip: {
      reads: (ctx) => ctx.port.money(),
      each: "money you have",
      many: "money you have",
      whole: "your money",
      asks: (least) => `if you have ${least} money or more`,
      mean: MEANS.money,
      grows: SCALE_COUNTS.money,
    },
    health: {
      reads: (ctx) => ctx.port.health(),
      each: "health you have",
      many: "health you have",
      whole: "your health",
      asks: (least) => `if you have ${least} health or more`,
      mean: 45,
      grows: SCALE_COUNTS.health,
    },
  },
  hears: {
    // 2026-12-13, LN217: the owner's Dining Car, "Whenever you draw your third card this turn, gain 1 energy."
    drawn: { says: () => "you draw a card", opens: (which) => (which.nth === undefined ? null : `whenever you draw your ${which.nth.map(ordinal).join(" or ")} card this turn`), often: 6 },
    drawnPast: { says: () => "you draw an extra card", opens: (which) => (which.nth === undefined ? null : `whenever you draw your ${which.nth.map(ordinal).join(" or ")} extra card this turn`), often: 1, grows: SCALE_COUNTS.drawnPast },
    cinderDrawn: { says: () => "you draw a Cinder", often: 0.6 },
    shuffled: { says: () => "you shuffle", often: 0.3 },
    // Each once in a fight of five turns or so.
    fight: { says: () => "a fight starts", opens: () => "as each fight starts", often: 0.2 },
    won: { says: () => "you win a fight", opens: () => "after each fight", often: 0.2 },
  },
  holds: {
    moreDraw: {
      stack: "add",
      says: (a) => alone(`draw ${Math.abs(a.n)} ${a.n > 0 ? "more" : "fewer"} ${Math.abs(a.n) === 1 ? "card" : "cards"} each turn${a.from === undefined ? "" : ` from turn ${a.from} on`}`),
      worth: (a) => (a.n * PRICE.draw * (TURNS + 1 - (a.from ?? 1))) / TURNS,
    },
    // A turn without a hand has its energy over for the Highball that brings the next: every other hand is missed.
    noHand: { stack: "any", says: () => alone("you draw a hand only after a Highball"), worth: () => -HAND_WORTH / 2 },
    keepHand: { stack: "any", says: (a) => alone(`you keep your hand at the end of ${a.till === "turnEnd" ? "this turn" : "each turn"}`), worth: () => PRICE.draw },
    keepEnergy: { stack: "any", says: () => alone("you keep your energy between turns"), worth: () => PRICE.energy / 2 },
    handBack: {
      stack: "add",
      says: (a) => alone(`each turn, get back the last ${a.n === 1 ? "card" : `${a.n} cards`} you played the turn before`),
      worth: (a) => a.n * PRICE.draw,
    },
    moreEnergy: {
      stack: "add",
      says: (a) => alone(`gain ${Math.abs(a.n)} ${a.n > 0 ? "more" : "less"} energy ${a.till === undefined ? "each turn" : a.till === "turnEnd" ? "this turn" : `each turn ${LASTS[a.till]}`}${a.from === undefined ? "" : ` from turn ${a.from} on`}`),
      worth: (a) => a.n * PRICE.energy,
    },
  },
};
