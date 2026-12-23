// The line said as a hunt is won (client/said.tsx), on each page of the reward of every hunt whose hunter joins her, in a
// real browser: the line and
// its figure stand whole in the window, over no control, card, keepsake or title and under nothing, and the page scrolls
// no more than it does without them. On a page served by
// `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/said.browser.ts [--url http://127.0.0.1:5301/] [--only a3-unfed] [--size 1728x934] [--shots DIR]
// Under 500 high the window is a phone's, held on its side.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { FIGHTS } from "../../content/keys.ts";
import { KIT_FINDS } from "../../mechanics/fall/run.ts";
import type { Shape } from "../shape.tsx";
import { paysOf, wonAt } from "./won.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, only: { type: "string", multiple: true }, size: { type: "string", default: "1728x934" }, shots: { type: "string" } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
const [width, height] = o.size.split("x").map(Number) as [number, number];

const browser = await launch();
const context = await browser.newContext({ viewport: { width, height }, ...(height < 500 ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
const page = await context.newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
await page.goto(`${o.url}?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
if (o.shots !== undefined) mkdirSync(o.shots, { recursive: true });

for (const { key } of FIGHTS.filter((f) => f.key in KIT_FINDS && (o.only === undefined || o.only.includes(f.key)))) {
  for (const at of paysOf(key).keys()) {
    const name = `${key}-${at + 1}`;
    await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), engine.pack!.enter!(wonAt(key, at)) as unknown);
    await still(page);
    await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>("img[data-art]")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 20_000 }).catch(() => fault(name, "a picture never came"));
    await page.waitForTimeout(150);
    const seen = await page.evaluate(() => {
      const said = document.querySelector<HTMLElement>('[data-region="said"]');
      const words = document.querySelector<HTMLElement>('[data-line="said"]');
      if (said === null || words === null) return null;
      const range = document.createRange();
      range.selectNodeContents(words);
      const parts = [...range.getClientRects(), ...[...said.querySelectorAll("img")].map((i) => i.getBoundingClientRect())];
      const out = parts.some((r) => r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5);
      const others = [...document.querySelectorAll<HTMLElement>('button, [data-region="title"] h2, [data-card], [data-region="went"]')].filter((e) => !said.contains(e));
      const over = others.filter((e) => {
        const b = e.getBoundingClientRect();
        return b.width > 0 && parts.some((r) => r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom);
      });
      // Under nothing: with presses let through to it for the asking, it is the topmost thing at its middle.
      said.style.pointerEvents = "auto";
      const r = words.getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      said.style.pointerEvents = "none";
      const scrolls = () => [...document.querySelectorAll("[data-scroll], html")].map((e) => e.scrollHeight - e.clientHeight).join();
      const withIt = scrolls();
      said.style.display = "none";
      const without = scrolls();
      said.style.display = "flex";
      return { text: words.textContent, lines: new Set([...range.getClientRects()].map((x) => Math.round(x.bottom / 6))).size, out, over: over.map((e) => (e.getAttribute("aria-label") ?? e.textContent ?? "").slice(0, 40)), covered: top === null || !said.contains(top), moved: withIt !== without, scrolls: withIt };
    });
    if (seen === null) fault(name, "says nothing");
    else {
      if (seen.out) fault(name, "is cut by the window");
      if (seen.over.length > 0) fault(name, "stands over", seen.over);
      if (seen.covered) fault(name, "is covered");
      if (seen.moved) fault(name, "makes the page scroll");
      console.log(name, JSON.stringify(seen));
    }
    if (o.shots !== undefined) await page.screenshot({ path: join(o.shots, `${name}-${o.size}.png`) });
  }
}
await browser.close();
console.log(faults === 0 ? "no faults" : `${faults} faults`);
process.exitCode = faults === 0 ? 0 : 1;
