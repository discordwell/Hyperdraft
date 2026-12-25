// The Build: bars kept past a door, then spent (A3 r1 synthesis 5.8 and 9.12, as its fixer amended them: F2, F5, F7;
// the run's results/A3/r1/p1/contract.md; the cards round of 2026-12-22). P-build's file: the family's words, their acts,
// words, worth and what they grow with, the state they keep, and the points of the cage's rules they act at.
//
// - `spareTurn` (No Bar Wasted): this turn, a door that shuts takes only the bars it needs (`barsLeft`), as Scaffolding
//   does for the fight. A held door has used every bar. `spareHalf` n: it leaves n percent of the bars it did need too,
//   a held door's among them.
// - `cheapHold` n (Brace Yourself): this turn, holding the door costs n health a bar short (`holdPrice`), the lowest n of
//   the turn. It sets the cage's own price a bar and leaves what a trophy does to it standing: Clown Car's twice is
//   twice n. `halfHold` n: 1 health for every n bars short.
// - `releaseOne` (Not You; the fixer's F7): the thing in the cage that pushes least, the first in on a tie, goes back
//   out at half its nerve, its panic gone. It is not Cornered and its escapes do not rise; it is no burst, so no trophy
//   that hears a burst hears it. The card's own Loud step finds it at half its nerve, so it stays out until a card
//   frightens it to its nerve (promise 3). On an empty cage nothing goes out. `releaseNear` n: it goes out n short.
//   `barsByOut` n: n bars for each point it pushed as it went.
// - `blockToBars` n (Barricade; F2): n percent of his Block, rounded down, comes off and goes up as bars, so the
//   defense it turns into bars no longer guards (LN141).
// - `brawl` (Cage Match, 2026-12-22): the two things in the cage that push hardest fight, the first in on a tie. The
//   weaker one's push comes off both for the turn, panic and all. What it took off is the `push` point's, after every other family's.
// - `drawByCells` n (Check the Locks): a card, and n more for each cell shut this fight; `barsByDrew` n: n bars for each
//   card that drew. `barsByCaught` n (Tally Marks): a bar for every n things shut in this run, this fight's among them;
//   `barsByCaughtAgain` n: as many again for each cell shut this fight.
// - `barsUp` n (Deluxe Cage, a power; F4: copies add): every card that puts up bars puts up n percent more, rounded
//   down. Where a card's bars go up is rules.ts `addBars`, which folds a card's bars through the `barsPut` point.
// - `holdNow` (Force It Shut; synthesis 9.12): the door shuts now on everything in the cage, held at the door's price for
//   each bar short (`holdPrice`, so Doorstop, Brace Yourself and the trophies' prices hold), or at 1 health for
//   every n bars short where n is above 0 and that is lower, a door in the middle of the turn the dare judges (LN248). Refused on an empty cage and when the price would end the run (promise 6), as A
//   Hundred Days is: `holdNowRefusal` is the refusal, which index.ts `canPlay` reads (the family's `refuse`); the word
//   itself does nothing then and says why.
// - `tug` n (Tug of War, 2026-12-24): this turn, n percent of the push of every loose thing counts as bars at the door. It is
//   no bar that stands: rules.ts `pullOf` reads it, and with it every number of the door's.
// - `ajar` (Foot in the Door, 2026-12-24): this turn's door shuts on nobody while the bars hold (rules.ts `endOfTurn`): who is
//   in the cage waits there, makes no move, and every bar stays up. A short cage bursts as ever, and a door he holds shuts for
//   its price, his foot out of it. Nothing else shuts it this turn: `shutNow` shuts nothing, `holdNow` is refused, and the
//   Night Guard keeps his hand off it. Refused in a room one hand long, which has no next turn. `barsNextByHeads` n: as the next turn starts,
//   n bars for each head still in there.
// - `jam`, `jamLeast` (Traffic Jam, 2026-12-24): this turn, the cage pushes with its hardest push alone, or with its weakest
//   (rules.ts `cagePush`); with both down, the weakest.
//
// This file imports the cage's rules (rules.ts) and the registry (ops/index.ts), each of which loads this file: it
// calls what it imports only inside a function, never as it loads (ops/family.ts).

import type { CountDef, EncSim } from "../../../../../packages/core/src/index.ts";
import { faceOf } from "../../../../../packages/core/src/index.ts";
import type { CagePort, CageState, CardInfo, PoolCardEv, RuleCtx, ThingView } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { cageOps } from "../data.ts";
import { NOBODY_TO_SHUT, cagePush, headsIn, holdPrice, holdRefused, loose, pullOf, short, shutsOn } from "../rules.ts";
import { CAGE_POOL, CAGE_TUNING } from "../tuning.ts";
import type { CardFight } from "../value.ts";
import type { Said } from "../words.ts";
import type { Family, Points, RuleKit, WordAct, WordNow } from "./family.ts";
import { acts, at, famOf } from "./index.ts";

/** The family's fight state (`CageState.fam.build`): what this turn's cards set, and what stays for the fight. */
export type BuildState = {
  /** No Bar Wasted played this turn (0: none): a door that shuts this turn takes only the bars it needs. */
  spare: number;
  /** The share of the bars it needs that a door leaves up this turn, in percent (0: none; No Bar Wasted's better face). */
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
  /** The things shut in this run before this fight. */
  caught: number;
  /** Tug of War: the percent of the push of what is loose that counts as bars this turn, every copy's added; absent for none. */
  tug?: number;
  /** Foot in the Door: this turn's door stays open where the bars hold; absent for none. */
  ajar?: true;
  /** The bars each head that waits in the cage puts up as the next turn starts, every copy's added; absent for none. */
  waits?: number;
  /** Traffic Jam: the one push of the cage that counts this turn, the hardest or the weakest; absent for all of them. */
  jam?: "most" | "least";
};

const fresh = (): BuildState => ({ spare: 0, half: 0, cheap: 0, off: {}, drew: 0, out: 0, up: 0, caught: 0 });

const stateOf = (s: CageState): BuildState => famOf(s, "build");

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

/** The things shut in this run: every cell's of the fights before, and this fight's, with those a burned cell let back in (`CageState.opened`): each counts once. */
export const caughtInRun = (s: CageState): number => stateOf(s).caught + thingsIn(s.cells) + (s.opened?.length ?? 0);
/** Tally Marks' bars: one for every `every` of the things shut in this run, and its better face's as many again for each cell shut this fight. */
const tally = (caught: number, every: number, again: number): number => (every > 0 ? Math.floor(caught / every) * (1 + again) : 0);
const thingsIn = (cells: readonly { readonly kinds: readonly string[] }[]): number => cells.reduce((n, c) => n + c.kinds.length, 0);

/** The percent of the push of what is loose that counts as bars this turn (Tug of War), 0 for none. */
export const tugNow = (s: CageState): number => s.fam?.build?.tug ?? 0;

/** Whether this turn's door stays open where the bars hold (Foot in the Door). */
export const ajarNow = (s: CageState): boolean => s.fam?.build?.ajar === true;

/** The bars that go up as the next turn starts for who then waits in the cage (its better face). */
export const barsWaiting = (s: CageState, port: CagePort, ctx: RuleCtx): number => (s.fam?.build?.waits ?? 0) * headsIn(s, port, ctx);

/** Which push of the cage's counts alone this turn (Traffic Jam); null where they all do. */
export const jamNow = (s: CageState): "most" | "least" | null => s.fam?.build?.jam ?? null;

/** Why no card shuts the door in a turn it stays open, and why a room with no next turn keeps none open. */
export const FOOT_IN = "your foot is in the door, and it stays open this turn";
const NO_NEXT_TURN = "you get one hand in here, so nothing waits for next turn";
/**
 * Why no door is kept open for nobody. The words as asked, 2026-12-24 (the owner, BRIEF 5.160: nothing gets better by staying
 * in a won fight): the last thing sat behind the open door turn after turn and hurt nobody, while he drew for his dares.
 */
export const NOBODY_LOOSE = "nobody is loose";

/** The bars Scaffolding puts up as a door shuts (rules.ts `door`): some for each copy down past the first (B5). */
export const doorBars = (s: CageState): number => CAGE_POOL.scaffoldBars * Math.max(0, s.powers.scaffold - 1);

/** A share of a whole as the card says it before its noun ("half your Block", "all your Block"). */
function shareBefore(n: number, noun: string): string {
  switch (n) {
    case 25:
      return `¼ of ${noun}`;
    case 50:
      return `half ${noun}`;
    case 75:
      return `¾ of ${noun}`;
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
      return "half again as many bars";
    case 100:
      return "twice as many bars";
    default:
      return `${n}% more bars`;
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

/** A thing in the cage goes back out, its panic gone: halfway to its nerve, or `near` short of it. Nobody with `uid` null. */
export function release(w: WordAct, uid: number | null, near?: number): void {
  stateOf(w.s).out = 0;
  if (uid === null) return w.port.emit("build:noneOut", 0);
  const th = w.kit.caged().find((x) => x.uid === uid)!;
  stateOf(w.s).out = w.kit.pushOf(th);
  w.s.inCage = w.s.inCage.filter((u) => u !== uid);
  delete w.s.panic[key(uid)];
  w.port.restoreNerve(uid, near === undefined ? th.nerve - pct(th.nerve, RELEASE_PCT) : Math.min(th.nerve, near));
  w.port.emit(near === undefined ? "build:released" : "build:releasedNear", near ?? 1, uid);
}

function blockToBars(w: WordAct): void {
  const x = pct(w.port.blockNow(), w.n);
  if (x <= 0) return w.port.emit("build:noBlock", 0);
  const took = w.port.loseBlock(x);
  w.port.emit("build:blockToBars", took);
  w.kit.addBars(took);
}

/** Who Cage Match sets on each other now, the harder pusher first and on a tie the one that ran in first, and the push that comes off both; null where fewer than two push. */
export function boutNow(kit: Pick<RuleKit, "inside" | "pushOf">): { readonly two: readonly [ThingView, ThingView]; readonly off: number } | null {
  const up = kit.inside().map((th) => ({ th, push: kit.pushOf(th) })).filter((x) => x.push > 0);
  up.sort((a, b) => b.push - a.push);
  const [a, b] = up;
  return a === undefined || b === undefined ? null : { two: [a.th, b.th], off: b.push };
}

function brawl(w: WordAct): void {
  const bout = boutNow(w.kit);
  if (bout === null) return w.port.emit("build:noBrawl", w.kit.inside().length);
  const { off } = stateOf(w.s);
  for (const th of bout.two) {
    off[key(th.uid)] = (off[key(th.uid)] ?? 0) + bout.off;
    w.port.emit("build:brawl", bout.off, th.uid);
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
      return boutNow(kit)?.off ?? 0;
    case "drawByCells":
      return 1 + n * s.cells.length;
    case "barsByDrew":
      return n * stateOf(s).drew;
    case "barsByOut":
      return n * stateOf(s).out;
    case "tug":
      return pullOf(s, port, ctx, n);
    case "barsNextByHeads":
      return n * headsIn(s, port, ctx);
    // The health a door held now would cost: none where the bars hold, or the cage is empty.
    case "holdNow":
      return shutsOn(s) === 0 || kit.short() === 0 ? 0 : holdingAt(s, n, () => holdPrice(s, port, ctx));
    default:
      return null;
  }
}

/**
 * Why Force It Shut cannot be played now, or null where it can (synthesis 9.12, promise 6): an empty cage shuts nothing,
 * and a short door is held only where holding it is offered (rules.ts `holdRefused`). index.ts `canPlay` reads it once the integrator wires it; the word says the same where it is played.
 */
export function holdNowRefusal(s: CageState, port: CagePort, ctx: RuleCtx, n = 0): string | null {
  if (shutsOn(s) === 0) return s.inCage.length === 0 ? "the cage is empty: there is no door to shut" : NOBODY_TO_SHUT;
  if (ajarNow(s)) return FOOT_IN;
  if (short(s, port, ctx) === 0) return null;
  if (ctx.t.door !== "held") return "the bars are short, and the door cannot be held in this fight";
  const why = holdingAt(s, n, () => holdRefused(s, port, ctx, true));
  return why === null ? null : `the bars are short, and holding the door would ${why === "keeps-nobody" ? "keep nobody in" : "cost the last of your health"}`;
}

/** What `f` reads while `n` bars short cost 1 health at most (0: the door's own price). */
function holdingAt<T>(s: CageState, n: number, f: () => T): T {
  const st = stateOf(s);
  const was = st.cheap;
  if (n > 0) st.cheap = lowest(was, 1 / n);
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
  if (ajarNow(w.s)) return w.port.emit("build:footIn", 0);
  if (w.kit.short() === 0) {
    w.kit.door(who, { held: false, mid: true });
    return;
  }
  const why = holdingAt(w.s, w.n, () => holdRefused(w.s, w.port, w.ctx, true));
  if (why !== null) return w.port.emit("build:holdOff", why === "keeps-nobody" ? 2 : why === "would-end-run" ? 1 : 0);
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
      return release(w, pickRelease(w.kit));
    case "releaseNear":
      return release(w, pickRelease(w.kit), w.n);
    case "blockToBars":
      return blockToBars(w);
    case "brawl":
      return brawl(w);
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
    case "tug":
      st.tug = (st.tug ?? 0) + w.n;
      w.port.emit("build:tug", pullOf(w.s, w.port, w.ctx));
      return;
    case "ajar":
      if (w.s.oneHand !== undefined) return;
      st.ajar = true;
      w.port.emit("build:ajar", 0);
      return;
    case "barsNextByHeads":
      if (st.ajar === true) st.waits = (st.waits ?? 0) + w.n;
      return;
    case "jam":
    case "jamLeast":
      if (st.jam !== "least") st.jam = ev === "jam" ? "most" : "least";
      w.port.emit(st.jam === "least" ? "build:jamLeast" : "build:jam", cagePush(w.s, w.port, w.ctx));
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
  turnStart: ({ s, port, ctx, kit }) => {
    const st = stateOf(s);
    // Who waited in the cage puts up its bars first, for the turn that starts.
    const waited = barsWaiting(s, port, ctx);
    if (waited > 0) {
      port.emit("build:waited", waited);
      kit.addBars(waited);
    }
    delete st.waits;
    delete st.ajar;
    delete st.jam;
    st.spare = 0;
    st.half = 0;
    st.cheap = 0;
    st.off = {};
    delete st.tug;
  },
  // A door that keeps its surplus keeps all of it, and with No Bar Wasted's better face a share of what it did need too.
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
  push: ({ s, th, push, told }) => {
    const off = s.fam?.build?.off[key(th.uid)] ?? 0;
    if (off > 0) told?.("cage_match", -off);
    return push - off;
  },
};

// ---- the words --------------------------------------------------------------------------------------------------------

const AJAR = "the door stays open this turn. If the bars hold, everything in the cage waits there";
const FOR_NEXT = "for next turn";

function text(ev: PoolCardEv, k: number, q: (noun: (n: number) => string) => string, who: string, said: Said): string {
  const num = q(() => "");
  switch (ev) {
    case "spareTurn":
      return "this turn, bars a door does not need stay up";
    case "cheapHold":
      return `this turn, holding the door costs ${num} health a bar`;
    case "spareHalf":
      return k === 50 ? "this turn, doors take only half the bars they need" : `this turn, a shut door leaves up every bar it did not need, and ${k}% of those it did, rounded down`;
    case "halfHold":
      return `this turn, holding the door costs 1 health for every ${num} bars short`;
    case "releaseOne":
      return "whatever pushes least gets out, halfway to breaking";
    case "releaseNear":
      return `whatever pushes least gets out, ${num} short of breaking`;
    // As asked, 2026-12-24, in these words.
    case "brawl":
      return "the two that push hardest fight: each loses the smaller push";
    // As asked, 2026-12-24, in these words.
    case "tug":
      return `this turn, ${k === 100 ? "" : k === 200 ? "twice " : `${k / 100} times `}the push of every loose thing counts as bars at your door`;
    // As asked, 2026-12-24, in these words; its better face says the bars in the same sentence (`joins`).
    case "ajar":
      return `${AJAR} ${FOR_NEXT}`;
    case "barsNextByHeads":
      return `next turn, put up ${q((m) => (m === 1 ? "bar" : "bars"))} for each thing in the cage`;
    // As asked, 2026-12-24, in these words.
    case "jam":
    case "jamLeast":
      return `this turn, only the ${ev === "jam" ? "hardest" : "weakest"} push in the cage counts`;
    case "drawByCells":
      return `draw a card, +${num} for each cell this fight`;
    case "barsByOut":
      return `put up ${k === 1 ? "as many bars" : `${num} times as many bars`} as it pushed`;
    case "barsByDrew":
      return `put up ${q((m) => (m === 1 ? "bar" : "bars"))} for each card drawn`;
    case "barsByCaught":
      return `put up a bar for every ${num} shut in this run`;
    case "barsByCaughtAgain":
      return `put up a bar for every ${num} shut in this run, again for each cell this fight`;
    case "blockToBars":
      return `turn ${shareBefore(k, "your Block")} into bars`;
    case "barsUp":
      return `this fight, cards put up ${liftWords(k)}`;
    // A3 r2 (judge-true-text, minor): the number, as Brace Yourself and Doorstop print theirs.
    case "holdNow":
      return `shut the door. ${k > 1 ? `Every ${num} bars short cost 1 health` : `Each bar short costs ${k === 1 ? num : said.doorPrice} health`}`;
    default:
      return ev;
  }
}

function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "A thing";
  switch (ev) {
    case "build:spare":
      return "This turn, bars a door does not need stay up.";
    case "build:cheap":
      return `This turn, holding the door costs ${n} health for each bar short.`;
    case "build:half":
      return `This turn, bars a door does not need stay up, and so do ${n === 50 ? "half" : `${n}%`} of those it needs.`;
    case "build:halfHold":
      return `This turn, holding the door costs 1 health for every ${n} bars short.`;
    case "build:tug":
      return `This turn, the push of what is loose counts as bars at your door: ${n} now.`;
    case "build:ajar":
      return "This turn, the door stays open if the bars hold.";
    case "build:footIn":
      return "Your foot is in the door, so it stays open.";
    case "build:waits":
      return `The door stays open: ${n === 1 ? "what is in the cage waits" : `the ${n} in the cage wait`} there.`;
    case "build:waited":
      return `What waited in the cage puts up ${n} ${n === 1 ? "bar" : "bars"}.`;
    case "build:jam":
      return `This turn, only the hardest push in the cage counts: ${n} now.`;
    case "build:jamLeast":
      return `This turn, only the weakest push in the cage counts: ${n} now.`;
    case "build:brawl":
      return `${it} fights in the cage: it pushes ${n} less this turn.`;
    case "build:noBrawl":
      return n === 0 ? "The cage is empty, so nobody fights." : "Nothing in the cage has anyone to fight.";
    case "build:releasedNear":
      return `${it} goes back out of the cage, ${n} short of breaking.`;
    case "build:released":
      return `${it} goes back out of the cage, halfway to breaking.`;
    case "build:noneOut":
      return "The cage is empty, so nothing goes back out.";
    case "build:noBlock":
      return "You have no Block to turn into bars.";
    case "build:blockToBars":
      return `${n} of your Block becomes bars.`;
    case "build:holdOff":
      return `${n === 2 ? "Holding the door would keep nobody in" : n === 1 ? "Holding the door would cost the last of your health" : "The door cannot be held in this fight"}, so it stays open.`;
    default:
      return null;
  }
}

// ---- the worth --------------------------------------------------------------------------------------------------------

/**
 * The fight a Build word's worth is sized on, beside the pack's own (value.ts `CardFight`): a thing's hit and the Block a
 * hand makes (the starter's Duck), the share of turns the cage is short as the door comes (value.ts `A_FIGHT`'s holds
 * and bursts over its doors), and the chance bars left standing hold a later door (value.ts `LATER`). `two` the share of
 * cages with two in them or more; `loose` the things loose as a card lands; `cells` the cells shut by the middle of a fight, and
 * `caught` the things a run has shut in by the middle of it (counted: 19, 39 and 65 before the three bosses).
 */
const FIGHT = { hit: 5, handBlock: 5, shortShare: 0.4, later: 0.5, turnsLeft: 2, two: 0.35, cells: 1, caught: 30, loose: 1.5 } as const;

/**
 * A bar and a point of a thing's nerve at the leaf's price (value.ts `BAR`, `FOE_HP`). Not imported: value.ts loads the
 * port and the words, which read the rules as they load, and the rules load this file.
 */
const BAR = 0.6;
const FOE_HP = 0.6;
/** A card drawn, in Fright (value.ts `A_FIGHT.card`). */
const CARD = 5;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const bars = (x: number): number => BAR * Math.min(x, 2 * k.push);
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
    // Two in one cage, the share of turns a cage holds two: the weaker push off both.
    case "brawl":
      return FIGHT.two * k.push * 2 * BAR;
    // The bars a door needs on the turns the cage is short, from what is loose beside it.
    case "tug":
      return FIGHT.shortShare * bars((n / 100) * FIGHT.loose * k.push);
    // The bars a door would have taken, standing for a fuller one; what is in there is as good as shut in.
    case "ajar":
      return BAR * FIGHT.later * 2 * k.bars * k.caged;
    case "barsNextByHeads":
      return k.caged * bars(n);
    // Two in one cage: the weaker push asks for no bars, or the stronger.
    case "jam":
      return FIGHT.two * k.push * BAR;
    case "jamLeast":
      return FIGHT.two * k.push * 1.5 * BAR;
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
      return k.caged * (BAR * k.loudAfter + FIGHT.hit - FIGHT.shortShare * k.push * (n > 0 ? Math.min(1 / n, price) : price));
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
  tug: "the push of what is loose",
  barsNextByHeads: "things in the cage",
  drawByCells: "cells shut this fight",
  barsByDrew: "cells shut this fight",
  barsByCaught: "things shut in this run",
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
  joins: (ev, k, q, last) =>
    ev === "barsByOut" && last.ev === "bars" ? `${last.text}, plus ${k === 1 ? "" : `${q(() => "")} times `}its push`
    : ev === "barsNextByHeads" && last.ev === "ajar" ? `${last.text.replace(` there ${FOR_NEXT}`, "")} and puts up ${q((m) => (m === 1 ? "bar" : "bars"))}`
    : null,
  worth,
  now,
  grows,
  line,
  counts: (): readonly CountDef[] => [],
  value: (es, s) => value(es, s),
  at: points,
  trophies: {},
  refuse: (ev, { s, port, ctx, n, more }) => {
    if (ev === "holdNow") return holdNowRefusal(s, port, ctx, n);
    if (ev !== "ajar") return null;
    return s.oneHand !== undefined ? NO_NEXT_TURN : !more && loose(s, port).length === 0 ? NOBODY_LOOSE : null;
  },
  shown: (s, _ctx, say) => {
    const st = s.fam?.build;
    if (st === undefined) return { fight: [], turn: [] };
    return { fight: st.up > 0 ? [say("barsUp", st.up)] : [], turn: [...(st.ajar === true ? [say("ajar", 1)] : []), ...(st.jam === undefined ? [] : [say(st.jam === "least" ? "jamLeast" : "jam", 1)]), ...((st.tug ?? 0) > 0 ? [say("tug", st.tug!)] : []), ...(st.half > 0 ? [say("spareHalf", st.half)] : st.spare > 0 ? [say("spareTurn", 1)] : []), ...(st.cheap <= 0 ? [] : [st.cheap < 1 ? say("halfHold", Math.round(1 / st.cheap)) : say("cheapHold", st.cheap)])] };
  },
};
