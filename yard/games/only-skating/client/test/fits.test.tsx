// What stands on the stone under a foe has room there at every size and however many stand against her: his number and his
// bar, LAND's strip with its price, and the joints between; and cards to pick from fill a page.

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import type { Row } from "../does.tsx";
import { rowsApart } from "../does.tsx";
import type { LandHolds } from "../land.tsx";
import { landLook, landOut, landWide, nearest } from "../land.tsx";
import { PAGE_CARD, cardMost, pickSize } from "../page-card.ts";
import { landTop, phoneLayoutOf } from "../phone/table.ts";
import type { FightPlace } from "../shape.tsx";
import { SET } from "../shape.tsx";
import { LINES, faceOf, layoutOf, overTo } from "../table.tsx";
import { CART, cartOf } from "../cart.tsx";
import { cornerSizes } from "../margins.ts";
import { tailW } from "../way-on.tsx";
import { WHEELS_BROAD } from "../wheels-stands.tsx";

const PAGES = [[1728, 934], [1440, 800], [1366, 768], [1024, 768], [932, 430], [844, 390], [712, 300]] as const;
/** What may stand before the word on one of the strips: nothing, the flag of a landing that wins, another sign, or each on another man's. */
const LEADS: readonly LandHolds[] = [{}, { wins: true }, { does: true }, { wins: true, does: true }, { tells: 2 }, { tells: 2, wins: true }];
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
  // Regression (2026-12-24, the Last Park on a phone): what Velvet would lend stood past the page's right end, since she stands by it.
  it("ends on the page, whoever it is over", () => {
    expect(rowsApart([row(1, 380, 100)], 400, 4)).toEqual(new Map([[1, 350]]));
  });
  // Regression (2026-12-24, somebody's whole evening): five signs over the Receiver ran on under the deck's picture.
  it("ends before the signs at the page's corner, where it stands as high as they do", () => {
    const fits = boxFor({ w: 1728, h: 934 }, "desk"), box = fits.ok ? fits.box : null!, { x, foot } = cornerSizes(box.size.w, false);
    expect([overTo(foot - 1, box) < x, overTo(foot, box) > x]).toEqual([true, true]);
    expect(rowsApart([{ ...row(1, x - 40, 300), to: overTo(0, box) }], 1720, 8).get(1)! + 150).toBeLessThan(x);
  });
});

// Regression (2026-12-23): the sign stood at a foe's feet and hid him from the knee down, so that nobody was seen to walk or strike.
describe("LAND's strip", () => {
  it("stands on the stone under a foe's health, clear of his boots, with its price inside his own column", () => {
    for (const { l, phone, box, at } of pages([1, 3, 5])) {
      const top = phone ? landTop(l) : Math.round(LINES.land * l.u);
      // `parts`: how many things stand beside the price, as the blow that comes back or the place's coin (land.tsx). With them it may go out over his column, and over nobody's strip and no joint.
      for (const parts of [0, 1, 2]) for (const energy of [false, true]) for (const leads of LEADS) for (const [i, f] of l.foes.entries()) {
        const look = landLook(l, { phone, w: box.size.w, to: box.size.w - (phone ? 0 : tailW(box)) }, { parts, energy, ...leads }), wide = landWide(look) * l.u, x = f.plate.x + f.plate.w / 2;
        expect(top, `${at}: his number and his bar`).toBeGreaterThanOrEqual(f.plate.y + f.plate.h);
        const { tells: _, stacked: __, ...plain } = look;
        expect(landWide({ ...plain, parts: 0, energy: false }) * l.u, `${at}: a price of three figures in ${JSON.stringify(look)}`).toBeLessThanOrEqual(f.plate.w);
        expect(x + wide / 2 + landOut(look) * l.u, `${at}: foe ${i} past the page's edge in ${JSON.stringify(look)}`).toBeLessThanOrEqual(box.size.w);
        if (wide > f.plate.w) {
          expect(x + wide / 2, `${at}: past the way on`).toBeLessThanOrEqual(box.size.w - (phone ? 0 : tailW(box)));
          for (const j of l.kerb.joints) expect(Math.abs(j - x), `${at}: foe ${i} over a joint`).toBeGreaterThanOrEqual(wide / 2);
        }
      }
    }
  });
  // Regression (2026-12-24, somebody new, five fights with the Two Brothers): on a phone, and with two Bailiffs beside them, no
  // LAND had the number of the blow that comes back for it, with nothing else on any of them.
  it("has the number a whole fight is about, against up to four of them on every page", () => {
    for (const { l, phone, box, at } of pages([1, 2, 3, 4]))
      for (const tells of [1, 2]) for (const ends of [false, true]) expect(landLook(l, { phone, w: box.size.w, to: box.size.w - (phone ? 0 : tailW(box)) }, { tells, ends }).tells, at).toBe(tells);
  });
  // Regression (2026-12-25, the same fight with less health): who goes down with a landing lies in the plaster's place, which had
  // given way to that number, and -73 read as -7 on the first three.
  it("ends before the next one's begins with her lying on it too, up to four of them", () => {
    for (const { l, phone, box, at } of pages([2, 3, 4])) for (const tells of [undefined, 1, 2]) for (const parts of [0, 1, 2]) {
      const { bare: _, ends: __, ...look } = landLook(l, { phone, w: box.size.w, to: box.size.w - (phone ? 0 : tailW(box)) }, { parts, ends: true, ...(tells === undefined ? {} : { tells }) });
      expect(landWide({ ...look, stacked: true }) + landOut(look), `${at}: ${JSON.stringify(look)}`).toBeLessThanOrEqual(nearest(l));
    }
  });
  // Regressions (2026-12-24, four on a phone): each of the first three prices lay under the next man's strip, and -39 read as -3;
  // and where a landing on each of them won, under the next one's flag.
  it("ends with its price before the next one's begins, up to four of them", () => {
    for (const { l, phone, box, at } of pages([2, 3, 4])) for (const parts of [0, 1, 2]) for (const energy of [false, true]) for (const leads of LEADS) {
      const near = nearest(l), look = landLook(l, { phone, w: box.size.w, to: box.size.w - (phone ? 0 : tailW(box)) }, { parts, energy, ...leads });
      expect(landWide(look) + landOut(look), `${at}: ${JSON.stringify(look)}`).toBeLessThanOrEqual(near);
    }
  });
});

describe("LAND's strip in larger words", () => {
  it("says what the drawn one says, as large as that has room for", () => {
    for (const { l, phone, box, at } of pages([1, 2, 3, 4])) for (const parts of [0, 1, 2]) for (const energy of [false, true]) for (const leads of LEADS) for (const text of [1.15, 1.3]) {
      const page = { phone, w: box.size.w, to: box.size.w - (phone ? 0 : tailW(box)) }, holds = { parts, energy, ...leads };
      const { k = 1, ...look } = landLook(l, page, holds, text);
      expect(look, at).toEqual(landLook(l, page, holds));
      expect(k, at).toBeGreaterThanOrEqual(1);
      expect(landWide({ ...look, k }) + landOut({ ...look, k }), `${at}: ${JSON.stringify(look)}`).toBeLessThanOrEqual(nearest(l));
    }
    expect(landLook(pages([1]).next().value!.l, { phone: false, w: 1728, to: 1492 }, {}, 1.3).k).toBeGreaterThan(1.1);
  });
});

// Regressions (2026-12-24): beside a debt's price three strips had a picture for the word, and of two foes near each other on a phone the first lesson's strips too, which says LAND.
describe("the word LAND", () => {
  it("is written on the strip against up to four of them, whatever else is on it", () => {
    for (const [w, h] of [[1728, 934], [1440, 800], [932, 430], [844, 390]] as const) {
      const phone = h < 500, fits = boxFor({ w, h }, phone ? "phone" : "desk");
      if (!fits.ok) throw new Error(`${w} by ${h} has no box`);
      for (const place of Object.keys(SET) as FightPlace[])
        for (const n of [1, 2, 3, 4]) {
          const l = (phone ? phoneLayoutOf : layoutOf)(fits.box, Array.from({ length: n }, (_, i) => ({ uid: i + 1, enemy: "trooper" })), place);
          for (const parts of [0, 1, 2]) for (const energy of [false, true]) for (const leads of LEADS) expect(landLook(l, { phone, w, to: w }, { parts, energy, ...leads }).size, `${n} at ${place}, ${w} wide: ${l.foes.map((x) => x.plate.w).join(" ")}`).not.toMatch(/crowd/);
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

  it("stand two shelves deep in the shop with their prices and the parts, over the kerb and clear of the signs at the page's corner", () => {
    // Regression (2026-12-24): in a page of 1024 by 768 the parts lay under the signs at its corner.
    for (const [w, h] of [[1728, 934], [1633, 900], [1440, 800], [1024, 768], [2400, 1300]] as const) {
      const box = { size: { w, h }, form: "desk" } as unknown as Parameters<typeof cartOf>[0], c = cartOf(box), corner = cornerSizes(w, false), at = `${w}x${h}`;
      expect(c.end, at).toBeLessThanOrEqual(w);
      expect(c.top + (CART.parts + CART.shelf + CART.card) * c.s, at).toBeLessThan(c.foot);
      expect(c.end <= corner.x || c.top >= corner.foot, at).toBe(true);
      // A card on them is read as it stands: nothing larger is drawn beside them any more.
      expect(CART.col * c.s, at).toBeGreaterThan(125);
    }
  });

  it("leave Wheels and her whole cart room between the shop's cards and the tail, over the kerb and under what is above her", () => {
    // Regression (2026-12-24): the tail covered her cart.
    for (const [w, h] of [[1728, 934], [1633, 900], [1440, 800], [1366, 768], [1024, 768], [2400, 1300]] as const) {
      const box = { size: { w, h }, form: "desk" } as unknown as Parameters<typeof cartOf>[0], c = cartOf(box), { tall, x } = c.wheels, at = `${w}x${h}`;
      const wide = c.cards === CART.cards, cards = wide ? c.cards : 3, over = c.top + (CART.parts + (wide ? 0 : CART.shelf)) * c.s;
      expect(tall, at).toBeGreaterThan(150);
      expect(x, at).toBeGreaterThanOrEqual(c.x(cards - 1) + CART.col * c.s);
      expect(x + tall * WHEELS_BROAD.all, at).toBeLessThanOrEqual(w - tailW(box));
      expect(c.foot - tall, at).toBeGreaterThanOrEqual(over - 20 * c.s);
    }
  });
});

// Regression (2026-12-24, somebody's whole evening): a raised Pop Shove-It read "POP SHOVE-" and under that "IT+".
it("a card's name breaks between its words, never at a hyphen of one", () => {
  const names = Object.entries(POOL).map(([id, c]) => {
    const { title } = faceOf({ card: id, name: c.name, type: "attack", rarity: "common", cost: 1, symbols: [], upgraded: true, tier: 1, tierMark: { word: null, plus: 1 }, text: "" } as unknown as CardFaceView, 1);
    expect(title.replaceAll("\u2060", "")).toBe(c.name);
    return title;
  });
  expect(names.filter((n) => n.includes("-")).length).toBeGreaterThan(0);
  expect(names.filter((n) => /[^\u2060]-|-[^\u2060]/.test(n))).toEqual([]);
});
