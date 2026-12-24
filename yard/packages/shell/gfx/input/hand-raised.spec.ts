// A card of the hand that is up is what a press on it meets: no part of it lies under a control that ends the turn.
// Regression (2026-12-24, a game that lands on a foe by a strip of paper under his health): the strips lay over the head of
// the card one had raised, and a press there landed the line and ended the turn. Asked of the page by `elementFromPoint`,
// over a card pointed at and one picked up, in every place of the hand.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { pageFrames } from "../frames.ts";
import { cardsUp } from "./finger.ts";
import type { ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no hand");
test.slow();

/** How many points across and down a card it is asked of. */
const ACROSS = 9, DOWN = 15;
/** Full hands first, then whatever fight there is. */
const FULL = ["fight-hand-10", "fight-hand-15"];

const settle = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.settled());
const places = (page: Page) =>
  page.evaluate(() => [...new Map([...document.querySelectorAll<HTMLElement>('[data-card-zone="hand"][data-card-uid]')].map((e) => {
    const b = (e.closest("[data-hand-place]") ?? e).getBoundingClientRect();
    return [e.dataset["cardUid"]!, { uid: e.dataset["cardUid"]!, x: b.x + Math.min(b.width / 2, 24), y: b.y + b.height * 0.6 }] as const;
  })).values()]);
/** What of the page that ends the turn is met on the card `uid`, large over its row or where it lies. */
const metOn = (page: Page, uid: string) =>
  page.evaluate(([uid, nx, ny]) => {
    const card = document.querySelector("[data-peek]") ?? document.querySelector(`[data-zone="hand"] [data-card-uid="${uid}"]`);
    if (card === null) return ["no card is up"];
    const r = card.getBoundingClientRect(), met = new Set<string>();
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const at = document.elementFromPoint(r.x + ((i + 0.5) * r.width) / nx, r.y + ((j + 0.5) * r.height) / ny)?.closest<HTMLElement>("[data-action-key]");
        if (at != null && at.dataset["actionKey"]!.startsWith("endTurn")) met.add(`${at.dataset["actionKey"]} at ${Math.round((100 * (j + 0.5)) / ny)}% of its height`);
      }
    return [...met];
  }, [uid, ACROSS, DOWN] as const);

for (const [width, height] of [[1728, 934], [1280, 720], [844, 390]] as const)
  test(`at ${width} by ${height}, a card that is up lies under nothing that ends the turn`, async ({ page }) => {
    const phone = height < 500;
    await page.setViewportSize({ width, height });
    await page.goto("index.html?hooks=1&motion=off&nowebgl=1");
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    const fights = (await pageFrames(page)).filter((x) => x.tags.includes("page:fight") && !x.tags.some((t) => /^(?:moment|aim|scene|intro|drawer|staging)/.test(t)));
    let f: (typeof fights)[number] | undefined;
    for (const x of [...FULL.flatMap((id) => fights.filter((y) => y.id === id)), ...fights].slice(0, 16)) {
      await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), x.save);
      await settle(page);
      // The way on ends the turn too: only where something else does as well can it lie over a card.
      if ((await page.locator('[data-action-key^="endTurn"]').count()) < 2 || (await places(page)).length < 3) continue;
      f = x;
      break;
    }
    test.skip(f === undefined, "no scripted fight of the game has another way to end the turn");
    const held = await places(page);
    for (const c of held) {
      await page.mouse.move(c.x, c.y, { steps: 3 });
      // A finger's card is up while it is on it.
      if (phone) await page.mouse.down();
      await settle(page);
      expect(await metOn(page, c.uid), `${f!.id}, card ${c.uid} pointed at`).toEqual([]);
      if (!phone) await page.mouse.down();
      await page.mouse.up();
      await settle(page);
      if ((await cardsUp(page)).includes(c.uid)) expect(await metOn(page, c.uid), `${f!.id}, card ${c.uid} picked up`).toEqual([]);
      await page.keyboard.press("Escape");
      await page.mouse.move(2, height / 2);
      await settle(page);
      expect((await places(page)).map((x) => x.uid), `the hand after card ${c.uid}`).toEqual(held.map((x) => x.uid));
    }
  });
