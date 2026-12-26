// A card that takes a target is played by click then click, by a drag, by tap then tap and by a finger's drag (the owner,
// ledger LN503), on a fight of the game served, in both browsers.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Gesture, ShellHooks } from "../../src/page.ts";
import { holding } from "../holding.ts";
import type { Finger, Point } from "./finger.ts";
import { ACT_MS, AIMED, cardsUp, centre, fightWhere, finger, handOfPresses, opened, revision, tap } from "./finger.ts";

test.skip(!process.env["YARD_GAME"], "no game is served: the contract page has no fight");

/**
 * A hand card with a target that a press picks up, where it is pressed, and the place it can be played on; null where the fight
 * has none. Pressed on a word of its text that has a meaning, where it has one: that picks it up too, and explains nothing.
 */
const pickable = (): { readonly at: Point; readonly uid: string; readonly to: string } | null => {
  const y = (window as unknown as { __yard: ShellHooks }).__yard;
  const parts = (g: Gesture | null): readonly Gesture[] => (g === null ? [] : g.kind === "steps" ? g.steps.flatMap(parts) : [g]);
  const drags = y.legal().flatMap((l) => parts(y.gesture(l.key)).flatMap((g) => (g.kind === "drag" ? [g] : [])));
  for (const card of document.querySelectorAll<HTMLElement>('[data-control="aim"]:not(:disabled) [data-card-zone=hand]')) {
    // The stage, where a card with no target goes, is wider than half the window; a foe's place is not.
    const to = drags.find((d) => card.matches(d.from) && (document.querySelector(d.to)?.getBoundingClientRect().width ?? innerWidth) < innerWidth / 2)?.to;
    const r = card.getBoundingClientRect(), word = card.querySelector("[data-term]")?.getBoundingClientRect();
    const at = word !== undefined && word.width > 0 ? { x: word.left + word.width / 2, y: word.top + word.height / 2 } : { x: r.left + r.width / 2, y: r.top + r.height * 0.6 };
    if (to !== undefined && document.elementFromPoint(at.x, at.y)?.closest("[data-card-zone=hand]") === card) return { at, uid: card.dataset["cardUid"]!, to };
  }
  return null;
};

/** The mouse, as a finger is held and moved. It comes up only once it is down: on a slow page it is still on its way there as a tap lets go. */
function mouse(page: Page): Finger {
  let down = Promise.resolve();
  return { down: (p) => (down = page.mouse.move(p.x, p.y).then(() => page.mouse.down())), move: (p) => page.mouse.move(p.x, p.y), up: () => down.then(() => page.mouse.up()), cancel: async () => undefined, pinch: async () => undefined };
}

function plays(by: (page: Page, browser: string) => Promise<Finger>): void {
  for (const how of ["a press on it, then one on the target", "a drag onto the target"] as const)
    test(`plays a targeted card by ${how}`, async ({ page, browserName }) => {
      await opened(page);
      const card = await fightWhere(page, pickable, handOfPresses, AIMED).catch(() => null);
      test.skip(card === null, "no hand card of the game's fights with a target picks up on a press");
      const { at, uid, to } = card!, before = await revision(page), target = await centre(page, to), f = await by(page, browserName);
      if (how.startsWith("a press")) {
        await tap(f, at);
        await expect.poll(() => cardsUp(page), "the card is up").toEqual([uid]);
        await tap(f, target);
      } else {
        await f.down(at);
        for (let i = 1; i <= 12; i++) await f.move({ x: at.x + ((target.x - at.x) * i) / 12, y: at.y + ((target.y - at.y) * i) / 12 });
        await f.move(await holding(page, target));
        await f.up();
      }
      await expect.poll(() => revision(page), { message: "the card is played", timeout: ACT_MS }).not.toBe(before);
      await expect(page.locator(`[data-card-zone=hand][data-card-uid="${uid}"]`)).toHaveCount(0);
    });
}

test.describe("a finger", () => plays(finger));
test.describe("a mouse", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
  plays(async (page) => mouse(page));
});
