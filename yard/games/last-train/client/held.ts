// A card held over a place it can go to: the box marked round that place, and where the card itself stands meanwhile. It
// stands still beside what it is for, whole, over no number of the page: what it is about to do is read there. Pure.

import type { Point, Rect } from "../../../packages/shell/src/game.ts";
import type { Place } from "../../../packages/shell/src/ui/hand/plays.ts";
import { chipBox, intentRect, leverPlace, leverRim, leverRows, plateRow } from "./layout.tsx";
import { PLATE_ROW, intentPress, isPhoneLayout } from "./phone/fight.tsx";
import type { FoeSpot, TrainLayout } from "./shape.tsx";
import { DROP } from "./shape.tsx";

/** How a held card is drawn: its sizes, the largest first, its turn in degrees, and how far it stands from what it is for. */
export const HELD = {
  desk: { sizes: [{ w: 236, h: 220 }, { w: 200, h: 204 }, { w: 148, h: 200 }, { w: 132, h: 150 }, { w: 112, h: 118 }], lean: -4, gap: 14, edge: 6 },
  phone: { sizes: [{ w: 105, h: 80 }, { w: 105, h: 56 }, { w: 86, h: 44, lean: -2 }], lean: -4, gap: 6, edge: 3 },
} as const;
/** How far the mark round a foe or a carriage stands off it. */
const OFF = { desk: 7, phone: 3 } as const;
/** The room over a carriage's small card where what the held card will do there is said (ahead.tsx `CarriageWork`). */
const WORK_UP = 36;
/** What hangs over a plate's edge: the sight at its right, its badge at its left, the Block a card brings. */
const OVER_PLATE = 22;
/** How much of the press round what a foe means to do is empty, on each side of it. */
const PRESS_OVER = 8;
/** The open ground's mark ends this far over the band: clear of the tickets that stand out of it, and of their number keys. */
const GROUND_UP = { desk: 34, phone: 6 } as const;

const right = (r: Rect): number => r.x + r.w;
const foot = (r: Rect): number => r.y + r.h;
const joined = (a: Rect, b: Rect): Rect => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.max(right(a), right(b)) - Math.min(a.x, b.x), h: Math.max(foot(a), foot(b)) - Math.min(a.y, b.y) });
const grown = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + 2 * by, h: r.h + 2 * by });
const shared = (a: Rect, b: Rect): number => Math.max(0, Math.min(right(a), right(b)) - Math.max(a.x, b.x)) * Math.max(0, Math.min(foot(a), foot(b)) - Math.max(a.y, b.y));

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

/** What a held card lies over no part of: every number of the fight's page, with what hangs by it, and the lever. `coupled`: the carriages with a card on them, whose small cards stand over them. */
export function numbersOf(l: TrainLayout, coupled: readonly number[]): readonly Rect[] {
  const phone = isPhoneLayout(l);
  const plate = (r: Rect): Rect => ({ ...r, y: r.y - (phone ? OVER_PLATE / 2 : OVER_PLATE), h: r.h + (phone ? OVER_PLATE / 2 : OVER_PLATE) });
  const means = (f: FoeSpot): Rect => (phone ? grown(intentPress(f.intent), -PRESS_OVER) : intentRect(f.intent));
  return [plate(l.hero.plate), l.heat, l.drag, ...l.foes.flatMap((f) => [plate(f.plate), means(f)]), ...l.cars.filter((c) => coupled.includes(c.flatcar)).map((c) => chipBox(c.chip)), ...(phone ? [l.phone.gauge, ...l.phone.piles, ...leverRows(l.phone.lever)] : [leverRim(leverPlace(l.stage))])];
}

/** What it had better not cover: whoever stands there, and the train. */
const figuresOf = (l: TrainLayout): readonly Rect[] => [l.hero.box, l.engine.box, l.caboose.box, ...l.cars.map((c) => c.box), ...l.foes.map((f) => f.box)];

export type HeldStands = { readonly at: Point; readonly w: number; readonly h: number; readonly lean: number };

/**
 * Where a card held over `place` stands: beside its mark, on the left where there is room, or over it or under it; over no
 * number where that can be, and over as little of anyone as can be. It is tried with an edge at every edge it could stand
 * against, so a place clear of every number is found where there is one.
 */
export function heldStands(l: TrainLayout, place: Pick<Place, "name">, coupled: readonly number[]): HeldStands | null {
  const known = found.get(l) ?? new Map<string, HeldStands | null>();
  found.set(l, known);
  const key = `${place.name} ${coupled.join()}`;
  if (!known.has(key)) known.set(key, find(l, place, coupled));
  return known.get(key)!;
}

/** What was found for a layout: the pointer asks at every step it goes over a place. */
const found = new WeakMap<TrainLayout, Map<string, HeldStands | null>>();

function find(l: TrainLayout, place: Pick<Place, "name">, coupled: readonly number[]): HeldStands | null {
  const mark = place.name === DROP.stage ? null : markOf(l, place);
  if (mark === null) return null;
  const look = HELD[isPhoneLayout(l) ? "phone" : "desk"];
  const [numbers, figures] = [numbersOf(l, coupled), figuresOf(l)];
  const onCarriage = l.cars.some((c) => DROP.flatcar(c.flatcar) === place.name);
  const [top, bottom, end] = [foot(l.bar) + look.edge, l.bandTop - look.edge, l.stage.w - look.edge];
  let best: (HeldStands & { readonly cost: number }) | null = null;
  look.sizes.forEach(({ w, h, lean = look.lean }: { readonly w: number; readonly h: number; readonly lean?: number }, size) => {
    const turned = (Math.abs(lean) * Math.PI) / 180;
    const [W, H] = [w * Math.cos(turned) + h * Math.sin(turned), h * Math.cos(turned) + w * Math.sin(turned)];
    const xs = [mark.x - look.gap - W, right(mark) + look.gap, mark.x + (mark.w - W) / 2, ...numbers.flatMap((r) => [r.x - W - 1, right(r) + 1])].filter((x) => x >= look.edge && x + W <= end);
    const ys = [mark.y + (mark.h - H) / 2, mark.y - look.gap - H, foot(mark) + look.gap, top, bottom - H, ...numbers.flatMap((r) => [r.y - H - 1, foot(r) + 1])].filter((y) => y >= top && y + H <= bottom);
    for (const x of xs)
      for (const y of ys) {
        const box: Rect = { x, y, w: W, h: H };
        if (shared(box, mark) > 0) continue;
        const covers = (all: readonly Rect[]): number => all.reduce((n, r) => n + shared(box, r), 0) / (W * H);
        const [offX, offY] = [Math.max(mark.x - x - W, x - right(mark), 0), Math.max(mark.y - y - H, y - foot(mark), 0)];
        const off = Math.max(0, Math.hypot(offX, offY) - look.gap) / W;
        const level = Math.abs(y + H / 2 - mark.y - mark.h / 2) / H;
        const side = onCarriage ? (y + H <= mark.y ? 0 : 0.12) : x < mark.x ? 0 : 0.08;
        const hidden = covers(numbers);
        const cost = (hidden > 0 ? 1.5 + 60 * hidden : 0) + covers(figures) + 2 * off + (onCarriage ? 0.1 : 0.4) * level + side + 0.16 * size;
        if (best === null || cost < best.cost) best = { at: { x: x + (W - w) / 2, y: y + (H - h) / 2 }, w, h, lean, cost };
      }
  });
  return best;
}
