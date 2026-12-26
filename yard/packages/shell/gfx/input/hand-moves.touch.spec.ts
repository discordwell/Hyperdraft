// The cards of a hand move where the page only says where they stand (src/ui/hand/moves.ts): in both browsers, on a small
// page of its own whose hand is marked as a game's is and drawn anew as React does it, a style at a time. Each move is
// read at a time of its own, not of the machine's.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { bundled } from "./part.ts";

let code = "";
test.beforeAll(async () => void (code = await bundled("../../src/ui/hand/moves.ts", "Moves")));

/** Cards 120 by 170, a hand 900 wide at half its size on the window, so a move is told in the hand's own px. */
const HTML = `<!doctype html><style>
  body { margin: 0; height: 600px } #app { position: absolute; left: 40px; top: 60px; width: 1000px; height: 900px; transform: scale(.5); transform-origin: 0 0 }
  [data-zone="hand"] { position: absolute; left: 50px; top: 400px; width: 900px; height: 200px }
  .place { position: absolute; width: 120px; height: 170px } .face { position: absolute; inset: 0; background: #ccc }
</style><div id="app"><div data-zone="hand"></div></div>`;

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Hand = {
  /** Draws the hand: these cards from left to right, each with what more its place says. */
  draw(uids: readonly number[], more?: (uid: number, i: number) => Record<string, string>): void;
  /** Draws the card large, or nothing large. */
  large(uid: number | null, at?: Record<string, string>): void;
  /** Where each card's face and each card shown large is seen, `ms` after what was drawn last. */
  seen(ms: number): Promise<Record<string, Box>>;
};
type Win = { hand: Hand; moves: { glide: number; grows: number; back: number; turns: number; way: number } | null; Moves: typeof import("../../src/ui/hand/moves.ts") };

async function open(page: Page, step = 130): Promise<void> {
  await page.setContent(HTML);
  await page.addScriptTag({ content: code });
  await page.evaluate((step) => {
    const w = window as unknown as Win;
    w.moves = { glide: 180, grows: 100, back: 80, turns: 120, way: 1 };
    const app = document.getElementById("app")!;
    const zone = app.querySelector<HTMLElement>('[data-zone="hand"]')!;
    w.Moves.watchHand(document.body, { moves: () => w.moves, away: () => false });
    const px = (n: number) => `${n}px`;
    const boxed = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      const z = zone.getBoundingClientRect();
      const round = (n: number) => Math.round(n * 10) / 10;
      return { x: round((r.left - z.left) * 2), y: round((r.top - z.top) * 2), w: round(r.width * 2), h: round(r.height * 2) };
    };
    w.hand = {
      draw: (uids, more) => {
        for (const el of [...zone.querySelectorAll<HTMLElement>(".place")]) if (!uids.includes(Number(el.dataset["n"]))) el.remove();
        uids.forEach((uid, i) => {
          let el = zone.querySelector<HTMLElement>(`[data-n="${uid}"]`);
          if (el === null) {
            zone.insertAdjacentHTML("beforeend", `<div class="place" data-n="${uid}"><button class="face"><span data-card-uid="${uid}" data-card-zone="hand"></span></button></div>`);
            el = zone.lastElementChild as HTMLElement;
          }
          Object.assign(el.style, { left: px(450 - (uids.length * step) / 2 + i * step), top: "20px", zIndex: String(i), ...more?.(uid, i) });
        });
      },
      large: (uid, at) => {
        document.querySelector("[data-peek]")?.remove();
        if (uid === null) return;
        app.insertAdjacentHTML("beforeend", `<div data-peek="" data-peek-of="${uid}" style="position: absolute; pointer-events: none"></div>`);
        Object.assign((app.lastElementChild as HTMLElement).style, at);
      },
      seen: async (ms) => {
        await Promise.resolve();
        for (const a of document.getAnimations()) (a.pause(), (a.currentTime = ms));
        const out: Record<string, Box> = {};
        for (const el of zone.querySelectorAll<HTMLElement>(".place")) out[el.dataset["n"]!] = boxed(el.firstElementChild!);
        for (const el of document.querySelectorAll('[data-peek], [data-fx="peek"]')) out[el.hasAttribute("data-peek") ? "large" : "back"] = boxed(el);
        return out;
      },
    };
  }, step);
}

/** The page at rest: every move over, and its cards looked at where they stand. */
const rest = (page: Page) =>
  page.evaluate(async () => {
    for (const a of document.getAnimations()) a.finish();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });

const near = (a: Box | undefined, b: Partial<Box>, by = 1): void => {
  expect(a).toBeDefined();
  for (const k of Object.keys(b) as (keyof Box)[]) expect(Math.abs(a![k] - b[k]!), `${k}: ${a![k]}, not ${b[k]}`).toBeLessThanOrEqual(by);
};

test("a card shown large grows out of its place and goes back into it, and those beside it go aside, each still seen whole", async ({ page }) => {
  await open(page);
  await page.evaluate(() => (window as unknown as Win).hand.draw([1, 2, 3, 4, 5]));
  await rest(page);
  const LARGE = { left: "390px", top: "310px", width: "180px", height: "255px" };
  const at = (ms: number) =>
    page.evaluate(
      async ([ms, LARGE]) => {
        const { hand } = window as unknown as Win;
        if (document.querySelector("[data-peek]") === null) hand.large(3, LARGE);
        return hand.seen(ms);
      },
      [ms, LARGE] as const,
    );
  // Card 3 stands 385 to 505 in the hand.
  const first = await at(0);
  near(first["large"], { x: 385, y: 20, w: 120, h: 170 });
  near(first["2"], { x: 255 });
  const last = await at(100);
  near(last["large"], { x: 340, y: -90, w: 180, h: 255 });
  // It stands from 340 to 520 across the hand, and every other card is seen whole beside it, 4 px from the next.
  near(last["2"], { x: 340 - 124 }, 2);
  near(last["1"], { x: 340 - 248 }, 2);
  near(last["4"], { x: 520 + 4 }, 2);
  near(last["5"], { x: 520 + 128 }, 2);
  // The pointer still finds each card where it stood.
  expect(await page.evaluate(() => document.querySelector<HTMLElement>('[data-n="2"]')!.offsetLeft)).toBe(255);
  await rest(page);
  const back = (ms: number) =>
    page.evaluate(async (ms) => {
      const { hand } = window as unknown as Win;
      if (document.querySelector("[data-peek]") !== null) hand.large(null);
      return hand.seen(ms);
    }, ms);
  const goes = await back(0);
  near(goes["back"], { x: 340, y: -90, w: 180, h: 255 });
  near(goes["2"], { x: 216 }, 2);
  expect(await page.evaluate(() => document.querySelectorAll("[data-peek], [data-peek-of]").length)).toBe(0);
  const gone = await back(79);
  near(gone["back"], { x: 385, y: 20, w: 120, h: 170 }, 2);
  near(gone["2"], { x: 255 });
  await rest(page);
  expect(await page.evaluate(() => document.querySelectorAll('[data-fx="peek"]').length)).toBe(0);
});
