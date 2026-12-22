// write-told.ts on the game: the first game's bible says the lines the game says (BUILD-WORDS W12). Until W12, apply.ts
// rewrote the bible's say(...) lines by their text, and a plan line the table cut from one screen while another entry
// kept its words on another took both bible lines out (words build screens-1, 2026-12-09). The bible now takes each
// scene's lines from the game itself, so a line stays wherever the game still shows it.

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { told } from "./told.ts";

const yard = new URL("../../..", import.meta.url).pathname;

describe("the bible's lines on the game", () => {
  it("are the game's: told.ts is what write-told.ts writes from it", () => {
    const r = spawnSync(process.execPath, [join(yard, "games/four-dollars/bible/write-told.ts"), "--check"], { cwd: yard, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
  }, 120_000);

  it("keep Ida's line on Act 2's opening panel, which the table cuts from the blotter's tooltip", () => {
    expect(told["a2.open"]!.lines).toContainEqual({ by: "ida", text: "Keep it, Mr. Sloane. I won't have it in the house." });
  });
});
