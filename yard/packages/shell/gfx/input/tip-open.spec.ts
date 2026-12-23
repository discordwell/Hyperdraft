// A tooltip opens when the pointer moves onto its anchor, never when the page changes under a pointer that has not
// moved (ui/Tip.tsx; ask T7-tip-on-open, the second game's slice, 2026-12-10: choosing a fight on the run page opened
// "BLOCK 5" and its five sentences over Act Two's opening, about 50 words at rest, at 7 of 14 fight starts at 1024).
// From the run layer, the action that opens a fight is taken with the pointer resting on a spot where the fight page
// will stand an anchor: by the action's own click, and by the page's hook with the pointer left on that anchor. No
// tooltip opens; once the pointer moves on the anchor, its tooltip opens. The store's rule is test/tip.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { onRaised, SELECTOR } from "../explain.ts";
import { pressable } from "./finger.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

/** Longer than a hover's wait (TIP_HOVER_MS), and the fight's first turn has time to deal. */
const QUIET_MS = 900;

const open = (page: Page) => page.evaluate(() => document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open") ?? null);

/** A run-layer frame's save and the legal action there that opens a fight. */
async function runLayer(page: Page): Promise<{ readonly save: unknown; readonly key: string }> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.every((t) => !t.startsWith("drawer:"))).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    // A run page under a panel (a scene the run plays) is not one a player acts on until they go on from it.
    if ((await page.evaluate(() => document.body.getAttribute("data-page-kind"))) !== "run" || (await page.evaluate(() => document.body.getAttribute("data-page-over"))) !== null) continue;
    const key = (await page.evaluate(() => (window as unknown as Win).__yard.ahead())).find((a) => a.page === "fight")?.key;
    if (key === undefined) continue;
    await pressable(page);
    return { save, key };
  }
  throw new Error("no scripted frame draws a run page with an action that opens a fight");
}

/** Waits until the fight page stands and nothing plays. */
async function fightAtRest(page: Page): Promise<void> {
  await page.waitForFunction(() => document.body.getAttribute("data-page-kind") === "fight");
  await page.waitForFunction(() => (window as unknown as Win).__yard.idle(), undefined, { timeout: 20_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
}

/** Each tooltip anchor on the page the pointer can rest on: its words' title and a point inside it. */
const anchors = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-tip]")].flatMap((el) => {
      const b = el.getBoundingClientRect();
      const x = b.left + b.width / 2;
      const y = b.top + b.height / 2;
      const title = el.getAttribute("data-tip") ?? "";
      if (title === "" || b.width < 8 || b.height < 8 || document.elementFromPoint(x, y)?.closest("[data-tip]") !== el) return [];
      return [{ title, x, y }];
    }),
  );

for (const size of SIZES)
  test(`at ${size.width} by ${size.height}, a fight opening under a still pointer opens no tooltip; moving the pointer does`, async ({ page }) => {
    // A stage drawn in software makes each call to the page wait for a frame, up to a second of it on a busy machine, and a
    // fight is opened five times here: at two minutes a game's last anchors were never reached.
    test.setTimeout(300_000);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1&motion=light");
    await page.waitForFunction(() => "__yard" in window);
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    const { save, key } = await runLayer(page);

    // By the action's own click: the pointer stays where the click put it.
    const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
    if (g === null || g.kind !== "click") throw new Error(`${key} is not a click`);
    await page.locator(g.at).first().click();
    await fightAtRest(page);
    await page.waitForTimeout(QUIET_MS);
    expect(await open(page), "a tooltip open after the click that opened the fight").toBeNull();

    // With the pointer left on an anchor of the fight page: every one the page stands is tried, the page made again each
    // time from the run layer by the page's hook, so the pointer never moves as the page changes under it.
    const fightSpots = await anchors(page);
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    // A spot where the run page stands no anchor: the one under the pointer there is the fight page's alone.
    const spots = await page.evaluate((all) => all.filter((s) => document.elementFromPoint(s.x, s.y)?.closest("[data-tip]") == null), fightSpots);
    expect(spots.length, `anchors of the fight page where the run page has none (of ${fightSpots.length})`).toBeGreaterThan(0);
    const tried = spots.filter((_, i) => i % Math.max(1, Math.floor(spots.length / 4)) === 0).slice(0, 4);
    test.info().annotations.push({ type: "spots", description: tried.map((s) => s.title).join(", ") });
    for (const spot of tried) {
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
      await page.mouse.move(spot.x, spot.y, { steps: 2 });
      await page.waitForTimeout(QUIET_MS);
      const r = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
      expect(r.ok, `${key} taken`).toBe(true);
      await fightAtRest(page);
      await page.waitForTimeout(QUIET_MS);
      expect(await open(page), `a tooltip open over ${spot.title} with the pointer still since the run page`).toBeNull();
      const under = await page.evaluate(
        ({ x, y, sel }) => {
          const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-tip]") ?? null;
          const kind = el?.matches(sel.word) === true ? "word" : "tip";
          return el === null ? null : { title: el.getAttribute("data-tip"), kind, i: [...document.querySelectorAll(sel[kind])].indexOf(el) } as const;
        },
        { ...spot, sel: SELECTOR },
      );
      if (under === null) continue;
      // The pointer moves on the anchor: its tooltip opens. A card of the hand comes up large instead, and a word of it says
      // itself there: the pointer goes on to that word, and its tooltip opens.
      const shows = async (): Promise<string | null> => {
        const raised = await onRaised(page, under);
        if (raised !== null && raised.at === null) return under.title;
        if (raised?.at != null) await page.mouse.move(raised.at.x, raised.at.y, { steps: 2 });
        return open(page);
      };
      await page.mouse.move(spot.x + 2, spot.y + 1, { steps: 2 });
      await expect.poll(shows, { message: `${under.title}'s tooltip once the pointer moves on it` }).toBe(under.title);
    }
  });
