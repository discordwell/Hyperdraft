// The act's sheet of paper (paper-map.tsx) and what stands on it. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/paper-map.test.ts

import { expect, it } from "vitest";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { DOORS } from "../doors.ts";
import { BOSS_BASE, BOSS_IN_RINGS, startOf, zineGeometry } from "../grid.tsx";
import { mapRoom } from "../map-over.tsx";
import { baseEnds, baseSize, sheetOf } from "../paper-map.tsx";
import { zineSize } from "../phone/pages.tsx";
import { FORMS_LAID } from "../shape.tsx";

const ACTS = ["a1-boss", "a2-boss", "a3-boss", "a4-park"].map((key) => ({ key, maps: Array.from({ length: 20 }, (_, n) => ({ stops: DOORS[key]!(n + 1).run.map!.stops, kinds: {}, paths: [] }) as unknown as MapFacts) }));

// Regression (the lead on the owner's screen, 2026-12-24): at the stop before the boss his base hung over the sheet's edge and
// stood half on the wall; in Acts 2 and 3 the lowest row's did the same at a phone's foot, and beside the gods' offer there,
// where the act runs down the page, the first of a row's.
it.each([[1728, 934, 0], [1440, 800, 0], [1280, 720, 0], [932, 430, 0], [844, 390, 0], [667, 375, 0], [932, 430, 372], [844, 390, 334], [667, 375, 280]])("every base lies on the paper with some of it round it, in every act, at %d by %d with %d of it taken", (w, h, taken) => {
  const fits = boxOf({ w, h }, FORMS_LAID);
  if (!fits.ok) throw new Error(`${w} by ${h} draws no box`);
  const phone = fits.box.form === "phone", { w: whole, h: high } = mapRoom(fits.box), all = { w: whole - taken, h: high };
  for (const { key, maps } of ACTS)
    for (const [n, map] of maps.entries()) {
      const room = phone ? zineSize(map, all) : all, sheet = sheetOf(room.w, room.h, phone), on = phone ? { x: 0, y: 0, ...room } : sheet, geo = zineGeometry(map, on.w, on.h, undefined, phone);
      // 30 px of a page 1728 wide.
      const hand = (30 / 1728) * room.w - 1;
      const lies = (who: string, p: { readonly x: number; readonly y: number }, wide: number, ends: number): void => {
        const half = baseSize("her", geo.stop, wide).w / 2, says = `${key}, seed ${n + 1}: ${who}`;
        expect(on.x + p.x - half - sheet.x, `${says}, at the left`).toBeGreaterThan(hand);
        expect(sheet.x + sheet.w - on.x - p.x - half, `${says}, at the right`).toBeGreaterThan(hand);
        expect(sheet.y + sheet.h - on.y - p.y - ends, `${says}, at the foot`).toBeGreaterThan(hand);
      };
      for (const s of map.stops) {
        const p = geo.at(s.id), size = geo.sizeOf(s, true), end = s.kind === LAST_STOP;
        // The undercity's stand in their hole, which is on the paper.
        if (geo.below !== null && (geo.orient === "across" ? p.y > geo.below.y : p.x > geo.below.x)) continue;
        lies(s.id, p, end ? BOSS_BASE : 1, end ? baseEnds(size, geo.stop, BOSS_IN_RINGS.foot, BOSS_BASE) : baseEnds(size, geo.stop));
      }
      const her = startOf(map.stops.filter((s) => !map.stops.some((x) => (x as unknown as { to: readonly string[] }).to.includes(s.id))).map((s) => geo.at(s.id)), geo);
      if (her !== null) lies("she, before the first stops", her, 1, baseEnds(geo.stop, geo.stop));
    }
});
