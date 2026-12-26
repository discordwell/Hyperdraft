// A game's sound in the browser (asks G5-shell-plays, G5-shell-audio-shape; src/audio): read through the page's test
// seam (`__yard.audio`), never by ear. Before any press the page has no audio context; a press makes one, and the page
// lays the bed its table names; a step on a fight plays the sound its table names for an event or asks for by a beat, drawn and levelled in
// the page, and the log says it played; with sound off in the settings, the next step's sounds say so and none plays.
// A game whose client gives no sound table is skipped (the frame fixture gives one).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { AudioProbe, ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };

/** What the page's first word of its sound begins with, in its console. */
const FIRST = "sound at first: ";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no sound");

const probe = (page: Page): Promise<AudioProbe | null> => page.evaluate(() => (window as unknown as Win).__yard.audio());

/** Loads fight frames at rest until a legal action's step logs a sound, and returns what it logged. */
async function stepWithSound(page: Page): Promise<AudioProbe> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && !f.tags.some((t) => /^(moment|drawer|intro|names|scene)/.test(t))).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    if ((await page.evaluate(() => document.body.getAttribute("data-page-kind"))) !== "fight") continue;
    await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
    await probe(page);
    const key = await page.evaluate(() => (window as unknown as Win).__yard.legal()[0]?.key ?? null);
    if (key === null) continue;
    await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
    // A take drawn late is logged once drawn: wait a little for the log to fill.
    await page.waitForTimeout(400);
    const p = (await probe(page))!;
    if (p.log.length > 0) return p;
  }
  throw new Error("no step on a scripted fight frame asked for a sound");
}

test("the page makes no sound before a press, then plays its table's sounds and beds, and obeys sound off", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1024, height: 768 });
  // The page says itself how its sound stands: whatever Playwright evaluates in a page counts there as a press of the
  // player's, and one that comes before the script does starts the sound, as his own press on the early title would.
  await page.addInitScript((mark) => {
    const look = (): void => {
      if (!("__yard" in window)) return void setTimeout(look, 20);
      const { __yard: yard } = window as unknown as Win;
      void yard.ready().then(() => console.log(mark + JSON.stringify(yard.audio())));
    };
    look();
  }, FIRST);
  const said = page.waitForEvent("console", (m) => m.text().startsWith(FIRST));
  await page.goto("index.html?hooks=1&motion=light&nowebgl=1");
  const first = JSON.parse((await said).text().slice(FIRST.length)) as AudioProbe | null;
  test.skip(first === null, "the game gives no sound table");
  expect(first!.context).toBe("none");

  // The first press: on the title's empty ground, which takes no action.
  await page.mouse.click(8, 8);
  await expect.poll(async () => (await probe(page))!.context).toBe("running");

  const heard = await stepWithSound(page);
  expect(heard.errors).toEqual([]);
  expect(heard.log.filter((l) => l.outcome === "played").length, JSON.stringify(heard.log)).toBeGreaterThan(0);
  expect(heard.log.some((l) => (l.from === "event" || l.from === "beat") && l.outcome === "played")).toBe(true);
  // A page whose table names no bed plays none: a game's built tracks are no part of a checkout.
  if ((await probe(page))!.wants !== null) {
    await expect.poll(async () => (await probe(page))!.bed?.playing ?? false).toBe(true);
    const now = (await probe(page))!;
    expect(now.bed?.id).toBe(now.wants);
  }

  // Sound off, through the settings drawer as a player turns it off.
  await page.evaluate(() => (window as unknown as Win).__yard.loadSave(null));
  await page.locator('[data-control="settings"]').click();
  await page.locator('[data-setting="sound-off"]').click();
  await page.keyboard.press("Escape");
  const off = await stepWithSound(page);
  expect(off.log.every((l) => l.outcome === "off"), JSON.stringify(off.log)).toBe(true);
});
