// What is wrong in the record of a run played whole in the page (whole-record.ts).

import { expect, it } from "vitest";
import type { WholeRun } from "./whole-record.ts";
import { firstDifference, plantCaught, runFaults } from "./whole-record.ts";

const sound: WholeRun = { difficulty: "regular", size: "1440x900", seed: 1, result: "won", actions: 40, pages: ["intro", "fight", "ending"], acts: { reached: 1, of: 1 }, diverged: null, gestures: { click: 40 }, replay: { lines: 42, hash: "a1", want: "a1", refused: null }, error: null, ms: 1 };

it("a run that stopped, that ended too soon, that the page showed otherwise or that cannot be played again is named", () => {
  const kinds = (over: Partial<WholeRun>, held?: number) => runFaults({ ...sound, ...over }, held).map((f) => f.kind), lost = (reached: number): Partial<WholeRun> => ({ result: "lost", acts: { reached, of: 3 } });
  expect(kinds({})).toEqual([]);
  expect([kinds({ result: null, replay: null }), kinds({ diverged: { at: 7, after: "fire", kind: "number", path: "hp", page: 31, engine: 30 } }), kinds({ replay: { ...sound.replay!, refused: "another state" } }), kinds(lost(3))]).toEqual([["run"], ["diverged"], ["replay"], ["acts"]]);
  // Held to the first act alone, a run may be lost in a later one.
  expect([kinds(lost(1), 1), kinds(lost(2), 1)]).toEqual([["acts"], []]);
  const planted = (hash: string) => plantCaught({ plant: "dropped-action", what: "", run: { ...sound, replay: { ...sound.replay!, hash } } });
  expect([planted("b2"), planted("a1")]).toEqual([true, false]);
});

it("the first thing that two states say differently is told by its place", () => {
  expect(firstDifference({ a: 1, b: { c: [1, 2, 3] } }, { a: 1, b: { c: [1, 5, 3] } })).toEqual({ path: "b.c[1]", page: 2, engine: 5 });
  expect(firstDifference({ a: 1 }, { a: 1, b: 2 })).toEqual({ path: "b", page: undefined, engine: 2 });
  expect(firstDifference({ a: [{ x: null }] }, { a: [{ x: null }] })).toBeNull();
});
