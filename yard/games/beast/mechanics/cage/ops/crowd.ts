// The Crowd family (A3 r1, P-crowd, 2026-12-17; the run's results/A3/r1/p1/contract.md): the pool's `crowd` words
// (types.ts `POOL_WORDS.crowd`) with their acts, words, worth and what each grows with, Special Guest's count on the
// fight's screen, the family's state, the points of the cage it acts at, and the four trophies that act on its state.
// The synthesis's 5.7, 7 and 9.2 as its fixer amended them (F1: Special Guest takes a number; F4: copies add).
//
// - Special Guest (`guest` on it): in the cage the thing counts one more head, and never two, at its door, in its cell
//   (the prize money's square), in a dare's heads and in every heads reader, through the cage's `heads` point; it pushes
//   as itself. It stays on the thing until the thing is caged, through a burst too. `scareByGuests` and `creepByGuests`
//   read how many stand on the board, loose or caged.
// - The heads readers (`blockByHeads`, `hypeByHeads`, `barsByHeads`): n for each head in the cage.
// - Help Me Out (`barsOnRun`, a power): each thing that runs in puts up n percent of its push as bars; copies add.
// - Peer Pressure (`scareByHeads`, aimed; A3 r2, judge-bold B21 and judge-sameness 1.2): its thing n for each head in the
//   cage, so the Crowd's count lands on a lone big thing.
// - Bring a Friend (`scareClass`): n on every loose thing of its target's class, the target among them.
// - Domino Effect (`passOn`): the loose thing to its target's right, in board order, takes as much Fright as the target
//   holds; the target keeps its own (a reader leaves its count standing; the fixer's F2). A3 r2 (judge-bold B16): each
//   thing it so brings to its nerve passes its own Fright on to the loose thing to its right in turn, down the row, until
//   the row ends or a link falls short of its nerve. `passBoth` goes both ways.
// - The Dinner Gong (`runAll`): every loose thing at n percent of its nerve or more is frightened to its nerve and runs in
//   now, with Everybody Back In's chain after it.
// - Conga Line (`scareRun`, `scareRunUp`): n on every loose thing, and again while that runs one in.
// - Trophies: Velvet Rope (a guest pushes half), Name Tags (a thing that Everybody Back In's Fright runs in is a guest),
//   Collector's Shelf (each guest two more heads, not one), Clown Car (things push a quarter less; a held door costs
//   twice). Their numbers are `CROWD_TROPHIES`, read by their rules and their words alike (TT-0.3).
//
// Name Tags reads the run-in chain: from a thing's run-in with Everybody Back In down, the loose things Fright lands on
// are marked, and a marked thing that then runs in ran in on another's Fright. The chain closes at every card's edge (a
// card aimed, its `loud` step's start and end) and at the turn's start and end, so the noise of the next card never
// counts as the chain.
//
// What this file imports from the cage's other files (rules.ts, value.ts, port.ts, words.ts) it calls only inside a
// function, never as the file loads: those files load the registry, which loads this file (ops/family.ts).

import type { CountDef, EncSim, Game } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, RuleCtx, ScalesCount, ThingView, TrophyKey, Trophies } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { makersOf } from "../../../content/statuses.ts";
import { cageOps, thingDataOf } from "../data.ts";
import { cagePort } from "../port.ts";
import { frightOf, pushOf } from "../rules.ts";
import { cageTuning } from "../tuning.ts";
import type { CardFight } from "../value.ts";
import { BAR, FOE_HP, moneyWorth } from "../value.ts";
import type { Said, Who } from "../words.ts";
import { numberWord } from "../words.ts";
import type { Family, PushTold, Quantity, TrophyRule, WordAct, WordNow } from "./family.ts";
import { familyOf } from "./index.ts";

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
  /** Name Tags' run-in chain: open from a run-in with Everybody Back In down until the card's edge; `hit` the loose things its Fright landed on. */
  chain: { open: boolean; hit: number[] };
};

const fresh = (): CrowdState => ({ guests: {}, shutIn: 0, plays: {}, onRun: 0, chain: { open: false, hit: [] } });

/** The family's state in a fight, made fresh where the fight has none (as the registry's `famOf`, which loads this file). */
function stateOf(s: CageState): CrowdState {
  const fam = (s.fam ??= {});
  return (fam.crowd ??= fresh());
}

/** The mark's name, as its count, its chip and Never Seen This Before's list say it. */
const GUEST = "Special Guest";

/** Special Guest on a thing (0: none), read without writing: the view's chip and Never Seen This Before read it here. */
export const guestsOf = (s: CageState, uid: number): number => s.fam?.crowd?.guests[key(uid)] ?? 0;

/**
 * The Crowd's trophies' numbers (synthesis 6; the fixer's F1), draft numbers read by each trophy's rule and its words
 * alike, so the words cannot part from the rule (TT-0.3). The relics are content/relics.ts's (P-trophies).
 */
export const CROWD_TROPHIES = {
  /** Velvet Rope: a Special Guest pushes this share of its push, in percent. */
  velvetRope: 50,
  /** Collector's Shelf: the heads each Special Guest counts (one without it). */
  shelf: 2,
  /** Clown Car: the share less every thing pushes in the cage, in percent, and how many times its price a held door costs. */
  clownCar: 25,
  clownPrice: 2,
} as const;
const T = CROWD_TROPHIES;

/** The tip of a thing's Special Guest chip, with the heads each counts under the trophies held (Collector's Shelf). */
export function guestTip(r: Trophies): string {
  const per: number = r.collector_shelf ? T.shelf : 1;
  return `Special Guest: in the cage it counts ${numberWord(per)} more ${per === 1 ? "head" : "heads"}, at its door, in its cell and in a dare.`;
}

/** What n Special Guest make one thing count as, for its own chip's hover. */
export const guestNow = (n: number, r: Trophies): string => `In the cage it counts as ${numberWord(1 + n * (r.collector_shelf ? T.shelf : 1))} heads: at its door, in its cell and in a dare.`;

/** The heads each Special Guest counts: one, or Collector's Shelf's. */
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

/** A thing's push with Clown Car's and Velvet Rope's shares taken off (each rounded down). */
function pushIn(push: number, guests: number, ctx: RuleCtx, told?: PushTold): number {
  let p = push;
  const now = (by: TrophyKey, n: number): void => {
    if (n !== p) told?.(by, n - p);
    p = n;
  };
  if (ctx.r.clown_car) now("clown_car", Math.floor((p * (100 - T.clownCar)) / 100));
  if (ctx.r.velvet_rope && guests > 0) now("velvet_rope", Math.floor((p * T.velvetRope) / 100));
  return p;
}

/** The chain closes at a card's edge and at the turn's: what Fright lands after it is no run-in's. */
function closeChain(s: CageState): void {
  const ch = s.fam?.crowd?.chain;
  if (ch === undefined || !ch.open) return;
  ch.open = false;
  ch.hit = [];
}

// ---- the words' acts -------------------------------------------------------------------------------------------------

/** A thing as it stands now (its Fright since the view was read), or undefined where it left the board. */
const viewNow = (kit: WordAct["kit"], th: ThingView): ThingView | undefined => [...kit.loose(), ...kit.caged()].find((t) => t.uid === th.uid);

/** The heads in the cage, said idle on an empty cage (a reader that reads nothing says so; T5 r8). */
function headsRead(w: WordAct): number {
  if (w.s.inCage.length === 0) w.kit.idle("emptyCage");
  return w.kit.heads();
}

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

/** Conga Line: n on every loose thing, and again, `harder` more each time, while that runs one in. */
function scareRun(w: WordAct, harder: number): void {
  for (let n = w.n; ; n += harder) {
    const loose = w.kit.loose().length;
    if (loose === 0) return;
    w.kit.frightenLoose(n);
    w.kit.runIn();
    if (w.kit.loose().length === loose) return;
  }
}

/** The least Fright that is `pct` percent of a nerve or more; a multiple of 33 is thirds, as rules.ts `shareFloor` counts them. */
const shareUp = (nerve: number, pct: number): number => (pct % 33 === 0 && pct % 100 !== 0 ? Math.ceil((nerve * (pct / 33)) / 3) : Math.ceil((nerve * pct) / 100));

/** Its words that count the heads in the cage. */
const HEADS: ReadonlySet<PoolCardEv> = new Set(["blockByHeads", "hypeByHeads", "barsByHeads", "scareByHeads"]);

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  const { s, port, kit } = fight;
  if (HEADS.has(ev)) return n * kit.heads();
  switch (ev) {
    case "scareByLoose":
      return n * kit.loose().length;
    // The heads this card's own door shut in, for it comes before on the face.
    case "scareByShut":
      return n * stateOf(s).shutIn;
    // Its card makes its thing a guest first: one more, unless the thing is one. Where some of what is loose are guests
    // and some are not, the count is the target's, and the aim's preview says it.
    case "scareByGuests":
    case "creepByGuests": {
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
    case "scareByHeads":
      if (aim === undefined) return;
      kit.frighten(aim.uid, n * headsRead(w));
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
    case "creepByGuests":
      // The Dread's own word gives it, so its stack credits the card and ticks as any other.
      familyOf("creep")!.apply("creep", { ...w, n: n * guestsHere(s, port) });
      return;
    case "scareByShut":
      kit.frightenLoose(n * stateOf(s).shutIn);
      return;
    case "scareRun":
      return scareRun(w, 0);
    case "scareRunUp":
      return scareRun(w, HARDER);
    case "usedUpOn": {
      const card = port.card();
      if (card === null) return;
      const plays = (stateOf(s).plays ??= {});
      plays[key(card.uid)] = (plays[key(card.uid)] ?? 0) + 1;
      if (plays[key(card.uid)]! >= n) port.useUpCard();
      return;
    }
    case "runAll": {
      const fit = kit.reached().filter((t) => kit.frightOf(t) >= shareUp(t.nerve, n));
      if (fit.length === 0) {
        port.emit("crowd:none", 0);
        return;
      }
      for (const th of fit) kit.toNerve(th.uid);
      kit.runIn();
      return;
    }
    default:
      throw new Error(`the Crowd has no word ${ev}`);
  }
}

// ---- the words' words ------------------------------------------------------------------------------------------------

/** A share in percent before a noun, as the cage's words say one; `whole` is what a hundred says. */
function share(pct: number, noun: string, whole: string): string {
  switch (pct) {
    case 25:
      return `a quarter of ${noun}`;
    case 33:
      return `a third of ${noun}`;
    case 50:
      return `half ${noun}`;
    case 75:
      return `three quarters of ${noun}`;
    case 100:
      return whole;
    case 150:
      return `one and a half times ${noun}`;
    case 200:
      return `twice ${noun}`;
    default:
      return `${pct}% of ${noun}`;
  }
}

/** Dinner Gong's act, said of `who`. */
const runsAt = (who: string, k: number): string => `${who} at ${share(k, "its nerve", "its nerve")} or more runs into the cage now`;

/** "second", "third": the play a card is used up on. */
const ordinal = (k: number): string => ["first", "second", "third", "fourth"][k - 1] ?? `${k}th`;

const barsNoun = (k: number): string => (k === 1 ? "bar" : "bars");

function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  const lead = who === "a thing" ? "pick a thing: " : "";
  switch (ev) {
    // A3 r2 (TT-4): under Collector's Shelf each Special Guest counts its heads.
    case "guest":
      return `make ${who} a Special Guest`;
    case "blockByHeads":
      return `gain ${num} ${said.block} for each head in the cage`;
    case "hypeByHeads":
      return `gain ${num} Hype for each head in the cage`;
    case "barsByHeads":
      return `put up ${q(barsNoun)} for each head in the cage`;
    case "barsOnRun":
      return `this fight, what runs in puts up ${share(k, "its push", "its push")} in bars`;
    case "scareByHeads":
      return `frighten ${who} ${num} for each head in the cage`;
    // A3 r2 (judge-true-text, minor): the target takes it too, said as the grammar says a target left out ("every other").
    case "scareClass":
      return `${lead}frighten it and every other loose thing of its class ${num}`;
    // A3 r2 (judge-true-text TT-3: "too" after "Frighten a thing 5" read as the 5 landing twice; judge-bold B16: the row).
    case "passOn":
      return `${lead}all its Fright lands on the loose thing to its right too, and on past each it brings to its nerve`;
    case "passBoth":
      return `${lead}all its Fright lands on the loose thing on each side too, and on past each it brings to its nerve`;
    case "runAll":
      return runsAt("every loose thing", k);
    case "scareRun":
      return `frighten every loose thing ${num}. If that runs one in, do it again`;
    case "scareRunUp":
      return `frighten every loose thing ${num}. If that runs one in, do it again, ${HARDER} harder each time`;
    case "scareByLoose":
      return `frighten every loose thing ${num} for each loose thing`;
    case "scareByGuests":
      return `frighten ${who} ${num} for each Special Guest, loose or caged`;
    case "creepByGuests":
      return `give ${who} Creeped Out ${num} for each Special Guest, loose or caged`;
    case "scareByShut":
      return `frighten every loose thing ${num} for each head shut in`;
    case "usedUpOn":
      return `it is used up the ${ordinal(k)} time you play it`;
    default:
      return ev;
  }
}

/** The family's events, each naming its thing where it has one. */
function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names.length === 0 ? "it" : names.join(" and ");
  const heads = `${n} more ${n === 1 ? "head" : "heads"}`;
  switch (ev) {
    case "crowd:guest":
      return `${it.charAt(0).toUpperCase()}${it.slice(1)} is a Special Guest: in the cage it counts ${heads}.`;
    case "crowd:tagged":
      return `Name Tags: ${it} ran in on another's Fright and is a Special Guest. In the cage it counts ${heads}.`;
    case "crowd:helped":
      return `Help Me Out: ${it} puts up ${n} ${barsNoun(n)}.`;
    case "crowd:alone":
      return `Nothing loose stands to the right of ${it}, so its Fright goes no further.`;
    case "crowd:noneBeside":
      return `Nothing loose stands beside ${it}, so its Fright goes no further.`;
    case "crowd:none":
      return "Nothing loose is frightened enough to run in.";
    default:
      return null;
  }
}

// ---- worth -----------------------------------------------------------------------------------------------------------

/**
 * The fight a card's worth is sized on, from value.ts's (`A_FIGHT`, `LATER`): things loose when a card lands, a thing's
 * hit, the Show's Hype reader (its rate a point, drawn half the time, held by half the decks), doors a fight and the
 * share of them on two or more (so a cell's mean heads), holds and the bars short at one, and the chance a thing short
 * of half its nerve comes in on the next hand. Every one is the probe's fight's, none a win rate's.
 */
const FIGHT = { loose: 1.5, hit: 5, perHype: 3, drawn: 0.5, reader: 0.5, doors: 2, doorsOfTwo: 0.35, holds: 0.5, short: 3, later: 0.5 } as const;
/** A cell's mean heads, and the things a fight runs in (doors times heads). */
const CELL = 1 + FIGHT.doorsOfTwo;
const RUNNERS = FIGHT.doors * CELL;
/** The share of loose things beside one that are of its class (Act 1's regulars: two classes, alike in number). */
const SAME_CLASS = 0.5;
/** A row's second side: a thing stands on both sides of its target in a room of three or more. */
const BOTH = 1.4;
/** The times Creeped Out lands before its thing is caged (ops/dread.ts prices its own stacks at the same). */
const TICKS = 2;
/** Special Guests a fight takes, in a deck that holds a maker (Plus One, the reader's share of decks). */
const GUESTS = FIGHT.reader;
/**
 * A point of prize money in health where no game is to hand (a card's worth is priced on the fight alone): value.ts
 * `moneyWorth` at the pack's common card price (content/index.ts: 10), which the trophies' worth reads from the game.
 */
const MONEY_AT_TEN = 0.5;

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
    // Its heads on one thing: a cell's mean heads, in the cage when it is played half the time.
    case "scareByHeads":
      return fright(n * CELL * FIGHT.later);
    case "scareClass":
      return fright(n) * (1 + (FIGHT.loose - 1) * SAME_CLASS);
    // The Fright a thing about half full holds, onto the thing beside it where one stands, and on down a row of more
    // where the first link runs (a third of the time).
    case "passOn":
      return fright(k.nerve / 2) * (FIGHT.loose - 1) * (1 + FIGHT.later / 1.5);
    case "passBoth":
      return fright(k.nerve / 2) * (FIGHT.loose - 1) * (1 + FIGHT.later / 1.5) * BOTH;
    // Each thing far enough along, run in now (Last One In's worth for each): the lower the bar, the more it takes in.
    case "runAll":
      return fright(k.nerve * (1 - n / 100)) * FIGHT.loose;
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
    case "creepByGuests":
      return fright(n * (1 + GUESTS) * TICKS);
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
      says: `${makersOf(["guest"], { one: "makes", many: "make" })} it a guest. In the cage it counts one more head.`,
      // Raised by Plus One and by a run-in on Everybody Back In's Fright under Name Tags (each in a card's play); it goes
      // only with the thing, into its cell. Taken away, its cell holds fewer heads, so the fight pays less prize money as
      // it closes on that door, and a dare on its heads may be lost.
      claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "pays", when: "turn-end" }] },
      mechanic: "the cage",
    },
  ];
}

// ---- the trophies ----------------------------------------------------------------------------------------------------

/** The names of the pack's cards whose power is the run-in chain (Everybody Back In's `echo`), as a list a person says. */
function chainCards(game: Game): string {
  const names = Object.values(game.content.cards)
    .filter((d) => d.type !== "junk" && [d.base, d.upgraded].some((f) => cageOps(f.effect).some((o) => o.ev === "echo")))
    .map((d) => d.name);
  return names.length === 0 ? "another's run-in" : names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]!}`;
}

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
    text: () => `A Special Guest pushes ${asHard(T.velvetRope)} in the cage.`,
    // The bars a guest no longer needs, for the guests a fight takes.
    worth: (game) => BAR * meanPush(game) * (1 - T.velvetRope / 100) * GUESTS,
  },
  name_tags: {
    text: (game) => `A thing frightened into the cage by ${chainCards(game)} becomes a Special Guest.`,
    // One more head in its cell for each thing the chain runs in, in the share of decks that hold the chain.
    worth: (game) => moneyWorth(game) * moreHeads(CELL, 1) * FIGHT.reader,
  },
  collector_shelf: {
    text: () => `Each Special Guest counts as ${numberWord(T.shelf)} more heads in the cage, not one.`,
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
    blockByHeads: "heads in the cage",
    hypeByHeads: "heads in the cage",
    barsByHeads: "heads in the cage",
    barsOnRun: "the push of each runner",
    scareByHeads: "heads in the cage",
    passOn: "its Fright",
    passBoth: "its Fright",
    scareByLoose: "loose things",
    scareByGuests: "Special Guests",
    creepByGuests: "Special Guests",
    scareByShut: "heads in the cage",
  } satisfies Partial<Record<PoolCardEv, ScalesCount>>,
  // Dinner Gong's floor of Fright, and the loose things it has just named.
  joins: (ev, k, _q, last) => (ev === "runAll" && last.ev === "scareLoose" ? `${last.text}. ${runsAt("Each", k)}` : null),
  line,
  counts,
  value,
  // Help Me Out down, in its card's words, as the screen says the probe's powers.
  shown: (s, _ctx, say) => {
    const on = s.fam?.crowd?.onRun ?? 0;
    return { fight: on > 0 ? [say("barsOnRun", on)] : [], turn: [] };
  },
  // Special Guest, for the thing's chip and Never Seen This Before's list (TT-0.4).
  marks: { names: [GUEST], on: (s, th) => (guestsOf(s, th.uid) > 0 ? [GUEST] : []) },
  at: {
    turnStart: ({ s }) => closeChain(s),
    turnEnd: ({ s }) => closeChain(s),
    aim: ({ s }) => closeChain(s),
    beforeLoud: ({ s }) => closeChain(s),
    played: ({ s }) => {
      closeChain(s);
      if (s.fam?.crowd !== undefined) s.fam.crowd.shutIn = 0;
    },
    // Name Tags: Fright landing while the chain is open, with Everybody Back In down, is the chain's.
    frightened: ({ s, ctx, th }) => {
      if (!ctx.r.name_tags || s.powers.echo <= 0) return;
      const ch = s.fam?.crowd?.chain;
      if (ch !== undefined && ch.open && !ch.hit.includes(th.uid)) ch.hit.push(th.uid);
    },
    ran: ({ s, port, ctx, kit, th }) => {
      if (ctx.r.name_tags) {
        const st = stateOf(s);
        if (st.chain.open && st.chain.hit.includes(th.uid)) {
          makeGuest(st, th.uid);
          port.emit("crowd:tagged", perGuest(ctx), th.uid);
        }
        if (s.powers.echo > 0) st.chain.open = true;
      }
      // Help Me Out: the runner puts up its share of its push, named where it puts them up (T5 r7, looker-screen S3).
      const on = s.fam?.crowd?.onRun ?? 0;
      if (on <= 0) return;
      const x = Math.floor((kit.pushOf(th) * on) / 100);
      if (x <= 0) return;
      s.bars += x;
      port.emit("crowd:helped", x, th.uid);
    },
    push: ({ s, ctx, th, push, told }) => pushIn(push, guestsOf(s, th.uid), ctx, told),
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
