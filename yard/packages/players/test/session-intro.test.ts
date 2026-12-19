// A model seat's run opens on the pack's introduction, as the text game's and the shell's do (asks delve A1-text-intro,
// beast T5-text-intro: a seat met "That was the Porter at your door" cold). The HX check found the seat's own driver
// still opening on the first screen after the text game learned it.

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const YARD = join(import.meta.dirname, "../../..");

describe("the seat's new run", () => {
  it("prints the pack's introduction after the run's line and before the first screen", () => {
    const dir = mkdtempSync(join(tmpdir(), "session-intro-"));
    try {
      const r = spawnSync(process.execPath, ["packages/players/bin/session.ts", "new", "--dir", join(dir, "run"), "--seed", "1", "--game", "stub"], { cwd: YARD, encoding: "utf8" });
      const out = r.stdout;
      expect(r.status, r.stderr).toBe(0);
      const intro = out.indexOf("You are the hero, sent down into the dark.");
      expect(intro, out).toBeGreaterThan(out.indexOf("New run: seed 1"));
      expect(out.indexOf("Scaffold Dummy: “Nobody gets past me.”"), out).toBeGreaterThan(intro);
      expect(out.indexOf("Health"), out).toBeGreaterThan(out.indexOf("Nobody gets past me."));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
