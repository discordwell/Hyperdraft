// T0's proof that a new game's pack plays, run for real (scaffold/prove.ts; found 2026-12-19 by the first game started
// after 2026-12-13). The text game began to open a new run on the pack's introduction, a first line with no screen and
// nothing to choose; the proof read it as a screen with no action and stopped, so `pnpm yard new` refused every new
// game with "it stopped before the run ended". new.test.ts gives `yard new` stand-in proofs, so nothing ran this one.

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { provePlays } from "../scaffold/prove.ts";

const YARD = join(import.meta.dirname, "..", "..");

describe("the proof that a new game's pack plays in the text game", () => {
  it("plays a pack that opens on an introduction to the end of its run", async () => {
    // `stub` is the scaffold's pack as `yard new` writes it: the text game's first line is its introduction.
    const first = spawnSync(process.execPath, ["packages/protocol/bin/play.ts", "--game", "stub", "--json", "--seed", "1"], { cwd: YARD, input: "", encoding: "utf8" }).stdout.split("\n")[0]!;
    expect(Object.keys(JSON.parse(first) as object)).toEqual(["intro"]);
    const proof = await provePlays(YARD, "stub");
    expect(proof.evidence).toMatch(/the run ended (won|lost) after \d+ commands/);
    expect(proof.ok).toBe(true);
  }, 120_000);
});
