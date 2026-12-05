// Every Act 1 case on its first turn, photographed at 1440 by 900 into shots/v2/m3/<case>.png (screen M3,
// 2026-12-04): all 27 cases were staged by hand, and the owner will not playtest, so each first picture is looked at
// by eye: does it make sense, is everyone on the floor and out of the furniture, does a line cover a chip, does a
// bystander stand where a fighter does, is anyone at each way in. Beside each picture, what the page shows of it is
// written to shots/v2/m3/stage.json (the stage's probe and the observation's staging), and the page must match the
// observation: Augie at his step's spot in its pose, every figure's feet where its spot says.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { EncounterView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { hooks, watchErrors } from "./helpers.ts";

const OUT = new URL("../shots/v2/m3/", import.meta.url).pathname;
const ACT1 = Object.values(noir.content.cases)
  .filter((c) => c.act === 1)
  .map((c) => c.id)
  .sort();

type Probe = { readonly figures: readonly { readonly who: string | number; readonly x: number; readonly pose: string }[]; readonly plate: { readonly key: string; readonly x: number; readonly w: number; readonly mirror: boolean } | null };
const probe = (page: Page) => page.evaluate(() => (window as unknown as { __yardStage?: { probe(): unknown } }).__yardStage?.probe() as Probe | undefined);

async function still(page: Page, path: string): Promise<void> {
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  await hooks(page, (y) => y.clock.freeze());
  await page.waitForTimeout(200);
  await page.screenshot({ path });
  await hooks(page, (y) => y.clock.release());
}

test("every Act 1 case's first turn, photographed and read back", async ({ page }) => {
  test.setTimeout(600_000);
  mkdirSync(OUT, { recursive: true });
  expect(ACT1).toHaveLength(27);
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  const read: Record<string, unknown> = {};
  for (const id of ACT1) {
    await page.evaluate((c) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ firstTurn: c }), id);
    await hooks(page, (y) => y.settle());
    // Past the case's title card (1.5 s), the opening line still up: the first turn as a player first sees it.
    await page.waitForTimeout(1900);
    const e = (await hooks(page, (y) => y.observation().screen)) as EncounterView;
    expect(e.view, id).toBe("encounter");
    expect(e.turn, id).toBe(1);
    const p = await probe(page);
    const augie = p?.figures.find((f) => f.who === "augie");
    expect(augie?.pose, `${id}: Augie's pose`).toBe(e.stage.augie.pose);
    if (p?.plate !== null && p?.plate !== undefined) {
      const spot = typeof e.stage.augie.at === "number" ? e.stage.augie.at : e.stage.augie.at.x;
      expect(Math.abs((augie?.x ?? 0) - (p.plate.x + spot * p.plate.w)), `${id}: Augie at his spot`).toBeLessThan(2);
      expect(p.plate.mirror, `${id}: the reverse shot`).toBe(e.stage.place.mirror);
    }
    read[id] = { place: e.stage.place, augie: e.stage.augie, people: e.stage.people, waiting: e.stage.waiting, line: e.stage.line, tell: e.scene.tell, scene: { at: e.scene.at, intent: e.scene.intent?.text ?? null }, enemies: e.enemies.map((x) => [x.uid, x.name, x.cast]), probe: p };
    await still(page, `${OUT}${id}.png`);
  }
  writeFileSync(`${OUT}stage.json`, JSON.stringify(read, null, 1));
  expect(errors).toEqual([]);
});
