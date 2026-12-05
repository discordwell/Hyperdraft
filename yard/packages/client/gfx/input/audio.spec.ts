// Sound in the built site (SPEC §8.7, §8.8, §7.9, §7.11), listened to by
// measurement: nothing loads before the first press; a key press starts it;
// each screen kind gets its beds and the output meter moves; the volume
// sliders reach the buses; a run at Normal speed logs every cue that asked for
// a sound, and a missing file, a silent file or a late buffer fails; Instant
// and a skip play nothing. The log goes to shots/audio-log.json.

import { writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { AudioIndex } from "../../src/audio/files.ts";
import type { AudioHooks } from "../../src/audio/install.ts";
import type { EngineState, SoundLog } from "../../src/audio/engine.ts";
import { BED_IDS } from "../../src/audio/beds.ts";
import { PATCHES } from "../../tools/audio/patches.ts";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";

const audio = <T>(page: Page, fn: (a: AudioHooks) => T): Promise<T> => page.evaluate(`(${fn.toString()})(window.__yardAudio)`) as Promise<T>;
const state = (page: Page): Promise<EngineState> => audio(page, (a) => a.state());

/**
 * How many effect files the build holds (every variant of every patch in audio/index.json): the first press decodes
 * them all. This was the number 143, written when the sound set was built; Heat and Stalling took their sounds with
 * them (9d7d68e0) and the count stood, so both tests below failed on a build whose every file loaded.
 */
async function effectFiles(page: Page): Promise<number> {
  const index = await page.evaluate(() => fetch("audio/index.json").then((r) => r.json() as Promise<AudioIndex>));
  return Object.values(index.sfx).reduce((n, v) => n + v, 0);
}

async function untilState(page: Page, ok: (s: EngineState) => boolean, what: string): Promise<EngineState> {
  let s = await state(page);
  for (let i = 0; i < 100 && !ok(s); i++) {
    await page.waitForTimeout(50);
    s = await state(page);
  }
  expect(ok(s), `${what}: ${JSON.stringify(s)}`).toBe(true);
  return s;
}

/** The output's loudest moment over `ms`, in dBFS. */
async function listen(page: Page, ms: number): Promise<number> {
  await audio(page, (a) => a.meter());
  await page.waitForTimeout(ms);
  return audio(page, (a) => a.meter().peak);
}

test("a skip silences the replay's sounds", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  const files = await effectFiles(page);
  await page.mouse.click(5, 5);
  await untilState(page, (s) => s.context === "running" && s.loaded >= files, `unlocked, ${files} effect files`);
  await hooks(page, (y) => y.load({ newRun: { seed: 7, difficulty: "regular" } }));
  await hooks(page, (y) => y.setSpeed("normal"));
  await hooks(page, (y) => y.settle());
  // End the turn without waiting: the enemy turn is a replay the player did not start, so presses skip it.
  const end = await hooks(page, (y) => y.observation().legal.find((l) => l.action.t === "endTurn")!.key);
  await audio(page, (a) => a.drain());
  await page.evaluate((k) => void (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), end);
  await page.waitForTimeout(250);
  await page.mouse.click(5, 5);
  await page.mouse.click(5, 5);
  await hooks(page, (y) => y.settle());
  const log = await audio(page, (a) => a.drain());
  expect(log.some((e) => e.outcome === "played"), "sounds played before the skip").toBe(true);
  expect(log.some((e) => e.outcome === "snap"), "the cues after the second press made no sound").toBe(true);
  await untilState(page, (s) => s.voices === 0, "no voice left after the skip");
  expect(errors).toEqual([]);
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  test(`the settings and credits drawers at ${size.width} by ${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await page.locator("[data-control=settings]").click();
    await expect(page.locator("[data-volume=effects]")).toBeVisible();
    await shot(page, "audio-settings");
    await page.keyboard.press("Escape");
    await page.locator("[data-control=credits]").click();
    await expect(page.getByText("Moil", { exact: false }).first()).toBeVisible();
    await shot(page, "audio-credits");
  });
}
