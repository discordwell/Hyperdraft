// Where fittings are found (find.tsx `findLayout`): the carriage, its tickets and LEAVE inside the page and off one
// another at every size the game is played at, with the longest words the game may offer there.

import { describe, expect, it } from "vitest";
import type { DesignBox, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { relicText } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { findLayout, findUnder, fittingH, ticketName, ticketOf } from "../find.tsx";
import { aspectDrawn } from "../staged.tsx";
import { FIND_ASIDE } from "../pages.tsx";
import { landLay } from "../land.tsx";
import { phoneFrame } from "../phone/pages.tsx";
import { BAR_H, GAP, lineH, wrap } from "../phone/rect.tsx";
import { PHONES } from "./page-at.tsx";

const DESKS: readonly Size[] = [{ w: 1920, h: 1080 }, { w: 1728, h: 934 }, { w: 1440, h: 900 }, { w: 1280, h: 720 }, { w: 1024, h: 768 }];
/** The desk's bar over the page (shell). */
const DESK_BAR = 36;
/** LEAVE in the desk's corner: its measured box, from the area's right and bottom. */
const LEAVE = { w: 94, h: 46, in: 16 } as const;

const offered = Object.values(game.content.relics);
const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

/** The height a fitting's ticket takes, `w` wide: its name and its words, broken as a browser breaks them. */
function ticketH(name: string, text: string, w: number, phone: boolean): number {
  const t = ticketOf(phone, w);
  const px = ticketName(name, w, phone);
  const names = wrap(name, px, w - 2 * t.pad, "caps");
  const words = wrap(text, t.px, w - 2 * t.pad);
  expect(names.fits && words.fits && px >= 12, `${name} at ${w}`).toBe(true);
  return names.lines * lineH(px) + words.lines * lineH(t.px) + 2 * t.pad;
}

/** The rail of the train behind the carriage, from the area's top: she goes up as far as the page needs. */
const railOf = (s: Size, a: Parameters<typeof findUnder>[0]): number => landLay({ obs: null, shown: null }, { form: a.phone ? "phone" : "desk", size: s } as DesignBox, findUnder(a)).rail - (s.h - a.h);

describe("where fittings are found", () => {
  const cases = [
    ...DESKS.map((s) => ({ at: `${s.w}x${s.h}`, page: s, area: { w: s.w, h: s.h - DESK_BAR }, aside: FIND_ASIDE, phone: false })),
    ...PHONES.map((s) => ({ at: `${s.w}x${s.h} phone`, page: s, area: { w: phoneFrame(s).column.x - GAP, h: s.h - BAR_H }, aside: 0, phone: true })),
  ];

  it("keeps the carriage, every ticket with its words and LEAVE inside the page and off one another", () => {
    for (const c of cases)
      for (const n of [2, 3]) {
        const a = { ...c.area, n, aside: c.aside, phone: c.phone };
        const rail = railOf(c.page, a);
        const l = findLayout({ ...a, rail });
        const where = `${n} at ${c.at}`;
        expect(l.carriage.x, where).toBeGreaterThanOrEqual(0);
        expect(l.carriage.x + l.carriage.w, where).toBeLessThanOrEqual(c.area.w);
        expect(l.siding.y + l.siding.h, where).toBeLessThanOrEqual(c.area.h);
        if (!c.phone) expect(apart({ x: c.area.w - LEAVE.in - LEAVE.w, y: c.area.h - LEAVE.in - LEAVE.h, w: LEAVE.w, h: LEAVE.h }, l.carriage), where).toBe(true);
        l.things.forEach((t, i) => {
          expect(t.x >= l.carriage.x && t.x + t.w <= l.carriage.x + l.carriage.w, where).toBe(true);
          if (i > 0) expect(l.things[i - 1]!.x + l.things[i - 1]!.w, where).toBeLessThan(t.x);
          // The longest words take a ticket up over the deck, and most of its fitting still stands under the rail of the train behind it; on a phone, before that train and under the bar.
          for (const r of offered) {
            const h = ticketH(r.name, relicText({ game, combat: null }, r), t.w, c.phone);
            const foot = Math.min(l.side, c.area.h - 2 - h) - (l.side - l.deck);
            expect(foot - l.stand / 2, `${r.name}, ${where}`).toBeGreaterThanOrEqual(c.phone ? 0 : rail - 8);
          }
        });
      }
  });

  // Regression (a player's look, 2026-12-22): an Ash Pan stood nearly three times as wide as the Spark Arrestor beside it.
  // A tall thin one, as the Salvage Hook, stands as high as any may, and can be no larger.
  it("draws every fitting at about one size, whatever its shape", () => {
    for (const c of cases) {
      const a = { ...c.area, n: 2, aside: c.aside, phone: c.phone };
      const l = findLayout({ ...a, rail: railOf(c.page, a) });
      const sizes = offered.map((r) => {
        const aspect = aspectDrawn(`relic/${r.id}`);
        const h = fittingH(l, l.things[0]!.w, aspect);
        return { id: r.id, side: Math.sqrt(h * h * aspect), h };
      });
      const most = Math.max(...sizes.map((x) => x.side));
      expect(most, c.at).toBeLessThan(1.05 * l.stand);
      for (const x of sizes.filter((s) => s.h < l.stand - 1)) expect(x.side, `${x.id} of ${Math.round(most)} at ${c.at}`).toBeGreaterThan(0.6 * most);
      for (const x of sizes) expect(x.h, `${x.id} at ${c.at}`).toBeLessThanOrEqual(l.stand);
    }
  });
});
