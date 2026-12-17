// What beast's image prompts promise the painter, read from the jobs the catalog builds for the kept style, gloss
// (tools/art/catalog.ts, through the game's manifest), and the slice's batch kept as finals (T7, the packet unit,
// 2026-12-11).
//
// LN28: an old thing's attack is painted as its worst, and dreadful, while its idle and its hit stay afraid of him. The
// style stage's colour lines told the painter "it is frightened" in every pose, the attack's too, so both attacks came
// back afraid. The first test fails on those words.
//
// And which of the client's frames the screens tool composes (screens.ts `jobsOf`; T7 r10, the screens unit).
//
// Run: node_modules/.bin/vitest run --config games/beast/art/vitest.config.ts (from yard/; `pnpm game --game beast`
// runs it too, loops/steps.ts gameTableSteps).

import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import type { Frame } from "../../../packages/shell/gfx/frames.ts";
import { artPaths, catalogFor, loadGame } from "../../../tools/art/catalog.ts";
import type { Job } from "../../../tools/art/jobs.ts";
import { jobsOf, sceneOf } from "./screens.ts";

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
// section 5: "its attack opens every eye at once"), and the Counting Man with the idle's round startled eyes; then (T7 r2,
// 2026-12-11) both repaints read sleepy.
describe("an old thing's attack shows its worst face (LN28)", () => {
  // T7 r2's lookers (2026-12-11): the repaint's lids still came down over half of every eye and read sleepy: the lid is
  // folded back, each eye wide round a pinpoint, the glare an angry brow.
  it("the thousand eyes opens every eye wide round a pinpoint, its lid folded back, an angry brow above, never half-lidded", () => {
    const p = prompt("char/thousand_eyes/attack");
    expect(p).toMatch(/snapped wide open at once/);
    expect(p).toMatch(/lid folded right back out of sight/);
    expect(p).toMatch(/pinpoint pupil/);
    expect(p).toMatch(/angry eyebrow/);
    expect(p).toMatch(/No eye is shut, drooping, sleepy or half-lidded/);
    expect(p).not.toMatch(/covering only the top quarter/);
  });
  // LN165 (the maintainer, 2026-12-12): seven repaints of his face read cross, afraid, blank or sleepy (T7 r1 to r6), so
  // his dread is made without the face: his pose, his size in the frame and the light, his count shown.
  it("the Counting Man's attack is dreadful by its pose, its height and its light, its face lost in shade, its count on its fingers", () => {
    const p = prompt("char/boss_1/attack");
    expect(p).toMatch(/not in its face/);
    expect(p).toMatch(/risen up to its full great height, much taller than in the reference/);
    expect(p).toMatch(/leans right over toward screen-left/);
    expect(p).toMatch(/lit from behind/);
    expect(p).toMatch(/Its face is lost in that shade/);
    expect(p).toMatch(/fingers held up, counting/);
    expect(p).not.toMatch(/knotted down hard into a deep, sharp V/);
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

// The screens tool composes the frames the client tags (client/shape.tsx `composeTag`, `sceneTag`) and no other, since
// the gate measures whatever the folders hold.
describe("the frames the screens tool composes", () => {
  const frame = (id: string, ...tags: string[]): Frame => ({ id, tags, save: null });
  const frames = [frame("fight-1", "page:fight"), frame("cells", "page:fight", "compose:cells"), frame("intro-1", "intro", "intro-screen:0", "scene:intro-1"), frame("row-scene", "page:map", "scene:0")];

  it("a compose: frame is a screen and a scene: frame a scene, each under its name", () => {
    expect(jobsOf(frames, [], [], null).map((j) => `${j.kind} ${j.name} ${j.frame.id}`)).toEqual(["screen cells cells", "scene intro-1 intro-1"]);
  });

  it("the template's own scene:<n> (a row scene's place) is no scene to compose", () => {
    expect(sceneOf(frame("row-scene", "scene:0"))).toBeNull();
    expect(sceneOf(frame("close", "scene:12", "scene:act1-close"))).toBe("act1-close");
  });

  it("two frames under one name are refused, and a proof picks by tag, as scenes only when asked", () => {
    expect(() => jobsOf([...frames, frame("cells-2", "compose:cells")], [], [], null)).toThrow(/one frame a name/);
    expect(jobsOf(frames, ["page:fight"], [], 1).map((j) => `${j.kind} ${j.name}`)).toEqual(["screen fight-1"]);
    expect(jobsOf(frames, ["intro"], [], null, true).map((j) => j.kind)).toEqual(["scene"]);
  });
});
