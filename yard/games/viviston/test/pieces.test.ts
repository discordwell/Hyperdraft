// Every part of the game leaves a piece of its own on her strip. One without a picture was seen as an arm that lay there like somebody's bare legs (2026-12-23).
import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { CARDS } from "../content/cards.ts";

/** Those whose piece is still to be painted. She begins with the last four, and they never come to a seat. */
const WAITS = ["churchOrgan", "dinnerGong", "finger", "halfABridge", "itStuck", "newborn", "somebodysAnchor", "wrongWayUp", "greatArm", "palm", "seam", "sling"];
it("every part of the game has its piece, but for those that are still to be painted", () => {
  expect(Object.keys(CARDS).filter((id) => !existsSync(join(import.meta.dirname, `../look/art/seat-${id}.webp`)) && !WAITS.includes(id))).toEqual([]);
});
