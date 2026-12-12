// The press and the turn's two other rules on a fake room (docs/yard/beast/mechanic/synthesis.md 2.1 to 2.6, 19.2;
// the T4 architect's unit "press"): promises 3 to 9, 24, 25 and 21's press part. Each example is a function of the
// part it tests, so each deliberate break of 19.3 runs the same example on a planted copy (the real function with one
// defect wrapped round it) and is caught.

import { describe, expect, it } from "vitest";
import { frighten, pushOf } from "../mechanics/pen/fright.ts";
import { burstPen, holdsOf, press, rattle, runners, scarecrow, shakeAll } from "../mechanics/pen/press.ts";
import type { PenTuning, PressFn, PressRules } from "../mechanics/types.ts";
import { NO_TROPHIES } from "../mechanics/types.ts";
import { fakeRoom, penWith, tuning } from "./helpers/fake-room.ts";
import type { Room } from "./helpers/fake-room.ts";

const T = tuning();
const ROOMY = 99;
const rules = (over: Partial<PressRules> = {}): PressRules => ({ ...NO_TROPHIES, ...over });
const sorted = (xs: readonly number[]): number[] => [...xs].sort((a, b) => a - b);

/** One turn's start as the pen runs it (11.1 `turnStart`): the rattle, the scarecrow, Shaken. */
function turnStart(room: Room, t: PenTuning = T, r: PressRules = NO_TROPHIES, rt: typeof rattle = rattle): void {
  rt(room.pen, room.port, t, r);
  scarecrow(room.pen, room.port, t);
  shakeAll(room.pen, room.port, t);
}

// ---- the examples ------------------------------------------------------------------------------------------------

/** Promise 3: the run, then the pot nearest first; a thing it covers takes what it was short by. None chosen, none left. */
function promise3(p: PressFn): void {
  const things = [{ nerve: 8, strain: 6, fright: 8 }, { nerve: 10, strain: 4, fright: 5 }, { nerve: 8, strain: 6, fright: 9 }];
  // Three things, two at their nerve: two run, and the third stays loose.
  const a = fakeRoom(penWith({ bars: ROOMY }), things);
  const ra = p(a.pen, "hold", a.port, T, NO_TROPHIES);
  expect(sorted(ra.ran)).toEqual([1, 3]);
  expect(ra.lured).toEqual([]);
  expect(sorted(a.pen.inside)).toEqual([1, 3]);
  // A pot of 5 brings in the third at 5 short, and the pot reads 0.
  const b = fakeRoom(penWith({ bars: ROOMY, pot: 5 }), things);
  const rb = p(b.pen, "hold", b.port, T, NO_TROPHIES);
  expect(sorted(rb.ran)).toEqual([1, 3]);
  expect(rb.lured).toEqual([{ uid: 2, took: 5 }]);
  expect(b.pen.pot).toBe(0);
  expect(sorted(b.pen.inside)).toEqual([1, 2, 3]);
  // It gives up its last nerve as it goes in (11.1): it stands at its nerve in the pen.
  expect(b.fright(2)).toBe(10);
  // A pot of 5 with two things each 3 short brings in one, and reads 2.
  const c = fakeRoom(penWith({ bars: ROOMY, pot: 5 }), [{ nerve: 10, strain: 4, fright: 7 }, { nerve: 10, strain: 4, fright: 7 }]);
  const rc = p(c.pen, "hold", c.port, T, NO_TROPHIES);
  expect(rc.lured).toHaveLength(1);
  expect(c.pen.inside).toHaveLength(1);
  expect(c.pen.pot).toBe(2);
  // Nearest first: a pot of 5 with things 4 short and 2 short takes the nearer in, then cannot cover the other.
  const d = fakeRoom(penWith({ bars: ROOMY, pot: 5 }), [{ nerve: 10, strain: 4, fright: 6 }, { nerve: 10, strain: 4, fright: 8 }]);
  const rd = p(d.pen, "hold", d.port, T, NO_TROPHIES);
  expect(rd.lured).toEqual([{ uid: 2, took: 2 }]);
  expect(d.pen.pot).toBe(3);
}

/**
 * Promise 4: bars equal to the push hold; one fewer bursts: bars 0, everything out and riled, its Fright and panic kept,
 * so at its nerve it runs straight back in at the next press (T5 r1 closed fork burst on "stays").
 */
function promise4(p: PressFn): void {
  // A moth at its nerve (strain 6) and a chair three past it (strain 4, panic 3): the push is 13.
  const things = [{ nerve: 8, strain: 6, fright: 8 }, { nerve: 10, strain: 4, fright: 13 }];
  const a = fakeRoom(penWith({ bars: 13 }), things, [1, 2]);
  const ra = p(a.pen, "hold", a.port, T, NO_TROPHIES);
  expect(ra.burst).toEqual([]);
  expect(sorted(ra.held)).toEqual([1, 2]);
  expect(a.pen.bars).toBe(13);
  const b = fakeRoom(penWith({ bars: 12 }), things, [1, 2]);
  const rb = p(b.pen, "hold", b.port, T, NO_TROPHIES);
  expect(sorted(rb.burst)).toEqual([1, 2]);
  expect(b.pen.bars).toBe(0);
  expect(b.pen.inside).toEqual([]);
  expect(b.board.map((x) => x.uid)).toEqual([1, 2]);
  // Out at half their nerve, the chair's panic gone (T7 r4, LN156: a burst that kept the Fright ran back in at every press).
  expect([b.fright(1), b.fright(2)]).toEqual([4, 5]);
  expect(b.pen.past).toEqual({});
  // Out, they act this turn half again as hard: riled through the port, and named in the pen for the turn.
  expect([b.thing(1).riled, b.thing(2).riled]).toEqual([true, true]);
  expect(sorted(b.pen.riled)).toEqual([1, 2]);
  expect(b.said("burst")).toEqual([{ ev: "burst", n: 2 }]);
  // Under their nerve, neither runs back in at the next press, whatever the bars: they must be frightened again.
  b.pen.bars = 13;
  const rc = p(b.pen, "hold", b.port, T, NO_TROPHIES);
  expect(rc.ran).toEqual([]);
  expect(rc.held).toEqual([]);
}

/** Promise 5: a shut door catches everything in a holding pen as one cell; held, each loses its next move. */
function promise5(p: PressFn): void {
  const things = [{ enemy: "chair", nerve: 8, strain: 6, fright: 8 }, { enemy: "guard", nerve: 10, strain: 4, fright: 10 }];
  const a = fakeRoom(penWith({ bars: 12, days: 7, pot: 3 }), things, [1, 2]);
  const ra = p(a.pen, "shut", a.port, T, NO_TROPHIES);
  expect(sorted(ra.cell)).toEqual([1, 2]);
  expect(a.caged.map(sorted)).toEqual([[1, 2]]);
  expect(a.pen.cells).toEqual([{ heads: 2, kinds: ["chair", "guard"], days: 7 }]);
  expect(a.pen.bars).toBe(0);
  expect(a.pen.inside).toEqual([]);
  expect(a.board).toEqual([]);
  expect(a.said("shut")).toEqual([{ ev: "shut", n: 2 }]);
  // The days and what is left of the pot stay.
  expect([a.pen.days, a.pen.pot]).toEqual([7, 3]);
  // Held: both stay on the row, behind the door, and neither acts.
  const b = fakeRoom(penWith({ bars: 12 }), things, [1, 2]);
  const rb = p(b.pen, "hold", b.port, T, NO_TROPHIES);
  expect(rb.cell).toEqual([]);
  expect(sorted(rb.held)).toEqual([1, 2]);
  expect(b.board.map((x) => [x.uid, x.held])).toEqual([[1, true], [2, true]]);
  expect(b.pen.bars).toBe(12);
  expect(b.pen.cells).toEqual([]);
}

/** Promise 6: every held thing rattles the bars by its class, and a day is chalked for each bar taken. */
function promise6(rt: typeof rattle): void {
  const things = [{ nerve: 8, strain: 2, fright: 8, cls: "safe" as const }, { nerve: 8, strain: 2, fright: 8, cls: "euclid" as const }, { nerve: 8, strain: 2, fright: 8, cls: "keter" as const }];
  const a = fakeRoom(penWith({ bars: 20 }), things, [1, 2, 3]);
  rt(a.pen, a.port, T, NO_TROPHIES);
  expect([a.pen.bars, a.pen.days]).toEqual([13, 7]);
  expect(a.said("rattled").map((e) => [e.foe, e.n])).toEqual([[1, 1], [2, 2], [3, 4]]);
  // With three bars up: three gone, three days.
  const b = fakeRoom(penWith({ bars: 3 }), things, [1, 2, 3]);
  rt(b.pen, b.port, T, NO_TROPHIES);
  expect([b.pen.bars, b.pen.days]).toEqual([0, 3]);
  // A Safe thing alone still rattles one.
  const c = fakeRoom(penWith({ bars: 5 }), [things[0]!], [1]);
  rt(c.pen, c.port, T, NO_TROPHIES);
  expect([c.pen.bars, c.pen.days]).toEqual([4, 1]);
}

/** Promise 7: at each turn's start each loose thing takes one Fright for each thing in the pen. */
function promise7(sc: typeof scarecrow): void {
  const things = [{ nerve: 8, strain: 2, fright: 8 }, { nerve: 8, strain: 2, fright: 8 }, { nerve: 20, strain: 2, fright: 3 }];
  const a = fakeRoom(penWith({ bars: ROOMY }), things, [1, 2]);
  sc(a.pen, a.port, T);
  expect(a.fright(3)).toBe(5);
  expect([a.fright(1), a.fright(2)]).toEqual([8, 8]);
  const b = fakeRoom(penWith({ bars: ROOMY }), things);
  sc(b.pen, b.port, T);
  expect([b.fright(1), b.fright(2), b.fright(3)]).toEqual([8, 8, 3]);
}

/** Promise 8: a hundred days lock the door on whatever is in the pen; in the variant there is no lock, and ten days are a bar. */
function promise8(p: PressFn): void {
  const moth = [{ nerve: 8, strain: 6, fright: 8 }];
  // At 99 days a short pen bursts.
  const a = fakeRoom(penWith({ days: 99 }), moth, [1]);
  const ra = p(a.pen, "hold", a.port, T, NO_TROPHIES);
  expect(ra.locked).toBe(false);
  expect(ra.burst).toEqual([1]);
  // At 100 it is caught, held door or not.
  const b = fakeRoom(penWith({ days: 100 }), moth, [1]);
  const rb = p(b.pen, "hold", b.port, T, NO_TROPHIES);
  expect(rb.locked).toBe(true);
  expect(rb.cell).toEqual([1]);
  expect(b.pen.cells).toEqual([{ heads: 1, kinds: ["thing1"], days: 100 }]);
  expect(b.said("locked")).toEqual([{ ev: "locked", n: 1 }]);
  // The variant: 100 days hold ten strain with no bars, and nothing locks; eleven burst.
  const up = { ...T, hundredDays: "count-up" as const };
  const c = fakeRoom(penWith({ days: 100 }), [{ nerve: 8, strain: 10, fright: 8 }], [1]);
  const rc = p(c.pen, "hold", c.port, up, NO_TROPHIES);
  expect(rc.locked).toBe(false);
  expect(rc.burst).toEqual([]);
  expect(rc.held).toEqual([1]);
  expect(holdsOf(c.pen, up)).toBe(10);
  const d = fakeRoom(penWith({ days: 100 }), [{ nerve: 8, strain: 11, fright: 8 }], [1]);
  const rd = p(d.pen, "hold", d.port, up, NO_TROPHIES);
  expect(rd.locked).toBe(false);
  expect(rd.burst).toEqual([1]);
}

/** Promise 9: days rise only by bars rattled away (here) and day cards (the pen's), never by a turn passing or on an empty pen; days and the pot last. */
function promise9(rt: typeof rattle): void {
  // Ten turns with an empty pen and no card: 0 days.
  const a = fakeRoom(penWith({ bars: 6 }), [{ nerve: 20, strain: 5 }]);
  for (let turn = 0; turn < 10; turn++) {
    turnStart(a, T, NO_TROPHIES, rt);
    press(a.pen, "hold", a.port, T, NO_TROPHIES);
  }
  expect(a.pen.days).toBe(0);
  expect(a.pen.bars).toBe(6);
  // The rattle's days: a held moth takes a bar a turn while there are bars, and a day is chalked for each; none after.
  const b = fakeRoom(penWith({ bars: 3 }), [{ nerve: 8, strain: 0, fright: 8 }, { nerve: 30, strain: 5 }], [1]);
  for (let turn = 0; turn < 5; turn++) turnStart(b, T, NO_TROPHIES, rt);
  expect([b.pen.bars, b.pen.days]).toEqual([0, 3]);
  // Days last the fight: a shut door takes its days to the cell, and the next pen's door starts at the same tally.
  const c = fakeRoom(penWith({ bars: 10, days: 40 }), [{ nerve: 8, strain: 6, fright: 8 }, { nerve: 8, strain: 1, fright: 0 }], [1]);
  press(c.pen, "shut", c.port, T, NO_TROPHIES);
  expect(c.pen.days).toBe(40);
  expect(c.pen.cells.map((x) => x.days)).toEqual([40]);
  // The pot lasts until something takes it.
  const d = fakeRoom(penWith({ bars: ROOMY, pot: 5 }), [{ nerve: 30, strain: 5 }]);
  for (let turn = 0; turn < 10; turn++) {
    turnStart(d, T, NO_TROPHIES, rt);
    press(d.pen, "hold", d.port, T, NO_TROPHIES);
  }
  expect(d.pen.pot).toBe(5);
}

/** Promise 24: Fright past a thing's nerve is panic, pushed with in the pen for as long as it keeps that Fright, a burst included. */
function promise24(p: PressFn): void {
  const moth = (fright: number) => [{ nerve: 8, strain: 6, fright }];
  // At Fright 8 it is held by 6 bars.
  const a = fakeRoom(penWith({ bars: 6 }), moth(8));
  expect(p(a.pen, "hold", a.port, T, NO_TROPHIES).held).toEqual([1]);
  // Frightened from 8 to 11 (the pen's own path, LN36): it bursts 8 bars, and 9 hold it.
  const scared = (bars: number): Room => {
    const room = fakeRoom(penWith({ bars }), moth(8));
    expect(frighten(room.pen, room.port, 1, 3, T)).toBe(3);
    expect(room.fright(1)).toBe(11);
    return room;
  };
  const b = scared(8);
  expect(p(b.pen, "hold", b.port, T, NO_TROPHIES).burst).toEqual([1]);
  const c = scared(9);
  expect(p(c.pen, "hold", c.port, T, NO_TROPHIES).held).toEqual([1]);
  // A burst spends it (promise 4, T7 r4): out at half its nerve, its panic gone, the moth does not run back in.
  expect(b.fright(1)).toBe(4);
  expect(b.pen.past).toEqual({});
  b.pen.bars = 8;
  expect(p(b.pen, "hold", b.port, T, NO_TROPHIES).ran).toEqual([]);
  // In the pen and held, it keeps its panic: frightened 3 past again, 8 bars burst and 9 hold it.
  const d = scared(9);
  expect(p(d.pen, "hold", d.port, T, NO_TROPHIES).held).toEqual([1]);
  expect(d.pen.past).toEqual({ "1": 3 });
}

/** Promise 25: what a thing takes of the prize, it does not push with. */
function promise25(p: PressFn): void {
  const eyes = (fright: number) => [{ nerve: 29, strain: 18, fright }];
  // At Fright 17 with a pot of 12: it runs in, the pot reads 0, and 6 bars hold it.
  const a = fakeRoom(penWith({ bars: 6, pot: 12 }), eyes(17));
  const ra = p(a.pen, "hold", a.port, T, NO_TROPHIES);
  expect(ra.lured).toEqual([{ uid: 1, took: 12 }]);
  expect(a.pen.pot).toBe(0);
  expect(ra.held).toEqual([1]);
  expect(a.fright(1)).toBe(29);
  // The same thing frightened to 29 with no pot needs 18.
  const b = fakeRoom(penWith({ bars: 17 }), eyes(29));
  expect(p(b.pen, "hold", b.port, T, NO_TROPHIES).burst).toEqual([1]);
  const c = fakeRoom(penWith({ bars: 18 }), eyes(29));
  expect(p(c.pen, "hold", c.port, T, NO_TROPHIES).held).toEqual([1]);
  // After a burst its share is spent: it pushes with 18 again.
  const d = fakeRoom(penWith({ bars: 5, pot: 12 }), eyes(17));
  expect(p(d.pen, "hold", d.port, T, NO_TROPHIES).burst).toEqual([1]);
  expect(d.pen.took).toEqual({});
  frighten(d.pen, d.port, 1, 29 - d.fright(1), T);
  d.pen.bars = 17;
  expect(p(d.pen, "hold", d.port, T, NO_TROPHIES).burst).toEqual([1]);
  frighten(d.pen, d.port, 1, 29 - d.fright(1), T);
  d.pen.bars = 18;
  expect(p(d.pen, "hold", d.port, T, NO_TROPHIES).held).toEqual([1]);
}

/** Promise 21, the press's part: the Porter is never frightened, and walks into an empty pen held open when nothing else is loose. */
function promise21(p: PressFn): void {
  const porter = { enemy: "porter", nerve: 40, strain: 8, porter: true };
  // Alone with him, door held: he is in the pen. The next press, shut: caught.
  const a = fakeRoom(penWith({ bars: 8 }), [porter]);
  expect(p(a.pen, "hold", a.port, T, NO_TROPHIES).ran).toEqual([1]);
  expect(a.pen.inside).toEqual([1]);
  expect(p(a.pen, "shut", a.port, T, NO_TROPHIES).cell).toEqual([1]);
  expect(a.board).toEqual([]);
  // Shut on an empty pen, he does not walk in.
  const b = fakeRoom(penWith({ bars: 8 }), [porter]);
  expect(p(b.pen, "shut", b.port, T, NO_TROPHIES).ran).toEqual([]);
  expect(b.pen.inside).toEqual([]);
  // With anything else loose, or anyone in the pen, he waits.
  const c = fakeRoom(penWith({ bars: ROOMY }), [porter, { nerve: 20, strain: 2 }]);
  expect(p(c.pen, "hold", c.port, T, NO_TROPHIES).ran).toEqual([]);
  const d = fakeRoom(penWith({ bars: ROOMY }), [porter, { nerve: 8, strain: 2, fright: 8 }], [2]);
  p(d.pen, "hold", d.port, T, NO_TROPHIES);
  expect(d.pen.inside).toEqual([2]);
  // He is never frightened: not by a scare, not by the scarecrow, and the pot does not bring him.
  const e = fakeRoom(penWith({ bars: ROOMY, pot: 50 }), [porter, { nerve: 8, strain: 2, fright: 8 }], [2]);
  expect(frighten(e.pen, e.port, 1, 99, T)).toBe(0);
  scarecrow(e.pen, e.port, T);
  expect(e.fright(1)).toBe(0);
  p(e.pen, "hold", e.port, T, NO_TROPHIES);
  expect(e.pen.inside).toEqual([2]);
  expect(e.pen.pot).toBe(50);
}

// ---- the planted copies ------------------------------------------------------------------------------------------

/** A press whose pot stays whole after it brings a thing in. */
const potStaysWhole: PressFn = (pen, door, port, t, r) => {
  const pot = pen.pot;
  const out = press(pen, door, port, t, r);
  pen.pot = pot;
  return out;
};
/** A press whose burst lets things out with their Fright kept (the arm T5 r1 took, the owner's soft lock; LN152). */
const burstKeeps: PressFn = (pen, door, port, t, r) => press(pen, door, port, { ...t, burst: "stays" }, r);
/** A rattle whose Safe things take nothing. */
const safeRattlesNothing: typeof rattle = (pen, port, t, r) => rattle(pen, port, { ...t, rattle: { ...t.rattle, safe: 0 } }, r);
/** A press that locks at a hundred whatever the variant. */
const lockUnderCountUp: PressFn = (pen, door, port, t, r) => press(pen, door, port, { ...t, hundredDays: "as-given" }, r);
/** A rattle that chalks a day for each turn passing. */
const dayForATurn: typeof rattle = (pen, port, t, r) => {
  rattle(pen, port, t, r);
  pen.days += 1;
};
/** A rattle that chalks a day on an empty pen. */
const dayOnAnEmptyPen: typeof rattle = (pen, port, t, r) => {
  if (pen.inside.length === 0) pen.days += 1;
  rattle(pen, port, t, r);
};
/** A press that pushes with strain alone, past the nerve or not. */
const strainAlone: PressFn = (pen, door, port, t, r) => press(pen, door, port, { ...t, panic: "off" }, r);
/** A press that pushes with the whole strain, prize taken or not. */
const prizePushed: PressFn = (pen, door, port, t, r) => press(pen, door, port, { ...t, prize: "pushes" }, r);

// ---- the tests ---------------------------------------------------------------------------------------------------

describe("the press's promises on a fake room (synthesis 19.2)", () => {
  it("promise 3: at the press the loose things at their nerve run, and the pot brings in the rest nearest first, each taking what it was short by", () => promise3(press));
  it("promise 4: the pen holds while its bars meet the push; short, it bursts: bars 0, everything out, riled, at half its nerve", () => promise4(press));
  it("promise 5: a shut door catches a holding pen as one cell, bars 0; a held door costs each thing in it its next move", () => promise5(press));
  it("promise 6: every held thing rattles the bars by its class, a day chalked for each bar taken", () => promise6(rattle));
  it("promise 7: at each turn's start each loose thing takes one Fright for each thing in the pen", () => promise7(scarecrow));
  it("promise 8: a hundred days lock the door whatever the bars; under count-up nothing locks and every ten days are a bar", () => promise8(press));
  it("promise 9: days rise only by bars rattled away, never by a turn passing or on an empty pen; days and the pot last", () => promise9(rattle));
  it("promise 24: Fright past the nerve is panic, pushed with in the pen as long as the thing keeps it; a burst spends it", () => promise24(press));
  it("promise 25: what a thing takes of the prize, it does not push with, until a burst spends it", () => promise25(press));
  it("promise 21 (the press's part): the Porter is never frightened and walks into an empty pen held open with nothing else loose", () => promise21(press));
});

describe("the deliberate breaks (synthesis 19.3), each a planted copy", () => {
  it("break: a pot that stays whole after it brings a thing in, caught by promise 3", () => {
    expect(() => promise3(potStaysWhole)).toThrow();
  });
  it("break: a burst that keeps the Fright of what it lets out (the owner's soft lock), caught by promise 4", () => {
    expect(() => promise4(burstKeeps)).toThrow();
  });
  it("break: a Safe thing that rattles nothing, caught by promise 6", () => {
    expect(() => promise6(safeRattlesNothing)).toThrow();
  });
  it("break: the lock under count-up, caught by promise 8", () => {
    expect(() => promise8(lockUnderCountUp)).toThrow();
  });
  it("break: a day chalked for a turn passing, caught by promise 9", () => {
    expect(() => promise9(dayForATurn)).toThrow();
  });
  it("break: a day chalked by a rattle on an empty pen, caught by promise 9", () => {
    expect(() => promise9(dayOnAnEmptyPen)).toThrow();
  });
  it("break: a thing past its nerve that pushes with its strain alone, caught by promise 24", () => {
    expect(() => promise24(strainAlone)).toThrow();
  });
  it("break: a thing that took the prize and pushes with its whole strain, caught by promise 25", () => {
    expect(() => promise25(prizePushed)).toThrow();
  });
});

describe("the press's other rules", () => {
  it("frighten lowers the nerve left through the port and keeps the rest as panic; a held thing takes nothing", () => {
    const room = fakeRoom(penWith(), [{ nerve: 8, strain: 6, fright: 6 }, { nerve: 8, strain: 6, fright: 8 }], [2]);
    expect(frighten(room.pen, room.port, 1, 5, T)).toBe(5);
    expect(room.thing(1).left).toBe(0);
    expect(room.pen.past).toEqual({ "1": 3 });
    expect(frighten(room.pen, room.port, 1, 2, T)).toBe(2);
    expect(room.pen.past).toEqual({ "1": 5 });
    expect(frighten(room.pen, room.port, 2, 4, T)).toBe(0);
    expect(room.fright(2)).toBe(8);
    // Panic is kept whatever the switch; the push reads it only when it is on.
    const view = room.port.things()[0]!;
    expect(pushOf(room.pen, view, T)).toBe(11);
    expect(pushOf(room.pen, view, { ...T, panic: "off" })).toBe(6);
  });

  it("strain is pushed at the tuning's share of it", () => {
    const room = fakeRoom(penWith(), [{ nerve: 8, strain: 18, fright: 8 }], [1]);
    const view = room.port.things()[0]!;
    expect(pushOf(room.pen, view, { ...T, strainBps: 7500 })).toBe(13);
    expect(pushOf(room.pen, view, { ...T, strainBps: 12500 })).toBe(22);
  });

  it("Shaken is set from each thing's Fright at half its nerve, and set again at the end of the press", () => {
    const room = fakeRoom(penWith({ bars: ROOMY }), [{ nerve: 8, strain: 2, fright: 3 }, { nerve: 8, strain: 2, fright: 4 }, { nerve: 29, strain: 2, fright: 14 }]);
    shakeAll(room.pen, room.port, T);
    expect(room.board.map((x) => x.shaken)).toEqual([false, true, false]);
    frighten(room.pen, room.port, 1, 1, T);
    press(room.pen, "hold", room.port, T, NO_TROPHIES);
    expect(room.thing(1).shaken).toBe(true);
  });

  it("a forced shut shuts whatever the payload, once", () => {
    const room = fakeRoom(penWith({ bars: 12, forcedShut: true }), [{ nerve: 8, strain: 6, fright: 8 }, { nerve: 8, strain: 6, fright: 8 }]);
    const r = press(room.pen, "hold", room.port, T, NO_TROPHIES);
    expect(sorted(r.cell)).toEqual([1, 2]);
    expect(room.pen.forcedShut).toBe(false);
    // A forced shut on a short pen: the pen bursts first.
    const short = fakeRoom(penWith({ bars: 5, forcedShut: true }), [{ nerve: 8, strain: 6, fright: 8 }]);
    expect(press(short.pen, "hold", short.port, T, NO_TROPHIES).burst).toEqual([1]);
  });

  it("each thing that runs in with the chain down frightens every loose thing by the chain for each thing in the pen, and the run is read again", () => {
    // Chain 2. The moth at its nerve runs: the pen holds 1, so the chair takes 2 and reaches its nerve; it runs, and the
    // eyes take 4.
    const room = fakeRoom(penWith({ bars: ROOMY, chain: 2 }), [{ nerve: 8, strain: 2, fright: 8 }, { nerve: 10, strain: 2, fright: 8 }, { nerve: 29, strain: 2, fright: 10 }]);
    const r = press(room.pen, "hold", room.port, T, NO_TROPHIES);
    expect(r.ran).toEqual([1, 2]);
    expect(room.fright(3)).toBe(16);
    // With no chain, the same room sends in the moth alone.
    const plain = fakeRoom(penWith({ bars: ROOMY }), [{ nerve: 8, strain: 2, fright: 8 }, { nerve: 10, strain: 2, fright: 8 }, { nerve: 29, strain: 2, fright: 10 }]);
    expect(press(plain.pen, "hold", plain.port, T, NO_TROPHIES).ran).toEqual([1]);
  });

  it("the run goes in sim.py's order: past its nerve first, most panicked first, then the pot nearest first", () => {
    const room = fakeRoom(penWith({ pot: 3 }), [{ nerve: 8, strain: 2, fright: 8 }, { nerve: 8, strain: 2, fright: 11 }, { nerve: 8, strain: 2, fright: 5 }, { nerve: 8, strain: 2, fright: 7 }]);
    expect(runners(room.pen, room.port.things(), T)).toEqual([{ uid: 2, short: 0 }, { uid: 1, short: 0 }, { uid: 4, short: 1 }]);
    // Round 1's pot counts whole toward every nerve and is not spent.
    expect(runners(room.pen, room.port.things(), { ...T, pot: "stays" }).map((g) => g.uid)).toEqual([2, 1, 4, 3]);
  });

  it("the pot under \"stays\" brings things in whole and keeps its prize; they take nothing", () => {
    const room = fakeRoom(penWith({ bars: ROOMY, pot: 5 }), [{ nerve: 10, strain: 4, fright: 7 }, { nerve: 10, strain: 4, fright: 7 }]);
    const r = press(room.pen, "hold", room.port, { ...T, pot: "stays" }, NO_TROPHIES);
    expect(r.lured).toEqual([{ uid: 1, took: 0 }, { uid: 2, took: 0 }]);
    expect(room.pen.pot).toBe(5);
    expect(room.pen.took).toEqual({});
  });

  it("a burst under \"stays\" leaves things at their nerve and panic; under \"braver\" they fall to a quarter of it; every arm riles", () => {
    const things = [{ nerve: 8, strain: 6, fright: 11 }];
    const stays = fakeRoom(penWith({ bars: 0 }), things, [1]);
    press(stays.pen, "hold", stays.port, { ...T, burst: "stays" }, NO_TROPHIES);
    expect([stays.fright(1), stays.thing(1).riled]).toEqual([11, true]);
    const braver = fakeRoom(penWith({ bars: 0 }), things, [1]);
    press(braver.pen, "hold", braver.port, { ...T, burst: "braver" }, NO_TROPHIES);
    expect([braver.fright(1), braver.thing(1).riled]).toEqual([2, true]);
    // A thing under half its nerve (the Porter, never frightened) keeps its Fright, and is riled.
    const low = fakeRoom(penWith({ bars: 0 }), [{ nerve: 20, strain: 6, porter: true }], [1]);
    expect(press(low.pen, "hold", low.port, T, NO_TROPHIES).burst).toEqual([1]);
    expect([low.fright(1), low.thing(1).riled]).toEqual([0, true]);
  });

  it("a burst out of turn (the Porter's open) is the press's burst: bars 0, everything out, riled, at half its nerve", () => {
    const room = fakeRoom(penWith({ bars: 30, pot: 4 }), [{ nerve: 8, strain: 2, fright: 11 }, { nerve: 10, strain: 2, fright: 10 }, { nerve: 20, strain: 2 }], [1, 2]);
    room.pen.took["2"] = 3;
    expect(burstPen(room.pen, room.port, T)).toEqual([1, 2]);
    expect([room.pen.bars, room.pen.inside, room.pen.took, room.pen.past, room.pen.pot]).toEqual([0, [], {}, {}, 4]);
    expect([room.fright(1), room.fright(2), room.fright(3)]).toEqual([4, 5, 0]);
    // Under the arm T5 r1 took (stays), the same burst kept their Fright, panic and all; under "spent" only the panic goes.
    const stays = fakeRoom(penWith({ bars: 30 }), [{ nerve: 8, strain: 2, fright: 11 }, { nerve: 10, strain: 2, fright: 10 }], [1, 2]);
    burstPen(stays.pen, stays.port, { ...T, burst: "stays" });
    expect([stays.fright(1), stays.fright(2), stays.pen.past]).toEqual([11, 10, { "1": 3 }]);
    const spent = fakeRoom(penWith({ bars: 30 }), [{ nerve: 8, strain: 2, fright: 11 }, { nerve: 10, strain: 2, fright: 10 }], [1, 2]);
    burstPen(spent.pen, spent.port, { ...T, burst: "spent" });
    expect([spent.fright(1), spent.fright(2), spent.pen.past]).toEqual([8, 10, {}]);
    expect(room.board.map((x) => x.riled)).toEqual([true, true, false]);
    expect(room.said("burst")).toEqual([{ ev: "burst", n: 2 }]);
  });

  it("the events of a press: who runs and with what push, the pot's take, the lock, the cell, the held", () => {
    const room = fakeRoom(penWith({ bars: ROOMY, pot: 2 }), [{ nerve: 8, strain: 6, fright: 9 }, { nerve: 8, strain: 6, fright: 6 }]);
    press(room.pen, "hold", room.port, T, NO_TROPHIES);
    expect(room.events).toEqual([
      { ev: "ran", n: 7, foe: 1 }, { ev: "lured", n: 2, foe: 2 }, { ev: "held", n: 1, foe: 1 }, { ev: "held", n: 1, foe: 2 },
    ]);
    const shut = fakeRoom(penWith({ bars: ROOMY, days: 100 }), [{ nerve: 8, strain: 6, fright: 8 }]);
    press(shut.pen, "hold", shut.port, T, NO_TROPHIES);
    // A lock is told once (T5 r3, S19): no `shut` after it; the dare hears `locked` as a shut.
    expect(shut.events).toEqual([{ ev: "ran", n: 6, foe: 1 }, { ev: "locked", n: 1 }]);
    const rat = fakeRoom(penWith({ bars: 5, days: 3 }), [{ nerve: 8, strain: 1, fright: 8, cls: "euclid" }], [1]);
    rattle(rat.pen, rat.port, T, NO_TROPHIES);
    expect(rat.events).toEqual([{ ev: "rattled", n: 2, foe: 1 }, { ev: "chalked", n: 5 }]);
  });

  it("Hold the Door: nothing rattles at the next rattle, and it clears", () => {
    const room = fakeRoom(penWith({ bars: 10, still: true }), [{ nerve: 8, strain: 1, fright: 8, cls: "keter" }], [1]);
    rattle(room.pen, room.port, T, NO_TROPHIES);
    expect([room.pen.bars, room.pen.days, room.pen.still]).toEqual([10, 0, false]);
    rattle(room.pen, room.port, T, NO_TROPHIES);
    expect([room.pen.bars, room.pen.days]).toEqual([6, 4]);
  });

  it("the count-up variant: the rattle cannot take the days' bars", () => {
    const up = { ...T, hundredDays: "count-up" as const };
    const room = fakeRoom(penWith({ bars: 1, days: 30 }), [{ nerve: 8, strain: 3, fright: 8, cls: "keter" }], [1]);
    rattle(room.pen, room.port, up, NO_TROPHIES);
    expect([room.pen.bars, room.pen.days, holdsOf(room.pen, up)]).toEqual([0, 31, 3]);
    expect(press(room.pen, "hold", room.port, up, NO_TROPHIES).held).toEqual([1]);
  });
});

describe("the trophies that change the press (synthesis 7.3)", () => {
  // Regression (looker-rules and the first-timer, T7 r5, 2026-12-12): what walked out kept its Fright, 1 past its nerve
  // here, so it ran back in at the next press: the relapse LN156 took off the burst.
  it("The One with the High Ceiling: a short pen never bursts and cannot be shut; what is in it keeps its move, rattles twice as hard, and walks out back down to half its nerve once the last bar goes", () => {
    const r = rules({ ceiling: true });
    const room = fakeRoom(penWith({ bars: 5 }), [{ nerve: 8, strain: 6, fright: 9, cls: "euclid" }]);
    const first = press(room.pen, "shut", room.port, T, r);
    expect([first.burst, first.cell, first.held, first.short]).toEqual([[], [], [], true]);
    expect([room.pen.inside, room.thing(1).held]).toEqual([[1], false]);
    expect(room.said("short")).toEqual([{ ev: "short", n: 1 }]);
    expect(room.board).toHaveLength(1);
    rattle(room.pen, room.port, T, r);
    expect([room.pen.bars, room.pen.days, room.pen.inside]).toEqual([1, 4, [1]]);
    room.events.length = 0;
    rattle(room.pen, room.port, T, r);
    expect([room.pen.bars, room.pen.days, room.pen.inside]).toEqual([0, 5, []]);
    expect([room.fright(1), room.thing(1).riled]).toEqual([4, false]);
    // The walk-out is told: the narration and the screen hear it (the integrator, 2026-12-10, at unit press's ask).
    expect(room.events).toEqual([{ ev: "rattled", n: 1, foe: 1 }, { ev: "chalked", n: 5 }, { ev: "walked", n: 1 }]);
    // A pen that holds rattles as ever, and shuts.
    const holding = fakeRoom(penWith({ bars: 9 }), [{ nerve: 8, strain: 6, fright: 9, cls: "euclid" }], [1]);
    rattle(holding.pen, holding.port, T, r);
    expect(holding.pen.bars).toBe(7);
    expect(press(holding.pen, "shut", holding.port, T, r).cell).toEqual([1]);
  });

  it("The Old Padlock: the first door shut each fight leaves its bars standing", () => {
    const r = rules({ padlock: true });
    const room = fakeRoom(penWith({ bars: 12 }), [{ nerve: 8, strain: 6, fright: 8 }, { nerve: 8, strain: 6, fright: 0 }]);
    press(room.pen, "shut", room.port, T, r);
    expect([room.pen.bars, room.pen.spent.padlock]).toEqual([12, true]);
    frighten(room.pen, room.port, 2, 8, T);
    press(room.pen, "shut", room.port, T, r);
    expect(room.pen.bars).toBe(0);
    expect(room.pen.cells.map((c) => c.heads)).toEqual([1, 1]);
  });

  it("The Tally Stick: each thing shut in leaves days on the next door by its class", () => {
    const r = rules({ tallyStick: true });
    const room = fakeRoom(penWith({ bars: 20, days: 2 }), [{ nerve: 8, strain: 2, fright: 8, cls: "safe" }, { nerve: 8, strain: 2, fright: 8, cls: "euclid" }]);
    press(room.pen, "shut", room.port, T, r);
    expect(room.pen.cells).toEqual([{ heads: 2, kinds: ["thing1", "thing2"], days: 2 }]);
    expect(room.pen.days).toBe(2 + T.tallyStick.safe + T.tallyStick.euclid);
    expect(room.said("chalked")).toEqual([{ ev: "chalked", n: room.pen.days }]);
  });

  it("Indoor Voice's price: his last card's extra noise lands on every loose thing before the run, so a moth one short runs in; a held thing and the Porter take none", () => {
    const r = rules({ louder: T.indoorLast });
    const room = fakeRoom(penWith({ bars: ROOMY }), [{ nerve: 8, strain: 6, fright: 7 }, { nerve: 8, strain: 6, fright: 8 }, { nerve: 30, strain: 0, porter: true }], [2]);
    const done = press(room.pen, "hold", room.port, T, r);
    expect(done.ran).toEqual([1]);
    expect([room.fright(1), room.fright(2), room.fright(3)]).toEqual([8, 8, 0]);
    // Without it the moth stays loose.
    const quiet = fakeRoom(penWith({ bars: ROOMY }), [{ nerve: 8, strain: 6, fright: 7 }]);
    expect(press(quiet.pen, "hold", quiet.port, T, NO_TROPHIES).ran).toEqual([]);
  });
});
