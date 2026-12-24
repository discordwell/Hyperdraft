// What is wrong in a whole run's record (whole-record.ts): the first difference between two values, the faults of a run,
// and a planted fault told caught or not.

import { describe, expect, it } from "vitest";
import type { WholePlant, WholeRun } from "./whole-record.ts";
import { firstDifference, heldText, plantCaught, runFaults } from "./whole-record.ts";

const sound = (): WholeRun => ({ difficulty: "regular", size: "1440x900", seed: 1, result: "won", actions: 40, pages: ["intro", "fight", "ending"], acts: { reached: 1, of: 1 }, diverged: null, gestures: { click: 40 }, replay: { lines: 42, hash: "a1", want: "a1", refused: null }, error: null, ms: 1 });

describe("the first difference", () => {
  it("names the path and both values, by key, by index and by length", () => {
    expect(firstDifference({ a: 1, b: { c: [1, 2, 3] } }, { a: 1, b: { c: [1, 5, 3] } })).toEqual({ path: "b.c[1]", page: 2, engine: 5 });
    expect(firstDifference([1, 2], [1, 2, 3])).toEqual({ path: ".length", page: 2, engine: 3 });
    expect(firstDifference({ a: 1 }, { a: 1, b: 2 })).toEqual({ path: "b", page: undefined, engine: 2 });
    expect(firstDifference({ a: [{ x: null }] }, { a: [{ x: null }] })).toBeNull();
    expect(firstDifference(3, "3")).toEqual({ path: "(the whole value)", page: 3, engine: "3" });
  });
});

describe("a run's faults", () => {

  it("finds none on a real run, and names each kind of fault", () => {
    expect(runFaults(sound())).toEqual([]);
    expect(runFaults({ ...sound(), result: null, replay: null }).map((f) => f.kind)).toEqual(["run"]);
    expect(runFaults({ ...sound(), acts: { reached: 1, of: 3 } }).map((f) => f.kind)).toEqual(["acts"]);
    expect(runFaults({ ...sound(), replay: { ...sound().replay!, refused: "the state after it differs from the one recorded" } }).map((f) => f.kind)).toEqual(["replay"]);
    const d = runFaults({ ...sound(), diverged: { at: 7, after: "fire", kind: "number", path: "hp", page: 31, engine: 30 } });
    expect(d.map((f) => f.kind)).toEqual(["diverged"]);
    expect(d[0]!.text).toMatch(/after action 7 \(fire\), the page shows hp as 31 and the engine holds 30/);
  });

  it("holds a run to the acts it is held to: a death inside them is a fault, one in a later act is not", () => {
    const lost = (reached: number): WholeRun => ({ ...sound(), result: "lost", acts: { reached, of: 3 } });
    expect(runFaults(lost(1), 1).map((f) => f.kind)).toEqual(["acts"]);
    expect(runFaults(lost(1), 1)[0]!.text).toMatch(/stopped in act 1 of 3 \(lost\), inside the acts it is held to \(act 1\)/);
    expect(runFaults(lost(2), 1)).toEqual([]);
    expect(heldText(lost(2), 1)).toBe("held act 1 of 3; played through act 2, and died in act 2; not reached act 3");
    // Held to every act, as a record with no bound is: a death in the last act did not finish it.
    expect(runFaults(lost(3)).map((f) => f.kind)).toEqual(["acts"]);
    expect(runFaults({ ...sound(), acts: { reached: 3, of: 3 } })).toEqual([]);
  });

  it("tells a caught plant from one the test was blind to", () => {
    const dropped = (replay: WholeRun["replay"]): WholePlant => ({ plant: "dropped-action", what: "", run: { ...sound(), replay } });
    expect(plantCaught(dropped({ ...sound().replay!, hash: "b2" }))).toBe(true);
    expect(plantCaught(dropped(sound().replay))).toBe(false);
  });
});
