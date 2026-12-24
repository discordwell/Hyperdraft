// A card aimed at a place (rope.ts): what it is about to do is read on the page, so the hook of its rope takes hold beside
// the number it makes there, and it lies under all the others.
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/held.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey, Point, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { bowOf } from "../../../../packages/shell/src/ui/AimLayer.tsx";
import { spotUnder, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { ROOMS } from "../../content/fights.ts";
import { nowHitRect } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { markOf } from "../held.ts";
import { trainLayout } from "../layout.tsx";
import { phoneTrainLayout } from "../phone/fight.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import type { FoePlace, TrainLayout } from "../shape.tsx";
import { ART, DROP, troubleOf } from "../shape.tsx";
import { dropsOf, placesOf } from "../table.tsx";
import { drawnAt } from "./page-at.tsx";

const DESKS: readonly Size[] = [[1024, 768], [1280, 720], [1440, 900], [1728, 934], [1920, 1080]].map(([w, h]) => ({ w: w!, h: h! }));

/** Every fight as it opens, on a short train and a long one, bare and with a card on every other carriage. */
function* tables(form: "desk" | "phone", sizes: readonly Size[]): Generator<{ readonly name: string; readonly l: TrainLayout }> {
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
          yield { name: `${room} at ${size.w}x${size.h}, ${coupled.length} of ${flatcars} carriages with a card`, l: (form === "phone" ? phoneTrainLayout : trainLayout)(b.box, { flatcars, cars, foes }, aspectOf) };
        }
  }
}

/** Where a card may stand as it is aimed: along the hand, from as high as one stands out of it to its row's own top. */
const starts = (l: TrainLayout): readonly Point[] => [0.06, 0.25, 0.5, 0.75, 0.94].flatMap((q) => [l.bandTop - 40, l.hand.y].map((y) => ({ x: l.hand.x + q * l.hand.w, y })));

/** The hook as it holds: as many points of it as tell where it lies, from its foremost to where the rope is tied. */
function hookAt(from: Point, thing: Rect, small: boolean): readonly Point[] {
  const { head, turn } = bowOf(from, thing, small), k = small ? 0.6 : 1;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [[-0.5, 0], [-5, 12], [-5, -12], [-19, 19], [-19, -19], [-31, 17], [-31, -17], [-41, 11], [-41, -11], [-50, 0]].map(([along, off]) => ({ x: head.x + k * (c * along! - s * off!), y: head.y + k * (s * along! + c * off!) }));
}
const lies = (p: Point, r: Rect): boolean => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

describe("the rope of a card that is aimed", () => {
  for (const [form, sizes] of [["desk", DESKS], ["phone", PHONE_SIZES]] as const)
    it(`takes hold beside what is read of the blow there, its hook on no part of it, on a ${form}`, () => {
      const bad: string[] = [];
      let n = 0;
      for (const { name, l } of tables(form, sizes))
        for (const d of dropsOf(l).slice(1)) {
          const foe = l.foes.find((f) => DROP.foe(f.uid) === d.name);
          // On a carriage the numbers stand inside the mark round it.
          const thing = foe === undefined ? markOf(l, d)! : nowHitRect(foe.box, { took: 12, sure: true }, false);
          for (const from of starts(l)) {
            n++;
            if (hookAt(from, thing, form === "phone").some((p) => lies(p, thing))) bad.push(`${name}: ${d.name} from ${Math.round(from.x)},${Math.round(from.y)}`);
          }
        }
      expect(n).toBeGreaterThan(1000);
      expect({ bad: bad.length, some: bad.slice(0, 20) }).toEqual({ bad: 0, some: [] });
    });

  // The owner, 2026-12-24: "let go anywhere else", the card lies as before. The ground between two foes had been theirs, each
  // half of it, so the rope took hold of one from half the page away.
  it("takes hold of a foe on himself, whole and by his middle, and of no foe on the ground beside him", () => {
    for (const [form, sizes] of [["desk", DESKS], ["phone", PHONE_SIZES]] as const)
      for (const { name, l } of tables(form, sizes)) {
        const places = placesOf(l, { name: "", lays: [] }, new Map(), () => "");
        const spots = spotsOf({ ways: l.foes.map((f) => ({ key: `play:${f.uid}` as ActionKey, at: DROP.foe(f.uid) })) }, places);
        const over = (x: number, y: number): string | null => spotUnder(spots, l.hand, { x: 0, y: l.bar.h, w: l.stage.w, h: l.bandTop - l.bar.h }, x, y);
        for (const f of l.foes) {
          const rect = places.find((p) => p.name === DROP.foe(f.uid))!.rect;
          expect([name, f.uid, over(rect.x + rect.w / 2, rect.y + rect.h / 2)]).toEqual([name, f.uid, DROP.foe(f.uid)]);
          expect(Math.min(rect.w, rect.h), `${name}: ${f.uid}`).toBeGreaterThanOrEqual(24);
          if (f.place.at === "aboard") continue;
          const mark = markOf(l, { name: DROP.foe(f.uid) })!;
          for (const x of [mark.x - 12, mark.x + mark.w + 12]) expect([name, f.uid, over(x, f.feet.y - 20)]).not.toEqual([name, f.uid, DROP.foe(f.uid)]);
        }
      }
  });

  it("lies under every number and sign of the page, on which it may lie on its way", () => {
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const)
      for (const id of ["fight-three-places", "fight-aboard", "fight-lay"]) {
        const { markup } = drawnAt(id, size, form);
        const rope = markup.indexOf("data-rope=");
        const over = [...markup.matchAll(/data-(?:plate-of|intent-of|chip-glyph|work|status)=/g)].map((x) => x.index).filter((i) => i < rope).map((i) => markup.slice(i, i + 60));
        expect({ id, form, rope: rope > 0, over }).toEqual({ id, form, rope: true, over: [] });
        expect(/^data-rope=""[^>]*/.exec(markup.slice(rope))![0]).not.toContain("z-index");
      }
  });
});
