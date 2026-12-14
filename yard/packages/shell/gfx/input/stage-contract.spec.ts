// The stage's contract (game.ts `Theatre`; the 3D stage built outside a game's round reaches its slice on it), held on
// the stage the served game draws, its own where it has one, else the 2D stage:
//
//   - a replay draws the same: from the first fight frame's save, its first card play is pressed on a held clock and
//     played a frame at a time to its rest; done twice, every figure stands at the same place, in the same pose, on
//     every frame;
//   - no figure moves without a beat: on that recording a figure moves only after a cue that names it, or one after
//     which the scene stands anew (an arrival, a fall, a cut), and nothing moves once the page rests;
//   - the 2D stage draws in its place: with no WebGL2 in the window and on a page opened with `?nowebgl`, the same
//     fight stands every figure of its scene, and no 3D canvas is drawn.
//
// The frame's fixture (games/stub-frame) also draws its fight on a 3D stage of boxes when opened with `?theatre=boxes`
// (its client's Theatre, made with the shell's cinema route): the contract is held there too, so the route a game's
// own stage takes is held on every run of this suite. The readings are gfx/stage-contract.ts's, whose plants are its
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
/** The stages read: the game's own, and the fixture's 3D stage of boxes. */
const STAGES: readonly string[] = ["", ...(GAME === "stub-frame" ? ["&theatre=boxes"] : [])];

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

/** The save loaded, `key` pressed (the first card play when null) and its replay followed a held step at a time to rest. */
async function replay(page: Page, save: unknown, key: string | null): Promise<{ readonly key: string; readonly frames: StageFrame[] }> {
  await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  const pressed = key ?? (await page.evaluate(() => (window as unknown as Win).__yard.legal().find((l) => l.key.startsWith("play"))?.key ?? null));
  expect(pressed, "a card to play in the fight frame").not.toBeNull();
  const r = await page.evaluate((k) => (window as unknown as Win).__yard.press(k), pressed!);
  expect(r, `pressing ${pressed}`).toEqual({ ok: true });
  return {
    key: pressed!,
    frames: await page.evaluate(
      async ({ step, max, rest }) => {
        const y = (window as unknown as Win).__yard;
        const out: StageFrame[] = [];
        let still = 0;
        for (let i = 0; i < max && still < rest; i++) {
          await y.clock.advance(step);
          const p: StageProbe | null = y.stage();
          const busy = !y.idle();
          out.push({ figures: (p?.figures ?? []).map((f) => ({ id: f.id, pose: f.pose, x: f.x, y: f.y, alpha: f.alpha, box: f.box })), cues: y.cues().length, busy });
          still = busy || p?.moving === true ? 0 : still + 1;
        }
        return out;
      },
      { step: STEP_MS, max: MAX_FRAMES, rest: REST_FRAMES },
    ),
  };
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

for (const query of STAGES) {
  const name = query === "" ? "the game's stage" : `the stage opened with ${query.slice(1)}`;
  test(`${name}: a replay draws the same twice, and no figure moves without a beat`, async ({ page }) => {
    test.setTimeout(180_000);
    await open(page, query);
    const from = await fightFrame(page);
    const drawn = await drawnBy(page);
    if (query !== "") expect(drawn, `${query} draws a 3D stage`).toBe("theatre");
    const first = await replay(page, from.save, null);
    const cues = await page.evaluate(() => (window as unknown as Win).__yard.cues());
    const second = await replay(page, from.save, first.key);
    const t: StageTrack = { drawn, query, from: from.id, key: first.key, stepMs: STEP_MS, first: first.frames, second: second.frames, cues };
    expect(cues.length, "cues the replay delivered").toBeGreaterThan(0);
    expect(replayDiffers(t)).toBeNull();
    expect(unbeatenMoves(t)).toEqual([]);
  });

  for (const how of ["nowebgl", "nowebgl2"] as const)
    test(`${name}, ${how === "nowebgl" ? "opened with ?nowebgl" : "with no WebGL2"}: the 2D stage draws every figure`, async ({ page }) => {
      test.setTimeout(120_000);
      await open(page, query);
      const from = await fightFrame(page);
      const f = await fallback(page, how, query, from.save);
      expect(fallbackFaults(f)).toBeNull();
    });
}

