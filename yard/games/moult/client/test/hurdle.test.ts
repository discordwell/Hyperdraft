// The hurdle is seen to halve: "Behind the hurdle" stood under her health, and nobody knew what it meant (a stranger,
// 2026-12-23). It stands on the ground before her as long as it does, in every fight, and no word says it.

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { viewOf } from "../../mechanics/moult.ts";
import { miniatureOn } from "../book/Leaf.tsx";
import client from "../index.tsx";
import { hurdleIn } from "../stage/scene.ts";
import { HERO, encounterOf, heroPlate, layoutOf } from "../table.tsx";
import { fights } from "./fights.ts";

const rooms = fights(1);

describe.each([["desk", 1440, 900], ["desk", 1728, 934], ["phone", 740, 360], ["phone", 844, 390]] as const)("on a %s of %i px", (form, w, h) => {
  const at = boxFor({ w, h }, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  it.each(rooms.map((r) => [r.id, r] as const))("%s", (id, { seen }) => {
    const stood = seen.map((o) => {
      const enc = encounterOf(o)!, l = layoutOf(at.box, enc, enc.enemies), her = l.figures.find((f) => f.id === HERO)!, pic = miniatureOn(l.stage, l.floor - l.stage.y), is = hurdleIn(l, viewOf(enc), enc.block);
      expect(is !== null, "it stands as long as it halves").toBe(viewOf(enc)!.halved && enc.block === 0);
      expect(JSON.stringify(heroPlate(o, enc, null, o.run.hp).statuses)).not.toMatch(/hurdle/i);
      if (is === null) return false;
      expect(is.x + is.w / 2, "before her").toBeGreaterThan(her.feet.x);
      expect(is.x + is.w, "in the picture").toBeLessThan(pic.x + pic.w);
      expect(is.y + is.h, "on the ground, over what is written").toBeLessThanOrEqual(l.floor);
      return true;
    });
    // The Porter has it on his back, with everything else of hers.
    expect(stood[0]).toBe(id !== "a2_porter");
  });
});
