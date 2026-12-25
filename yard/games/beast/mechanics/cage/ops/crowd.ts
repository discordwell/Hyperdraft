// The Crowd family (A3 r1, P-crowd, 2026-12-17; the run's results/A3/r1/p1/contract.md): the pool's `crowd` words
// (types.ts `POOL_WORDS.crowd`) with their acts, words, worth and what each grows with, Special Guest's count on the
// fight's screen, the family's state, the points of the cage it acts at, and the four trophies that act on its state.
// The synthesis's 5.7, 7 and 9.2 as its fixer amended them (F1: Special Guest takes a number; F4: copies add).
//
// - Special Guest (`guest` on it): in the cage the thing counts one more head, and never two, at its door, in its cell
//   (the prize money's square), in a dare's heads and in every heads reader, through the cage's `heads` point; it pushes
//   as itself. It stays on the thing until the thing is caged, through a burst too. `scareByGuests` reads how
//   many stand on the board, loose or caged.
// - The heads readers (`blockByHeads`, `hypeByHeads`, `barsByHeads`): n for each head in the cage.
// - Help Me Out (`barsOnRun`, a power): each thing that runs in puts up n percent of its push as bars; copies add.
// - Bring a Friend (`scareClass`): n on every loose thing of its target's class, the target among them.
// - Domino Effect (`passOn`): the loose thing to its target's right, in board order, takes as much Fright as the target
//   holds; the target keeps its own (a reader leaves its count standing; the fixer's F2). A3 r2 (judge-bold B16): each
//   thing it so brings to its nerve passes its own Fright on to the loose thing to its right in turn, down the row, until
//   the row ends or a link falls short of its nerve. `passBoth` goes both ways.
// - Conga Line (`scareRun`, `scareRunUp`): n on every loose thing, and again while that runs one in, or its own noise does.
// - Switcheroo (`swap`, `swapNear` n; 2026-12-24): what ran in last goes back out, halfway to its nerve or n short of it, and the
//   thing the card lands on runs in in its place, whatever its Fright. Who swaps is rules.ts `swapOf`. With nobody in there
//   he goes in himself for the turn, and the bars take each hit first (`CageState.heHides`; as asked, 2026-12-24).
// - I'll Pay You to Get In (`payIn` n; 2026-12-24): the thing the card lands on walks in whatever its Fright, for 1 prize
//   money for every n it still needs once the card is aimed at it (rules.ts `walkPrice`). One that something keeps waiting, or
//   that asks for more than he has, stays out and is paid nothing.
// - FREE PIZZA! (`letIn` n, `letInByHeads` n; 2026-12-24): n D-Class come into the room, and n more for each head in the
//   cage. What they are and what they are left out of is let-in.ts.
// - Group Photo (`stepBack`; 2026-12-24): everything shut in this fight but a boss is in the cage again, calm (rules.ts `stepBack`).
//   So three doors on one, which pay 3, become one door on three, which pays 9, for all their push at once; at its better
//   face (`stepBackHalf`) for half of it.
// - You Won a House! (`moveOut`; 2026-12-24): the thing the card lands on leaves the fight, and is in his next one from its
//   first moment (cage/house.ts); at its better face (`moveIn`) in the cage already. The last one left stays.
// - Trophies: Velvet Rope (a guest pushes half), Funhouse Mirror (each thing that runs in after another in a turn is a guest;
//   2026-12-22: only what Everybody Back In ran in was, a card 15 runs of 100 are offered in Act 1), Lord Blackwood
//   (each guest two more heads, not one), The Architect (things push a quarter less; a held door costs twice). Their numbers
//   are `CROWD_TROPHIES`, read by their rules and their words alike (TT-0.3). 2026-12-23: the first thing to run in each
//   turn is held by Velvet Rope as a guest is, and Lord Blackwood pays for each kind of thing shut in first (plain.ts).
//
// What this file imports from the cage's other files (rules.ts, value.ts, port.ts, words.ts) it calls only inside a
// function, never as the file loads: those files load the registry, which loads this file (ops/family.ts).

import type { CountDef, EncSim, Game } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, RuleCtx, ScalesCount, ThingView, TrophyKey, Trophies } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { makersOf } from "../../../content/statuses.ts";
import { THINGS } from "../../../content/things.ts";
import { thingDataOf } from "../data.ts";
import { cagePort } from "../port.ts";
import { HIDES_ALREADY, NOBODY_SHUT_IN, NOBODY_TO_RUN, NOBODY_TO_SWAP, countHeads, frightOf, frightenShort, keptOut, lastIn, pushOf, swapOf, swapsHimself, walkPrice } from "../rules.ts";
import { cageTuning } from "../tuning.ts";
import { plainSaid } from "../plain.ts";
import type { CardFight } from "../value.ts";
import { BAR, FOE_HP, moneyWorth } from "../value.ts";
import type { Said, Who } from "../words.ts";
import { numberWord } from "../words.ts";
import { release } from "./build.ts";
import { soften } from "./clean.ts";
import type { Family, PushTold, Quantity, TrophyRule, WordAct, WordNow } from "./family.ts";

/** The family's fight state (`CageState.fam.crowd`), plain JSON. */
export type CrowdState = {
  /** The Special Guests, by uid: 1 for a guest, none for the rest. */
  guests: Record<string, number>;
  /** The heads this card's own door shut in, for Slam the Door's better face: none between cards. */
  shutIn: number;
  /** How many times each card with `usedUpOn` has been played this fight, by its uid (Squeeze In). */
  plays: Record<string, number>;
  /** Help Me Out's share down for the fight, in percent, every copy's added (the fixer's F4). */
  onRun: number;
  /** Funhouse Mirror, Velvet Rope: how many things have run in this turn. */
  ran: number;
  /** Velvet Rope: the first thing that ran in each turn, by uid. */
  firsts?: number[];
  /** Stampede: the percent of the cage's push that a burst this turn frightens everything with, every copy's added; absent for none. */
  stampede?: number;
  /** Conga Line, until its own noise has landed: who was still loose, and what it frightens them with if that runs one of them in. */
  conga?: { loose: number[]; n: number; harder: number };
};

const fresh = (): CrowdState => ({ guests: {}, shutIn: 0, plays: {}, onRun: 0, ran: 0 });

/** The family's state in a fight, made fresh where the fight has none (as the registry's `famOf`, which loads this file). */
function stateOf(s: CageState): CrowdState {
  const fam = (s.fam ??= {});
  return (fam.crowd ??= fresh());
}

/** Why nobody can come for a pizza now. */
export const NOBODY_COMES = {
  oneHand: "this room is over once you end the turn, so nobody would get here in time",
  full: "the room is full",
} as const;

/** The mark's name, as its count and One More Thing's list say it: the cards write it out, so what it does is its name (2026-12-23). */
const GUEST = "counting as 2 in the cage";

/** Special Guest on a thing (0: none), read without writing: the view's chip and One More Thing read it here. */
export const guestsOf = (s: CageState, uid: number): number => s.fam?.crowd?.guests[key(uid)] ?? 0;

/** Stampede: the percent of the cage's push that a burst this turn frightens everything with; 0 with none down. */
export const stampedeNow = (s: CageState): number => s.fam?.crowd?.stampede ?? 0;

/**
 * The Crowd's trophies' numbers (synthesis 6; the fixer's F1), draft numbers read by each trophy's rule and its words
 * alike, so the words cannot part from the rule (TT-0.3). The relics are content/relics.ts's (P-trophies).
 */
export const CROWD_TROPHIES = {
  /** Velvet Rope: a Special Guest pushes this share of its push, in percent. */
  velvetRope: 50,
  /** Lord Blackwood: the heads each Special Guest counts (one without it). */
  shelf: 2,
  /** The Architect: the share less every thing pushes in the cage, in percent, and how many times its price a held door costs. */
  clownCar: 25,
  clownPrice: 2,
} as const;
const T = CROWD_TROPHIES;

/** The title of a guest's chip: what n of the mark make it count as under the trophies held (Lord Blackwood). */
export const guestTitle = (n: number, r: Trophies): string => `Counts as ${1 + n * (r.collector_shelf ? T.shelf : 1)} in the cage`;

/** The heads each Special Guest counts: one, or Lord Blackwood's. */
const perGuest = (ctx: RuleCtx): number => (ctx.r.collector_shelf ? T.shelf : 1);

/**
 * Make a thing a Special Guest. A guest made again is still one guest (2026-12-22, the cards round): prize money is the
 * square of the heads, so stacked guests let a common card buy a trophy with one door.
 */
function makeGuest(st: CrowdState, uid: number): void {
  st.guests[key(uid)] = 1;
}

/** The Special Guests on the board, loose or caged. */
const guestsHere = (s: CageState, port: WordAct["port"]): number => port.things().filter((th) => guestsOf(s, th.uid) > 0).length;

/** A thing's push with The Architect's and Velvet Rope's shares taken off (each rounded down). */
function pushIn(push: number, soft: boolean, ctx: RuleCtx, told?: PushTold): number {
  let p = push;
  const now = (by: TrophyKey, n: number): void => {
    if (n !== p) told?.(by, n - p);
    p = n;
  };
  if (ctx.r.clown_car) now("clown_car", Math.floor((p * (100 - T.clownCar)) / 100));
  if (ctx.r.velvet_rope && soft) now("velvet_rope", Math.floor((p * T.velvetRope) / 100));
  return p;
}

// ---- the words' acts -------------------------------------------------------------------------------------------------

/** A thing as it stands now (its Fright since the view was read), or undefined where it left the board. */
const viewNow = (kit: WordAct["kit"], th: ThingView): ThingView | undefined => [...kit.loose(), ...kit.caged()].find((t) => t.uid === th.uid);

/** The heads in the cage as this card counts them (rules.ts `countHeads`). */
const headsRead = (w: WordAct): number => countHeads(w.s, w.port, w.ctx);

/**
 * A thing's Fright down the row from it, `step` 1 to its right and -1 to its left (board order): each link frightens the
 * next with all the Fright it holds, and the chain goes on past a link only where it brought that link to its nerve.
 * False where nothing loose stands on that side.
 */
function passDown(w: WordAct, aim: ThingView, step: 1 | -1): boolean {
  const { kit } = w;
  const row = kit.loose();
  let at = row.findIndex((t) => t.uid === aim.uid);
  if (at < 0 || row[at + step] === undefined) return false;
  let from: ThingView = aim;
  for (;;) {
    const next = row[at + step];
    if (next === undefined) return true;
    kit.frighten(next.uid, kit.frightOf(viewNow(kit, from) ?? from));
    const now = viewNow(kit, next);
    if (now === undefined || kit.frightOf(now) < now.nerve) return true;
    from = now;
    at += step;
  }
}

/** How much harder Conga Line's better face frightens each time it goes again. */
const HARDER = 3;

/** Conga Line: n on every loose thing, and again, `harder` more each time, while that runs one in. Returns what it would frighten them with next, or null where nobody is left. */
function scareRun(kit: WordAct["kit"], start: number, harder: number): number | null {
  for (let n = start; ; n += harder) {
    const loose = kit.loose().length;
    if (loose === 0) return null;
    kit.frightenLoose(n);
    kit.runIn();
    if (kit.loose().length === loose) return n + harder;
  }
}

/** The same with what it does if the noise that follows runs one in. Regression (a player by mouse, 2026-12-25): the card says "If one runs in, do it again", and did not where its own Loud was what ran it in. */
function conga(w: WordAct, harder: number): void {
  const n = scareRun(w.kit, w.n, harder);
  if (n !== null) stateOf(w.s).conga = { loose: w.kit.loose().map((th) => th.uid), n, harder };
}

/** Its words that count the heads in the cage. */
const HEADS: ReadonlySet<PoolCardEv> = new Set(["blockByHeads", "hypeByHeads", "barsByHeads"]);

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  const { s, port, kit } = fight;
  if (HEADS.has(ev)) return n * kit.heads();
  switch (ev) {
    case "scareByLoose":
      return n * kit.loose().length;
    // All who would come, where that is not the number printed: those for whom the floor has a place.
    case "letIn":
      return port.places() < n ? port.places() : null;
    case "letInByHeads":
      return Math.min(n * kit.heads(), port.places());
    // The heads this card's own door shut in, for it comes before on the face.
    case "scareByShut":
      return n * stateOf(s).shutIn;
    // Its card makes its thing a guest first: one more, unless the thing is one. Where some of what is loose are guests
    // and some are not, the count is the target's, and the aim's preview says it.
    case "scareByGuests": {
      const loose = kit.loose();
      const already = loose.filter((th) => guestsOf(s, th.uid) > 0).length;
      return already > 0 && already < loose.length ? null : n * (guestsHere(s, port) + (already > 0 ? 0 : 1));
    }
    default:
      return null;
  }
}

function apply(ev: PoolCardEv, w: WordAct): void {
  const { s, port, n, aim, ctx, kit } = w;
  switch (ev) {
    case "guest": {
      if (aim === undefined || n <= 0) return;
      makeGuest(stateOf(s), aim.uid);
      port.emit("crowd:guest", perGuest(ctx), aim.uid);
      return;
    }
    case "blockByHeads": {
      const x = n * headsRead(w);
      if (x > 0) port.block(x);
      return;
    }
    case "hypeByHeads":
      kit.addHype(n * headsRead(w));
      return;
    case "barsByHeads":
      kit.addBars(n * headsRead(w));
      return;
    case "barsOnRun":
      stateOf(s).onRun += n;
      port.emit("power", n);
      return;
    case "scareClass": {
      if (aim === undefined) return;
      for (const th of kit.reached().filter((t) => t.cls === aim.cls)) kit.frighten(th.uid, n);
      return;
    }
    case "passOn":
      if (aim !== undefined && !passDown(w, aim, 1)) port.emit("crowd:alone", 0, aim.uid);
      return;
    case "passBoth": {
      if (aim === undefined) return;
      const left = passDown(w, aim, -1);
      const right = passDown(w, aim, 1);
      if (!left && !right) port.emit("crowd:noneBeside", 0, aim.uid);
      return;
    }
    case "scareByLoose":
      kit.frightenLoose(n * kit.loose().length);
      return;
    case "scareByGuests":
      if (aim !== undefined) kit.frighten(aim.uid, n * guestsHere(s, port));
      return;
    case "scareByShut":
      kit.frightenLoose(n * stateOf(s).shutIn);
      return;
    case "scareRun":
      return conga(w, 0);
    case "scareRunUp":
      return conga(w, HARDER);
    case "usedUpOn": {
      const card = port.card();
      if (card === null) return;
      const plays = (stateOf(s).plays ??= {});
      plays[key(card.uid)] = (plays[key(card.uid)] ?? 0) + 1;
      if (plays[key(card.uid)]! >= n) port.useUpCard();
      return;
    }
    // Out first: the one coming in may be kept waiting by the one it changes places with.
    case "swap":
    case "swapNear": {
      // A card that lands on several (SCP-3579) changes places with the first of them alone, the one he aimed at.
      if (aim !== undefined && (s.lands?.on[0] ?? aim.uid) !== aim.uid) return;
      if (swapsHimself(s)) {
        port.emit("crowd:hides", s.heHides === true ? 0 : 1);
        s.heHides = true;
        return;
      }
      const out = aim === undefined ? null : swapOf(s, port, aim);
      if (out === null) return port.emit("crowd:noSwap", 0);
      release(w, out, ev === "swap" ? undefined : n);
      kit.runIn(aim!.uid);
      return;
    }
    case "stampede":
      stateOf(s).stampede = (stateOf(s).stampede ?? 0) + n;
      port.emit("crowd:stampede", 0);
      return;
    // The count is read before the first of them is in; nobody comes for whom the floor has no place.
    case "letIn":
    case "letInByHeads": {
      const wants = ev === "letIn" ? n : n * headsRead(w);
      if (wants <= 0) return;
      port.emit("crowd:letsIn", Math.min(wants, port.places()));
      for (const uid of port.bringIn(wants)) port.emit("arrived", 1, uid);
      return;
    }
    // Nobody is paid to stay out: the money goes only where `runIn` then lets it in. It is seen to go first, and then the thing.
    case "payIn": {
      if (aim === undefined) return;
      const price = walkPrice(aim.left, n);
      if (price > port.purse()) return port.emit("crowd:dear", price, aim.uid);
      if (keptOut(s, port, aim)) return port.emit("crowd:kept", 0, aim.uid);
      if (price > 0) s.spentOnThem = (s.spentOnThem ?? 0) + price;
      port.pay(price);
      kit.runIn(aim.uid);
      return;
    }
    // Calm first: whoever is over its nerve comes back in without its panic.
    case "runAgain":
      if (kit.caged().length === 0) return kit.idle("emptyCage");
      kit.calm();
      for (let i = 0; i < n; i++) kit.runAgain();
      return;
    case "stepBack":
      kit.stepBack();
      return;
    case "stepBackHalf":
      soften(s, kit.stepBack());
      return;
    case "moveOut":
    case "moveIn":
      if (aim !== undefined) kit.moveOut(aim.uid, ev === "moveIn");
      return;
    default:
      throw new Error(`the Crowd has no word ${ev}`);
  }
}

// ---- the words' words ------------------------------------------------------------------------------------------------

/** A share in percent before a noun, as the cage's words say one; `whole` is what a hundred says. */
function share(pct: number, noun: string, whole: string): string {
  switch (pct) {
    case 25:
      return `¼ of ${noun}`;
    case 33:
      return `⅓ of ${noun}`;
    case 50:
      return `half ${noun}`;
    case 75:
      return `¾ of ${noun}`;
    case 100:
      return whole;
    case 150:
      return `1½ times ${noun}`;
    case 200:
      return `twice ${noun}`;
    default:
      return `${pct}% of ${noun}`;
  }
}

/** "second", "third": the play a card is used up on. */
const ordinal = (k: number): string => ["first", "second", "third", "fourth"][k - 1] ?? `${k}th`;

/** Who comes for a pizza (FREE PIZZA!). Exact wording asked for, 2026-12-24: "into the room", for "in" is the cage elsewhere on these cards. */
const comers = (k: number): string => `${numberWord(k)} ${THINGS.moth.name} ${k === 1 ? "walks" : "walk"} into the room`;

const barsNoun = (k: number): string => (k === 1 ? "bar" : "bars");

function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  const lead = who === "a thing" ? "pick a thing: " : "";
  switch (ev) {
    // A3 r2 (TT-4): under Lord Blackwood each Special Guest counts its heads.
    case "guest":
      return `${who} counts as ${1 + (said.held.has("collector_shelf") ? T.shelf : 1)} in the cage`;
    case "blockByHeads":
      return `gain ${num} ${said.block} for each thing in the cage`;
    case "hypeByHeads":
      return `gain ${num} Hype for each thing in the cage`;
    case "barsByHeads":
      return `put up ${q(barsNoun)} for each thing in the cage`;
    case "barsOnRun":
      return `this fight, what runs in puts up ${share(k, "its push", "its push")} in bars`;
    // A3 r2 (judge-true-text, minor): the target takes it too, said as the grammar says a target left out ("every other").
    case "scareClass":
      return `${lead}frighten every loose thing of its class ${num}`;
    // A3 r2 (judge-true-text TT-3: "too" after "Frighten a thing 5" read as the 5 landing twice; judge-bold B16: the row).
    case "passOn":
      return `${lead}all its Fright also lands to its right, and on past what breaks`;
    case "passBoth":
      return `${lead}all its Fright also lands on both sides, and on past what breaks`;
    // In these words as asked, 2026-12-24: what it does with nobody in the cage is on its face, and no "now", which took its picture's room in the hand.
    case "swap":
    case "swapNear":
      return `swap ${who === "a thing" ? "a loose thing" : who} with whatever ran in last, ${ev === "swap" ? "halfway to" : `${num} short of`} breaking. Nobody in? You hide: bars are ${said.block}`;
    // As asked, 2026-12-24, in fewer words: a face holds 108 letters. That it stops 1 short is in its numbers and their hovers.
    case "stampede":
      return `this turn, a burst frightens everything by ${k === 100 ? "its push" : share(k, "its push", "")}, and what got out loses its move`;
    // In these words as asked, 2026-12-24: "it needs" and not "it still needs", which took its picture's room on the better face.
    case "payIn":
      return `pay ${who} 1 prize money for every ${num} Fright it needs to break, and it walks into your cage`;
    // Exact wording asked for, 2026-12-24 (`comers`).
    case "letIn":
      return `${comers(k)}. ${k === 1 ? "He brings" : "They bring"} no prize money`;
    case "letInByHeads":
      return `${comers(k)} for each thing in the cage. They bring no prize money`;
    // As asked, 2026-12-24, in these words, as the next three.
    case "stepBack":
      return "everything you shut in this fight steps back into the cage, calm";
    case "stepBackHalf":
      return "everything you shut in this fight steps back into the cage, calm, and pushes half";
    case "moveOut":
      // Regression (a reader, 2026-12-25): one took the card, and made it better, for a boss, and only the boss's fight said that a boss stays.
      return `${who === "a thing" ? "a loose thing, but no boss," : who} moves out and waits for you in your next fight`;
    case "moveIn":
      return `${who === "a thing" ? "a loose thing, but no boss," : who} moves out and waits in your next fight's cage`;
    case "runAgain":
      return `everything in the cage runs out and straight back in${k > 1 ? ", twice" : ""}, calm`;
    case "scareRun":
      return `frighten every loose thing ${num}. If one runs in, do it again`;
    case "scareRunUp":
      return `frighten every loose thing ${num}. If one runs in, do it again, ${HARDER} harder each time`;
    case "scareByLoose":
      return `frighten every loose thing ${num} for each loose thing`;
    case "scareByGuests":
      return `frighten ${who} ${num} for each thing that counts as more than 1 in the cage`;
    case "scareByShut":
      return `frighten every loose thing ${num} for each thing shut in`;
    case "usedUpOn":
      return `used up the ${ordinal(k)} time`;
    default:
      return ev;
  }
}

/** The family's events, each naming its thing where it has one. */
function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names.length === 0 ? "it" : names.join(" and ");
  switch (ev) {
    case "crowd:guest":
      return `${it.charAt(0).toUpperCase()}${it.slice(1)} counts as ${1 + n} in the cage.`;
    case "crowd:tagged":
      return `Funhouse Mirror: ${it} ran in after another, so it counts as ${1 + n} in the cage.`;
    case "crowd:helped":
      return `Help Me Out: ${it} puts up ${n} ${barsNoun(n)}.`;
    case "crowd:alone":
      return `Nothing loose stands to the right of ${it}, so its Fright goes no further.`;
    case "crowd:noneBeside":
      return `Nothing loose stands beside ${it}, so its Fright goes no further.`;
    case "crowd:noSwap":
      return "Nothing in the cage can change places with it.";
    case "crowd:hides":
      return n === 0 ? "You are in the cage already." : "You hide in the cage. Until your next turn each hit on you breaks bars first.";
    case "crowd:comesOut":
      return "You come out of the cage.";
    case "crowd:stampede":
      return "If the cage bursts this turn, its push frightens everything.";
    case "crowd:tramples":
      return `The burst frightens everything ${n}, up to 1 short of breaking, and what got out makes no move.`;
    case "crowd:dear":
      return `${it.charAt(0).toUpperCase()}${it.slice(1)} asks ${n} prize money, more than there is, and stays out.`;
    case "crowd:drill":
      return `${it.charAt(0).toUpperCase()}${it.slice(1)} runs out and straight back in.`;
    case "crowd:kept":
      return `Something keeps ${it} waiting, so it isn't paid.`;
    case "crowd:letsIn":
      return n === 1 ? `1 ${THINGS.moth.name} comes for the pizza.` : `${n} ${THINGS.moth.name} come for the pizza.`;
    case "crowd:back":
      return `${numberWord(n).replace(/^./, (x) => x.toUpperCase())} ${n === 1 ? "steps" : "step"} back into the cage, calm.`;
    case "crowd:movesOut":
      return `${it.charAt(0).toUpperCase()}${it.slice(1)} moves out, and waits in the next fight.`;
    default:
      return null;
  }
}

// ---- worth -----------------------------------------------------------------------------------------------------------

/**
 * The fight a card's worth is sized on, from value.ts's (`A_FIGHT`, `LATER`): things loose when a card lands, a thing's
 * hit, the Show's Hype reader (its rate a point, drawn half the time, held by half the decks), doors a fight and the
 * share of them on two or more (so a cell's mean heads), holds and the bars short at one, and the chance a thing short
 * of half its nerve comes in on the next hand. Every one is the probe's fight's, none a win rate's. `answers`: the share of
 * decks with a card down that answers a run-in.
 */
const FIGHT = { loose: 1.5, hit: 5, perHype: 3, drawn: 0.5, reader: 0.5, doors: 2, doorsOfTwo: 0.35, holds: 0.5, short: 3, later: 0.5, answers: 0.3 } as const;
/** A cell's mean heads, and the things a fight runs in (doors times heads). */
const CELL = 1 + FIGHT.doorsOfTwo;
const RUNNERS = FIGHT.doors * CELL;
/** The share of loose things beside one that are of its class (Act 1's regulars: two classes, alike in number). */
const SAME_CLASS = 0.5;
/** A row's second side: a thing stands on both sides of its target in a room of three or more. */
const BOTH = 1.4;
/** Special Guests a fight takes, in a deck that holds a maker (Plus One, the reader's share of decks). */
const GUESTS = FIGHT.reader;
/**
 * A point of prize money in health where no game is to hand (a card's worth is priced on the fight alone): value.ts
 * `moneyWorth` at the pack's common card price (content/index.ts: 10), which the trophies' worth reads from the game.
 */
const MONEY_AT_TEN = 0.5;

/** One more in the room, small and unpaid, in health: what its head is good for, less its push at a door and a hit now and then. */
const COMER = 3;

/** The prize money n more heads add to a cell of `cell` heads (a cell pays the square of its heads). */
const moreHeads = (cell: number, n: number): number => (cell + n) * (cell + n) - cell * cell;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  const bars = (x: number): number => BAR * Math.min(x, 2 * k.push);
  const block = (x: number): number => Math.min(x, FIGHT.hit * FIGHT.loose);
  const hype = (x: number): number => x * FIGHT.perHype * FOE_HP * FIGHT.drawn * FIGHT.reader;
  switch (ev) {
    // One more head for each in the cell it goes into, at the cell's square.
    case "guest":
      return MONEY_AT_TEN * moreHeads(CELL, n);
    case "blockByHeads":
      return block(n * k.caged);
    case "hypeByHeads":
      return hype(n * k.caged);
    case "barsByHeads":
      return bars(n * k.caged);
    // A power: its share of each runner's push, for every thing the fight runs in.
    case "barsOnRun":
      return RUNNERS * bars((k.push * n) / 100);
    case "scareClass":
      return fright(n) * (1 + (FIGHT.loose - 1) * SAME_CLASS);
    // The Fright a thing about half full holds, onto the thing beside it where one stands, and on down a row of more
    // where the first link runs (a third of the time).
    case "passOn":
      return fright(k.nerve / 2) * (FIGHT.loose - 1) * (1 + FIGHT.later / 1.5);
    case "passBoth":
      return fright(k.nerve / 2) * (FIGHT.loose - 1) * (1 + FIGHT.later / 1.5) * BOTH;
    // The panic of a cage, and what answers a run-in answers each of them once more: a third of a nerve on the room, where he has the card for it.
    case "runAgain":
      return k.caged * (BAR * k.loudAfter + n * fright(k.nerve / 3) * FIGHT.loose * FIGHT.answers);
    // A big thing in for a small one: half a nerve more than the one let out, and better, that one is in again at a whisper.
    // With nobody in, the hits its bars take, less those bars.
    case "swap":
      return k.caged * fright(k.nerve) + (1 - k.caged) * (1 - BAR) * block(k.bars);
    case "swapNear":
      return k.caged * (fright(k.nerve) + fright(k.nerve / 2 - n)) + (1 - k.caged) * (1 - BAR) * block(k.bars);
    // On the turns the cage is short: its push on everything, and the hits of what got out.
    case "stampede":
      return (1 - FIGHT.holds) * (fright((n / 100) * CELL * k.push) * FIGHT.loose + FIGHT.hit * CELL);
    // Each is one more head for a bet, a card that counts and the choice after the fight, and one more push and hit to answer.
    case "letIn":
      return COMER * n;
    case "letInByHeads":
      return COMER * n * k.caged;
    // All it still needs, about half its nerve as the card is played, less what it asks for that.
    case "payIn":
      return Math.max(0, fright(k.nerve / 2) - MONEY_AT_TEN * walkPrice(k.nerve / 2, n));
    // A fight's doors as one, at the square of all they held; the bars for it are those the doors had taken, once more.
    case "stepBack":
    case "stepBackHalf":
      return MONEY_AT_TEN * (RUNNERS * RUNNERS - FIGHT.doors * CELL * CELL) + (ev === "stepBackHalf" ? bars((RUNNERS * k.push) / 2) : 0);
    // Half its nerve and its next hit, off this fight and onto the next: what it costs there is the leaf's (`value`).
    case "moveOut":
      return fright(k.nerve / 2) + FIGHT.hit;
    // And its whole nerve in the next, for a door on it there.
    case "moveIn":
      return fright(k.nerve / 2) + FIGHT.hit + fright(k.nerve);
    // Its Fright on the room, and once more where that runs one in.
    case "scareRun":
      return fright(n) * FIGHT.loose * (1 + FIGHT.later);
    case "scareRunUp":
      return (fright(n) * FIGHT.loose + fright(n + HARDER) * (FIGHT.loose - 1)) * (1 + FIGHT.later);
    case "scareByLoose":
      return fright(n * FIGHT.loose) * FIGHT.loose;
    // The guest its own card makes, and those a deck that makes them has out already.
    case "scareByGuests":
      return fright(n * (1 + GUESTS));
    case "scareByShut":
      return fright(n * CELL * FIGHT.later) * FIGHT.loose;
    // A second play in a long fight is what the word gives; what it takes is every play after.
    case "usedUpOn":
      return 0;
    default:
      return 0;
  }
}

/** The family's state at a search's leaf: Special Guests on what is loose, by the cell each goes into; Help Me Out down, by the bars each loose thing will put up. */
function value(es: EncSim, s: CageState, ctx: RuleCtx): number {
  const st = s.fam?.crowd;
  if (st === undefined || es.enc.outcome !== null) return 0;
  const guests = Object.values(st.guests).some((g) => g > 0);
  if (!guests && st.onRun <= 0) return 0;
  const money = moneyWorth(es.game);
  const per = perGuest(ctx);
  let v = 0;
  const port = cagePort(es, null);
  for (const th of port.things()) {
    if (s.inCage.includes(th.uid)) continue;
    const runs = frightOf(s, th) * 2 >= th.nerve ? 1 : FIGHT.later;
    const g = guestsOf(s, th.uid);
    if (g > 0) v += runs * money * moreHeads(CELL, g * per);
    if (st.onRun > 0) v += runs * BAR * Math.floor((pushOf(s, port, ctx, th) * st.onRun) / 100);
  }
  return v;
}

// ---- the count on the screen -----------------------------------------------------------------------------------------

/** Special Guest on each thing (LN172, LN229; the fixer's F1: it has a number, so it has a count). */
function counts(): readonly CountDef[] {
  return [
    {
      id: "guest",
      name: GUEST,
      on: "foe",
      // Every thing on the board, 0 where it has none: any thing can be made a guest, and the sim sets and compares a
      // count on each foe only on the foes its read names (sim counts.ts `withCount`, share.ts `riseOf`). Read where it
      // stood above 0 alone, no probe could raise it, and the census found no card that makes it.
      read: (es, s) => {
        const c = s as unknown as CageState;
        const out: Record<number, number> = {};
        for (const e of es.enc.enemies) out[e.uid] = guestsOf(c, e.uid);
        return out;
      },
      set: (es, s, n, foe) => {
        const st = stateOf(s as unknown as CageState);
        const to = Math.min(1, Math.max(0, Math.round(n)));
        for (const e of es.enc.enemies) {
          if (foe !== undefined && e.uid !== foe) continue;
          if (to === 0) delete st.guests[key(e.uid)];
          else st.guests[key(e.uid)] = to;
        }
      },
      // A3 r2 (TT-7): its makers named from the pack.
      says: `${makersOf(["guest"], { one: "makes", many: "make" })} it count as 2 in the cage.`,
      // Raised by Plus One and by a run-in after another under Funhouse Mirror (each in a card's play); it goes
      // only with the thing, into its cell. Taken away, its cell holds fewer heads, so the fight pays less prize money as
      // it closes on that door, and a dare on its heads may be lost.
      claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "pays", when: "turn-end" }] },
      mechanic: "the cage",
    },
  ];
}

// ---- the trophies ----------------------------------------------------------------------------------------------------

/** How hard a thing pushes at a share of its push ("half as hard"). */
const asHard = (pct: number): string => (pct === 50 ? "half as hard" : pct === 25 ? "a quarter as hard" : pct === 75 ? "three quarters as hard" : `${pct}% as hard`);
/** A share less ("a quarter less"). */
const less = (pct: number): string => (pct === 25 ? "a quarter less" : pct === 50 ? "half as hard" : pct === 33 ? "a third less" : `${pct}% less`);
/** n times as much ("twice"). */
const times = (n: number): string => (n === 2 ? "twice" : n === 3 ? "three times" : `${n} times`);

/** A regular thing's mean push in the game (`ThingData.push` at the tuning's `pushBps`). */
function meanPush(game: Game): number {
  const bps = cageTuning(game).pushBps;
  const pushes = Object.values(game.content.enemies)
    .filter((e) => e.role === "regular")
    .map((e) => Math.round(((thingDataOf(game, e.id)?.push ?? 0) * bps) / 10000));
  return pushes.length === 0 ? 0 : pushes.reduce((a, b) => a + b, 0) / pushes.length;
}

const TROPHIES: Partial<Readonly<Record<TrophyKey, TrophyRule>>> = {
  velvet_rope: {
    text: () => `The first thing to run in each turn pushes ${asHard(T.velvetRope)}, as does each that counts as 2.`,
    // The bars the first in at each door and a guest no longer need, for the guests a fight takes.
    worth: (game) => BAR * meanPush(game) * (1 - T.velvetRope / 100) * (FIGHT.doors + GUESTS),
  },
  name_tags: {
    text: () => "Each turn, what runs in after the first counts as 2 in the cage.",
    // One more head in a cell of two, at the doors that shut on more than one.
    worth: (game) => moneyWorth(game) * moreHeads(2, 1) * FIGHT.doors * FIGHT.doorsOfTwo,
  },
  collector_shelf: {
    text: () => `${plainSaid("collector_shelf")} What counts as 2 counts as ${1 + T.shelf}.`,
    // The heads each guest counts past one, at its cell's square, for the guests a fight takes.
    worth: (game) => moneyWorth(game) * (moreHeads(CELL, T.shelf) - moreHeads(CELL, 1)) * GUESTS,
  },
  clown_car: {
    text: () => `Things push ${less(T.clownCar)} in the cage. Price: holding the door costs ${times(T.clownPrice)} as much.`,
    // The bars every door no longer needs, and a held door's price: short by less, at its price times over.
    worth: (game) => {
      const cut = (meanPush(game) * CELL * T.clownCar) / 100;
      const price = cageTuning(game).doorPrice;
      return BAR * cut * FIGHT.doors + FIGHT.holds * price * (FIGHT.short - Math.max(0, FIGHT.short - cut) * T.clownPrice);
    },
  },
};

export const crowd: Family = {
  id: "crowd",
  part: "P-crowd",
  words: POOL_WORDS.crowd,
  fresh,
  apply,
  text,
  worth,
  now,
  grows: {
    blockByHeads: "things in the cage",
    hypeByHeads: "things in the cage",
    barsByHeads: "things in the cage",
    barsOnRun: "the push of each runner",
    passOn: "its Fright",
    passBoth: "its Fright",
    scareByLoose: "loose things",
    scareByGuests: "things that count as 2",
    scareByShut: "things in the cage",
    letInByHeads: "things in the cage",
    stampede: "the push in the cage",
  } satisfies Partial<Record<PoolCardEv, ScalesCount>>,
  // Bring a Friend's thing, and then its class.
  joins: (ev, k, q, last) => {
    if (ev === "scareClass" && last.ev === "scare") return `${last.text}, then every other loose thing of its class ${q(() => "")}`;
    // Exact wording asked for, 2026-12-24: FREE PIZZA!'s better face says who comes in one sentence, "and one for each", and the
    // money after it (words.ts splits the two).
    if (ev === "letInByHeads" && last.ev === "letIn") return `${last.text}, and ${numberWord(k)} for each thing in the cage`;
    return null;
  },
  line,
  counts,
  value,
  // Help Me Out down, in its card's words, as the screen says the probe's powers.
  shown: (s, _ctx, say) => {
    const on = s.fam?.crowd?.onRun ?? 0;
    const wild = stampedeNow(s);
    return { fight: on > 0 ? [say("barsOnRun", on)] : [], turn: wild > 0 ? [say("stampede", wild)] : [] };
  },
  refuse: (ev, { s, port }) => {
    if (ev === "swap" || ev === "swapNear") return swapsHimself(s) ? (s.heHides === true ? HIDES_ALREADY : null) : lastIn(s) === null ? NOBODY_TO_SWAP : null;
    if (ev === "runAgain") return lastIn(s) === null ? NOBODY_TO_RUN : null;
    if (ev === "stepBack" || ev === "stepBackHalf") return s.cells.length === 0 ? NOBODY_SHUT_IN : null;
    if (ev !== "letIn") return null;
    // Nobody comes to a room that is over with this hand.
    return s.oneHand !== undefined ? NOBODY_COMES.oneHand : port.places() === 0 ? NOBODY_COMES.full : null;
  },
  // Special Guest, for the thing's chip and One More Thing's list (TT-0.4).
  marks: { names: [GUEST], on: (s, th) => (guestsOf(s, th.uid) > 0 ? [GUEST] : []) },
  at: {
    turnStart: ({ s }) => {
      if (s.fam?.crowd === undefined) return;
      s.fam.crowd.ran = 0;
      delete s.fam.crowd.stampede;
    },
    // Stampede: the push the cage burst with, on everything loose now, who got out among them, and those make no move.
    burstOver: ({ s, port, ctx, kit, push, out }) => {
      const on = stampedeNow(s);
      if (on <= 0) return;
      const n = Math.floor((push * on) / 100);
      if (n > 0) {
        port.emit("crowd:tramples", n);
        for (const th of kit.loose()) frightenShort(s, port, ctx, th.uid, n);
      }
      for (const uid of out) kit.stop(uid);
    },
    ranIn: ({ s, kit }) => {
      const on = s.fam?.crowd?.conga;
      if (on === undefined) return;
      delete s.fam!.crowd!.conga;
      if (on.loose.some((uid) => s.inCage.includes(uid))) scareRun(kit, on.n, on.harder);
    },
    played: ({ s }) => {
      if (s.fam?.crowd !== undefined) s.fam.crowd.shutIn = 0;
    },
    ran: ({ s, port, ctx, kit, th }) => {
      if (ctx.r.velvet_rope || ctx.r.name_tags) {
        const st = stateOf(s);
        st.ran += 1;
        if (ctx.r.velvet_rope && st.ran === 1) (st.firsts ??= []).push(th.uid);
        if (ctx.r.name_tags && st.ran > 1) {
          makeGuest(st, th.uid);
          port.emit("crowd:tagged", perGuest(ctx), th.uid);
        }
      }
      // Help Me Out: the runner puts up its share of its push, named where it puts them up (T5 r7, looker-screen S3).
      const on = s.fam?.crowd?.onRun ?? 0;
      if (on <= 0) return;
      const x = Math.floor((kit.pushOf(th) * on) / 100);
      if (x <= 0) return;
      s.bars += x;
      port.emit("crowd:helped", x, th.uid);
    },
    push: ({ s, ctx, th, push, told }) => pushIn(push, guestsOf(s, th.uid) > 0 || s.fam?.crowd?.firsts?.includes(th.uid) === true, ctx, told),
    heads: ({ s, ctx, th, heads }) => heads + guestsOf(s, th.uid) * perGuest(ctx),
    holdPrice: ({ ctx, price }) => (ctx.r.clown_car ? price * T.clownPrice : price),
    // A thing caged takes its guests into its cell: the state keeps none for a thing gone from the board.
    door: ({ s, port, mid, cell }) => {
      if (mid && port.card() !== null) stateOf(s).shutIn += cell.heads;
      const st = s.fam?.crowd;
      if (st === undefined) return;
      const on = new Set(port.things().map((th) => key(th.uid)));
      for (const u of Object.keys(st.guests)) if (!on.has(u)) delete st.guests[u];
    },
  },
  trophies: TROPHIES,
};
