// The numbers of a fight (numbers.tsx; 2026-12-23). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/numbers.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { StampsOver } from "../cage.tsx";
import { NumbersOf } from "../fight.tsx";
import { HERO } from "../shape.tsx";
import { boxOf, freeAt, inItsRow, numberPx, numbers } from "../numbers.tsx";
import type { FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import type { NumberOf } from "../../../../packages/shell/src/stage/fx/numbers.ts";

it("writes a heavier blow larger, twice as large at 20 as at 3, and none too small to read on a phone", () => {
  const px = [1, 3, 5, 9, 14, 20, 30, 80, 200].map((n) => numberPx("hit", n, 300));
  expect([...px].sort((a, b) => a - b)).toEqual(px);
  expect(numberPx("hit", 20, 300)).toBeGreaterThan(2 * numberPx("hit", 3, 300));
  expect(numberPx("hit", 1, 120)).toBeGreaterThanOrEqual(20);
  expect(numbers.stands).toBeGreaterThanOrEqual(800);
});

// Regression (played, 2026-12-23): a scare of 5 flew up as a white "-5" while the pair under it went up from 0/8.
it("writes over a thing the Fright it gets, as its pair goes, and a minus over him for his health", () => {
  const drawn = (who: FigureId, of: NumberOf) => {
    const m = renderToStaticMarkup(createElement(numbers.Draw, { who, of, n: 5, w: 60, h: 40, age: 200, left: 600, still: false }));
    return [m.replace(/<[^>]*>/g, ""), m.includes("color:var(--hp-fright)")];
  };
  expect([drawn("e1", "hit"), drawn("e1", "heal")]).toEqual([["+5", true], ["-5", true]]);
  expect([drawn(HERO, "hit"), drawn(HERO, "heal")]).toEqual([["-5", false], ["+5", false]]);
});

it("stands over the wound, beside what is there and on the page", () => {
  const room = { x: 0, y: 0, w: 1440, h: 800 }, size = { w: 80, h: 40 }, at = { x: 400, y: 300 };
  const first = freeAt(size, at, room, []);
  expect([first.x + 40, first.y + 20]).toEqual([400, 300]);
  const second = freeAt(size, at, room, [first]);
  expect(second.x + 80 <= first.x || second.x >= first.x + 80 || second.y + 40 <= first.y || second.y >= first.y + 40).toBe(true);
  expect(freeAt(size, { x: 5, y: 5 }, room, [])).toMatchObject({ x: 0, y: 0 });
});

// Regression (filmed, 2026-12-23): Cornered came down on the "+63" of the burst it came with, and neither was read.
it("leaves a number clear of the stamp that comes down with it, on a thing out on the floor and on one in the cage", () => {
  const room = { x: 0, y: 0, w: 1440, h: 800 };
  const px = (style: string, of: string): number => Number(new RegExp(`(?:^|;)${of}:(-?[\\d.]+)px`).exec(style)?.[1] ?? 0);
  const marks = (m: string, of: string) => [...m.matchAll(new RegExp(`${of}="e1"[^>]*style="([^"]*)"`, "g"))].map(([, s]) => ({ y: px(s!, "top"), h: px(s!, "height") }));
  // The shell's stamp: its size by the mark it comes down on, and its foot 6 px over that (packages/shell/src/stage/fx/fx.ts).
  const stamp = (m: { readonly y: number; readonly h: number }) => ({ foot: m.y - 6, head: m.y - 6 - Math.max(28, Math.min(48, m.h * 1.4)) });
  // Nor on its next move's sign, which stands 4 px over its head. Regression (filmed on a phone, 2026-12-23).
  for (const tall of [60, 80, 100, 130, 200, 300]) {
    const [by] = marks(renderToStaticMarkup(createElement(NumbersOf, { figure: "e1", box: { x: 400, y: 200, w: 120, h: tall } })), "data-numbers-of");
    expect(stamp(by!).head, `${tall} tall`).toBeGreaterThanOrEqual(200);
  }
  const burst = numberPx("heal", 63, 300), size = { w: 90, h: burst * 0.9 };
  for (const tall of [130, 200, 300]) {
    const m = renderToStaticMarkup(createElement(NumbersOf, { figure: "e1", box: { x: 400, y: 200, w: 120, h: tall } }));
    const [on] = marks(m, "data-lands-on"), [by] = marks(m, "data-numbers-of");
    expect(freeAt(size, { x: 460, y: on!.y - 0.35 * burst }, room, []).y, `${tall} tall`).toBeGreaterThanOrEqual(stamp(by!).foot);
  }
  const plate = { x: 400, y: 300, w: 120, h: 50 };
  const [over] = marks(renderToStaticMarkup(createElement(StampsOver, { figure: "e1" })), "data-numbers-of");
  expect(freeAt(size, { x: 460, y: plate.y - 0.35 * burst }, room, [plate]).y).toBeGreaterThanOrEqual(stamp({ y: plate.y + over!.y, h: over!.h }).foot);
});

// Regression (filmed on a phone, 2026-12-23): five spiders got 63 back at once, and one of the five numbers was put up among the stamps.
it("keeps what a whole row gets back in one row, over plates as narrow as a phone's", () => {
  const plates = [0, 1, 2, 3, 4].map((i): Rect => ({ x: 313 + 48 * i, y: 280, w: 47, h: 38 }));
  const row = (px: number) => plates.reduce<Rect[]>((laid, p) => [...laid, freeAt(boxOf("heal", 63, px), { x: p.x + p.w / 2, y: p.y - 0.35 * px }, { x: 6, y: 6, w: 832, h: 378 }, [...plates, ...laid])], []);
  const rows = (px: number) => new Set(row(px).map((r) => r.y)).size;
  expect(rows(33)).toBeGreaterThan(1);
  const px = inItsRow("heal", 63, 33, plates[0]!.w);
  expect(px).toBeGreaterThanOrEqual(20);
  expect(rows(px)).toBe(1);
  expect(inItsRow("hit", 63, 90, plates[0]!.w)).toBe(90);
});
