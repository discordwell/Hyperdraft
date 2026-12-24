// The run's introduction on a phone held on its side: on every screen of it, at every size a phone gives it, what goes on
// from the screen (SKIP, Rules, CONTINUE) stands inside the window with its word whole inside its own edges, by a finger,
// in both browsers.
// Regression (2026-12-22): beside two short lines the picture kept its widest share, the row of controls had no room, and
// CONTINUE ran out over its own button's side at 750 by 340 and by a letter at 712 by 300 (ui/Frame.tsx `PhoneScene`).

import { expect, test } from "@playwright/test";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

/** The phones' sizes, and the least a phone's browser leaves its page (an iPhone SE's Safari). */
const SIZES = [...PHONE_GRID, [712, 300]] as const;

for (const [width, height] of SIZES)
  test.describe(`at ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });
    test("each control of the introduction holds its own word", async ({ page }) => {
      await opened(page);
      const phone = await page.evaluate(() => document.querySelector('[data-region="app"][data-form="phone"]') !== null);
      test.skip(!phone, "the game draws no phone form");
      const screens = await page.evaluate(() =>
        (window as unknown as Win).__yard
          .frames()
          .filter((f) => f.save !== null && f.tags.includes("intro"))
          .map((f) => f.id),
      );
      test.skip(screens.length === 0, "the game's introduction has no screens");
      const faults: string[] = [];
      for (const id of screens) {
        await page.evaluate((i) => {
          const w = window as unknown as Win;
          const f = w.__yard.frames().find((x) => x.id === i)!;
          return w.__yard.loadSave(f.save).then(() => w.__yard.place(f.tags));
        }, id);
        await page.evaluate(() => (window as unknown as Win).__yard.settled());
        faults.push(
          ...(await page.evaluate((said) => {
            const out: string[] = [];
            const controls = [...document.querySelectorAll<HTMLElement>("[data-region=intro] button")];
            if (controls.length === 0) out.push(`${said}: no control drawn`);
            for (const el of controls) {
              const b = el.getBoundingClientRect();
              const words = document.createRange();
              words.selectNodeContents(el);
              const w = words.getBoundingClientRect();
              const name = el.getAttribute("data-control") ?? el.textContent;
              if (b.left < -0.5 || b.top < -0.5 || b.right > innerWidth + 0.5 || b.bottom > innerHeight + 0.5) out.push(`${said}: ${name} stands past the window`);
              if (w.left < b.left - 0.5 || w.right > b.right + 0.5) out.push(`${said}: ${name} is ${Math.round(b.width)} px wide and its word ${Math.round(w.width)}`);
            }
            return out;
          }, id)),
        );
      }
      expect(faults).toEqual([]);
    });
  });
