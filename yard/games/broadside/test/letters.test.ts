// Larger letters (play/grid/board/letters.js): the page's own sheets keep their px, and each size in them follows the player's by the shell's rule.
// At Normal every one is what it was. (The owner, 2026-12-24.)

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { lettered } from "../play/grid/board/letters.js";

const BOARD = join(import.meta.dirname, "../play/grid/board");

it("no size in the page's sheets stays behind", () => {
  for (const file of readdirSync(BOARD).filter((f) => f.endsWith(".css")))
    for (const [, is = ""] of lettered(readFileSync(join(BOARD, file), "utf8")).matchAll(/(?<=[{;]\s*)font(?:-size)?\s*:([^;{}]*)/g))
      expect(/--text-more/.test(is) || !/\dpx|\dv[wh]|var\(/.test(is), `${file}: ${is}`).toBe(true);
});
