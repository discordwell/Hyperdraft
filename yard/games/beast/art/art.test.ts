// What beast's image prompts promise the painter, read from the jobs the catalog builds for the kept style, gloss
// (tools/art/catalog.ts, through the game's manifest), and the slice's batch kept as finals (T7, the packet unit,
// 2026-12-11).
//
// LN28: an old thing's attack is painted as its worst, and dreadful, while its idle and its hit stay afraid of him. The
// style stage's colour lines told the painter "it is frightened" in every pose, the attack's too, so both attacks came
// back afraid. The first test fails on those words.
//
// Run: node_modules/.bin/vitest run --config games/beast/art/vitest.config.ts (from yard/; `pnpm game --game beast`
// runs it too, loops/steps.ts gameTableSteps).

import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { artPaths, catalogFor, loadGame } from "../../../tools/art/catalog.ts";
import type { Job } from "../../../tools/art/jobs.ts";

const STYLE = "gloss";
/** The old things the slice shows (LN19, LN28): each pale, with one strong cold colour, afraid of him but in its attack. */
const OLD = ["boss_1", "runner", "thousand_eyes"] as const;
/** The things the slice's batch painted (the architect's report, unit packet), each in every pose the stage plays. */
const PAINTED = ["drain_hands", "thousand_eyes"] as const;
const POSES = ["idle", "attack", "hit", "defeat"] as const;

let jobs: ReadonlyMap<string, Job>;
beforeAll(async () => {
  const m = readManifest("beast");
  const { cat } = catalogFor(await loadGame(m), STYLE, artPaths(m, STYLE));
  jobs = new Map(cat.jobs.map((j) => [j.key, j]));
});

const prompt = (key: string): string => {
  const j = jobs.get(key);
  if (j === undefined) throw new Error(`the catalog has no job ${key}`);
  return j.prompt;
};
/**
 * The prompt's sentences that tell the painter the figure is afraid in this pose: not one said of "every other pose", and
 * not one that says it is not afraid.
 */
const afraidNow = (p: string): readonly string[] =>
  p
    .split(/(?<=[.;:])\s+/)
    .filter((s) => /\b(frightened|afraid|terror|dismayed)\b/i.test(s) && !/^In every other pose\b/.test(s) && !/\bnot (afraid|frightened)\b/i.test(s));

describe("an old thing's attack is its worst (LN28)", () => {
  it.each(OLD)("%s: the attack's prompt says no fear, and never tells the painter it is frightened in that pose", (id) => {
    const p = prompt(`char/${id}/attack`);
    expect(p).toMatch(/no fear/);
    expect(afraidNow(p)).toEqual([]);
  });

  it.each(OLD)("%s: the idle's and the hit's prompts still say it is frightened of him", (id) => {
    for (const pose of ["idle", "hit"] as const) expect(prompt(`char/${id}/${pose}`), `${id} ${pose}`).toMatch(/frightened of him/);
  });
});

// Regression (T7 r1 p1's looker-rules, 2026-12-11): the thousand eyes attacked with every lid down, as in its idle (packet
// section 5: "its attack opens every eye at once"), and the Counting Man with the idle's round startled eyes.
describe("an old thing's attack shows its worst face (LN28)", () => {
  it("the thousand eyes opens every eye, its white and iris shown, never shut or half-shut", () => {
    const p = prompt("char/thousand_eyes/attack");
    expect(p).toMatch(/snapped wide open at once/);
    expect(p).toMatch(/the white shows big and plain, with a small emerald iris/);
    expect(p).toMatch(/never shut, never half-shut/);
    expect(p).not.toMatch(/narrow, hard glare/);
  });
  it("the Counting Man's eyes are hard slits and his mouth a flat slot, never round and startled", () => {
    const p = prompt("char/boss_1/attack");
    expect(p).toMatch(/narrowed to two thin, hard, flat slits/);
    expect(p).toMatch(/No round eyes and no round 'o' mouth/);
  });
});

describe("the slice's batch (T7)", () => {
  it.each(PAINTED)("%s is painted in every pose the stage plays, each kept as a final", (id) => {
    for (const pose of POSES) expect(jobs.get(`char/${id}/${pose}`)?.status, `${id} ${pose}`).toBe("real");
  });

  it("the Night Guard, drawn as the office guard, has his cage; the intro's second picture is kept", () => {
    expect(jobs.get("char/office_guard/defeat")?.status).toBe("real");
    expect(jobs.get("panel/intro_2")?.status).toBe("real");
  });
});
