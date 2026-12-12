import type { Page } from "@playwright/test";

export type DragPage = {
  locator(selector: string): Pick<ReturnType<Page["locator"]>, "boundingBox">;
  readonly mouse: Pick<Page["mouse"], "move" | "down" | "up">;
};

export async function dragPlay(page: DragPage, card: number, target: number | null): Promise<void> {
  await page.mouse.move(0, 0);
  const from = await page.locator(`[data-select="${card}"]`).boundingBox();
  const to = await page.locator(target === null ? '[data-region="stage"]' : `[data-enemy-uid="${target}"]`).boundingBox();
  if (!from || !to) throw new Error(`Cannot drag card ${card} to ${target ?? "stage"}`);
  await page.mouse.move(from.x + 12, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
}
