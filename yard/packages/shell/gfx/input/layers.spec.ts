// Keys under a layer that takes the page (app/keys.ts; ask T7-intro-keys, the second game's slice, 2026-12-09: W under
// the run's introduction worked the first turn the player had not seen, 70 to 54 health, and Ctrl+Z took a play back
// behind it). On the game served, a fight with one action taken: with the introduction drawn over it (a game that has
// one), then with the settings drawer open, every letter, every digit, Enter and Ctrl+Z are pressed in turn, and
// nothing the player would see changes: no action, no undo. The two keys of the corner's signs alone open the deck and the
// map from there, over the same run. Under the introduction Enter goes on (its go-on control has
// the focus, asks T2-intro-pictures), so it is pressed apart: the introduction goes on and the game does not; Escape
// then skips the rest. The shell's unit test is test/keys.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { CORNER_CONTROL, cornerKey } from "../../src/app/corner.ts";
import type { ShellHooks } from "../../src/page.ts";
import { ATTR } from "../../src/page.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

/** Every key a game might take: letters, digits, Enter. */
const KEYS = [..."abcdefghijklmnopqrstuvwxyz0123456789"].concat(["Enter"]);

/** What the player sees now, and how many steps the run has taken. */
const where = (page: Page) => page.evaluate(() => ({ here: (window as unknown as Win).__yard.here(), revision: (window as unknown as Win).__yard.revision() }));

/** Presses every key, then Ctrl+Z, each after the page is still: nothing may change. */
async function pressAll(page: Page, under: string, keys: readonly string[] = KEYS): Promise<void> {
  const was = await where(page);
  for (const k of [...keys, "Control+z"]) {
    await page.keyboard.press(k);
    await page.evaluate(() => (window as unknown as Win).__yard.settle());
    expect(await where(page), `${k} under the ${under}`).toEqual(was);
    expect(await page.evaluate((a) => document.body.getAttribute(a), ATTR.pageOver), `${k} left the ${under} open`).toBe(under);
  }
}

test("no key reaches the game, and none undoes, under the run's introduction or a drawer", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("index.html?hooks=1&motion=off");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  // A fight at rest, its first frame of the kind with nothing over it.
  const frame = await page.evaluate(() => (window as unknown as Win).__yard.frames().find((f) => f.tags.includes("page:fight") && !f.tags.some((t) => t === "intro" || t === "staging" || t.startsWith("drawer:") || t.startsWith("moment:"))) ?? null);
  expect(frame, "the game scripts a fight's frame").not.toBeNull();
  await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), frame!.save);
  await page.evaluate((t) => (window as unknown as Win).__yard.place(t), frame!.tags);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  // One action that stays on the fight, so there is something to undo.
  const key = await page.evaluate(() => (window as unknown as Win).__yard.ahead().find((a) => a.page === "fight")?.key ?? null);
  expect(key, "an action that stays on the fight").not.toBeNull();
  expect(await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key!)).toEqual({ ok: true });

  await page.evaluate(() => (window as unknown as Win).__yard.place(["intro"]));
  if ((await page.evaluate((a) => document.body.getAttribute(a), ATTR.pageOver)) === "intro") {
    await pressAll(page, "intro", KEYS.filter((k) => k !== "Enter"));
    // Enter presses the go-on control, which has the focus: the introduction goes on, or closes after its last screen,
    // and the game under it does not move.
    const was = await where(page);
    const shown = () => page.evaluate(() => (document.querySelector("[data-region=intro]") === null ? "closed" : `screen ${document.querySelector("[data-region=intro]")!.getAttribute("data-intro-screen") ?? "1"}`));
    const before = await shown();
    await page.keyboard.press("Enter");
    await page.evaluate(() => (window as unknown as Win).__yard.settle());
    expect(await where(page), "Enter under the intro").toEqual(was);
    expect(await shown(), "Enter went on").not.toBe(before);
    if ((await shown()) !== "closed") await page.keyboard.press("Escape");
    expect(await page.evaluate((a) => document.body.getAttribute(a), ATTR.pageOver), "Escape skipped the introduction").toBeNull();
  }
  const settings = () => page.evaluate(() => (window as unknown as Win).__yard.place(["drawer:settings"]));
  await settings();
  // D and M are presses of the corner's signs, over a drawer too: the deck or the map lies there in its stead, and the run
  // stands as it was. A page with no such sign, or one that opens nothing now, leaves the settings open.
  const signs = KEYS.filter((k) => cornerKey(k) !== null);
  await pressAll(page, "drawer:settings", KEYS.filter((k) => !signs.includes(k)));
  for (const k of signs) {
    const stands = page.locator(`[data-region="corner"] [data-control="${CORNER_CONTROL[cornerKey(k)!]}"]`), was = await where(page);
    const opens = (await stands.count()) > 0 && (await stands.first().isEnabled());
    await page.keyboard.press(k);
    await page.evaluate(() => (window as unknown as Win).__yard.settle());
    expect((await where(page)).revision, `${k} under the settings`).toBe(was.revision);
    const over = await page.evaluate((a) => document.body.getAttribute(a), ATTR.pageOver);
    if (!opens) expect(over, `${k} left the settings open`).toBe("drawer:settings");
    else expect(over, `${k} opened what its sign opens`).toMatch(/^drawer:(?!settings)/);
    await settings();
  }
});
