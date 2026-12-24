// The box marked round a place a held card can go to. Pure.

import type { Rect } from "../../../packages/shell/src/game.ts";
import type { Place } from "../../../packages/shell/src/ui/hand/plays.ts";
import { plateRow } from "./layout.tsx";
import { PLATE_ROW, isPhoneLayout } from "./phone/fight.tsx";
import type { FoeSpot, TrainLayout } from "./shape.tsx";
import { DROP } from "./shape.tsx";

/** How far the mark round a foe or a carriage stands off it. */
const OFF = { desk: 7, phone: 3 } as const;
/** The room over a carriage's small card where what the held card will do there is said (ahead.tsx `CarriageWork`). */
const WORK_UP = 36;
/** The open ground's mark ends this far over the band: clear of the tickets that stand out of it, and of their number keys. */
const GROUND_UP = { desk: 34, phone: 6 } as const;

const right = (r: Rect): number => r.x + r.w;
const foot = (r: Rect): number => r.y + r.h;
const joined = (a: Rect, b: Rect): Rect => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.max(right(a), right(b)) - Math.min(a.x, b.x), h: Math.max(foot(a), foot(b)) - Math.min(a.y, b.y) });
const grown = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + 2 * by, h: r.h + 2 * by });

const rowOf = (l: TrainLayout, f: Pick<FoeSpot, "plate">): Rect => (isPhoneLayout(l) ? plateRow(f.plate, PLATE_ROW) : plateRow(f.plate));

/**
 * The box a place is marked by: a foe on the ground with his plate, one aboard down to the carriage he stands on, a
 * carriage with the room over it for its small card, or the open ground between the bar and the hand. Null for no place of
 * the table.
 */
export function markOf(l: TrainLayout, place: Pick<Place, "name">): Rect | null {
  const form = isPhoneLayout(l) ? "phone" : "desk";
  const top = foot(l.bar) + 4;
  const under = (r: Rect): Rect => ({ ...r, y: Math.max(top, r.y), h: foot(r) - Math.max(top, r.y) });
  if (place.name === DROP.stage) return { x: 8, y: top, w: l.stage.w - 16, h: l.bandTop - GROUND_UP[form] - top };
  const foe = l.foes.find((f) => DROP.foe(f.uid) === place.name);
  if (foe !== undefined) {
    if (foe.place.at !== "aboard") return under(grown(joined(foe.box, rowOf(l, foe)), OFF[form]));
    const deck = l.cars[foe.place.flatcar - 1]?.box.y ?? foot(foe.box);
    return under({ x: foe.box.x - OFF[form], y: foe.box.y - OFF[form], w: foe.box.w + 2 * OFF[form], h: Math.max(foe.box.h * 0.6, deck - foe.box.y) });
  }
  const car = l.cars.find((c) => DROP.flatcar(c.flatcar) === place.name);
  if (car === undefined) return null;
  const y = Math.min(car.chip.y > l.rail ? car.box.y - 4 : car.chip.y - (form === "phone" ? 2 : WORK_UP), car.box.y - 4);
  return under({ x: car.box.x + 1, y, w: car.box.w - 2, h: l.rail + 6 - y });
}
