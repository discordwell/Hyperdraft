// The Giveaway family (A3 r1, 2026-12-17; synthesis 5.9, 6, 7, 9.7 and 9.8, results/A3/r1/p0/synthesis.md, as its fixer
// amended them): P-giveaway's file. It builds the pool's `giveaway` words (types.ts `POOL_WORDS.giveaway`), the cards
// used up this fight as a count the screen shows, and the six trophies that act on it.
//
// The count is core's used-up pile (`CagePort.usedUp`): every card used up this fight, played or given. A give-away is
// core's `exhaustFromHand` on a face (kind.ts `giveAway`), so a reader after a give-away on one card reads the card it
// gave. The card being played is not in the pile until it is done, so a used-up reader does not count itself.
//
// What hears each card used up (Biggest Giveaway Ever, Gift Bag, Gaffer Tape, The Prize Wheel, Everything Must Go, Clearance Sale's price) hears it at the
// `beforeLoud` point of the card that used it up, before that card's noise and run-in: the card itself, where it is used
// up, and every card the pile gained since the card before it (the cards its give-aways took, which core tells no
// module: ask A3-give-choice, part 2). `heard` is the pile as it will stand once the card being played is done, so no
// card is heard twice. Its Fright lands before the run-in, so a thing it fills runs in with that card (promise 3).
//
// `drawByGiven n` (as many cards as the card gave away, and n more) and `loudByGiven n` (Loud n for each) are Down the Chute's
// (2026-12-22): he chooses how many, and so how loud.
//
// A give-away never takes a kept card where the cage does it (`useUpHand`, Empty the Warehouse; synthesis 9.7, LN153);
// core's `exhaustFromHand` may until ask A3-give-choice (part 3) lands.
//
// This file imports value.ts, which loads the registry (ops/index.ts): load the registry, rules.ts or the pack before it,
// never this file first.

import type { CardFace, CountDef, EncSim, Game } from "../../../../../packages/core/src/index.ts";
import { blockWord, emitMech, faceOf, toDiscard, toExhausted, wordsOf } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, RuleCtx } from "../../types.ts";
import { CAGE, POOL_WORDS } from "../../types.ts";
import { PLAIN } from "../../../content/relics.ts";
import { usedUp } from "../box.ts";
import { KINDS } from "../cards.ts";
import { plainSaid } from "../plain.ts";
import type { CardFight } from "../value.ts";
import { BAR, BLOCK, FOE_HP, moneyWorth } from "../value.ts";
import type { Said } from "../words.ts";
import type { Family, PointCtx, TrophyRule, WordAct, WordNow } from "./family.ts";

/** The family's fight state (`CageState.fam.giveaway`), plain JSON. */
export type GiveawayState = {
  /** Biggest Giveaway Ever down: the Fright each card used up gives every loose thing, its copies added (the fixer's F4). */
  giveaway: number;
  /** The used-up pile as it will stand once the card being played is done: every card heard so far this fight. */
  heard: number;
};

const fresh = (): GiveawayState => ({ giveaway: 0, heard: 0 });

/** The family's state in a fight, made where it is missing (the registry's `famOf`, kept here so this file loads alone). */
function stateOf(s: CageState): GiveawayState {
  const fam = (s.fam ??= {});
  return (fam.giveaway ??= fresh());
}

/**
 * The trophies' numbers (synthesis 6), each a draft number. Clearance Sale's `times` is what a card that counts cards
 * used up counts each as, and its `price` the health each card used up from the hand costs.
 */
export const GIVEAWAY_TROPHIES = {
  gift_bag: { block: 3 },
  /**
   * Gaffer Tape: the bars the first card used up in a fight puts up; each after it puts up as many more than the one before.
   * `more`: the bars more a card that puts up bars puts up (2026-12-23, its plain use, content/relics.ts `PLAIN`).
   * 2026-12-22 (the trophies round): it halved what a thing's cut takes off the bars, which few rooms' things make.
   */
  gaffer: { bars: 1, more: 1 },
  donation_box: { money: 2 },
  prize_wheel: { draw: 1 },
  clearance: { times: 2, price: 2 },
  /**
   * Everything Must Go (A3 r2 referee G2, judge-buildable 7.7; LN177: the count had trophies that only pay): the cards a
   * draw would take next that it uses up for each card used up from the hand or as it is played. A draft number, set
   * high: it doubles the route's count, and its price is the deck it takes (P1).
   */
  must_go: { more: 1 },
} as const;

/** What a card of this family that counts the cards used up reads: the pile, each counted twice under Clearance Sale. */
const usedOf = (w: { readonly port: { readonly usedUp: () => number }; readonly ctx: RuleCtx }): number => w.port.usedUp() * (w.ctx.r.clearance ? GIVEAWAY_TROPHIES.clearance.times : 1);

/** The cards the card being played has given away: the pile past what was heard as the card before it was done. */
export const givenBy = (w: { readonly s: CageState; readonly port: { readonly usedUp: () => number } }): number => Math.max(0, w.port.usedUp() - (w.s.fam?.giveaway?.heard ?? 0));

/** The phrase every reader says its count by (bible/plan.ts `scalesSaid`). */
const EACH = "for each card used up this fight";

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
    case "hypeByUsed":
      none();
      kit.addHype(n * used);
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
      kit.draw(givenBy(w) + n);
      return;
    case "loudByGiven":
      s.loudAs = Math.max(s.loudAs ?? 0, n * givenBy(w));
      return;
    case "giveaway":
      stateOf(s).giveaway += n;
      port.emit("power", n);
      return;
    default:
      throw new Error(`the Giveaway has no word ${ev}`);
  }
}

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  return fight !== null && READS_USED.has(ev) ? n * usedOf(fight) : null;
}
/** Its words that count the cards used up this fight. */
const READS_USED: ReadonlySet<PoolCardEv> = new Set(["scareByUsed", "barsByUsed", "hypeByUsed", "scareLooseByUsed", "blockByUsed"]);

// ---- hearing a card used up -----------------------------------------------------------------------------------------

/** 1 for the first, 2 for the second, up to `n`, added up: what Gaffer Tape has put up once `n` cards are used up. */
const summed = (n: number): number => (n * (n + 1)) / 2;

/**
 * Each card used up since the last card was heard, at the `beforeLoud` point of the card being played: that card where
 * it is used up, and the cards its give-aways took. Everything Must Go first uses up the next card a draw would take for
 * each, and those are heard with them; then Biggest Giveaway Ever frightens every loose thing for each, Gift Bag gives
 * Block, Gaffer Tape puts up its bars and The Prize Wheel draws. Clearance Sale's price is paid for each card given from the hand alone.
 */
function hear(p: PointCtx & { readonly card: { readonly usedUp: boolean } | null }): void {
  const { s, port, ctx, kit } = p;
  const was = s.fam?.giveaway?.heard ?? 0;
  const pile = port.usedUp();
  const self = p.card?.usedUp === true ? 1 : 0;
  const given = Math.max(0, pile - was);
  if (given + self === 0 && pile + self === was) return;
  // Everything Must Go: for each of these, the next card a draw would take is used up too. It is heard here with them,
  // and takes none of its own (it never uses up a card from the hand, and hears no card it took).
  const more = ctx.r.must_go && given + self > 0 ? port.useUpTop(GIVEAWAY_TROPHIES.must_go.more * (given + self)) : 0;
  if (more > 0) port.emit("giveaway:must_go", more);
  const now = given + self + more;
  const st = stateOf(s);
  st.heard = port.usedUp() + self;
  if (now === 0) return;
  if (ctx.r.clearance && given > 0) {
    const price = Math.min(GIVEAWAY_TROPHIES.clearance.price * given, Math.max(0, port.health() - 1));
    if (price > 0) {
      port.emit("giveaway:sale", price);
      port.hurt(price);
    }
  }
  if (st.giveaway > 0) {
    const each = st.giveaway * (ctx.r.clearance ? GIVEAWAY_TROPHIES.clearance.times : 1);
    port.emit("giveaway:spread", each * now);
    kit.frightenLoose(each * now);
  }
  if (ctx.r.gift_bag) {
    const block = GIVEAWAY_TROPHIES.gift_bag.block * now;
    port.emit("giveaway:bag", block);
    port.block(block);
  }
  if (ctx.r.gaffer) {
    const bars = GIVEAWAY_TROPHIES.gaffer.bars * (summed(st.heard) - summed(st.heard - now));
    s.bars += bars;
    port.emit("giveaway:tape", bars);
  }
  if (ctx.r.prize_wheel) {
    const draw = GIVEAWAY_TROPHIES.prize_wheel.draw * now;
    port.emit("giveaway:wheel", draw);
    kit.dig(draw);
  }
}

/** Donation Box, as a fight closes: prize money for each card used up in it, paid on a win. */
function close(p: { readonly es: EncSim; readonly s: CageState; readonly ctx: RuleCtx; readonly won: boolean }): number {
  if (!p.won || !p.ctx.r.donation_box) return 0;
  // The last card may close the fight before it reaches the pile: what was heard counts it.
  const used = Math.max(usedUp(p.es).length, p.s.fam?.giveaway?.heard ?? 0);
  const pay = GIVEAWAY_TROPHIES.donation_box.money * used;
  if (pay > 0) emitMech(p.es, CAGE, "giveaway:donation", pay);
  return pay;
}

// ---- words ----------------------------------------------------------------------------------------------------------

/** "Put Up Bars, Duck and Hello, Everybody!" (or "... or ..."): the kept kinds, which a give-away of the cage's never takes. */
function keptNames(join: "and" | "or" = "and"): string {
  const names = Object.values(KINDS).flatMap((k) => ("kept" in k && k.kept === true ? [k.name] : []));
  return names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} ${join} ${names[names.length - 1]!}`;
}

function text(ev: PoolCardEv, k: number, q: (noun: (n: number) => string) => string, who: string, said?: Said): string {
  // A3 r2 (TT-4): under Clearance Sale a card that counts the cards used up counts each twice, said in its number.
  const times = said?.held.has("clearance") === true ? GIVEAWAY_TROPHIES.clearance.times : 1;
  const num = times === 1 ? q(() => "") : String(k * times);
  switch (ev) {
    case "scareByUsed":
      return `frighten ${who} ${num} ${EACH}`;
    case "barsByUsed":
      return `put up ${times === 1 ? q((n) => (n === 1 ? "bar" : "bars")) : `${k * times} bars`} ${EACH}`;
    case "hypeByUsed":
      return `gain ${num} Hype ${EACH}`;
    case "scareLooseByUsed":
      return `frighten every loose thing ${num} ${EACH}`;
    case "blockByUsed":
      return `gain ${num} ${said?.block ?? "Block"} ${EACH}`;
    case "drawByGiven":
      return k === 0 ? "draw as many" : `draw ${k === 1 ? "one" : num} more than that`;
    // The face's last sentence, its Loud's (words.ts `clausesOf`).
    case "loudByGiven":
      return `Loud ${num} for each used up`;
    case "giveAll": {
      const kept = keptNames();
      return kept === "" ? "use up your hand" : `use up your hand; ${kept} stay`;
    }
    // A3 r2 (judge-true-text TT-2): "for each card used up this fight" is the readers' phrase for the count times n; this
    // pays n each time, as Gift Bag and The Prize Wheel say it.
    case "giveaway":
      return `this fight, each time a card is used up, frighten every loose thing ${num}`;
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
      return `Gift Bag: you gain ${n} Block.`;
    case "giveaway:tape":
      return `Gaffer Tape: you put up ${n === 1 ? "1 bar" : `${n} bars`}.`;
    case "giveaway:wheel":
      return `The Prize Wheel: you draw ${n === 1 ? "a card" : `${n} cards`}.`;
    case "giveaway:sale":
      return `Clearance Sale: it costs you ${n} health.`;
    case "giveaway:donation":
      return `Donation Box: ${n} prize money for the cards used up this fight.`;
    case "giveaway:must_go":
      return `Everything Must Go: ${n === 1 ? "the next card you would draw is" : `the next ${n} cards you would draw are`} used up.`;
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
/** Cards used up after a power lands on the first turn: itself, and the built deck's turns after. */
const USED_AFTER = 1 + FIGHT.built * USED.builtTurn * (FIGHT.turns - 1);
/** The hand Empty the Warehouse uses up before its reader reads: five cards less itself and those played before it. */
const HAND_GIVEN = 2;
/** The cards Down the Chute trades for new ones. */
const GIVEN_SWAPPED = 2;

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
    // A card for each he gives away, and his choice of how many: the worst of the hand for new ones.
    case "drawByGiven":
      return (GIVEN_SWAPPED * FIGHT.card * FOE_HP) / 2 + n * FIGHT.card * FOE_HP;
    case "loudByGiven":
      return GIVEN_SWAPPED * n * (FOE_HP * FIGHT.loose - BAR * k.caged);
    case "hypeByUsed":
      // Hype at what the best reader makes of it, where a deck holds one (value.ts `opWorth`'s `hype`).
      return n * USED_MET * FIGHT.perHype * FOE_HP * FIGHT.drawn * FIGHT.built;
    case "giveaway":
      return fright(n) * FIGHT.loose * USED_AFTER;
    // The hand it uses up is its price and its reader's count, priced on the reader.
    case "giveAll":
      return 0;
    default:
      return 0;
  }
}

/** Whether playing a face uses a card up: itself, or others from the hand. */
export const usesUp = (f: CardFace): boolean => f.keywords.includes("exhaust") || f.effect.some((o) => o.op === "exhaustFromHand" || (o.op === "mech" && o.id === CAGE && o.ev === "giveAll"));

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
  const next = feed * Math.min(1, es.game.content.tuning.draw / cards) * (ctx.r.must_go ? 1 + GIVEAWAY_TROPHIES.must_go.more : 1);
  const per = st.giveaway * (ctx.r.clearance ? GIVEAWAY_TROPHIES.clearance.times : 1) * next;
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

const timesWord = (n: number): string => (n === 2 ? "twice" : n === 3 ? "three times" : `${n} times`);

const TROPHY_RULES: Partial<Readonly<Record<"gift_bag" | "gaffer" | "donation_box" | "prize_wheel" | "clearance" | "must_go", TrophyRule>>> = {
  gift_bag: {
    text: (game: Game) => `Each fight starts with ${PLAIN.gift_bag.block} ${blockWord(wordsOf(game))}. Each time a card is used up, gain ${GIVEAWAY_TROPHIES.gift_bag.block} more.`,
    worth: () => GIVEAWAY_TROPHIES.gift_bag.block * USED_FIGHT * BLOCK,
  },
  gaffer: {
    text: () => `Cards that put up bars put up ${GIVEAWAY_TROPHIES.gaffer.more} more. Each card used up puts up ${GIVEAWAY_TROPHIES.gaffer.bars} more than the last.`,
    worth: () => GIVEAWAY_TROPHIES.gaffer.bars * ((1 - FIGHT.built) * summed(USED.plain) + FIGHT.built * summed(USED.builtTurn * FIGHT.turns)) * BAR + GIVEAWAY_TROPHIES.gaffer.more * FIGHT.turns * BAR,
  },
  donation_box: {
    text: (game: Game) => `When you win a fight, gain ${GIVEAWAY_TROPHIES.donation_box.money} ${wordsOf(game).money ?? "gold"} for each card used up in it.`,
    worth: (game: Game) => GIVEAWAY_TROPHIES.donation_box.money * USED_FIGHT * moneyWorth(game),
  },
  prize_wheel: {
    text: () => `The first thing to run in each fight draws you ${PLAIN.prize_wheel.draw === 1 ? "a card" : `${PLAIN.prize_wheel.draw} cards`}, and so does each card used up.`,
    worth: () => GIVEAWAY_TROPHIES.prize_wheel.draw * USED_FIGHT * FIGHT.card * FOE_HP,
  },
  // A3 r2 referee (G2): the count's maker. Its worth: a built deck's readers, a turn's, read the cards it adds; its price,
  // each card it takes is missed where the fight deals the deck again.
  must_go: {
    text: () => {
      const more = GIVEAWAY_TROPHIES.must_go.more;
      return `${plainSaid("must_go")} Each card you use up takes the next ${more === 1 ? "one" : more} you would draw with it, but never ${keptNames("or")}.`;
    },
    worth: () =>
      FIGHT.built * FIGHT.turns * FOE_HP * 4 * USED_MET * GIVEAWAY_TROPHIES.must_go.more - GIVEAWAY_TROPHIES.must_go.more * USED_FIGHT * FIGHT.card * FOE_HP * FIGHT.again,
  },
  // A boss trophy (synthesis 6.4): its own steep price (P1), on what it pays for. Bargain Bin's 4 a card stands for the
  // readers a built deck plays, one a turn.
  clearance: {
    text: () =>
      `${plainSaid("clearance")} Cards that count the cards used up count each ${timesWord(GIVEAWAY_TROPHIES.clearance.times)}. Price: each card you use up from your hand, not by playing it, costs ${GIVEAWAY_TROPHIES.clearance.price} health.`,
    worth: () =>
      FIGHT.built * FIGHT.turns * FOE_HP * 4 * USED_MET * (GIVEAWAY_TROPHIES.clearance.times - 1) - GIVEAWAY_TROPHIES.clearance.price * FIGHT.built * FIGHT.turns * (USED.builtTurn / 2),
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
    hypeByUsed: "cards used up this fight",
    scareLooseByUsed: "cards used up this fight",
    blockByUsed: "cards used up this fight",
    giveaway: "cards used up this fight",
  },
  line: (ev, n) => line(ev, n),
  counts,
  value,
  at: { beforeLoud: hear, close, barsPut: ({ ctx, n }) => (ctx.r.gaffer && n > 0 ? n + GIVEAWAY_TROPHIES.gaffer.more : n) },
  trophies: TROPHY_RULES,
  shown: (s, _ctx, say) => {
    const g = s.fam?.giveaway;
    return { fight: g !== undefined && g.giveaway > 0 ? [say("giveaway", g.giveaway)] : [], turn: [] };
  },
};
