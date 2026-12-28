// Playing a card and laying one: what each costs, what may be played, where a card goes once it has been, and how often a
// laid one activates as it couples. A lay itself is lays.ts.
//
// A card costs what is printed on it at its tier, less what `cheaper` holds and what it was made to cost less this turn;
// never under 0. What it cost is read as its play begins, before that play uses anything up:
//
// - It uses up one `cheaper`, whatever it cost: "the next card you play" is this one.
// - One that cost energy uses up one `comesBack`, and is back in the hand once it is done. Energy she was short of and paid
//   in health (`oweHealth`) counts: the card cost it.
// - A Cinder played is a card played: counted, heard, its hit on its target. It does not burn. It has no face of its own:
//   what it costs is the ash's `costs`, and it does nothing but be gone where nothing makes it hit. It never comes back, so
//   it takes no use of a `comesBack` from the card after it.
// - A lay is no play. What makes a card cheaper to play leaves its lay as it is, and laying uses up neither.

import type { Act, ActOf, CardData, Hold, TrainCtx } from "../../types.ts";
import { SCALE_COUNTS, flatActs } from "../../types.ts";
import { isBottle } from "../foe-words/bottles.ts";
import type { Doing, Lines } from "../acts.ts";
import { byOf, doesPlayLine } from "../acts.ts";
import { held, holding, holdsNow, useUp } from "../holds.ts";
import { isBack, isPlayed } from "../lays.ts";
import { firstEmpty } from "../places.ts";
import type { Family } from "../rows.ts";
import { aCarriage, alone, clause, numberWord, often, ordinal, times } from "../say.ts";
import { dataOfCard, sideOf } from "../side.ts";
import { flatcarOf } from "../who.ts";
import { MEANS, ONE_MORE, PRICE } from "../worth.ts";

/** What a Cinder costs to play, before what makes any card cheaper. */
export const cinderCost = (ctx: TrainCtx): number => (holdsNow(ctx, "freeCinders") ? 0 : ctx.ash.costs);

/** The energy printed on a card at its tier, or what a Cinder costs. */
export const printedCost = (ctx: TrainCtx, card: number): number => (ctx.port.card(card).cinder ? cinderCost(ctx) : ctx.port.cost(card));

/** How much less a card in the hand costs to play now: all of it for one that came back free to play. */
export const costsLess = (ctx: TrainCtx, card: number): number => holding(ctx, "cheaper", 0) + (ctx.s.turn.less[String(card)] ?? 0) + (ctx.s.turn.free?.[String(card)] === "both" ? printedCost(ctx, card) : 0);

/** What playing a card in the hand costs now. */
export const playCost = (ctx: TrainCtx, card: number): number => Math.max(0, printedCost(ctx, card) - costsLess(ctx, card));

/** A card's play begins: it has been paid for, and left the hand. */
export function startsPlay(ctx: TrainCtx, card: number): void {
  const { turn } = ctx.s;
  const paid = playCost(ctx, card);
  const less = turn.less[String(card)] ?? 0;
  useUp(ctx, "cheaper");
  turn.back = null;
  isPlayed(ctx, card);
  if (paid === 0 || ctx.port.card(card).cinder || !holdsNow(ctx, "comesBack")) return;
  turn.back = card;
  isBack(ctx, card);
  turn.less[String(card)] = less + holding(ctx, "comesBack", 0);
  useUp(ctx, "comesBack");
}

/** What a Cinder deals played now: 0 where nothing makes it hit. */
export const cinderHit = (ctx: TrainCtx): number => holding(ctx, "playCinders", 0);

/** The carriage that throws a Cinder played: the first whose rule makes it hit. Null for any other card, and where only a card played or what is bolted on does. */
export function thrownFrom(ctx: TrainCtx, card: number): { readonly card: number; readonly flatcar: number } | null {
  if (!ctx.port.card(card).cinder) return null;
  const by = held(ctx, "playCinders").find((h) => h.card !== null);
  return by === undefined ? null : { card: by.card!, flatcar: by.flatcar! };
}

/** What a card does as it is played: its Play side at its tier, or a Cinder's one hit, if it has one. */
export function playedActs(ctx: TrainCtx, card: number): readonly Act[] {
  if (ctx.port.card(card).cinder) {
    const n = cinderHit(ctx);
    if (n > 0) return [{ do: "hit", n }];
    ctx.port.emit("rid", 0, { card });
    return [];
  }
  const c = dataOfCard(ctx, card);
  return c === null ? [] : c.data.played[c.tier];
}

/** Whether a card's Play side at its tier has an act of this kind. */
const playHas = (ctx: TrainCtx, card: number, kind: Act["do"]): boolean => {
  const c = dataOfCard(ctx, card);
  return c !== null && c.data.played[c.tier].some((a) => a.do === kind);
};

/** Where a card goes once its play is done, or null for the discard pile, as any card. A Cinder is gone for the fight, and so are a bottle and a card that says so (`away`); one that stands on the train by now (`stand`) is where every coupled card is. */
export const goesTo = (ctx: TrainCtx, card: number): "hand" | "exhausted" | null =>
  ctx.port.card(card).cinder || isBottle(ctx, card) || flatcarOf(ctx, card) !== null || playHas(ctx, card, "away") ? "exhausted" : ctx.s.turn.back === card ? "hand" : null;

/** Why a card can't be played now, or null: one that is to stand on the train needs an empty carriage. */
export const playProblem = (ctx: TrainCtx, card: number): string | null => (firstEmpty(ctx.s) === null && playHas(ctx, card, "stand") ? "No carriage is empty, and this card needs one to stand on" : null);

/** The health a card takes that costs more energy than she has, `short` of it by so much; null where nothing lets her play it. */
export const healthFor = (ctx: TrainCtx, short: number): number | null => (holdsNow(ctx, "oweHealth") ? short * holding(ctx, "oweHealth", 0) : null);

/** Whether a card's carriage does the Play lines of cards played: it is none of those itself. */
const repeatsPlays = (d: CardData): boolean => d.coupled.some((acts) => flatActs(acts).some((a) => a.do === "playLine" && a.who === "played"));

/** The most of the last cards played that a carriage does the Play lines of (Déjà Moo, upgraded). */
const PLAYS_KEPT = 2;

/** A card has been played, and is the last one played for whatever does its Play line again. */
export function isLastPlayed(ctx: TrainCtx, card: number): void {
  const c = dataOfCard(ctx, card);
  if (c !== null && !repeatsPlays(c.data)) ctx.s.plays = [...(ctx.s.plays ?? []), card].slice(-PLAYS_KEPT);
}

/** The lines of the last cards played, the older first, as an act has a card's carriage do them. */
const played = (ctx: TrainCtx, a: ActOf<"playLine">, by: number, flatcar: number): readonly Lines[] => (ctx.s.plays ?? []).slice(-(a.n ?? 1)).map((card) => ({ card, flatcar, tier: dataOfCard(ctx, card)?.tier ?? 0, by }));

/** The Play lines of cards played that a card's carriage does each turn, each so many times over; null for a carriage that does none of any card. */
export function playsDone(ctx: TrainCtx, by: number, flatcar: number): readonly (Lines & { readonly times: number })[] | null {
  const acts = (sideOf(ctx, by) ?? []).flatMap((a) => (a.do === "playLine" && a.who === "played" ? [a] : []));
  return acts.length === 0 ? null : acts.flatMap((a) => played(ctx, a, by, flatcar).map((line) => ({ ...line, times: a.times ?? 1 })));
}

/**
 * A carriage does the lines of the last cards played: once a turn, as it couples or in the pass the turn starts with, and in
 * no Highball. It has used its turn before the first of them is done, so that a line which activates the carriage again
 * finds nothing left to do.
 */
function lastPlays(ctx: TrainCtx, a: ActOf<"playLine">, d: Doing): void {
  if (d.at.face !== "coupled" || d.chain.how === "highball") return;
  const lines = played(ctx, a, d.at.card, d.at.flatcar);
  if (lines.length === 0) return;
  const { used } = ctx.s.turn;
  const key = `plays:${d.at.card}`;
  if (used[key] !== undefined) return;
  used[key] = 1;
  for (const line of lines) doesPlayLine(ctx, line, a.times ?? 1, d.chain);
}

/** The carriages whose Play line the act has done: the one it heard about, or those its own last `destroy` took off. */
function linesOf(ctx: TrainCtx, a: ActOf<"playLine">, d: Doing): readonly Lines[] {
  if (a.who === "gone") return d.gone ?? [];
  const { card, flatcar, tier } = d.about ?? {};
  return card === null || card === undefined ? [] : [{ card, flatcar: flatcar ?? 0, tier: tier ?? dataOfCard(ctx, card)?.tier ?? 0 }];
}

/** Whether a card has a carriage's do its Play line now: once in your turn, and once in the foes'. Without it a train that comes back to the hand as it goes is laid, and goes, without end. */
function firstLine(ctx: TrainCtx, d: Doing, card: number): boolean {
  const { used, lineup } = ctx.s.turn;
  const key = `line:${lineup === null ? "yours" : "theirs"}:${byOf(d)}>${card}`;
  if (used[key] !== undefined) return false;
  used[key] = 1;
  return true;
}

/** The act `playLine`. */
function playLine(ctx: TrainCtx, a: ActOf<"playLine">, d: Doing): void {
  if (a.who === "played") {
    lastPlays(ctx, a, d);
    return;
  }
  for (const line of linesOf(ctx, a, d)) if (dataOfCard(ctx, line.card) !== null && firstLine(ctx, d, line.card)) doesPlayLine(ctx, line, a.times ?? 1, d.chain);
}

/** What a Play line is worth done once more, in the energy a common card costs. */
const LINE = 1.5 * PRICE.energy;

/** The cards a rule with a limit is about ("the next two cards you couple this turn", "the first card you play each turn"), and whether that is one; null for a rule with none. */
function whichCards(a: Hold, verb: "play" | "couple"): { readonly cards: string; readonly when: string; readonly said: string; readonly one: boolean } | null {
  const [n, which] = a.uses !== undefined ? [a.uses, "next"] : [a.first, "first"];
  if (n === undefined) return null;
  const when = a.uses !== undefined ? "this turn" : a.inFight === true ? "each fight" : "each turn";
  const cards = `the ${which} ${n === 1 ? "card" : `${numberWord(n)} cards`} you ${verb}`;
  return { cards, when, said: `${cards} ${when}`, one: n === 1 };
}

/** How many cards of a turn a rule is worth: those of its limit, or `most`. */
const uses = (a: Hold, most: number): number => Math.min(a.uses ?? a.first ?? most, most);

export const PLAY: Family<"playLine", "cardsPlayed" | "laid", "played" | "stands" | "coupled", "cheaper" | "comesBack" | "oweHealth" | "playCinders" | "freeCinders" | "freeLays" | "freeBack" | "laidTimes" | "bothLines" | "swingLay" | "moves"> = {
  acts: {
    playLine: {
      does: playLine,
      says: (a) => {
        if (a.who !== "played") return clause(`that one does its Play line${often(a.times)}`);
        return alone(`each turn it does the Play ${(a.n ?? 1) === 1 ? "line of the last card" : `lines of the last ${numberWord(a.n!)} cards`} you played${often(a.times)}`);
      },
      worth: (a) => LINE * (a.n ?? 1) * (a.times ?? 1),
    },
  },
  tallies: {
    cardsPlayed: {
      reads: (ctx) => ctx.s.turn.count.played ?? 0,
      each: { played: "card you've played this turn, this one too", coupled: "card you've played this turn" },
      many: "cards you've played this turn",
      asks: (least) => `if you've played ${least === 1 ? "a card" : `${numberWord(least)} cards`} this turn`,
      mean: 2,
      // A turn in which she only lays cards is one of three once she has a train.
      found: 0.6,
      grows: SCALE_COUNTS.cardsPlayed,
    },
    laid: {
      reads: (ctx) => ctx.s.turn.laid.length,
      each: "card coupled this turn",
      many: "cards coupled this turn",
      asks: (least) => `if you coupled ${least === 1 ? "a card" : `${numberWord(least)} cards`} this turn`,
      mean: 0.8,
      found: 0.6,
      grows: SCALE_COUNTS.laid,
    },
  },
  hears: {
    played: {
      says: () => "you play a card",
      opens: (which) => {
        if (which.every !== undefined) return `every ${ordinal(which.every)} card you play${which.inFight === true ? "" : " in a turn"}`;
        if (which.first === undefined) return "whenever you play a card";
        return which.first === 1 ? "when you play your first card each turn" : `whenever you play one of your first ${numberWord(which.first)} cards each turn`;
      },
      often: 2,
      grows: SCALE_COUNTS.cardsPlayed,
    },
    coupled: {
      says: (which) => `you couple ${which.who === "others" ? "another card" : "a card"}`,
      opens: (which) => (which.who === "self" ? `as ${aCarriage("self")} couples` : null),
      often: 0.8,
      grows: SCALE_COUNTS.laid,
    },
    // As it comes to stand, before it does anything.
    stands: {
      says: (which) => `you couple ${which.who === "others" ? "another card" : "a card"}`,
      opens: (which) => (which.who === "self" ? `as ${aCarriage("self")} couples` : null),
      often: 0.8,
      grows: SCALE_COUNTS.laid,
    },
  },
  holds: {
    cheaper: {
      stack: "add",
      says: (a) => {
        const which = whichCards(a, "play");
        if (which === null) return clause(`cards you play cost ${a.n} less${a.till === undefined ? "" : " this turn"}`);
        return alone(`${which.said} ${which.one ? "costs" : "cost"} ${a.n} less`);
      },
      worth: (a) => a.n * PRICE.energy * uses(a, 2),
    },
    comesBack: {
      stack: "add",
      says: (a) => {
        const which = whichCards(a, "play");
        const back = a.n === 0 ? "back to your hand" : `back ${a.n} cheaper to play`;
        if (which === null) return alone(`cards you play that cost energy come ${back}${a.n === 0 ? "" : " this turn"}`);
        return alone(`${which.when}, ${which.cards} that ${which.one ? "costs energy comes" : "cost energy come"} ${back}`);
      },
      worth: (a) => (PRICE.draw + a.n * PRICE.energy) * uses(a, 2),
    },
    oweHealth: {
      stack: "least",
      says: (a) => alone("you can play cards you can't pay for", `lose ${a.n} health for each energy you're short`),
      worth: (a) => Math.max(1, 2 * PRICE.energy - a.n * PRICE.health),
    },
    playCinders: {
      stack: "add",
      says: (a) => alone(`Cinders you play ${a.till === undefined ? "" : "this turn "}deal ${a.n} more damage`),
      worth: (a) => a.n * MEANS.cinders,
      grows: SCALE_COUNTS.cinders,
    },
    freeCinders: { stack: "any", says: () => alone("Cinders cost nothing to play"), worth: () => PRICE.energy * MEANS.cinders },
    freeLays: {
      stack: "any",
      says: (a) => {
        const which = whichCards(a, "couple");
        if (which === null) return alone(`coupling a card costs nothing${a.till === undefined ? "" : " for the rest of this turn"}`);
        return alone(`${which.said} ${which.one ? "costs" : "cost"} nothing`);
      },
      worth: (a) => uses(a, 2) * 2,
    },
    // Two cards of a turn that had one come back, one turn in four.
    freeBack: { stack: "any", says: () => alone("every card that came back to your hand costs nothing to couple that turn"), worth: () => PRICE.energy / 2 },
    laidTimes: { stack: "most", says: (a) => alone(`cards you couple activate ${times(a.n)} as that turn ends`), worth: (a) => (a.n - 1) * ONE_MORE },
    bothLines: {
      stack: "add",
      says: (a) => {
        if (a.who === "self") return alone(`a card you couple here does its Play line${often(a.n)} too`);
        const which = whichCards(a, "couple");
        const does = (one: boolean): string => `${one ? "does its Play line" : "do their Play lines"}${a.n === 1 ? "" : ` ${times(a.n)}`} too`;
        return alone(which === null ? `each card you couple ${does(true)}` : `${which.said} ${does(which.one)}`);
      },
      // With no end to it, three cards coupled in two of a carriage's turns: the places run out (players/both-ways.ts).
      worth: (a) => (a.uses ?? a.first ?? 1.5) * a.n * LINE * 0.7,
    },
    moves: {
      stack: "any",
      says: (a) => {
        if (a.who === "self") return alone(`you can move this carriage${a.activate === undefined ? "" : `, and it activates, ${times(a.activate)} a turn`}`);
        const played = a.till !== undefined;
        const can = `you can move your carriages${played ? " this turn" : ""}`;
        if (a.activate === undefined) return alone(can);
        const first = (when: string): string => (a.activate === 1 ? `the first you move${when} activates` : `the first ${numberWord(a.activate!)} you move${when} activate`);
        return played ? alone(`${can}, and ${first("")}`) : alone(can, first(" each turn"));
      },
      // Its carriages moved at will, and the best of them once more a turn; the next best is half as good (players/both-ways.ts:
      // 11 points a fight for the first one moved, 14 for the first two).
      worth: ({ activate: n = 0 }) => 2 + (n === 0 ? 0 : (ONE_MORE * (n + 1)) / 2),
    },
    swingLay: {
      stack: "any",
      says: (a) => {
        if (a.less === undefined) return alone("you may couple a card on a loaded carriage, once a turn on each", "the old card comes back to your hand");
        // Said short: All Change!, better, says two such rules, and a card holds 40 words.
        return alone("you may couple on a loaded carriage", `the old card comes back${a.less === "all" ? ", free" : ` to your hand and costs ${a.less} less`} to play this turn`);
      },
      // The old card played once more, a turn in two.
      worth: (a) => 1 + (a.less === undefined ? 0 : (LINE + Math.min(1, a.less === "all" ? 1.5 : a.less) * PRICE.energy) / 2),
    },
  },
};
