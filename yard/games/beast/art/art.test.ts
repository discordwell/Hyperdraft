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

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import type { Frame } from "../../../packages/shell/gfx/frames.ts";
import { artPaths, catalogFor, loadGame } from "../../../tools/art/catalog.ts";
import type { Job } from "../../../tools/art/jobs.ts";
import { BARE, SAME_BY, hiddenCut, jobsOf, leanMatrix, sceneOf } from "./screens.ts";
import { art } from "./tables.ts";

const STYLE = "gloss";
/** The old things the slice shows (LN19, LN28): each pale, with one strong cold colour, afraid of him but in its attack. */
const OLD = ["beast_counting", "runner", "beast_eyes"] as const;
/** The things the slice's batch painted (the architect's report, unit packet), each in every pose the stage plays. */
const PAINTED = ["beast_hands", "beast_eyes"] as const;
const POSES = ["idle", "attack", "hit", "defeat"] as const;

let jobs: ReadonlyMap<string, Job>;
let waiting: readonly string[];
let content: { readonly enemies: readonly string[]; readonly people: readonly string[]; readonly cards: readonly string[]; readonly relics: readonly string[] };
let rawDir: string;
beforeAll(async () => {
  const m = readManifest("beast");
  const l = await loadGame(m);
  const paths = artPaths(m, STYLE);
  const { cat } = catalogFor(l, STYLE, paths);
  jobs = new Map(cat.jobs.map((j) => [j.key, j]));
  waiting = cat.skipped.filter((s) => s.why !== "").map((s) => `${s.key}: ${s.why}`);
  const c = l.game.content;
  content = { enemies: Object.keys(c.enemies), people: Object.keys(c.people), cards: Object.keys(c.cards), relics: Object.keys(c.relics) };
  rawDir = paths.rawDir;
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
    const p = prompt("char/beast_eyes/attack");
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
    const p = prompt("char/beast_counting/attack");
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
    expect(jobs.get("char/beast_guard/defeat")?.status).toBe("real");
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

// Regression (G1 r2, 2026-12-17): the figure mask stood every figure upright and whole, where the stage leans it about
// its feet as it breathes and the page draws a cage's bars and door over a thing in the open cage. The masks then read
// each figure's edge a few px off it, on the floor or on the bars: 9 of the 88 art.outline faults of G1 r1 were the
// mask's alone (a fallen body 3 to 4 px off at its arm; the moth in the cage on its bars).
describe("the figure masks the screens tool draws", () => {
  const at = (m: readonly number[], x: number, y: number): readonly [number, number] => [m[0]! * x + m[2]! * y, m[1]! * x + m[3]! * y];

  it("leans and turns a figure about its feet as the stage draws it", () => {
    // Upright: the picture stands in its box.
    expect(at(leanMatrix(0, 0), 10, -100)).toEqual([10, -100]);
    // A lean of 0.04 puts the head of a figure 100 px tall 4 px over toward the lean, its feet where they were.
    const [x, y] = at(leanMatrix(0.04, 0), 0, -100);
    expect(x).toBeCloseTo(100 * Math.sin(0.04), 6);
    expect(y).toBeCloseTo(-100 * Math.cos(0.04), 6);
    expect(at(leanMatrix(0.04, 0), 0, 0)).toEqual([0, 0]);
    // A turn of a quarter lays it on its side.
    const [tx, ty] = at(leanMatrix(0, Math.PI / 2), 0, -100);
    expect(tx).toBeCloseTo(100, 6);
    expect(ty).toBeCloseTo(0, 6);
  });

  it("cuts from a figure what the page draws over the stage, and keeps what the stage shows through", () => {
    // Four figure pixels and one of the ground: the stage shows through, a bar covers, a bar a shade off covers, a
    // see-through foot over the figure shows it, and the ground stays out of the mask.
    const px = (...rgb: number[][]): Uint8ClampedArray => new Uint8ClampedArray(rgb.flatMap((c) => [...c, 255]));
    const mask = new Uint8ClampedArray([255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 0]);
    const photo = px([200, 180, 90], [120, 130, 128], [120, 130, 128], [70, 90, 80], [136, 160, 200]);
    const bare = px([0, 255, 0], [120, 130, 128], [123, 128, 131], [20, 220, 40], [0, 255, 0]);
    hiddenCut(mask, photo, bare, SAME_BY);
    expect([3, 7, 11, 15, 19].map((i) => mask[i])).toEqual([255, 0, 0, 255, 0]);
  });

  it("photographs the bare page on a colour no ink of the gloss comes near", () => {
    // Every colour of the client lives in its skin (client/skin.tsx, the colour lint).
    const inks = [...new Set(readFileSync(join(import.meta.dirname, "../client/skin.tsx"), "utf8").match(/#[0-9A-Fa-f]{6}\b/g) ?? [])];
    expect(inks.length).toBeGreaterThan(20);
    const rgb = (hex: string): readonly number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const bare = rgb(BARE);
    for (const ink of inks) expect(rgb(ink).reduce((a, v, i) => a + Math.abs(v - bare[i]!), 0), ink).toBeGreaterThan(10 * SAME_BY);
  });
});

// Regression (G1, 2026-12-17): the raw folder lagged the kept finals, which the pinned build d6710594b made. It held
// older raws of the Counting Man's and the Thing from the Bottom's attacks and none of the drain hands, the thousand
// eyes or the guard's cage, so `pnpm art:finals --game beast` rewrote the two attacks to their pre-LN165 paintings and
// dropped two things from the manifest. Every kept figure's final must come back from its raw through the tool.
//
// The art run's raws are checked out in the graphics lane alone (harness/run/lanes.ts); a rules lane holds the finals
// and no raw folder, so there these two have nothing to read and are skipped. A1's end failed on them (2026-12-17).
describe("the raw folder makes the kept finals (G1)", () => {
  it("every figure pose kept as a final has its raw beside it, so art:finals remakes it", ({ skip }) => {
    if (!existsSync(rawDir)) skip();
    const kept = [...jobs.values()].filter((j) => j.key.startsWith("char/") && j.status === "real");
    expect(kept.length).toBeGreaterThan(40);
    expect(kept.filter((j) => !existsSync(join(rawDir, j.file))).map((j) => j.file)).toEqual([]);
  });

  it("each drawn scale names the raw it was measured on, and that raw is the one on disk", ({ skip }) => {
    if (!existsSync(rawDir)) skip();
    for (const [key, d] of Object.entries(art.finals?.drawnScale?.[STYLE] ?? {})) {
      const raw = join(rawDir, `${key.replaceAll("/", ".")}.png`);
      expect(existsSync(raw), key).toBe(true);
      expect(createHash("sha256").update(readFileSync(raw)).digest("hex").startsWith(d.raw), key).toBe(true);
    }
  });
});

// G1 (2026-12-17): the art tables name every enemy, person, card and trophy of the pool by its content id, each with
// words, so the catalog and the 3D redo's handoff (LN193) have a picture to ask for of each, and nothing waits for words.
describe("the tables cover the pool by its own ids (G1)", () => {
  it("every enemy of content is a cast row in each pose the plan paints, and each person a face", () => {
    for (const id of content.enemies) expect(art.cast?.[id], id).toBeDefined();
    for (const id of content.people) expect(art.people?.[id], id).toBeDefined();
    expect(jobs.get("char/beast_counting/contact")).toBeDefined();
  });

  it("every card and trophy of content has a job with words, and nothing waits for words", () => {
    for (const id of content.cards) expect(jobs.get(`card/${id}`), id).toBeDefined();
    for (const id of content.relics) expect(jobs.get(`relic/${id}`), id).toBeDefined();
    expect(waiting.filter((w) => !w.includes("drawn in code"))).toEqual([]);
  });
});
