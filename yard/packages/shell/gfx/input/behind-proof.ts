// A control behind a click proved on the game's own frames (page.ts `Gesture.behind`; the owner, LN539, on a shop's card
// removal: "should only show your deck when you click and should allow you to back out"), by the mouse in the desk's
// play spec and by a finger in the phone's. On the first frame of each page kind where a control that opens one stands,
// for each such control (each opener: a shop may open its removals and its upgrades), each element of it drawn opened
// and backed out of by its marked way back with nothing changed (gfx/drive.ts `backOut`); a second press where each was
// pressed, while it opens and once open, takes nothing (`pressAgain`: a double click, two quick taps; the page loaded
// afresh after each); then an action behind it opened again and taken (`perform`), the game moved by it.

import type { Page } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import type { By } from "../drive.ts";
import { backOut, behindNow, perform, pressAgain, still } from "../drive.ts";
import { ACT_MS } from "./finger.ts";

type Win = { __yard: ShellHooks };

/** The page loaded again from its address, its hooks ready: what a second press opened over the page (a popout, a panel) is gone. */
export async function reload(page: Page): Promise<void> {
  await page.reload();
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/**
 * What was proved, a line per page kind and opener: the frame, what each step met. Empty where no frame has a control
 * behind a click. `fresh` loads the page afresh (the page's own reload, by default).
 */
export async function proveBehind(page: Page, by: By, fresh: (page: Page) => Promise<void> = reload): Promise<string[]> {
  const frames = await page.evaluate(() =>
    (window as unknown as Win).__yard
      .frames()
      .filter((f) => f.save !== null && f.tags.every((t) => !t.startsWith("drawer:")))
      .map((f) => ({ id: f.id, save: f.save })),
  );
  const load = async (save: unknown) => {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await still(page);
  };
  const proved = new Map<string, string>();
  for (const f of frames) {
    await load(f.save);
    // A page under a panel (a scene the run plays) is not one a player acts on until they go on from it.
    const [kind, over] = await page.evaluate(() => [document.body.getAttribute("data-page-kind"), document.body.getAttribute("data-page-over")]);
    if (kind === null || over !== null) continue;
    // Each opener on the page once, by the first action behind it.
    const openers = new Map<string, { readonly key: string; readonly n: number }>();
    for (const b of await behindNow(page)) if (!openers.has(b.behind)) openers.set(b.behind, { key: b.key, n: b.openers });
    for (const [behind, { key, n }] of openers) {
      const id = `${kind} ${behind}`;
      if (proved.has(id)) continue;
      const said: string[] = [];
      // Every element the opener names that is drawn opens what holds the action, and backs out of it; and pressed twice
      // takes nothing (the kit verifier, round 2, 2026-12-20: only the first was pressed twice, so a deck drawn where the
      // second stood passed). A second press may leave what it opened open: the page is loaded afresh after each.
      for (let nth = 0; nth < n; nth++) said.push(await backOut(page, key, by, nth));
      for (let nth = 0; nth < n; nth++) {
        said.push(await pressAgain(page, key, by, nth));
        await fresh(page);
        await load(f.save);
      }
      const was = await page.evaluate(() => (window as unknown as Win).__yard.revision());
      await perform(page, key, by);
      await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() !== r, was, { timeout: ACT_MS }).catch(() => {
        throw new Error(`${f.id}: ${key} opened again by ${behind} and pressed, and the game did not move in ${ACT_MS / 1000} s`);
      });
      await still(page);
      proved.set(id, `${kind} (frame ${f.id}): ${said.join("; ")}; opened again, ${key} taken`);
      await load(f.save);
    }
  }
  return [...proved.values()];
}
