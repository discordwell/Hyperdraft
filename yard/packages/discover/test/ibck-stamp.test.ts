// The independent check of harness unit IB, item 3 (yard/notes/harness-IB-check.md): what a chunk's key rests
// on, read on a live game of the checker's choosing (delve's pack, which the slowest gate measures):
// - a file of another game changed leaves delve's chunks to be read; delve's own engine changed sends them cold;
// - a status retuned sends them cold (a defect the check found: the statuses stand beside the content, in the pack's
//   own folder, and no key read them).

import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { censusCodeFiles, censusCodeStamp } from "../src/index.ts";
import { chunkSalt } from "../bin/budgeted.ts";

const YARD = fileURLToPath(new URL("../../..", import.meta.url)).replace(/\/$/, "");
const delve = { pack: join(YARD, "games/delve/content/index.ts"), specs: [{ bot: "p4", policy: "games/delve/players/run-policy.json" }] };
const disk = (p: string): string => readFileSync(p, "utf8");
/** The disk with a line of code a run executes added to `file`. */
const bump = (file: string) => (p: string): string => (p.endsWith(file) ? `${disk(p)}\nexport const ibckProbe = [1, 2].map((x) => x + 1);\n` : disk(p));

describe("the checker's read of what a chunk rests on", () => {
  // Bug 2026-12-15: every kept result of a game was lost to a change in another game.
  it("reads no other game's file, and keeps delve's chunks when another game's cards change", () => {
    const files = censusCodeFiles(YARD, delve).map((f) => relative(YARD, f));
    expect(files.filter((f) => f.startsWith("games/") && !f.startsWith("games/delve/"))).toEqual([]);
    const was = censusCodeStamp(YARD, delve);
    expect(censusCodeStamp(YARD, delve, bump("games/beast/mechanics/cage/cards.ts"))).toBe(was);
    expect(censusCodeStamp(YARD, delve, bump("games/last-train/mechanics/train/tuning.ts"))).toBe(was);
  });

  it("sends delve's chunks cold when its own engine changes", () => {
    const was = censusCodeStamp(YARD, delve);
    expect(censusCodeStamp(YARD, delve, bump("games/delve/mechanics/course/tuning.ts"))).not.toBe(was);
    expect(censusCodeStamp(YARD, delve, bump("games/delve/mechanics/noise/tuning.ts"))).not.toBe(was);
  });

  // Bug 2026-12-15: a kept result stood though a status had been retuned.
  it("sends a game's chunks cold when a status is retuned", () => {
    const ref = { module: join(YARD, "harness/scaffold/content/index.ts"), export: "game" };
    const rise = { id: "ibck_rise", behaviour: "hitBonus", ticks: "never", name: "Rise", note: "Rise: a planted status" };
    const a = { ...scaffold, statuses: [rise] } as unknown as Game;
    const b = { ...scaffold, statuses: [{ ...rise, ticks: "turn" }] } as unknown as Game;
    const specs = [{ bot: "greedy" }];
    expect(chunkSalt("growth", YARD, ref, specs, a)).not.toBe(chunkSalt("growth", YARD, ref, specs, b));
    // The same table, the same salt; a game with none (core's classic four, which the code stamp reads) keeps the salt it had.
    expect(chunkSalt("growth", YARD, ref, specs, { ...a })).toBe(chunkSalt("growth", YARD, ref, specs, a));
    expect(chunkSalt("growth", YARD, ref, specs, { ...scaffold, statuses: undefined } as unknown as Game)).toBe(`growth|${censusCodeStamp(YARD, { pack: ref.module, specs })}`);
  });
});
