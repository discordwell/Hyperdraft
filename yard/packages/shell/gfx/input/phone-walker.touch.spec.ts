// The phone walker's reading of boxes that scroll (gfx/phone.ts `collectPhone`), on hand-made pages in a phone's context
// held on its side at the real iOS Safari size (750x340): a box scrolls the way its overflow asks, and what lies past it
// that way is reached by a finger's scroll; a list asked to scroll down alone scrolls sideways too when a row in it is
// too wide (the browser makes its other side auto), and what lies past that side is cut, not reached. The verifier's
// plant P4b (2026-12-19): a 758 px row in the reward's list, laid out to scroll down, was cut at 750 px and the walker
// let it pass, as it let anything in any box that scrolls; and a button cut so was given its whole box to press.

import { expect, test } from "@playwright/test";
import type { PhoneRead } from "../phone.ts";
import { collectPhone } from "../phone.ts";

test.use({ viewport: { width: 750, height: 340 } });

const ROW = "flex-shrink:0;display:flex;justify-content:space-between;font:14px sans-serif";
const CARDS = Array.from({ length: 10 }, (_, i) => `<div data-card-uid="${i + 1}" style="flex-shrink:0;width:100px;height:120px;margin-right:8px;background:#ddd">Card ${i + 1}</div>`).join("");

/** A phone page: a list laid out to scroll down (`list`, its overflow as given), a strip laid out to scroll across. */
const pageWith = (list: string) => `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>.both { overflow: auto }</style></head><body style="margin:0">
  <div data-region="app" data-form="phone" style="position:relative;width:750px;height:340px;overflow:hidden">
    <div data-region="list" ${list} style="position:absolute;left:0;top:0;width:750px;height:200px;${list === "" ? "overflow-y:auto;" : ""}display:flex;flex-direction:column;align-items:flex-start">
      <div data-plant="row" style="width:770px;${ROW}"><span>Row start</span><span>the row's far end</span></div>
      <button data-control="cut" style="flex-shrink:0;margin-left:720px;width:60px;height:48px;padding:0">Go</button>
      <div style="flex-shrink:0;height:400px">A long list.</div>
      <button data-control="below" style="flex-shrink:0;width:120px;height:48px">Below</button>
    </div>
    <div data-region="strip" style="position:absolute;left:0;top:210px;width:750px;height:130px;overflow-x:auto;display:flex">${CARDS}</div>
  </div>
</body>`;

const read = async (page: import("@playwright/test").Page, html: string): Promise<PhoneRead> => {
  await page.setContent(html);
  return (await page.evaluate(collectPhone)) as PhoneRead;
};
const press = (r: PhoneRead, id: string) => r.presses.find((p) => p.id === id)!;

test("a row too wide for a list laid out to scroll down is cut by the list, and the list scrolls sideways", async ({ page }) => {
  const r = await read(page, pageWith(""));
  const past = Object.fromEntries(r.outside.map((o) => [o.id, { past: Math.round(o.past), in: o.in ?? null }]));
  expect(past["words:the row's far end"], "the row's end, cut by the list").toEqual({ past: 20, in: "region:list" });
  expect(past["control:cut"], "the button the list cuts").toEqual({ past: 30, in: "region:list" });
  expect(r.boxes.map((b) => ({ id: b.id, axis: b.axis, wide: b.by >= 20 }))).toEqual([{ id: "region:list", axis: "x", wide: true }]);
  // A finger presses what it sees of the cut button; the one below the fold is scrolled to, its box whole.
  expect({ scrolls: press(r, "control:cut").scrolls, under: (press(r, "control:cut").hit?.w ?? 0) < 44 }).toEqual({ scrolls: false, under: true });
  expect({ scrolls: press(r, "control:below").scrolls, w: press(r, "control:below").hit?.w }).toEqual({ scrolls: true, w: 120 });
  // The strip is laid out to scroll across: its cards past the window are scrolled to, never outside.
  expect(r.outside.filter((o) => o.id.startsWith("card:") || o.id === "control:below" || o.id.startsWith("words:Card") || o.id.startsWith("words:A long"))).toEqual([]);
  expect(press(r, "card:10").scrolls).toBe(true);
  expect(r.scroll.w, "the page itself does not scroll sideways").toBe(750);
});

test("a list a rule asks to scroll both ways scrolls the row to a finger: nothing cut, no box", async ({ page }) => {
  const r = await read(page, pageWith('class="both"'));
  expect(r.outside).toEqual([]);
  expect(r.boxes).toEqual([]);
  expect(press(r, "control:cut").scrolls).toBe(true);
});
