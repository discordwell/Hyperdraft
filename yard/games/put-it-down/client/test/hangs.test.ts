// Whoever hangs under a crate on the lid still shows his number: it stood behind the crate, and "344" was seen as "4" (12-24).

import { expect, test } from "vitest";
import { cratesOver } from "../../fight/board.tsx";
import { layIn, yOf } from "../../fight/moves.ts";
import { type Box, OVER, type Says, boxOf, talks } from "../../fight/talks.ts";
import { landing } from "../../test/landing.ts";

const lies = (a: Box, b: Box): boolean => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;

test("a crate over him keeps his number off itself", () => {
  const l = layIn({ x: 20, y: 40, w: 1400, h: 560 }), f = landing([8, 8], [["crate", 0], ["keeper", -1, 344, 0]]);
  expect(cratesOver(l, f, f.who)).toEqual([]);
  f.who.find((w) => w.id === "keeper")!.hung = true;
  const crates = cratesOver(l, f, f.who), him: Says = { uid: "him", x: l.x[0] + 40, head: yOf(l, 8), w: 58, h: 56, from: 200, to: 1240 };
  expect(crates.length).toBe(1);
  const plain: Box = [him.x - him.w / 2, him.head - OVER - him.h, him.x + him.w / 2, him.head - OVER];
  expect(lies(plain, crates[0]!)).toBe(true);
  expect(lies(boxOf(him, talks([him], 40, 1, crates).get("him")!, 40), crates[0]!)).toBe(false);
});
