// The Turn family (the cards round's Part 2a, 2026-12-22): words that read this turn and this hand, and words that carry
// something into the next turn.
//
// - `scareByTurns n` (aimed): n more for each turn of the fight before this one (Found You!). `scareFirst n` (aimed): n
//   more where no other card has frightened it this turn; Creeped Out landing is no card (Jump Scare). `scareByDrawn n`
//   (aimed): n more for each extra card, `CageState.drawn` (Extra! Extra!); `barsByDrawn n`: n bars for each
//   (Check the Locks' better face).
// - `barsNext n`, `barsAfter n`: n bars more as his next turn starts, and as the one after it does (Steel Bars). What
//   lifts a card's bars (Deluxe Cage) lifts them as the card is played.
// - `keepBlock`: the Block he has left stays as his next turn
//   starts (core `keepsBlock`), once however many cards say so (Take Cover).
// - `blockByPlays n`, `barsByPlays n`: for each card played this turn, this one too (Lean on It). `quietTwice`, read
//   from the card's face: a quiet card counts twice for both.
// - `trade n`: up to n cards of his hand discarded, 0 for as many as he likes; `drawTraded n`: that many drawn and n more
//   (New Plan). `barsByTraded n`: n bars for each of them (its better face, 2026-12-27).
// - `drawFewer n`: his next turn deals n cards fewer, once more for each time it is played (Sneak Peek's price, 2026-12-27).
// - `hypeByLeft n`, `blockByLeft n`: as his turn ends, n Hype and n Block for each card left in his hand; `leftBack`: those
//   cards wait in the box and come back as his next turn starts (Wait For It). It is used up: with Block for the cards
//   held back, two copies that came round held O5 off for ever (2026-12-22).
// - `leftAlone` (Cardboard Box, 2026-12-24): this turn, what no card of his has frightened does not hit him, by its move or
//   by a rule of its own (this-turn.ts `leavesAlone`); a thing he frightens after it hits as it would have. What its move
//   does beside its hits it still does. A noise that lands is Fright of the card's; Chills are no card's.
// - `creepByQuiet n`: every loose thing gains Creeped Out 1, and 1 more for every n quiet cards played before it this
//   turn, in one giving (Cold Spot). A quiet card is one that made no noise as it landed.
// - `takeBack n`: every card played this turn that lies in his discard pile comes back to his hand, Loud
//   n more for the rest of the fight; `takeBetter n`: the same, each made better too, which goes back as the
//   fight closes (Just a Rehearsal; 2026-12-24). It is used up, and what is used up lies in no discard pile, so two copies
//   give three rounds of a hand and then no more.

import type { CardUid, CaseTier, EncSim, Game, Json } from "../../../../../packages/core/src/index.ts";
import { caseDef, defOf, toDiscard } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, ScalesCount } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { putInBox } from "../box.ts";
import { BAR, BLOCK, FOE_HP, cageCardWorth } from "../value.ts";
import type { CardFight } from "../value.ts";
import type { Said, Who } from "../words.ts";
import { dread, giveLoose } from "./dread.ts";
import type { Family, Joined, PointCtx, Points, Quantity, WordAct, WordNow } from "./family.ts";
import { acts, at as cageAt, famOf } from "./index.ts";

export type TurnState = {
  /** The fight's turn. */
  turn: number;
  /** Cards done this turn, and those of them that made no noise. */
  plays: number;
  quiet: number;
  /** What a card has frightened this turn, by uid: `plays` as the first one did. */
  scared: Record<string, number>;
  /** 0 where the Block he has left stays for his next turn, null where it does not. */
  keep: number | null;
  /** Bars still to come: as his next turn starts, and as the one after it does. */
  coming: [number, number];
  /** Hype, and Block, for each card left in his hand as this turn ends. */
  waits: number;
  guards: number;
  /** Those cards come back as his next turn starts. */
  back: boolean;
  /** The cards in the box, and how many of them, the last, are the hand he kept (Wait For It). */
  box: CardUid[];
  kept: number;
  /** Cards discarded for the trade being made. */
  traded: number;
  /** Cards fewer his next turn deals, and those this turn's deal was short by. Absent: none. */
  fewer?: number;
  short?: number;
};

const fresh = (): TurnState => ({ turn: 1, plays: 0, quiet: 0, scared: {}, keep: null, coming: [0, 0], waits: 0, guards: 0, back: false, box: [], kept: 0, traded: 0 });

const turnOf = (s: CageState): TurnState => famOf(s, "turn");
/** For what only reads: a fight with no state yet has a fresh one's. */
const peek = (s: CageState): TurnState => s.fam?.turn ?? fresh();
/** The cage with this many more cards played this turn, by the count its things read (foes/rats.ts) and nothing else a card does. */
export const withPlays = (s: CageState, n: number): CageState => ({ ...s, fam: { ...s.fam, turn: { ...peek(s), plays: peek(s).plays + n } } });

/** Every bar still to come from cards played (the leaf counts them with the bars that stand). */
export const barsComing = (s: CageState): number => peek(s).coming.reduce((a, b) => a + b, 0);

/** How many cards fewer this turn deals (`Mechanic.draw`), and how many fewer the next will. */
export const dealtShort = (s: CageState): number => peek(s).short ?? 0;
export const fewerNext = (s: CageState): number => peek(s).fewer ?? 0;

/** The Block core keeps as his turn starts (`Mechanic.keepsBlock`). */
export const blockKept = (es: EncSim, s: CageState): number => (peek(s).keep === null ? 0 : es.enc.player.block);

// ---- the words' acts ---------------------------------------------------------------------------------------------------

/** Creeped Out from Cold Spot with this many quiet cards before it. */
const creepAt = (quiet: number, every: number): number => 1 + (every > 0 ? Math.floor(quiet / every) : 0);

/**
 * The cards Lean on It counts: those played this turn and itself, and with `quietTwice` on its face each quiet one once
 * more. It is printed quiet, so it counts so too unless something lifts its Loud (Turn It Up), asked as its noise would
 * ask it (rules.ts `noise`).
 */
function played({ s, port, ctx }: Pick<PointCtx, "s" | "port" | "ctx">): number {
  const t = peek(s);
  const card = port.card();
  if (card?.words?.includes("quietTwice") !== true) return t.plays + 1;
  const loud = acts("loud") ? cageAt.loud({ s, ctx, card }, 0) : 0;
  const quiet = loud <= 0 || (loud === 1 && ctx.r.indoor === true);
  return t.plays + 1 + t.quiet + (quiet ? 1 : 0);
}

function apply(ev: PoolCardEv, w: WordAct): void {
  const { s, port, n, aim, kit, ctx } = w;
  const t = turnOf(s);
  const later = (turn: 0 | 1): void => {
    t.coming[turn] += cageAt.barsPut({ s, ctx, card: port.card(), later: true }, n);
  };
  /** Frighten the card's thing by a count's worth, or say the count is at none. */
  const scareBy = (count: number, none: `turn:${string}`): void => {
    if (aim === undefined) return;
    if (count === 0) port.emit(none, 0, aim.uid);
    else kit.frighten(aim.uid, n * count);
  };
  switch (ev) {
    case "scareByTurns":
      return scareBy(t.turn - 1, "turn:first");
    case "scareFirst":
      return scareBy(aim !== undefined && (t.scared[key(aim.uid)] ?? t.plays) === t.plays ? 1 : 0, "turn:scared");
    case "scareByDrawn":
      return scareBy(s.drawn, "turn:undrawn");
    case "barsByDrawn":
      return kit.addBars(n * s.drawn);
    case "barsNext":
      return later(0);
    case "barsAfter":
      return later(1);
    case "keepBlock":
      t.keep = 0;
      return;
    case "blockByPlays":
      return port.block(n * played(w));
    case "barsByPlays":
      return kit.addBars(n * played(w));
    // Read from the face (`played`).
    case "quietTwice":
      return;
    case "trade":
      t.traded = 0;
      port.askHand(ev, n === 0 ? port.handSize() : n);
      return;
    case "barsByTraded":
      return kit.addBars(n * t.traded);
    case "drawFewer":
      if (n <= 0) return;
      t.fewer = (t.fewer ?? 0) + n;
      port.emit("turn:fewer", t.fewer);
      return;
    case "drawTraded":
      kit.draw(t.traded + n);
      t.traded = 0;
      return;
    case "leftAlone":
      s.leftAlone = true;
      port.emit("turn:leftAlone", 0);
      return;
    case "hypeByLeft":
      t.waits += n;
      return;
    case "blockByLeft":
      t.guards += n;
      return;
    case "leftBack":
      t.back = true;
      return;
    case "creepByQuiet":
      giveLoose(w, creepAt(t.quiet, n));
      return;
    case "takeBack":
    case "takeBetter": {
      const back = port.playedOut();
      // Made over where they lie, which sends a card to the discard pile, and taken up after.
      for (const uid of back) {
        port.remake(uid, "louder", n);
        if (ev === "takeBetter") port.remake(uid, "better", 0);
      }
      port.emit("turn:back", back.length);
      port.give(back);
      if (back.length > 0) kit.gotCards();
      return;
    }
    default:
      throw new Error(`the Turn has no word ${String(ev)}`);
  }
}

/**
 * What a counting word would give now, as `apply` reads it (ops/family.ts `Family.now`). Jump Scare's reads its target, so
 * the aim says it. Wait For It's is what this turn pays if he ends it with the hand he has; Cold Spot's says its own first
 * 1, so it has no number until a quiet card adds to it.
 */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  const { s, port } = fight;
  const t = peek(s);
  switch (ev) {
    case "scareByTurns":
      return n * (t.turn - 1);
    case "scareByDrawn":
    case "barsByDrawn":
      return n * s.drawn;
    case "blockByPlays":
    case "barsByPlays":
      return n * played(fight);
    case "hypeByLeft":
    case "blockByLeft":
      return n * port.handSize();
    case "creepByQuiet": {
      const got = creepAt(t.quiet, n);
      return got > 1 ? got : null;
    }
    default:
      return null;
  }
}

// ---- the choices of cards from his hand (core `Mechanic.handChoice`) -----------------------------------------------------

/** `box`: Cardboard Box put cards in it until 2026-12-24; a fight saved as he picked one goes on so. */
export const CHOICE_WORDS: Readonly<Record<string, { readonly pick: string; readonly done: string }>> = {
  trade: { pick: "discard", done: "discard no more" },
  box: { pick: "put in the box", done: "put no more in the box" },
};

export function takeChosen(es: EncSim, s: CageState, ev: string, card: CardUid): void {
  if (ev === "box") return putInBox(es, turnOf(s).box, card);
  turnOf(s).traded += 1;
  toDiscard(es, card);
}

const worths = new WeakMap<Game, Map<string, number>>();

/** What one play of a card is worth, the pack's own reading (value.ts), kept by game: a search asks it at every choice. */
export function worthOf(es: EncSim, uid: CardUid): number {
  const up = (es.run.deck[uid]?.tier ?? 0) > 0;
  const had = worths.get(es.game) ?? new Map<string, number>();
  worths.set(es.game, had);
  const id = `${defOf(es.game, es.run, uid).id}${up ? "+" : ""}`;
  const v = had.get(id) ?? cageCardWorth(es.game, defOf(es.game, es.run, uid).id, up);
  had.set(id, v);
  return v;
}

/** The test players' answer: the worst card out while a draw is worth more than it, the best card left into the box. */
export function pickChosen(es: EncSim, ev: string): CardUid | null {
  const hand = es.enc.piles.hand.map((h) => ({ uid: h.uid, v: worthOf(es, h.uid) })).sort((a, b) => a.v - b.v || a.uid - b.uid);
  if (ev === "box") {
    const best = hand[hand.length - 1];
    return best !== undefined && best.v > 0 ? best.uid : null;
  }
  const { unseen, discard } = es.enc.piles;
  const next = unseen.length > 0 ? unseen : discard;
  const worst = hand[0];
  if (worst === undefined || next.length === 0) return null;
  return worst.v * next.length < next.reduce((n, uid) => n + worthOf(es, uid), 0) ? worst.uid : null;
}

// ---- the points ----------------------------------------------------------------------------------------------------------

const at: Points = {
  turnStart: ({ s, port, kit, turn }) => {
    const t = turnOf(s);
    const block = t.keep === null ? 0 : port.blockNow();
    if (block > 0) port.emit("turn:kept", block);
    if (t.coming[0] > 0) {
      port.emit("turn:again", t.coming[0]);
      kit.addBars(t.coming[0]);
    }
    if (t.box.length > 0) port.fromBox(t.box, t.kept);
    const short = t.fewer;
    delete t.fewer;
    delete t.short;
    Object.assign(t, { ...fresh(), turn, coming: [t.coming[1], 0], ...(short === undefined ? {} : { short }) } satisfies TurnState);
  },
  frightened: ({ s, port, th, creeped }) => {
    if (creeped === true || port.card() === null) return;
    const t = turnOf(s);
    t.scared[key(th.uid)] ??= t.plays;
  },
  // No card: the dry play of one that may do nothing (index.ts `spentForNothing`).
  played: ({ s, card, landed }) => {
    if (card === null) return;
    const t = turnOf(s);
    t.plays += 1;
    if (landed === 0) t.quiet += 1;
  },
  turnEnd: ({ s, port, kit }) => {
    const { waits, guards } = peek(s);
    if (waits > 0) {
      port.emit("turn:waited", port.handSize());
      kit.addHype(waits * port.handSize());
    }
    if (guards > 0) port.block(guards * port.handSize());
  },
  overnight: ({ s, port }) => {
    if (!peek(s).back) return;
    const t = turnOf(s), before = t.box.length;
    port.handToBox(t.box);
    t.kept = t.box.length - before;
  },
};

// ---- the words -----------------------------------------------------------------------------------------------------------

const barsNoun = (n: number): string => (n === 1 ? "bar" : "bars");
const PLAYED = "for each card played this turn, this one too";
const DRAWN = "for each extra card drawn this turn";
const NEXT = "as your next turn starts", NEXT_TURN = "next turn";
const LEFT = "at turn's end, each card in hand gives ";
/** What Wait For It pays for a card held back, both in one clause. */
const bothLeft = (hype: string, block: string): string => `${hype} and ${block.replace(LEFT, "")}`;
/** The same, of a hand that is kept. */
export const keptPays = (both: string): string => both.replace(LEFT, "each card kept gives ");

function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  switch (ev) {
    case "scareByTurns":
      return `frighten ${who} ${num} for each turn before this one`;
    case "scareFirst":
      return `frighten ${who} ${num} if no card has frightened it this turn`;
    case "scareByDrawn":
      return `frighten ${who} ${num} ${DRAWN}`;
    case "barsByDrawn":
      return `put up ${q(barsNoun)} for each extra card drawn`;
    case "barsNext":
      return `put up ${q(barsNoun)} ${NEXT}`;
    case "barsAfter":
      return `put up ${q(barsNoun)} as the turn after your next one starts`;
    case "keepBlock":
      return `what is left of your ${said.block} stays for next turn`;
    case "blockByPlays":
      return `gain ${num} ${said.block} ${PLAYED}`;
    case "barsByPlays":
      return `put up ${q(barsNoun)} ${PLAYED}`;
    case "quietTwice":
      return "a quiet card counts twice";
    case "trade":
      return k === 0 ? "discard any number of cards" : `discard ${k === 1 ? "a card" : `as many as ${num} cards`}`;
    case "drawTraded":
      return `draw as many${alsoDraws(k, num)}`;
    case "barsByTraded":
      return `put up ${q(barsNoun)} for each`;
    case "drawFewer":
      return `next turn, draw ${num} fewer`;
    case "leftAlone":
      return "this turn, what you do not frighten does not hit you";
    case "hypeByLeft":
      return `${LEFT}${num} Hype`;
    case "blockByLeft":
      return `${LEFT}${num} ${said.block}`;
    case "leftBack":
      return "keep your hand for next turn";
    case "creepByQuiet":
      return `give every loose thing 1 Chill, +1 for ${k === 1 ? "each quiet card" : `every ${num} quiet cards`} played before it this turn`;
    case "takeBack":
      // As Turn It Up says it (a reader, 2026-12-25: his quiet cards came back loud, and the card had not said so).
      return `take this turn's cards back from your discard pile, Loud +${num} this fight, quiet ones too`;
    // In these words as asked, 2026-12-24: a line shorter than with the plain face's, so its picture has room in the hand.
    case "takeBetter":
      return `take this turn's cards back from your discard pile, upgraded and Loud +${num} this fight, quiet or not`;
    default:
      return ev;
  }
}

/** What a trade draws past as many as it discarded, where it does. */
const alsoDraws = (k: number, num: string): string => (k === 0 ? "" : `, +${num}`);

/** What a word adds to the floor before it: "frighten a thing 6" and "4 more for each turn before this one". */
const MORE: Partial<Readonly<Record<PoolCardEv, { readonly floor: string; readonly each: string }>>> = {
  scareByTurns: { floor: "scare", each: "for each turn before this one" },
  scareFirst: { floor: "scare", each: "if no card has frightened it this turn" },
  scareByDrawn: { floor: "scare", each: DRAWN },
};

function joins(ev: PoolCardEv, k: number, q: Quantity, last: Joined, said: Said): string | null {
  const more = MORE[ev];
  if (more !== undefined) return last.ev === more.floor ? `${last.text}, +${q(() => "")} ${more.each}` : null;
  switch (`${last.ev} ${ev}`) {
    // Exact wording asked for, 2026-12-24: "Put up 6 bars now, and 6 next turn.", "... and 6 on each of your next 2 turns."
    case "bars barsNext":
      return `${last.text} now, and ${q(() => "")} ${NEXT_TURN}`;
    case "barsNext barsAfter":
      return last.text.replace(NEXT_TURN, "on each of your next 2 turns");
    case "blockByPlays barsByPlays":
      return `${last.text.replace(` ${PLAYED}`, "")} and ${q(barsNoun)} ${PLAYED}`;
    case "trade drawTraded":
    case "barsByTraded drawTraded":
      return `${last.text}. Draw as many${alsoDraws(k, q(() => ""))}`;
    case "trade barsByTraded":
      return `${last.text}. Put up ${q(barsNoun)} for each`;
    case "hypeByLeft blockByLeft":
      return bothLeft(last.text, text(ev, k, q, "it", said));
    // One sentence, so it opens as no card does whose Block goes (page.look-alike).
    case "block keepBlock":
      return `${last.text}, and what is left of your ${said.block} stays for next turn`;
    default:
      return null;
  }
}

function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "It";
  switch (ev) {
    case "turn:first":
      return "It is still the first turn.";
    case "turn:scared":
      return `A card has frightened ${it} this turn already.`;
    case "turn:undrawn":
      return "You have drawn no extra card this turn.";
    case "turn:kept":
      return `Take Cover: your ${n} Block stays.`;
    case "turn:again":
      return "Steel Bars: more bars go up.";
    case "turn:waited":
      return `Wait For It: ${n === 0 ? "no card is" : n === 1 ? "1 card is" : `${n} cards are`} left in your hand.`;
    case "turn:leftAlone":
      return "This turn, what you do not frighten does not hit you.";
    case "turn:boxed":
      return "A card goes in the box until your next turn.";
    case "turn:fewer":
      return `Your next turn deals ${n === 1 ? "1 card" : `${n} cards`} fewer.`;
    case "turn:unboxed":
      return "A card comes back out of the box.";
    case "turn:back":
      return `${n === 1 ? "1 card comes" : `${n} cards come`} back from your discard pile, louder.`;
    default:
      return null;
  }
}

// ---- worth ---------------------------------------------------------------------------------------------------------------

/**
 * The probe's fight (value.ts `A_FIGHT`), as these words meet it: turns before the one a card is played on, over a fight
 * of three; the share of times Jump Scare can go first; cards drawn after the deal; what is left of Take
 * Cover's Block once the things have moved; cards played by the last of a hand; cards traded, and left over, in a hand of five; quiet cards before it; cards played before one that takes them back. The
 * share of fights with a next turn, and with one after that.
 */
const MET = { before: 1, first: 0.6, drawn: 1, left: 3, plays: 4, traded: 2, liked: 3, over: 1, quiet: 2, next: 0.7, after: 0.4, back: 3 } as const;
/**
 * What a card of the next turn is worth beside one of this: the share of turns that have a next one in their fight, 1,731 fights counted
 * (2026-12-28), by the kind of room and over all of them.
 */
const TOMORROW: Readonly<Record<CaseTier, number>> = { normal: 0.52, elite: 0.75, boss: 0.81 };
const TOMORROW_ANYWHERE = 0.62;
/** A card drawn, and a point of Hype, as value.ts prices them: the starter's Surprise!, and what a deck's best reader makes of it in the share of decks and hands that hold one. */
const CARD = 5 * 0.6;
const HYPE = 0.45;
/** The hits a turn brings him, and the share of them whose thing he has not frightened. */
const HITS = 7.5;
const NOT_SCARED = 0.6;
/** What a traded card gains: a hand's worst card for a mean one. */
const SWAP = CARD / 2;
/** A card in the box at a search's leaf: a card more next turn, which that turn may not have a use for. */
const BOXED = 0.75;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  const bars = (x: number): number => BAR * Math.min(x, 2 * k.push);
  switch (ev) {
    case "scareByTurns":
      return fright(n * MET.before);
    case "scareFirst":
      return fright(n) * MET.first;
    case "scareByDrawn":
      return fright(n * MET.drawn);
    // On a card that draws: its own two, and what the turn drew before it.
    case "barsByDrawn":
      return bars(n * (2 + MET.drawn));
    case "barsNext":
      return bars(n) * MET.next;
    case "barsAfter":
      return bars(n) * MET.after;
    case "keepBlock":
      return BLOCK * MET.left * MET.next;
    case "blockByPlays":
      return BLOCK * n * MET.plays;
    case "barsByPlays":
      return bars(n * MET.plays);
    case "quietTwice":
      return BLOCK * (MET.quiet + 1) + bars(MET.quiet + 1);
    case "trade":
      return SWAP * (n === 0 ? MET.liked : Math.min(n, MET.traded));
    case "drawTraded":
      return n * CARD;
    case "barsByTraded":
      return bars(n * MET.traded);
    case "drawFewer":
      return -n * CARD * TOMORROW_ANYWHERE;
    case "leftAlone":
      return BLOCK * HITS * NOT_SCARED;
    case "hypeByLeft":
      return n * MET.over * HYPE;
    case "blockByLeft":
      return BLOCK * n * MET.over;
    case "leftBack":
      return MET.over * MET.next * CARD * BOXED;
    case "creepByQuiet":
      return dread.worth("creepLoose", creepAt(MET.quiet, n), k);
    // Each is a card drawn that he knows, and louder; made better it gains what a traded one does.
    case "takeBack":
      return MET.back * (CARD + fright(n));
    case "takeBetter":
      return MET.back * (CARD + fright(n) + SWAP);
    default:
      return 0;
  }
}

function value(es: EncSim, s: CageState): number {
  const t = peek(s);
  if (es.enc.enemies.every((e) => s.inCage.includes(e.uid))) return 0;
  const kept = blockKept(es, s), owed = Math.min(fewerNext(s), es.game.content.tuning.draw);
  return BLOCK * kept + BOXED * t.box.reduce((v, uid) => v + worthOf(es, uid), 0) - CARD * TOMORROW[caseDef(es.game.content, es.enc.caseId).tier] * owed;
}

const GROWS: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  scareByTurns: "turns before this one",
  scareByDrawn: "cards drawn this turn",
  barsByDrawn: "cards drawn this turn",
  blockByPlays: "cards played this turn",
  barsByPlays: "cards played this turn",
  hypeByLeft: "cards left in your hand",
  blockByLeft: "cards left in your hand",
  creepByQuiet: "quiet cards this turn",
  takeBack: "cards played this turn",
  takeBetter: "cards played this turn",
};

/** Why Just a Rehearsal is refused: nothing he has played this turn lies where it takes from. */
export const NOTHING_BACK = "no card you played this turn is in your discard pile";

export const turn: Family = {
  id: "turn",
  part: "P-turn",
  words: POOL_WORDS.turn,
  fresh: fresh as () => Json,
  apply,
  text,
  joins,
  worth,
  now,
  grows: GROWS,
  line,
  refuse: (ev, { port }) => ((ev === "takeBack" || ev === "takeBetter") && port.playedOut().length === 0 ? NOTHING_BACK : null),
  counts: () => [],
  value: (es, s) => value(es, s),
  at,
  trophies: {},
  shown: (s, _ctx, say) => {
    const t = peek(s);
    const soon: readonly (readonly [PoolCardEv, number])[] = [["barsNext", t.coming[0]], ["barsAfter", t.coming[1]]];
    const waits = t.waits > 0 ? [`keep your hand for next turn: ${keptPays(bothLeft(say("hypeByLeft", t.waits), say("blockByLeft", t.guards)))}`] : [];
    return { fight: [], turn: [...(s.leftAlone === true ? [say("leftAlone", 0)] : []), ...(t.keep === null ? [] : [say("keepBlock", t.keep)]), ...soon.flatMap(([ev, n]) => (n > 0 ? [say(ev, n)] : [])), ...(fewerNext(s) > 0 ? [say("drawFewer", fewerNext(s))] : []), ...waits] };
  },
};
