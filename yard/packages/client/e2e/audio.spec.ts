// Sound in the built page, listened to by measurement: nothing loads and nothing plays before the first press, and a key is one;
// the sliders reach what is heard; and over a played fight every sound asked for is there and is heard. Which tune a place has
// and what each cue sounds like is test/audio's.

import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { AudioHooks } from "../src/audio/install.ts";
import type { EngineState, SoundLog } from "../src/audio/engine.ts";
import { hooks, PAGE, watchErrors } from "./helpers.ts";

const audio = <T>(page: Page, fn: (a: AudioHooks) => T): Promise<T> => page.evaluate(`(${fn.toString()})(window.__yardAudio)`) as Promise<T>;
const state = (page: Page): Promise<EngineState> => audio(page, (a) => a.state());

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

test("sound starts on the first press, obeys the sliders, and a fight is heard", async ({ page }) => {
  const errors = watchErrors(page);
  const asked: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/audio/")) asked.push(r.url());
  });
  // Reading the page counts as a press to Chromium: the page is told that nobody has pressed yet.
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "userActivation", { get: () => ({ hasBeenActive: false, isActive: false }) }));
  await page.goto(PAGE);
  await hooks(page, (y) => y.ready());
  await page.waitForTimeout(400);
  expect((await state(page)).context).toBe("none");
  expect(asked).toEqual([]);

  // Regression: the skeleton started audio on pointerdown only, so a keyboard player never heard anything.
  await page.keyboard.press("Shift");
  await untilState(page, (s) => s.context === "running" && s.music.playing && s.ambience.playing, "the title's tune and its street");
  expect(await listen(page, 1200), "they reach the output").toBeGreaterThan(-45);

  // Regression: the skeleton set the volumes once at start, so the sliders did nothing.
  await page.locator("[data-control=settings]").click();
  const slide = async (to: string): Promise<void> => {
    for (const bus of ["music", "ambience"]) await page.locator(`[data-volume=${bus}]`).fill(to);
    // The drawer's own sounds go by first.
    await page.waitForTimeout(1500);
  };
  await slide("0");
  expect(await listen(page, 600), "with music and ambience at 0 neither is heard").toBeLessThan(-45);
  await slide("1");
  expect(await listen(page, 1200), "and at 1 they are heard again").toBeGreaterThan(-45);
  await page.keyboard.press("Escape");

  // A first case at Normal: 12 actions, the first card that plays, else the end of the turn.
  await hooks(page, (y) => y.load({ newRun: { seed: 7, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  await hooks(page, (y) => y.setSpeed("normal"));
  await audio(page, (a) => a.drain());
  await audio(page, (a) => a.meter());
  for (let i = 0; i < 12; i++) {
    const key = await hooks(page, (y) => {
      const o = y.observation();
      return o.screen.view !== "encounter" ? null : ((o.legal.find((l) => l.action.t === "play") ?? o.legal.find((l) => l.action.t === "endTurn") ?? o.legal[0])?.key ?? null);
    });
    if (key === null) break;
    await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), key);
  }
  await hooks(page, (y) => y.settle());
  const { peak } = await audio(page, (a) => a.meter());
  const log: SoundLog[] = await audio(page, (a) => a.drain());
  // A sound that draws nothing fails here, and one asked for before the sound is on.
  expect(log.filter((e) => e.outcome === "missing" || e.outcome === "locked")).toEqual([]);
  expect(log.filter((e) => e.outcome === "played").length).toBeGreaterThan(10);
  expect(peak, "the fight reaches the output").toBeGreaterThan(-30);
  expect(peak, "and stays under what a speaker can do").toBeLessThan(0);
  expect(await audio(page, (a) => a.errors())).toEqual([]);
  expect(errors).toEqual([]);
});
