// Regressions (2026-12-24, landings that had three parts at work): on a desk the lowest of them lay over Scuff's eyes; on a
// phone they lay over all of her, and the uppermost was cut off by the page's top.
import { expect, it } from "vitest";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { FORMS_LAID } from "../shape.tsx";
import { phoneLayoutOf } from "../phone/table.ts";
import { popsAt, popTop } from "../pops.tsx";

it("on a desk the parts at work stand clear of her face", () => {
  const hero = { feet: { x: 285, y: 410 }, height: 172 };
  expect(popsAt(hero).y + 44).toBeLessThanOrEqual(hero.feet.y - hero.height);
});

it("on a phone they stand beside her, all of them on the page and over the kerb", () => {
  const b = boxOf({ w: 844, h: 390 }, FORMS_LAID);
  if (!b.ok) throw new Error("no box");
  const l = phoneLayoutOf(b.box, [1, 2].map((uid) => ({ uid, enemy: "trooper" })));
  const { x, y } = popsAt(l.hero, true);
  expect(x).toBeGreaterThan(l.hero.feet.x + l.hero.height * 0.5);
  expect(popTop(y, 2, true)).toBeGreaterThanOrEqual(l.stage.y);
  expect(y + 28).toBeLessThanOrEqual(l.kerb.y);
});
