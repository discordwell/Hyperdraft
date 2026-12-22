// The walker reads a run's ink past a box that clips it (gfx/facts.ts TextRun.inkCut), on pages drawn here in the
// browser: card titles in the shell's own title box (src/ui/card/name.ts) at every size it steps through, on one line and
// on two, against the box they had, whose line box cut the tops of a slab face's capitals with nothing overflowing it
// (ask T7-card-name-ink); a planted line box that cuts any face's capitals; and the same words where nothing clips them.

import { expect, test } from "@playwright/test";
import type { CSSProperties } from "react";
import type { PageRead } from "../facts.ts";
import { collectFacts } from "../facts.ts";
import { nameBox, nameSteps } from "../../src/ui/card/name.ts";

/** A style object as an inline style: kebab-case names, px on a length. */
function inline(style: CSSProperties): string {
  const unitless = new Set(["lineHeight", "flex", "zIndex", "opacity"]);
  return Object.entries(style)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${typeof v === "number" && !unitless.has(k) && v !== 0 ? `${v}px` : String(v)}`)
    .join(";");
}

const WORDS = "Read the Grain";
/** Pixels from one step's title to the next. */
const APART = 76;
const FACES = ["Rockwell, serif", "Georgia, serif", '"Gill Sans", sans-serif', "Helvetica, sans-serif"];

/** One title per face and step, each in a bar as the card draws it (a centred row of line height 1), `box` its style. */
function titles(box: (step: { readonly px: number; readonly wrap: boolean }) => CSSProperties): string {
  const steps = nameSteps(true, true);
  return FACES.flatMap((face, i) =>
    steps.map((step, j) => `<div style="position:absolute;left:${10 + j * APART}px;top:${10 + i * 60}px;width:${step.wrap ? 64 : 400}px;display:flex;align-items:center;font:${step.px}px ${face.replace(/"/g, "&quot;")};line-height:1"><span style="${inline(box(step))}">${WORDS}</span></div>`),
  ).join("");
}

async function read(page: import("@playwright/test").Page, html: string): Promise<PageRead> {
  // Wide enough for a title at every step: one beyond the edge is not read.
  await page.setViewportSize({ width: Math.max(1400, 20 + nameSteps(true, true).length * APART), height: 400 });
  await page.setContent(`<!doctype html><html><body style="margin:0">${html}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(collectFacts, { png: null });
}

const cut = (f: PageRead): boolean[] => f.text.filter((t) => t.text === WORDS).map((t) => t.inkCut === true);

test("the card title's box holds its letters' ink at every step, where its old line box cut a slab face's capitals", async ({ page }) => {
  const now = cut(await read(page, titles((step) => nameBox(step))));
  expect(now.length).toBe(FACES.length * nameSteps(true, true).length);
  expect(now.filter((c) => c)).toEqual([]);
  // The box it had: a line box of 1 and two lines' height, no room.
  const old = cut(await read(page, titles((step) => ({ ...nameBox(step), lineHeight: 1, paddingTop: 0, paddingBottom: 0, maxHeight: 2 * step.px }))));
  // Whether the machine has the face, by its width: `document.fonts.check` answers yes for any name that is no web font.
  const slab = await page.evaluate(() => {
    const c = document.createElement("canvas").getContext("2d")!;
    const wide = (font: string) => ((c.font = `40px ${font}`), c.measureText("Read the Grain").width);
    return wide("Rockwell, monospace") !== wide("monospace");
  });
  if (slab) expect(old.filter((c) => c).length).toBeGreaterThan(0);
});

// The stub's Study and Fence (HG): "Scaffold Brace" on a 96 px card broke into three lines at the last step, whose box
// held two, and its third line was cut away whole (here three short words in a bar narrow enough to stand each on its
// own line in any face: the last steps keep a word whole, ask T7-name-break).
test("the card title's last step holds a title that breaks into three lines, where two lines' box cut the third away", async ({ page }) => {
  const steps = nameSteps(true, true);
  const last = steps.at(-1)!;
  const words = "Brace Up Now";
  const bar = (style: CSSProperties) => `<div style="width:30px;display:flex;align-items:center;font:${last.px}px Georgia, serif;line-height:1"><span style="${inline(style)}">${words}</span></div>`;
  const runs = async (style: CSSProperties) => (await read(page, bar(style))).text.filter((t) => t.text === words);
  const now = await runs(nameBox(last));
  expect(now.map((t) => t.inkCut === true)).toEqual([false]);
  // Two lines' box: the third line shows a sliver, or (no room below) none of it, and either way is cut.
  const two = await runs({ ...nameBox(last), maxHeight: 2 * 1.15 * last.px + 2 * 0.15 * last.px });
  expect(two.map((t) => t.inkCut === true)).toEqual([true]);
  const hidden = await runs({ ...nameBox(last), paddingBottom: 0, maxHeight: 2 * 1.15 * last.px + 0.15 * last.px });
  expect(hidden.map((t) => t.inkCut === true)).toEqual([true]);
});

test("the walker sees a planted line box that cuts capitals in any face, and none where nothing clips them", async ({ page }) => {
  const planted = (face: string, clip: boolean) => `<div style="font:14px ${face.replace(/"/g, "&quot;")};line-height:0.6;width:300px"><span style="display:inline-block;${clip ? "overflow:hidden;" : ""}">${WORDS}</span></div>`;
  const f = await read(page, [...FACES.map((face) => planted(face, true)), ...FACES.map((face) => planted(face, false))].join(""));
  expect(cut(f)).toEqual([...FACES.map(() => true), ...FACES.map(() => false)]);
});
