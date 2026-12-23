// Every part of the game leaves a piece of its own on her strip. One without a picture was seen as an arm that lay there like somebody's bare legs (2026-12-23).
import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { CARDS } from "../content/cards.ts";
import { machineIn } from "../look/pieces.ts";

/** Those whose piece is still to be painted. She begins with the last four, and they never come to a seat. */
const WAITS = ["churchOrgan", "dinnerGong", "finger", "halfABridge", "itStuck", "newborn", "somebodysAnchor", "wrongWayUp", "greatArm", "palm", "seam", "sling"];
it("every part of the game has its piece, but for those that are still to be painted", () => {
  expect(Object.keys(CARDS).filter((id) => !existsSync(join(import.meta.dirname, `../look/art/seat-${id}.webp`)) && !WAITS.includes(id))).toEqual([]);
});
it("two bays of one people have its two machines, a third has the first one mirrored, and all of them are painted", () => {
  for (const whose of ["melk", "bitaxi", "court", "own"] as const) {
    const all = [0, 1, 2, 3].map((nth) => machineIn(whose, nth)); expect(new Set(all.map((m) => `${m.above} ${m.mirrored}`)).size).toBe(4);
    expect(all.map((m) => [m.above.at(-7), m.mirrored])).toEqual([["1", false], ["2", false], ["1", true], ["2", true]]);
    for (const { above, below } of all) for (const name of [above, below]) expect(existsSync(join(import.meta.dirname, `../look/art/${name}.webp`)), name).toBe(true);
  }
});
