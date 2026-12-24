// At Settings' largest words nothing is cut (the owner, 2026-12-24): every card's face and every lead's are faces.spec.ts's;
// here every case's rule on its slip, and what every relic says where one is offered and where a draft lays them all out, on
// a desk of two sizes and on a phone. What a slip lies on is test/encounter/rule-slip.test.ts's.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { noir } from "@yard/content-noir";
import type { RelicId } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { hooks, leadsCut, watchErrors } from "../../e2e/helpers.ts";

const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 } as const;
/** Each with the sizes a lead's card has in the case file there: three leads, and on a phone four and five. */
const SCREENS = [
  ["1728 by 934", { viewport: { width: 1728, height: 934 } }, [{ w: 390, h: 670 }]],
  ["1280 by 720", { viewport: { width: 1280, height: 720 } }, [{ w: 325, h: 540 }]],
  ["a phone", PHONE, [{ w: 224, h: 262 }, { w: 168, h: 262 }, { w: 130, h: 262 }]],
] as const;
/** So many at a time, that no test takes minutes. */
const batches = <T>(all: readonly T[], n: number): T[][] => Array.from({ length: Math.ceil(all.length / n) }, (_, i) => all.slice(i * n, (i + 1) * n));

for (const [screen, use, leads] of SCREENS)
  test.describe(screen, () => {
    test.use(use);

    const ruled = Object.values(noir.content.cases).filter((c) => c.mech?.["case"] !== undefined).map((c) => c.id as string);
    for (const [i, ids] of batches(ruled, 30).entries())
      test(`every case's rule stands whole on its slip, ${i + 1}`, async ({ page }) => {
        test.setTimeout(120_000);
        const errors = watchErrors(page);
        await page.goto("index.html?hooks=1&nowebgl=1");
        await hooks(page, (y) => y.ready());
        await hooks(page, (y) => y.setText("largest"));
        const cut: string[] = [];
        let slips = 0;
        for (const id of ids) {
          await page.evaluate((firstTurn) => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load({ firstTurn }), id);
          await hooks(page, (y) => y.settled());
          const said = await page.evaluate(() => {
            const slip = document.querySelector<HTMLElement>('[data-region="says"]'), words = slip?.querySelector<HTMLElement>(".enc-says");
            if (slip == null || words == null) return null;
            const range = document.createRange();
            range.selectNodeContents(words);
            const [on, by] = [range.getBoundingClientRect(), slip.getBoundingClientRect()];
            return { whole: on.left >= by.left && on.right <= by.right + 1 && on.top >= by.top && on.bottom <= by.bottom + 1, inside: by.left >= 0 && by.right <= innerWidth && by.bottom <= innerHeight };
          });
          if (said === null) continue;
          slips++;
          if (!said.whole) cut.push(`${id}: cut`);
          if (!said.inside) cut.push(`${id}: off the page`);
        }
        expect(cut).toEqual([]);
        expect(slips).toBeGreaterThan(ids.length / 2);
        expect(errors).toEqual([]);
      });
  
    // Regression (2026-12-24): on a phone what the motorman says of Fingers Farrow lay over how ready he is, at any size of the words.
    for (const text of ["normal", "largest"] as const)
      test(`no lead's words lie over its signs, the words ${text}`, async ({ page }) => {
        test.setTimeout(120_000);
        await page.goto("index.html?hooks=1&nowebgl=1");
        await hooks(page, (y) => y.ready());
        if (text === "largest") await hooks(page, (y) => y.setText("largest"));
        for (const lead of leads) {
          await page.evaluate((lead) => (window as unknown as { __yard: { gallery(s: unknown[], l: unknown[]): Promise<void> } }).__yard.gallery([], [lead]), lead);
          expect(await page.locator("[data-gallery-lead]").count()).toBeGreaterThan(40);
          expect.soft(await leadsCut(page, "[data-gallery-lead]", "data-gallery-lead"), `${lead.w} by ${lead.h}`).toEqual([]);
        }
      });

    /** Those of the relics offered whose name or words stand past their own face, or whose face stands past the page's sides. */
    const relicsCut = (page: Page): Promise<string[]> =>
      page.$$eval("[data-relic-face]", (faces) =>
        faces.flatMap((face) => {
          const by = face.getBoundingClientRect(), name = face.querySelector(".nm")?.textContent ?? "?";
          const past = [...face.querySelectorAll<HTMLElement>(".nm, .tx")].some((e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            const on = range.getBoundingClientRect();
            return on.left < by.left - 1 || on.right > by.right + 1 || on.top < by.top - 1 || on.bottom > by.bottom + 1;
          });
          return past || by.left < 0 || by.right > innerWidth ? [name] : [];
        }),
      );
    const offered = async (page: Page, options: readonly RelicId[], draft: object = {}): Promise<void> => {
      const screen = { screen: "reward", queue: [{ choice: "eliteRelic", options, ...draft }], later: [], followUps: [], bossClosed: false };
      await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(s), { ...newRun(noir, { seed: seed(1), difficulty: "regular" }), screen } as unknown);
      await hooks(page, (y) => y.settled());
    };

    test("every relic's words stand whole where it is offered, and in a draft", async ({ page }) => {
      test.setTimeout(180_000);
      const errors = watchErrors(page);
      await page.goto("index.html?hooks=1&nowebgl=1");
      await hooks(page, (y) => y.ready());
      await hooks(page, (y) => y.setText("largest"));
      const relics = Object.keys(noir.content.relics) as RelicId[];
      await offered(page, relics, { picks: 3, draft: true });
      expect(await page.locator("[data-relic-face]").count()).toBe(relics.length);
      expect(await relicsCut(page)).toEqual([]);
      const cut: string[] = [];
      for (const two of batches(relics, 2)) {
        await offered(page, two);
        expect(await page.locator("[data-relic-face]").count()).toBe(two.length);
        cut.push(...(await relicsCut(page)));
      }
      expect(cut).toEqual([]);
      expect(errors).toEqual([]);
    });
  });
