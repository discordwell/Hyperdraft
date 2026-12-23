// A card held over a place (held.ts): what it is about to do is read on the page, so it stands over no number of it,
// whole between the bar and the hand, clear of the mark round its place.
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/held.test.tsx

import { describe, expect, it } from "vitest";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ROOMS } from "../../content/fights.ts";
import { aspectOf } from "../art.tsx";
import { heldStands, markOf } from "../held.ts";
import { chipBox, intentRect, plateRow, trainLayout } from "../layout.tsx";
import { PLATE_ROW, intentPress, isPhoneLayout, phoneTrainLayout } from "../phone/fight.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import type { FoePlace, TrainLayout } from "../shape.tsx";
import { ART, troubleOf } from "../shape.tsx";
import { dropsOf } from "../table.tsx";

const DESKS: readonly Size[] = [[1024, 768], [1280, 720], [1440, 900], [1728, 934], [1920, 1080]].map(([w, h]) => ({ w: w!, h: h! }));

/** Every fight as it opens, on a short train and a long one, bare and with a card on every other carriage. */
function* tables(form: "desk" | "phone", sizes: readonly Size[]): Generator<{ readonly name: string; readonly l: TrainLayout; readonly coupled: readonly number[] }> {
  for (const size of sizes) {
    const b = boxFor(size, form, true);
    if (!b.ok) throw new Error(`${size.w}x${size.h} has no box`);
    for (const [room, kinds] of Object.entries(ROOMS))
      for (const flatcars of [3, 8])
        for (const coupled of [[], Array.from({ length: Math.ceil(flatcars / 2) }, (_, i) => 2 * i + 1)]) {
          let aboard = 0;
          const foes = kinds.map((k, i) => {
            const kind = String(k);
            const at = troubleOf(kind);
            return { uid: i + 1, kind, place: (at === "aboard" ? { at, flatcar: 1 + aboard++ } : { at }) as FoePlace };
          });
          const cars = Object.fromEntries(Array.from({ length: flatcars }, (_, i) => [String(i + 1), coupled.includes(i + 1) ? ART.car("steam_hammer") : ART.empty]));
          yield { name: `${room} at ${size.w}x${size.h}, ${coupled.length} of ${flatcars} carriages with a card`, l: (form === "phone" ? phoneTrainLayout : trainLayout)(b.box, { flatcars, cars, foes }, aspectOf), coupled };
        }
  }
}

const shared = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** The numbers themselves: every plate's row, what each foe means to do, the small cards, the Heat and the Drag. */
function numbers(l: TrainLayout, coupled: readonly number[]): readonly Rect[] {
  const phone = isPhoneLayout(l);
  const means = l.foes.map((f) => {
    if (!phone) return intentRect(f.intent);
    const press = intentPress(f.intent);
    return { x: press.x + 10, y: press.y + 10, w: press.w - 20, h: press.h - 20 };
  });
  return [l.hero.plate, ...l.foes.map((f) => f.plate)].map((r) => plateRow(r, phone ? PLATE_ROW : undefined)).concat(means, l.heat, l.drag, l.cars.filter((c) => coupled.includes(c.flatcar)).map((c) => (phone ? c.chip : chipBox(c.chip))));
}

describe("a card held over a place", () => {
  for (const [form, sizes] of [["desk", DESKS], ["phone", PHONE_SIZES]] as const)
    it(`stands beside it, over no number, on a ${form}`, () => {
      const bad: string[] = [];
      let n = 0;
      for (const { name, l, coupled } of tables(form, sizes))
        for (const d of dropsOf(l).slice(1)) {
          n++;
          const held = heldStands(l, d, coupled);
          const card = held === null ? null : { ...held.at, w: held.w, h: held.h };
          if (card === null) bad.push(`${name}: nowhere over ${d.name}`);
          else {
            const over = numbers(l, coupled).reduce((sum, r) => sum + shared(card, r), 0);
            if (over > 1) bad.push(`${name}: over ${d.name}, ${Math.round(over)} px of numbers`);
            if (shared(card, markOf(l, d)!) > 0) bad.push(`${name}: over ${d.name}, on its mark`);
            if (card.y < l.bar.h || card.y + card.h > l.bandTop) bad.push(`${name}: over ${d.name}, out of the table`);
          }
        }
      expect(n).toBeGreaterThan(100);
      expect(bad).toEqual([]);
    });
});
