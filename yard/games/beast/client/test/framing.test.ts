// What a story page names stays in its picture (client/framing.ts): the opening's pages, the acts' closes and openings
// and the ending's, each as it is drawn for the frames a player has it in. Regression (a player's page at 1728 by 934,
// 2026-12-23): the Doorman's hat was outside the opening's second picture, and the hand with the camera outside its third.

import { describe, expect, it } from "vitest";
import type { EndingSlot } from "../../../../packages/core/src/index.ts";
import type { Size } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { PLATE, art } from "../art.tsx";
import type { Box } from "../framing.ts";
import { FIGURE_KEPT, PAGE_KEPT } from "../framing.ts";
import { INTRO } from "../intro.ts";
import { PHONE_BLOCK, PHONE_CONTRACT } from "../phone/views.tsx";
import { NEAR_FOOT } from "../sets.ts";
import { ART } from "../shape.tsx";
import { DOORMAN_DRAWN } from "../skin/after_you.ts";
import { HIS, seats } from "../skin/back_in.ts";

/** The picture's own place on each page, as the page lays it out (measured in the browser, 2026-12-23): on a desk of 1728 by 934, on one of 1440 by 900, and on a phone of 844 by 390 lying down. */
const STORY: readonly Size[] = [{ w: 1705, h: 677 }, { w: 1418, h: 652 }, { w: 488, h: 340 }, { w: 421, h: 340 }];
const ENDING: readonly Size[] = [{ w: 1705, h: 639 }, { w: 1705, h: 601 }, { w: 1418, h: 614 }, { w: 1418, h: 576 }, { w: 488, h: 340 }];
/** And every shape between a square and one more than three times as wide as it is tall. */
const SHAPES: readonly Size[] = Array.from({ length: 23 }, (_, i) => ({ w: 1200, h: Math.round(1200 / (1 + i * 0.1)) }));

const panels = (slots: readonly EndingSlot[] | undefined): string[] => (slots ?? []).flatMap((slot) => slot.map((c) => c.panel));
const OPENING = INTRO.screens!.map((s) => s.picture);
const ACTS = game.content.acts.flatMap((a) => [...panels(a.closing), ...panels(a.opening)]);
const ENDINGS = [...new Set([...game.content.acts.flatMap((a) => panels(a.ending)), ART.lost])].filter((key) => key !== ART.endCard);

type Seen = { readonly what: string; readonly box: Box };

/** What a page keeps, each box in the picture's own frame, `size` large, read off the drawing itself. */
function keptOn(key: string, size: Size): readonly Seen[] {
  const svg = art.standIn(key)(size);
  const [, head] = /^<svg ([^>]*)>/.exec(svg)!;
  const view = /viewBox="([^"]+)"/.exec(head!)![1]!.split(" ").map(Number) as [number, number, number, number];
  const sx = size.w / view[2];
  const sy = size.h / view[3];
  // Drawn at its frame's own shape, so the page trims nothing off it.
  expect(sx / sy, `${key} is stretched`).toBeCloseTo(1, 1);
  const seen = (what: string, [x0, y0, x1, y1]: Box): Seen => ({ what, box: [(x0 - view[0]) * sx, (y0 - view[1]) * sy, (x1 - view[0]) * sx, (y1 - view[1]) * sy] });
  const own = PAGE_KEPT[key];
  if (own !== undefined) return Object.entries(own).map(([what, b]) => seen(what, b));
  const out: Seen[] = [];
  // The figures it stands in a room, each by what of it must stay.
  for (const m of svg.matchAll(/data-who-painted="[a-z_]+" transform="translate\(([\d.-]+) ([\d.-]+)\)( scale\(-1 1\))?"><image href="[^"]*?char\.([a-z_.]+?)\.webp[^"]*" x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/g)) {
    const [tx, ty, ix, iy, iw] = [m[1], m[2], m[5], m[6], m[7]].map(Number) as [number, number, number, number, number];
    const figure = FIGURE_KEPT[m[4]!];
    expect(figure, `${key}: ${m[4]}`).toBeDefined();
    const k = iw / CANVAS[m[4]!.split(".")[0]!]!;
    for (const [what, [x0, y0, x1, y1]] of Object.entries(figure!.kept)) {
      const [a, b] = m[3] === undefined ? [tx + ix + x0 * k, tx + ix + x1 * k] : [tx - ix - x1 * k, tx - ix - x0 * k];
      out.push(seen(what, [a, ty + iy + y0 * k, b, ty + iy + y1 * k]));
    }
  }
  for (const m of svg.matchAll(/data-who-drawn="villain" transform="translate\(([\d.-]+) ([\d.-]+)\) scale\(([\d.-]+) ([\d.]+)\)"/g)) {
    const [, , w, h] = DOORMAN_DRAWN.box.split(" ").map(Number) as [number, number, number, number];
    const [x, foot, k] = [Number(m[1]), Number(m[2]), Number(m[4])];
    out.push(seen("the Doorman", [x - (w * k) / 2, foot - h * k, x + (w * k) / 2, foot]));
  }
  // The Director's cell, 0.6 as wide as it is tall.
  if (svg.includes('data-who-drawn="beast_director"')) {
    const [x, y] = /data-lock="" transform="translate\(([\d.-]+) ([\d.-]+)\)/.exec(svg)!.slice(1).map(Number) as [number, number];
    out.push(seen("the Director in her cell", [x, y, x + (size.h * NEAR_FOOT - y) * 0.6, size.h * NEAR_FOOT]));
  }
  return out;
}
/** The width of each painted figure's canvas, as the art run keeps it. */
const CANVAS: Readonly<Record<string, number>> = { player: 986, keeper: 164, beast_guard: 567 };

function holds(key: string, size: Size): void {
  const kept = keptOn(key, size);
  expect(kept.length, `${key} names nothing that must stay in it`).toBeGreaterThan(0);
  for (const { what, box } of kept) {
    const out = box[0] < 0 || box[1] < 0 || box[2] > size.w || box[3] > size.h;
    expect(out, `${key} at ${size.w} by ${size.h}: ${what} at ${box.map(Math.round).join(" ")}`).toBe(false);
  }
}

describe("what a story page names stays in its picture", () => {
  it.each(OPENING)("the opening's %s", (key) => [...STORY, ...SHAPES].forEach((size) => holds(key, size)));
  it.each(ACTS)("an act's %s", (key) => [...STORY, ...SHAPES].forEach((size) => holds(key, size)));
  it.each(ENDINGS)("the ending's %s", (key) => [...ENDING, ...SHAPES].forEach((size) => holds(key, size)));

  it("the ending's last, his cell in the middle of his block, however many cells he filled", () => {
    for (const size of ENDING)
      for (let count = 0; count <= 24; count++) {
        const { his } = seats(count, size);
        // As back_in.tsx lays it: his cell fills its place from its top, its middle in the middle.
        const k = Math.max(his.w / HIS.w, his.h / HIS.h);
        const x = HIS.x + (HIS.w - his.w / k) / 2;
        for (const [what, [x0, y0, x1, y1]] of Object.entries({ ...PAGE_KEPT["scene/a3-end-morning"], "his first mark": [690, 150, 700, 268] as Box }))
          expect(x0 >= x && x1 <= x + his.w / k && y0 >= HIS.y && y1 <= HIS.y + his.h / k, `${what}, ${count} cells at ${size.w} by ${size.h}`).toBe(true);
      }
  });

  it("keeps SCP-3125's mark on his lens off his raised hand and off everybody at the end of Act 2", () => {
    // Whoever stands in the cage: the close with SCP-1471 there had the mark on his hand (2026-12-24).
    for (const key of ["scene/a2-close", "scene/a2-close-1471", "scene/a2-close-1471-lens", "scene/a2-close-3199"]) for (const size of STORY) {
      const [x, y, k] = /data-smudge="smudge-lens" transform="translate\((\S+) (\S+)\) scale\((\S+)\)"/.exec(art.standIn(key)(size))!.slice(1).map(Number) as [number, number, number];
      const over = Object.entries(PAGE_KEPT[key]!).filter(([, [x0, y0, x1, y1]]) => x < x1 && x + 200 * k > x0 && y < y1 && y + 200 * k > y0);
      expect(over, `${key} at ${size.w} by ${size.h}`).toEqual([]);
    }
    // Regression (2026-12-23): moved off his hand there, it lay on Ruth's hair in the scene's next picture.
    for (const size of STORY) {
      const [x, y, k] = /data-smudge="smudge-lens" transform="translate\((\S+) (\S+)\) scale\((\S+)\)"/.exec(art.standIn("scene/a2-close-book")(size))!.slice(1).map(Number) as [number, number, number];
      const [x0, y0, x1, y1] = PAGE_KEPT["scene/a2-close-book"]!["Ruth's head"]!, mid = { x: x + 100 * k, y: y + 100 * k };
      expect(mid.x > x0 && mid.x < x1 && mid.y > y0 && mid.y < y1, `${size.w} by ${size.h}`).toBe(false);
    }
  });

  it("keeps his face behind the lost run's bars clear of the card of his block on a phone", () => {
    // Regression (2026-12-23): the card, 40 px wider than the desk's, lay over his eye. The frames are the picture of the
    // last page at 844 by 390 and at 667 by 331, and the card stands at its top right.
    for (const size of [{ w: 488, h: 340 }, { w: 386, h: 263 }]) {
      const [x0, , wide] = /viewBox="(\S+) (\S+) (\S+) \S+"/.exec(art.standIn(ART.lost)(size))!.slice(1).map(Number) as [number, number, number];
      const face = ((PAGE_KEPT[ART.lost]!["his head"]![2] - x0) * size.w) / wide;
      expect(face, `${size.w} by ${size.h}`).toBeLessThan(size.w - PHONE_BLOCK.pad - PHONE_BLOCK.w);
    }
  });

  it("keeps his face behind the lost run's bars clear of the contract at the picture's foot on a phone", () => {
    // Regression (2026-12-23): the contract stood at the picture's left, as tall as the picture, over all of him.
    for (const size of [{ w: 488, h: 340 }, { w: 386, h: 263 }]) {
      const [, y0, , tall] = /viewBox="(\S+) (\S+) (\S+) (\S+)"/.exec(art.standIn(ART.lost)(size))!.slice(1).map(Number) as [number, number, number, number];
      const face = ((PAGE_KEPT[ART.lost]!["his head"]![3] - y0) * size.h) / tall;
      expect(face, `${size.w} by ${size.h}`).toBeLessThan(size.h - PHONE_BLOCK.pad - PHONE_CONTRACT.h);
    }
  });

  it("carries a painting on past its edge where what must stay stands too near it", () => {
    // From Ruth to the lens on his wall is wider than a phone's frame has it: the ceiling goes on over it and the floor under it.
    const page = art.standIn(ART.intro(1))(STORY[3]!);
    for (const side of ["over", "under"]) expect(page).toContain(`data-carried-on="${side}"`);
    for (const side of ["left", "right"]) expect(page).not.toContain(`data-carried-on="${side}"`);
    // Each strip ends on a whole pixel of the frame, past the one the painting's edge falls in. Regression (2026-12-23):
    // ended inside a pixel, it showed a thin line down each side of the lost run's ending.
    let carried = 0;
    for (const size of ENDING) {
      const lost = art.standIn(ART.lost)(size);
      const [, x0, , wide] = /viewBox="(\S+) (\S+) (\S+) \S+"/.exec(lost)!.map(Number);
      const [, x, w] = (/data-carried-on="left" x="(\S+)" y="\S+" width="(\S+)"/.exec(lost) ?? []).map(Number);
      if (x === undefined) continue;
      carried++;
      const px = wide! / size.w, ends = (x + w! - x0!) / px;
      expect((x + w!) / px, `${size.w} by ${size.h}`).toBeGreaterThanOrEqual(0.99);
      expect(Math.abs(ends - Math.round(ends)), `${size.w} by ${size.h}`).toBeLessThan(0.02);
    }
    expect(carried).toBeGreaterThan(0);
    // A frame of the painting's own shape shows the page as it is.
    expect(art.standIn("scene/a3-end-gate")(PLATE)).not.toContain("data-carried-on");
  });
});
