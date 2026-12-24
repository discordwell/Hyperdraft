// The story's pictures as they open, in a real browser: each screen of the introduction, and the ending, won and lost.
// Each picture reaches every edge it should (all four on a desk; on a phone the left, the top and the foot), and every
// line and button stands whole in the window with nothing over it. At 1728 by 934, or at --size 844x390 and the like
// (under 500 high it is a phone's, held on its side). --shots DIR pictures each. On a page served by
// `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/story.browser.ts [--url http://127.0.0.1:5301/] [--only intro-2] [--size 1728x934] [--shots DIR]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, only: { type: "string", multiple: true }, size: { type: "string", default: "1728x934" }, shots: { type: "string" } } });
type Win = { __yard: ShellHooks };
const [width, height] = o.size.split("x").map(Number) as [number, number];
const phone = height < 500;

const browser = await launch();
const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
const page = await context.newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
await page.goto(`${o.url}?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());

const ids = await page.evaluate(() => (window as unknown as Win).__yard.frames().map((f) => f.id).filter((id) => /^(intro|ending|scene)/.test(id)));
if (o.shots !== undefined) mkdirSync(o.shots, { recursive: true });
for (const id of ids.filter((x) => o.only === undefined || o.only.includes(x))) {
  await page.evaluate(async (id) => {
    const y = (window as unknown as Win).__yard, f = y.frames().find((x) => x.id === id)!;
    await y.loadSave(f.save);
    await y.place(f.tags);
    await y.settled();
  }, id);
  await still(page);
  await page.waitForTimeout(500);
  const seen = await page.evaluate(() => {
    const box = (e: Element) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    const lost = [...document.querySelectorAll('[data-words="story"], [data-words="result"], [data-words="line"], [data-region="summary"], [data-move-on]')].filter((e) => e.closest("[inert]") === null).flatMap((e) => {
      const r = e.getBoundingClientRect();
      const out = r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5;
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return out || at === null || !(e.contains(at) || at.contains(e)) ? [`${e.textContent?.slice(0, 30)} ${JSON.stringify(box(e))}`] : [];
    });
    const picture = document.querySelector('[data-region="intro-picture"], [data-region="scene-picture"], [data-region="ending-picture"]');
    return { picture: picture === null ? null : box(picture), lost };
  });
  const p = seen.picture;
  if (p === null) fault(id, "has no picture");
  else if (p.x > 0 || p.y > 0 || p.y + p.h < height || (!phone && p.x + p.w < width)) fault(id, "its picture stops short of an edge", JSON.stringify(p));
  for (const l of seen.lost) fault(id, "out of sight:", l);
  console.log(id, JSON.stringify(seen));
  if (o.shots !== undefined) await page.screenshot({ path: join(o.shots, `${id}${o.size === "1728x934" ? "" : `-${o.size}`}.png`) });
}
await browser.close();
console.log(faults === 0 ? "no faults" : `${faults} faults`);
process.exitCode = faults === 0 ? 0 : 1;
