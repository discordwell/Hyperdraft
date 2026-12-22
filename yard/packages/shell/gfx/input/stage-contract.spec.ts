// The stage's contract (game.ts `Theatre`; the 3D stage built outside a game's round reaches its slice on it), held on
// the stage the served game draws, its own where it has one, else the 2D stage:
//
//   - a replay draws the same: from the first fight frame's save, its first card play (else its turn's end) is pressed
//     on a held clock and played a frame at a time to its rest; done twice, every figure stands at the same place, in
//     the same pose, on every frame, and its picture (taken every few frames) is the same, pixel for pixel but for the
//     browser's rounding (`ROUNDING`): a stage of the game's own is held by what it draws, not only by what its probe says;
//   - no figure moves without a beat: on that recording a figure moves only after a cue that names it, or one after
//     which the scene stands anew (an arrival, a fall, a cut), and nothing moves once the page rests, by its probe and
//     its picture;
//   - the 2D stage draws in its place: with no WebGL2 in the window and on a page opened with `?nowebgl`, the same
//     fight stands every figure of its scene, and no 3D canvas is drawn.
//
// A game's page may open other stages by its address, as its hooks name them (`stageTheatres`, `stagePlant`): the
// frame's fixture draws its fight on a 3D stage of boxes made with the shell's cinema route, so the route a game's own
// stage takes is held on every run of the suite, and names a plant the spec must catch. The readings are gfx/stage-contract.ts's, whose plants are its
// unit tests (gfx/test/stage-contract.test.ts). It runs in `pnpm gfx:input`, the step every stage end of a game with a
// client runs (harness/jobs/head.ts).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks, StageProbe } from "../../src/page.ts";
import type { StageFallbackRead, StageFrame, StageTrack } from "../stage-contract.ts";
import { REST_FRAMES, fallbackFaults, replayDiffers, unbeatenMoves } from "../stage-contract.ts";

type Win = { __yard: ShellHooks };

const GAME = process.env["YARD_GAME"] ?? "";
test.skip(GAME === "", "no game is served: the contract page has no fight to replay");

const SIZE = { w: 1440, h: 900 } as const;
/** The held clock's step, and the most frames a replay is followed for. */
const STEP_MS = 20;
const MAX_FRAMES = 600;
/** Every how many frames the stage's picture is taken. */
const SHOT_EVERY = 8;

async function open(page: Page, query: string): Promise<void> {
  await page.setViewportSize({ width: SIZE.w, height: SIZE.h });
  await page.goto(`index.html?hooks=1&frozen=1&motion=light${query}`);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/** The first fight frame's save and id, as rest.spec.ts takes them. */
async function fightFrame(page: Page): Promise<{ readonly id: string; readonly save: unknown }> {
  const f = await page.evaluate(() => (window as unknown as Win).__yard.frames().find((x) => x.save !== null && x.tags.includes("page:fight") && !x.tags.some((t) => /^(moment|drawer|intro|names|rest|scene)/.test(t))) ?? null);
  expect(f, "a fight frame").not.toBeNull();
  return { id: f!.id, save: f!.save };
}

const drawnBy = (page: Page): Promise<"theatre" | "2d"> => page.evaluate(() => (document.querySelector("canvas[data-cinema]") === null ? "2d" : "theatre"));

/** One held step of the clock, and the stage as it stands after it. */
const stepOnce = (page: Page): Promise<StageFrame> =>
  page.evaluate(async (step) => {
    const y = (window as unknown as Win).__yard;
    await y.clock.advance(step);
    const p: StageProbe | null = y.stage();
    return { figures: (p?.figures ?? []).map((f) => ({ id: f.id, pose: f.pose, x: f.x, y: f.y, alpha: f.alpha, box: f.box })), cues: y.cues().length, busy: !y.idle() || p?.moving === true };
  }, STEP_MS);

/** The stage's picture: what a stage of the game's own draws is held by its pixels, not only by what it says it drew. */
const shot = (page: Page): Promise<Buffer> => page.locator("[data-region=stage]").first().screenshot({ animations: "allow" });

type Replayed = { readonly key: string; readonly frames: StageFrame[]; readonly shots: Buffer[]; readonly rest: readonly [Buffer, Buffer] | null; readonly why?: string };

/**
 * The save loaded, `key` pressed (the first card play when null) and its replay followed a held step at a time to rest,
 * its picture taken every `SHOT_EVERY` frames, and twice at rest `REST_FRAMES` frames apart.
 */
async function replay(page: Page, save: unknown, key: string | null): Promise<Replayed> {
  await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  // A card play where the frame has one, else its last action (the turn's end), as rest.spec.ts takes them.
  const pressed = key ?? (await page.evaluate(() => {
    const legal = (window as unknown as Win).__yard.legal();
    return (legal.find((l) => l.key.startsWith("play")) ?? legal.at(-1))?.key ?? null;
  }));
  expect(pressed, "an action to take in the fight frame").not.toBeNull();
  const r = await page.evaluate((k) => (window as unknown as Win).__yard.press(k), pressed!);
  expect(r, `pressing ${pressed}`).toEqual({ ok: true });
  const frames: StageFrame[] = [];
  const shots: Buffer[] = [];
  let still = 0;
  for (let i = 0; i < MAX_FRAMES && still < REST_FRAMES; i++) {
    const f = await stepOnce(page);
    frames.push(f);
    if (i % SHOT_EVERY === 0) shots.push(await shot(page));
    still = f.busy ? 0 : still + 1;
  }
  if (still < REST_FRAMES) {
    const why = await page.evaluate(() => {
      const y = (window as unknown as Win).__yard;
      return `idle ${y.idle()}, the stage moving ${y.stage()?.moving ?? "no stage"}, page ${document.body.getAttribute("data-page-kind")}, busy ${document.body.getAttribute("data-busy")}`;
    });
    return { key: pressed!, frames, shots, rest: null, why };
  }
  const a = await shot(page);
  for (let i = 0; i < REST_FRAMES; i++) frames.push(await stepOnce(page));
  return { key: pressed!, frames, shots, rest: [a, await shot(page)] };
}

/**
 * How far a channel of a pixel, of 255, may stand from itself in two pictures of one thing: the browser rounds what it
 * blends anew. Regression (2026-12-22): a game's first replay after the page opened had 52 to 64 pixels of its piles'
 * cards off by 2 at most, on every frame, and every later replay was one with the next.
 */
const ROUNDING = 3;

/** The most any channel of any pixel differs between two pictures, read on the page; 256 where they are not one size. */
const farApart = (page: Page, a: Buffer, b: Buffer): Promise<number> =>
  page.evaluate(async (pictures) => {
    const read = async (png: string): Promise<ImageData> => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
      const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
      ctx.drawImage(bitmap, 0, 0);
      return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    };
    const [p, q] = await Promise.all(pictures.map(read));
    if (p!.width !== q!.width || p!.height !== q!.height) return 256;
    return p!.data.reduce((most, v, i) => Math.max(most, Math.abs(v - q!.data[i]!)), 0);
  }, [a.toString("base64"), b.toString("base64")]);

/** Whether two pictures are one to any eye. */
const samePicture = async (page: Page, a: Buffer, b: Buffer): Promise<boolean> => a.equals(b) || (await farApart(page, a, b)) <= ROUNDING;

/** The first of two replays' pictures that differ, by its frame, or null when every one is the same. */
async function shotsDiffer(page: Page, a: readonly Buffer[], b: readonly Buffer[]): Promise<string | null> {
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] === undefined || b[i] === undefined || !(await samePicture(page, a[i]!, b[i]!))) return `the stage's picture at frame ${i * SHOT_EVERY} (${i * SHOT_EVERY * STEP_MS} ms) differs between the two replays`;
  return null;
}

/** The fight drawn where a game's own stage may not draw, and what its 2D stage stood. */
async function fallback(page: Page, how: StageFallbackRead["how"], query: string, save: unknown): Promise<StageFallbackRead> {
  if (how === "nowebgl2") await page.addInitScript(() => void Reflect.deleteProperty(window, "WebGL2RenderingContext"));
  await open(page, `${query}${how === "nowebgl" ? "&nowebgl" : ""}`);
  await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  return page.evaluate((h) => {
    const y = (window as unknown as Win).__yard;
    const scene = [...document.querySelectorAll("[data-plate-of]")].map((el) => el.getAttribute("data-plate-of")!);
    const fromDom = [...document.querySelectorAll("[data-stage=fallback] [data-figure]")].map((el) => el.getAttribute("data-figure")!);
    const fromStage = (y.stage()?.figures ?? []).filter((f) => f.alpha > 0.5).map((f) => f.id);
    return { how: h, scene, drawn: [...new Set([...fromDom, ...fromStage])], theatre: document.querySelector("canvas[data-cinema]") !== null };
  }, how);
}

/** The contract on the stage `query` opens: a replay drawn the same twice, by its probe and its pictures, and moved by beats only. */
async function holdsContract(page: Page, query: string, ownStage: boolean): Promise<void> {
  await open(page, query);
  const from = await fightFrame(page);
  await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), from.save);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  const drawn = await drawnBy(page);
  if (ownStage) expect(drawn, `${query} draws a 3D stage`).toBe("theatre");
  const first = await replay(page, from.save, null);
  const cues = await page.evaluate(() => (window as unknown as Win).__yard.cues());
  const second = await replay(page, from.save, first.key);
  const t: StageTrack = { drawn, query, from: from.id, key: first.key, stepMs: STEP_MS, first: first.frames, second: second.frames, cues };
  expect(cues.length, "cues the replay delivered").toBeGreaterThan(0);
  expect(first.rest, `the page rests within ${MAX_FRAMES} frames of ${first.key} (at the last: ${first.why})`).not.toBeNull();
  expect(replayDiffers(t)).toBeNull();
  expect(await shotsDiffer(page, first.shots, second.shots)).toBeNull();
  expect(unbeatenMoves(t)).toEqual([]);
  expect(await samePicture(page, first.rest![0], first.rest![1]), `the stage's picture moved in ${REST_FRAMES} frames at rest`).toBe(true);
}

/** The 2D stage drawn in its place, with no WebGL2 and with `?nowebgl`, on the page `query` opens. */
async function fallsBack(page: Page, query: string): Promise<void> {
  for (const how of ["nowebgl", "nowebgl2"] as const) {
    await open(page, query);
    const from = await fightFrame(page);
    expect(fallbackFaults(await fallback(page, how, query, from.save))).toBeNull();
  }
}

/**
 * The stages a game's page opens by its address beside its own (the frame fixture's 3D stage of boxes) and its plant
 * (boxes turned by the browser's clock), as its hooks name them: `stageTheatres` and `stagePlant`, each a value of
 * `?theatre=`. The shell names no game, so a fixture says what it holds.
 */
async function named(page: Page): Promise<{ readonly theatres: readonly string[]; readonly plant: string | null }> {
  await open(page, "");
  return page.evaluate(() => {
    const g = (window as unknown as Win).__yard.game;
    const theatres = g["stageTheatres"];
    const plant = g["stagePlant"];
    return { theatres: Array.isArray(theatres) ? theatres.map(String) : [], plant: typeof plant === "string" ? plant : null };
  });
}

test("the game's stage: a replay draws the same twice, and no figure moves without a beat", async ({ page }) => {
  test.setTimeout(180_000);
  await holdsContract(page, "", false);
});

test("the game's stage, with no WebGL2 and opened with ?nowebgl: the 2D stage draws every figure", async ({ page }) => {
  test.setTimeout(180_000);
  await fallsBack(page, "");
});

test("each 3D stage the game's page opens by its address holds the contract, and falls back to the 2D stage", async ({ page }) => {
  test.setTimeout(400_000);
  const { theatres } = await named(page);
  test.skip(theatres.length === 0, "the game's page opens no other stage");
  for (const t of theatres) {
    await holdsContract(page, `&theatre=${t}`, true);
    await fallsBack(page, `&theatre=${t}`);
  }
});

// The contract's plant: a 3D stage whose boxes turn by the browser's own clock. A spec that passes it is blind to a
// stage that draws what no beat moved.
test("the plant: a 3D stage turned by the browser's clock draws a replay differently, and is caught", async ({ page }) => {
  test.setTimeout(180_000);
  const { plant } = await named(page);
  test.skip(plant === null, "the game names no plant of the stage's contract");
  await open(page, `&theatre=${plant}`);
  const from = await fightFrame(page);
  const first = await replay(page, from.save, null);
  const second = await replay(page, from.save, first.key);
  expect(await drawnBy(page)).toBe("theatre");
  expect(await shotsDiffer(page, first.shots, second.shots)).not.toBeNull();
});
