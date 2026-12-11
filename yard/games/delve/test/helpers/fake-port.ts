// A fake fight for the Work's tests (T4 unit "work"): a `WorkPort` over a few foes that records every call in order,
// and the course's state, rows and rules built from the twenty kinds at the draft tuning. No engine: the Work is one
// pure function of the course, a row and this port (types.ts `WorkFn`).

import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { KINDS, kindId, type KindKey } from "../../mechanics/course/kinds.ts";
import type { About, CourseCardData, CourseEvent, CourseState, CourseTuning, FoeRef, HandCard, LaidCard, Place, RowView, Tier, WorkPort, WorkRules } from "../../mechanics/types.ts";
import { placeIndex } from "../../mechanics/types.ts";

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
  | { readonly k: "snap"; readonly foe: FoeRef; readonly amount: number };

/** A foe of the fake fight: its uid, its health (Infinity stands through anything), whether it is a night thing and what it snaps back for. */
export type FakeFoe = { readonly uid: FoeRef; hp: number; readonly night: boolean; readonly snaps: number };

export type FakeFight = {
  readonly port: WorkPort;
  readonly calls: Call[];
  readonly foes: FakeFoe[];
  /** Wren's Guard gained. */
  guard: number;
};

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
        f.foes.find((x) => x.uid === foe)!.hp -= amount;
      },
      guard: (amount) => {
        f.calls.push({ k: "guard", amount });
        f.guard += amount;
      },
      stone: (foe) => (f.calls.push({ k: "stone", foe }), stones),
      built: (card) => void f.calls.push({ k: "built", card }),
      usedUp: (card) => void f.calls.push({ k: "usedUp", card }),
      toppled: (card) => void f.calls.push({ k: "toppled", card }),
      emit: (ev, n, about) => void f.calls.push(about === undefined ? { k: "emit", ev, n } : { k: "emit", ev, n, about }),
      fired: (at, card, tier, times) => void f.calls.push({ k: "fired", at, card, tier, times }),
      over: () => f.foes.every((x) => x.hp <= 0),
    },
  };
  return f;
}

/** The calls of one kind, in order. */
export const callsOf = <K extends Call["k"]>(calls: readonly Call[], k: K): Extract<Call, { k: K }>[] =>
  calls.filter((c): c is Extract<Call, { k: K }> => c.k === k);

/** The events of one name the Work emitted, as their numbers in order. */
export const eventsOf = (calls: readonly Call[], ev: CourseEvent): number[] => callsOf(calls, "emit").filter((c) => c.ev === ev).map((c) => c.n);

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
  return { uid, at, card: kindId(key), width: course.kind === "spike" ? t.spikeWidth : KINDS[key].width, tier, data: course };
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
