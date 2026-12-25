// The Work's promises on a fake fight (docs/yard/delve/mechanic/synthesis.md 16.2; the T4 architect's unit "work"):
// 1, 3, 4, 5, 7, 12, 18 (the Work's part), 19, 22, 25, 28, 29 and 32; promise 33's example goes with its rewrite to the
// pool's Light the Room (bold B3, P-lamplight's). Each example is a function
// of the module it tests, so each deliberate break of 16.3 runs the same example on a planted copy of work.ts (a line or
// two changed) and is caught. T4 round 4 (2026-12-10) wrote the three roads' examples (T3 rounds 5 and 6, with LN92's
// five changes) and what stands beside the course. A3 r1 (P-roads, 2026-12-12) rewrote them to the pool's rules: Temper
// stands on its block and waits for nothing (bold B1, caps 3 and 4), Drive Home's hits are separate (B2), and every Fold
// counts (cap 5); a thing that stands and lifts in these examples is the Cairn, since the pool's Hone is a move.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { courseFaults } from "../mechanics/course/data.ts";
import { digAt, magnitudeAt } from "../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import * as real from "../mechanics/course/work.ts";
import type { Built, CourseState, LaidCard, Place } from "../mechanics/types.ts";
import type { Call } from "./helpers/fake-port.ts";
import { BLUESILVER, STONE, callsOf, courseOf, eventsOf, fakeFight, hitsBy, mendsOf, lay, rulesOf } from "./helpers/fake-port.ts";
import { plantedCopy } from "./helpers/planted.ts";

/** The parts of work.ts an example reads: the real module, or a planted copy. */
type Course = Pick<typeof real, "work" | "faceOf" | "freeBlocks" | "lit">;

const WORK_TS = new URL("../mechanics/course/work.ts", import.meta.url);

/** A planted copy of work.ts: the real code with one defect in it (helpers/planted.ts). */
const planted = (...edits: readonly (readonly [find: string, replace: string])[]): Promise<Course> => plantedCopy<Course>(WORK_TS, ...edits);

/** M at a tier, at the draft tuning: wood 3, stone 5, bluesilver 8, lake-iron 12, roots-metal 24, then 10 a tier. */
const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);

/** A course with no seam, so no block is the face. */
const plain = (place: Place, over: Partial<CourseState> = {}): CourseState => courseOf(place, { seam: { metal: 0, ore: 0, start: 0 }, ...over });

/** The thing built from card `uid`. */
const builtOf = (c: CourseState, uid: number): Built | undefined => c.built.find((b) => b.uid === uid);

/** `k` separate hits of `n` (A3 r1 B2: Drive Home's hits). */
const hits = (k: number, n: number): number[] => new Array<number>(k).fill(n);

// ---- the examples ------------------------------------------------------------------------------------------------

/**
 * Promise 28 (2026-12-23; synthesis 2.4, 6.1 had every wall strike for its own mend): while Ring Wall stands, each
 * card laid to the left of a wall, the Fold among them, mends it w(w+1)/2 times the Fold's M, w the other walls standing,
 * once M at least, and each card laid to the right of a wall has it strike the front foe for as much; no wall strikes for
 * what it mends. A3 r1 cap 5: every Fold counts, what each gives adding, and rings. In the caves, every card bluesilver:
 * M 8, so a wall mends 8.
 */
function promise28(m: Course): void {
  const r = rulesOf("salt");
  const B = BLUESILVER;
  const m8 = M(B);
  expect(m8).toBe(8);
  /** Works `row` on `c` against one foe that stands through anything. */
  const workOn = (c: CourseState, row: readonly LaidCard[]): Call[] => {
    const f = fakeFight();
    m.work(c, row, f.port, r);
    return f.calls;
  };
  /** Blocks 1 to 7 with `fold`, `wall` or nothing standing on each, card 1 on block 1 and so on, all at bluesilver. */
  const standing = (...kinds: readonly ("fold" | "wall" | null)[]): CourseState => {
    const c = plain("hall", { len: 7 });
    workOn(c, kinds.flatMap((k, at) => (k === null ? [] : [lay(at + 1, k, at, B)])));
    return c;
  };
  /** In a Work each wall that stood before it mends its own 8 once; past that, cards mended wall `u` by each of `mends`, and had it strike for each of `hits`. */
  const gave = (calls: readonly Call[], u: number, { mends = [], hits = [] }: { readonly mends?: readonly number[]; readonly hits?: readonly number[] }, label: string): void => {
    const own = mendsOf(calls, u);
    own.splice(own.indexOf(m8), 1);
    expect(own, `${label}: #${u} is mended`).toEqual(mends);
    expect(hitsBy(calls, u), `${label}: #${u} strikes`).toEqual(hits);
  };

  // Nothing laid: every wall mends its own 8 and strikes for none of it.
  const idle = workOn(standing("fold", "wall", "wall", "wall"), []);
  for (const u of [1, 2, 3, 4]) gave(idle, u, {}, "nothing laid");
  // A card laid between the Fold and a wall has the Fold, to its left, strike and mends the wall to its right, for the same:
  // 8 with one other wall standing, then 24, 48 and 80. A wall with no card next to it does neither.
  for (const [others, times] of [[1, 1], [2, 3], [3, 6], [4, 10]] as const) {
    const calls = workOn(standing("fold", null, ...new Array<"wall">(others).fill("wall")), [lay(9, "brace", 1)]);
    gave(calls, 1, { hits: [times * m8] }, `${others} other walls`);
    gave(calls, 3, { mends: [times * m8] }, `${others} other walls`);
    for (let u = 4; u < 3 + others; u++) gave(calls, u, {}, `${others} other walls, no card next to it`);
  }
  // A card fired twice gives twice, a wide one gives to the wall at each end once, and a thing standing gives nothing.
  const twice = workOn(standing("fold", null, null, "wall"), [lay(8, "swing", 1), lay(9, "brace", 2)]);
  gave(twice, 1, { hits: [m8] }, "a Once More next to the Fold");
  gave(twice, 4, { mends: [m8, m8] }, "a card fired twice");
  const wide = workOn(standing("fold", null, null, "wall"), [lay(9, "mattock", 1)]);
  gave(wide, 1, { hits: [m8] }, "a wide card");
  gave(wide, 4, { mends: [m8] }, "a wide card");
  const cairn = standing("fold", null, "wall");
  workOn(cairn, [lay(8, "cairn", 1)]);
  for (const u of [1, 3]) gave(workOn(cairn, []), u, {}, "a Cairn standing between them");

  // A wall laid to the right of the Fold has it strike as any card does, and does neither itself until a card next to it
  // fires. The Fold laid has the wall to its left strike, and a card fired before the Fold stands gives nothing.
  const laid = workOn(plain("salt"), [lay(1, "brace", 0), lay(2, "wall", 1, B), lay(3, "fold", 2, B), lay(4, "wall", 3, B), lay(5, "brace", 4)]);
  expect(hitsBy(laid, 2), "a card fired before the Fold stands, then the Fold").toEqual([m8]);
  expect(hitsBy(laid, 3), "a wall laid next to the Fold").toEqual([3 * m8]);
  expect(hitsBy(laid, 4), "a card laid next to a wall just built").toEqual([3 * m8]);

  // Two Folds (A3 r1 cap 5): what each gives adds up, each at its own metal, and both ring: a ring is the bill for what it
  // gives (T5 r10, LN111, made a silent second Fold's under "largest").
  const two = plain("salt");
  workOn(two, [lay(1, "fold", 0, B), lay(2, "fold", 1, STONE), lay(3, "wall", 2, B), lay(4, "wall", 3, B)]);
  const folds = workOn(two, [lay(9, "brace", 4)]);
  gave(folds, 4, { hits: [3 * m8 + 3 * M(STONE)] }, "two Folds: what each gives adds");
  // On the other side too: a card to the left of a wall mends it by both.
  const before = plain("salt");
  workOn(before, [lay(1, "fold", 0, B), lay(2, "fold", 1, STONE), lay(3, "wall", 3, B), lay(4, "wall", 4, B)]);
  gave(workOn(before, [lay(9, "brace", 2)]), 3, { mends: [3 * m8 + 3 * M(STONE)] }, "two Folds: what each gives adds, mending");
  expect(callsOf(folds, "emit").filter((x) => x.ev === "rang").map((x) => x.about?.card), "two Folds: both ring").toEqual([1, 2]);

  // While the Fold lies flat a card gives nothing. It stands again as it fires, ringing, and a card after that gives again.
  const flat = standing(null, "wall", "fold", null, "wall");
  Object.assign(builtOf(flat, 3)!, { health: 0, flat: true });
  const again = workOn(flat, [lay(8, "brace", 0), lay(9, "brace", 3)]);
  gave(again, 2, {}, "a card fired while the Fold lies flat");
  expect(eventsOf(again, "stood"), "the Fold stands again").toEqual([m8]);
  expect(eventsOf(again, "rang"), "the flat Fold rings as it stands again").toEqual([1]);
  gave(again, 5, { mends: [3 * m8] }, "a card fired once the Fold stands again");
}

// ---- the tests ---------------------------------------------------------------------------------------------------

describe("the ladder (2.7)", () => {

  // Regression (A1 r1 verifier finding 7; promise 4, stack.second-use): past roots-metal a tier added 10 M and 2 D, less
  // than the 12 and 3 of the jump into it, so a lake-iron card's second gained tier was worth less than its first.
  it("promise 4: a second gained tier adds at least what the first did, from every tier, on both ladders", () => {
    const t = COURSE_TUNING;
    for (const at of [magnitudeAt, digAt])
      for (let tier = 0; tier <= 6; tier++) {
        const first = at(t, tier + 1) - at(t, tier);
        const second = at(t, tier + 2) - at(t, tier + 1);
        expect([at.name, tier, second >= first]).toEqual([at.name, tier, true]);
      }
    const tuned = (k: "magnitudePast" | "digPast", n: number) => ({ ...game, content: { ...game.content, tuning: { ...game.content.tuning, mech: { ...(game.content.tuning as unknown as { mech: object }).mech, course: { ...COURSE_TUNING, [k]: n } } } } });
    const faults = (k: "magnitudePast" | "digPast", n: number) => courseFaults(tuned(k, n) as never).filter((f) => f.path.endsWith(k));
    expect([faults("magnitudePast", 10).length, faults("digPast", 2).length, faults("magnitudePast", 12).length]).toEqual([1, 1, 0]);
  });
});

describe("the deliberate breaks (16.3), each a planted copy of work.ts", () => {

  // Regression (a fresh player, 2026-12-22): three walls hit for 30 a turn with nothing laid.
  it("break: walls lifted by what stands and not by the hand alone, caught by promise 28 with nothing laid", async () => {
    const m = await planted(["if (s.laid) liftWalls(b, b + s.width - 1);", "liftWalls(b, b + s.width - 1);"]);
    expect(() => promise28(m)).toThrow(/nothing laid: #1 strikes: expected/);
  });
});
