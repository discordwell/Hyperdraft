// The numbers of a fight (numbers.tsx; 2026-12-23). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/numbers.test.tsx

import { expect, it } from "vitest";
import { freeAt, numberPx, numbers } from "../numbers.tsx";

it("writes a heavier blow larger, twice as large at 20 as at 3, and none too small to read on a phone", () => {
  const px = [1, 3, 5, 9, 14, 20, 30, 80, 200].map((n) => numberPx("hit", n, 300));
  expect([...px].sort((a, b) => a - b)).toEqual(px);
  expect(numberPx("hit", 20, 300)).toBeGreaterThan(2 * numberPx("hit", 3, 300));
  expect(numberPx("hit", 1, 120)).toBeGreaterThanOrEqual(20);
  expect(numbers.stands).toBeGreaterThanOrEqual(800);
});

it("stands over the wound, beside what is there and on the page", () => {
  const room = { x: 0, y: 0, w: 1440, h: 800 }, size = { w: 80, h: 40 }, at = { x: 400, y: 300 };
  const first = freeAt(size, at, room, []);
  expect([first.x + 40, first.y + 20]).toEqual([400, 300]);
  const second = freeAt(size, at, room, [first]);
  expect(second.x + 80 <= first.x || second.x >= first.x + 80 || second.y + 40 <= first.y || second.y >= first.y + 40).toBe(true);
  expect(freeAt(size, { x: 5, y: 5 }, room, [])).toMatchObject({ x: 0, y: 0 });
});
