// Regression (2026-12-07): the canvas drew every replay a frame behind the page, so a blow landed after its number showed.
// On the live clock, in the built page: the picture is of the moment the page shows.

import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

type Rec = { readonly t: number; readonly drawnAt: number; readonly losses: number; readonly goon: string | undefined; readonly augie: string | undefined };
type Figure = { readonly who: string | number; readonly id: string; readonly pose: string; readonly box: object | null };
type Win = { rec: Rec[]; __yard: { load(x: unknown): Promise<void>; settled(): Promise<void>; act(k: string): Promise<unknown>; observation(): Observation }; __yardStage: { probe(): { readonly t: number; readonly drawnAt: number; readonly figures: readonly Figure[] } } };

test("a blow is drawn on the frame its number shows", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = watchErrors(page);
  // Its buffer small: a machine with no graphics card draws a whole one in seconds.
  await page.goto("index.html?hooks=1&sharp=0.2");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("normal"));
  await page.evaluate(() => (window as unknown as Win).__yard.load({ reference: "v2-sal" }));
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  await expect.poll(() => page.evaluate(() => (window as unknown as Win).__yardStage.probe().figures.every((f) => f.box !== null))).toBe(true);
  await page.evaluate(() => {
    const w = window as unknown as Win;
    w.rec = [];
    // After the clock's own frame, and the stage's tick at its end.
    const look = () => {
      const p = w.__yardStage.probe();
      w.rec.push({ t: p.t, drawnAt: p.drawnAt, losses: document.querySelectorAll("[data-fx=loss]").length, goon: p.figures.find((f) => f.id === "goon")?.pose, augie: p.figures.find((f) => f.who === "augie")?.pose });
      if (w.rec.length < 600) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
    // The turn ended with nothing spent: its key has no card in it.
    const ends = w.__yard.observation().legal.filter((l) => l.action.t === "endTurn");
    void w.__yard.act(ends.find((l) => l.action.t === "endTurn" && l.action.payload === "")!.key);
  });
  const first = () => page.evaluate(() => (window as unknown as Win).rec.find((r) => r.losses > 0) ?? null);
  await expect.poll(first, { timeout: 40_000 }).not.toBeNull();
  const blow = (await first())!;
  expect(blow.drawnAt).toBeCloseTo(blow.t, 3);
  expect(blow).toMatchObject({ goon: "attack", augie: "hurt" });
  expect(errors).toEqual([]);
});
