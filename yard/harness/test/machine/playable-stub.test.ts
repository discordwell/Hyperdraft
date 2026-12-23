// `pnpm yard playable` whole, on the shell's stub: its rules walked, its client built, and a run of it played in a real
// browser. And the browser run on a page whose way on takes no press, which must be caught.

import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { PageRun } from "../../../loops/page-run.ts";
import type { Touched } from "../../../loops/touch-lines.ts";
import type { Playable } from "../../run/playable.ts";

const YARD = resolve(import.meta.dirname, "..", "..", "..");
const dir = testDir("yard-playable-stub-");
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const node = (...args: string[]) => spawnSync(process.execPath, args, { cwd: YARD, encoding: "utf8" });

describe("the shell's stub", () => {
  it("can be played through, with a panel over its page too, and a page whose way on takes no press cannot", () => {
    const out = join(dir, "playable.json");
    const r = node("harness/bin/yard.ts", "playable", "--game", "stub", "--out", out);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const p = JSON.parse(readFileSync(out, "utf8")) as Playable;
    expect([p.findings, p.machine]).toEqual([[], null]);
    expect(p.said).toMatch(/^60 of 60 runs to an end at real health; 12 with it held, the furthest to act 1; its client built as the site builds; a run played in a browser: (won|lost) in \d+ actions/);

    // A panel a game draws over the page it came to is pressed past, as a person would. Regression (2026-12-21): the
    // Beast's heal between acts read as a page with no way on.
    const panel = node("loops/page-run.ts", "--game", "stub", "--plant", "panel");
    expect(panel.status, panel.stdout + panel.stderr).toBe(0);

    const planted = join(dir, "run.json");
    const bad = node("loops/page-run.ts", "--game", "stub", "--plant", "refused-action", "--out", planted);
    expect(bad.status, bad.stdout + bad.stderr).toBe(1);
    expect((JSON.parse(readFileSync(planted, "utf8")) as PageRun).finding).toMatchObject({ kind: expect.stringMatching(/^(stuck|refused)$/), where: expect.stringContaining("the fight page") });

    // Regression (2026-12-22): a turn that could not be ended after UNDO was asked of games with rules of their own alone,
    // and the same fault in a copy of the starter landed without a word.
    const undo = node("loops/page-run.ts", "--game", "stub", "--plant", "undo", "--out", planted);
    expect(undo.status, undo.stdout + undo.stderr).toBe(1);
    expect((JSON.parse(readFileSync(planted, "utf8")) as PageRun).finding).toMatchObject({ kind: "stuck", what: expect.stringContaining("UNDO, END TURN no longer answers to its button or the e key") });

    // Regression (2026-12-23): a page built four minutes before its rules were read played another run than the copy it was
    // held to. The copy died, the page's own run went on, and the game was called unplayable: no ending drawn.
    const other = node("loops/page-run.ts", "--game", "stub", "--plant", "other-run", "--out", planted);
    expect(other.status, other.stdout + other.stderr).toBe(0);
    expect((JSON.parse(readFileSync(planted, "utf8")) as PageRun).logged).toContainEqual(expect.stringContaining("the page plays another run than the rules do"));

    // Regression (2026-12-23): the Beast's Rest threw as it was left, and whole runs at "instant" never drew a page so.
    const left = node("loops/page-run.ts", "--game", "stub", "--plant", "leaving", "--out", planted);
    expect((JSON.parse(readFileSync(planted, "utf8")) as PageRun).logged, left.stdout + left.stderr).toContainEqual(expect.stringContaining("the fight page threw as it was left"));
  }, 900_000);

  // A card whose question the page never answered (2026-12-20), and one that sprang back from the open table with one foe
  // standing (2026-12-16): `yard touch` names each where it is laid in the page.
  it("has each fault that `yard touch` looks for named where it is laid, and the first alone holds", () => {
    const touched = (plant: string): { readonly status: number | null; readonly kinds: readonly string[] } => {
      const out = join(dir, `${plant}.json`);
      const r = node("loops/touch.ts", "--game", "stub", "--plant", plant, "--minutes", "0", "--out", out);
      return { status: r.status, kinds: (JSON.parse(readFileSync(out, "utf8")) as Touched).lines.map((l) => l.kind) };
    };
    const asked = touched("unanswered");
    expect([asked.status, asked.kinds[0]]).toEqual([1, "no-answer"]);
    const ground = touched("ground");
    expect([ground.status, ground.kinds]).toEqual([0, expect.arrayContaining(["ground-dead"])]);
    expect(ground.kinds).not.toContain("no-answer");
  }, 900_000);
});
