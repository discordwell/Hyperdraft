// What stands on the stone under a foe has room there at every size and however many stand against her: his number and his
// bar, LAND's strip with its price, and the joints between; and cards to pick from fill a page.

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Row } from "../does.tsx";
import { rowsApart } from "../does.tsx";
import { landLook, landOut, landWide, nearest } from "../land.tsx";
import { PAGE_CARD, cardMost, pickSize } from "../page-card.ts";
import { under } from "../over.tsx";
import { landTop, phoneLayoutOf } from "../phone/table.ts";
import type { FightPlace } from "../shape.tsx";
import { SET } from "../shape.tsx";
import { LINES, layoutOf } from "../table.tsx";
import { shopCard } from "../views.tsx";

const PAGES = [[1728, 934], [1440, 800], [1366, 768], [1024, 768], [844, 390], [712, 300]] as const;
/** The pages a fight is laid out on, with so many against her. */
function* pages(counts: readonly number[]) {
  for (const [w, h] of PAGES)
    for (const n of counts) {
      const phone = h < 500, fits = boxFor({ w, h }, phone ? "phone" : "desk");
      if (!fits.ok) throw new Error(`${w} by ${h} has no box`);
      const foes = Array.from({ length: n }, (_, i) => ({ uid: i + 1, enemy: "trooper" }));
      yield { phone, box: fits.box, l: (phone ? phoneLayoutOf : layoutOf)(fits.box, foes, "holy-ground"), at: `${n} at ${w}` };
    }
}

// Regression (2026-12-24, the Last Park on a phone): the strip of one lay over the price of the one before him, and what a
// Bailiff would add stood on Velvet's blow.
describe("what stands over their heads", () => {
  const row = (uid: number, x: number, wide: number, foot = 100): Row => ({ uid, x, foot, wide, high: 40, from: 0 });
  it("is moved aside until none lies over another's, and no further", () => {
    const at = rowsApart([row(1, 100, 100), row(2, 180, 100), row(3, 300, 180)], 400, 4);
    expect([...at]).toEqual([[1, 62], [2, 166], [3, 310]].map(([uid, x]) => [uid, expect.closeTo(x!, 5)]));
    expect(rowsApart([row(1, 100, 100), row(2, 180, 100, 160)], 400, 4)).toEqual(new Map([[1, 100], [2, 180]]));
    expect(rowsApart([{ ...row(1, 100, 100), from: 90 }, row(2, 180, 100)], 400, 4)).toEqual(new Map([[1, 140], [2, 244]]));
  });
});

// Regression (2026-12-23): the sign stood at a foe's feet and hid him from the knee down, so that nobody was seen to walk or strike.
describe("LAND's strip", () => {
  it("stands on the stone under a foe's health, clear of his boots, with its price inside his own column", () => {
    for (const { l, phone, at } of pages([1, 3, 5])) {
      const top = phone ? landTop(l) : Math.round(LINES.land * l.u);
      // `parts`: something of the price stands beside it, as the blow that comes back or the place's coin (land.tsx).
      for (const parts of [false, true]) for (const f of l.foes) {
        const look = landLook(Math.min(...l.foes.map((x) => x.plate.w)) / l.u, phone, parts, nearest(l.foes) / l.u);
        expect(top, `${at}: his number and his bar`).toBeGreaterThanOrEqual(f.plate.y + f.plate.h);
        expect(landWide(look) * l.u, `${at}: a price of three figures in ${JSON.stringify(look)}`).toBeLessThanOrEqual(f.plate.w);
      }
    }
  });
  // Regression (2026-12-24, four on a phone): each of the first three prices lay under the next man's strip, and -39 read as -3.
  it("ends with its price before the next one's begins, up to four of them", () => {
    for (const { l, phone, at } of pages([2, 3, 4])) for (const parts of [false, true]) {
      const near = nearest(l.foes) / l.u, look = landLook(Math.min(...l.foes.map((x) => x.plate.w)) / l.u, phone, parts, near);
      expect(landWide(look) + landOut(look), `${at}: ${JSON.stringify(look)}`).toBeLessThanOrEqual(near);
    }
  });
});

// Regressions (2026-12-24): beside a debt's price three strips had a picture for the word, and of two foes near each other on a phone the first lesson's strips too, which says LAND.
describe("the word LAND", () => {
  it("is written on the strip against up to four of them, whatever else is on it", () => {
    for (const [w, h] of [[1728, 934], [1440, 800], [844, 390]] as const) {
      const phone = h < 500, fits = boxFor({ w, h }, phone ? "phone" : "desk");
      if (!fits.ok) throw new Error(`${w} by ${h} has no box`);
      for (const place of Object.keys(SET) as FightPlace[])
        for (const n of [1, 2, 3, 4]) {
          const l = (phone ? phoneLayoutOf : layoutOf)(fits.box, Array.from({ length: n }, (_, i) => ({ uid: i + 1, enemy: "trooper" })), place);
          for (const parts of [false, true]) expect(landLook(Math.min(...l.foes.map((x) => x.plate.w)) / l.u, phone, parts, nearest(l.foes) / l.u).size, `${n} at ${place}, ${w} wide: ${l.foes.map((x) => x.plate.w).join(" ")}`).not.toMatch(/crowd/);
        }
    }
  });
});

describe("a joint of the stone", () => {
  it("goes through nobody's column, where his number, his bar and LAND are, however many stand there", () => {
    for (const { l, at } of pages([1, 2, 3, 4, 5]))
      for (const f of l.foes) for (const j of l.kerb.joints) expect(j <= f.plate.x || j >= f.plate.x + f.plate.w, `${at}: foe ${f.uid}, a joint at ${j}`).toBe(true);
  });
});

describe("cards to pick from", () => {
  it("fill the page: about 300 wide in the owner's window, inside the room at every size, a card's own shape", () => {
    const three = pickSize(3, { w: 1696, h: 770 }, 24, cardMost(934));
    expect(three.w).toBeGreaterThanOrEqual(290);
    for (const n of [1, 3, 5])
      for (const [w, h] of [[1696, 770], [1248, 560], [820, 250], [726, 196]] as const) {
        const s = pickSize(n, { w, h }, 24, cardMost(h));
        const at = `${n} in ${w}x${h}`;
        expect(n * s.w + (n - 1) * 24, at).toBeLessThanOrEqual(w);
        expect(s.h, at).toBeLessThanOrEqual(h);
        expect(Math.abs(s.w / s.h - PAGE_CARD.w / PAGE_CARD.h), at).toBeLessThan(0.01);
      }
  });

  it("stand two shelves deep in the shop with their prices and the parts, over the kerb", () => {
    // Regression (2026-12-24): in a page of 1024 by 768 the parts lay under the signs at its corner.
    const least = under({ box: { size: { w: 1024, h: 768 }, form: "desk" } } as unknown as Parameters<typeof under>[0]);
    for (const [w, h] of [[1696, 876], [1600, 780], [2400, 1300], [least.w, least.h]] as const) {
      const c = shopCard({ w, h });
      expect(7 * c.w + 6 * 12 + 40, `${w}x${h}`).toBeLessThanOrEqual(w);
      expect(2 * (c.h + 24 + 26) + c.parts + 2 * 14, `${w}x${h}`).toBeLessThanOrEqual(h);
      expect(c.parts, `a part's words at ${w}x${h}`).toBeGreaterThanOrEqual(120);
    }
  });
});
