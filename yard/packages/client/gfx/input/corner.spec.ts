// The corner of every page of a run in a real browser (shared/ui/Corner.tsx): the deck, the map, the wiki and the menu
// stand at the same four places on every kind of page, lie over nothing on a phone, and the map comes up over the page by
// its sign and by M, goes by the same press, Escape and a press beside it, and leaves the page as it was.

import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { Observation } from "@yard/core";
import { observe } from "@yard/core";
import { noir } from "@yard/content-noir";
import { allFrames, frameObs, loadFrame } from "./frames.ts";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";

const FOUR = ["deck", "map", "rules", "settings"];

/** One state of each kind of page of a run. */
function pages(): { readonly kind: string; readonly id: string }[] {
  const wants: Readonly<Record<string, (o: Observation) => boolean>> = {
    case: (o) => o.screen.view === "encounter" && o.screen.pending === null,
    "card reward": (o) => o.screen.view === "reward" && o.screen.choice.choice === "card",
    "boss's relics": (o) => o.screen.view === "reward" && o.screen.choice.choice === "bossRelic",
    "a thing to keep": (o) => o.screen.view === "reward" && o.screen.choice.choice === "thing",
    fence: (o) => o.screen.view === "fence",
    study: (o) => o.screen.view === "study",
    morning: (o) => o.screen.view === "board",
    caller: (o) => o.screen.view === "board" && o.screen.caller !== undefined,
    "at the door": (o) => o.screen.view === "board" && o.screen.door !== undefined,
  };
  return Object.entries(wants).flatMap(([kind, want]) => {
    const f = allFrames().find((x) => want(observe(noir, x.save)));
    return f === undefined ? [] : [{ kind, id: f.id }];
  });
}

const corner = (page: Page) =>
  page.locator('[data-region="corner"] .paper-tab:not([data-control="casebook"])').evaluateAll((all) =>
    all.map((e) => {
      const r = e.getBoundingClientRect();
      return { sign: e.getAttribute("data-control"), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    }),
  );

const map = (page: Page) => page.locator('[data-region="drawer-map"]');

for (const size of [
  { width: 1728, height: 934 },
  { width: 1024, height: 768 },
  { width: 844, height: 390 },
]) {
  test(`the four stand at the same places on every page, and the map comes and goes, at ${size.width}`, async ({ page }) => {
    test.setTimeout(120_000);
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    let first: Awaited<ReturnType<typeof corner>> | null = null;
    for (const { kind, id } of pages()) {
      await loadFrame(page, [id]);
      await hooks(page, (y) => y.settled());
      const now = await corner(page);
      expect(now.map((s) => s.sign), kind).toEqual(FOUR);
      first ??= now;
      expect(now, kind).toEqual(first);
      if (size.width === 844) for (const s of now) expect(Math.min(s.w, s.h), `${kind}: ${s.sign}`).toBeGreaterThanOrEqual(40);
      // Each takes the press at its middle: nothing lies over it.
      for (const s of now) expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest("[data-control]")?.getAttribute("data-control"), [s.x + s.w / 2, s.y + s.h / 2]), `${kind}: ${s.sign}`).toBe(s.sign);
      // Between cases with nobody in the room, M is the wall map itself, not a map over the page.
      if (kind === "morning" || kind === "at the door") {
        await page.keyboard.press("m");
        await expect(page.locator("body"), kind).toHaveAttribute("data-hub", "map");
        await expect(map(page), kind).toHaveCount(0);
        await page.keyboard.press("m");
        await expect(page.locator("body"), kind).not.toHaveAttribute("data-hub", "map");
        continue;
      }
      const was = await page.locator("[data-region]").first().evaluate(() => document.body.dataset["screen"]);
      await page.keyboard.press("m");
      await expect(map(page), kind).toBeVisible();
      await expect(map(page).locator("[data-here]"), kind).toHaveCount(1);
      await expect(map(page).locator("[data-action-key]:not([disabled]), [data-ask-off]"), kind).toHaveCount(0);
      await hooks(page, (y) => y.settled());
      await shot(page, `corner-map-${kind.replace(/\W+/g, "-")}`);
      await page.keyboard.press("Escape");
      await expect(map(page), kind).toHaveCount(0);
      expect(await page.evaluate(() => document.body.dataset["screen"]), kind).toBe(was);
    }
    expect(errors).toEqual([]);
  });

  test(`the map lies over the card he has picked, and goes by its sign and by a press beside it, at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await loadFrame(page, [frameObs([], (o) => o.screen.view === "reward" && o.screen.choice.choice === "card").id]);
    await hooks(page, (y) => y.settled());
    const faces = page.locator('[data-region="run-screen"] [data-thing^="c:"], .run-screen [data-thing^="c:"]');
    const before = await faces.evaluateAll((all) => all.map((e) => [e.getAttribute("data-thing"), Math.round(e.getBoundingClientRect().x)]));
    expect(before.length).toBeGreaterThan(1);
    const sign = page.locator('[data-region="corner"] [data-control="map"]');
    await page.waitForTimeout(600);
    await sign.click();
    await expect(map(page)).toBeVisible();
    // The same press again: the sign lies beside the map, not under it.
    await page.waitForTimeout(600);
    await sign.click();
    await expect(map(page)).toHaveCount(0);
    await sign.click();
    await expect(map(page)).toBeVisible();
    const at = (await map(page).boundingBox())!;
    await page.waitForTimeout(600);
    await page.mouse.click(Math.max(2, at.x - 8), at.y + at.height / 2);
    await expect(map(page)).toHaveCount(0);
    expect(await faces.evaluateAll((all) => all.map((e) => [e.getAttribute("data-thing"), Math.round(e.getBoundingClientRect().x)]))).toEqual(before);
    expect(errors).toEqual([]);
  });
}
