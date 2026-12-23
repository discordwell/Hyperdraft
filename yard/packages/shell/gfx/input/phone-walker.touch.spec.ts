// The phone walker's reading of boxes that scroll (gfx/phone.ts `collectPhone`), on hand-made pages in a phone's context
// held on its side at the real iOS Safari size (750x340): a box scrolls the way its overflow asks, and what lies past it
// that way is reached by a finger's scroll; a list asked to scroll down alone scrolls sideways too when a row in it is
// too wide (the browser makes its other side auto), and what lies past that side is cut, not reached. The verifier's
// plant P4b (2026-12-19): a 758 px row in the reward's list, laid out to scroll down, was cut at 750 px and the walker
// let it pass, as it let anything in any box that scrolls; and a button cut so was given its whole box to press.

import { expect, test } from "@playwright/test";
import type { PhoneRead } from "../phone.ts";
import { REACH, collectPhone } from "../phone.ts";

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
  // A finger presses what it sees of the cut button; the one below the fold is scrolled to and read there, whole (to
  // the measure's reach, REACH each way from its middle).
  expect({ scrolls: press(r, "control:cut").scrolls, under: (press(r, "control:cut").hit?.w ?? 0) < 44 }).toEqual({ scrolls: false, under: true });
  expect({ scrolls: press(r, "control:below").scrolls, w: press(r, "control:below").hit?.w, h: press(r, "control:below").hit?.h }).toEqual({ scrolls: true, w: 2 * REACH + 0.5, h: 48 });
  // The strip is laid out to scroll across: its cards past the window are scrolled to, never outside.
  expect(r.outside.filter((o) => o.id.startsWith("card:") || o.id === "control:below" || o.id.startsWith("words:Card") || o.id.startsWith("words:A long"))).toEqual([]);
  expect(press(r, "card:10").scrolls).toBe(true);
  expect(r.scroll.w, "the page itself does not scroll sideways").toBe(750);
});

// The verifier's probe (round 2, 2026-12-19): below the fold of a list laid out to scroll down, nothing was held to the
// phone's sizes. A press there was given its whole box (and the check then skipped it as drawn past the window), and its
// words were never measured, the frame facts reading the words in view alone. A finger scrolls to them: the walker reads
// them so, the list scrolled to each and back.
const FOLD = `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0">
  <div data-region="app" data-form="phone" style="position:relative;width:750px;height:340px;overflow:hidden">
    <div data-region="shop" style="position:absolute;left:0;top:48px;width:750px;height:242px;overflow-y:auto;display:flex;flex-direction:column;align-items:flex-start;font:14px sans-serif">
      <span style="flex-shrink:0;font-size:12px">In view at rest.</span>
      <div style="flex-shrink:0;height:400px">A long list.</div>
      <span style="flex-shrink:0;font-size:9px">small print below the fold</span>
      <span data-words="rules" style="flex-shrink:0;font-size:11px">Deal 6 below the fold.</span>
      <button data-control="small" style="flex-shrink:0;width:40px;height:40px;min-width:0;min-height:0;padding:0">S</button>
      <div style="flex-shrink:0;position:relative;width:200px;height:60px">
        <button data-control="covered" style="position:absolute;left:0;top:0;width:120px;height:48px;padding:0">Covered</button>
        <div style="position:absolute;left:0;top:24px;width:200px;height:36px;background:#888">Over its foot</div>
      </div>
      <button data-control="big" style="flex-shrink:0;width:120px;height:48px">Big</button>
      <div style="flex-shrink:0;width:100px;height:20px;overflow:hidden"><span style="display:block;margin-top:40px;font-size:8px">hidden by its own box</span></div>
    </div>
  </div>
</body>`;

test("below the fold of a list laid out to scroll down, a finger's press areas and the words' sizes are read, the list scrolled to each", async ({ page }) => {
  const r = await read(page, FOLD);
  const area = (id: string) => ({ scrolls: press(r, id).scrolls, w: press(r, id).hit?.w ?? 0, h: press(r, id).hit?.h ?? 0 });
  expect(area("control:small")).toEqual({ scrolls: true, w: 40, h: 40 });
  expect(area("control:big")).toEqual({ scrolls: true, w: 2 * REACH + 0.5, h: 48 });
  // Its box is 48 high; what is drawn over its foot leaves a finger 24.
  expect(area("control:covered").scrolls).toBe(true);
  expect(area("control:covered").h).toBeCloseTo(24, 0);
  // The font as drawn: the computed size times the scale round it, read from boxes (a hundredth of a pixel off).
  const words = Object.fromEntries(r.scrolledWords.map((w) => [w.text, { kind: w.kind, font: Math.round(w.font * 10) / 10, in: w.in }]));
  expect(words["small print below the fold"]).toEqual({ kind: "screen", font: 9, in: "region:shop" });
  expect(words["Deal 6 below the fold."]).toEqual({ kind: "rules", font: 11, in: "region:shop" });
  expect(Object.keys(words)).toEqual(expect.arrayContaining(["S", "Covered", "Big", "Over its foot"]));
  // Read by the frame facts, in view at rest; and hidden by its own box wherever the list is scrolled.
  expect(words["In view at rest."]).toBeUndefined();
  expect(words["hidden by its own box"]).toBeUndefined();
  expect(r.outside).toEqual([]);
  expect(await page.evaluate(() => document.querySelector("[data-region=shop]")!.scrollTop), "the list is back where it was").toBe(0);
});

// The verifier's plant P4d (round 2, 2026-12-19): a row 20 px too wide for a 300 px panel that hides what spills had its
// end cut inside the window, and the walker let it pass ("on a side it hides, what lies past is not drawn"). Words a
// box cuts short sideways are cut; words it hides whole, and words cut where the box writes an ellipsis, are not.
const HIDING = `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0">
  <div data-region="app" data-form="phone" style="position:relative;width:750px;height:340px;overflow:hidden;font:14px sans-serif">
    <div data-region="panel" style="position:absolute;left:12px;top:20px;width:300px;overflow:hidden">
      <div style="${ROW};width:320px;flex-wrap:nowrap"><span>Panel start</span><span>panel far end</span></div>
    </div>
    <div data-region="dots" style="position:absolute;left:12px;top:80px;width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">A name too long for its plate</div>
    <div data-region="drawer" style="position:absolute;left:12px;top:140px;width:200px;height:40px;overflow:hidden"><div style="margin-left:220px;white-space:nowrap">Shut away whole</div></div>
  </div>
</body>`;

test("words a box that hides what spills cuts short sideways are cut by it; hidden whole or ended with an ellipsis, not", async ({ page }) => {
  const r = await read(page, HIDING);
  expect(r.outside.map((o) => ({ id: o.id, past: Math.round(o.past), in: o.in ?? null }))).toEqual([{ id: "words:panel far end", past: 20, in: "region:panel" }]);
});

test("a list a rule asks to scroll both ways scrolls the row to a finger: nothing cut, no box", async ({ page }) => {
  const r = await read(page, pageWith('class="both"'));
  expect(r.outside).toEqual([]);
  expect(r.boxes).toEqual([]);
  expect(press(r, "control:cut").scrolls).toBe(true);
});
