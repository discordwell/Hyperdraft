// The Rules control is one press away on every scripted frame of a game that gives its terms (ui/RunBar.tsx
// `RulesControl`): on each, a Rules control that no inert layer holds, drawn, and the first thing at its centre. On a
// phone held landscape and on the desk, in both browsers (the touch projects; the desk describe turns touch off).
// Regression (shell-mend, 2026-12-20; the owner: "I should be able to ask it to explain how a particular mechanic
// works"): on 6 of bench-wiki's 28 frames (the new-run page, the introduction's three pages, the fight's deck drawer, the
// ending) none was.
// Each is drawn as a control: no taller than two taps, and as tall as a control beside it in its row. Regression
// (shell-mend verify, round 1): on the introduction with no pictures it stood as a bar 44 px wide from under CONTINUE to
// the window's foot; on the desk, in a drawer's head, an 18 px pill at the top of the 44 px row.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

/** What opens the rules in one press: the Rules control, and beside a card read over the page, its way to its own page there (ui/card/page.tsx). */
const RULES = '[data-control="rules"], [data-control="card-page"]';

/** The most one frame may take to be set up and read, on a machine with no graphics card. */
const PAGE_MS = 8_000;

/**
 * The frames on which no Rules control is one press away, by id, and each one drawn as no control is (`<id>: why`);
 * null for a game that gives no terms.
 */
async function unreached(page: Page): Promise<string[] | null> {
  await opened(page);
  if ((await page.locator('[data-control="rules"]').count()) === 0) return null;
  // Not read: a moment inside a replay, which stands only on a held clock; a story's picture, where a game may take no press
  // but the two that carry it on; and on a phone a card picked up, whose words may stand over the bar until it is put down.
  const frames = await page.evaluate(() => {
    const phone = document.querySelector('[data-region="app"][data-form="phone"]') !== null;
    const left = phone ? /^(moment:|scene|aim:)/ : /^(moment:|scene)/;
    return (window as unknown as Win).__yard.frames().filter((f) => !f.tags.some((t) => left.test(t))).map((f) => ({ id: f.id, tags: f.tags }));
  });
  // A page of a game with a drawn stage takes some seconds here, and a big game scripts a hundred of them.
  test.setTimeout(60_000 + frames.length * PAGE_MS);
  const out: string[] = [];
  for (const f of frames) {
    await page.evaluate((id) => {
      const w = window as unknown as Win;
      const fr = w.__yard.frames().find((x) => x.id === id)!;
      return w.__yard.loadSave(fr.save).then(() => w.__yard.place(fr.tags));
    }, f.id);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    const read = await page.evaluate((rules) => {
      // A frame with the wiki open is in the rules already.
      if (document.querySelector("[data-region=wiki]") !== null) return { reached: true, drawn: [] as string[] };
      const live = [...document.querySelectorAll<HTMLElement>(rules)].filter((el) => {
        if (el.closest("[inert]") !== null) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return false;
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return at !== null && (at === el || el.contains(at));
      });
      const drawn = live.flatMap((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 88) return [`a bar ${Math.round(r.width)}x${Math.round(r.height)}`];
        // In a row of controls (a drawer's head, the introduction's foot); the run bar and the corner are drawn to their own height.
        const beside = el.closest("[data-region=run-bar], [data-region=corner]") !== null ? [] : [...(el.parentElement?.children ?? [])].filter((c) => c !== el && c.matches("button, [data-control]"));
        const tallest = Math.max(0, ...beside.map((c) => c.getBoundingClientRect().height));
        return r.height < tallest - 1 ? [`${Math.round(r.height)} px tall beside a control ${Math.round(tallest)} px tall`] : [];
      });
      return { reached: live.length > 0, drawn };
    }, RULES);
    if (!read.reached) out.push(f.id);
    for (const d of read.drawn) out.push(`${f.id}: ${d}`);
  }
  return out;
}

test.use({ viewport: { width: 844, height: 390 } });

test("on a phone, every frame has a Rules control one press away", async ({ page }) => {
  const out = await unreached(page);
  test.skip(out === null, "the game gives no terms");
  expect(out).toEqual([]);
});

test.describe("on the desk", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1, viewport: { width: 1440, height: 900 } });
  test("every frame has a Rules control one press away", async ({ page }) => {
    const out = await unreached(page);
    test.skip(out === null, "the game gives no terms");
    expect(out).toEqual([]);
  });
});
