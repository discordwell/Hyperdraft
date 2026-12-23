import type { Page } from "@playwright/test";

export type DragPage = {
  locator(selector: string): Pick<ReturnType<Page["locator"]>, "boundingBox">;
  readonly mouse: Pick<Page["mouse"], "move" | "down" | "up">;
  waitForFunction: Page["waitForFunction"];
};

/**
 * Waits until a card stands still under the pointer: no card of the hand slides along the row, and this one has not moved
 * for six frames. A card pressed while it slides takes no press (src/encounter/drag.ts pressCard), and on a slow page the
 * hand can begin to close up later than six frames after the pointer has left it.
 */
const stands = (page: DragPage, selector: string): Promise<unknown> =>
  page.waitForFunction(async (sel) => {
    const at = () => {
      const b = document.querySelector(sel)?.getBoundingClientRect();
      return b === undefined ? null : [b.x, b.y, b.width, b.height].map(Math.round).join();
    };
    const slides = () => [...document.querySelectorAll(".enc-hand-card")].some((c) => c.getAnimations().some((a) => "transitionProperty" in a && a.transitionProperty === "left"));
    const next = () => new Promise<string | null>((done) => requestAnimationFrame(() => done(at())));
    const was = at();
    for (let i = 0; i < 6; i++) if (slides() || (await next()) !== was) return false;
    return was !== null && !slides();
  }, selector);

export async function dragPlay(page: DragPage, card: number, target: number | null): Promise<void> {
  await page.mouse.move(0, 0);
  await stands(page, `[data-select="${card}"]`);
  const from = await page.locator(`[data-select="${card}"]`).boundingBox();
  const to = await page.locator(target === null ? '[data-region="stage"]' : `[data-enemy-uid="${target}"]`).boundingBox();
  if (!from || !to) throw new Error(`Cannot drag card ${card} to ${target ?? "stage"}`);
  await page.mouse.move(from.x + 12, from.y + from.height / 2);
  // With the pointer over the hand no card slides any more: what still did has come to rest here, and it is pressed where it is now.
  await stands(page, `[data-select="${card}"]`);
  const now = await page.locator(`[data-select="${card}"]`).boundingBox();
  if (now) await page.mouse.move(now.x + now.width / 2, now.y + now.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
}
