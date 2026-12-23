// Every part of the game leaves a piece of its own on her strip. One without a picture was seen as an arm that lay there like somebody's bare legs (2026-12-23).
import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { CARDS } from "../content/cards.ts";
import { paintedOf } from "../look/pieces.ts";

/** Those whose piece is still to be painted. She begins with the last four, and they never come to a seat. */
const WAITS = ["churchOrgan", "dinnerGong", "finger", "halfABridge", "itStuck", "newborn", "somebodysAnchor", "wrongWayUp", "greatArm", "palm", "seam", "sling"];
it("every part of the game has its piece, but for those that are still to be painted", () => {
  expect(Object.keys(CARDS).filter((id) => !existsSync(join(import.meta.dirname, `../look/art/seat-${id}.webp`)) && !WAITS.includes(id))).toEqual([]);
});
it("a machine that is not painted yet has the other one of its people in its place, mirrored, until its own file is there", () => {
  const one = ["machine-court-1-above", "machine-court-1-below"], two = ["machine-court-2-above", "machine-court-2-below"], from = (all: readonly string[], nth: number) => paintedOf("court", nth, (name) => all.includes(name));
  expect(from([], 0)).toBeNull(); expect(from([one[0]!], 0)).toBeNull();
  expect([0, 1, 2].map((n) => from(one, n))).toEqual([{ pictures: one, mirrored: false }, { pictures: one, mirrored: true }, { pictures: one, mirrored: false }]);
  expect(from([...one, ...two], 1)).toEqual({ pictures: two, mirrored: false }); expect(from([...one, two[0]!], 1)).toEqual({ pictures: one, mirrored: true });
});
