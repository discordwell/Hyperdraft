// What explains a card of her hand lies on no card (the lead, 2026-12-23): with every card of the game in turn under the
// mouse, in hands of 5, 8 and 10 at 1728 by 934 and 1440 by 900, the box of its words is clear of the whole row and of the
// card that is up. With no mana in the pool, for then it says the most: what is short, and that the card can go to Maren.
// `--phone`: a finger's tap reads the card large, and why it can't be played stands clear of it, on the page.
// On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/explains.browser.ts [--url http://127.0.0.1:5301/] [--phone] [--n 8] [--card angler] [--shots DIR]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadShellClient } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { LEFT_MS } from "../../../../packages/shell/src/ui/hand/use-row.ts";
import { NAMED_CARDS } from "../../content/cards.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import type { Shape } from "../shape.tsx";
import { busyTurn, handOf } from "./held.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, phone: { type: "boolean", default: false }, n: { type: "string", multiple: true }, card: { type: "string" }, shots: { type: "string" } } });
const { engine } = (await loadShellClient(readManifest("pelagic"))) as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
/** How long the mouse rests on a card before its words open (the shell's Tip.tsx `TIP_HOVER_MS`). */
const TIP_HOVER_MS = 250;

const CARDS = Object.fromEntries(Object.entries(NAMED_CARDS).map(([key, c]) => [idOf(key) as string, c]));
const POOL = Object.keys(CARDS);
const browser = await launch();
let faults = 0, read = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
const start = busyTurn(engine);
for (const [w, h] of o.phone ? ([[844, 390]] as const) : ([[1728, 934], [1440, 900]] as const)) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, ...(o.phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) })).newPage();
  page.on("pageerror", (e) => fault("page error", (e.stack ?? e.message).split("\n").slice(0, 7).join(" | ")));
  await page.goto(`${o.url}index.html?hooks=1&nowebgl`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const away = async (): Promise<void> => {
    if (o.phone) await page.touchscreen.tap(w / 2, 40);
    else await page.mouse.move(w / 2, 40);
    await page.waitForTimeout(LEFT_MS + 100);
  };
  /** What is wrong with the box of the card at this place, once it is pointed at. */
  const looksAt = async (id: string, at: { readonly x: number; readonly y: number }): Promise<readonly string[]> => {
    if (o.phone) await page.touchscreen.tap(at.x, at.y);
    else await page.mouse.move(at.x, at.y, { steps: 2 });
    const box = o.phone ? '[data-peek] [data-words="why"]' : "[data-tip-open]";
    // The last one's box goes before this one's comes.
    await page.waitForTimeout(o.phone ? 200 : TIP_HOVER_MS + 150);
    await page.locator(box).first().waitFor({ timeout: 4000 }).catch(() => undefined);
    const seen = await page.evaluate(async ({ box, phone }) => {
      const frame = (): Promise<unknown> => new Promise((r) => requestAnimationFrame(r));
      const moves = (): boolean => [...document.querySelectorAll("[data-hand-card], [data-raised], [data-peek]")].some((e) => e.getAnimations({ subtree: true }).some((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().endTime) < 5000));
      for (let quiet = 0; quiet < 3; quiet = moves() ? 0 : quiet + 1) await frame();
      const of = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom }; };
      const says = document.querySelector(box);
      const up = document.querySelector<HTMLElement>(phone ? "[data-peek] .card" : "[data-raised]");
      const cards = phone ? [] : [...document.querySelectorAll<HTMLElement>("[data-hand-card]")].filter((e) => e.dataset["handCard"] !== up?.dataset["raised"]).map((e) => of(e.querySelector(".card")!));
      return { says: says === null ? null : { ...of(says), of: says.getAttribute("data-tip-open") ?? says.textContent }, up: up === null ? null : of(up), cards };
    }, { box, phone: o.phone });
    const { says, up } = seen;
    if (up === null) return ["no card is up"];
    if (says === null) return ["nothing explains it"];
    // Regression (2026-12-23): the box of a card left long ago opened over the one the mouse was on (raised.tsx `ROW_WORDS`).
    const { name } = CARDS[id]!;
    if (!o.phone && says.of !== name) fault(id, `the box of ${says.of} is open`);
    const wrong: string[] = [];
    if (says.x < 0 || says.y < 0 || says.r > w || says.b > h) wrong.push(`its words are off the page ${JSON.stringify(says)}`);
    for (const c of [up, ...seen.cards]) {
      const [over, down] = [Math.min(says.r, c.r) - Math.max(says.x, c.x), Math.min(says.b, c.b) - Math.max(says.y, c.y)];
      if (over > 0 && down > 0) wrong.push(`its words lie ${Math.round(over)} by ${Math.round(down)} px on ${c === up ? "it" : "another card"}`);
    }
    return wrong;
  };
  for (const n of o.n?.map(Number) ?? [5, 8, 10])
    for (let from = 0; from < POOL.length; from += n) {
      const ids = Array.from({ length: n }, (_, i) => POOL[(from + i) % POOL.length]!);
      if (o.card !== undefined && !ids.includes(o.card)) continue;
      if (!o.phone) await page.mouse.move(w / 2, 40);
      await page.waitForTimeout(LEFT_MS + 100);
      await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x), handOf(start, ids, 0) as unknown);
      await still(page);
      const places = await page.evaluate(() => [...document.querySelectorAll("[data-hand-card]")].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.6 }; }));
      for (const [i, at] of places.entries()) {
        const id = ids[i]!, where = `${id}, ${i + 1} of ${n} at ${w}x${h}:`;
        if (o.card !== undefined && id !== o.card) continue;
        // A page whose frames come late places the box by a card half way up (Tip.tsx measures it as it moves), so only what is wrong three times running counts.
        let wrong: readonly string[] = [];
        for (let tries = 0; tries < 3; tries++) {
          if (tries > 0) await away();
          wrong = await looksAt(id, at);
          if (wrong.length === 0) break;
        }
        for (const x of wrong) fault(where, x);
        read++;
        if (o.shots !== undefined) {
          mkdirSync(o.shots, { recursive: true });
          await page.screenshot({ path: join(o.shots, `${w}-${n}-${id}.jpg`), type: "jpeg", quality: 80 });
        }
        if (o.phone) await page.touchscreen.tap(at.x, at.y);
      }
    }
  await page.close();
}
await browser.close();
console.log(faults === 0 ? `the words of ${read} cards lie on none` : `${faults} faults of ${read} cards read`);
process.exit(faults === 0 ? 0 : 1);
