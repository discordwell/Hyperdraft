// Everybody's plate has a place of its own, in each fight there is.
// Regression (a newcomer on a phone, 2026-12-27): three icicles and a snowman stood there, and the first one's plate lay on the end of his own health, where one sees what he is about to lose.

import { expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import { into } from "../../test/fight.ts";
import client from "../index.tsx";
import { encounterOf, layoutOf } from "../table.tsx";

it.each([["a phone", { w: 844, h: 390 }, "phone"], ["a small phone", { w: 667, h: 375 }, "phone"], ["a small desk", { w: 1280, h: 720 }, "desk"], ["a desk", { w: 1728, h: 934 }, "desk"]] as const)("no plate lies on another: %s", (_, window, form) => {
  const at = boxFor(window, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const over = Object.values(game.content.cases).flatMap((c) => {
    const plates = layoutOf(at.box, encounterOf(observe(game, into(c.id)))!.enemies as never).figures.filter((f) => f.plate.w > 0);
    return plates.flatMap((a, i) => plates.slice(i + 1).flatMap((b) => { const x = Math.min(a.plate.x + a.plate.w, b.plate.x + b.plate.w) - Math.max(a.plate.x, b.plate.x), y = Math.min(a.plate.y + a.plate.h, b.plate.y + b.plate.h) - Math.max(a.plate.y, b.plate.y); return x > 0 && y > 0 ? [`${c.id}: ${a.art} and ${b.art} by ${Math.round(x)} px`] : []; }));
  });
  expect(over).toEqual([]);
});
