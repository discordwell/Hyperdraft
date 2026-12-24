// The Giant's two hammers on the page (hammers.ts): the number on each is all there is of what he will do, so nothing of the
// page may lie on it, on either form, with the hammer down or lifted.

import { describe, expect, it } from "vitest";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import type { SkateObs } from "../shape.tsx";
import { FORMS_LAID } from "../shape.tsx";
import { HEAD, hammersOf } from "../hammers.ts";
import { cornerSizes } from "../margins.ts";
import { phoneLayoutOf } from "../phone/table.ts";
import { foePlate, intentOf, layoutOf } from "../table.tsx";

const boxAt = ([w, h]: readonly [number, number]) => {
  const b = boxOf({ w, h }, FORMS_LAID);
  if (!b.ok) throw new Error(`${w}x${h} draws no box`);
  return b.box;
};
/** How high the number on a hammer is, from its middle to its edge, as a share of the head it is on. */
const NUMBER = 0.65;
describe("the Giant's hammers", () => {
  it("have their numbers clear of the signs at the page's corner on every size, lifted too, and stand on the page whole", () => {
    for (const box of [...SIZE_GRID, ...PHONE_GRID].map(boxAt)) {
      const { w, h } = box.size, phone = box.form === "phone", foes = [{ uid: 1, enemy: "giant" }], l = phone ? phoneLayoutOf(box, foes, "gate-giant") : layoutOf(box, foes, "gate-giant");
      const { x, foot } = cornerSizes(w, phone), two = hammersOf(l.foes[0]!, "giant");
      expect(two.length).toBe(2);
      for (const r of two) {
        const number = r.y + (r.h * HEAD.high * (1 - NUMBER)) / (2 * HEAD.high + HEAD.up);
        expect(r.y, `${w}x${h}`).toBeGreaterThanOrEqual(0);
        expect(r.x + r.w, `${w}x${h}`).toBeLessThanOrEqual(w);
        if (r.x + r.w > x) expect(number, `${w}x${h}`).toBeGreaterThanOrEqual(foot);
      }
    }
  });
  it("say both of their numbers under the pointer, and nothing over his head says one of them again", () => {
    const s = fightOf(game, fight("a1-giant"), ["brace"], { hp: 60, difficulty: "hard" }), o = observe(game, s) as SkateObs;
    if (o.screen.view !== "encounter") throw new Error("no fight");
    const he = o.screen.enemies[0]!;
    expect(intentOf(he, o.screen)).toBeNull();
    expect(foePlate(he, o.screen, null, null, o.gods).tip).toBe("Health 850 of 850. Two Hammers: the left one hits you for 8 if you land, the right one for 8 if you ride on.");
  });
});
