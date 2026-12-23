// The Dread family (synthesis 5.6, 7, 9.1, 9.10; L122; A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-6-p-dread.md):
// Creeped Out whole, the pool's `dread` words (types.ts `POOL_WORDS.dread`) with their acts, words, worth and what each
// grows with, the count on a fight's screen, its worth at a search's leaf, and the six trophies that act on it.
//
// Creeped Out is the cage's mark on a thing, kept by thing and by the card that gave each stack. With his first card each
// turn, in that card's Loud step before its noise and its run-in (the `beforeLoud` point), every loose thing takes its
// Creeped Out as Fright: each stack's share is credited to the card that gave it (the port's `loseNerveFrom`; LN115), so
// the strength measure and the balance page credit the maker. The stacks stay until the thing is shut in; a burst halves
// them, rounded down, so a thing that bursts out is not run straight back in by the same stack (LN152, LN154). Promise
// 3 stands: what the landing brings to its nerve runs in after that card's noise, with the card.
//
// The landing comes with every turn's first card, whatever stood on the room as the turn began: what that card gives
// lands with it too. A turn with nothing to land writes nothing, so a used-up card the cage dry-plays (index.ts
// `spentForNothing`) is read as before. A word or a point that only reads the state never makes it (`peek`); one that
// writes does (`mine`).
//
// Words, each n its card's number:
// - `creep n` (aimed): it gains Creeped Out n. `creepLoose n`: every loose thing does.
// - `doubleCreep` (aimed): its Creeped Out doubles, the stacks added credited to the card (Night Terrors).
//   `doubleCreepLoose`: every loose thing's does (Look Behind You).
// - `haunt n` (power): each landing first gives every loose thing n (Overnight Challenge). `hauntTwo n`: his second card
//   each turn gives every loose thing n too.
// - `tickNow n`: every loose thing takes n percent of its Creeped Out as Fright now, each stack's share credited to its
//   card, and has none after (Lights Flicker, B9: a converter, it spends what it reads).
// - `scareByCreep n` (aimed): frighten it n percent of its Creeped Out; the stacks stay (Boo!).
// - `creepByFright n`: every loose thing gains n percent of its Fright as Creeped Out (Ghost Story).
// - `blockByCreep n`: Block of n percent of the Creeped Out on every loose thing, added up; the stacks stay (Under the
//   Covers).
// - `copyCreep n` (aimed): every other loose thing gains n percent of its Creeped Out (Across the Hall).
// - `contagion n` (power): a thing that runs in gives every loose thing n percent of its Creeped Out (Contagious).
// - `creepGrows n` (power): once a turn's Creeped Out has landed, each thing still loose gains n percent of its own
//   (Nightmare Fuel). `creepGrowsNow n`: every loose thing does as the card is played too.
// - `creepLeft n` (power): each door leaves n percent of the Creeped Out on what it shut in on every loose thing, one that
//   comes in for what was shut in among them (Nightmare Fuel).
// - `doubleTick` (power): each landing lands once more for each copy, the landing added credited to it (Double Feature,
//   B13).
// - `creepLooseByNoise n`: every loose thing gains n percent of the big noise this turn (Ringing Ears, P-volume's card).
// - `barsOnOwnRun n`: each thing this card runs in (at its `loud` step's run-in) puts up n percent of its push as bars,
//   so the room the cash-in runs in at once has a door (Lights Flicker; A3 r2, judge-bold B15). It arms as the word is
//   played and disarms as the card's `loud` step is done.
// Every power adds per copy (the fixer's F4): its state keeps one entry a copy, with the card that laid it.
//
// A share is the one its words say: "a third" is a third, rounded down (synthesis 10), and a stack's share is split by
// the cards that gave it so the parts add up to the share of the whole.

import type { CountDef, EncSim, Json } from "../../../../../packages/core/src/index.ts";
import { faceOf } from "../../../../../packages/core/src/index.ts";
import type { CageState, CagePort, PoolCardEv, RuleCtx, ScalesCount, ThingView, TrophyKey } from "../../types.ts";
import { CAGE, POOL_WORDS, key } from "../../types.ts";
import { PLAIN } from "../../../content/relics.ts";
import { plainSaid } from "../plain.ts";
import { BAR, FOE_HP } from "../value.ts";
import type { CardFight } from "../value.ts";
import type { Said, Who } from "../words.ts";
import type { Family, PointCtx, Points, Quantity, TrophyRule, WordAct, WordNow } from "./family.ts";
import { acts, at as cageAt, famOf } from "./index.ts";

// ---- the state ---------------------------------------------------------------------------------------------------------

/** A stack's key: the uid of the card that gave it, or `NONE` for one no card gave (a trophy's). */
const NONE = "-";

/** A thing's Creeped Out, by the card that gave each part of it. */
export type Stacks = Record<string, number>;

/** One copy of a Dread power down for the fight: the card that laid it (null for none) and its number; `twice`: it gives with his second card each turn too. */
export type DreadPower = { card: number | null; n: number; twice?: true };

/** The family's fight state (`CageState.fam.dread`), plain JSON. */
export type DreadState = {
  /** Creeped Out on each thing, by its uid, then by the card that gave each stack. */
  creep: Record<string, Stacks>;
  /** Overnight Challenge, Contagious, Double Feature and Nightmare Fuel down, one entry a copy. */
  haunt: DreadPower[];
  contagion: DreadPower[];
  doubleTick: DreadPower[];
  /** Absent in a fight an earlier build saved. */
  grows?: DreadPower[];
  left?: DreadPower[];
  /** Lights Flicker's bars on its own run-in, in percent of each runner's push, while its card resolves (0: none). */
  ownRun?: number;
};

const fresh = (): DreadState => ({ creep: {}, haunt: [], contagion: [], doubleTick: [], grows: [], ownRun: 0 });

/** The family's state, made where the fight has none: for an act that writes it. */
const mine = (s: CageState): DreadState => famOf(s, "dread");
/** The family's state where the fight has one, written nowhere: for a point that only reads it. */
const peek = (s: CageState): DreadState | undefined => s.fam?.dread;

const srcOf = (card: number | null): string => (card === null ? NONE : String(card));
const cardOfSrc = (src: string): number | null => (src === NONE ? null : Number(src));
const cardNow = (port: CagePort): number | null => port.card()?.uid ?? null;

const total = (st: Stacks | undefined): number => (st === undefined ? 0 : Object.values(st).reduce((a, b) => a + b, 0));

/** A thing's Creeped Out now: every stack on it, added. What another family reads of it (Never Seen This Before, the view). */
export function creepOf(s: CageState, uid: number): number {
  return total(peek(s)?.creep[key(uid)]);
}

/** n percent of x, rounded down; a third is a third (synthesis 10: the rule computes the share its words say). */
function share(x: number, n: number): number {
  return n === 33 ? Math.floor(x / 3) : Math.floor((x * n) / 100);
}

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  if (ev === "creepLooseByNoise") return share(fight.s.noise, n);
  return ev === "blockByCreep" ? share(fight.kit.loose().reduce((a, th) => a + creepOf(fight.s, th.uid), 0), n) : null;
}

/**
 * n percent of a thing's stacks, by the card that gave each: each part's share rounded down, and what the rounding left
 * of the whole's share given back one a part, the largest first, so the parts add up to the share of the whole.
 */
function split(st: Stacks, n: number): [string, number][] {
  const parts = Object.entries(st).map(([src, k]): [string, number] => [src, share(k, n)]);
  let left = share(total(st), n) - parts.reduce((a, [, k]) => a + k, 0);
  const order = parts.map((_, i) => i).sort((a, b) => st[parts[b]![0]]! - st[parts[a]![0]]! || a - b);
  for (const i of order) {
    if (left <= 0) break;
    parts[i]![1] += 1;
    left -= 1;
  }
  return parts.filter(([, k]) => k > 0);
}

/** Drop the stacks of things no longer on the board, and answer what they came to: a thing shut in leaves its Creeped Out behind it. */
function forgetGone(d: DreadState, port: CagePort): number {
  const on = new Set(port.things().map((th) => key(th.uid)));
  const gone = Object.keys(d.creep).filter((k) => !on.has(k));
  const all = gone.reduce((a, k) => a + total(d.creep[k]), 0);
  for (const k of gone) delete d.creep[k];
  return all;
}

// ---- the trophies' numbers -----------------------------------------------------------------------------------------------

/**
 * The Dread's trophies' numbers (synthesis 6, draft numbers set high to tune down from): Creepy Doll's Creeped Out on
 * every thing as a fight starts, Incident Report's more on each give, Glow Stick's on a thing a burst lets out, and Found
 * Footage's price, the push more of a Creeped Out thing in the cage. Each rule, its words and its worth read them here.
 */
export const DREAD_TROPHY = { doll: 2, bedtime: 1, glow: 3, footagePush: 2 } as const;

// ---- giving, and landing -----------------------------------------------------------------------------------------------

type Giver = { readonly s: CageState; readonly port: CagePort; readonly ctx: RuleCtx };

/** Give a thing n Creeped Out from `src` (Incident Report's more where he holds it), told with its new total. */
function give(g: Giver, uid: number, n: number, src: string, by: "creeped" | "doll" | "glow" = "creeped"): void {
  if (n <= 0) return;
  const more = g.ctx.r.bedtime ? DREAD_TROPHY.bedtime : 0;
  const st = (mine(g.s).creep[key(uid)] ??= {});
  st[src] = (st[src] ?? 0) + n + more;
  // A trophy that changes a number names itself where it changes it (T5 r7, looker-screen S3).
  g.port.emit(`dread:${more > 0 && by === "creeped" ? "bedtime" : by}`, total(st), uid);
}

/** A trophy gives a thing n Creeped Out, no card's (cage/plain.ts). */
export const giveCreeped = (g: Giver, uid: number, n: number, k: TrophyKey): void => give(g, uid, n, NONE, k === "glow_stick" ? "glow" : "creeped");

/**
 * The cage's `frightened` point for Fright Creeped Out landed, as for any Fright (On Camera hears it); `over` what of it the
 * thing could not take. `creeped`: with his first card, not by a card that cashes it in.
 */
function heard(p: PointCtx, th: ThingView, n: number, over: number, creeped?: true): void {
  if (n > 0 && acts("frightened")) cageAt.frightened({ s: p.s, port: p.port, ctx: p.ctx, kit: p.kit, th, n, over, ...(creeped === undefined ? {} : { creeped }) });
}

/**
 * Found Footage: Fright a landing put past a thing's nerve goes on to the loose thing with the least nerve left (the first
 * on the board on a tie), and on again past that one's; returns what is left when no other loose thing has nerve left.
 */
function spill(p: PointCtx, from: number, past: number, card: number | null, creeped?: true): number {
  let rest = past;
  while (rest > 0) {
    let to: ThingView | undefined;
    for (const th of p.kit.loose()) if (th.uid !== from && th.left > 0 && p.kit.takes(th, rest) > 0 && (to === undefined || th.left < to.left)) to = th;
    if (to === undefined) break;
    const took = p.port.loseNerveFrom(to.uid, p.kit.takes(to, rest), card);
    if (took <= 0) break;
    p.port.emit("dread:footage", took, to.uid);
    if (creeped === undefined) p.kit.gave(to.uid, took);
    heard(p, to, took, 0, creeped);
    rest -= took;
  }
  return rest;
}

/**
 * Creeped Out lands n on a thing as Fright, credited to the card that gave it (LN115): its nerve first; what goes past
 * it goes on under Found Footage, makes no panic under Night Light, and is panic otherwise, as the cage's Fright is, and it
 * stops where the cage's stops (`takes`: Cut to Black, a card that takes nothing past its nerve). A thing's own rule may
 * send on what would be panic on it, as the same Creeped Out's (`by`: who has sent it on already).
 */
function land(p: PointCtx, uid: number, fright: number, src: string, creeped?: true, by: readonly number[] = []): void {
  const th = fright <= 0 ? undefined : p.port.things().find((x) => x.uid === uid);
  if (th === undefined) return;
  const own = creeped === undefined;
  if (own && p.kit.misses(uid)) return;
  const lands = p.kit.takes(th, fright, own);
  // What its own rule keeps off is gone; what its nerve cannot take is `over`.
  const n = p.kit.meets(th, fright, own);
  if (n <= 0) return;
  const card = cardOfSrc(src);
  const took = th.left > 0 && lands > 0 ? p.port.loseNerveFrom(uid, lands, card) : 0;
  // A thing's own rule first, before Found Footage or Night Light has any of it.
  const spare = p.ctx.r.found_footage ? n - took : lands - took;
  const on = spare > 0 ? p.kit.passes(uid, spare, by) : undefined;
  if (own) p.kit.gave(uid, on === undefined ? lands : took);
  if (on !== undefined) {
    heard(p, th, n, n - took - spare, creeped);
    if (on !== null) land(p, on, spare, src, creeped, [...by, uid]);
    return;
  }
  const rest = p.ctx.r.found_footage && n > took ? spill(p, uid, n - took, card, creeped) : n - took;
  let past = Math.min(rest, lands - took);
  if (past > 0 && p.ctx.r.night_light) {
    p.port.emit("dread:nightLight", past, uid);
    past = 0;
  }
  if (past > 0) {
    p.s.panic[key(uid)] = (p.s.panic[key(uid)] ?? 0) + past;
    p.port.emit("panicked", past, uid);
  }
  heard(p, th, n, rest - past, creeped);
}

/**
 * The landing, with his first card each turn (synthesis 9.1): Overnight Challenge gives first; then every loose thing
 * takes its Creeped Out as Fright, each stack credited to its card, once more for each Spooked on it under Blackout
 * Curtains, and once more for each Double Feature down, credited to it. The stacks stay. The better Overnight Challenge
 * gives again with his second card, which lands nothing: it is there for the cash-ins of that hand and the next landing.
 */
function tick(p: PointCtx): void {
  const d = peek(p.s);
  if (d === undefined) return;
  // The turn's second card: the Turn family counts the cards done.
  if (p.s.fam?.turn?.plays === 1) for (const h of d.haunt) if (h.twice === true) for (const th of p.kit.loose()) give(p, th.uid, h.n, srcOf(h.card));
  // Regression (a first-time player, 2026-12-22): the landing was made ready as the turn began, and only where a loose
  // thing already held a stack, so a first card's own Creeped Out landed at once in a room where another thing was
  // creeped and not at all in one where none was.
  if (!p.port.firstCard()) return;
  for (const h of d.haunt) for (const th of p.kit.loose()) give(p, th.uid, h.n, srcOf(h.card));
  for (const th of p.kit.loose()) {
    const st = d.creep[key(th.uid)];
    const all = total(st);
    if (st === undefined || all <= 0) continue;
    const spooks = p.ctx.r.blackout ? p.s.spooked.filter((u) => u === th.uid).length : 0;
    const { left } = th;
    p.port.emit(spooks > 0 ? "dread:blackout" : "dread:ticked", all * (1 + spooks + d.doubleTick.length), th.uid);
    for (const [src, k] of Object.entries({ ...st })) land(p, th.uid, k * (1 + spooks), src, true);
    for (const x of d.doubleTick) land(p, th.uid, all, srcOf(x.card), true);
    // Nightmare Fuel: after the landing, so the number on its chip is what lands next. Not where none of it landed, nor on what it runs in.
    if (p.port.things().some((x) => x.uid === th.uid && x.left > 0 && x.left < left)) grow(p, th.uid, d.grows ?? []);
  }
}

/** A thing's Creeped Out grows by each copy's share of it, one after the other, credited to that copy's card. */
function grow(g: Giver, uid: number, by: readonly DreadPower[]): void {
  for (const x of by) give(g, uid, share(creepOf(g.s, uid), x.n), srcOf(x.card));
}

// ---- the words' acts -----------------------------------------------------------------------------------------------------

/** A reader that reads no Creeped Out says so (T5 r8, looker-first-timer F3): on its thing, or on what is loose. */
const none = (w: WordAct, uid: number | null): void => (uid === null ? w.port.emit("dread:none", 0) : w.port.emit("dread:none", 0, uid));

/** A card gives every loose thing n Creeped Out, once (Cold Spot counts its n: ops/turn.ts). */
export function giveLoose(w: WordAct, n: number): void {
  for (const th of w.kit.reached()) give(w, th.uid, n, srcOf(cardNow(w.port)));
}

function apply(ev: PoolCardEv, w: WordAct): void {
  const src = srcOf(cardNow(w.port));
  const reached = (): readonly ThingView[] => w.kit.reached();
  switch (ev) {
    case "creep":
      if (w.aim !== undefined) give(w, w.aim.uid, w.n, src);
      return;
    case "creepLoose":
      return giveLoose(w, w.n);
    case "doubleCreep": {
      if (w.aim === undefined) return;
      const has = creepOf(w.s, w.aim.uid);
      if (has === 0) return none(w, w.aim.uid);
      give(w, w.aim.uid, has, src);
      return;
    }
    case "doubleCreepLoose": {
      const all = reached().map((th) => [th.uid, creepOf(w.s, th.uid)] as const);
      if (all.every(([, has]) => has === 0)) return none(w, null);
      for (const [uid, has] of all) give(w, uid, has, src);
      return;
    }
    case "scareByCreep": {
      if (w.aim === undefined) return;
      const has = creepOf(w.s, w.aim.uid);
      if (has === 0) return none(w, w.aim.uid);
      w.kit.frighten(w.aim.uid, share(has, w.n));
      return;
    }
    case "copyCreep": {
      if (w.aim === undefined) return;
      const x = share(creepOf(w.s, w.aim.uid), w.n);
      if (x === 0) return none(w, w.aim.uid);
      for (const th of reached()) if (th.uid !== w.aim.uid) give(w, th.uid, x, src);
      return;
    }
    case "tickNow": {
      const d = peek(w.s);
      let landed = 0;
      for (const th of reached()) {
        const st = d?.creep[key(th.uid)];
        if (d === undefined || st === undefined || total(st) === 0) continue;
        const parts = split(st, w.n);
        delete d.creep[key(th.uid)];
        const n = parts.reduce((a, [, k]) => a + k, 0);
        w.port.emit("dread:cashed", n, th.uid);
        for (const [from, k] of parts) land(w, th.uid, k, from);
        landed += n;
      }
      if (landed === 0) none(w, null);
      return;
    }
    case "creepByFright":
      for (const th of reached()) give(w, th.uid, share(w.kit.frightOf(th), w.n), src);
      return;
    case "blockByCreep": {
      const x = share(
        w.kit.loose().reduce((a, th) => a + creepOf(w.s, th.uid), 0),
        w.n,
      );
      if (x === 0) return none(w, null);
      w.port.block(x);
      return;
    }
    case "creepLooseByNoise": {
      if (w.s.noise === 0) w.port.emit("dread:quiet", 0);
      const x = share(w.s.noise, w.n);
      for (const th of reached()) give(w, th.uid, x, src);
      return;
    }
    case "haunt":
    case "hauntTwo":
      mine(w.s).haunt.push({ card: cardNow(w.port), n: w.n, ...(ev === "hauntTwo" ? { twice: true as const } : {}) });
      w.port.emit("power", w.n);
      return;
    case "contagion":
      mine(w.s).contagion.push({ card: cardNow(w.port), n: w.n });
      w.port.emit("power", w.n);
      return;
    case "creepGrowsNow":
    case "creepGrows": {
      const down: DreadPower = { card: cardNow(w.port), n: w.n };
      (mine(w.s).grows ??= []).push(down);
      w.port.emit("power", w.n);
      if (ev === "creepGrowsNow") for (const th of reached()) grow(w, th.uid, [down]);
      return;
    }
    case "creepLeft":
      (mine(w.s).left ??= []).push({ card: cardNow(w.port), n: w.n });
      w.port.emit("power", w.n);
      return;
    case "doubleTick":
      mine(w.s).doubleTick.push({ card: cardNow(w.port), n: 1 });
      w.port.emit("power", 0);
      return;
    case "barsOnOwnRun": {
      const d = mine(w.s);
      d.ownRun = (d.ownRun ?? 0) + w.n;
      return;
    }
    default:
      throw new Error(`the Dread has no word ${String(ev)}`);
  }
}

// ---- the points ----------------------------------------------------------------------------------------------------------

const at: Points = {
  // Creepy Doll: every thing the fight starts with is Creeped Out.
  init: (p) => {
    if (!p.ctx.r.creepy_doll) return;
    for (const th of p.port.things()) give(p, th.uid, DREAD_TROPHY.doll, NONE, "doll");
  },
  turnStart: ({ s, port }) => {
    const d = peek(s);
    if (d !== undefined) forgetGone(d, port);
  },
  beforeLoud: (p) => tick(p),
  // Lights Flicker's door: what its card runs in puts up its share of its push as bars, named where it puts them up.
  // Contagious: a thing that runs in hands its Creeped Out to the room.
  ran: (p) => {
    const d = peek(p.s);
    const own = d?.ownRun ?? 0;
    if (own > 0) {
      const x = Math.floor((p.kit.pushOf(p.th) * own) / 100);
      if (x > 0) {
        p.s.bars += x;
        p.port.emit("dread:held", x, p.th.uid);
      }
    }
    if (d === undefined || d.contagion.length === 0) return;
    const all = total(d.creep[key(p.th.uid)]);
    if (all <= 0) return;
    for (const c of d.contagion) for (const th of p.kit.loose()) give(p, th.uid, share(all, c.n), srcOf(c.card));
  },
  // Lights Flicker's card is done: its run-in has run, and the bars it put up stand.
  played: ({ s }) => {
    const d = peek(s);
    if (d !== undefined && (d.ownRun ?? 0) > 0) d.ownRun = 0;
  },
  // A door: what it shut in leaves its stacks behind, under Nightmare Fuel on every loose thing. The Doorman's second form
  // is on the board by now, so it starts with the first one's.
  door: (p) => {
    const d = peek(p.s);
    if (d === undefined) return;
    const all = forgetGone(d, p.port);
    for (const x of d.left ?? []) for (const th of p.kit.loose()) give(p, th.uid, share(all, x.n), srcOf(x.card));
  },
  // What gets out is half as Creeped Out, rounded down (LN152); Glow Stick gives a burst's more after.
  out: (p) => {
    const d = peek(p.s);
    const st = d?.creep[key(p.th.uid)];
    if (d !== undefined && st !== undefined && total(st) > 0) {
      const half = Object.fromEntries(split(st, 50));
      d.creep[key(p.th.uid)] = half;
      p.port.emit("dread:halved", total(half), p.th.uid);
    }
  },
  burst: (p) => {
    if (p.ctx.r.glow_stick) give(p, p.th.uid, DREAD_TROPHY.glow, NONE, "glow");
  },
  // Found Footage's price: a Creeped Out thing pushes more in the cage.
  push: ({ s, ctx, th, push, told }) => {
    if (!ctx.r.found_footage || creepOf(s, th.uid) <= 0) return push;
    told?.("found_footage", DREAD_TROPHY.footagePush);
    return push + DREAD_TROPHY.footagePush;
  },
};

// ---- the words -------------------------------------------------------------------------------------------------------------

/** A share in percent as a person says it before a noun: "half", "⅓ of", "twice", "all". */
function shareWord(n: number): string {
  switch (n) {
    case 25:
      return "¼ of";
    case 33:
      return "⅓ of";
    case 50:
      return "half";
    case 75:
      return "¾ of";
    case 100:
      return "all";
    case 150:
      return "1½ times";
    case 200:
      return "twice";
    case 300:
      return "three times";
    case 400:
      return "four times";
    default:
      return `${n}% of`;
  }
}

/** What a stack does as it grows by `n` percent a copy, `n` added up over the copies down: "doubles", "doubles twice". */
const grown = (n: number): string => (n === 100 ? "doubles" : n % 100 === 0 ? `doubles ${n === 200 ? "twice" : `${n / 100} times`}` : `grows by ${shareWord(n)}`);

/** What a cash-in turns Creeped Out into: "Fright ×3" (as asked, 2026-12-23: a picture needs the room "quadruple" took). */
const asFright = (k: number): string => (k === 100 ? "Fright" : k % 100 === 0 ? `Fright ×${k / 100}` : `${k}% as much Fright`);

/** A word's clause on a card, lower case; an aimed word said of `who`. */
function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  const a = who === "a thing";
  switch (ev) {
    case "creep":
      return `give ${who} Creeped Out ${num}`;
    case "creepLoose":
      return `give every loose thing Creeped Out ${num}`;
    case "doubleCreep":
      return a ? "double a thing's Creeped Out" : "double its Creeped Out";
    case "doubleCreepLoose":
      // The coordinator's words, 2026-12-23.
      return "all Creeped Out doubles";
    case "haunt":
      return `this fight, each turn's first card gives every loose thing Creeped Out ${num} before it lands`;
    case "hauntTwo":
      return `this fight, your first 2 cards each turn both give every loose thing Creeped Out ${num}`;
    case "tickNow":
      return `all Creeped Out becomes ${asFright(k)}`;
    case "scareByCreep":
      return k === 100 ? `frighten ${who} by its Creeped Out` : `frighten ${who} by ${shareWord(k)} its Creeped Out`;
    case "creepByFright":
      return `every loose thing gains Creeped Out equal to ${shareWord(k)} its Fright`;
    case "blockByCreep":
      return `gain ${said.block} equal to ${shareWord(k)} the loose Creeped Out`;
    case "copyCreep":
      return `copy ${shareWord(k)} ${a ? "a thing's" : "its"} Creeped Out onto the rest`;
    case "contagion":
      return `this fight, what runs in copies ${k === 100 ? "" : `${shareWord(k)} `}its Creeped Out onto the rest`;
    case "creepGrows":
      return `this fight, Creeped Out ${grown(k)} as it lands`;
    case "creepGrowsNow":
      return `Creeped Out ${grown(k)} now and, this fight, as it lands`;
    case "creepLeft":
      return `this fight, each door passes ${k === 100 ? "" : `${shareWord(k)} `}its Creeped Out on to what is loose`;
    case "doubleTick":
      return "this fight, Creeped Out lands once more each turn";
    case "creepLooseByNoise":
      return `every loose thing gains Creeped Out equal to ${shareWord(k)} the big noise`;
    case "barsOnOwnRun":
      // This card's own run-ins alone: "what runs in puts up its push in bars" read as the whole turn's (a first-time player, 2026-12-22).
      return `put up bars for ${k === 100 ? "" : `${shareWord(k)} `}the push it drives in`;
    default:
      return ev;
  }
}

/** The family's events, as the narration says them; `names` the thing each is about. */
function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names.length === 0 ? null : names.join(" and ");
  const thing = it ?? "A thing";
  switch (ev) {
    case "dread:creeped":
      return `${thing} is Creeped Out ${n}.`;
    case "dread:bedtime":
      return `Incident Report: ${it ?? "a thing"} is Creeped Out ${n}.`;
    case "dread:doll":
      return `Creepy Doll: ${it ?? "a thing"} is Creeped Out ${n}.`;
    case "dread:glow":
      return `Glow Stick: ${it ?? "a thing"} is Creeped Out ${n}.`;
    case "dread:ticked":
      return `Creeped Out lands on ${it ?? "a thing"}: ${n} Fright.`;
    case "dread:blackout":
      return `Blackout Curtains: Creeped Out frightens ${it ?? "a thing"} one more time for each Spooked: ${n} Fright.`;
    case "dread:cashed":
      return `${thing} takes ${n} Fright, and its Creeped Out is gone.`;
    case "dread:halved":
      return `${it === null ? "Its" : `${it}'s`} Creeped Out halves to ${n}.`;
    case "dread:footage":
      return `Found Footage: ${it ?? "a thing"} takes ${n} Fright that went past another thing's nerve.`;
    case "dread:nightLight":
      return `Night Light: ${n} Fright past ${it === null ? "its" : `${it}'s`} nerve makes no panic.`;
    case "dread:held":
      return `${thing} runs in, and puts up ${n} ${n === 1 ? "bar" : "bars"}.`;
    case "dread:none":
      return it === null ? "Nothing loose is Creeped Out: there is none to read." : `${it} is not Creeped Out: there is none to read.`;
    case "dread:quiet":
      return "There is no big noise this turn to read.";
    default:
      return null;
  }
}

// ---- what each word grows with (scales.ts; plan.scalesSaid words each) --------------------------------------------------

const GROWS: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  doubleCreep: "its Creeped Out",
  scareByCreep: "its Creeped Out",
  copyCreep: "its Creeped Out",
  contagion: "its Creeped Out",
  tickNow: "Creeped Out on what is loose",
  doubleCreepLoose: "Creeped Out on what is loose",
  blockByCreep: "Creeped Out on what is loose",
  doubleTick: "Creeped Out on what is loose",
  creepGrows: "Creeped Out on what is loose",
  creepGrowsNow: "Creeped Out on what is loose",
  creepByFright: "Fright on what is loose",
  creepLooseByNoise: "the big noise this turn",
  barsOnOwnRun: "the push of each runner",
};

// ---- worth ---------------------------------------------------------------------------------------------------------------

/**
 * The fight a Dread card or trophy is worth its play on, value.ts `A_FIGHT`'s fight read for Creeped Out: the turns a
 * fight lasts, the things loose when a card lands, the landings a stack given in a fight's middle still meets, the stack
 * a reader meets (Under the Bed's), the doors a fight shuts, the bursts and a thing's hit, and the share of decks that
 * make Creeped Out, the cards of such a deck that give it in a fight, and the share of its landings past a nerve; a
 * boss's trophy meets a deck past its first act, whose stacks are `late` times a common maker's.
 */
const FIGHT = { turns: 3, loose: 1.5, ticks: 2, stack: 4, doors: 2, bursts: 0.3, hit: 5, makers: 0.5, gives: 3, past: 0.25, late: 2 } as const;

/** The landings of `n` given every turn, each adding to the last: 1 + 2 + ... over a fight's turns (Overnight Challenge). */
const piled = (n: number): number => (n * FIGHT.turns * (FIGHT.turns + 1)) / 2;

/** One play of a word, in health, on the fight a card meets (value.ts `opWorth`, `CardFight`). */
function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const fright = (x: number): number => FOE_HP * Math.min(Math.max(0, x), k.nerve);
  const f = FIGHT;
  switch (ev) {
    case "creep":
      return fright(n * f.ticks);
    case "creepLoose":
      return fright(n * f.ticks) * f.loose;
    case "doubleCreep":
      return fright(f.stack * f.ticks);
    case "doubleCreepLoose":
      return fright(f.stack * f.ticks) * f.loose;
    case "haunt":
      return fright(piled(n)) * f.loose;
    // The second card's give lands from the next turn on: a turn's give fewer than twice the first's.
    case "hauntTwo":
      return fright(2 * piled(n) - n * f.turns) * f.loose;
    // It lands its share now and spends the landings the stacks had left.
    case "tickNow":
      return (fright(share(f.stack, n)) - fright(f.stack * (f.ticks - 1))) * f.loose;
    case "scareByCreep":
      return fright(share(f.stack, n));
    case "creepByFright":
      return fright(share(Math.floor(k.nerve / 2), n) * f.ticks) * f.loose;
    // Block a card's cage word makes is a point of health, up to the hits a turn brings (value.ts `opWorth`).
    case "blockByCreep":
      return Math.min(share(f.stack * f.loose, n), f.hit * f.loose);
    case "copyCreep":
      return fright(share(f.stack, n) * f.ticks) * (f.loose - 1);
    // One run-in a fight hands its stack to the room.
    case "contagion":
      return fright(share(f.stack, n) * f.ticks) * f.loose;
    // A stack that doubles lands 1, 2 and 4 times itself over a fight's turns, where it would have landed three times.
    case "creepGrows":
      return fright(share(f.stack, n) * (f.turns + 1)) * f.loose;
    // One doubling sooner: 2, 4 and 8 times.
    case "creepGrowsNow":
      return fright(share(f.stack, n) * (2 * (f.turns + 1) + f.turns)) * f.loose;
    // Priced as Contagious's: one thing a fight leaves its stack to the room.
    case "creepLeft":
      return fright(share(f.stack, n) * f.ticks) * f.loose;
    case "doubleTick":
      return fright(f.stack * f.ticks) * f.loose;
    case "creepLooseByNoise":
      return fright(((k.noise * n) / 100) * f.ticks) * f.loose;
    // The bars of what the cash-in runs in: the room's push, which the door then needs no card to cover.
    case "barsOnOwnRun":
      return BAR * Math.min(share(k.push, n), 2 * k.push) * f.loose;
    default:
      return 0;
  }
}

/**
 * The chance a cage that takes a thing in with panic is short of it, so the panic costs a bar's price (a draft number):
 * the next landing's Fright past a thing's nerve is panic as it runs in with his first card, before his hand is played.
 */
const SHORT = 0.5;

/**
 * The most a cash-in kept in his hand (Lights Flicker) lands of a stack, in percent; 0 with none. Counted at the leaf with
 * the landings the stack still has, so a search keeps the card until it runs a thing in (2026-12-22).
 */
function cashHeld(es: EncSim): number {
  const at = es.enc.piles.hand.flatMap((h) => faceOf(es.game, es.run, h.uid)?.effect ?? []);
  return Math.max(0, ...at.map((o) => (o.op === "mech" && o.id === CAGE && o.ev === "tickNow" && typeof o.n === "number" ? o.n : 0)));
}

/**
 * The family's state at a search's leaf, in health (value.ts `cageValue`; judge-buildable 5): the next two landings on
 * each loose thing, as far as its nerve left (Overnight Challenge's gives first, Double Feature's and Blackout Curtains'
 * landings more, Nightmare Fuel's growth between the two), less the panic the next landing puts past its nerve (none under
 * Night Light, nor under Found Footage while another thing is loose), and Contagious handing the largest stack to the room. A2 r1's lesson for the leaf: what the next hand meets is priced, or the search stacks a thing past its nerve for
 * nothing. A scratch reading (the Dread's fourteen with the starter, 56 Hard fights, the measuring player): without the
 * panic term the player lost 27.6 health a fight, with it 26.1.
 */
function value(es: EncSim, s: CageState, ctx: RuleCtx): number {
  const d = peek(s);
  if (d === undefined || es.enc.outcome !== null) return 0;
  const loose = es.enc.enemies.filter((e) => !s.inCage.includes(e.uid));
  if (loose.length === 0) return 0;
  const haunt = d.haunt.reduce((a, h) => a + h.n, 0);
  const cash = cashHeld(es);
  const times = (d.grows ?? []).reduce((a, x) => a * (1 + x.n / 100), 1);
  let v = 0;
  let most = 0;
  for (const e of loose) {
    const stack = total(d.creep[key(e.uid)]);
    most = Math.max(most, stack);
    const spooks = ctx.r.blackout ? s.spooked.filter((u) => u === e.uid).length : 0;
    const lands = (stack + haunt + (stack + haunt) * times + haunt) * (1 + spooks + d.doubleTick.length);
    v += FOE_HP * Math.min(lands + share(stack, cash), e.hp);
    const first = (stack + haunt) * (1 + spooks + d.doubleTick.length);
    const spills = ctx.r.night_light || (ctx.r.found_footage && loose.length > 1);
    if (!spills && first > e.hp) v -= BAR * (first - e.hp) * SHORT;
  }
  // Down before anything is Creeped Out, it is worth what it does to a common maker's stack.
  v += FOE_HP * FIGHT.stack * (times - 1);
  v += FOE_HP * d.contagion.reduce((a, c) => a + share(most, c.n), 0) * (loose.length - 1);
  return v;
}

// ---- the count on the screen (LN172, LN174, LN229) ------------------------------------------------------------------------

/** The Fright one landing brings a loose thing as things stand: what Overnight Challenge gives it first, then once more for each Spooked under Blackout Curtains and each Double Feature. */
function landingOn(s: CageState, r: RuleCtx["r"], uid: number): number {
  const d = peek(s);
  if (d === undefined) return 0;
  const haunt = d.haunt.reduce((a, h) => a + h.n + (r.bedtime ? DREAD_TROPHY.bedtime : 0), 0);
  const spooks = r.blackout ? s.spooked.filter((u) => u === uid).length : 0;
  return (total(d.creep[key(uid)]) + haunt) * (1 + spooks + d.doubleTick.length);
}

/**
 * What Creeped Out does to one thing now, for its chip's hover, and the Fright his next card lands with it (`lands`: 0
 * once this turn's first card is done, and for a thing in the cage), which its nerve bar shows as still to come.
 */
export function creepedNow(s: CageState, r: RuleCtx["r"], uid: number, first: boolean): { readonly tip: string; readonly lands: number } {
  if (s.inCage.includes(uid)) {
    const push = r.found_footage ? ` It pushes ${DREAD_TROPHY.footagePush} more for it.` : "";
    return { tip: `It takes none in the cage.${push} If the cage bursts, it keeps half.`, lands: 0 };
  }
  const n = landingOn(s, r, uid);
  const grows = (peek(s)?.grows ?? []).reduce((a, x) => a + x.n, 0);
  if (grows > 0) return { tip: `Your ${first ? "next card" : "first card next turn"} also gives it ${n} Fright, and then its Creeped Out ${grown(grows)}. So on every turn, until it is shut in.`, lands: first ? n : 0 };
  if (first) return { tip: `Your next card also gives it ${n} Fright. So does your first card every turn, until it is shut in.`, lands: n };
  return { tip: `Your first card next turn also gives it ${n} Fright, and so on every turn, until it is shut in.`, lands: 0 };
}

/**
 * Creeped Out in a sentence, for a card's or a page's word: from the rule as it stands, what lands, when, what ends it
 * and what halves it. A thing's own chip says what it does to that thing now (`creepedNow`).
 */
export const CREEPED_TIP = "Creeped Out: with your first card each turn it takes this much Fright. It stays until it is shut in or a card cashes it in, and a burst halves it.";

function counts(): readonly CountDef[] {
  return [
    {
      id: "creeped",
      name: "Creeped Out",
      on: "foe",
      read: (es, s) => {
        const c = s as unknown as CageState;
        const out: Record<number, number> = {};
        for (const e of es.enc.enemies) out[e.uid] = creepOf(c, e.uid);
        return out;
      },
      set: (es, s, n, foe) => {
        const c = s as unknown as CageState;
        const to = Math.max(0, Math.round(n));
        for (const e of es.enc.enemies) {
          if (foe !== undefined && e.uid !== foe) continue;
          if (to > 0) mine(c).creep[key(e.uid)] = { [NONE]: to };
          else delete peek(c)?.creep[key(e.uid)];
        }
      },
      says: "My creepy cards put it on, and it stays until the thing is shut in or a card cashes it in. With my first card each turn it frightens the thing that much again. A burst halves it.",
      // Raised by a card, and by the turn where a burst gives it (Glow Stick); lowered by a card
      // (Lights Flicker spends it) and by the turn (a burst halves it). Taken away, the first card of the turn frightens
      // nothing more. A3 r1 fixer: the claims name the card alone, as Hype's do, for the counts reading's deck holds no
      // Glow Stick, so no turn raised it in 62 fights (ask A3-count-turn-makers).
      claims: { raisedBy: ["card"], loweredBy: ["card", "turn"], does: [{ move: "hurts", when: "card" }] },
      mechanic: "the cage",
    },
  ];
}

// ---- the trophies --------------------------------------------------------------------------------------------------------

const T = DREAD_TROPHY;

/** The six trophies that act on Creeped Out (content/pool/skeleton.ts builder P-dread): their words from the numbers above, and their worth a fight. */
const TROPHIES: Partial<Readonly<Record<TrophyKey, TrophyRule>>> = {
  creepy_doll: {
    text: () => `Each fight starts with every thing Creeped Out ${T.doll}.`,
    worth: () => FOE_HP * T.doll * FIGHT.turns * FIGHT.loose,
  },
  bedtime: {
    text: () => `The thing with the most nerve starts each fight Creeped Out ${PLAIN.bedtime.creep + T.bedtime}. Creeped Out you give is ${T.bedtime} more.`,
    worth: () => FOE_HP * T.bedtime * FIGHT.ticks * FIGHT.gives * FIGHT.loose * FIGHT.makers,
  },
  glow_stick: {
    text: () => `The first thing you aim at each fight gains Creeped Out ${PLAIN.glow_stick.creep}, and so does each a burst lets out.`,
    worth: () => FOE_HP * T.glow * FIGHT.ticks * FIGHT.bursts * FIGHT.loose,
  },
  // The panic a landing past a nerve puts on a thing, each point of which pushes the bars once it is in.
  night_light: {
    text: () => `${plainSaid("night_light")} Creeped Out past a thing's nerve makes no panic.`,
    worth: () => BAR * FIGHT.stack * FIGHT.turns * FIGHT.past * FIGHT.makers,
  },
  // 2026-12-22: a first-time player could not read "Creeped Out lands once more on a Spooked thing for each Spooked on it."
  blackout: {
    text: () => `${plainSaid("blackout")} Creeped Out lands once more each turn for each Spooked on the thing.`,
    worth: () => FOE_HP * FIGHT.stack * FIGHT.turns * FIGHT.makers * FIGHT.makers,
  },
  // What goes past a nerve lands on another thing in place of panic (a point of Fright and a bar's push each), less the
  // price: a Creeped Out thing in the cage half the turns pushes more.
  found_footage: {
    text: () => `${plainSaid("found_footage")} Creeped Out past a nerve lands on the loose thing nearest its own. Price: Creeped Out things push ${T.footagePush} more.`,
    worth: () => (FOE_HP + BAR) * FIGHT.stack * FIGHT.late * FIGHT.turns * FIGHT.past * FIGHT.loose * FIGHT.makers - BAR * T.footagePush * FIGHT.turns * 0.5 * FIGHT.makers,
  },
};

export const dread: Family = {
  id: "dread",
  part: "P-dread",
  words: POOL_WORDS.dread,
  fresh: (): Json => fresh(),
  apply,
  text,
  worth,
  now,
  grows: GROWS,
  // Contagious's Creeped Out now, said of the loose things its rule has just named.
  // Double Feature gives its Creeped Out first, and then says what "it" does (as asked, 2026-12-23).
  // Nightmare Fuel's door is said in the sentence of its growth, which has just named the Creeped Out.
  joins: (ev, k, q, last, said) =>
    ev === "creepLeft" && k === 100 && (last.ev === "creepGrows" || last.ev === "creepGrowsNow")
      ? `${last.text}. Each door passes it on`
      : ev === "doubleTick" && last.ev === "creepLoose"
        ? `${last.text}. This fight, it lands once more each turn`
      : ev === "creepLoose" && last.ev === "contagion"
        ? `${last.text}, +${q(() => "")} now`
        : (ev === "creepByFright" || ev === "creepLooseByNoise") && last.ev === "creepLoose"
          ? `${last.text}, plus ${ev === "creepByFright" ? `${shareWord(k)} its Fright` : `${shareWord(k)} the big noise`}`
          : null,
  line,
  counts,
  value,
  at,
  trophies: TROPHIES,
  shown: (s, _ctx, say) => {
    const d = s.fam?.dread;
    if (d === undefined) return { fight: [], turn: [] };
    const sum = (ps: readonly DreadPower[]): number => ps.reduce((n, p) => n + p.n, 0);
    const down: readonly (readonly [PoolCardEv, readonly DreadPower[]])[] = [["haunt", d.haunt], ["contagion", d.contagion], ["creepGrows", d.grows ?? []], ["creepLeft", d.left ?? []], ["doubleTick", d.doubleTick]];
    return { fight: down.flatMap(([ev, ps]) => (ps.length > 0 ? [say(ev, ev === "doubleTick" ? ps.length : sum(ps))] : [])), turn: [] };
  },
  // Creeped Out, for Never Seen This Before's and Prop Box's list (TT-0.4).
  marks: { names: ["Creeped Out"], on: (s, th) => (creepOf(s, th.uid) > 0 ? ["Creeped Out"] : []) },
};
