import type { Page } from "@playwright/test";

export type DragPage = {
  locator(selector: string): Pick<ReturnType<Page["locator"]>, "boundingBox">;
  readonly mouse: Pick<Page["mouse"], "move" | "down" | "up">;
  waitForFunction: Page["waitForFunction"];
};

/** Waits until a card has stood still for two frames: a hand that closes up moves its neighbour under the pointer. */
const stands = (page: DragPage, selector: string): Promise<unknown> =>
  page.waitForFunction((sel) => {
    const at = () => {
      const b = document.querySelector(sel)?.getBoundingClientRect();
      return b === undefined ? null : [b.x, b.y, b.width, b.height].map(Math.round).join();
    };
    const next = () => new Promise<string | null>((done) => requestAnimationFrame(() => done(at())));
    const was = at();
    return next().then(async (one) => was !== null && one === was && (await next()) === was);
  }, selector);

export async function dragPlay(page: DragPage, card: number, target: number | null): Promise<void> {
  await page.mouse.move(0, 0);
  await stands(page, `[data-select="${card}"]`);
  const from = await page.locator(`[data-select="${card}"]`).boundingBox();
  const to = await page.locator(target === null ? '[data-region="stage"]' : `[data-enemy-uid="${target}"]`).boundingBox();
  if (!from || !to) throw new Error(`Cannot drag card ${card} to ${target ?? "stage"}`);
  await page.mouse.move(from.x + 12, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
}
