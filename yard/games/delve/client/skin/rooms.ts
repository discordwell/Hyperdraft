import type { Drawn, Size } from "../../../../packages/shell/src/game.ts";
import { bedrockOf, type Ground, type Hour } from "../plan.ts";
import type { BlockLook, Place } from "../shape.tsx";
import { GROUND, INK as I, METAL, tone } from "../skin.tsx";
import { placeOf } from "./places/index.ts";
import { Raster, cached } from "./voxels.ts";

import { section } from "./section.ts";
export { section };
import { BLOCK, land, room, court, grassAt } from "./land.ts";
export { BLOCK, grassAt, room };
// A cell is always a whole number of design pixels on a fight stage.
export const unitOf = (size: Size) => Math.max(1, Math.round(size.h / 88));
export const pitch = (size: Size) => BLOCK * unitOf(size);

const painted = cached(6, key => {
  const [place, sw, sh] = key.split(":");
  const size = { w: Number(sw), h: Number(sh) };
  const unit = BLOCK / pitch(size);
  const r = place === "home" || place === "run" ? section(place === "home")
    : room(place as Place, Math.round(size.w * unit), Math.round(size.h * unit));
  return r.svg(size);
});

export function backdrop(place: Place | "home" | "run"): Drawn {
  return ({ w, h }) => painted(`${place}:${Math.round(w)}:${Math.round(h)}`);
}

/** The ground from a room's foot down, or from that of a fight's at its `hour`: its paving to where it is cut off, and the beds under it. */
export function brink(place: Ground, w: number, h: number, hour?: Hour): Raster {
  const r = land(w, h, h);
  r.fill(0, 0, w, h, GROUND[bedrockOf(place)].under);
  court(r, place, undefined, undefined, hour && grassAt(hour), hour && placeOf(hour)?.paving);
  return r;
}

const cut = cached(6, key => {
  const [place, block, size, hour] = JSON.parse(key) as [Ground, number, Size, Hour?];
  const r = brink(place, Math.ceil(size.w * BLOCK / block), Math.ceil(size.h * BLOCK / block), hour);
  return r.svg(size);
});

export function strata(place: Ground, block: number, hour?: Hour): Drawn {
  return ({ w, h }) => cut(JSON.stringify([place, block, { w, h }, ...(hour === undefined ? [] : [hour])]));
}

export function courseStone(b: BlockLook): Raster {
  const r = new Raster(18, 18);
  const seed = b.index ?? 0;
  r.box(0, 0, 0, 12, 12, 12, GROUND[b.place].course, "rock", 0, seed);
  if (b.face !== null) {
    const metal = b.face === "lampstone" ? I.lamp : METAL[b.face];
    // The zigzag deposit breaks the surface in slabs, with a few isolated flecks.
    for (let i = 0; i < 5; i++) {
      const x = i*2, y = [2, 4, 3, 5, 7][i]!;
      r.fill(x, y-1, 3, 4, I.coal);
      r.fill(x, y, 3, 2, metal);
      r.fill(x, y+2, 2, 1, tone(metal, 4));
    }
    r.fill(1, 8, 2, 1, metal);
    r.fill(9, 2, 1, 1, metal);
  }
  if (b.frozen) {
    r.box(0, 11, 0, 12, 2, 12, I.ice, "glass");
    for (const i of [1, 4, 7, 10]) r.fill(i, 10-i%3, 1, 2+i%3, I.rime);
    r.fill(3, 5, 7, 1, I.rime);
    r.fill(6, 2, 1, 7, I.rime);
    for (const i of [-2, -1, 1, 2]) for (const s of [-1, 1]) r.fill(6+i, 5+s*i, 1, 1, I.rime);
  }
  return r;
}
