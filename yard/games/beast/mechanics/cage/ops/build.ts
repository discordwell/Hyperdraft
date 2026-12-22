// The Build: bars kept past a door, then spent (A3 r1 synthesis 5.8 and 9.12, as its fixer amended them: F2, F5, F7;
// the run's results/A3/r1/p1/contract.md). P-build's file: the family's seven words, their acts, words, worth and what
// they grow with, the state they keep, and the points of the cage's rules they act at.
//
// - `spareTurn` (Measure Twice): this turn, a door that shuts takes only the bars it needs (`barsLeft`), as Scaffolding
//   does for the fight. A held door has used every bar.
// - `cheapHold` n (Brace Yourself): this turn, holding the door costs n health a bar short (`holdPrice`), the lowest n of
//   the turn. It sets the cage's own price a bar and leaves what a trophy does to it standing: Clown Car's twice is
//   twice n.
// - `releaseOne` (Not You; the fixer's F7): the thing in the cage that pushes least, the first in on a tie, goes back
//   out at half its nerve, its panic gone. It is not Cornered and its escapes do not rise; it is no burst, so no trophy
//   that hears a burst hears it. The card's own Loud step finds it at half its nerve, so it stays out until a card
//   frightens it to its nerve (promise 3). On an empty cage nothing goes out.
// - `blockToBars` n (Carry the Set; F2): n percent of his Block, rounded down, comes off and goes up as bars, so the
//   defense it turns into bars no longer guards (LN141).
// - `aimRattle` n (Cage Match): n percent of the bars, rounded down, as Fright on the card's thing; every bar comes down
//   at 100 or more, the share below it. A converter spends what it reads (promise 17).
// - `barsUp` n (Deluxe Cage, a power; F4: copies add): every card that puts up bars puts up n percent more, rounded
//   down. Where a card's bars go up is rules.ts `addBars`, which folds a card's bars through the `barsPut` point.
// - `holdNow` (Final Round; synthesis 9.12): the door shuts now on everything in the cage, held at the door's price for
//   each bar short (`holdPrice`, so Spare Key, Brace Yourself and the trophies' prices hold), a door in the middle of the
//   turn the dare judges (LN248). Refused on an empty cage and when the price would end the run (promise 6), as A
//   Hundred Days is: `holdNowRefusal` is the refusal, which index.ts `canPlay` reads (the family's `refuse`); the word
//   itself does nothing then and says why.
//
// Scaffolding's copies (B5) are the probe's `scaffold`, P-rules' in rules.ts.
//
// This file imports the cage's rules (rules.ts) and the registry (ops/index.ts), each of which loads this file: it
// calls what it imports only inside a function, never as it loads (ops/family.ts).

import type { CountDef, EncSim } from "../../../../../packages/core/src/index.ts";
import { faceOf } from "../../../../../packages/core/src/index.ts";
import type { CagePort, CageState, CardInfo, PoolCardEv, RuleCtx, ScalesCount } from "../../types.ts";
import { POOL_WORDS } from "../../types.ts";
import { cageOps } from "../data.ts";
import { canHold, holdPrice, short } from "../rules.ts";
import { CAGE_TUNING } from "../tuning.ts";
import type { CardFight } from "../value.ts";
import type { Said } from "../words.ts";
import type { Family, Points, RuleKit, WordAct, WordNow } from "./family.ts";
import { acts, at, famOf } from "./index.ts";

/** The family's fight state (`CageState.fam.build`): this turn's keeper and held-door price, and Deluxe Cage's percent. */
export type BuildState = {
  /** Measure Twice played this turn (0: none): a door that shuts this turn takes only the bars it needs. */
  spare: number;
  /** The lowest held-door price a bar short Brace Yourself set this turn (0: none). */
  cheap: number;
  /** Deluxe Cage's percent down for the fight, every copy's added. */
  up: number;
};

const fresh = (): BuildState => ({ spare: 0, cheap: 0, up: 0 });

const stateOf = (s: CageState): BuildState => famOf(s, "build");

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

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

/** How much of a thing a share makes ("that much", "one and a half times that much", "half that much"). */
function sharePast(n: number): string {
  switch (n) {
    case 50:
      return "half that much";
    case 100:
      return "that much";
    case 150:
      return "one and a half times that much";
    case 200:
      return "twice that much";
    default:
      return `${n}% of that much`;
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

function release(w: WordAct): void {
  const uid = pickRelease(w.kit);
  if (uid === null) return w.port.emit("build:noneOut", 0);
  const th = w.kit.caged().find((x) => x.uid === uid)!;
  w.s.inCage = w.s.inCage.filter((u) => u !== uid);
  delete w.s.panic[String(uid)];
  w.port.restoreNerve(uid, th.nerve - pct(th.nerve, RELEASE_PCT));
  w.port.emit("build:released", 1, uid);
}

function blockToBars(w: WordAct): void {
  const x = pct(w.port.blockNow(), w.n);
  if (x <= 0) return w.port.emit("build:noBlock", 0);
  const took = w.port.loseBlock(x);
  w.port.emit("build:blockToBars", took);
  w.kit.addBars(took);
}

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  return ev === "blockToBars" ? pct(fight.port.blockNow(), n) : ev === "aimRattle" ? pct(fight.s.bars, n) : null;
}

function aimRattle(w: WordAct): void {
  if (w.aim === undefined) return;
  const bars = w.s.bars;
  if (bars <= 0) return w.kit.idle("noBars");
  const down = w.n >= 100 ? bars : pct(bars, w.n);
  w.s.bars -= down;
  w.port.emit("barsDown", down);
  w.kit.frighten(w.aim.uid, pct(bars, w.n));
}

/**
 * Why Final Round cannot be played now, or null where it can (synthesis 9.12, promise 6): an empty cage shuts nothing,
 * and a short door is held only where holding it is offered (the door held under the tuning, at a price that leaves him
 * alive). index.ts `canPlay` reads it once the integrator wires it; the word says the same where it is played.
 */
export function holdNowRefusal(s: CageState, port: CagePort, ctx: RuleCtx): string | null {
  if (s.inCage.length === 0) return "the cage is empty: there is no door to shut";
  if (short(s, port, ctx) === 0) return null;
  if (ctx.t.door !== "held") return "the bars are short, and the door cannot be held in this fight";
  return canHold(s, port, ctx) ? null : "the bars are short, and holding the door would cost the last of your health";
}

function holdNow(w: WordAct): void {
  const who = w.kit.caged().map((th) => th.uid);
  if (who.length === 0) return w.kit.idle("shutEmpty");
  if (w.kit.short() === 0) {
    w.kit.door(who, { held: false, mid: true });
    return;
  }
  if (!canHold(w.s, w.port, w.ctx)) return w.port.emit("build:holdOff", w.ctx.t.door === "held" ? 1 : 0);
  // As the turn's end holds a door (rules.ts `endOfTurn`): the price, told once, then the door, then the families' `held`.
  const paid = holdPrice(w.s, w.port, w.ctx);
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
    case "cheapHold":
      if (w.n <= 0) return;
      st.cheap = st.cheap === 0 ? w.n : Math.min(st.cheap, w.n);
      w.port.emit("build:cheap", st.cheap);
      return;
    case "releaseOne":
      return release(w);
    case "blockToBars":
      return blockToBars(w);
    case "aimRattle":
      return aimRattle(w);
    case "barsUp":
      st.up += w.n;
      w.port.emit("power", w.n);
      return;
    case "holdNow":
      return holdNow(w);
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
  turnStart: ({ s }) => {
    const st = stateOf(s);
    st.spare = 0;
    st.cheap = 0;
  },
  barsLeft: ({ s, held, push, before, left }) => (stateOf(s).spare > 0 && !held ? Math.max(left, before - push) : left),
  holdPrice: ({ s, ctx, price }) => {
    const cheap = stateOf(s).cheap;
    const perBar = ctx.r.spare_key ? ctx.t.spareKey : ctx.t.doorPrice;
    return cheap > 0 && cheap < perBar ? Math.ceil((price * cheap) / perBar) : price;
  },
  barsPut: ({ s, card, n }) => barsPut({ s, card, n }),
};

// ---- the words --------------------------------------------------------------------------------------------------------

function text(ev: PoolCardEv, k: number, q: (noun: (n: number) => string) => string, who: string, said: Said): string {
  const num = q(() => "");
  switch (ev) {
    case "spareTurn":
      return "this turn, a shut door takes only the bars it needs";
    case "cheapHold":
      return `this turn, holding the door costs ${num} health for each bar short`;
    case "releaseOne":
      return "the thing in the cage that pushes least goes back out at half its nerve";
    case "blockToBars":
      return `turn ${shareBefore(k, "your Block")} into bars`;
    case "aimRattle":
      return k >= 100 ? `take down every bar, and ${who} takes ${sharePast(k)} Fright` : `take down ${shareBefore(k, "your bars")}, and ${who} takes that much Fright`;
    case "barsUp":
      return `for the rest of the fight, every card that puts up bars puts up ${liftWords(k)}`;
    // A3 r2 (judge-true-text, minor): the number, as Brace Yourself and Spare Key print theirs.
    case "holdNow":
      return `shut the door now. If the bars are short, you hold it and lose ${said.doorPrice} health for each bar short`;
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
 * and bursts over its doors), and the chance bars left standing hold a later door (value.ts `LATER`).
 */
const FIGHT = { hit: 5, handBlock: 5, shortShare: 0.4, later: 0.5, turnsLeft: 2 } as const;

/**
 * A bar and a point of a thing's nerve at the leaf's price (value.ts `BAR`, `FOE_HP`). Not imported: value.ts loads the
 * port and the words, which read the rules as they load, and the rules load this file.
 */
const BAR = 0.6;
const FOE_HP = 0.6;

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
    // A short cage's least pusher out, so the door shuts on the rest: the bars its push would have cost, at the price.
    case "releaseOne":
      return k.caged * FIGHT.shortShare * k.push * price;
    // Block a hand makes, turned into bars; half of it was guarding nothing.
    case "blockToBars":
      return bars((FIGHT.handBlock * n) / 100) - ((FIGHT.handBlock * n) / 100) * 0.5;
    // Its share of the bars on one thing; half of the bars it takes down were holding.
    case "aimRattle":
      return fright((k.bars * n) / 100) - BAR * k.bars * 0.5;
    // Every bars card for the turns left: a hand's bars, its percent more.
    case "barsUp":
      return bars(((2 * k.bars * n) / 100) * FIGHT.turnsLeft);
    // A door now, before the rest of the hand panics the cage, held on a short cage at the door's price.
    case "holdNow":
      return k.caged * (BAR * k.loudAfter + FIGHT.hit - FIGHT.shortShare * k.push * price);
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

const grows: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  aimRattle: "your bars",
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
  worth,
  now,
  grows,
  line,
  counts: (): readonly CountDef[] => [],
  value: (es, s) => value(es, s),
  at: points,
  trophies: {},
  refuse: (ev, { s, port, ctx }) => (ev === "holdNow" ? holdNowRefusal(s, port, ctx) : null),
  shown: (s, _ctx, say) => {
    const st = s.fam?.build;
    if (st === undefined) return { fight: [], turn: [] };
    return { fight: st.up > 0 ? [say("barsUp", st.up)] : [], turn: [...(st.spare > 0 ? [say("spareTurn", 1)] : []), ...(st.cheap > 0 ? [say("cheapHold", st.cheap)] : [])] };
  },
};
