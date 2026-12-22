// The Build: bars kept past a door, then spent (A3 r1 synthesis 5.8 and 9.12, as its fixer amended them: F2, F5, F7;
// the run's results/A3/r1/p1/contract.md; the cards round of 2026-12-22). P-build's file: the family's words, their acts,
// words, worth and what they grow with, the state they keep, and the points of the cage's rules they act at.
//
// - `spareTurn` (Measure Twice): this turn, a door that shuts takes only the bars it needs (`barsLeft`), as Scaffolding
//   does for the fight. A held door has used every bar. `spareHalf` n: it leaves n percent of the bars it did need too,
//   a held door's among them.
// - `scaffoldMore` n (Scaffolding's better face, on the probe's `scaffold`): every door puts up n more (`doorBars`).
// - `cheapHold` n (Brace Yourself): this turn, holding the door costs n health a bar short (`holdPrice`), the lowest n of
//   the turn. It sets the cage's own price a bar and leaves what a trophy does to it standing: Clown Car's twice is
//   twice n. `halfHold` n: 1 health for every n bars short.
// - `releaseOne` (Not You; the fixer's F7): the thing in the cage that pushes least, the first in on a tie, goes back
//   out at half its nerve, its panic gone. It is not Cornered and its escapes do not rise; it is no burst, so no trophy
//   that hears a burst hears it. The card's own Loud step finds it at half its nerve, so it stays out until a card
//   frightens it to its nerve (promise 3). On an empty cage nothing goes out. `releaseNear` n: it goes out n short.
//   `barsByOut` n: n bars for each point it pushed as it went.
// - `blockToBars` n (Carry the Set; F2): n percent of his Block, rounded down, comes off and goes up as bars, so the
//   defense it turns into bars no longer guards (LN141).
// - `brawl` (Cage Match, 2026-12-22): the two things in the cage that push hardest fight, the first in on a tie. The
//   weaker one's push comes off both for the turn, panic and all, and he gains that much Block. `brawlOn`: again until
//   only one still pushes, or none does. What it took off is the `push` point's, after every other family's.
// - `drawByCells` n (Check the Locks): a card, and n more for each cell shut this fight; `barsByDrew` n: n bars for each
//   card that drew. `barsByCaught` n (Tally Marks): a bar for every n things shut in this run, this fight's among them;
//   `barsByCaughtAgain` n: as many again for each cell shut this fight.
// - `barsUp` n (Deluxe Cage, a power; F4: copies add): every card that puts up bars puts up n percent more, rounded
//   down. Where a card's bars go up is rules.ts `addBars`, which folds a card's bars through the `barsPut` point.
// - `holdNow` (Final Round; synthesis 9.12): the door shuts now on everything in the cage, held at the door's price for
//   each bar short (`holdPrice`, so Spare Key, Brace Yourself and the trophies' prices hold), or at n where n is above 0
//   and lower, a door in the middle of the turn the dare judges (LN248). Refused on an empty cage and when the price would end the run (promise 6), as A
//   Hundred Days is: `holdNowRefusal` is the refusal, which index.ts `canPlay` reads (the family's `refuse`); the word
//   itself does nothing then and says why.
//
//
// This file imports the cage's rules (rules.ts) and the registry (ops/index.ts), each of which loads this file: it
// calls what it imports only inside a function, never as it loads (ops/family.ts).

import type { CountDef, EncSim } from "../../../../../packages/core/src/index.ts";
import { faceOf } from "../../../../../packages/core/src/index.ts";
import type { CagePort, CageState, CardInfo, PoolCardEv, RuleCtx, ThingView } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { cageOps } from "../data.ts";
import { canHold, holdPrice, short } from "../rules.ts";
import { CAGE_POOL, CAGE_TUNING } from "../tuning.ts";
import type { CardFight } from "../value.ts";
import type { Said } from "../words.ts";
import type { Family, Points, RuleKit, WordAct, WordNow } from "./family.ts";
import { acts, at, famOf } from "./index.ts";

/** The family's fight state (`CageState.fam.build`): what this turn's cards set, and what stays for the fight. */
export type BuildState = {
  /** Measure Twice played this turn (0: none): a door that shuts this turn takes only the bars it needs. */
  spare: number;
  /** The share of the bars it needs that a door leaves up this turn, in percent (0: none; Measure Twice's better face). */
  half: number;
  /** The lowest held-door price a bar short set this turn (0: none); a half where it is 1 health for every 2 bars. */
  cheap: number;
  /** What a fight in the cage took off each thing's push this turn, by uid (Cage Match). */
  off: Record<string, number>;
  /** The cards the card being played drew for `barsByDrew`. */
  drew: number;
  /** What the thing the card being played let out pushed as it went, for `barsByOut`; 0 where none went. */
  out: number;
  /** Deluxe Cage's percent down for the fight, every copy's added. */
  up: number;
  /** Scaffolding's better copies down, and the bars they put up at each door. */
  more: { copies: number; bars: number };
  /** The things shut in this run before this fight. */
  caught: number;
};

const fresh = (): BuildState => ({ spare: 0, half: 0, cheap: 0, off: {}, drew: 0, out: 0, up: 0, more: { copies: 0, bars: 0 }, caught: 0 });

const stateOf = (s: CageState): BuildState => famOf(s, "build");

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

/** The things shut in this run: every cell's of the fights before, and this fight's, with those a burned cell let back in (`CageState.opened`): each counts once. */
export const caughtInRun = (s: CageState): number => stateOf(s).caught + thingsIn(s.cells) + (s.opened?.length ?? 0);
/** Tally Marks' bars: one for every `every` of the things shut in this run, and its better face's as many again for each cell shut this fight. */
const tally = (caught: number, every: number, again: number): number => (every > 0 ? Math.floor(caught / every) * (1 + again) : 0);
const thingsIn = (cells: readonly { readonly kinds: readonly string[] }[]): number => cells.reduce((n, c) => n + c.kinds.length, 0);

/**
 * The bars Scaffolding puts up as a door shuts (rules.ts `door`): a plain copy's for each other copy down (B5), a better
 * copy's always.
 */
export function doorBars(s: CageState): number {
  const { copies, bars } = stateOf(s).more;
  const plain = s.powers.scaffold - copies;
  return bars + CAGE_POOL.scaffoldBars * Math.max(0, copies > 0 ? plain : plain - 1);
}

/** A share of a whole as the card says it before its noun ("half your Block", "all your Block"). */
function shareBefore(n: number, noun: string): string {
  switch (n) {
    case 25:
      return `a quarter of ${noun}`;
    case 50:
      return `half ${noun}`;
    case 75:
      return `three quarters of ${noun}`;
    case 100:
      return `all ${noun}`;
    default:
      return `${n}% of ${noun}`;
  }
}

/** How much more a lift puts up ("half again as many", "twice as many"). */
function liftWords(n: number): string {
  switch (n) {
    case 50:
      return "half again as many";
    case 100:
      return "twice as many";
    default:
      return `${n}% more`;
  }
}

// ---- the acts ---------------------------------------------------------------------------------------------------------

/** Not You's thing (F7): the thing in the cage that pushes least, the first in on a tie; null on an empty cage. */
export function pickRelease(kit: Pick<RuleKit, "caged" | "pushOf">): number | null {
  let best: { readonly uid: number; readonly push: number } | null = null;
  for (const th of kit.caged()) {
    const push = kit.pushOf(th);
    if (best === null || push < best.push) best = { uid: th.uid, push };
  }
  return best === null ? null : best.uid;
}

/** The share of its nerve Not You lets a thing out at (F7: half), its words' "half its nerve". */
const RELEASE_PCT = 50;

/** The bars Rattle the Bars does not count (2026-12-22): about what the first deck has up, so the card pays a deck of bars. */
const LOUD_PAST = 10;

/** The least pusher goes back out with `left` of its nerve left, its panic gone. */
function release(w: WordAct, ev: "build:released" | "build:releasedNear", left: (nerve: number) => number): void {
  const uid = pickRelease(w.kit);
  stateOf(w.s).out = 0;
  if (uid === null) return w.port.emit("build:noneOut", 0);
  const th = w.kit.caged().find((x) => x.uid === uid)!;
  stateOf(w.s).out = w.kit.pushOf(th);
  w.s.inCage = w.s.inCage.filter((u) => u !== uid);
  delete w.s.panic[key(uid)];
  w.port.restoreNerve(uid, left(th.nerve));
  w.port.emit(ev, ev === "build:released" ? 1 : w.n, uid);
}

function blockToBars(w: WordAct): void {
  const x = pct(w.port.blockNow(), w.n);
  if (x <= 0) return w.port.emit("build:noBlock", 0);
  const took = w.port.loseBlock(x);
  w.port.emit("build:blockToBars", took);
  w.kit.addBars(took);
}

/** What each fight took: the two things and the push that came off both. */
type Bout = { readonly two: readonly [ThingView, ThingView]; readonly off: number };

/**
 * Cage Match, fought on the state: one fight, or one after another until only one still pushes; each leaves one fewer that
 * does. Who fights next is the two that push hardest, the harder first, and on a tie the ones that ran in first.
 */
function fightOut(s: CageState, kit: Pick<RuleKit, "caged" | "pushOf">, on: boolean): Bout[] {
  const { off } = stateOf(s);
  const out: Bout[] = [];
  do {
    const up = kit.caged().map((th) => ({ th, push: kit.pushOf(th) })).filter((x) => x.push > 0);
    up.sort((a, b) => b.push - a.push);
    const [a, b] = up;
    if (a === undefined || b === undefined) break;
    for (const { th } of [a, b]) off[key(th.uid)] = (off[key(th.uid)] ?? 0) + b.push;
    out.push({ two: [a.th, b.th], off: b.push });
  } while (on);
  return out;
}

/** The fights Cage Match would make now, the state left as it is: its card's number and the page's marks read them. */
export function boutsNow(s: CageState, kit: Pick<RuleKit, "caged" | "pushOf">, on: boolean): readonly Bout[] {
  const st = stateOf(s);
  const was = st.off;
  st.off = { ...was };
  try {
    return fightOut(s, kit, on);
  } finally {
    st.off = was;
  }
}

function brawl(w: WordAct, on: boolean): void {
  const bouts = fightOut(w.s, w.kit, on);
  if (bouts.length === 0) return w.port.emit("build:noBrawl", w.kit.caged().length);
  for (const { two, off } of bouts) {
    for (const th of two) w.port.emit("build:brawl", off, th.uid);
    w.port.block(off);
  }
}

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight, cells, shut }: WordNow): number | null {
  if (ev === "barsByCaught" || ev === "barsByCaughtAgain") {
    // In a fight what its play reads, the things let back out of a cell among them.
    const caught = fight === null ? thingsIn(cells) : caughtInRun(fight.s);
    return tally(caught, n, ev === "barsByCaught" ? 0 : shut);
  }
  if (fight === null) return null;
  const { s, port, ctx, kit } = fight;
  switch (ev) {
    case "blockToBars":
      return pct(port.blockNow(), n);
    case "brawl":
    case "brawlOn":
      return boutsNow(s, kit, ev === "brawlOn").reduce((sum, b) => sum + b.off, 0);
    case "drawByCells":
      return 1 + n * s.cells.length;
    case "barsByDrew":
      return n * stateOf(s).drew;
    case "barsByOut":
      return n * stateOf(s).out;
    // The health a door held now would cost: none where the bars hold, or the cage is empty.
    case "holdNow":
      return s.inCage.length === 0 || kit.short() === 0 ? 0 : holdingAt(s, n, () => holdPrice(s, port, ctx));
    case "loudByBars":
      return n * s.bars;
    case "loudByBarsPast":
      return n * Math.max(0, s.bars - LOUD_PAST);
    default:
      return null;
  }
}

/**
 * Why Final Round cannot be played now, or null where it can (synthesis 9.12, promise 6): an empty cage shuts nothing,
 * and a short door is held only where holding it is offered (the door held under the tuning, at a price that leaves him
 * alive). index.ts `canPlay` reads it once the integrator wires it; the word says the same where it is played.
 */
export function holdNowRefusal(s: CageState, port: CagePort, ctx: RuleCtx, n = 0): string | null {
  if (s.inCage.length === 0) return "the cage is empty: there is no door to shut";
  if (short(s, port, ctx) === 0) return null;
  if (ctx.t.door !== "held") return "the bars are short, and the door cannot be held in this fight";
  return holdingAt(s, n, () => canHold(s, port, ctx)) ? null : "the bars are short, and holding the door would cost the last of your health";
}

/** What `f` reads while a bar short costs `n` health at most (0: the door's own price). */
function holdingAt<T>(s: CageState, n: number, f: () => T): T {
  const st = stateOf(s);
  const was = st.cheap;
  if (n > 0) st.cheap = lowest(was, n);
  try {
    return f();
  } finally {
    st.cheap = was;
  }
}

/** The lower of two prices a bar, 0 being none set. */
const lowest = (a: number, b: number): number => (a === 0 ? b : Math.min(a, b));

function holdNow(w: WordAct): void {
  const who = w.kit.caged().map((th) => th.uid);
  if (who.length === 0) return w.kit.idle("shutEmpty");
  if (w.kit.short() === 0) {
    w.kit.door(who, { held: false, mid: true });
    return;
  }
  if (!holdingAt(w.s, w.n, () => canHold(w.s, w.port, w.ctx))) return w.port.emit("build:holdOff", w.ctx.t.door === "held" ? 1 : 0);
  // As the turn's end holds a door (rules.ts `endOfTurn`): the price, told once, then the door, then the families' `held`.
  const paid = holdingAt(w.s, w.n, () => holdPrice(w.s, w.port, w.ctx));
  if (w.ctx.r.spare_key) w.port.emit("spareKey", w.ctx.t.spareKey);
  w.port.emit("held", paid);
  w.port.hurt(paid);
  w.kit.door(who, { held: true, mid: true });
  if (acts("held")) at.held({ s: w.s, port: w.port, ctx: w.ctx, kit: w.kit, paid });
}

function apply(ev: PoolCardEv, w: WordAct): void {
  const st = stateOf(w.s);
  switch (ev) {
    case "spareTurn":
      st.spare += 1;
      w.port.emit("build:spare", 0);
      return;
    case "spareHalf":
      st.half = Math.max(st.half, w.n);
      w.port.emit("build:half", st.half);
      return;
    case "scaffoldMore":
      st.more.copies += 1;
      st.more.bars += w.n;
      return;
    case "cheapHold":
      if (w.n <= 0) return;
      st.cheap = lowest(st.cheap, w.n);
      w.port.emit("build:cheap", w.n);
      return;
    case "halfHold":
      if (w.n <= 0) return;
      st.cheap = lowest(st.cheap, 1 / w.n);
      w.port.emit("build:halfHold", w.n);
      return;
    case "releaseOne":
      return release(w, "build:released", (nerve) => nerve - pct(nerve, RELEASE_PCT));
    case "releaseNear":
      return release(w, "build:releasedNear", (nerve) => Math.min(nerve, w.n));
    case "blockToBars":
      return blockToBars(w);
    case "brawl":
      return brawl(w, false);
    case "brawlOn":
      return brawl(w, true);
    case "drawByCells": {
      const before = w.s.drawn;
      w.kit.draw(1 + w.n * w.s.cells.length);
      st.drew = w.s.drawn - before;
      return;
    }
    case "barsByDrew":
      return w.kit.addBars(w.n * st.drew);
    case "barsByOut":
      return w.kit.addBars(w.n * st.out);
    case "barsByCaught":
      return w.kit.addBars(tally(caughtInRun(w.s), w.n, 0));
    case "barsByCaughtAgain":
      return w.kit.addBars(tally(caughtInRun(w.s), w.n, w.s.cells.length));
    case "barsUp":
      st.up += w.n;
      w.port.emit("power", w.n);
      return;
    case "holdNow":
      return holdNow(w);
    case "loudByBars":
    case "loudByBarsPast":
      w.s.loudAs = Math.max(w.s.loudAs ?? 0, w.n * Math.max(0, w.s.bars - (ev === "loudByBarsPast" ? LOUD_PAST : 0)));
      return;
    default:
      throw new Error(`the Build has no word ${ev}`);
  }
}

// ---- Deluxe Cage's lift ---------------------------------------------------------------------------------------------

/**
 * Deluxe Cage (`barsUp`): the bars a card that puts up `n` bars puts up, its percent more rounded down. The `barsPut`
 * point of rules.ts `addBars`, for a port made for a card (`card` not null).
 */
export function barsPut(p: { readonly s: CageState; readonly card: CardInfo | null; readonly n: number }): number {
  if (p.card === null || p.n <= 0) return p.n;
  const up = stateOf(p.s).up;
  return up <= 0 ? p.n : p.n + pct(p.n, up);
}

// ---- the points -------------------------------------------------------------------------------------------------------

const points: Points = {
  init: ({ s, block }) => {
    stateOf(s).caught = thingsIn(block);
  },
  turnStart: ({ s }) => {
    const st = stateOf(s);
    st.spare = 0;
    st.half = 0;
    st.cheap = 0;
    st.off = {};
  },
  // A door that keeps its surplus keeps all of it, and with Measure Twice's better face a share of what it did need too.
  barsLeft: ({ s, held, push, before, left }) => {
    const st = stateOf(s);
    const spare = Math.max(0, before - push);
    if (st.half > 0) return Math.max(left, spare + pct(before - spare, st.half));
    return st.spare > 0 && !held ? Math.max(left, spare) : left;
  },
  // Rounded down, as every "for every" of the cage's is; the hair is for a price that is a third.
  holdPrice: ({ s, ctx, price }) => {
    const cheap = stateOf(s).cheap;
    const perBar = ctx.r.spare_key ? ctx.t.spareKey : ctx.t.doorPrice;
    return cheap > 0 && cheap < perBar ? Math.floor((price * cheap) / perBar + 1e-9) : price;
  },
  barsPut: ({ s, card, n }) => barsPut({ s, card, n }),
  // May fall under 0 here: a family after this one may add to a push, and rules.ts `pushOf` stops the sum at 0.
  push: ({ s, th, push }) => push - (s.fam?.build?.off[key(th.uid)] ?? 0),
};

// ---- the words --------------------------------------------------------------------------------------------------------

function text(ev: PoolCardEv, k: number, q: (noun: (n: number) => string) => string, who: string, said: Said): string {
  const num = q(() => "");
  switch (ev) {
    case "spareTurn":
      return "this turn, a shut door takes only the bars it needs";
    case "cheapHold":
      return `this turn, holding the door costs ${num} health for each bar short`;
    case "spareHalf":
      return k === 50 ? "this turn, a shut door takes only half the bars it needs, rounded up" : `this turn, a shut door leaves up every bar it did not need, and ${k}% of those it did, rounded down`;
    // On a face it is said in `scaffold`'s sentence (words.ts).
    case "scaffoldMore":
      return `a shut door puts up ${q((m) => (m === 1 ? "more bar" : "more bars"))}`;
    case "halfHold":
      return `this turn, holding the door costs 1 health for every ${num} bars short`;
    case "releaseOne":
      return "the cage's weakest pusher gets out at half its nerve";
    case "releaseNear":
      return `the cage's weakest pusher gets out ${num} short of its nerve`;
    case "brawl":
      return `the two hardest pushers fight: take the weaker's push off both as your ${said.block}`;
    case "brawlOn":
      return `${text("brawl", k, q, who, said)}. Again while two push`;
    case "drawByCells":
      return `draw a card, and ${num} more for each cell shut this fight`;
    case "barsByOut":
      return `put up ${k === 1 ? "as many bars" : `${num} times as many bars`} as it pushed`;
    case "barsByDrew":
      return `put up ${q((m) => (m === 1 ? "bar" : "bars"))} for each card this draws`;
    case "barsByCaught":
      return `put up a bar for every ${num} things shut in this run`;
    case "barsByCaughtAgain":
      return `put up a bar for every ${num} things shut in this run. Count them again for each cell shut this fight`;
    case "blockToBars":
      return `turn ${shareBefore(k, "your Block")} into bars`;
    case "barsUp":
      return `this fight, every card that puts up bars puts up ${liftWords(k)}`;
    // A3 r2 (judge-true-text, minor): the number, as Brace Yourself and Spare Key print theirs.
    case "holdNow":
      return `shut the door now. If the bars are short, you hold it and lose ${k > 0 ? k : said.doorPrice} health for each bar short`;
    // The face's last sentence, its Loud's (words.ts `clausesOf`).
    case "loudByBars":
    case "loudByBarsPast":
      return `Loud ${num} for each bar up${ev === "loudByBarsPast" ? ` past ${LOUD_PAST}` : ""}`;
    default:
      return ev;
  }
}

function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "A thing";
  switch (ev) {
    case "build:spare":
      return "This turn, a shut door takes only the bars it needs.";
    case "build:cheap":
      return `This turn, holding the door costs ${n} health for each bar short.`;
    case "build:half":
      return `This turn, a shut door leaves up every bar it did not need, and ${n === 50 ? "half" : `${n}%`} of those it did.`;
    case "build:halfHold":
      return `This turn, holding the door costs 1 health for every ${n} bars short.`;
    case "build:brawl":
      return `${it} fights in the cage: it pushes ${n} less this turn.`;
    case "build:noBrawl":
      return n === 0 ? "The cage is empty, so nobody fights." : "Nothing in the cage has anyone to fight.";
    case "build:releasedNear":
      return `${it} goes back out of the cage ${n} short of its nerve.`;
    case "build:released":
      return `${it} goes back out of the cage at half its nerve.`;
    case "build:noneOut":
      return "The cage is empty, so nothing goes back out.";
    case "build:noBlock":
      return "You have no Block to turn into bars.";
    case "build:blockToBars":
      return `${n} of your Block becomes bars.`;
    case "build:holdOff":
      return n === 1 ? "Holding the door would cost the last of your health, so it stays open." : "The door cannot be held in this fight, so it stays open.";
    default:
      return null;
  }
}

// ---- the worth --------------------------------------------------------------------------------------------------------

/**
 * The fight a Build word's worth is sized on, beside the pack's own (value.ts `CardFight`): a thing's hit and the Block a
 * hand makes (the starter's Duck), the share of turns the cage is short as the door comes (value.ts `A_FIGHT`'s holds
 * and bursts over its doors), and the chance bars left standing hold a later door (value.ts `LATER`). `two` the share of
 * cages with two in them or more, `again` a third in some of those; `cells` the cells shut by the middle of a fight, and
 * `caught` the things a run has shut in by the middle of it (counted: 19, 39 and 65 before the three bosses).
 */
const FIGHT = { loose: 1.5, hit: 5, handBlock: 5, shortShare: 0.4, later: 0.5, turnsLeft: 2, two: 0.35, again: 1.3, cells: 1, caught: 30 } as const;

/**
 * A bar and a point of a thing's nerve at the leaf's price (value.ts `BAR`, `FOE_HP`). Not imported: value.ts loads the
 * port and the words, which read the rules as they load, and the rules load this file.
 */
const BAR = 0.6;
const FOE_HP = 0.6;
const BLOCK = 0.6;
/** A card drawn, in Fright (value.ts `A_FIGHT.card`). */
const CARD = 5;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const bars = (x: number): number => BAR * Math.min(x, 2 * k.push);
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  const price = CAGE_TUNING.doorPrice;
  switch (ev) {
    // The bars a door this turn would take past its push, standing for a later door.
    case "spareTurn":
      return BAR * FIGHT.later * Math.max(0, 2 * k.bars - k.push);
    // A held door this turn at n a bar in place of the door's price, on the turns the cage is short.
    case "cheapHold":
      return Math.max(0, price - n) * Math.ceil(k.push) * FIGHT.shortShare;
    // As the plain one, and half the bars its push took.
    case "spareHalf":
      return BAR * FIGHT.later * (Math.max(0, 2 * k.bars - k.push) + (k.push * n) / 100);
    case "scaffoldMore":
      return BAR * n * FIGHT.turnsLeft;
    case "halfHold":
      return n > 0 ? (price - 1 / n) * Math.ceil(k.push) * FIGHT.shortShare : 0;
    // A short cage's least pusher out, so the door shuts on the rest: the bars its push would have cost, at the price.
    case "releaseOne":
      return k.caged * FIGHT.shortShare * k.push * price;
    // And back in at a whisper: its hit gone for good where the next noise lands.
    case "releaseNear":
      return k.caged * (FIGHT.shortShare * k.push * price + FIGHT.hit * FIGHT.later);
    // Block a hand makes, turned into bars; half of it was guarding nothing.
    case "blockToBars":
      return bars((FIGHT.handBlock * n) / 100) - ((FIGHT.handBlock * n) / 100) * 0.5;
    // Two in one cage, the share of turns a cage holds two: the weaker push off both, and as much Block.
    case "brawl":
      return FIGHT.two * k.push * (2 * BAR + BLOCK);
    case "brawlOn":
      return FIGHT.two * k.push * (2 * BAR + BLOCK) * FIGHT.again;
    // A card, and the cells of a fight half done.
    case "drawByCells":
      return (1 + n * FIGHT.cells) * CARD * FOE_HP;
    // On the turns the cage is short, what comes out of it stands beside it as bars.
    case "barsByOut":
      return k.caged * FIGHT.shortShare * bars(n * k.push);
    case "barsByDrew":
      return bars(n * (1 + FIGHT.cells));
    case "barsByCaught":
      return bars(tally(FIGHT.caught, n, 0));
    case "barsByCaughtAgain":
      return bars(tally(FIGHT.caught, n, FIGHT.cells));
    // Every bars card for the turns left: a hand's bars, its percent more.
    case "barsUp":
      return bars(((2 * k.bars * n) / 100) * FIGHT.turnsLeft);
    // A door now, before the rest of the hand panics the cage, held on a short cage at the door's price.
    case "holdNow":
      return k.caged * (BAR * k.loudAfter + FIGHT.hit - FIGHT.shortShare * k.push * (n > 0 ? Math.min(n, price) : price));
    // Its Fright on what is loose, less the panic it puts on the cage (value.ts prices `loud` so).
    case "loudByBars":
    case "loudByBarsPast":
      return n * Math.max(0, k.bars - (ev === "loudByBarsPast" ? LOUD_PAST : 0)) * (FOE_HP * FIGHT.loose - BAR * k.caged);
    default:
      return 0;
  }
}

/** Deluxe Cage down at a leaf (value.ts `cageValue`): a hand's bars from the deck, its percent more, while anything is loose. */
function value(es: EncSim, s: CageState): number {
  const up = stateOf(s).up;
  if (up <= 0 || es.enc.enemies.length === 0) return 0;
  const p = es.enc.piles;
  const uids = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
  if (uids.length === 0) return 0;
  const put = uids.reduce((sum, uid) => {
    const face = faceOf(es.game, es.run, uid);
    return sum + (face === null ? 0 : cageOps(face.effect).reduce((n, o) => n + (o.ev === "bars" && Number.isFinite(o.n) ? o.n : 0), 0));
  }, 0);
  const share = Math.min(1, es.game.content.tuning.draw / uids.length);
  return BAR * pct(put * share, up);
}

const grows: Family["grows"] = {
  brawl: "the push in the cage",
  brawlOn: "the push in the cage",
  drawByCells: "cells shut this fight",
  barsByDrew: "cells shut this fight",
  barsByCaught: "things shut in this run",
  loudByBars: "your bars",
  loudByBarsPast: "your bars",
  barsByCaughtAgain: ["things shut in this run", "cells shut this fight"],
  blockToBars: "your Block",
  barsUp: "cards that put up bars",
};

export const build: Family = {
  id: "build",
  part: "P-build",
  words: POOL_WORDS.build,
  fresh,
  apply,
  text: (ev, k, q, who, said) => text(ev, k, q, who, said),
  joins: (ev, k, q, last) => (ev === "barsByOut" && last.ev === "bars" ? `${last.text}, and ${k === 1 ? "as many" : `${q(() => "")} times as many`} more as it pushed` : null),
  worth,
  now,
  grows,
  line,
  counts: (): readonly CountDef[] => [],
  value: (es, s) => value(es, s),
  at: points,
  trophies: {},
  refuse: (ev, { s, port, ctx, n }) => (ev === "holdNow" ? holdNowRefusal(s, port, ctx, n) : null),
  shown: (s, _ctx, say) => {
    const st = s.fam?.build;
    if (st === undefined) return { fight: [], turn: [] };
    return { fight: st.up > 0 ? [say("barsUp", st.up)] : [], turn: [...(st.half > 0 ? [say("spareHalf", st.half)] : st.spare > 0 ? [say("spareTurn", 1)] : []), ...(st.cheap <= 0 ? [] : [st.cheap < 1 ? say("halfHold", Math.round(1 / st.cheap)) : say("cheapHold", st.cheap)])] };
  },
};
