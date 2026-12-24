// A strike at one of hers behind Maren goes round her and her life, and ends at that one's side.

import { expect, it } from "vitest";
import { FIGHTS } from "../../content/keys.ts";
import { Water } from "../../test/helpers/water.ts";
import { boardOf } from "../board/board.ts";
import { lifeBox, measureOf } from "../board/measure.ts";
import { MAREN, berth, homes, laneWays, guardSpot, roundHer, tallOf } from "../board/stand.ts";
import { sizeOf } from "../board/size.ts";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { BOXES } from "./every-hunt.ts";
import { modelOf } from "./told.ts";

it("goes round Maren and her life to each of her six places, from every lane, on a desk and on a phone", () => {
  const through: string[] = [];
  for (const form of ["desk", "phone"] as const) for (const { key } of FIGHTS) {
    const m = modelOf({ inner: new Water({ hunt: key, floor: ["krill"], food: 4, first: "set" }).state, draft: NO_DRAFT, spending: false });
    const b = boardOf(m)!;
    const u = measureOf(layoutFor(m, BOXES[form])!.stage, form === "phone", tallOf(b.hunter));
    const size = sizeOf("goatfish", "fish");
    const [rx, ry] = [MAREN().w / 2, MAREN().h / 2];
    const life = lifeBox(u, { moves: false, doubt: false, marks: 0 });
    for (const [ref, l] of laneWays({ lanes: b.lanes.length > 0 ? b.lanes : b.next, hunter: b.hunter }, homes(b, u), u)) for (let place = 0; place < 6; place++) {
      const prey = { ...berth(place, u), ...size };
      const { pts } = roundHer(l, guardSpot(l, 0, 1, u).s, prey, u);
      const at = `${form} ${key} ${String(ref)} to place ${place}`;
      const end = pts.at(-1)!;
      if (Math.hypot((end.x - prey.x) / prey.w, (end.y - prey.y) / prey.h) > 0.75) through.push(`${at}: ends away from it`);
      for (const p of pts) {
        if (Math.hypot((p.x - u.maren.x) / (rx + 14), (p.y - u.maren.y) / (ry + 14)) < 1) { through.push(`${at}: through her at ${Math.round(p.x)}, ${Math.round(p.y)}`); break; }
        if (Math.abs(p.x - u.marenBar.x) < life.w / 2 / u.k && Math.abs(p.y - u.marenBar.y) < life.h / 2 / u.k + 6) { through.push(`${at}: through her life at ${Math.round(p.x)}, ${Math.round(p.y)}`); break; }
        if (p.y < 6 || p.y > u.H - 6) { through.push(`${at}: out of the water at ${Math.round(p.y)}`); break; }
      }
    }
  }
  expect(through).toEqual([]);
});
