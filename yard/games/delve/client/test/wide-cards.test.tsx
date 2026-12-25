// A card is as wide wherever it stands as in the hand, as asked. Regression (a stranger, 2026-12-24): the Sledgehammer, three
// blocks wide on the course, was as narrow as any other card at the stall, and what it takes was seen only once it was bought.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/wide-cards.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { phoneRoom } from "../frame/room.ts";
import { phoneRewardLayout, phoneTraderLayout } from "../phone/pages.tsx";
import { widthOf } from "../plays.ts";
import { blocksPinned } from "../pins.ts";
import { Blocks } from "../skin.tsx";
import { wonPlaces } from "../slabs.tsx";
import { stallLayout } from "../stall.tsx";
import { OFFERED, offeredAt } from "../views.tsx";
import { asHigh } from "../wide.ts";
import { cardFace } from "../wiki.tsx";

const DESKS = [[1024, 768], [1280, 720], [1440, 900], [1728, 934]] as const, PHONES = [[667, 331], [844, 390], [932, 430]] as const;
const ROWS = [[1, 3, 1], [2, 1, 1], [1, 1, 3]] as const;
/** The blocks shown at the foot of a card of `n` drawn so large. */
const shown = (n: number, w: number, h: number): boolean => renderToStaticMarkup(createElement(Blocks, { n, w, h })).includes(`data-blocks="${n}"`);

/** Each card of the row is as high as the others, and a wide one wider than those of one block, or its blocks stand at its foot. */
function tellsWidths(row: readonly Rect[], takes: readonly number[], where: string): void {
  const one = row[takes.indexOf(1)]!;
  for (const [i, r] of row.entries()) {
    expect(r.h, where).toBe(one.h);
    if (takes[i] === 1) expect(r.w, where).toBe(one.w);
    else expect(r.w > 1.2 * one.w || shown(takes[i]!, r.w, r.h), `${where}: ${r.w} beside ${one.w}`).toBe(true);
  }
}

describe("a card of two or three blocks", () => {
  it.each(DESKS)("is wider than the others at the stall and after a fight, %i by %i", (w, h) => {
    for (const takes of ROWS) {
      const l = stallLayout({ w, h }, { first: 4, own: 2, keepsakes: 3, takes: { first: [...takes, 1], own: [1, 1] } });
      tellsWidths(l.first, [...takes, 1], `stall ${takes.join()}`);
      expect(Math.max(...l.first.map((r) => r.w)), "at the stall").toBeGreaterThan(1.9 * Math.min(...l.first.map((r) => r.w)));
      const won = wonPlaces({ w, h }, null, { n: 3, takes, least: OFFERED.least, most: OFFERED.most, dig: true });
      tellsWidths(won.offers, takes, `won ${takes.join()}`);
      expect(won.offers.at(-1)!.x + won.offers.at(-1)!.w).toBeLessThan(won.way.x);
      // Its letters are as large as theirs.
      expect(new Set(won.offers.map((r) => offeredAt(r).h)).size).toBe(1);
    }
  });

  it.each(PHONES)("is so on a phone too, %i by %i", (w, h) => {
    const room = phoneRoom({ w, h });
    for (const takes of ROWS) {
      const l = phoneTraderLayout(room, { first: 4, own: 2, keepsakes: 3, line: "", leftover: 0, takes: { first: [...takes, 1], own: [1, 1] } });
      tellsWidths(l.wares.filter((x) => x.group === "first").map((x) => x.r), [...takes, 1], `stall ${takes.join()}`);
      const won = phoneRewardLayout(room, { kind: "fight", cards: 3, takes, relics: 0, gains: 1, next: false, skip: true, tiles: 0, leftover: 0, relicChars: 0, openingChars: 0 });
      tellsWidths(won.wide.map((wide) => ({ x: 0, y: 0, w: wide, h: won.face.h })), takes, `won ${takes.join()}`);
    }
  });

  it("stands beside what it is traded for as high as that, and both in their room", () => {
    for (const takes of [[1, 1], [1, 3], [3, 2]] as const)
      for (const most of [427, 604, 1106]) {
        const [a, b] = asHigh({ w: 240, h: 336 }, takes, most) as [Size, Size];
        expect(a.h).toBe(b.h);
        expect(b.w / a.w).toBeCloseTo(takes[1] / takes[0], 1);
        expect(a.w + b.w).toBeLessThanOrEqual(most + 1);
      }
  });

  it("shows its blocks on every face too narrow for them, and on none as wide as they are", () => {
    const wide = Object.keys(game.content.cards).filter((id) => widthOf(id) > 1);
    expect(wide.length).toBeGreaterThan(0);
    for (const id of wide) {
      const n = widthOf(id);
      expect(blocksPinned(cardFace(id)!.pinned), id).toBe(n);
      expect(shown(n, 152, 212), id).toBe(true);
      expect(shown(n, n * 157 + (n - 1) * 6, 204), id).toBe(false);
    }
  });
});
