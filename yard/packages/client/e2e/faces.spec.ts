// Every card face fits (SPEC §5.6: text never clipped). Regression
// (2026-12-03, VERIFY-client defect 3): at the 1024 hand size, 120 by 180,
// nine rules texts were cut mid-sentence and about 70 names were cut with no
// ellipsis; at 152 by 212 Leap of Logic's text ran under the spend band and
// seventeen upgraded names lost their "+". The gallery hook draws every card,
// plain and upgraded, with the client's own Card at both hand sizes and the
// inspect panel's 1.6 times, and each name, text and "+" must sit whole on its face.

import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "./helpers.ts";

// Both skins: B's frame (name bar, 2:1 picture window, type tag) and A's (type by shape) give the text different room.
for (const look of ["B", "A"] as const) test(`every card's name, text and + fit its face at every size the game draws it, skin ${look}`, async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(`index.html?hooks=1&skin=${look}`);
  await hooks(page, (y) => y.ready());
  await page.evaluate(() =>
    (window as unknown as { __yard: { gallery(s: readonly { w: number; h: number }[]): Promise<void> } }).__yard.gallery([
      { w: 152, h: 212 },
      { w: 120, h: 180 },
      { w: 243, h: 339 },
    ]),
  );
  const report = await page.evaluate(() => {
    const cut: string[] = [];
    let faces = 0;
    for (const c of document.querySelectorAll<HTMLElement>("[data-gallery-card]")) {
      faces++;
      const size = c.closest<HTMLElement>("[data-gallery]")!.dataset["gallery"];
      const id = `${size} ${c.dataset["galleryCard"]}`;
      const name = c.querySelector<HTMLElement>("[data-card-name]")!;
      const text = c.querySelector<HTMLElement>(".enc-text")!;
      if (name.scrollWidth > name.clientWidth + 1 || name.scrollHeight > name.clientHeight + 1) cut.push(`${id}: name`);
      if (text.scrollHeight > text.clientHeight + 1) cut.push(`${id}: text`);
      const plus = c.querySelector<HTMLElement>("[data-plus]");
      if (c.dataset["galleryCard"]!.endsWith("+")) {
        const box = c.getBoundingClientRect();
        const p = plus?.getBoundingClientRect();
        if (p === undefined || p.width < 2 || p.right > box.right - 3) cut.push(`${id}: +`);
      }
      // Nothing under 11 px (SPEC §15, every shot).
      for (const el of [name, text]) if (Number.parseFloat(getComputedStyle(el).fontSize) < 11) cut.push(`${id}: under 11 px`);
    }
    return { faces, cut };
  });
  expect(report.faces).toBeGreaterThan(300);
  expect(report.cut).toEqual([]);
  expect(errors).toEqual([]);
});

// Regression (2026-12-03, VERIFY-client defect 5): at 1280 by 720 the player plate's first row, "AUGIE HP 70/70", was
// cut through its top on every encounter, and the Fence's sixth card, its price and BUY ran off the screen.
test("at 1280 by 720 the player plate's rows and the Fence's six cards fit", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  await hooks(page, (y) => y.settle());
  const plate = await page.locator("[data-region=player-plate]").evaluate((e) => ({ scroll: e.scrollHeight, client: e.clientHeight }));
  expect(plate.scroll).toBeLessThanOrEqual(plate.client + 1);
  await hooks(page, (y) => y.load({ example: "the-fence", at: 1 }));
  await expect(page.locator("body")).toHaveAttribute("data-screen", "fence");
  const right = await page.locator("[data-region=fence-cards] [data-offer]").evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().right)));
  expect(right).toBeLessThanOrEqual(1280);
  for (const buy of await page.locator("[data-region=fence-cards] [data-offer] button").all()) await expect(buy).toBeInViewport({ ratio: 1 });
  expect(errors).toEqual([]);
});

// Regression (2026-12-03, VERIFY-client defect 14): on a six-lead board at 1440 the cards are 221 px wide, and seven lead
// texts overflowed even at 11 px. Every lead, plain and soured, fits at the board's narrowest card at each size: its
// face (picture, name, hook, facts, FOLLOW) and, turned over, its whole text (screen R4).
for (const size of [
  { width: 1440, height: 900, lead: { w: 221, h: 548 } },
  { width: 1024, height: 768, lead: { w: 238, h: 496 } },
]) {
  test(`every lead's text fits a ${size.lead.w} px card at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await page.evaluate((lead) => (window as unknown as { __yard: { gallery(s: unknown[], l: unknown[]): Promise<void> } }).__yard.gallery([], [lead]), size.lead);
    const cut = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-gallery-lead]")].flatMap((c) => {
        const over = (e: HTMLElement | null) => e !== null && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
        const parts = [".lead-body", ".lead-text", ".lead-hook", ".lead-title", ".lead-facts"].map((q) => c.querySelector<HTMLElement>(q));
        return parts.some(over) ? [c.dataset["galleryLead"]] : [];
      }),
    );
    expect(await page.locator("[data-gallery-lead]").count()).toBeGreaterThan(40);
    expect(await page.locator("[data-gallery-lead] [data-lead-text]").count()).toBeGreaterThan(20);
    expect(cut).toEqual([]);
    expect(errors).toEqual([]);
  });
}
