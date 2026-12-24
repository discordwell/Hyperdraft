import type { Page } from "@playwright/test";

export type DragPage = {
  locator(selector: string): Pick<ReturnType<Page["locator"]>, "boundingBox">;
  readonly mouse: Pick<Page["mouse"], "move" | "down" | "up">;
  waitForFunction: Page["waitForFunction"];
  evaluate: Page["evaluate"];
};

/**
 * Where on the stage a card that needs nobody is let go: the point farthest from every foe, box and step, for one let go
 * on a man may be his answer and not a play (encounter/places.ts).
 */
export const openGround = (page: Pick<DragPage, "evaluate">): Promise<{ readonly x: number; readonly y: number }> =>
  page.evaluate(() => {
    const stage = document.querySelector('[data-region="stage"]')!.getBoundingClientRect();
    const taken = [...document.querySelectorAll("[data-enemy-uid], [data-answer-of], [data-step-key], [data-control=optional-first]")].map((e) => e.getBoundingClientRect());
    const far = (x: number, y: number): number => Math.min(...taken.map((r) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom))));
    let best = { x: stage.left + stage.width / 2, y: stage.top + stage.height / 2, far: -1 };
    for (let i = 1; i < 20; i++)
      for (let j = 4; j < 12; j++) {
        const x = stage.left + (stage.width * i) / 20;
        const y = stage.top + (stage.height * j) / 20;
        if (far(x, y) > best.far) best = { x, y, far: far(x, y) };
      }
    return { x: best.x, y: best.y };
  });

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
  const foe = target === null ? null : await page.locator(`[data-enemy-uid="${target}"]`).boundingBox();
  const to = target === null ? await openGround(page) : foe && { x: foe.x + foe.width / 2, y: foe.y + foe.height / 2 };
  if (!from || !to) throw new Error(`Cannot drag card ${card} to ${target ?? "stage"}`);
  await page.mouse.move(from.x + 12, from.y + from.height / 2);
  // With the pointer over the hand no card slides any more: what still did has come to rest here, and it is pressed where it is now.
  await stands(page, `[data-select="${card}"]`);
  const now = await page.locator(`[data-select="${card}"]`).boundingBox();
  if (now) await page.mouse.move(now.x + now.width / 2, now.y + now.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}
