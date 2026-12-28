// The Work (2.3 to 2.10, section 3): the course fires once, left to right, laid cards and built things alike. One pure
// function of the course's state, a row and a port onto the fight (types.ts `WorkPort`), as section 16.1 asks; it
// reads the encounter by no other way. `docs/yard/delve/mechanic/synthesis/sim.ts` is the executable reference where
// the document's words leave a case open. Owned by the T4 unit "work"; the architect wrote the signatures.
//
// Where the words leave a case open, this follows sim.ts:
//   - a prop's new blocks come at the end of the Work, so the face moves for the next one (sim.ts `work`, `grow`);
//   - Topple throws down only drystone walls, not the Fold (sim.ts `fire`, "topple");
//   - on the meadow (key `fell`) the front foe is lit by the light of Wren's lamp, for Dazzle and for `litTier`
//     (sim.ts `lit`);
//   - a card laid over a flat wall under `wallFlat` "open" sends the wall to the discard pile before the Work fires
//     (sim.ts `wallOpen`).
// The Work stops the moment the fight ends (`port.over()`), so nothing to the right of the killing blow fires or digs; the
// card that struck it still pays the run what it says (`PAYS_RUN`).
//
// The three roads (T3 rounds 5 and 6 with LN92's five changes; synthesis 2.4, 6.1, promises 25, 28 and 29) read their
// counts from standing.ts, the one place the leaf and the words read them too. Where the document leaves a case open:
//   - a card laid reads the Fold as it has fired, so one to the left of a Fold lying flat, or of one laid with it, gives the
//     walls nothing, and a Fold laid next to a wall mends it or has it hit as any card laid there would;
//   - under `temperCopies` "add" (A3 r1 cap 4, as decided) every Temper to an edge's left lifts it and the lifts add, and
//     each rings in a Work it lifts; under "largest" a Temper rings only when it lifts the edges higher than a Temper
//     that fired before it this Work, so a second Temper changes nothing, the noise included;
//   - under `foldCopies` "add" (A3 r1 cap 5, as decided) what every Fold standing gives adds up and each rings;
//     under "largest" a Fold rings only while it is the Fold that gives, so a second Fold is a wall and nothing
//     more, the noise included (T5 r10, LN111);
//   - a Temper that keeps its block (its card's `beside` off: B1, the pool's Temper) reads the edges to its right at
//     every Work, as one beside the course reads the row;
//   - Drive Home's hits are separate (B2): each lands on the foes its op names as they stand, so a hit that fells the
//     front foe moves the rest on, and each draws its own snap;
//   - a hit with `overflow` (S38) carries what it dealt past its foe's health and Guard on to the foe behind, as one more
//     hit, that many times as hard (2026-12-22: read off what core dealt, Rise and Undermined in it). Under a Long Handle
//     every hit does, as hard as it is.

import type { About, AtBlock, Built, CourseCardData, CourseOp, CourseState, Dealt, FeedKind, FoeRef, InHand, LaidCard, Size, Stand, StatusWord, Tier, WallData, Where, Who, WorkFn, WorkPort, WorkRules } from "../types.ts";
import { FROM_HAND, STATUS_WORDS } from "../types.ts";
import { driveHits, foldGives, goesBeside, perCount, temperTiers, toppleHits } from "./standing.ts";
import { atPoint, atWorkStart, heldInWork, openFace, startTiers } from "./keepsakes.ts";
import { closedUp } from "./foes/gaps.ts";
import { covered, shade, shieldOver, shutBlocks } from "./foes/index.ts";
import { trodden } from "./foes/steps.ts";
import { breakStones } from "./foes/stones.ts";
import { cracksFrom, marksOn } from "./ops/blocks.ts";
import { besideBlocks, cairnStands, countOf, guardsNow, isCairn, isLight, isLit, isOtherWall, isWall, leftInHand, onCourse, works } from "./ops/counts.ts";
import { lightSet } from "./ops/lights.ts";
import { burnOre, dig, digsAnywhere, digsHere, faceOps, hitsWithDig, isDigger, oreBeyondOf, oreDugOf, shakeLoose } from "./ops/dig.ts";
import { liftNamed } from "./ops/row.ts";
import { setOn } from "./age.ts";
import { countedEdges, edgeAt, edgesOn, honeAfter, keptTiers } from "./ops/edges.ts";
import type { FireCtx, HitGives, Placed, Slot, StrikeOpts, WorkCtx, WorkScratch } from "./ops/family.ts";
import { QUIET_POOL_PORT } from "./ops/family.ts";
import { firePool, isPoolOp, liftHit, liftsHits, rideFall, rideHit, ridesFall } from "./ops/index.ts";
import { falls, foldHits, gain as gainHealth, strikesOff } from "./ops/walls.ts";
import { idleAt, liftAfter, magnitudeAt, sizeAt, standingTier, stepsAt } from "./tiers.ts";

/** Whether a built thing holds block `x`. A thing beside the course (`at` -1, `width` 0) holds none. */
const holds = (b: Built, x: number): boolean => b.at >= 0 && b.at <= x && x < b.at + b.width;

/**
 * A flat drystone wall's block may be laid over under `wallFlat` "open" (sim.ts `layOver`); a spike's never is, nor a
 * wall whose own `fall` keeps its block lying flat (A3 r1 S16: Turf Wall).
 */
const open = (b: Built, r: WorkRules): boolean => b.flat && r.t.wallFlat === "open" && r.data(b.card).kind === "stands" && r.data(b.card).wall?.fall !== "flat";

/**
 * The ops that pay the run, not the fight. A card whose own hit ends the fight still does these. Regression (2026-12-22,
 * played on Hard): Lucky Find paid no ore for the last foe of a fight, nor did Struck Lode shake any loose.
 */
const PAYS_RUN: ReadonlySet<CourseOp["op"]> = new Set<CourseOp["op"]>(["oreOnFall", "loose", "forgeFree", "mend"]);

/**
 * The blocks a word names from a card whose last block is `end`, on a course of `len` blocks (2.4). Nothing points left.
 * A thing beside the course fires before block 1: "next" reaches block 1 from there, and "right" every block (A3 r1
 * P-lamplight, LN167 R2: Light the Room beside the course lifts every card laid).
 */
function reach(at: Where, end: number, len: number): number[] {
  const first = Math.max(0, end + 1);
  switch (at) {
    case "next":
      return first < len ? [first] : [];
    case "right":
      return Array.from({ length: Math.max(0, len - first) }, (_, i) => first + i);
  }
}

type FoldOp = Extract<CourseOp, { readonly op: "foldMend" }>;

/** Ring Wall's op on a card, if it has one. */
const foldOf = (d: CourseCardData): FoldOp | undefined => d.ops.find((op): op is FoldOp => op.op === "foldMend");

/** Whether a card is a Temper: it lifts edges by the edges laid (`edgeTier`). */
const isTemper = (d: CourseCardData): boolean => d.ops.some((op) => op.op === "edgeTier");

/** Where a Temper's lift reaches: every edge to its right, or under a deal the next card alone. */
const temperAt = (d: CourseCardData): Where => d.ops.find((op) => op.op === "edgeTier")?.at ?? "right";

/** Whether an op's word reaches `where` ("next" or "right") by its `at` (2.4): what `nextEmpty` says found nothing. */
const reaches = (op: CourseOp, where: Where): boolean => "at" in op && op.at === where;

/** What a fire is about, for its words: the card and its block; a thing beside the course has no block. */
const aboutAt = (card: number, b: number): About => (b < 0 ? { card } : { card, block: b });

/** Whether every foe is lit now (2.11): a light is lit, the one count of light (ops/counts.ts `isLit`; A4 r2, LN444). */
export function lit(c: CourseState, data: (card: string) => CourseCardData): boolean {
  return isLit(c, data);
}

/**
 * Blocks a card may be laid in on turn `turn`, block by block (2.2): nothing built there (a flat wall's block is open
 * only under `wallFlat` "open"; a thing standing beside the course holds none), and not under rime (`rime.at`, then the
 * rightmost blocks otherwise free, `rime.n` in all, through `rime.until`). When that leaves no block, the course is full (rule
 * course.full): every block a thing stands in may be laid over, and the thing goes to the discard pile as the Work
 * starts. Built things and rime once filled the course for good, and the fight never ended (T5 r3, LN32 (2), S1).
 */
export function freeBlocks(c: CourseState, turn: number, r: WorkRules): boolean[] {
  const shut = shutBlocks(c);
  const free = Array.from({ length: c.len }, (_, x) => !shut.has(x) && !c.built.some((b) => holds(b, x) && !open(b, r)));
  const rimed = Array.from({ length: c.len }, (_, x) => shut.has(x));
  if (turn <= c.rime.until) {
    const freezes = (x: number): void => {
      free[x] = false;
      rimed[x] = true;
    };
    const { at = [] } = c.rime;
    let n = c.rime.n - at.length;
    for (const x of at) if (free[x]) freezes(x);
    for (let x = c.len - 1; x >= 0 && n > 0; x--) {
      if (!free[x]) continue;
      freezes(x);
      n--;
    }
  }
  if (free.some((f) => f)) return free;
  return Array.from({ length: c.len }, (_, x) => !rimed[x] && c.built.some((b) => holds(b, x)));
}

/** Block by block, the thing that begins there, as a card laid on it finds it (`RowView.stands`). None where a foe holds the block shut. */
export function standsAt(c: CourseState, data: WorkRules["data"]): (Stand | null)[] {
  const shut = shutBlocks(c);
  return Array.from({ length: c.len }, (_, x) => {
    const b = shut.has(x) ? undefined : c.built.find((o) => o.at === x);
    if (b === undefined) return null;
    const d = data(b.card);
    return { width: b.width, ...(isCairn(d) ? { cairn: true as const } : {}), ...(d.takes === undefined ? {} : { takes: d.takes }) };
  });
}

/**
 * Whether the course is full as the Work starts (rule course.full): no block is free of what stands but those under
 * rime. Rime lasts through the turn it is read in (the course's `turnStart` clears it once past), so during a Work
 * `rime.n` is the count of rimed blocks.
 */
function full(c: CourseState): boolean {
  let unheld = 0;
  const shut = shutBlocks(c);
  for (let x = 0; x < c.len; x++) if (!shut.has(x) && !c.built.some((b) => holds(b, x))) unheld++;
  return unheld <= c.rime.n;
}

/** The face's block (2.9): the last block while the seam holds ore and nothing is built on it; null otherwise. */
export function faceOf(c: CourseState): number | null {
  const last = c.len - 1;
  return c.seam.ore > 0 && !trodden(c, last) && !c.built.some((b) => holds(b, last)) ? last : null;
}

/** The Fold the walls mend by now: which it is, how much more a wall mends, whom it strikes, and the kind it counts. */
type Fold = { readonly uid: number; readonly gives: number; readonly who: Extract<CourseOp, { readonly op: "foldMend" }>["who"] };

/**
 * Fires the course once (2.3). Mutates `c` and acts through `port`. Things beside the course fire first, in the order
 * they were set. Then each laid card and each built thing fires in its block at its tier (its instance tier, raised
 * by what stands or fired to its left this Work, by Temper if it is an edge, and by the tuning's `litTier` against a lit
 * foe); a card that stands is built when the Work reaches it and fires as it is built; a card on the face digs in place
 * of its ops when its tier reaches the seam; used-up cards leave the fight; the Work stops when the fight ends. Once the
 * row has fired, each card that says "after this Work" does it (`FireCtx.later`), then Long Shift's rounds; then a thing
 * built in it that goes beside the course moves there.
 */
export const work: WorkFn = (c, row, port, r, up) => {
  try {
    fireCourse(c, row, port, r, up);
  } finally {
    delete c.yet;
  }
};

const fireCourse: WorkFn = (c, row, real, r, up = 0) => {
  // Drop Your Guard (2026-12-24): only a Work it is laid in asks of each gain of Guard who gives it.
  const port: WorkPort = row.some((l) => l.data.ops.some((op) => op.op === "guardHits")) ? turning(real) : real;
  const t = r.t;
  const len = c.len;
  const slots = layOut(c, row, real, r);
  shade(c);
  /** Marks what lies under a foe's shield in the row (`Slot.under`), again once the foe has fallen in the Work; whether any does. */
  const shadeRow = (): boolean => {
    let any = false;
    slots.forEach((s, b) => {
      if (s !== null && (s.under = shieldOver(c, b, s.width) !== null)) any = true;
    });
    return any;
  };
  let shaded = shadeRow();
  const edges = edgesOn(slots);
  // The sand of the last Work (Salt the Ice, 2026-12-22): this Work spends all of it, laid on or not.
  const sand = c.sand ?? {};
  delete c.sand;
  /** By block, this Work: tiers gained from the left (`tier`), extra fires (`twice`), digs made quiet (`muffle`). */
  const gain = new Array<number>(len).fill(up);
  // A card laid over sanded blocks gains once, the most of any block it covers.
  for (const l of row) gain[l.at]! += Math.max(0, ...Array.from({ length: l.width }, (_, i) => sand[String(l.at + i)] ?? 0));
  const extra = new Array<number>(len).fill(0);
  const quiet = new Array<boolean>(len).fill(false);
  const builtNow: Built[] = [];
  /** The cards laid this Work: a snap answers their hits, not what stood before it (rule course.snaps, T5 r3). */
  const laidNow = new Set(row.map((l) => l.uid));
  /** The Work's scratch as the pool's families read and write it (ops/family.ts `WorkScratch`). */
  const w: WorkScratch = { picks: () => shutBlocks(c), gain, extra, quiet, faceAt: new Array<boolean>(len).fill(false), digGuard: Array.from({ length: len }, () => []), spread: new Array<boolean>(len).fill(false), lampAt: new Array<WorkScratch["lampAt"][number]>(len).fill(null), ore: oreBeyondOf(c), before: { ore: oreDugOf(c), burnt: c.burnt ?? 0, again: c.again ?? 0, againGone: c.againGone ?? 0 }, onHits: Array.from({ length: len }, (): HitGives[] => []), firedAt: new Array<Tier | null>(len).fill(null), widen: 0, sand: 0, sandOn: new Set(), again: [], backs: [], downs: [], caps: [], builtNow, laidNow, stopped: new Set(), cover: new Array<number>(len).fill(0), drops: [], lost: [] };
  /** What each fire does after this Work, in the order they fired (ops/family.ts `FireCtx.later`). */
  const later: { readonly at: number; readonly card: number; readonly tier: Tier; readonly times: number; readonly act: () => void }[] = [];
  /** The most a Temper that fired this Work lifts the edges by: a Temper that lifts no higher changes nothing. */
  let temperBest = 0;

  const lineFrom = (who: "front" | "farthest", b: number, end: number): readonly FoeRef[] => port.foesAsk?.line(who, b, end) ?? port.foes();
  const frontFrom = (b: number, end: number): FoeRef | undefined => lineFrom("front", b, end)[0];
  /** The blocks a thing that stands strikes from. */
  const from = (by: Placed | undefined): readonly [number, number] => (by === undefined || by.at < 0 ? [-1, -1] : [by.at, by.at + by.width - 1]);
  const litFoe = (foe: FoeRef, all: readonly FoeRef[]): boolean => lit(c, r.data) || (r.place === "fell" && all[0] === foe);
  /** The foes `who` names. A hit from blocks `b` to `end` finds the front and the farthest of the line it can reach from there (2026-12-22, course/foes; -1 beside the course). */
  const foesOf = (who: Who, b = -1, end = b): FoeRef[] => {
    const found = named(who, b, end);
    if (who === "farthest") last.add(found);
    else if (who !== "front") every.add(found);
    return found;
  };
  /** The foes found by a word for all of a kind ("every", "lit"), and not by a place in the line; and those found from the end of it. */
  const every = new WeakSet<readonly FoeRef[]>(), last = new WeakSet<readonly FoeRef[]>();
  const sweep = (foes: readonly FoeRef[]): Pick<StrikeOpts, "sweeps" | "every" | "last"> => ({ sweeps: foes.length > 1, every: every.has(foes), last: last.has(foes) });
  const named = (who: Who, b: number, end: number): FoeRef[] => {
    const all = port.foes();
    switch (who) {
      case "front":
        return lineFrom("front", b, end).slice(0, 1);
      case "farthest":
        return lineFrom("farthest", b, end).slice(-1);
      case "every":
        return [...all];
      case "lit":
        return all.filter((f) => litFoe(f, all));
      case "night":
        return all.filter((f) => port.night(f));
      // A3 r1 S44: the foes that came in this fight (Ambush).
      case "arrived": {
        const came = new Set(port.arrived());
        return all.filter((f) => came.has(f));
      }
    }
  };
  /**
   * Who a thing in block `b` strikes: every foe after Cast the Light in the block before it, else `who` (A3 r2, the
   * true-text C1: Topple's and a wall's strikes named their foes past the Work's spread).
   */
  const spreadAt = (b: number, who: Who): Who => (b >= 0 && w.spread[b] === true ? "every" : who);
  /** A wall stands on the course now: built, in a block, not flat. */
  const wallStands = (): boolean => c.built.some((b) => onCourse(b) && b.health > 0 && r.data(b.card).wall !== undefined);
  /**
   * Hits each foe that still stands for what `amount` gives it; a hit of nothing is not made. A foe that snaps, hit by a
   * card laid this Work and still standing while no wall stands on the course, snaps back at Wren at once (CourseFoeData
   * `snaps`); the Den Mother does whatever stands (`snapsPast`). A thing that stood before this Work strikes with no snap: the snap asks for the order of the row laid, and
   * the spikes that strike every foe at every Work (Light the Room, Struck Lode) drew a snap from each foe at each Work,
   * whatever the row (T5 r3, the spikes' acts in order).
   *
   * S38 (A3 r1): what a hit deals past what its foe needed to fall goes on to the first foe still standing behind it in the
   * line it came along, `overflow` times as hard, as one more hit that carries on the same way (2026-12-22: twice, so a
   * Crowbar breaks a weak front foe into the big one behind it). Under a Long Handle every hit's does, as hard as it is.
   */
  const strike = (card: number, foes: readonly FoeRef[], amount: (foe: FoeRef) => number, opts: StrikeOpts = {}): void => {
    const all = sweep(foes), b = opts.block ?? -1;
    const how: StrikeOpts = { ...opts, sweeps: all.sweeps === true || opts.sweeps === true, every: all.every === true || opts.every === true, last: all.last === true || opts.last === true };
    const times = atPoint("carries", { held: heldInWork(r), c, n: opts.overflow ?? 0 });
    const aim = opts.aim ?? ([b, b < 0 ? b : b + (slots[b]?.width ?? 1) - 1] as const);
    /** The line as the hit goes on through it. */
    const along = (): readonly FoeRef[] => (how.last === true ? [...lineFrom("farthest", ...aim)].reverse() : lineFrom("front", ...aim));
    port.strikes?.(card, how.every === true || opts.overflow !== undefined, opts.sweeps === true ? foes[0] : undefined);
    // Nobody is in reach of it, for the foes left are under the ground: stopped as any other hit, and the page strikes it through.
    if (foes.length === 0 && r.noHits !== true && lineFrom("front", b, b < 0 ? b : b + (slots[b]?.width ?? 1) - 1).length === 0) {
      const under = port.foes()[0], own = under === undefined ? 0 : amount(under);
      if (own > 0) port.stopped?.(card, under!, own + lifted(card, under!, opts));
    }
    // What goes on is of the hit alone: it spends no status of the next foe's.
    const { spends: _spends, ...on } = how;
    for (const first of foes) {
      const line = times > 0 ? along() : [];
      let f = first, left = strikeOne(card, f, amount, how) * times;
      while (left > 0 && !port.over()) {
        const now = along(), n = left;
        const next = line.slice(line.indexOf(f) + 1).find((y) => now.includes(y));
        if (next === undefined) break;
        if (opts.overflow === undefined) port.carries(card, b, next, n);
        f = next;
        left = strikeOne(card, f, () => n, on) * times;
      }
      if (port.over()) return;
    }
  };
  /** One hit of `strike`'s, and what is left of it where its foe fell. A foe that lies along the course has it in each piece the hit finds. */
  const strikeOne = (card: number, f: FoeRef, amount: (foe: FoeRef) => number, opts: StrikeOpts): number => {
    const b = opts.block ?? -1;
    for (const piece of port.foesAsk?.pieces(f, b, b < 0 ? b : b + (slots[b]?.width ?? 1) - 1, opts.every === true) ?? [undefined]) {
      const left = hitOne(card, f, amount, opts, piece);
      if (port.over() || !port.foes().includes(f)) return left;
    }
    return 0;
  };
  const hitOne = (card: number, f: FoeRef, amount: (foe: FoeRef) => number, opts: StrikeOpts, piece: number | undefined): number => {
    if (r.noHits === true || !port.foes().includes(f)) return 0;
    const own = amount(f);
    if (own <= 0) return 0;
    // A foe may answer the blow before it lands (course/foes `swings`), and fall to its own answer.
    if ((opts.block ?? -1) >= 0) port.foesAsk?.swings({ card, block: opts.block!, width: slots[opts.block!]?.width ?? 1 });
    if (port.over() || !port.foes().includes(f)) return 0;
    const lift = own + lifted(card, f, opts);
    const hit = { card, block: opts.block ?? -1, width: slots[opts.block ?? -1]?.width ?? 1, laid: laidNow.has(card), edge: opts.edge === true, amount: lift, ...(opts.sweeps === true ? { sweeps: true as const } : {}), ...(piece === undefined ? {} : { piece }) };
    // A foe may stop a hit (2026-12-22, course/foes): a stopped hit does nothing, and nothing rides on it.
    const n = port.foesAsk?.lets(f, hit) ?? lift;
    const most = n <= 0 ? 0 : (port.foesAsk?.most(f, hit) ?? Infinity);
    if (most <= 0) {
      w.stopped.add(f);
      port.stopped?.(card, f, lift);
      return 0;
    }
    w.stopped.delete(f);
    if (opts.spends !== undefined) port.strip(f, opts.spends);
    // A3 r1 (ops/family.ts `onHit`, `onFall`): what a falling foe held, read only while a rider of a fall stands.
    const held = c.built.some((t) => works(t) && r.data(t.card).ops.some(ridesFall)) ? heldBy(f) : null;
    const need = port.toFell?.(f) ?? Infinity;
    const dealt = port.hit(card, f, n, most, piece);
    const left = dealt === null || port.foes().includes(f) ? 0 : Math.max(0, dealt.amount - need);
    if (!port.foes().includes(f)) c.fallen = (c.fallen ?? 0) + 1;
    if (dealt !== null && dealt.lost > 0) w.lost.push({ foe: f, card, n: dealt.lost });
    if (dealt !== null) port.foesAsk?.landed(f, hit, dealt);
    give(f, opts.block ?? -1, dealt);
    if (dealt !== null) cracksFrom(c, r.data, port, f, hit, dealt.lost);
    ride(card, f, n, opts, held);
    // A foe turned to stone by the hit's own card does not snap.
    const back = opts.stoned === true || !laidNow.has(card) ? 0 : port.snaps(f);
    if (back > 0 && !port.over() && port.foes().includes(f) && (!wallStands() || port.foesAsk?.snapsPast(f) === true)) port.snap(f, back, card);
    return left;
  };
  /** What a hit of the card in block `b` gives its foe by the card before it (`statusByNext`): the first alone spends "dealt". */
  const give = (f: FoeRef, b: number, dealt: Dealt | null): void => {
    const gives = w.onHits[b];
    if (gives === undefined || gives.length === 0) return;
    w.onHits[b] = gives.filter((g) => g.stacks !== "dealt");
    if (!port.foes().includes(f)) return;
    for (const g of gives) {
      const n = g.stacks === "dealt" ? (dealt?.lost ?? 0) : g.stacks;
      if (n > 0) port.status(f, g.status, n, g.by);
    }
  };
  /** A sized hit at the card's tier, a tier higher per `litTier` against a lit foe. */
  const sized = (tier: Tier, size: Size) => {
    const all = port.foes();
    return (f: FoeRef): number => sizeAt(t, size, tier + (litFoe(f, all) ? t.litTier : 0));
  };

  /** What a `hit` deals each foe at `tier`: its size, and `perStatus` for each stack the foe holds as it is struck (Dazzle). */
  const hitOf = (op: Extract<CourseOp, { readonly op: "hit" }>, tier: Tier): ((foe: FoeRef) => number) => {
    const size = sized(tier, op.size);
    if (op.perStatus === undefined) return size;
    const { status, per } = op.perStatus;
    const more = sized(tier, per);
    return (f) => size(f) + more(f) * port.stacks(f, status);
  };

  /** The Work as the pool's families see it (ops/family.ts `WorkCtx`). */
  const x: WorkCtx = {
    c,
    row,
    port,
    r,
    w,
    slots,
    edges,
    foes: (who, by) => foesOf(who, ...from(by)),
    front: (by) => frontFrom(...from(by)),
    strike: (card, foes, amount, opts) => strike(card, foes, amount, opts),
    sweep,
    sized,
    reach: (at, end) => reach(at, end, c.len),
    count: (n, self) => countOf(x, n, self),
    // A3 r1 P-keepsakes: the face as the keepsakes held leave it (Mossy Cairn), and their points as the Work starts.
    face: () => openFace(c, r),
    tierOf: (b, s) => tierOf(b, s),
  };
  atWorkStart(x);
  liftNamed(x);

  /** Each status a foe holds, before a hit that may fell it (a rider of a fall reads them: Fault Line). */
  const heldBy = (f: FoeRef): Partial<Record<StatusWord, number>> => Object.fromEntries(STATUS_WORDS.map((st) => [st, port.stacks(f, st)]));

  /** What the pool's riders standing add to a hit before it lands (ops/family.ts `liftsHit`). */
  const lifted = (card: number, f: FoeRef, opts: StrikeOpts): number => {
    let more = 0;
    const held: WorkPort = opts.spends === undefined ? port : { ...port, stacks: (u, st) => (st === opts.spends ? 0 : port.stacks(u, st)) };
    for (const thing of c.built.filter(works)) {
      const data = r.data(thing.card);
      for (const op of data.ops) if (liftsHits(op)) more += liftHit(op, { ...x, port: held, thing, data }, { card, block: opts.block ?? -1, edge: opts.edge === true, foe: f });
    }
    return more;
  };

  /** The pool's riders standing act on a hit a card landed, and on a fall it made (ops/family.ts `onHit`, `onFall`). */
  const ride = (card: number, f: FoeRef, n: number, opts: StrikeOpts, held: Partial<Record<StatusWord, number>> | null): void => {
    const fell = !port.foes().includes(f);
    for (const thing of c.built.filter(works)) {
      const data = r.data(thing.card);
      for (const op of data.ops) {
        if (!isPoolOp(op)) continue;
        const sx = { ...x, thing, data };
        rideHit(op, sx, { card, block: opts.block ?? -1, edge: opts.edge === true, foe: f, amount: n });
        if (fell && held !== null) rideFall(op, sx, f, held);
      }
    }
  };

  /**
   * The tiers an edge in block `b` gains from Temper (promise 29): the lifts of the Tempers beside the course or standing
   * to its left, added under `temperCopies` "add" (A3 r1 cap 4, as decided), the largest alone under "largest". A
   * Temper's `n` is its lift this Work, set as it fires.
   */
  const edgeTiers = (b: number, by: readonly Built[] = c.built): number => {
    let n = 0;
    for (const s of by) {
      if (!isTemper(r.data(s.card)) || !works(s) || (s.at >= 0 && s.at + s.width - 1 >= b) || (temperAt(r.data(s.card)) === "next" && Math.max(0, s.at + s.width) !== b)) continue;
      if (t.temperCopies === "add") n += s.n;
      else n = Math.max(n, s.n);
    }
    return n;
  };

  /**
   * Temper's lift as it fires (promise 29): in the Work it is set, from the edges it counts laid to its right, by the
   * tuning's `temperSet`; beside the course, from every edge it counts laid in the row.
   */
  const temperLift = (self: Built, end: number): number => {
    const set = builtNow.includes(self);
    return temperTiers(t, countedEdges(x, end, temperAt(r.data(self.card))), set, self.stood ?? 0, self.tier);
  };

  /**
   * What a card laid next to a wall mends it by now, or has it hit for (promise 28): each Fold standing, not flat (one a
   * Capstone sent beside the blocks too), gives
   * `foldGives` times its own M at the tier it last fired at. Under `foldCopies` "add" (A3 r1 cap 5, as decided) what each
   * gives adds; under "largest" the largest counts alone, of two alike the one to the left. `firing`, a Fold lying flat
   * that fires now and so stands again, is read as standing. Null while no Fold stands.
   */
  const foldNow = (firing?: Built): Fold | null => {
    let best: Fold | null = null;
    let all = 0;
    for (const f of c.built) {
      const op = foldOf(r.data(f.card));
      if (op === undefined || !(cairnStands(f) || f === firing)) continue;
      const gives = foldGives(op, c, r.data, t, f) * magnitudeAt(t, standingTier(f));
      all += gives;
      if (best === null || gives > best.gives) best = { uid: f.uid, gives, who: op.who };
    }
    return best === null || t.foldCopies !== "add" ? best : { ...best, gives: all };
  };

  /**
   * The hand and the walls (promise 28): while a Fold stands, each time a card Wren laid fires, the wall standing to its
   * right is mended by what the Fold gives, and the wall to its left hits for it. So a block asks which, and a card between
   * two walls does both (2026-12-23: a wall on either side was mended and hit for the same health, so nobody had to choose,
   * and decks with a Fold lost next to nothing in Act 1).
   */
  const liftWalls = (b: number, end: number): void => {
    for (const w of c.built.filter((x) => isWall(r.data(x.card)) && onCourse(x) && (x.at + x.width === b || x.at === end + 1))) {
      const fold = foldNow();
      if (fold === null || port.over()) return;
      if (w.at === end + 1) gainHealth(x, w, fold.gives);
      else if (fold.who !== null) foldHits(x, w, fold.who, fold.gives);
    }
  };

  /** A card that stands is built when the Work reaches it (2.5): it leaves the hand and keeps its block for the fight. */
  const build = (s: Slot, b: number): Built => {
    const built: Built = { uid: s.uid, card: s.card, tier: s.tier, at: b, width: s.width, health: 0, flat: false, n: 0 };
    const i = c.built.findIndex((x) => x.at > b);
    c.built.splice(i === -1 ? c.built.length : i, 0, built);
    setOn(c, s.uid);
    s.built = built;
    builtNow.push(built);
    port.built(s.uid);
    port.emit("built", 1, { card: s.uid, block: b });
    // A4 r3 (LN468): a wall built where a Lamp Niche to its left reached this Work holds its light (ops/lights.ts).
    const lamp = w.lampAt[b] ?? null;
    if (lamp !== null && isWall(s.data)) {
      built.lamp = true;
      port.emit("lamped", 1, { card: lamp.card });
    }
    if (built.lamp === true || isLight(s.data)) {
      lightSet(c, s.uid);
      port.foesAsk?.lights({ card: s.uid, block: b, width: s.width });
    }
    return built;
  };

  /**
   * A wall's fire (2.5): it stands with its health the first time; after that, in the same Work or a later one, it
   * mends, and a flat wall stands again with what it mends (promise 18). A3 r1 S16: one that `guards` gives Wren Guard
   * equal to each mend, standing again included (Rampart). A wall with
   * `healthPer` gains `per` for each of its count after the Work it is built in (Dirt Heap: M an ore dug this fight;
   * 2026-12-22, the digger on the face fires last), and breaks if it has no health then.
   */
  const wallFires = (w: Built, wall: WallData, tier: Tier, fresh: boolean, fx: FireCtx): void => {
    if (fresh) {
      const per = wall.healthPer;
      w.health = sizeAt(t, wall.health, tier);
      if (per !== undefined)
        fx.later(() => {
          if (!c.built.includes(w)) return;
          w.health += fx.count(per.count, { built: w }) * sizeAt(t, per.per, tier);
          if (w.health > 0) return;
          c.built.splice(c.built.indexOf(w), 1);
          port.emit("broke", 1, { card: w.uid, block: w.at });
          falls(c, r.data, port, w);
        });
      // 2026-12-22: a wall built beside a Lamp Niche gains by the lights lit once it stands, its own among them.
      const lamp = x.w.lampAt[fx.b] ?? null;
      if (lamp !== null) gainHealth(x, w, lamp.each * x.count("light"));
      return;
    }
    const mend = sizeAt(t, wall.mend, tier);
    w.health += mend;
    if (w.flat) {
      w.flat = false;
      port.emit("stood", w.health, { card: w.uid, block: w.at });
    } else if (mend > 0) port.emit("mended", mend, { card: w.uid, block: w.at });
    if (mend > 0 && guardsNow(c, r.data, w)) port.guard(mend);
  };

  /**
   * Topple (2.4): every wall to the card's left is thrown down to the discard pile, and `who` is hit for the health of
   * them all, once for each (2026-12-22: it was one hit for the sum, so a wall more was only its own health more) and for
   * what a raise adds (standing.ts `toppleHits`): separate hits, each on the foes `who` names as they stand, as Drive
   * Home's. While a Fold stands the sum is times 1 and the tuning's `toppleFold` for each wall thrown (fork mason-blow).
   * Under `toppleWalls` only so many are thrown, the nearest first. A3 r1 (synthesis 7): the walls are those the Fold
   * counts (ops/counts.ts `isOtherWall`), so not the Fold.
   */
  const topple = (uid: number, b: number, op: Extract<CourseOp, { readonly op: "topple" }>, own: Tier): void => {
    const walls = c.built.filter((w) => works(w) && w.at >= 0 && w.at + w.width <= b && isOtherWall(r.data(w.card))).slice(t.toppleWalls === undefined ? 0 : -t.toppleWalls);
    const times = t.toppleFold > 0 && foldNow() !== null ? 1 + t.toppleFold * walls.length : 1;
    let sum = 0;
    for (const w of walls) {
      sum += w.health;
      c.built.splice(c.built.indexOf(w), 1);
      falls(c, r.data, port, w);
    }
    if (walls.length > 0) port.emit("toppled", walls.length, { card: uid, block: b });
    // A3 r2 (the true-text C1, C2): its foes by the Work's spread at its block, and its block named, so a standing
    // applier to its left reads its hit.
    const end = b + (slots[b]?.width ?? 1) - 1;
    for (let k = 0; k < toppleHits(op, t, walls.length, own) && !port.over(); k++) strike(uid, foesOf(spreadAt(b, op.who), b, end), () => sum * times, { block: b });
  };

  /**
   * A word for "next" with nothing in the next block does nothing, and the Work says so (promise 3; T5 r3 looker-rules R8:
   * a Once More before an empty block showed as fired, and nothing more).
   */
  const nextEmpty = (s: Slot, b: number, end: number): void => {
    const word = (op: CourseOp, where: Where): boolean => reaches(op, where) && op.op !== "guardIfDigs" && !idleAt(op, s.tier);
    const rightWord = s.data.ops.some((op) => word(op, "right"));
    // A3 r1: every op that reaches "next" or "right" by its `at`, the pool's among them (`reaches`), but Brace's, which
    // gives its Guard all the same. Nor are the tiers a raise gives the next card (tiers.ts `LIFT`) while they are none,
    // or beside a word that reaches every card to the right.
    const next = (op: CourseOp): boolean => word(op, "next") && op.op !== "edgeTier" && !(op.op === "tier" && rightWord);
    const picks = [...w.picks()].filter((at) => at > end);
    if (s.data.ops.some(next) && (slots[end + 1] ?? null) === null && !picks.includes(end + 1)) port.emit("nothing", 1, { card: s.uid, block: b });
    // The same for a word that reaches every block to its right, with nothing there, and for a Temper on its block with
    // no edge to its right (T5 r4 looker-screen S27: a Temper on the last block rang at 12 Works, changed nothing, and no
    // line said so).
    const right = slots.slice(end + 1).filter((x): x is Slot => x !== null && x !== undefined);
    // Its count is the cards to its right, none of them one it changes, so a Temper before a Once More and a Drive
    // Home is not said to have nothing to its right (T5 r6 F3).
    const lifts = (at: number): boolean => at > end && (temperAt(s.data) === "right" || at === end + 1);
    if (picks.length === 0 && ((rightWord && right.length === 0) || (isTemper(s.data) && !x.edges.some((edges, at) => lifts(at) && edges > 0)))) port.emit("alone", right.length, { card: s.uid, block: b });
  };

  /**
   * The Work's port with a Drop Your Guard in the row (2026-12-24): Guard that a card or thing right of it gives is a hit of
   * that card's on the front foe, for as much and what a raise adds. The Guard such a hit gives in its turn is Guard, or two
   * cards could go on for ever.
   */
  function turning(real: WorkPort): WorkPort {
    let now = { card: 0, b: -1 }, hits = false;
    const by = (b: number, card: number): void => void (now = { card, b });
    return {
      ...real,
      fired: (b, card, tier, times) => (by(b, card), real.fired(b, card, tier, times)),
      acts: (b, card, tier, times, held) => (by(b, card), real.acts(b, card, tier, times, held)),
      covers: (b, card, tier, n) => (by(b, card), real.covers(b, card, tier, n)),
      guard: (n, owed) => {
        const from = owed === undefined ? now : { card: owed, b: slots.findIndex((s) => s?.uid === owed) };
        const more = Math.max(...w.drops.filter((d) => d.end < from.b).map((d) => d.more));
        if (hits || n <= 0 || more === -Infinity) return real.guard(n, owed);
        const { card, b } = from, end = b + (slots[b]?.width ?? 1) - 1;
        const hit = (): void => strike(card, foesOf(spreadAt(b, "front"), b, end), () => n + more, { block: b, edge: (x.edges[b] ?? 0) > 0 });
        hits = true;
        struck.add(card);
        if (real.guardHits === undefined) hit();
        else real.guardHits(card, hit);
        hits = false;
      },
    };
  }

  /** How many times each card of the hand has fired this Work, by its uid. */
  const thrown = new Map<number, number>();
  /** A card of the hand fires (ops/family.ts `FireCtx.fireFromHand`). No snap answers it: it was not laid (rule course.snaps). */
  const fireFromHand = (h: InHand, up: Tier, over: number = FROM_HAND): void => {
    const s: Slot = { uid: h.uid, card: h.card, tier: h.tier, width: h.width, data: r.data(h.card), laid: false, built: null };
    const times = (thrown.get(h.uid) ?? 0) + 1;
    thrown.set(h.uid, times);
    const tier = s.tier + up + keptTiers(x, s, FROM_HAND) + startTiers(x, s, FROM_HAND);
    port.fired(FROM_HAND, s.uid, tier, times);
    fire(s, FROM_HAND, tier, times, [over, over]);
    honeAfter(x, s, FROM_HAND);
    if (s.data.usedUp === true) port.usedUp(s.uid);
  };

  /** The cards whose last fire hit a foe (ops/walls.ts `strikesOff`); a card of the hand may fire within another's. */
  const struck = new Set<number>();
  /** One fire of the slot in block `b` at `tier`, its `times`th this Work; `b` is -1 for a thing beside the course, `FROM_HAND` for a card of the hand. */
  const fire = (s: Slot, b: number, tier: Tier, times: number, over?: readonly [number, number]): void => {
    const end = b === FROM_HAND ? FROM_HAND : b + s.width - 1;
    const aim = over ?? ([b, end] as const);
    w.stopped.clear();
    struck.delete(s.uid);
    /** This fire as the pool's families see it (ops/family.ts `FireCtx`); a block after Cast the Light strikes every foe. */
    const front = (by?: Placed): FoeRef | undefined => (by === undefined ? frontFrom(...aim) : x.front(by));
    const at = (built: Built | null, fresh: boolean): FireCtx => ({
      ...x,
      foes: (who, by) => {
        const named = b >= 0 && w.spread[b] === true ? "every" : who;
        const found = foesOf(named, ...(by === undefined ? aim : from(by)));
        if (named === "lit" || named === "night" || named === "arrived") port.counts?.(s.uid, named, found.length);
        return found;
      },
      front,
      count: (count, self) => {
        const n = countOf({ ...x, front }, count, self);
        port.counts?.(s.uid, count, n);
        return n;
      },
      s,
      b,
      end,
      aim,
      tier,
      self: built,
      fresh,
      hit: (foes, amount, how) => {
        struck.add(s.uid);
        strike(s.uid, foes, amount, { ...how, block: b, edge: edgeAt(x, s, b), aim });
      },
      reach: (where, from) => (b === FROM_HAND ? [] : x.reach(where, from)),
      later: (act) => void later.push({ at: b, card: s.uid, tier, times, act }),
      fireFromHand,
    });
    // The face's dig (2.9) is family `dig`'s (ops/dig.ts, A3 r1), and a digger's `onFace` ops fire after it (S31: Rock
    // Drill's Cracks), as its ops would.
    if (digsHere(at(null, false))) {
      // Under Mossy Cairn a Cairn laid there stands as well, to dig again each turn. Regression (2026-12-24): it dug once and was gone.
      // One that is a wall has its health. Regression (2026-12-26): a Cairn Wall laid there had none, and every blow went by it.
      if ((s.data.kind === "stands" || s.data.kind === "spike") && s.built === null && s.under !== true) {
        const built = build(s, b);
        if (s.data.wall !== undefined) wallFires(built, s.data.wall, tier, true, at(built, true));
      }
      dig(at(null, false));
      if (s.under === true) return;
      fireOps(faceOps(s.data), at(null, false), null, b, end, tier);
      // Elbow Grease (2026-12-24): it digs, and does what the dig is in place of too.
      for (const by of hitsWithDig(x)) {
        if (port.over()) return;
        port.acts(b, s.uid, tier, times, by);
        fireOps(s.data.ops, at(null, false), null, b, end, tier);
      }
      return;
    }
    if (s.under === true) return fireOps(s.data.ops.filter(digsAnywhere), at(s.built, false), s.built, b, end, tier);
    let fresh = false;
    if ((s.data.kind === "stands" || s.data.kind === "spike") && s.built === null) {
      build(s, b);
      fresh = true;
    }
    const self = s.built;
    if (self !== null) {
      const lift = liftAfter(s.data, self, tier);
      if (lift === 0) delete self.lift;
      else self.lift = lift;
    }
    const fx = at(self, fresh);
    if (s.data.spike !== undefined && self !== null) {
      self.n += s.data.spike.grows;
      let rings = true;
      if (isTemper(s.data)) {
        // Temper's number is its lift this Work (promise 29). It rings in a Work it lifts an edge, the one it is laid in
        // too, and is quiet in any other (as asked, 2026-12-23: "Noise 1 when it lifts."): under `temperCopies` "add" every
        // Temper that lifts, since every one counts (A3 r1 cap 4); under "largest" only one that lifts higher than a Temper
        // before it did. With the tuning's `temperRings` off it rings as it is set, and then no more.
        self.n = temperLift(self, end);
        rings = t.temperRings ? self.n > (t.temperCopies === "add" ? 0 : temperBest) : builtNow.includes(self);
        temperBest = Math.max(temperBest, self.n);
      }
      // T5 r10 (LN111; 2026-12-11, the fixer): a Fold that the Work does not count, beside a larger one, rings nothing,
      // as a second Temper does not: its ring is the bill for a count it does not make. Rung, a second Fold took the
      // mason from 90% to 50% of Hard runs (100 dev seeds, the strong player); silent, to 72%, and with the first hand
      // dealing the larger Fold to 78%, within a deck place's cost (a Pick in its place: 82%). A3 r1 cap 5: under
      // `foldCopies` "add" every Fold counts, so every Fold that fires rings.
      if (foldOf(s.data) !== undefined) rings = t.foldCopies === "add" || foldNow(self)?.uid === self.uid;
      if (rings && s.data.spike.ring === "ring") port.emit("rang", 1, aboutAt(self.uid, b));
    }
    if (s.data.wall !== undefined && self !== null) wallFires(self, s.data.wall, tier, fresh, fx);
    if (b >= 0) nextEmpty(s, b, end);
    // A3 r1 S34: a thing's `onBuild` ops fire once, as it is built.
    fireOps([...(fresh ? brings(s) : []), ...s.data.ops], fx, self, b, end, tier);
  };

  /** What a thing does as it is built. Its blocks come once a fight (2026-12-24): a Rocking Stone thrown down and laid again brought one more each time, for as long as she liked. */
  const brings = (s: Slot): readonly CourseOp[] => {
    const all = s.data.onBuild ?? [];
    if (!all.some((op) => op.op === "widen")) return all;
    if (c.brought?.includes(s.uid) === true) return all.filter((op) => op.op !== "widen");
    c.brought = [...(c.brought ?? []), s.uid];
    return all;
  };

  /** A fire's ops in order (`fire`), through the pool's families or the course's own. */
  const fireOps = (ops: readonly CourseOp[], fx: FireCtx, self: Built | null, b: number, end: number, tier: Tier): void => {
    for (const op of ops) {
      if ((port.over() && !PAYS_RUN.has(op.op)) || idleAt(op, fx.s.tier)) continue;
      // A3 r1: the pool's ops fire through their family (ops/index.ts); the ops below are the course's own.
      if (isPoolOp(op)) {
        firePool(op, fx);
        continue;
      }
      switch (op.op) {
        case "hit": {
          const before = port.foes();
          const foes = fx.foes(op.who);
          if (op.overflow === undefined) fx.hit(foes, hitOf(op, tier));
          else strike(fx.s.uid, foes.filter((f) => lineFrom("front", ...fx.aim).includes(f)), hitOf(op, tier), { every: every.has(foes), block: b, edge: edgeAt(x, fx.s, b), aim: fx.aim, overflow: op.overflow });
          // The Hatchet (2026-12-22): once more for a foe it felled, so the chain runs until a hit fells none.
          if (op.refires === true && b >= 0 && before.some((f) => !port.foes().includes(f))) extra[b]! += 1;
          break;
        }
        case "hitStanding": {
          // Drive Home (promise 25; round 5): the Cairns standing as it fires, read now, so a Cairn built to its left
          // this Work counts and one laid to its right does not yet. Nothing laid before it adds to the count. A3 r1 B2
          // (synthesis 3, decision 2): its hits are separate, each on the foes its op names as they stand, so a hit
          // that fells the front foe moves the rest on to the next, and each draws its own snap.
          const each = sized(tier, op.size);
          const times = driveHits(op, x.count(op.count, { built: self }));
          for (let k = 0; k < times && !port.over(); k++) fx.hit(fx.foes(op.who), each);
          break;
        }
        case "hitPer": {
          // A3 r1: every count is read by ops/counts.ts `countOf`, and `per` may be a Size at the card's tier (S15b).
          const per = typeof op.per === "number" ? op.per : sizeAt(t, op.per, tier);
          const strikes = (): void => {
            const count = fx.count(op.count, { built: self });
            if (op.burns === true) burnOre(fx);
            fx.hit(fx.foes(op.who), () => perCount(op, count, per));
          };
          // 2026-12-22: Burst the Vein counts and hits once the row has fired, the digger on the face last of all.
          if (op.after === true) fx.later(strikes);
          else strikes();
          break;
        }
        case "guard":
          port.guard(sizeAt(t, op.size, tier));
          break;
        case "tier":
          for (const x of fx.reach(op.at, end)) gain[x]! += stepsAt(op.n, fx.s.tier);
          break;
        case "twice":
          for (const x of fx.reach(op.at, end)) extra[x]! += 1;
          break;
        case "widen":
          w.widen += op.n;
          break;
        case "muffle":
          for (const x of fx.reach(op.at, end)) quiet[x] = true;
          break;
        case "topple":
          topple(fx.s.uid, b, op, fx.s.tier);
          break;
        case "stone": {
          const hit = sized(tier, op.size);
          const all = fx.foes(op.who);
          for (const f of all) {
            if (!port.foes().includes(f)) continue;
            if (port.stone(f)) port.emit("stoned", 1, { foe: f });
            fx.hit([f], hit, { stoned: true, ...sweep(all) });
          }
          break;
        }
        case "loose":
          shakeLoose(fx, stepsAt(op.n, fx.s.tier));
          break;
        case "light":
        case "edgeTier":
        case "foldMend":
        case "oreHits":
          // Read while the thing stands: by `lit`, by every edge's tier, by every wall's mend, by every dig.
          break;
      }
    }
  };

  /**
   * The Work stops the moment the fight ends: the laid cards from block `from` on do not fire, and the Work says so (T5
   * r4 looker-first-timer F9 (c): a Pick right of the killing blow never dug, and no line said why).
   */
  const unfired = (from: number): void => {
    const left = slots.slice(from).flatMap((x) => (x?.laid === true ? [x.uid] : x?.over !== undefined ? [x.over.uid] : []));
    if (left.length > 0) port.unfired(left);
  };

  /** To a port that shows it, what a fire of `by` lifts: called once it is done, and read off `gain`, so no op has to say it. */
  const watched = (by: number): (() => void) | undefined => {
    if (port.lifts === undefined) return undefined;
    const was = [...gain];
    return () => slots.forEach((to, i) => to !== null && to !== slots[i - 1] && gain[i]! > was[i]! && port.lifts!(by, to.uid, gain[i]! - was[i]!));
  };
  /** The Tempers that lift the edge in block `b`, told the same way: their lift is no part of `gain`. */
  const temperTold = (to: number, b: number): void => {
    if (port.lifts === undefined || x.edges[b]! === 0) return;
    const on = c.built.map((s) => ({ by: s.uid, n: edgeTiers(b, [s]) })).filter((l) => l.n > 0);
    for (const l of t.temperCopies === "add" ? on : on.sort((p, q) => q.n - p.n).slice(0, 1)) port.lifts(l.by, to, l.n);
  };

  port.foesAsk?.starts(row);
  // Things beside the course fire first, in the order they were set (T4 round 4): a Temper reads the row, Light the
  // Room grows and strikes, a Lampstone's fire does nothing. The next card of one there is the card on block 1.
  for (const thing of c.built.filter((x) => x.at < 0)) {
    if (port.over()) return unfired(0);
    const s: Slot = { uid: thing.uid, card: thing.card, tier: thing.tier, width: 0, data: besideBlocks(r.data(thing.card)), laid: false, built: thing };
    const tier = thing.tier + up + keptTiers(x, s, -1) + startTiers(x, s, -1);
    port.fired(-1, thing.uid, tier, 1);
    const told = watched(s.uid);
    fire(s, -1, tier, 1);
    told?.();
    honeAfter(x, s, -1);
  }

  /** Whether the card or thing in block `b` digs, fired at `tier`: all it may do under a foe's shield (2026-12-22, as asked: "nothing under his shield does anything but dig"). */
  const digsAt = (s: Slot, b: number, tier: Tier): boolean => digsHere({ ...x, s, b, end: b + s.width - 1, tier }) || s.data.ops.some(digsAnywhere);

  const left = r.fires === undefined ? 0 : leftInHand(x).length;
  /** How often the card or thing in block `b` fires this Work: once, and once more for each that something gave it, or as a deal has it (`WorkRules.fires`). */
  const firesAt = (b: number, s: Slot | null): number => (s === null || r.fires === undefined ? 1 + extra[b]! : r.fires(s, 1 + extra[b]!, left));
  /** A block as the foes that wait at one read it. */
  const atBlock = (b: number, s: Slot | null): AtBlock => ({ block: b, card: s?.uid ?? null, width: s?.width ?? 1, laid: s?.laid === true, gain: gain[b]!, edge: edgeTiers(b) + (c.edgeUp ?? 0) + marksOn(c, b, s?.width ?? 1), times: firesAt(b, s) });
  /** How often the card or thing in each block has fired this Work. */
  const fired = new Array<number>(len).fill(0);
  /** The tier the card or thing in block `b` would fire at now. */
  const tierOf = (b: number, s: Slot): Tier => s.tier + gain[b]! + (x.edges[b]! > 0 ? edgeTiers(b) : 0) + keptTiers(x, s, b);
  /** The card or thing in block `b` fires once more, with all that a fire of the row brings; false for one under a foe's shield that does not dig, which does nothing. */
  const goes = (b: number, s: Slot): boolean => {
    const tier = tierOf(b, s);
    if (s.under === true && (trodden(c, b, s.width) || !digsAt(s, b, tier))) {
      const by = shieldOver(c, b, s.width);
      if (fired[b] === 0 && by !== null) port.foesAsk?.stilled(by, s.uid);
      return false;
    }
    const times = ++fired[b]!;
    port.fired(b, s.uid, tier, times);
    w.firedAt[b] = tier;
    if (times === 1) temperTold(s.uid, b);
    const told = watched(s.uid);
    fire(s, b, tier, times);
    told?.();
    honeAfter(x, s, b);
    if (s.laid) liftWalls(b, b + s.width - 1);
    if (s.laid && struck.has(s.uid)) strikesOff({ ...x, foes: (who, by) => x.foes(spreadAt(b, who), by) }, b, b + s.width - 1);
    return true;
  };
  /**
   * A block the Work has passed fires `n` times more (Both Hands, 2026-12-24: the twin to its left), and as often again as
   * its own fires then give it (the Hatchet's). One that did not fire in its turn, spent on a stone or under a shield, does
   * not now. A card that is used up has left the fight already, and is not sent away again.
   */
  const goesAgain = (b: number, n: number): void => {
    const s = slots[b] ?? null, had = extra[b]!;
    if (s === null || fired[b] === 0) return;
    const all = (): number => 1 + n + extra[b]! - had;
    const times = (): number => (r.fires === undefined ? all() : r.fires(s, all(), left)) - 1;
    for (let k = 0; k < times() && !port.over(); k++) if (!goes(b, s)) return;
  };

  /** The Guard a block gives with nothing on it (Straw Bale). */
  const bare = atPoint("empty", { held: heldInWork(r), c, n: 0 });
  for (let b = 0; b < len; b++) {
    if (b > 0) port.foesAsk?.passed(b - 1);
    if (port.over()) return unfired(b);
    port.foesAsk?.before(atBlock(b, slots[b] ?? null));
    if (port.over()) return unfired(b);
    // A foe who covered a block has fallen in the Work, or one has stepped onto one.
    if (shaded || covered(c)) {
      shaded = shadeRow();
      edges.splice(0, edges.length, ...edgesOn(slots));
    }
    // A foe's blow in the Work may have brought a wall off the course (course/foes): its block is empty from here on.
    for (let x = b; x < len; x++) {
      const thing = slots[x]?.built ?? null;
      if (thing !== null && !c.built.includes(thing)) slots[x] = null;
    }
    const s = slots[b];
    c.yet = b + (s?.width ?? 1);
    if (s === null || s === undefined) {
      if (bare > 0 && emptyBlocks(slots, len).includes(b)) port.strews(b, bare);
      continue;
    }
    // A stone a foe left under it (2026-12-22): a card that digs breaks it and fires, any other is spent on it.
    const stones = s.laid ? breakStones(c, b, s.width) : [];
    if (stones.length > 0) {
      const spent = !isDigger(s.card, s.data, r);
      port.foesAsk?.broke(stones, s.uid, spent);
      if (spent) continue;
    }
    // Right of a Hunker Down (2026-12-24) a card laid here, or on the thing here, gives its Guard and does nothing else.
    const gives = s.laid ? s : s.over;
    const covers = w.cover[b]! > 0 && s.under !== true && gives !== undefined;
    if (covers) {
      const n = w.cover[b]! * gives.width;
      struck.delete(gives.uid);
      port.covers(b, gives.uid, gives.tier, n);
      port.guard(n);
      if (struck.has(gives.uid)) strikesOff({ ...x, foes: (who, by) => x.foes(spreadAt(b, who), by) }, b, b + s.width - 1);
      if (s.laid) continue;
      delete s.over;
    }
    // A card laid on the thing here (2026-12-24), unless a foe's shield is over them both. One whose own words lay it there
    // (One Last Job) fires before it; the thing's own fire reads one given to it (Heaped Cairn).
    const job = s.under === true ? undefined : s.over;
    if (job?.data.on !== undefined) {
      port.fired(b, job.uid, job.tier, 1);
      fire(job, b, job.tier, 1);
      liftWalls(b, b + s.width - 1);
    }
    let firings = 0;
    for (let k = 1; k <= firesAt(b, s); k++) {
      if (port.over()) return unfired(k === 1 ? b : b + 1);
      if (!goes(b, s)) break;
      firings++;
      for (const again of w.backs.splice(0)) goesAgain(again.at, again.n);
    }
    if (firings === 0) continue;
    if (job !== undefined && !port.over()) port.foesAsk?.fired({ ...atBlock(b, s), card: job.uid, laid: true });
    if (job?.data.on !== undefined && job.data.usedUp === true) port.usedUp(job.uid);
    if (s.laid && !port.over()) port.foesAsk?.fired(atBlock(b, s));
    if (s.laid && s.data.usedUp === true) port.usedUp(s.uid);
    // 2026-12-22 (Heirloom): dug on the face or not, it comes back to the hand next turn.
    if (s.laid && s.data.comesBack === true) later.push({ at: b, card: s.uid, tier: w.firedAt[b]!, times: 1, act: () => port.returnNext(s.uid) });
  }
  if (!port.over()) port.foesAsk?.passed(len - 1);
  if (port.over()) return;
  // "After this Work" (2026-12-22): the whole row has fired, the card on the face last. A card fired from here may add its own.
  for (const l of later) {
    port.acts(l.at, l.card, l.tier, l.times);
    l.act();
    if (port.over()) return;
  }
  for (const thing of w.downs) {
    if (!c.built.includes(thing)) continue;
    c.built.splice(c.built.indexOf(thing), 1);
    port.emit("downed", 1, { card: thing.uid, block: thing.at });
    falls(c, r.data, port, thing);
  }
  // A3 r1 S32, Long Shift: everything standing fires once more, as one more Work of no row, for each of its fires.
  for (const more of w.again) {
    port.emit("again", c.built.length);
    // The foes that wait at a block have struck in the Work itself, and what stands goes again, not what is empty.
    const round: WorkPort = { ...port, strews: () => undefined };
    work(c, [], port.foesAsk === undefined ? round : { ...round, foesAsk: { ...port.foesAsk, starts: () => undefined, before: () => undefined, fired: () => undefined, passed: () => undefined, stilled: () => undefined } }, r, more);
    if (port.over()) return;
  }

  // After the Work: a prop's blocks join the course, and the face moves to the new last block (2.9). A3 r1 cap 1 (bold
  // B8): a `cap` of 0 is no top, so a prop always adds its blocks; a cap above 0 still clips them.
  const gained = t.cap > 0 ? Math.min(w.widen, Math.max(0, t.cap - c.len)) : w.widen;
  if (gained > 0) {
    c.len += gained;
    port.emit("widened", gained);
  }
  // A Work it lay under a shield is none it stood (2026-12-23).
  for (const b of c.built) if (isTemper(r.data(b.card)) && works(b)) b.stood = (b.stood ?? 0) + 1;
  // Each thing built this Work that goes beside the course moves there (standing.ts `goesBeside`): a Lampstone under
  // `lampFree`, in every place (promise 5; LN53), and Temper (promise 29). It holds no block from the next Work, still
  // lights if it is a light, and the course says it went (LN87). Light the Room goes too since T5 r8 (promise 33).
  // So does a Cairn with a Capstone on it (2026-12-24), which counts there still.
  for (const b of [...builtNow.filter((x) => goesBeside(r.data(x.card), t)), ...w.caps]) {
    if (b.at < 0 || !c.built.includes(b)) continue;
    if (w.caps.includes(b)) b.capped = true;
    port.emit("beside", 1, { card: b.uid, block: b.at });
    b.at = -1;
    b.width = 0;
  }
  c.built.sort((x, y) => x.at - y.at);
  // Salt the Ice: its own block, and each nothing stood on or was laid on as this Work fired, a thawed one among them.
  if (w.sand > 0) {
    const left = [...w.sandOn, ...emptyBlocks(slots, len)].sort((x, y) => x - y);
    if (left.length > 0) {
      c.sand = Object.fromEntries(left.map((b) => [String(b), w.sand]));
      port.emit("sanded", left.length);
    }
  }
};

/** The blocks no slot covers, left to right. */
export function emptyBlocks(slots: readonly (Slot | null)[], len: number): number[] {
  const taken = new Set(slots.flatMap((s, at) => (s === null || s === undefined ? [] : Array.from({ length: s.width }, (_, i) => at + i))));
  return Array.from({ length: len }, (_, b) => b).filter((b) => !taken.has(b));
}

/**
 * The tier `card` would fire at, laid alone in its block this Work, with what stands firing as it does: a Cairn to its
 * left, a Temper's number grown by its own fire. A dry run of the Work on a copy of the course, through a port that
 * touches nothing, so the answer is the Work's own. Null when it would not fire. T5 r6 (finding F1): the seam line read a
 * digger's printed tier, and said no card could dig while a Cairn standing to its left made the Pick dig. `before` is
 * cards of the same Work laid to its left (T5 r8 finding F3: a Cairn in the hand lifts the Pick laid after it too).
 * `reads`: what the keepsakes in `r` read of the fight as the Work starts (keepsakes.ts `startReads`).
 */
export function tierAt(c: CourseState, card: LaidCard, r: WorkRules, before: readonly LaidCard[] = [], reads: Partial<WorkPort> = {}): number | null {
  let tier: number | null = null;
  const fired: WorkPort["fired"] = (_at, uid, t, times) => {
    if (uid === card.uid && times === 1) tier ??= t;
  };
  work(structuredClone(c), [...before, card], dryPort({ fired, ...reads }), r);
  return tier;
}

/**
 * The Works a thing that rolls (Runaway Cart, 2026-12-24) has left from turn `turn` on, with nothing more laid and the foes
 * leaving it be, and what it hits every foe for as it goes off the end: dry runs of the Work as `tierAt`'s, so both are the
 * Work's own. Null for one that lies still, under a foe's shield.
 */
export function rollsOffIn(c: CourseState, uid: number, turn: number, r: WorkRules, reads: Partial<WorkPort> = {}): { readonly works: number; readonly hits: number } | null {
  // The blocks burnt in this Work are gone by the next one.
  const run = structuredClone(closedUp(c));
  let hits: number | null = null;
  const port = dryPort({
    emit: (ev, n, about) => {
      if (ev === "rolledOff" && about?.card === uid) hits = n;
    },
    ...reads,
  });
  for (let works = 1; works <= run.len; works++) {
    if (run.rime.until < turn + works - 1) run.rime = { n: 0, until: 0 };
    work(run, [], port, r);
    if (hits !== null) return { works, hits };
  }
  return null;
}

/** A port that touches nothing and answers nothing, for a Work run dry; `over` in the place of its own. */
function dryPort(over: Partial<WorkPort>): WorkPort {
  const none = (): void => undefined;
  return {
    foes: () => [],
    night: () => false,
    arrived: () => [],
    snaps: () => 0,
    snap: none,
    hit: () => null,
    guard: none,
    carries: none,
    strews: none,
    unfired: none,
    stone: () => false,
    built: none,
    usedUp: none,
    toppled: none,
    emit: none,
    fired: none,
    acts: none,
    covers: none,
    over: () => false,
    ...QUIET_POOL_PORT,
    ...over,
  };
}

/**
 * What fires in each block this Work, by its first block: what stands, and the row laid into the free blocks. Under
 * `wallFlat` "open" a card laid over a flat wall sends the wall to the discard pile first (sim.ts `wallOpen`). A row
 * that runs off the course or onto something standing is the module's fault (`rowProblem` refuses it), and throws.
 */
function layOut(c: CourseState, row: readonly LaidCard[], port: WorkPort, r: WorkRules): (Slot | null)[] {
  const slots: (Slot | null)[] = new Array<Slot | null>(c.len).fill(null);
  const taken = new Array<boolean>(c.len).fill(false);
  const over = full(c);
  for (const b of c.built) {
    if (b.at < 0) continue;
    slots[b.at] = { uid: b.uid, card: b.card, tier: b.tier, width: b.width, data: r.data(b.card), laid: false, built: b };
    for (let x = b.at; x < b.at + b.width; x++) taken[x] = true;
  }
  for (const l of row) {
    const slot: Slot = { uid: l.uid, card: l.card, tier: l.tier, width: l.width, data: l.data, laid: true, built: null };
    const under = slots[l.at] ?? null, takes = under === null || under.laid ? undefined : under.data.takes;
    if (l.data.on !== undefined || takes === "card" || (takes === "tool" && l.data.kind === "edge")) {
      if (under === null || under.laid) throw new Error(`delve's Work: card #${l.uid} goes on what stands, and nothing stands from block ${l.at + 1}`);
      under.over = slot;
      continue;
    }
    if (l.at < 0 || l.at + l.width > c.len) throw new Error(`delve's Work: card #${l.uid} on block ${l.at + 1} runs off the course of ${c.len}`);
    // A flat wall under `wallFlat` "open", or on a full course anything that stands (rule course.full), goes to the
    // discard pile before the Work fires: the card laid over it takes its block.
    for (const gone of c.built.filter((b) => b.at >= 0 && b.at < l.at + l.width && l.at < b.at + b.width && (open(b, r) || over))) {
      c.built.splice(c.built.indexOf(gone), 1);
      slots[gone.at] = null;
      for (let x = gone.at; x < gone.at + gone.width; x++) taken[x] = false;
      port.toppled(gone.uid);
      if (!open(gone, r)) port.emit("cleared", 1, { card: gone.uid, block: gone.at });
    }
    for (let x = l.at; x < l.at + l.width; x++) {
      if (taken[x]) throw new Error(`delve's Work: card #${l.uid} is laid on block ${x + 1}, which is not free`);
      taken[x] = true;
    }
    slots[l.at] = slot;
  }
  return slots;
}
