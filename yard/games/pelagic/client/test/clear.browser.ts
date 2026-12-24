// Whether anything of a hunt lies under the run's four signs, as a browser paints it: every hunt, turn 1 and its fullest turn, over
// a few of its breaths. The animals have a canvas to themselves, so whatever is painted there within the signs' row is an animal.
// It makes a sheet of them all as well, to be looked at. By hand; it advises. What each does as its turn is played is held in
// clear.test.tsx, vertex by vertex. On a page served by `pnpm yard play --game pelagic --live --port 5301` or on a built one, from yard/:
//   node games/pelagic/client/test/clear.browser.ts [--url http://127.0.0.1:5301/] [--phone] [--only a3-spider] [--out DIR]
// With --film a2-cookies:2 it takes END TURN on that turn instead, and makes a sheet of the whole page every tenth of a second of that.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { FIGHTS } from "../../content/keys.ts";
import { payloadText } from "../../mechanics/types.ts";
import type { PgState, Shape } from "../shape.tsx";
import { turnsOf } from "./every-hunt.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, phone: { type: "boolean", default: false }, only: { type: "string", multiple: true }, film: { type: "string", multiple: true }, out: { type: "string", default: "/tmp/clear" } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks; __animals: HTMLCanvasElement[] };
const [width, height] = o.phone ? [844, 390] : [1728, 934];
mkdirSync(o.out, { recursive: true });

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width, height }, ...(o.phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) })).newPage();
let faults = 0;
page.on("pageerror", (e) => void (faults++, console.log("FAULT page error", e.message)));
await page.addInitScript(() => {
  const w = window as unknown as Win, was = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, kind: string, how?: object) => unknown;
  w.__animals = [];
  (HTMLCanvasElement.prototype as unknown as { getContext: unknown }).getContext = function (this: HTMLCanvasElement, kind: string, how?: { readonly alpha?: boolean }) {
    // What was drawn there is still there when it is asked for.
    if (kind === "webgl2" && !w.__animals.includes(this)) w.__animals.push(this);
    return was.call(this, kind, kind === "webgl2" ? { ...how, preserveDrawingBuffer: true } : how);
  };
});
await page.goto(`${o.url}?hooks=1`);
await page.waitForFunction(() => (window as unknown as Partial<Win>).__yard !== undefined, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());

/** How many px down from the row's foot the highest of an animal under it is, or 0. */
const under = (): Promise<number> =>
  page.evaluate(() => {
    const signs = document.querySelector("[data-signs]")?.getBoundingClientRect();
    const canvas = (window as unknown as Win).__animals.find((c) => c.isConnected && c.dataset["cinema"] === undefined);
    if (signs === undefined || canvas === undefined) throw new Error("no signs, or no animals");
    const at = canvas.getBoundingClientRect(), k = canvas.width / at.width;
    const [w, h] = [Math.round(signs.width * k), Math.round((signs.bottom - at.top) * k)];
    const g = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d", { willReadFrequently: true })!;
    g.drawImage(canvas, (signs.left - at.left) * k, 0, w, h, 0, 0, w, h);
    const { data } = g.getImageData(0, 0, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[4 * (y * w + x) + 3]! > 40) return Math.round((h - y) / k);
    return 0;
  });

const crop = o.phone ? { x: 420, y: 0, width: 424, height: 260 } : { x: 900, y: 0, width: 828, height: 560 };
const sheet: Shot[] = [];
const fullest = (all: readonly PgState[]): number => {
  const full = all.map((s) => { const { turn } = engine.observe(s); return 2 * (turn?.outcome?.strikes.length ?? 0) + ((s.inner.screen as unknown as { enc: { enemies: unknown[] } }).enc.enemies.length); });
  return full.indexOf(Math.max(...full.slice(1)), 1);
};
type Shot = { readonly name: string; readonly jpg: string };
const shot = async (name: string, clip?: typeof crop): Promise<Shot> => ({ name, jpg: (await page.screenshot({ type: "jpeg", quality: 82, ...(clip === undefined ? {} : { clip }) })).toString("base64") });
const load = async (state: PgState): Promise<void> => {
  await page.evaluate((x: unknown) => (window as unknown as Win).__yard.loadSave(x), state as unknown);
  await still(page);
};
const films: { readonly name: string; readonly shots: readonly Shot[] }[] = [];
for (const film of o.film ?? []) {
  const [key, turn] = film.split(":") as [string, string];
  const state = turnsOf(key)[Number(turn) - 1]!;
  await load(state);
  await page.waitForTimeout(1200);
  const shots = [await shot(`${film} planned`)];
  await page.evaluate(async (k) => {
    const { clock, press } = (window as unknown as Win).__yard;
    clock.freeze();
    await press(k);
  }, `endTurn:${payloadText({ orders: [], spend: [] })}`);
  for (let at = 0; at < 60 && !(await page.evaluate(() => (window as unknown as Win).__yard.idle())); at++) {
    await page.evaluate(() => (window as unknown as Win).__yard.clock.advance(100));
    const px = await under();
    if (px > 0 && !o.phone) faults++;
    shots.push(await shot(`${((at + 1) / 10).toFixed(1)} s${px > 0 ? `: ${px} px under` : ""}`));
  }
  await page.evaluate(() => (window as unknown as Win).__yard.clock.release());
  films.push({ name: film.replace(":", "-"), shots });
}
for (const { key } of o.film === undefined ? FIGHTS : []) {
  if (o.only !== undefined && !o.only.includes(key)) continue;
  const all = turnsOf(key);
  for (const i of [0, fullest(all)]) {
    if (all[i] === undefined) continue;
    await load(all[i]);
    let most = 0;
    for (let n = 0; n < 6; n++) {
      await page.waitForTimeout(600);
      most = Math.max(most, await under());
    }
    const name = `${key} turn ${i + 1}`;
    // On a phone a back or a fin goes there: its face is what clear.test.tsx holds, and one looks at the sheet.
    if (most > 0 && !o.phone) faults++;
    console.log(most > 0 ? "UNDER" : "clear", name, most);
    sheet.push(await shot(`${name}${most > 0 ? `: ${most} px under` : ""}`, crop));
  }
}
const on = await (await browser.newContext({ viewport: { width: 1720, height: 900 } })).newPage();
const lay = async (name: string, shots: readonly Shot[], across: number): Promise<void> => {
  await on.setContent(`<body style="margin:0;background:#111;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(${across},1fr);gap:4px">${shots.map((q) => `<div>${q.name}<img src="data:image/jpeg;base64,${q.jpg}" style="width:100%;display:block"></div>`).join("")}</body>`);
  await on.screenshot({ path: join(o.out, `${o.phone ? "phone" : "desk"}-${name}.jpg`), type: "jpeg", quality: 84, fullPage: true });
};
const EACH = 30;
for (let i = 0; i < sheet.length; i += EACH) await lay(String(i / EACH + 1), sheet.slice(i, i + EACH), 6);
for (const { name, shots } of films) {
  await lay(name, shots, 5);
  // The plan as large as the page is, for its lines and numbers.
  writeFileSync(join(o.out, `${o.phone ? "phone" : "desk"}-${name}-planned.jpg`), Buffer.from(shots[0]!.jpg, "base64"));
}
await browser.close();
console.log(faults === 0 ? "clear" : `${faults} FAULTS`);
