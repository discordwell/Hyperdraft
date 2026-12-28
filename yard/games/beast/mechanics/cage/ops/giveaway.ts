// The Giveaway family (A3 r1, 2026-12-17; synthesis 5.9, 6, 7, 9.7 and 9.8, results/A3/r1/p0/synthesis.md, as its fixer
// amended them): P-giveaway's file. It builds the pool's `giveaway` words (types.ts `POOL_WORDS.giveaway`), the cards
// used up this fight as a count the screen shows, and the six trophies that act on it.
//
// The count is core's used-up pile (`CagePort.usedUp`): every card used up this fight, played or given. A give-away is
// core's `exhaustFromHand` on a face (kind.ts `giveAway`), so a reader after a give-away on one card reads the card it
// gave. The card being played is not in the pile until it is done, so a used-up reader does not count itself.
//
// What hears each card used up (Biggest Giveaway Ever, Patchwork Bear, Duct Tape, The Prize Wheel, Everything Must Go, Clearance Sale's price) hears it at the
// `beforeLoud` point of the card that used it up, before that card's noise and run-in: the card itself, where it is used
// up, and every card the pile gained since the card before it (the cards its give-aways took, which core tells no
// module: ask A3-give-choice, part 2). `heard` is the pile as it will stand once the card being played is done, so no
// card is heard twice. Its Fright lands before the run-in, so a thing it fills runs in with that card (promise 3).
//
// `drawByGiven n` (as many cards as the card gave away, and n more) is Down the Chute's (2026-12-22): he chooses how many.
// It counts what is used up, as every reader does, so under Everything Must Go it draws two for each.
//
// `clearName n` (Clear the Shelves, 2026-12-24): he picks a card of his hand, and every card of that name in his hand, his
// draw pile and his discard pile is used up, better ones and kept ones too, and the card itself where it is its own name;
// n Block for each. What a thing of the room holds of it stays there.
//
// A give-away never takes a kept card where the cage does it (`useUpHand`, Empty the Warehouse; synthesis 9.7, LN153);
// core's `exhaustFromHand` may until ask A3-give-choice (part 3) lands.
//
// This file imports value.ts, which loads the registry (ops/index.ts): load the registry, rules.ts or the pack before it,
// never this file first.

import type { CardDef, CardFace, CardUid, CountDef, EncSim, Game, RunState } from "../../../../../packages/core/src/index.ts";
import { andList, blockWord, cardDef, deckCards, defOf, emitMech, faceOf, toDiscard, toExhausted, wordsOf } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, RuleCtx } from "../../types.ts";
import { CAGE, POOL_WORDS } from "../../types.ts";
import { PLAIN } from "../../../content/relics.ts";
import { READS_USED, usedUp } from "../box.ts";
import { KINDS } from "../cards.ts";
import { ruleCtx } from "../data.ts";
import { goneOncePlayed } from "../deals.ts";
import { plainSaid } from "../plain.ts";
import { cagePort } from "../port.ts";
import type { CardFight } from "../value.ts";
import { BAR, BLOCK, FOE_HP, moneyWorth } from "../value.ts";
import type { Said } from "../words.ts";
import type { Family, PointCtx, TrophyRule, WordAct, WordNow } from "./family.ts";
import { worthOf } from "./turn.ts";

/** The family's fight state (`CageState.fam.giveaway`), plain JSON. */
export type GiveawayState = {
  /** Biggest Giveaway Ever down: the Fright each card used up gives every loose thing, its copies added (the fixer's F4). */
  giveaway: number;
  /** The used-up pile as it will stand once the card being played is done: every card heard so far this fight. */
  heard: number;
  /** Of those, the cards a thing burned on its turn: Patchwork Bear has heard them, and the rest do with his next card. Absent for none. */
  burned?: number;
  /** The Block each card of the name he is picking gives (`clearName`). Absent while he picks none. */
  clears?: number;
};

const fresh = (): GiveawayState => ({ giveaway: 0, heard: 0 });

/** The family's state in a fight, made where it is missing (the registry's `famOf`, kept here so this file loads alone). */
function stateOf(s: CageState): GiveawayState {
  const fam = (s.fam ??= {});
  return (fam.giveaway ??= fresh());
}

/**
 * The trophies' numbers (synthesis 6), each a draft number. Clearance Sale's `fright` is what each card used up frightens
 * every loose thing, and its `price` the health each costs, never his last (2026-12-24: it paid prize money, counted
 * each twice and asked its price for the cards given from the hand).
 */
export const GIVEAWAY_TROPHIES = {
  gift_bag: { block: 3 },
  /**
   * Duct Tape: the bars the first card used up in a fight puts up; each after it puts up as many more than the one before.
   * `more`: the bars more a card that puts up bars puts up (2026-12-23, its plain use, content/relics.ts `PLAIN`).
   * 2026-12-22 (the trophies round): it halved what a thing's cut takes off the bars, which few rooms' things make.
   */
  gaffer: { bars: 1, more: 1 },
  /**
   * Donation Box: the prize money more a won fight pays for each card of his deck that uses up cards. 2026-12-24 (the owner,
   * BRIEF 5.160: nothing kept past a fight gets better by staying in it): it paid 2 for each card used up in the fight, so
   * with one harmless thing left the best play was to give the deck away before the last door.
   */
  donation_box: { money: 1 },
  prize_wheel: { draw: 1 },
  clearance: { fright: 4, price: 1 },
  /**
   * Everything Must Go (A3 r2 referee G2; LN177: the count had trophies that only pay): what each card used up counts as,
   * for every card and trophy that counts it. 2026-12-24: it used up the next card he would draw, unseen.
   */
  must_go: { times: 2 },
} as const;

/** What each card used up counts as: twice under Everything Must Go. */
const countsAs = (r: RuleCtx["r"]): number => (r.must_go ? GIVEAWAY_TROPHIES.must_go.times : 1);
/** The same as a card's words say it, for the trophies he holds. */
export const usedTimes = (said?: Pick<Said, "held">): number => (said?.held.has("must_go") === true ? GIVEAWAY_TROPHIES.must_go.times : 1);

/** What a card of this family that counts the cards used up reads. */
const usedOf = (w: { readonly port: { readonly usedUp: () => number }; readonly ctx: RuleCtx }): number => w.port.usedUp() * countsAs(w.ctx.r);

/** The cards the card being played has given away: the pile past what was heard as the card before it was done. */
export const givenBy = (w: { readonly s: CageState; readonly port: { readonly usedUp: () => number } }): number => Math.max(0, w.port.usedUp() - (w.s.fam?.giveaway?.heard ?? 0));

/** The phrase every reader says its count by (bible/plan.ts `scalesSaid`). */
const EACH = "for each card used up";

// ---- the words' acts ------------------------------------------------------------------------------------------------

function apply(ev: PoolCardEv, w: WordAct): void {
  const { s, port, n, aim, kit } = w;
  const used = usedOf(w);
  // A reader that reads none says so: the floor before it is what the card does.
  const none = (): void => {
    if (used === 0) port.emit("giveaway:none", 0);
  };
  switch (ev) {
    case "scareByUsed":
      if (aim === undefined) return;
      none();
      kit.frighten(aim.uid, n * used);
      return;
    case "barsByUsed":
      none();
      kit.addBars(n * used);
      return;
    case "scareLooseByUsed":
      none();
      kit.frightenLoose(n * used);
      return;
    case "giveAll":
      port.useUpHand();
      return;
    case "blockByUsed":
      none();
      if (used > 0) port.block(n * used);
      return;
    case "drawByGiven":
      kit.draw(givenBy(w) * countsAs(w.ctx.r) + n);
      return;
    case "clearName":
      if (port.handSize() === 0) return;
      stateOf(s).clears = n;
      port.askHand(ev, 1, true);
      return;
    // What he has, where he is made to play it with less: as a rule it is refused then (`refuse`).
    case "giveMoney": {
      const gone = Math.min(n, port.purse());
      if (gone <= 0) return;
      s.spentOnThem = (s.spentOnThem ?? 0) + gone;
      port.pay(gone);
      return;
    }
    case "giveaway":
      stateOf(s).giveaway += n;
      port.emit("power", n);
      return;
    default:
      throw new Error(`the Giveaway has no word ${ev}`);
  }
}

/**
 * What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`), with none
 * used up by the play itself. As asked, 2026-12-25: from the day before, Bargain Bin's number had the card he might give in
 * it, and a reader who gave none got less than it said.
 */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  return fight !== null && READS_USED.has(ev) ? n * usedOf(fight) : null;
}

// ---- the name he clears (core `Mechanic.handChoice`) ------------------------------------------------------------------

/** The word that asks for a name, and what the choice says of a card. */
export const CLEARS = { ev: "clearName", words: { pick: "use up every", what: "use up, with every other card of its name", done: "use up none" } } as const;

/** Every card of a card's name that is his to use up now: in his hand, his draw pile and his discard pile, and the one being played. */
function named(es: EncSim, card: CardUid): readonly CardUid[] {
  const { hand, window, unseen, discard, resolving } = es.enc.piles;
  const { id } = defOf(es.game, es.run, card);
  return [...hand.map((h) => h.uid), ...discard, ...window, ...unseen, ...(resolving === null ? [] : [resolving])].filter((uid) => defOf(es.game, es.run, uid).id === id);
}

/** The card he picked, and every card of its name, is used up, and he gains the Block of all of them at once. */
export function useUpName(es: EncSim, s: CageState, card: CardUid): void {
  const st = stateOf(s), all = named(es, card), { resolving } = es.enc.piles;
  const port = cagePort(es, resolving);
  for (const uid of all) if (uid === resolving) port.useUpCard(); else toExhausted(es, uid);
  port.block((st.clears ?? 0) * all.length * countsAs(ruleCtx(es).r));
  delete st.clears;
}

/** The test players' answer: the name whose Block is worth most over what its cards would still have done. */
export function pickName(es: EncSim, s: CageState): CardUid | null {
  const per = BLOCK * (s.fam?.giveaway?.clears ?? 0) * countsAs(ruleCtx(es).r), inHand = new Set(es.enc.piles.hand.map((h) => h.uid));
  const gain = (card: CardUid): number => named(es, card).reduce((v, uid) => v + per - worthOf(es, uid) * (inHand.has(uid) ? 1 : FIGHT.again), 0);
  return [...inHand].map((uid) => ({ uid, v: gain(uid) })).sort((a, b) => b.v - a.v || a.uid - b.uid)[0]?.uid ?? null;
}

// ---- hearing a card used up -----------------------------------------------------------------------------------------

/** 1 for the first, 2 for the second, up to `n`, added up: what Duct Tape has put up once `n` cards are used up. */
const summed = (n: number): number => (n * (n + 1)) / 2;

/** Patchwork Bear's Block for n cards used up, each counted as Everything Must Go has it. */
function bag({ port, ctx }: PointCtx, n: number): void {
  if (!ctx.r.gift_bag || n === 0) return;
  const block = GIVEAWAY_TROPHIES.gift_bag.block * n * countsAs(ctx.r);
  port.emit("giveaway:bag", block);
  port.block(block);
}

/**
 * A card a thing burned as it moved gives Patchwork Bear's Block there and then (a reader, 2026-12-25: it came in the
 * middle of his next card, which also counted that card as one it had given itself). What frightens, draws or puts up bars
 * for it waits for that card as before.
 */
function burned(p: PointCtx): void {
  const n = p.port.usedUp() - (p.s.fam?.giveaway?.heard ?? 0);
  if (n <= 0) return;
  const st = stateOf(p.s);
  st.heard += n;
  st.burned = (st.burned ?? 0) + n;
  bag(p, n);
}

/**
 * Each card used up since the last card was heard, at the `beforeLoud` point of the card being played: that card where
 * it is used up, and the cards its give-aways took. For each, counted as Everything Must Go has it, Clearance Sale and Biggest
 * Giveaway Ever frighten every loose thing, Patchwork Bear gives Block, Duct Tape puts up its bars and The Prize Wheel draws.
 * Clearance Sale's price is paid for the cards themselves.
 */
function hear(p: PointCtx & { readonly card: { readonly usedUp: boolean } | null }): void {
  const { s, port, ctx, kit } = p;
  const was = s.fam?.giveaway?.heard ?? 0;
  const pile = port.usedUp();
  const self = p.card?.usedUp === true ? 1 : 0;
  const given = Math.max(0, pile - was), late = s.fam?.giveaway?.burned ?? 0;
  if (given + self + late === 0 && pile + self === was) return;
  const times = countsAs(ctx.r);
  const now = (given + self + late) * times;
  const st = stateOf(s);
  st.heard = pile + self;
  delete st.burned;
  if (now === 0) return;
  if (ctx.r.clearance) {
    const price = Math.min(GIVEAWAY_TROPHIES.clearance.price * (given + self + late), Math.max(0, port.health() - 1));
    port.emit("giveaway:sale", GIVEAWAY_TROPHIES.clearance.fright * now);
    kit.frightenLoose(GIVEAWAY_TROPHIES.clearance.fright * now);
    if (price > 0) {
      port.emit("giveaway:price", price);
      port.hurt(price);
    }
  }
  if (st.giveaway > 0) {
    port.emit("giveaway:spread", st.giveaway * now);
    kit.frightenLoose(st.giveaway * now);
  }
  bag(p, given + self);
  if (ctx.r.gaffer) {
    const bars = GIVEAWAY_TROPHIES.gaffer.bars * (summed(st.heard * times) - summed(st.heard * times - now));
    s.bars += bars;
    port.emit("giveaway:tape", bars);
  }
  if (ctx.r.prize_wheel) {
    const draw = GIVEAWAY_TROPHIES.prize_wheel.draw * now;
    port.emit("giveaway:wheel", draw);
    kit.dig(draw);
  }
}

/** How many cards of his deck use up cards, whatever a fight has done to them or lent him: those The Money Cat pays for. */
const usersIn = (game: Game, run: RunState): number => deckCards(run).filter((c) => c.lifetime !== "encounter" && usesUpEver(game, cardDef(game.content, c.card))).length;

/** The Money Cat, as a won fight closes: prize money for each card of his deck that uses up cards. */
function close(p: { readonly es: EncSim; readonly ctx: RuleCtx; readonly won: boolean }): number {
  if (!p.won || !p.ctx.r.donation_box) return 0;
  const pay = GIVEAWAY_TROPHIES.donation_box.money * usersIn(p.es.game, p.es.run);
  if (pay > 0) emitMech(p.es, CAGE, "giveaway:donation", pay);
  return pay;
}

// ---- words ----------------------------------------------------------------------------------------------------------

/** "Put Up Bars, Duck and Hello, Everybody!": the kept kinds, which a give-away of the cage's never takes. */
export const keptNames = (): string => andList(Object.values(KINDS).flatMap((k) => ("kept" in k && k.kept === true ? [k.name] : [])));

function text(ev: PoolCardEv, k: number, q: (noun: (n: number) => string) => string, who: string, said?: Said): string {
  // A3 r2 (TT-4): under Everything Must Go a card that counts the cards used up counts each twice, said in its number.
  const times = usedTimes(said);
  const num = times === 1 ? q(() => "") : String(k * times);
  switch (ev) {
    case "scareByUsed":
      return `frighten ${who} ${num} ${EACH}`;
    case "barsByUsed":
      return `put up ${times === 1 ? q((n) => (n === 1 ? "bar" : "bars")) : `${k * times} bars`} ${EACH}`;
    case "scareLooseByUsed":
      return `frighten every loose thing ${num} ${EACH}`;
    case "blockByUsed":
      return `gain ${num} ${said?.block ?? "Block"} ${EACH}`;
    case "drawByGiven":
      // In the sentence of the cards it is given (words.ts `clausesOf`).
      return `draw ${times === 1 ? "" : times === 2 ? "twice " : `${times} times `}as many${k === 0 ? "" : `, +${q(() => "")}`}`;
    case "clearName":
      return `pick a card in your hand: every card of that name is used up. Gain ${num} ${said?.block ?? "Block"} for each`;
    // What stays in it (`KEPT_NAMES`) is said by the tip of "use up" (wiki/terms.ts; 2026-12-23, fewer words on a face).
    case "giveAll":
      return "use up your hand";
    // A3 r2 (judge-true-text TT-2): "for each card used up this fight" is the readers' phrase for the count times n; this
    // pays n each time, as Patchwork Bear and The Prize Wheel say it.
    case "giveaway":
      return `this fight, each card used up frightens every loose thing ${num}`;
    case "giveMoney":
      return `give away ${num} prize money`;
    default:
      return ev;
  }
}

function line(ev: string, n: number): string | null {
  switch (ev) {
    case "giveaway:none":
      return "No card is used up this fight yet.";
    case "giveaway:spread":
      return `Biggest Giveaway Ever: every loose thing takes ${n} Fright.`;
    case "giveaway:bag":
      return `Patchwork Bear: you gain ${n} Block.`;
    case "giveaway:tape":
      return `Duct Tape: you put up ${n === 1 ? "1 bar" : `${n} bars`}.`;
    case "giveaway:wheel":
      return `The Prize Wheel: you draw ${n === 1 ? "a card" : `${n} cards`}.`;
    case "giveaway:sale":
      return `Clearance Sale: every loose thing takes ${n} Fright.`;
    case "giveaway:price":
      return `Clearance Sale: it costs you ${n} health.`;
    case "giveaway:donation":
      return `The Money Cat: ${n} prize money for the cards in your deck that use up cards.`;
    default:
      return null;
  }
}

// ---- worth ----------------------------------------------------------------------------------------------------------

/**
 * The fight the worths are sized on: value.ts's (`A_FIGHT`: three turns, a card met by one and a half loose things, a
 * card drawn worth the starter's Surprise!, half the decks building for a count), and the cards used up in it. A deck
 * that holds none of the route uses up about one card in two fights (a prize, a dare, a power); a deck built on it uses
 * up two a turn (its spike has six by turn 3, synthesis 8.1). `again`: the share of fights long enough to deal the deck a
 * second time, where a card used up from the draw pile is missed (three turns of five deal about one deck). Each is the
 * pack's own reading, never a win rate's.
 */
const FIGHT = { turns: 3, loose: 1.5, card: 5, built: 0.5, perHype: 3, drawn: 0.5, again: 0.25 } as const;
const USED = { plain: 0.5, builtTurn: 2 } as const;
/** Cards used up when a reader lands: a turn's worth in a built deck, a quarter of a card in a plain one. */
const USED_MET = (1 - FIGHT.built) * (USED.plain / 2) + FIGHT.built * USED.builtTurn;
/** Cards used up in a fight. */
const USED_FIGHT = (1 - FIGHT.built) * USED.plain + FIGHT.built * USED.builtTurn * FIGHT.turns;
/** The cards that use up cards in a deck by the middle of a run: a card or two in a plain one, the route's half dozen in one built on it. */
const USERS = (1 - FIGHT.built) * 1.5 + FIGHT.built * 6;
/** Cards used up after a power lands on the first turn: itself, and the built deck's turns after. */
const USED_AFTER = 1 + FIGHT.built * USED.builtTurn * (FIGHT.turns - 1);
/** The hand Empty the Warehouse uses up before its reader reads: five cards less itself and those played before it. */
const HAND_GIVEN = 2;
/** The cards Down the Chute trades for new ones. */
const GIVEN_SWAPPED = 2;
/** The cards of one name he uses up with Clear the Shelves. */
const NAMED = 3;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  switch (ev) {
    case "scareByUsed":
      return fright(n * USED_MET);
    case "scareLooseByUsed":
      // Empty the Warehouse's: it meets its own hand used up.
      return fright(n * (USED_MET + HAND_GIVEN)) * FIGHT.loose;
    case "barsByUsed":
      return BAR * Math.min(n * USED_MET, 2 * k.push);
    case "blockByUsed":
      return BLOCK * n * USED_MET;
    // Its cards are gone for the fight, and the rest of the deck comes round sooner: the one weighs as much as the other.
    case "clearName":
      return BLOCK * n * NAMED;
    // A card for each he gives away, and his choice of how many: the worst of the hand for new ones.
    case "drawByGiven":
      return (GIVEN_SWAPPED * FIGHT.card * FOE_HP) / 2 + n * FIGHT.card * FOE_HP;
    case "giveaway":
      return fright(n) * FIGHT.loose * USED_AFTER;
    case "giveMoney":
      return -n * k.money;
    // The hand it uses up is its price and its reader's count, priced on the reader.
    case "giveAll":
      return 0;
    default:
      return 0;
  }
}

/** Whether playing a face uses up other cards of the hand. */
const givesUp = (f: CardFace): boolean => f.effect.some((o) => o.op === "exhaustFromHand" || (o.op === "mech" && o.id === CAGE && (o.ev === "giveAll" || o.ev === "clearName")));

/** Whether playing a face uses a card up: itself, or others from the hand. */
export const usesUp = (f: CardFace): boolean => f.keywords.includes("exhaust") || givesUp(f);

/** Whether a card uses up cards on either of its faces, so that neither Read nor a thing's work on it changes the count. One that is gone for good once played (Same Again Porridge) is not used up. */
const usesUpEver = (game: Game, card: CardDef): boolean => card.type !== "junk" && [card.base, card.upgraded].some(goneOncePlayed(game, card) ? givesUp : usesUp);

/** Cards of the fight's deck still to play that would use a card up: a used-up card, or one that gives cards away. */
function feeders(es: EncSim): { readonly feed: number; readonly cards: number } {
  const p = es.enc.piles;
  const uids = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
  const feed = uids.filter((uid) => {
    const f = faceOf(es.game, es.run, uid);
    return f !== null && usesUp(f);
  }).length;
  return { feed, cards: uids.length };
}

/**
 * Biggest Giveaway Ever down at a search's leaf, while anything is loose: its Fright on each loose thing for the cards
 * the next hand would use up (those of the deck still to play, at the share of a hand a card is drawn in), each thing
 * as far as its nerve.
 */
function value(es: EncSim, s: CageState, ctx: RuleCtx): number {
  const st = s.fam?.giveaway;
  if (st === undefined || st.giveaway <= 0) return 0;
  const { feed, cards } = feeders(es);
  if (feed === 0 || cards === 0) return 0;
  const next = feed * Math.min(1, es.game.content.tuning.draw / cards) * countsAs(ctx.r);
  const per = st.giveaway * next;
  return es.enc.enemies.filter((e) => !s.inCage.includes(e.uid)).reduce((v, e) => v + FOE_HP * Math.min(per, e.hp), 0);
}

// ---- the count on the screen ----------------------------------------------------------------------------------------

/**
 * The used-up count set to n as a card or a rule would set the pile: raised by using up cards of the discard pile, then
 * the draw pile's bottom; lowered by putting the last used up back on the discard pile. What the family has heard moves
 * with it, so a count set by hand is never heard as cards used up.
 */
function setUsed(es: EncSim, s: CageState, n: number): void {
  const p = es.enc.piles;
  const was = usedUp(es).length;
  const to = Math.max(0, Math.round(n));
  while (usedUp(es).length > to) toDiscard(es, usedUp(es).at(-1)!);
  while (usedUp(es).length < to) {
    const uid = p.discard[p.discard.length - 1] ?? p.unseen[p.unseen.length - 1] ?? p.window[p.window.length - 1];
    if (uid === undefined) break;
    toExhausted(es, uid);
  }
  const moved = usedUp(es).length - was;
  if (moved !== 0) stateOf(s).heard = Math.max(0, (s.fam?.giveaway?.heard ?? 0) + moved);
}

function counts(): readonly CountDef[] {
  return [
    {
      id: "used",
      name: "Used up",
      on: "fight",
      read: (es) => usedUp(es).length,
      set: (es, s, n) => setUsed(es, s as unknown as CageState, n),
      // Synthesis 7, the Used up row: the sentence a player would say of it. A4 r2 (content.counts-explained, LN172): it
      // said only that it counts, and play showed what a used-up card does first, which is to stay out of his draws.
      says: "Every card I use up is out for the rest of the fight, so I draw my other cards instead. My Giveaway cards read it.",
      // Raised by a used-up card played and by a give-away, both in a card's play; nothing lowers it in a fight. Taken
      // away, those cards go back to the discard pile and come round in the hand the next turn draws. A4 r2: it claimed a
      // foe's health, through Bargain Bin and Empty the Warehouse, and the plain player's runs, whose drafts take its
      // makers (Don't Flinch, Gift Card, Clear the Shelves) and none of its readers, took it away on 1483 steps and never
      // saw one; they saw the next hand change in 16 fights. The readers' Fright is theirs, said on each reader's face.
      claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "hand", when: "turn-start" }] },
      mechanic: "used up",
    },
  ];
}

// ---- the trophies ---------------------------------------------------------------------------------------------------

const TROPHY_RULES: Partial<Readonly<Record<"gift_bag" | "gaffer" | "donation_box" | "prize_wheel" | "clearance" | "must_go", TrophyRule>>> = {
  gift_bag: {
    text: (game: Game) => `Each fight starts with ${PLAIN.gift_bag.block} ${blockWord(wordsOf(game))}. Each time a card is used up, gain ${GIVEAWAY_TROPHIES.gift_bag.block} more.`,
    worth: () => GIVEAWAY_TROPHIES.gift_bag.block * USED_FIGHT * BLOCK,
  },
  gaffer: {
    text: () => `Each time a card puts up bars, it puts up ${GIVEAWAY_TROPHIES.gaffer.more} more. Each card used up puts up ${GIVEAWAY_TROPHIES.gaffer.bars} more than the last.`,
    worth: () => GIVEAWAY_TROPHIES.gaffer.bars * ((1 - FIGHT.built) * summed(USED.plain) + FIGHT.built * summed(USED.builtTurn * FIGHT.turns)) * BAR + GIVEAWAY_TROPHIES.gaffer.more * FIGHT.turns * BAR,
  },
  donation_box: {
    // Exact wording asked for, 2026-12-24, "Now 7 a fight." too: what it comes to in the run that holds it or is offered it.
    text: (game: Game, run?: RunState) =>
      `Each fight you win pays ${PLAIN.donation_box.money} ${wordsOf(game).money ?? "gold"}, and ${GIVEAWAY_TROPHIES.donation_box.money} more for each card in your deck that uses up cards.${run === undefined ? "" : ` Now ${PLAIN.donation_box.money + GIVEAWAY_TROPHIES.donation_box.money * usersIn(game, run)} a fight.`}`,
    worth: (game: Game) => GIVEAWAY_TROPHIES.donation_box.money * USERS * moneyWorth(game),
  },
  prize_wheel: {
    text: () => `The first thing to run in each fight draws you ${PLAIN.prize_wheel.draw === 1 ? "a card" : `${PLAIN.prize_wheel.draw} cards`}, and so does each card used up.`,
    worth: () => GIVEAWAY_TROPHIES.prize_wheel.draw * USED_FIGHT * FIGHT.card * FOE_HP,
  },
  // A3 r2 referee (G2): the count's maker. Its worth: a built deck's readers, one a turn at Bargain Bin's 4 a card, count each twice.
  must_go: {
    text: () => `${plainSaid("must_go")} Each card used up counts as ${GIVEAWAY_TROPHIES.must_go.times}.`,
    worth: () => FIGHT.built * FIGHT.turns * FOE_HP * 4 * USED_MET * (GIVEAWAY_TROPHIES.must_go.times - 1),
  },
  // A boss trophy (synthesis 6.4): its own price (P1), on what it pays for.
  clearance: {
    text: () => `Each card used up frightens every loose thing ${GIVEAWAY_TROPHIES.clearance.fright}. Price: each costs ${GIVEAWAY_TROPHIES.clearance.price} health.`,
    worth: () => USED_FIGHT * (GIVEAWAY_TROPHIES.clearance.fright * FOE_HP * FIGHT.loose - GIVEAWAY_TROPHIES.clearance.price),
  },
};

export const giveaway: Family = {
  id: "giveaway",
  part: "P-giveaway",
  words: POOL_WORDS.giveaway,
  fresh,
  apply,
  text: (ev, k, q, who, said) => text(ev, k, q, who, said),
  worth,
  now,
  grows: {
    scareByUsed: "cards used up this fight",
    barsByUsed: "cards used up this fight",
    scareLooseByUsed: "cards used up this fight",
    blockByUsed: "cards used up this fight",
    giveaway: "cards used up this fight",
  },
  line: (ev, n) => line(ev, n),
  refuse: (ev, { n, port }) => (ev === "giveMoney" && port.purse() < n ? `it gives away ${n} prize money, and you have ${port.purse()}` : null),
  counts,
  value,
  at: { beforeLoud: hear, acted: burned, close, barsPut: ({ ctx, n }) => (ctx.r.gaffer && n > 0 ? n + GIVEAWAY_TROPHIES.gaffer.more : n) },
  trophies: TROPHY_RULES,
  shown: (s, _ctx, say) => {
    const g = s.fam?.giveaway;
    return { fight: g !== undefined && g.giveaway > 0 ? [say("giveaway", g.giveaway)] : [], turn: [] };
  },
};
