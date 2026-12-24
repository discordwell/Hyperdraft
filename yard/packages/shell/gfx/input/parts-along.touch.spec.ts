// A figure's plate and intent go along with it to a new place (src/ui/presence.ts `carryParts`): in both browsers, on a
// small page of its own drawn larger than it is written, as the design box is on a wide window.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";

const ENTRY = join(import.meta.dirname, "../../src/ui/presence.ts");
const SCALE = 1.25;

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: ENTRY, formats: ["iife"], name: "Presence" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});

type Left = { readonly x: number; readonly y: number; readonly left: number };
type Win = {
  /** The page is about to change: then each part stands at its new left edge, and the figure is so far from its place. */
  move(to: Record<string, number>, away: Record<string, Left>): void;
  along(away: Record<string, Left>): void;
  Presence: typeof import("../../src/ui/presence.ts");
};

async function open(page: Page): Promise<void> {
  await page.setContent(`<div style="position:absolute;left:10px;top:10px;width:900px;height:500px;transform:scale(${SCALE});transform-origin:0 0">
    <div id="plate" data-plate-of="e1" style="position:absolute;left:600px;top:300px;width:120px;height:40px"><b id="inner" data-goes-with="e1">7</b></div>
    <div id="intent" data-intent-of="e1" style="position:absolute;left:640px;top:100px;width:40px;height:30px;transform:translate(-50%,-100%)"></div>
    <div id="mark" data-goes-with="e1" style="position:absolute;left:610px;top:250px;width:80px;height:20px"></div>
    <div id="other" data-plate-of="e2" style="position:absolute;left:300px;top:300px;width:120px;height:40px"></div>
  </div>`);
  await page.addScriptTag({ content: `${code}\nwindow.Presence = Presence;` });
  await page.evaluate(() => {
    const w = window as unknown as Win;
    const e1At = (x: number) => ({ scene: { figures: [{ id: "e1", feet: { x, y: 0 } }] } }), stood = new w.Presence.PartsStood(e1At(1));
    w.move = (to, away) => {
      stood.getSnapshotBeforeUpdate(e1At(0));
      for (const [id, x] of Object.entries(to)) document.getElementById(id)!.style.left = `${x}px`;
      w.along(away);
    };
    w.along = (away) => w.Presence.carryParts(new Map(Object.entries(away)));
  });
}

/** Where the left edge of each is drawn, in the page's own px. */
const drawn = (page: Page) => page.evaluate((k) => Object.fromEntries(["plate", "inner", "intent", "mark", "other"].map((id) => [id, Math.round(((document.getElementById(id)!.getBoundingClientRect().left - 10) / k) * 10) / 10])), SCALE);

test("each part sets out from where it stood, goes its share of the way with its figure, and stands at its place at the end", async ({ page }) => {
  await open(page);
  // The figure goes 200 px to the left. Its mark, which stood 10 px off its plate, has another place beside it there.
  await page.evaluate(() => (window as unknown as Win).move({ plate: 400, intent: 440, mark: 380 }, { e1: { x: 200, y: 0, left: 1 } }));
  expect(await drawn(page)).toEqual({ plate: 600, inner: 600, intent: 620, mark: 610, other: 300 });
  await page.evaluate(() => (window as unknown as Win).along({ e1: { x: 100, y: 0, left: 0.5 } }));
  // What stands inside its plate goes with that, once.
  expect(await drawn(page)).toEqual({ plate: 500, inner: 500, intent: 520, mark: 495, other: 300 });
  await page.evaluate(() => (window as unknown as Win).along({}));
  expect(await drawn(page)).toEqual({ plate: 400, inner: 400, intent: 420, mark: 380, other: 300 });
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[id]")].map((e) => e.style.translate).join(""))).toBe("");
});

test("a page that changes on the way moves no part from where it is drawn", async ({ page }) => {
  await open(page);
  await page.evaluate(() => (window as unknown as Win).move({ plate: 400, intent: 440, mark: 410 }, { e1: { x: 200, y: 0, left: 1 } }));
  await page.evaluate(() => (window as unknown as Win).along({ e1: { x: 80, y: 0, left: 0.4 } }));
  expect((await drawn(page))["plate"]).toBe(480);
  // The page is drawn again and nothing of it has moved; then the figure is sent on to another place.
  await page.evaluate(() => (window as unknown as Win).move({}, { e1: { x: 80, y: 0, left: 0.4 } }));
  expect((await drawn(page))["plate"]).toBe(480);
  await page.evaluate(() => (window as unknown as Win).move({ plate: 200, intent: 240, mark: 210 }, { e1: { x: 280, y: 0, left: 1 } }));
  expect((await drawn(page))["plate"]).toBe(480);
  await page.evaluate(() => (window as unknown as Win).along({ e1: { x: 70, y: 0, left: 0.25 } }));
  expect((await drawn(page))["plate"]).toBe(270);
});

test("a part new on the page goes along from beside its figure", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const w = window as unknown as Win;
    w.move({ plate: 400, intent: 440, mark: 410 }, { e1: { x: 200, y: 0, left: 1 } });
    document.getElementById("mark")!.outerHTML = '<div id="mark" data-goes-with="e1" style="position:absolute;left:410px;top:250px;width:80px;height:20px"></div>';
    w.along({ e1: { x: 100, y: 0, left: 0.5 } });
  });
  expect((await drawn(page))["mark"]).toBe(510);
});
