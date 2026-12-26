// Where on the table a held card can go: the open ground, and the box marked round a foe or a carriage. Pure.

import type { Point, Rect, Size } from "../../../packages/shell/src/game.ts";
import type { Place } from "../../../packages/shell/src/ui/hand/plays.ts";
import { meets, plateRow } from "./layout.tsx";
import { PLATE_ROW, isPhoneLayout } from "./phone/fight.tsx";
import type { FoeSpot, TrainLayout } from "./shape.tsx";
import { DROP } from "./shape.tsx";

/** How far the mark round a foe or a carriage stands off it. */
const OFF = { desk: 7, phone: 3 } as const;
/** The room over a carriage's small card where what the held card will do there is said (ahead.tsx `CarriageWork`). */
const WORK_UP = 36;
/** The open ground's mark ends this far over the ground's foot: on the desk clear of the tickets that stand out of the band, and of their number keys. */
const GROUND_UP = { desk: 34, phone: 2 } as const;

const right = (r: Rect): number => r.x + r.w;
const foot = (r: Rect): number => r.y + r.h;
const joined = (a: Rect, b: Rect): Rect => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.max(right(a), right(b)) - Math.min(a.x, b.x), h: Math.max(foot(a), foot(b)) - Math.min(a.y, b.y) });
const grown = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + 2 * by, h: r.h + 2 * by });

const rowOf = (l: TrainLayout, f: Pick<FoeSpot, "plate">): Rect => (isPhoneLayout(l) ? plateRow(f.plate, PLATE_ROW) : plateRow(f.plate));

/**
 * Where a card with no target is let go: from the bar down to the hand, on a phone too, where the counts stand on that ground
 * and the card hangs over the finger: it is home for as long as the finger is on the hand, or near where it took it (drag.ts).
 * Regression (a player's look by finger, 2026-12-24): the ground ended at the top of the counts, which stand in a column as
 * high as the field, so it was the train's strip alone, and a card let go over the grass or a foe went home.
 */
export function stageDrop(l: Pick<TrainLayout, "bar" | "bandTop" | "stage">): Rect {
  return { x: l.stage.x, y: foot(l.bar), w: l.stage.w, h: l.bandTop - foot(l.bar) };
}

/**
 * The box a place is marked by: a foe on the ground with his plate, one aboard down to the carriage he stands on, a
 * carriage with the room over it for its small card, or the open ground between the bar and the hand. Null for no place of
 * the table.
 */
export function markOf(l: TrainLayout, place: Pick<Place, "name">): Rect | null {
  const form = isPhoneLayout(l) ? "phone" : "desk";
  const top = foot(l.bar) + 4;
  const under = (r: Rect): Rect => ({ ...r, y: Math.max(top, r.y), h: foot(r) - Math.max(top, r.y) });
  if (place.name === DROP.stage) return { x: 8, y: top, w: l.stage.w - 16, h: foot(stageDrop(l)) - GROUND_UP[form] - top };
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

/**
 * Where a carriage is a place for what is held: its own column, and with `whole` all of the box it is marked by too, so that
 * whatever is lit takes it, and a finger on the picture of the card that fills it is on it: on a small phone that stands over
 * the column. The sky over that is free ground (the owner, 2026-12-24: "let go anywhere else, it goes home").
 */
export function carDrop(l: TrainLayout, flatcar: number, whole: boolean): Rect {
  const { drop } = l.cars.find((c) => c.flatcar === flatcar)!;
  return whole ? joined(drop, markOf(l, { name: DROP.flatcar(flatcar) }) ?? drop) : drop;
}

/**
 * A card of the hand as the mouse lifts it, its middle on the pointer wherever on it it was taken: what is held goes by its own
 * middle (the owner, 2026-12-24), and over a carriage it lies there small, so the pointer is all that shows where it is. A
 * finger's hangs over the finger (phone/band.tsx `tabGhost`).
 * Regression (a player's look, 2026-12-24): a Brace taken by its left edge and let go with the mouse on the middle of an empty
 * carriage was coupled on the next one, 15 times in 30.
 */
export const onPointer = (press: Point, { w, h }: Size): Rect => ({ x: press.x - w / 2, y: press.y - h / 2, w, h });

/** The least a foe's place is high. */
const LEAST = 24;

/**
 * Where a foe takes a card: the box he is marked by, all of it, so whatever looks to be his is his. It ends where a
 * carriage's own place begins, and two foes whose marks share ground part it at the middle between their feet, or
 * as near to that as their plates let it be.
 * Regressions: a press on the Heeler's body, wider than its plate, did nothing (2026-12-09); a finger inside the Brand
 * Hand's mark struck the Corgi beside him, and most of the Yard Bull's mark took nothing, for the ground was parted at the
 * middle between two foes' feet and the marks were not (a player's look by finger, 2026-12-24).
 */
export function foeDrop(l: TrainLayout, f: FoeSpot): Rect {
  const markFor = (x: FoeSpot): Rect => markOf(l, { name: DROP.foe(x.uid) })!;
  const on = (x: FoeSpot): number | null => (x.place.at === "aboard" ? x.place.flatcar : null);
  const [mark, car] = [markFor(f), on(f)];
  let [x0, x1, y0, y1] = [mark.x, right(mark), mark.y, foot(mark)];
  const own = l.cars.find((c) => c.flatcar === car)?.drop;
  if (own !== undefined) {
    // One aboard: down to where his carriage's place begins, and in its column where the next carriage or who stands there would have the rest.
    const beside = [...l.cars.map((c) => ({ n: c.flatcar, rect: c.drop })), ...l.foes.flatMap((g) => { const n = on(g); return n === null ? [] : [{ n, rect: markFor(g) }]; })].filter((b) => b.n !== car && meets(mark, b.rect));
    if (beside.some((b) => b.n < car!)) x0 = Math.max(x0, own.x);
    if (beside.some((b) => b.n > car!)) x1 = Math.min(x1, right(own));
    y1 = Math.min(y1, own.y - 1);
    y0 = Math.min(y0, y1 - LEAST);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  for (const c of l.cars) if (meets(mark, c.drop)) y0 = Math.max(y0, foot(c.drop) + 1);
  for (const g of l.foes) {
    if (g === f || on(g) !== null || !meets(mark, markFor(g))) continue;
    // In a row too full to leave the plates any width there is only where they stand to go by.
    const plates = f.plate.w > 0 && g.plate.w > 0, by = (x: FoeSpot): Rect => (plates ? x.plate : { ...x.plate, x: x.feet.x, w: 0 });
    const [p, q, his] = [by(f), by(g), markFor(g)];
    if (foot(p) <= q.y || foot(q) <= p.y) {
      // One in the row over the other's.
      const middle = (Math.min(foot(mark), foot(his)) + Math.max(mark.y, his.y)) / 2;
      if (p.y < q.y) y1 = Math.min(y1, middle);
      else y0 = Math.max(y0, middle);
      continue;
    }
    const first = p.x + p.w / 2 < q.x + q.w / 2, [left, next] = first ? [p, q] : [q, p];
    const cut = Math.max(right(left), mark.x, his.x, Math.min(next.x, right(mark), right(his), (f.feet.x + g.feet.x) / 2));
    if (first) x1 = Math.min(x1, cut);
    else x0 = Math.max(x0, cut);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
