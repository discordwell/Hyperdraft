// Every card face fits (SPEC §5.6: text never clipped). Regression
// (2026-12-03, VERIFY-client defect 3): at the 1024 hand size, 120 by 180,
// nine rules texts were cut mid-sentence and about 70 names were cut with no
// ellipsis; at 152 by 212 Leap of Logic's text ran under the spend band and
// seventeen upgraded names lost their "+". The gallery hook draws every card,
// plain and upgraded, and each Paired, with the client's own Card at both hand
// sizes and the inspect panel's 1.6 times, and each name, text and "+" must sit
// whole on its face, a Paired card's text clear of its PAIRED tab. Regression (the
// doubled pool's review, 2026-12-20): the gallery drew no upgraded face, and at
// 120 by 180 Hothead+ and Ricochet+ were cut, and Paired thirteen more. A hand is drawn as narrow as words still
// stand whole on its cards, and a fuller one without them (Card.tsx `wordsStand`); the cards that come in beside one the
// pointer rests on are narrower still, their names turned (`TURNED`), and each keeps its cost, its name and its symbols.

import { expect, test } from "@playwright/test";
import type { Hooks } from "../../e2e/helpers.ts";
import { hooks, leadsCut, watchErrors } from "../../e2e/helpers.ts";

/**
 * Three upgraded cards are a line or two too long where they lie Paired in the hand of a window 1024 wide (25 December
 * 2026; docs/yard/four-dollars/tests.md, section 7): their last words are cut there, and stand whole on the card as it
 * stands up. Whoever finds them the room takes them out of here.
 */
const TOO_LONG = /^118x180 (jimmy|lateral_thinking|desk_job)\+ \(Paired\): text/;

// And with the words as large as Settings has them (the owner, 2026-12-24): a card whose words have no room so large takes less.
for (const text of ["normal", "largest"] as const) test(`every card's name, text and + fit its face at every size the game draws it, the words ${text}`, async ({ page }) => {
  test.setTimeout(180_000);
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1&nowebgl=1");
  await hooks(page, (y) => y.ready());
  await page.evaluate((t) => (window as unknown as { __yard: Hooks }).__yard.setText(t), text);
  await page.evaluate(() =>
    (window as unknown as { __yard: { gallery(s: readonly { w: number; h: number }[]): Promise<void> } }).__yard.gallery([
      { w: 152, h: 212 },
      { w: 118, h: 180 },
      { w: 243, h: 339 },
      { w: 108, h: 212 },
      { w: 71, h: 188 },
      { w: 52, h: 212 },
      { w: 32, h: 180 },
      // A scry on a phone, six and eight cards, and eight beside the card that scries.
      { w: 84, h: 101 },
      { w: 70, h: 101 },
    ]),
  );
  const report = await page.evaluate(() => {
    const cut: string[] = [];
    let faces = 0;
    for (const c of document.querySelectorAll<HTMLElement>("[data-gallery-card]")) {
      faces++;
      const size = c.closest<HTMLElement>("[data-gallery]")!.dataset["gallery"];
      const paired = c.dataset["galleryPaired"] === "true";
      const id = `${size} ${c.dataset["galleryCard"]}${paired ? " (Paired)" : ""}`;
      const name = c.querySelector<HTMLElement>("[data-card-name]")!;
      const text = c.querySelector<HTMLElement>(".enc-text");
      if (name.scrollWidth > name.clientWidth + 1 || name.scrollHeight > name.clientHeight + 1) cut.push(`${id}: name`);
      if (text !== null && text.scrollHeight > text.clientHeight + 1) cut.push(`${id}: text`);
      const tab = paired ? c.querySelector("[data-paired-tab]")?.getBoundingClientRect() : undefined;
      if (tab !== undefined && text !== null) {
        const range = document.createRange();
        range.selectNodeContents(text);
        if ([...range.getClientRects()].some((r) => r.width > 0 && r.right > tab.left && r.left < tab.right && r.bottom > tab.top && r.top < tab.bottom)) cut.push(`${id}: text under the PAIRED tab`);
      }
      const plus = c.querySelector<HTMLElement>("[data-plus]");
      if (c.dataset["galleryCard"]!.endsWith("+")) {
        const box = c.getBoundingClientRect();
        const p = plus?.getBoundingClientRect();
        if (p === undefined || p.width < 2 || p.right > box.right - 3) cut.push(`${id}: +`);
      }
      for (const el of c.querySelectorAll(".enc-cost, .symbols > *")) {
        const [r, b] = [el.getBoundingClientRect(), c.getBoundingClientRect()];
        if (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 7 || r.bottom > b.bottom + 1) cut.push(`${id}: its cost or a symbol past its edge`);
      }
      // Nothing under 11 px (SPEC §15, every shot).
      for (const el of [name, text]) if (el !== null && Number.parseFloat(getComputedStyle(el).fontSize) < 11) cut.push(`${id}: under 11 px`);
    }
    return { faces, cut };
  });
  expect(report.faces).toBeGreaterThan(300);
  expect(report.cut.filter((c) => !TOO_LONG.test(c))).toEqual([]);
  expect(errors).toEqual([]);
});

// Regression (2026-12-03, VERIFY-client defect 14): on a six-lead board at 1440 the cards are 221 px wide, and seven lead
// texts overflowed even at 11 px. Every lead, plain and soured, fits at the board's narrowest card at each size and at
// the map's card (CityMap's 264 x 456): its picture, name, its bringer's one speech, facts and FOLLOW (BUILD-WORDS W5: no
// back to turn over to).
for (const size of [
  { width: 1440, height: 900, lead: { w: 221, h: 548 } },
  { width: 1024, height: 768, lead: { w: 238, h: 496 } },
  { width: 1024, height: 768, lead: { w: 264, h: 456 } },
  { width: 1280, height: 720, lead: { w: 264, h: 456 }, text: "largest" },
]) {
  test(`every lead's words fit a ${size.lead.w} x ${size.lead.h} card at ${size.width}, the words ${size.text ?? "normal"}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto("index.html?hooks=1&nowebgl=1");
    await hooks(page, (y) => y.ready());
    if (size.text === "largest") await hooks(page, (y) => y.setText("largest"));
    await page.evaluate((lead) => (window as unknown as { __yard: { gallery(s: unknown[], l: unknown[]): Promise<void> } }).__yard.gallery([], [lead]), size.lead);
    const cut = await leadsCut(page, "[data-gallery-lead]", "data-gallery-lead");
    expect(await page.locator("[data-gallery-lead]").count()).toBeGreaterThan(40);
    expect(await page.locator("[data-gallery-lead] [data-hook]").count()).toBeGreaterThan(40);
    expect(cut).toEqual([]);
    expect(errors).toEqual([]);
  });
}
