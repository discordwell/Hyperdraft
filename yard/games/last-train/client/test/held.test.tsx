// A card aimed at a place (rope.ts): what it is about to do is read on the page, so the hook of its rope takes hold beside
// the number it makes there and over no other.
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/held.test.tsx

import { describe, expect, it } from "vitest";
import type { Point, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { bowOf, reaches } from "../../../../packages/shell/src/ui/AimLayer.tsx";
import { ROOMS } from "../../content/fights.ts";
import { nowHitRect } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { chipBox, intentRect, plateRow, trainLayout } from "../layout.tsx";
import { PLATE_ROW, intentPress, isPhoneLayout, phoneTrainLayout } from "../phone/fight.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import { beside } from "../rope.ts";
import type { FoePlace, TrainLayout } from "../shape.tsx";
import { ART, DROP, troubleOf } from "../shape.tsx";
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

/** Where a card may stand as it is aimed: along the hand, from as high as one stands out of it to its row's own top. */
const starts = (l: TrainLayout): readonly Point[] => [0.06, 0.25, 0.5, 0.75, 0.94].flatMap((q) => [l.bandTop - 40, l.hand.y].map((y) => ({ x: l.hand.x + q * l.hand.w, y })));

/** The hook as it holds: as many points of it as tell where it lies, from its foremost to where the rope is tied. */
function hookAt(from: Point, thing: Rect, small: boolean): readonly Point[] {
  const to = reaches(from, thing, small), { turn } = bowOf(from, { x: thing.x + thing.w / 2, y: thing.y + thing.h / 2 }), k = small ? 0.62 : 1;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [[-0.5, 0], [-4, 9], [-4, -9], [-14.5, 13.5], [-14.5, -13.5], [-25, 12], [-25, -13], [-40, 4], [-40, -4], [-48, 0]].map(([along, off]) => ({ x: to.x + k * (c * along! - s * off!), y: to.y + k * (s * along! + c * off!) }));
}
const lies = (p: Point, r: Rect): boolean => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

describe("the rope of a card that is aimed", () => {
  for (const [form, sizes] of [["desk", DESKS], ["phone", PHONE_SIZES]] as const)
    it(`takes hold beside what is read there, its hook on no number, on a ${form}`, () => {
      const bad: string[] = [];
      let n = 0;
      for (const { name, l, coupled } of tables(form, sizes)) {
        const read = numbers(l, coupled);
        for (const d of dropsOf(l).slice(1)) {
          const foe = l.foes.find((f) => DROP.foe(f.uid) === d.name), car = l.cars.find((c) => DROP.flatcar(c.flatcar) === d.name);
          const thing = beside(foe === undefined ? car!.chip : nowHitRect(foe.box, { took: 12, sure: true }, false));
          for (const from of starts(l)) {
            n++;
            const hook = hookAt(from, thing, form === "phone");
            const on = [...read, thing].filter((r) => hook.some((p) => lies(p, r))).length;
            if (on > 0) bad.push(`${name}: ${d.name} from ${Math.round(from.x)},${Math.round(from.y)}, on ${on}`);
          }
        }
      }
      expect(n).toBeGreaterThan(1000);
      expect({ bad: bad.length, of: n, some: bad.filter((_, i) => i % Math.ceil(bad.length / 25) === 0) }).toEqual({ bad: 0, of: n, some: [] });
    });
});
