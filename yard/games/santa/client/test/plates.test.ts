// Everybody's plate has a place of its own, in each fight there is.
// Regression (a newcomer on a phone, 2026-12-27): three icicles and a snowman stood there, and the first one's plate lay on the end of his own health, where one sees what he is about to lose.

import { expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import { enc, into } from "../../test/fight.ts";
import { platesOf } from "../choose.tsx";
import client from "../index.tsx";
import { LOOK, answersAt, foeRect } from "../fight.tsx";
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

// Regression (the same run): over the cupboard with four drawers the place of one lay over those of its neighbours, and two cards let go at one point hit two of them.
it.each([["a phone", { w: 844, h: 390 }, "phone"], ["a desk", { w: 1728, h: 934 }, "desk"]] as const)("a card is let go over one part of a thing and no other: %s", (_, window, form) => {
  const at = boxFor(window, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const over = Object.values(game.content.cases).flatMap((c) => {
    const parts = layoutOf(at.box, encounterOf(observe(game, into(c.id)))!.enemies as never).figures.filter((f) => f.whole !== undefined).map((f) => ({ art: f.art, at: foeRect(f) }));
    return parts.flatMap((a, i) => parts.slice(i + 1).flatMap((b) => { const x = Math.min(a.at.x + a.at.w, b.at.x + b.at.w) - Math.max(a.at.x, b.at.x), y = Math.min(a.at.y + a.at.h, b.at.y + b.at.h) - Math.max(a.at.y, b.at.y); // His basket is a part of Krampus's own place, given after it, and there it wins: it has to leave him the most of it.
      const inside = c.id === "krampus_basket" && b.at.w * b.at.h < 0.6 * a.at.w * a.at.h;
      return x > 4 && y > 4 && !inside ? [`${c.id}: ${a.art} and ${b.art} by ${Math.round(x)} and ${Math.round(y)} px`] : []; }));
  });
  expect(over).toEqual([]);
});

// Regression (the same run, Act 2): Rewrite It from Scratch, held up, lay over its own answers 1 and 2.
it("the answers of a card held up on a phone stand beside it, each large enough for a finger", () => {
  const at = boxFor({ w: 844, h: 390 }, "phone", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const s = into("yard", ["scratch", "delegate", "fix", "fix", "fix"]), l = layoutOf(at.box, encounterOf(observe(game, s))!.enemies as never), from = l.hand.x + LOOK.w + 10;
  enc(s).player.energy = 12;
  const plates = platesOf(client.engine.legal(client.engine.observe(s as never)) as never, {}, answersAt(l, true));
  expect(plates.length).toBeGreaterThan(12);
  expect(plates.filter((p) => p.rect.x < from || p.rect.x + p.rect.w > l.window.x + l.window.w || p.rect.w < 44)).toEqual([]);
});
