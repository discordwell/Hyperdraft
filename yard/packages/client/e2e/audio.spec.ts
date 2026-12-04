// Sound in the built site (SPEC §8.7, §8.8, §7.9, §7.11), listened to by
// measurement: nothing loads before the first press; a key press starts it;
// each screen kind gets its beds and the output meter moves; the volume
// sliders reach the buses; a run at Normal speed logs every cue that asked for
// a sound, and a missing file, a silent file or a late buffer fails; Instant
// and a skip play nothing. The log goes to shots/audio-log.json.

import { writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { AudioIndex } from "../src/audio/files.ts";
import type { AudioHooks } from "../src/audio/install.ts";
import type { EngineState, SoundLog } from "../src/audio/engine.ts";
import { BED_IDS } from "../src/audio/beds.ts";
import { PATCHES } from "../tools/audio/patches.ts";
import { hooks, shot, watchErrors } from "./helpers.ts";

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

test("sound starts on the first press, follows the screen, obeys the settings, and every cue's file plays", async ({ page }) => {
  const errors = watchErrors(page);
  const audioRequests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/audio/")) audioRequests.push(r.url());
  });
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  audioRequests.length = 0;

  // Every cue's files and every bed are in the build.
  const index = await page.evaluate(() => fetch("audio/index.json").then((r) => r.json() as Promise<AudioIndex>));
  for (const [id, p] of Object.entries(PATCHES)) expect(index.sfx[id], `rendered variants of ${id}`).toBe(p.variants);
  for (const id of BED_IDS) expect(index.beds[id], `formats of bed ${id}`).toEqual(["webm", "m4a"]);
  audioRequests.length = 0;

  // SPEC §7.9: nothing starts, and nothing loads, before the first press.
  await page.waitForTimeout(400);
  expect((await state(page)).context).toBe("none");
  expect(audioRequests).toEqual([]);
  // Regression: the skeleton started audio on pointerdown only, so a keyboard player never heard anything.
  const files = await effectFiles(page);
  await page.keyboard.press("Shift");
  const title = await untilState(page, (s) => s.context === "running" && s.music.playing && s.ambience.playing && s.loaded >= files, `title beds and ${files} effect files`);
  expect([title.music.id, title.ambience.id]).toEqual(["once-in-a-while", "rain"]);
  expect(await listen(page, 1200), "the title's music and rain reach the output").toBeGreaterThan(-45);

  // Regression: the skeleton set the volumes once at start, so the sliders did nothing.
  await page.locator("[data-control=settings]").click();
  await shot(page, "audio-settings");
  await page.locator("[data-volume=music]").fill("0");
  await page.locator("[data-volume=ambience]").fill("0");
  await untilState(page, (s) => s.buses.music < 1e-4 && s.buses.ambience < 1e-4, "music and ambience at 0");
  // Measured 1.2 s with the title beds at full volume: about -20 dBFS.
  expect(await listen(page, 600), "with music and ambience at 0 the output is silent").toBeLessThan(-60);
  await page.locator("[data-volume=music]").fill("1");
  await page.locator("[data-volume=ambience]").fill("1");
  await untilState(page, (s) => s.buses.music > 0.45, "music back");
  await page.keyboard.press("Escape");
  await page.locator("[data-control=credits]").click();
  await expect(page.locator("[data-region=drawer] li, [role=dialog] li").first()).toBeVisible();
  await shot(page, "audio-credits");
  await page.keyboard.press("Escape");

  // A real new run, then a seeded one, played at Normal speed until the board.
  await page.locator("[data-control=new-run]").click();
  await page.locator("[data-control=regular]").click();
  await untilState(page, (s) => s.music.id === "moil" && s.music.playing && s.ambience.id === null, "the encounter's bed");
  await hooks(page, (y) => y.settle());
  await hooks(page, (y) => y.load({ newRun: { seed: 7, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  await hooks(page, (y) => y.setSpeed("normal"));
  await audio(page, (a) => a.drain());
  await audio(page, (a) => a.meter());
  // 24 actions at Normal (first playable card, else the largest end of turn), then Fast to the board.
  for (let i = 0; i < 24; i++) {
    const key = await hooks(page, (y) => {
      const o = y.observation();
      if (o.screen.view !== "encounter") return null;
      const play = o.legal.find((l) => l.action.t === "play");
      const ends = o.legal.filter((l) => l.action.t === "endTurn");
      const most = Math.max(...ends.map((l) => (l.action.t === "endTurn" ? l.action.spend.length : 0)));
      return (play ?? ends.find((l) => l.action.t === "endTurn" && l.action.spend.length === most) ?? o.legal[0])?.key ?? null;
    });
    if (key === null) break;
    await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), key);
  }
  await hooks(page, (y) => y.setSpeed("fast"));
  expect(await hooks(page, (y) => y.driveTo("board", 400))).toBe(true);
  const { peak, duck } = await audio(page, (a) => a.meter());
  const log: SoundLog[] = await audio(page, (a) => a.drain());
  const outcomes: Record<string, number> = {};
  for (const e of log) outcomes[e.outcome] = (outcomes[e.outcome] ?? 0) + 1;
  const played = new Set(log.filter((e) => e.outcome === "played").map((e) => e.sound));
  writeFileSync(new URL("../shots/audio-log.json", import.meta.url), `${JSON.stringify({ outcomes, played: [...played].sort(), log }, null, 1)}\n`);
  console.log(`audio: ${log.length} sounds asked for, ${JSON.stringify(outcomes)}; ${played.size} kinds played; peak ${peak.toFixed(1)} dBFS; music ducked to ${duck.toFixed(1)} dB`);
  // A silent cue or a missing file fails here.
  expect(log.filter((e) => e.outcome === "missing" || e.outcome === "silent" || e.outcome === "late" || e.outcome === "locked")).toEqual([]);
  expect(played.size).toBeGreaterThanOrEqual(15);
  expect(peak, "effects reach the output").toBeGreaterThan(-30);
  expect(peak, "the limiter holds the output under 0 dBFS").toBeLessThan(0);
  // SPEC §8.8, §9.7: hits and case stamps duck the music by audio.duck.music.
  expect(duck, "the music ducked under the hits").toBeLessThan(-5);
  expect(duck, "no deeper than CASE CLOSED's 9 dB").toBeGreaterThan(-9.5);
  await untilState(page, (s) => s.music.id === "stay-around" && s.music.playing && s.ambience.id === "rain", "the board's beds");

  // Instant plays no event sound (SPEC §8.1).
  await hooks(page, (y) => y.setSpeed("instant"));
  expect(await hooks(page, (y) => y.driveTo("reward", 400))).toBe(true);
  const instant = await audio(page, (a) => a.drain());
  expect(instant.length).toBeGreaterThan(0);
  expect(instant.filter((e) => e.outcome !== "snap")).toEqual([]);

  // The Fence has its own beds.
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular" } }));
  expect(await hooks(page, (y) => y.driveTo("fence", 600))).toBe(true);
  await untilState(page, (s) => s.music.id === "drunken-saloon" && s.music.playing && s.ambience.id === "bar" && s.ambience.playing, "the Fence's beds");

  expect(await audio(page, (a) => a.errors())).toEqual([]);
  expect(errors).toEqual([]);
});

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

test("a loss cuts to Room 9's room tone alone", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await page.mouse.click(5, 5);
  await untilState(page, (s) => s.context === "running" && s.music.id === "once-in-a-while", "unlocked");
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 2, difficulty: "hard" } }));
  // driveTo's simple policy loses on Hard (screens.spec.ts).
  expect(await hooks(page, (y) => y.driveTo("over", 3000))).toBe(true);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
  const log = await audio(page, (a) => a.drain());
  expect(log.some((e) => e.sound === "run.lost")).toBe(true);
  await untilState(page, (s) => s.music.id === null && s.ambience.id === "room-tone" && s.ambience.playing, "Room 9's room tone");
  expect(await listen(page, 800), "the room tone reaches the output").toBeGreaterThan(-60);
  await page.locator("[data-control=room9-next]").click();
  await untilState(page, (s) => s.music.id === "once-in-a-while" && s.music.playing, "the summary's music");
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
