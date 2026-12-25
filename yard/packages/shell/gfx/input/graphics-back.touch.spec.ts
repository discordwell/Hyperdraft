// A phone takes the page's graphics away while another app is in front, and gives them back as the page returns. The
// stage a fight stands on is the same after as before: the same canvas, drawing the same picture. On a fight of the
// game served, at a phone's size held sideways, in both browsers; the loss is the browser's own (`WEBGL_lose_context`).

import { expect, test } from "@playwright/test";
import { DEEP, opened, fightWhere } from "./finger.ts";
import { photo } from "../plants.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });

type Drawn = { readonly gl: WebGL2RenderingContext | WebGLRenderingContext; readonly on: HTMLCanvasElement; readonly ext: WEBGL_lose_context | null };
type Held = { __drawn: Drawn[] };

/** The share of a picture's pixels that differ by more than a shade or two from another's, inside a box. */
function changed(a: { readonly width: number; readonly rgba: Uint8Array }, b: { readonly rgba: Uint8Array }, box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }): number {
  let n = 0;
  for (let y = box.y; y < box.y + box.h; y++)
    for (let x = box.x; x < box.x + box.w; x++) {
      const i = (y * a.width + x) * 4;
      if (Math.max(...[0, 1, 2].map((k) => Math.abs(a.rgba[i + k]! - b.rgba[i + k]!))) > 24) n++;
    }
  return n / (box.w * box.h);
}

// Regression (the kit, 2026-12-22): one loss put the painted stage in the 3D one's place for the rest of the run, in both
// browsers, though the graphics came back within the second. And a painted stage stayed empty with its motion off: it
// draws when its picture changes, and nothing told it the canvas was blank.
test("the stage stands as it did once the browser gives the page its graphics back", async ({ page }) => {
  await page.addInitScript(() => {
    const held = ((window as unknown as Held).__drawn = []) as Drawn[];
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      const gl = (get as (...a: unknown[]) => unknown).call(this, kind, ...rest) as Drawn["gl"] | null;
      if (gl !== null && kind.startsWith("webgl") && !held.some((d) => d.gl === gl)) held.push({ gl, on: this, ext: gl.getExtension("WEBGL_lose_context") });
      return gl;
    } as typeof get;
  });
  await opened(page, DEEP);
  const stage = await fightWhere(page, () => {
    const c = [...document.querySelectorAll<HTMLCanvasElement>('[data-region="stage"] canvas, canvas[data-cinema]')].find((c) => c.getBoundingClientRect().width > 0);
    if (c === undefined) return null;
    const r = c.getBoundingClientRect();
    return { x: Math.ceil(r.left), y: Math.ceil(r.top), w: Math.floor(r.width) - 1, h: Math.floor(r.height) - 1 };
  });
  const canvases = () => page.evaluate(() => (window as unknown as Held).__drawn.filter((d) => d.on.isConnected).map((d) => ({ lost: d.gl.isContextLost(), cinema: d.on.dataset["cinema"] ?? null })));
  const before = await canvases();
  test.skip(before.length === 0, "this game's fight draws on no graphics of the browser's");
  const was = await photo(page);
  // What was taken is given back, and nothing the game itself let go of.
  await page.evaluate(() => {
    const w = window as unknown as Held & { __taken: Drawn[] };
    w.__taken = w.__drawn.filter((d) => d.on.isConnected && !d.gl.isContextLost());
    for (const d of w.__taken) d.ext?.loseContext();
  });
  await expect.poll(async () => page.evaluate(() => (window as unknown as { __taken: Drawn[] }).__taken.every((d) => d.gl.isContextLost()))).toBe(true);
  await page.waitForTimeout(500);
  await page.evaluate(() => (window as unknown as { __taken: Drawn[] }).__taken.forEach((d) => d.ext?.restoreContext()));
  await expect.poll(canvases, { message: "the same canvases, each drawing again" }).toEqual(before);
  await expect.poll(async () => changed(was, await photo(page), stage), { message: "the share of the stage's picture that changed" }).toBeLessThan(0.02);
});
