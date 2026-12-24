// A card aimed at a place (packages/shell/src/ui/AimLayer.tsx): its arrow takes a foe on himself alone, and lies under every
// number and sign of the page. That the number of the blow stands beside its point is the shell's (test/hand-aims.test.tsx).
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/held.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { spotUnder, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { ROOMS } from "../../content/fights.ts";
import { aspectOf } from "../art.tsx";
import { markOf } from "../held.ts";
import { meets, trainLayout } from "../layout.tsx";
import { phoneTrainLayout } from "../phone/fight.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import type { FoePlace, TrainLayout } from "../shape.tsx";
import { ART, DROP, troubleOf } from "../shape.tsx";
import { placesOf } from "../table.tsx";
import { drawnAt } from "./page-at.tsx";

const DESKS: readonly Size[] = [[1024, 768], [1280, 720], [1440, 900], [1728, 934], [1920, 1080]].map(([w, h]) => ({ w: w!, h: h! }));

const holds = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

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

describe("the arrow of a card that is aimed", () => {
  // The owner, 2026-12-24: "let go anywhere else", the card lies as before. The ground between two foes had been theirs, each
  // half of it, so the arrow had one from half the page away.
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

  // Regression (a player's look by finger, 2026-12-24): the ground between two foes was parted at the middle of their feet, and
  // the marks were not. A finger inside the Brand Hand's mark struck the Corgi, and most of the Yard Bull's took nothing.
  it("takes hold of a foe all over the mark round him, but where a carriage or another foe's mark is", () => {
    const wrong: string[] = [];
    for (const [form, sizes] of [["desk", DESKS], ["phone", PHONE_SIZES]] as const)
      for (const { name, l } of tables(form, sizes)) {
        const places = placesOf(l, { name: "", lays: [] }, new Map(), () => "");
        const marks = l.foes.map((f) => ({ f, rect: markOf(l, { name: DROP.foe(f.uid) })! }));
        for (const { f, rect } of marks) {
          const others = [...marks.filter((m) => m.f !== f).map((m) => m.rect), ...l.cars.map((c) => c.drop)];
          for (let i = 1; i < 12; i++)
            for (let j = 1; j < 12; j++) {
              const [x, y] = [rect.x + (rect.w * i) / 12, rect.y + (rect.h * j) / 12];
              // One aboard has no more than his carriage's column where the next carriage is as high as he stands.
              if (others.some((r) => holds(r, x, y) || (f.place.at === "aboard" && meets(r, rect) && x >= r.x && x <= r.x + r.w))) continue;
              const his = places.find((p) => p.name === DROP.foe(f.uid))!.rect;
              if (!holds(his, x, y)) wrong.push(`${name}: ${f.id} at ${Math.round(x)},${Math.round(y)} of ${JSON.stringify(rect)}, takes ${JSON.stringify(his)}`);
            }
        }
      }
    expect({ wrong: wrong.length, some: wrong.slice(0, 6) }).toEqual({ wrong: 0, some: [] });
  });

  it("lies under every number and sign of the page, on which it may lie on its way", () => {
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const)
      for (const id of ["fight-three-places", "fight-aboard", "fight-lay"]) {
        const { markup } = drawnAt(id, size, form);
        const arrow = markup.indexOf("data-arrow-in=");
        const over = [...markup.matchAll(/data-(?:plate-of|intent-of|chip-glyph|work|status)=/g)].map((x) => x.index).filter((i) => i < arrow).map((i) => markup.slice(i, i + 60));
        expect({ id, form, arrow: arrow > 0, over }).toEqual({ id, form, arrow: true, over: [] });
        expect(/^data-arrow-in=""[^>]*/.exec(markup.slice(arrow))![0]).not.toContain("z-index");
      }
  });
});
