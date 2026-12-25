// A fake fight for the Work's tests (T4 unit "work"): a `WorkPort` over a few foes that records every call in order,
// and the course's state, rows and rules built from the twenty kinds at the draft tuning. No engine: the Work is one
// pure function of the course, a row and this port (types.ts `WorkFn`).

import { COURSE_TUNING as SHIPPED } from "../../mechanics/course/tuning.ts";

/**
 * The course's tuning the unit tests run on: the shipped tuning with Temper counting only the edges raised past the
 * starter's metal (`temperBar` "raised", once called "worked") and Temper's step of 1 rising (`temperPer`,
 * `temperShape`: 1, 3, 6), the arm the unit tests' numbers were written on: their bluesilver edges count and their stone
 * edges do not, and the lift's arithmetic is the same under every bar. 2026-12-23: and at every Work alike (`temperGrows`). A4 r2 (LN456) ships the bar and the steps the
 * smith's measure chose (mechanics/course/tuning.ts); they are held by test/pool/edge.test.ts, the examples
 * (examples/spikes.ts) and the tests that play the pack (`game`).
 */
export const COURSE_TUNING: CourseTuning & { readonly temperPer: number } = { ...SHIPPED, temperBar: "raised", temperPer: 1, temperShape: "rising", temperGrows: 0 };
import { KINDS, kindId, type KindKey } from "../../mechanics/course/kinds.ts";
import type { About, CourseCardData, CourseEvent, CourseState, CourseTuning, FoeRef, HandCard, InHand, LaidCard, Place, PoolPort, RowView, StatusUnit, StatusWord, Tier, WorkPort, WorkRules } from "../../mechanics/types.ts";
import { placeIndex } from "../../mechanics/types.ts";
import type { FellRead } from "../../mechanics/course/work.ts";

/** One call the Work made on the port. */
export type Call =
  | { readonly k: "hit"; readonly card: number; readonly foe: FoeRef; readonly amount: number }
  | { readonly k: "guard"; readonly amount: number }
  | { readonly k: "stone"; readonly foe: FoeRef }
  | { readonly k: "built"; readonly card: number }
  | { readonly k: "usedUp"; readonly card: number }
  | { readonly k: "toppled"; readonly card: number }
  | { readonly k: "emit"; readonly ev: CourseEvent; readonly n: number; readonly about?: About }
  | { readonly k: "fired"; readonly at: number; readonly card: number; readonly tier: number; readonly times: number }
  | { readonly k: "acts"; readonly at: number; readonly card: number; readonly tier: number; readonly times: number }
  | { readonly k: "covers"; readonly at: number; readonly card: number; readonly n: number }
  | { readonly k: "snap"; readonly foe: FoeRef; readonly amount: number }
  /** A3 r1: one of the pool's verbs (types.ts `PoolPort`), by name, with what it was called with. */
  | { readonly k: "pool"; readonly verb: keyof PoolPort; readonly args: readonly unknown[] };

/** A foe of the fake fight: its uid, its health (Infinity stands through anything), whether it is a night thing and what it snaps back for. */
export type FakeFoe = { readonly uid: FoeRef; hp: number; readonly night: boolean; readonly snaps: number };

export type FakeFight = {
  /** The port, with S38's read of what fells a foe (work.ts `FellRead`, which the contract's port does not name). */
  readonly port: WorkPort & Required<FellRead>;
  readonly calls: Call[];
  readonly foes: FakeFoe[];
  /** Wren's Guard gained. */
  guard: number;
  // ---- A3 r1: what the pool's verbs read and write in the fake (each verb also records a `pool` call) ----
  /** Stacks of each status on each unit, keyed "<foe uid or wren>:<status>". */
  readonly stacks: Map<string, number>;
  /** Ore in the pack, all metals. */
  ore: number;
  /** The cards in the hand, left to right (types.ts `InHand`): none until a test gives them. */
  hand: InHand[];
  /** The noise's marks this fight. */
  marks: number;
  /** The foes that arrived this fight. */
  readonly arrived: FoeRef[];
};

/** The fake's key for a unit's stacks of a status. */
export const stackKey = (unit: StatusUnit, status: StatusWord): string => `${unit}:${status}`;

/**
 * A fight against `foes`, front to back. Hits lower a foe's health; the fight is over when none stands. A foe asked to
 * lose its next move does, unless `stones` is false (a foe with no move to lose, or one that hesitates already: core's
 * `hesitate` answers false).
 */
export function fakeFight(foes: readonly { readonly hp?: number; readonly night?: boolean; readonly snaps?: number }[] = [{}], stones = true): FakeFight {
  const f: FakeFight = {
    calls: [],
    foes: foes.map((x, i) => ({ uid: 100 + i, hp: x.hp ?? Infinity, night: x.night ?? false, snaps: x.snaps ?? 0 })),
    guard: 0,
    port: {
      foes: () => f.foes.filter((x) => x.hp > 0).map((x) => x.uid),
      night: (foe) => f.foes.find((x) => x.uid === foe)!.night,
      snaps: (foe) => f.foes.find((x) => x.uid === foe)!.snaps,
      snap: (foe, amount) => void f.calls.push({ k: "snap", foe, amount }),
      hit: (card, foe, amount) => {
        f.calls.push({ k: "hit", card, foe, amount });
        const at = f.foes.find((x) => x.uid === foe)!;
        const lost = Math.min(amount, Math.max(0, at.hp));
        at.hp -= amount;
        return { amount, lost };
      },
      guard: (amount) => {
        f.calls.push({ k: "guard", amount });
        f.guard += amount;
      },
      stone: (foe) => (f.calls.push({ k: "stone", foe }), stones),
      built: (card) => void f.calls.push({ k: "built", card }),
      usedUp: (card) => {
        f.calls.push({ k: "usedUp", card });
        f.hand = f.hand.filter((h) => h.uid !== card);
      },
      toppled: (card) => void f.calls.push({ k: "toppled", card }),
      emit: (ev, n, about) => void f.calls.push(about === undefined ? { k: "emit", ev, n } : { k: "emit", ev, n, about }),
      fired: (at, card, tier, times) => void f.calls.push({ k: "fired", at, card, tier, times }),
      acts: (at, card, tier, times) => void f.calls.push({ k: "acts", at, card, tier, times }),
      covers: (at, card, _tier, n) => void f.calls.push({ k: "covers", at, card, n }),
      over: () => f.foes.every((x) => x.hp <= 0),
      // A3 r1 S38 (P-roads): what a hit must deal to fell the foe, read by a hit with `overflow` (work.ts `FellRead`).
      toFell: (foe) => Math.max(0, f.foes.find((x) => x.uid === foe)!.hp),
      // A3 r1: the pool's verbs, each recorded, over the fake's own state.
      status: (unit, status, n, card) => {
        pool("status", unit, status, n, card);
        f.stacks.set(stackKey(unit, status), (f.stacks.get(stackKey(unit, status)) ?? 0) + n);
      },
      stacks: (unit, status) => f.stacks.get(stackKey(unit, status)) ?? 0,
      statuses: (foe) => [...f.stacks.entries()].filter(([k, n]) => k.startsWith(`${foe}:`) && n > 0).length,
      lose: (foe, amount, card) => {
        pool("lose", foe, amount, card);
        f.foes.find((x) => x.uid === foe)!.hp -= amount;
      },
      strip: (unit, what) => {
        pool("strip", unit, what);
        if (what === "guard") {
          const had = unit === "wren" ? f.guard : 0;
          if (unit === "wren") f.guard = 0;
          return had;
        }
        const had = f.stacks.get(stackKey(unit, what)) ?? 0;
        f.stacks.delete(stackKey(unit, what));
        return had;
      },
      wrenGuard: () => f.guard,
      backNext: (card) => pool("backNext", card),
      reveal: () => pool("reveal"),
      drawNext: (n) => pool("drawNext", n),
      hand: () => f.hand,
      returnNext: (card) => pool("returnNext", card),
      pull: (foe) => {
        pool("pull", foe);
        const i = f.foes.findIndex((x) => x.uid === foe);
        if (i > 0) f.foes.unshift(...f.foes.splice(i, 1));
      },
      sendBack: (foe) => pool("sendBack", foe),
      mend: (n) => pool("mend", n),
      exhaustJunk: () => {
        const junk = f.hand.filter((h) => h.junk).length;
        f.hand = f.hand.filter((h) => !h.junk);
        pool("exhaustJunk");
        return junk;
      },
      ore: () => f.ore,
      spendOre: (n) => {
        if (f.ore < n) return false;
        f.ore -= n;
        pool("spendOre", n);
        return true;
      },
      reachToWalls: (card) => pool("reachToWalls", card),
      marks: () => f.marks,
      hush: (n) => pool("hush", n),
      holdBack: () => pool("holdBack"),
      throwBone: (times) => pool("throwBone", times),
      dropDown: (foes, parts) => pool("dropDown", ...foes, parts),
      arrived: () => f.arrived.filter((a) => f.foes.some((x) => x.uid === a && x.hp > 0)),
    },
    stacks: new Map(),
    hand: [],
    ore: 0,
    marks: 0,
    arrived: [],
  };
  const pool = (verb: keyof PoolPort, ...args: unknown[]): void => void f.calls.push({ k: "pool", verb, args });
  return f;
}

/** The calls of one kind, in order. */
export const callsOf = <K extends Call["k"]>(calls: readonly Call[], k: K): Extract<Call, { k: K }>[] =>
  calls.filter((c): c is Extract<Call, { k: K }> => c.k === k);

/** The events of one name the Work emitted, as their numbers in order. */
export const eventsOf = (calls: readonly Call[], ev: CourseEvent): number[] => callsOf(calls, "emit").filter((c) => c.ev === ev).map((c) => c.n);

/** What each mend gave the wall of card `card`, in order. */
export const mendsOf = (calls: readonly Call[], card: number): number[] => callsOf(calls, "emit").filter((c) => c.ev === "mended" && c.about?.card === card).map((c) => c.n);

/** The hits a card made, in order. */
export const hitsBy = (calls: readonly Call[], card: number): number[] => callsOf(calls, "hit").filter((c) => c.card === card).map((c) => c.amount);

// ---- the course and its cards --------------------------------------------------------------------------------------

const KEY_OF = new Map<string, KindKey>(Object.keys(KINDS).map((k) => [kindId(k as KindKey), k as KindKey]));

/** A kind's course data by its card id (`delve_<key>`), as the module's `WorkRules.data` reads it. */
export function dataOf(card: string): CourseCardData {
  const key = KEY_OF.get(card);
  if (key === undefined) throw new Error(`no delve kind ${card}`);
  return KINDS[key].course;
}

/** The starter's tier: stone, the pack's `starterTier` (content/index.ts). An edge above it is worked (Temper's count). */
export const STARTER_TIER: Tier = 1;

/** The Work's rules on `place` at the draft tuning, with `t` over it, and the pack's starter tier. */
export const rulesOf = (place: Place, t: Partial<CourseTuning> = {}): WorkRules => ({ place, t: { ...COURSE_TUNING, ...t }, data: dataOf, starterTier: STARTER_TIER });

/** A fight's course at its start on `place`, at the draft tuning: its length, its plain seam, nothing built. */
export function courseOf(place: Place, over: Partial<CourseState> = {}): CourseState {
  const i = placeIndex(place);
  const ore = COURSE_TUNING.seamOre[i]!;
  return {
    place,
    len: COURSE_TUNING.lengths[i]!,
    built: [],
    rime: { n: 0, until: 0 },
    seam: { metal: COURSE_TUNING.seamMetal[i]!, ore, start: ore },
    dug: 0,
    loose: 0,
    litAlways: false,
    shied: [],
    ...over,
  };
}

/** The tiers by name (types.ts `TIER_NAMES`): 0 wood, 1 stone, 2 bluesilver, 3 lake-iron, 4 roots-metal. */
export const WOOD = 0;
export const STONE = 1;
export const BLUESILVER = 2;
export const LAKE_IRON = 3;
export const ROOTS = 4;

/** A card of kind `key` laid with its first block at `at` (from 0), at `tier` (stone unless said); a spike keeps `spikeWidth` blocks. */
export function lay(uid: number, key: KindKey, at: number, tier = STONE, t: CourseTuning = COURSE_TUNING): LaidCard {
  const course: CourseCardData = KINDS[key].course;
  return { uid, at, card: kindId(key), width: course.kind === "spike" ? Math.max(KINDS[key].width, t.spikeWidth) : KINDS[key].width, tier, data: course };
}

/** A card of kind `key` in the hand, as the row sees it. */
export function inHand(uid: number, key: KindKey, tier = STONE): HandCard {
  const course: CourseCardData = KINDS[key].course;
  return { uid, card: kindId(key), width: KINDS[key].width, tier, kind: course.kind, digs: course.digs ?? 0 };
}

/** The row's view of a course: its blocks free on `turn`, its face, and a hand. */
export function viewOf(free: readonly boolean[], face: number | null, hand: readonly HandCard[]): RowView {
  return { len: free.length, free, face, hand };
}
