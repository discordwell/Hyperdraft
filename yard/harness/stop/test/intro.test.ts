// The owner's first play of a new game is the slice (T7), and its intro is two or three pictured screens. A picture
// not made yet may be drawn there as its stand-in; the stop page names each (HO, 2026-12-10). Read from the recorded
// frames of the stub, whose intro is three screens, planted with the second drawn as its stand-in.

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { plantRoot } from "../../plants/screen/base.ts";
import { introScreenFrames } from "../../plants/screen/intro-base.ts";
import type { Ctx } from "../../checks/types.ts";
import { writeStopPage } from "../write.ts";
import { type FixtureRun, HARNESS, hoursLater, runAtStop } from "./fixture.ts";

const made: FixtureRun[] = [];
const roots: string[] = [];
afterEach(() => {
  made.splice(0).forEach((f) => f.remove());
  roots.splice(0).forEach((r) => rmSync(r, { recursive: true, force: true }));
});

/** The stub's recorded frames: its intro of three screens, those in `standIn` (from 0) drawn as their stand-ins. */
function frames(standIn: readonly number[]): string {
  const root = mkdtempSync(join(tmpdir(), "yard-ho-intro-"));
  roots.push(root);
  const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 }, workers: 1, plant: null };
  return plantRoot(ctx, "intro", introScreenFrames(standIn)).root;
}

async function play(facts: string): Promise<string> {
  const f = runAtStop(1, { game: "stub" });
  made.push(f);
  const html = readFileSync((await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS, facts })).file, "utf8");
  const a = html.indexOf('<section id="play">');
  return html.slice(a, html.indexOf("</section>", a));
}

describe("the slice's intro on the theme page", () => {
  it("names each screen drawn as its stand-in, with its picture", async () => {
    expect(await play(frames([1]))).toContain("The intro's 3 screens draw one picture not made yet as a stand-in: screen 2 (panel/town).");
  });

  it("says when every screen is drawn with the game's own picture", async () => {
    expect(await play(frames([]))).toContain("The intro's 3 screens are drawn with the game's own pictures.");
  });
});
