// A control behind a click proved on the game's own frames (page.ts `Gesture.behind`; the owner, LN539, on a shop's card
// removal: "should only show your deck when you click and should allow you to back out"), by the mouse in the desk's
// play spec and by a finger in the phone's: on the first frame of each page kind where a legal action's control stands
// behind a click, the action opened, backed out of by its marked way back with nothing changed (gfx/drive.ts
// `backOut`), opened again and taken (`perform`), the game moved by it.

import type { Page } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import type { By } from "../drive.ts";
import { backOut, behindNow, perform, still } from "../drive.ts";
import { ACT_MS } from "./finger.ts";

type Win = { __yard: ShellHooks };

/** What was proved, a line per page kind: the frame, the action, and what its way back did. Empty where no frame has one. */
export async function proveBehind(page: Page, by: By): Promise<string[]> {
  const frames = await page.evaluate(() =>
    (window as unknown as Win).__yard
      .frames()
      .filter((f) => f.save !== null && f.tags.every((t) => !t.startsWith("drawer:")))
      .map((f) => ({ id: f.id, save: f.save })),
  );
  const proved = new Map<string, string>();
  for (const f of frames) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
    await still(page);
    // A page under a panel (a scene the run plays) is not one a player acts on until they go on from it.
    const [kind, over] = await page.evaluate(() => [document.body.getAttribute("data-page-kind"), document.body.getAttribute("data-page-over")]);
    if (kind === null || over !== null || proved.has(kind)) continue;
    const first = (await behindNow(page))[0];
    if (first === undefined) continue;
    const said = await backOut(page, first.key, by);
    const was = await page.evaluate(() => (window as unknown as Win).__yard.revision());
    await perform(page, first.key, by);
    await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() !== r, was, { timeout: ACT_MS }).catch(() => {
      throw new Error(`${f.id}: ${first.key} opened again by ${first.behind} and pressed, and the game did not move in ${ACT_MS / 1000} s`);
    });
    await still(page);
    proved.set(kind, `${kind} (frame ${f.id}): ${said}; opened again, ${first.key} taken`);
  }
  return [...proved.values()];
}
