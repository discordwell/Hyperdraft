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
// The Work stops the moment the fight ends (`port.over()`), so nothing to the right of the killing blow fires or digs.
//
// The three roads (T3 rounds 5 and 6 with LN92's five changes; synthesis 2.4, 6.1, promises 25, 28 and 29) read their
// counts from standing.ts, the one place the leaf and the words read them too. Where the document leaves a case open:
//   - a wall reads the Fold as the wall fires, so a wall to the left of a Fold lying flat mends by no Fold until the
//     Fold stands again, and the flat Fold stands again with its own mend and strikes nothing in that fire;
//   - a Temper beside the course rings only when it lifts the edges higher than a Temper that fired before it this
//     Work, so a second Temper changes nothing, the noise included;
//   - a Fold rings only while it is the Fold the walls mend by, so a second Fold is a wall and nothing more, the noise
//     included (T5 r10, LN111);
//   - a Temper that keeps its block (its card's `beside` off, a content path) reads the edges to its right at every
//     Work, as one beside the course reads the row.

import type { About, Built, CourseCardData, CourseOp, CourseState, FeedKind, FoeRef, LaidCard, Tier, WallData, Where, Who, WorkFn, WorkPort, WorkRules } from "../types.ts";
import { driveTimes, foldSteps, goesBeside, isWorked, onCourse, temperTiers } from "./standing.ts";
import { digAt, magnitudeAt, reachesSeam, sizeAt } from "./tiers.ts";

/** Whether a built thing holds block `x`. A thing beside the course (`at` -1, `width` 0) holds none. */
const holds = (b: Built, x: number): boolean => b.at >= 0 && b.at <= x && x < b.at + b.width;

/** A flat drystone wall's block may be laid over under `wallFlat` "open" (sim.ts `layOver`); a spike's never is. */
const open = (b: Built, r: WorkRules): boolean => b.flat && r.t.wallFlat === "open" && r.data(b.card).kind === "stands";

/**
 * The blocks a word names from a card whose last block is `end`, on a course of `len` blocks (2.4). Nothing points left.
 * A thing beside the course is on no block, so it is to no card's left, and its words reach nothing.
 */
function reach(at: Where, end: number, len: number): number[] {
  if (end < 0) return [];
  switch (at) {
    case "next":
      return end + 1 < len ? [end + 1] : [];
    case "right":
      return Array.from({ length: Math.max(0, len - end - 1) }, (_, i) => end + 1 + i);
  }
}

type FoldOp = Extract<CourseOp, { readonly op: "foldMend" }>;

/** Raise the Fold's op on a card, if it has one. */
const foldOf = (d: CourseCardData): FoldOp | undefined => d.ops.find((op): op is FoldOp => op.op === "foldMend");

/** Whether a card is a Temper: it lifts edges by the worked edges laid (`edgeTier`). */
const isTemper = (d: CourseCardData): boolean => d.ops.some((op) => op.op === "edgeTier");

/** What a fire is about, for its words: the card and its block; a thing beside the course has no block. */
const aboutAt = (card: number, b: number): About => (b < 0 ? { card } : { card, block: b });

/** Whether every foe is lit now (2.11): a built thing whose ops hold `light` stands, or the fight is lit for the fight. */
export function lit(c: CourseState, data: (card: string) => CourseCardData): boolean {
  return c.litAlways || c.built.some((b) => data(b.card).ops.some((op) => op.op === "light"));
}

/**
 * Blocks a card may be laid in on turn `turn`, block by block (2.2): nothing built there (a flat wall's block is open
 * only under `wallFlat` "open"; a thing standing beside the course holds none), and not under rime (the rightmost
 * `rime.n` blocks otherwise free, through `rime.until`). When that leaves no block, the course is full (rule
 * course.full): every block a thing stands in may be laid over, and the thing goes to the discard pile as the Work
 * starts. Built things and rime once filled the course for good, and the fight never ended (T5 r3, LN32 (2), S1).
 */
export function freeBlocks(c: CourseState, turn: number, r: WorkRules): boolean[] {
  const free = Array.from({ length: c.len }, (_, x) => !c.built.some((b) => holds(b, x) && !open(b, r)));
  const rimed = new Array<boolean>(c.len).fill(false);
  if (turn <= c.rime.until) {
    let n = c.rime.n;
    for (let x = c.len - 1; x >= 0 && n > 0; x--) {
      if (!free[x]) continue;
      free[x] = false;
      rimed[x] = true;
      n--;
    }
  }
  if (free.some((f) => f)) return free;
  return Array.from({ length: c.len }, (_, x) => !rimed[x] && c.built.some((b) => holds(b, x)));
}

/**
 * Whether the course is full as the Work starts (rule course.full): no block is free of what stands but those under
 * rime. Rime lasts through the turn it is read in (the course's `turnStart` clears it once past), so during a Work
 * `rime.n` is the count of rimed blocks.
 */
function full(c: CourseState): boolean {
  let unheld = 0;
  for (let x = 0; x < c.len; x++) if (!c.built.some((b) => holds(b, x))) unheld++;
  return unheld <= c.rime.n;
}

/** The face's block (2.9): the last block while the seam holds ore and nothing is built on it; null otherwise. */
export function faceOf(c: CourseState): number | null {
  const last = c.len - 1;
  return c.seam.ore > 0 && !c.built.some((b) => holds(b, last)) ? last : null;
}

/** What fires in one block this Work: a laid card, or a thing already built there. A laid card that stands is `built` once the Work reaches it. */
type Slot = {
  readonly uid: number;
  readonly card: string;
  readonly tier: Tier;
  readonly width: number;
  readonly data: CourseCardData;
  readonly laid: boolean;
  built: Built | null;
};

/** The Fold the walls mend by now: which it is, how much more a wall mends, whom it strikes, and the kind it counts. */
type Fold = { readonly uid: number; readonly more: number; readonly who: Who; readonly count: FeedKind };

/**
 * Fires the course once (2.3). Mutates `c` and acts through `port`. Things beside the course fire first, in the order
 * they were set. Then each laid card and each built thing fires in its block at its tier (its instance tier, raised
 * by what stands or fired to its left this Work, by Temper if it is an edge, and by the tuning's `litTier` against a lit
 * foe); a card that stands is built when the Work reaches it and fires as it is built; a card on the face digs in place
 * of its ops when its tier reaches the seam; used-up cards leave the fight; the Work stops when the fight ends. After
 * the Work, a thing built in it that goes beside the course moves there.
 */
export const work: WorkFn = (c, row, port, r) => {
  const t = r.t;
  const len = c.len;
  const slots = layOut(c, row, port, r);
  /** By block, this Work: tiers gained from the left (`tier`), extra fires (`twice`), digs made quiet (`muffle`). */
  const gain = new Array<number>(len).fill(0);
  const extra = new Array<number>(len).fill(0);
  const quiet = new Array<boolean>(len).fill(false);
  let widen = 0;
  const builtNow: Built[] = [];
  /** The most a Temper that fired this Work lifts the edges by: a Temper that lifts no higher changes nothing. */
  let temperBest = 0;

  const litFoe = (foe: FoeRef, all: readonly FoeRef[]): boolean => lit(c, r.data) || (r.place === "fell" && all[0] === foe);
  const foesOf = (who: Who): FoeRef[] => {
    const all = port.foes();
    switch (who) {
      case "front":
        return all.slice(0, 1);
      case "farthest":
        return all.slice(-1);
      case "every":
        return [...all];
      case "lit":
        return all.filter((f) => litFoe(f, all));
      case "night":
        return all.filter((f) => port.night(f));
    }
  };
  /** A wall stands on the course now: built, in a block, not flat. */
  const wallStands = (): boolean => c.built.some((b) => b.at >= 0 && !b.flat && b.health > 0 && r.data(b.card).wall !== undefined);
  /** The cards laid this Work: a snap answers their hits, not what stood before it (rule course.snaps, T5 r3). */
  const laidNow = new Set(row.map((l) => l.uid));
  /**
   * Hits each foe that still stands for what `amount` gives it; a hit of nothing is not made. A foe that snaps, hit by a
   * card laid this Work and still standing while no wall stands on the course, snaps back at Wren at once (CourseFoeData
   * `snaps`). A thing that stood before this Work strikes with no snap: the snap asks for the order of the row laid, and
   * the spikes that strike every foe at every Work (Light the Room, Struck Lode) drew a snap from each foe at each Work,
   * whatever the row (T5 r3, the spikes' acts in order).
   */
  const strike = (card: number, foes: readonly FoeRef[], amount: (foe: FoeRef) => number, stoned = false): void => {
    for (const f of foes) {
      if (!port.foes().includes(f)) continue;
      const n = amount(f);
      if (n <= 0) continue;
      port.hit(card, f, n);
      // A foe turned to stone by the hit's own card does not snap.
      const back = stoned || !laidNow.has(card) ? 0 : port.snaps(f);
      if (back > 0 && !port.over() && port.foes().includes(f) && !wallStands()) port.snap(f, back);
      if (port.over()) return;
    }
  };
  /** A sized hit at the card's tier, a tier higher per `litTier` against a lit foe. */
  const sized = (tier: Tier, size: { readonly m: number; readonly plus: number }) => {
    const all = port.foes();
    return (f: FoeRef): number => sizeAt(t, size, tier + (litFoe(f, all) ? t.litTier : 0));
  };

  /**
   * The tiers an edge in block `b` gains from Temper (promise 29): the largest lift of a Temper beside the course or
   * standing to its left. Two Tempers do not add up. A Temper's `n` is its lift this Work, set as it fires.
   */
  const edgeTiers = (b: number): number => {
    let n = 0;
    for (const s of c.built) {
      if (!isTemper(r.data(s.card)) || (s.at >= 0 && s.at + s.width - 1 >= b)) continue;
      n = Math.max(n, s.n);
    }
    return n;
  };

  /** Whether a laid card is a worked edge (Temper's count, standing.ts `isWorked`): read at its instance tier, so a tier gained in the Work does not work it. */
  const worked = (l: LaidCard): boolean => isWorked({ kind: l.data.kind, tier: l.tier }, t, r.starterTier, c.seam.metal);

  /**
   * Temper's lift as it fires (promise 29): in the Work it is set, from the worked edges laid to its right, by the
   * tuning's `temperSet`; beside the course, from every worked edge laid in the row.
   */
  const temperLift = (self: Built, end: number): number => {
    const set = builtNow.includes(self);
    const k = row.filter((l) => (self.at < 0 || l.at > end) && worked(l)).length;
    return temperTiers(t, k, set);
  };

  /**
   * The Fold the walls mend by now (promise 28): of the Folds standing on the course, not flat, the largest by its step
   * (`foldSteps`, from the walls of its kind standing) times its own M at the tier it was built; of two alike, the one
   * to the left. Two Folds do not add up. `firing`, a Fold lying flat that fires now and so stands again, is read as
   * standing. Null while no Fold stands.
   */
  const foldNow = (firing?: Built): Fold | null => {
    let best: Fold | null = null;
    for (const f of c.built) {
      const op = foldOf(r.data(f.card));
      if (op === undefined || !(onCourse(f) || f === firing)) continue;
      const more = foldSteps(op, c, r.data, t) * magnitudeAt(t, f.tier);
      if (best === null || more > best.more) best = { uid: f.uid, more, who: op.who, count: op.count };
    }
    return best;
  };

  /** The card on the face digs (2.9): `digs` x D, up to the ore left. While a thing with `oreHits` stands, each ore also hits. */
  const dig = (s: Slot, b: number, tier: Tier): void => {
    const got = Math.min((s.data.digs ?? 0) * digAt(t, tier), c.seam.ore);
    c.seam.ore -= got;
    c.dug += got;
    port.emit(quiet[b] ? "quiet" : "dug", got, { card: s.uid, block: b });
    for (const lode of [...c.built])
      for (const op of r.data(lode.card).ops) if (op.op === "oreHits") strike(lode.uid, foesOf(op.who), () => op.per * got);
  };

  /** A card that stands is built when the Work reaches it (2.5): it leaves the hand and keeps its block for the fight. */
  const build = (s: Slot, b: number): Built => {
    const built: Built = { uid: s.uid, card: s.card, tier: s.tier, at: b, width: s.width, health: 0, flat: false, n: 0 };
    const i = c.built.findIndex((x) => x.at > b);
    c.built.splice(i === -1 ? c.built.length : i, 0, built);
    s.built = built;
    builtNow.push(built);
    port.built(s.uid);
    port.emit("built", 1, { card: s.uid, block: b });
    return built;
  };

  /**
   * A wall's fire (2.5): it stands with its health the first time; after that, in the same Work or a later one, it
   * mends, and a flat wall stands again with what it mends (promise 18). While a Fold stands, every wall, the Fold among
   * them, mends the Fold's step times its M more and strikes for what it mends; a wall of the kind the Fold counts,
   * built while the Fold stands, strikes at once (promise 28; the tuning's `foldFresh`).
   */
  const wallFires = (w: Built, wall: WallData, tier: Tier, fresh: boolean): void => {
    const fold = foldNow();
    if (fresh) {
      w.health = sizeAt(t, wall.health, tier);
      if (fold !== null && r.data(w.card).feeds === fold.count && t.foldFresh !== "none") {
        const strikes = sizeAt(t, wall.mend, tier) + (t.foldFresh === "whole" ? fold.more : 0);
        strike(w.uid, foesOf(fold.who), () => strikes);
      }
      return;
    }
    const mend = sizeAt(t, wall.mend, tier) + (fold?.more ?? 0);
    w.health += mend;
    if (w.flat) {
      w.flat = false;
      port.emit("stood", w.health, { card: w.uid, block: w.at });
    } else port.emit("mended", mend, { card: w.uid, block: w.at });
    if (fold !== null) strike(w.uid, foesOf(fold.who), () => mend);
  };

  /**
   * Topple (2.4): every drystone wall to the card's left is thrown down to the discard pile, and `who` is hit for their
   * health; while a Fold stands, that times 1 and the tuning's `toppleFold` for each wall thrown (fork mason-blow).
   */
  const topple = (uid: number, b: number, who: Who): void => {
    const walls = c.built.filter((w) => w.at >= 0 && w.at + w.width <= b && r.data(w.card).kind === "stands" && r.data(w.card).wall !== undefined);
    if (walls.length === 0) return;
    const times = t.toppleFold > 0 && foldNow() !== null ? 1 + t.toppleFold * walls.length : 1;
    let sum = 0;
    for (const w of walls) {
      sum += w.health;
      c.built.splice(c.built.indexOf(w), 1);
      port.toppled(w.uid);
    }
    port.emit("toppled", walls.length, { card: uid, block: b });
    strike(uid, foesOf(who), () => sum * times);
  };

  /**
   * A word for "next" with nothing in the next block does nothing, and the Work says so (promise 3; T5 r3 looker-rules R8:
   * a Swing Through before an empty block showed as fired, and nothing more).
   */
  const nextEmpty = (s: Slot, b: number, end: number): void => {
    if (s.data.ops.some((op) => (op.op === "tier" || op.op === "twice" || op.op === "muffle") && op.at === "next") && (slots[end + 1] ?? null) === null) port.emit("nothing", 1, { card: s.uid, block: b });
    // The same for a word that reaches every block to its right, with nothing there, and for a Temper on its block with
    // no edge to its right (T5 r4 looker-screen S27: a Temper on the last block rang at 12 Works, changed nothing, and no
    // line said so).
    const right = slots.slice(end + 1).filter((x): x is Slot => x !== null && x !== undefined);
    // Its count is the cards to its right, none of them one it changes, so a Temper before a Swing Through and a Drive
    // Home is not said to have nothing to its right (T5 r6 F3).
    const rightWord = s.data.ops.some((op) => (op.op === "tier" || op.op === "twice" || op.op === "muffle") && op.at === "right");
    if ((rightWord && right.length === 0) || (isTemper(s.data) && !right.some((x) => x.data.kind === "edge"))) port.emit("alone", right.length, { card: s.uid, block: b });
  };

  /** One fire of the slot in block `b` at `tier`; `b` is -1 for a thing beside the course. */
  const fire = (s: Slot, b: number, tier: Tier): void => {
    const end = b + s.width - 1;
    if ((s.data.digs ?? 0) > 0 && end === faceOf(c) && reachesSeam(t, tier, c.seam.metal)) return dig(s, b, tier);
    let fresh = false;
    if ((s.data.kind === "stands" || s.data.kind === "spike") && s.built === null) {
      build(s, b);
      fresh = true;
    }
    const self = s.built;
    if (s.data.spike !== undefined && self !== null) {
      self.n += s.data.spike.grows;
      let rings = true;
      if (isTemper(s.data)) {
        // Temper's number is its lift this Work (promise 29). It rings as it is set, and after that only in a Work it
        // lifts an edge higher than a Temper before it did (the tuning's `temperRings`).
        self.n = temperLift(self, end);
        rings = builtNow.includes(self) || (t.temperRings && self.n > temperBest);
        temperBest = Math.max(temperBest, self.n);
      }
      // T5 r10 (LN111; 2026-12-11, the fixer): a Fold that the Work does not count, beside a larger one, rings nothing,
      // as a second Temper does not: its ring is the bill for a count it does not make. Rung, a second Fold took the
      // mason from 90% to 50% of Hard runs (100 dev seeds, the strong player); silent, to 72%, and with the first hand
      // dealing the larger Fold to 78%, within a deck place's cost (a Pick in its place: 82%).
      if (foldOf(s.data) !== undefined) rings = foldNow(self)?.uid === self.uid;
      if (rings && s.data.spike.ring === "ring") port.emit("rang", 1, aboutAt(self.uid, b));
    }
    if (s.data.wall !== undefined && self !== null) wallFires(self, s.data.wall, tier, fresh);
    if (b >= 0) nextEmpty(s, b, end);
    for (const op of s.data.ops) {
      if (port.over()) return;
      switch (op.op) {
        case "hit":
          strike(s.uid, foesOf(op.who), sized(tier, op.size));
          break;
        case "hitStanding": {
          // Drive Home (promise 25; round 5): the Cairns standing as it fires, read now, so a Cairn built to its left
          // this Work counts and one laid to its right does not yet. Nothing laid before it adds to the count.
          const each = sized(tier, op.size);
          const times = driveTimes(op, c, r.data);
          strike(s.uid, foesOf(op.who), (f) => times * each(f));
          break;
        }
        case "hitPer": {
          const count = op.count === "oreDug" ? c.dug + c.loose : (self?.n ?? 0);
          strike(s.uid, foesOf(op.who), () => count * op.per);
          break;
        }
        case "guard":
          port.guard(sizeAt(t, op.size, tier));
          break;
        case "tier":
          for (const x of reach(op.at, end, len)) gain[x]! += op.n;
          break;
        case "twice":
          for (const x of reach(op.at, end, len)) extra[x]! += 1;
          break;
        case "widen":
          widen += op.n;
          break;
        case "muffle":
          for (const x of reach(op.at, end, len)) quiet[x] = true;
          break;
        case "topple":
          topple(s.uid, b, op.who);
          break;
        case "stone": {
          const hit = sized(tier, op.size);
          for (const f of foesOf(op.who)) {
            if (!port.foes().includes(f)) continue;
            if (port.stone(f)) port.emit("stoned", 1, { foe: f });
            strike(s.uid, [f], hit, true);
          }
          break;
        }
        case "loose":
          // The ore it shakes loose is ore dug, not the seam's, and its falling is the card's ring (section 3).
          c.loose += op.n;
          // T5 r8 F4 (player-model-a: "Struck Lode on block 1 rings: 1 noise." and no line named the ore): heard, the ore
          // is said as it falls, then its ring.
          if (t.lodeHeard && !(quiet[b] ?? false)) {
            port.emit("loosed", op.n, aboutAt(s.uid, b));
            port.emit("rang", 1, aboutAt(s.uid, b));
          } else port.emit("quiet", op.n, aboutAt(s.uid, b));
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
    const left = slots.slice(from).filter((x) => x?.laid === true).length;
    if (left > 0) port.emit("unfired", left);
  };

  // Things beside the course fire first, in the order they were set (T4 round 4): a Temper reads the row, Light the
  // Room grows and strikes, a Lampstone's fire does nothing. None is to any card's left, so none raises a card.
  for (const thing of c.built.filter((x) => x.at < 0)) {
    if (port.over()) return unfired(0);
    port.fired(-1, thing.uid, thing.tier, 1);
    fire({ uid: thing.uid, card: thing.card, tier: thing.tier, width: 0, data: r.data(thing.card), laid: false, built: thing }, -1, thing.tier);
  }

  for (let b = 0; b < len; b++) {
    const s = slots[b];
    if (s === null || s === undefined) continue;
    for (let k = 1; k <= 1 + extra[b]!; k++) {
      if (port.over()) return unfired(k === 1 ? b : b + 1);
      const tier = s.tier + gain[b]! + (s.data.kind === "edge" ? edgeTiers(b) : 0);
      port.fired(b, s.uid, tier, k);
      fire(s, b, tier);
    }
    if (s.laid && s.data.usedUp === true) port.usedUp(s.uid);
  }
  if (port.over()) return;

  // After the Work: a prop's blocks join the course up to the cap, and the face moves to the new last block (2.9).
  const gained = Math.min(widen, Math.max(0, t.cap - c.len));
  if (gained > 0) {
    c.len += gained;
    port.emit("widened", gained);
  }
  // Each thing built this Work that goes beside the course moves there (standing.ts `goesBeside`): a Lampstone under
  // `lampFree`, in every place (promise 5; LN53), and Temper (promise 29). It holds no block from the next Work, still
  // lights if it is a light, and the course says it went (LN87). Light the Room goes too since T5 r8 (promise 33).
  for (const b of builtNow) {
    if (b.at < 0 || !c.built.includes(b) || !goesBeside(r.data(b.card), t)) continue;
    port.emit("beside", 1, { card: b.uid, block: b.at });
    b.at = -1;
    b.width = 0;
  }
  c.built.sort((x, y) => x.at - y.at);
};

/**
 * The tier `card` would fire at, laid alone in its block this Work, with what stands firing as it does: a Cairn to its
 * left, a Temper's number grown by its own fire. A dry run of the Work on a copy of the course, through a port that
 * touches nothing, so the answer is the Work's own. Null when it would not fire. T5 r6 (finding F1): the seam line read a
 * digger's printed tier, and said no card could dig while a Cairn standing to its left made the Pick dig. `before` is
 * cards of the same Work laid to its left (T5 r8 finding F3: a Cairn in the hand lifts the Pick laid after it too).
 */
export function tierAt(c: CourseState, card: LaidCard, r: WorkRules, before: readonly LaidCard[] = []): number | null {
  let tier: number | null = null;
  const none = (): void => undefined;
  const port: WorkPort = {
    foes: () => [],
    night: () => false,
    snaps: () => 0,
    snap: none,
    hit: none,
    guard: none,
    stone: () => false,
    built: none,
    usedUp: none,
    toppled: none,
    emit: none,
    fired: (_at, uid, t, times) => {
      if (uid === card.uid && times === 1) tier ??= t;
    },
    over: () => false,
  };
  work(structuredClone(c), [...before, card], port, r);
  return tier;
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
    slots[l.at] = { uid: l.uid, card: l.card, tier: l.tier, width: l.width, data: l.data, laid: true, built: null };
  }
  return slots;
}
