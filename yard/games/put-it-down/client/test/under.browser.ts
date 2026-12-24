// No word of any page stands under a black key, nor over the edge of its own, in a real browser: what is written on a key is as tall as the
// letters make it (a stranger's "Turn her pages to the end" ran in under the price of it, 12-24). From yard/:
//   node games/put-it-down/client/test/under.browser.ts --url http://127.0.0.1:5301/ [--shots DIR]

import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { EVENTS } from "../../content/events.ts";
import { type Shape, engine } from "../engine.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, shots: { type: "string" } } });
type Win = { __yard: ShellHooks };
type State = Shape["state"];
const chart = (): State => engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh);
const hurt = (): State => ({ ...chart(), health: 9 });
const RUN: Readonly<Record<string, () => State>> = {
  ...Object.fromEntries(Object.keys(EVENTS).map((id) => [id, () => ({ ...hurt(), place: { at: "event", id } }) as State])),
  rest: () => ({ ...hurt(), place: { at: "rest" } }) as State,
  find: () => ({ ...chart(), asks: [{ ask: "offer", from: "find", gold: 0, mended: 0, gained: null, cards: null, artifacts: ["sewing", "bowl"] }] }) as State,
  offer: () => ({ ...chart(), asks: [{ ask: "offer", from: "fight", gold: 0, mended: 0, gained: null, cards: [{ id: "inyougo", level: 1 }, { id: "yourback", level: 0 }], artifacts: null }] }) as State,
  shop: () => ({ ...chart(), place: { at: "shop", shelf: { cards: [{ id: "inyougo", level: 1, price: 20, sale: false }, { id: "yourback", level: 0, price: 16, sale: true }], artifacts: [], odd: [], removal: 20 } } }) as State,
  five: () => ({ ...chart(), asks: [{ ask: "offer", from: "fight", gold: 0, mended: 0, gained: null, cards: [{ id: "heavier", level: 1 }, { id: "ifhegoes", level: 0 }, { id: "thatlldo", level: 1 }], artifacts: null }] }) as State,
  sold: () => ({ ...chart(), place: { at: "shop", shelf: { cards: [{ id: "racket", level: 1, price: 22, sale: false }, { id: "nosaw", level: 1, price: 30, sale: true }, { id: "ifhegoes", level: 1, price: 24, sale: false }], artifacts: [], odd: [], removal: 20 } } }) as State,
  lost: () => ({ ...hurt(), health: 0, place: { at: "end", won: false } }) as State,
};
const SIZES = [[1440, 800], [1280, 692], [844, 390], [740, 340]] as const;

const browser = await launch();
let faults = 0;
for (const [width, height] of SIZES) {
  const phone = width < 1000, page = await (await browser.newContext({ viewport: { width, height }, ...(phone ? { hasTouch: true, isMobile: true } : {}) })).newPage();
  page.on("pageerror", (e) => void (faults++, console.log("FAULT page error", e.message)));
  const look = async (name: string): Promise<void> => {
    const { bad, small } = await page.evaluate(() => {
      // What lies over a page hides the keys of it.
      const page = document.querySelector('[role="dialog"]') ?? document;
      const bad: string[] = [], whites = [...page.querySelectorAll<HTMLElement>("button.pid-white")], blacks = [...page.querySelectorAll<HTMLElement>(".pid-sharp, .pid-cost")];
      let small = 99;
      for (const white of whites) {
        const box = white.getBoundingClientRect(), all = document.createTreeWalker(white, NodeFilter.SHOW_TEXT);
        for (let t = all.nextNode(); t !== null; t = all.nextNode()) {
          if (t.textContent!.trim() === "") continue;
          const range = document.createRange(), own = t.parentElement!.closest(".pid-cost");
          range.selectNodeContents(t);
          for (const r of range.getClientRects()) {
            small = Math.min(small, Number.parseFloat(getComputedStyle(t.parentElement!).fontSize) * ((t.parentElement as HTMLElement & { readonly currentCSSZoom?: number }).currentCSSZoom ?? 1));
            // The letters of a line reach neither its top nor its foot.
            const over = (b: DOMRect): boolean => Math.min(r.right, b.right) - Math.max(r.left, b.left) > 1 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > r.height * 0.2;
            for (const black of blacks) if (black !== own && over(black.getBoundingClientRect())) bad.push(`"${t.textContent}" under a black key`);
            if (r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 14) bad.push(`"${t.textContent}" over the edge of its key by ${Math.round(Math.max(box.left - r.left, r.right - box.right))}`);
          }
        }
      }
      return { bad: [...new Set(bad)], small };
    });
    faults += bad.length;
    console.log(`${bad.length === 0 ? "ok   " : "FAULT"} ${width}x${height} ${name}${small < 99 ? `, least ${small.toFixed(1)}` : ""}${bad.map((b) => `\n        ${b}`).join("")}`);
    if (o.shots !== undefined) await page.screenshot({ path: `${o.shots}/${name}-${width}.png` });
  };
  await page.goto(`${o.url}?hooks=1`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await look("title");
  await page.locator('[data-control="settings"]').first().click();
  await page.waitForTimeout(500);
  await look("settings");
  await page.locator('[data-control="drawer-close"]').first().click();
  await page.waitForTimeout(400);
  await page.locator('[data-control="rules"]').first().click();
  await page.waitForTimeout(900);
  await look("rules");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  for (const [name, state] of Object.entries(RUN)) {
    await page.evaluate(async (s) => (window as unknown as Win).__yard.loadSave(s as never), state() as unknown);
    await page.waitForTimeout(1100);
    await look(name);
  }
  // With a run under way there is one way out more.
  await page.evaluate(async (s) => (window as unknown as Win).__yard.loadSave(s as never), RUN["rest"]!() as unknown);
  await page.locator('[data-control="settings"]').first().click();
  await page.waitForTimeout(600);
  await look("settings-in-a-run");
  await page.close();
}
await browser.close();
process.exit(faults === 0 ? 0 : 1);
