// A control behind a click proved on the game's own frames (page.ts `Gesture`'s `via`; the owner, LN539, on a shop's
// card removal: "should only show your deck when you click and should allow you to back out"), by the mouse in the
// desk's play spec and by a finger in the phone's. On the first frame of each page kind where a way to one starts, for
// each such way (each opener: a shop may open its removals and its upgrades; a way of more than one control, from the
// last of them drawn), each element of its way in drawn: the way opened a control at a time and each part backed out
// of by its own marked way back with nothing changed (gfx/drive.ts `backOut`; every element drawn of each control of
// the way); a second press where each control of the way was pressed, while it opens and once open, takes nothing
// (`pressAgain`: a double click, two quick taps; every element of each control of the way drawn, the page loaded afresh
// after each); then an action behind it opened again and taken (`perform`), the game moved by it.

import type { Page } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import type { By } from "../drive.ts";
import { backOut, behindNow, perform, pressAgain, still, wayDrawn } from "../drive.ts";
import { wayKind } from "../controls.ts";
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
    // Each way on the page once (its controls from the one drawn now), by the first action behind it; a way through each
    // card of an opened deck is one way (2026-12-22: 17 cards, each its own, ran past the spec's five minutes).
    const openers = new Map<string, { readonly key: string; readonly n: number; readonly depth: number }>();
    for (const b of await behindNow(page)) if (!openers.has(wayKind(b.via))) openers.set(wayKind(b.via), { key: b.key, n: b.openers, depth: b.via.length });
    for (const [way, { key, n, depth }] of openers) {
      const id = `${kind} ${way}`;
      if (proved.has(id)) continue;
      const said: string[] = [];
      // Every element the way in names that is drawn opens what holds the action, and backs out of it; and each control
      // of the way pressed twice takes nothing (the kit verifier, round 2, 2026-12-20: only the first was pressed twice,
      // so a deck drawn where the second stood passed). A second press may leave what it opened open: the page is loaded
      // afresh after each.
      for (let nth = 0; nth < n; nth++) said.push(await backOut(page, key, by, nth));
      // Every element drawn of every control of the way, past the way in too (the kit verifier of harness-via, round 1,
      // 2026-12-20: only the first drawn past it was pressed, so a second CARDS that opened nothing passed on a game
      // whose frames start no way part-way): how many each names drawn, read as the way opens.
      const counts = depth > 1 ? await wayDrawn(page, key, by) : [n];
      if (depth > 1) {
        await fresh(page);
        await load(f.save);
      }
      // Every element drawn past the way in backs out too (the kit verifier of harness-via, round 2, 2026-12-21: a second
      // CARDS whose column had no BACK passed on a game whose frames start no way part-way).
      for (let d = 1; d < depth; d++) for (let nth = 1; nth < (counts[d] ?? 1); nth++) said.push(await backOut(page, key, by, nth, d));
      for (let d = 0; d < depth; d++)
        for (let nth = 0; nth < (counts[d] ?? 1); nth++) {
          said.push(await pressAgain(page, key, by, nth, d));
          await fresh(page);
          await load(f.save);
        }
      const was = await page.evaluate(() => (window as unknown as Win).__yard.revision());
      await perform(page, key, by);
      await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() !== r, was, { timeout: ACT_MS }).catch(() => {
        throw new Error(`${f.id}: ${key} opened again by ${way} and pressed, and the game did not move in ${ACT_MS / 1000} s`);
      });
      await still(page);
      proved.set(id, `${kind} (frame ${f.id}): ${said.join("; ")}; opened again, ${key} taken`);
      await load(f.save);
    }
  }
  return [...proved.values()];
}
