// Where fittings are found (find.tsx `findLayout`): the carriage, its tickets and LEAVE inside the page and off one
// another at every size the game is played at, with the longest words the game may offer there.

import { describe, expect, it } from "vitest";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { relicText } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { findLayout, fittingH, ticketName, ticketOf } from "../find.tsx";
import { aspectDrawn } from "../staged.tsx";
import { FIND_ASIDE, FIND_HEAD } from "../pages.tsx";
import { closingOf } from "../said.ts";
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

/** Every height the page's words take: where fittings were had, and what a fight paid, under as many lines as one closes on. */
const HEADS = [FIND_HEAD.find, ...new Set(Object.keys(game.content.cases).map((id) => FIND_HEAD.haul + FIND_HEAD.line * closingOf(id).length))];

describe("where fittings are found", () => {
  const cases = [
    ...DESKS.flatMap((s) => HEADS.map((head) => ({ at: `${s.w}x${s.h} under ${head}`, area: { w: s.w, h: s.h - DESK_BAR }, head, aside: FIND_ASIDE, phone: false }))),
    ...PHONES.map((s) => ({ at: `${s.w}x${s.h} phone`, area: { w: phoneFrame(s).column.x - GAP, h: s.h - BAR_H }, head: 0, aside: 0, phone: true })),
  ];

  it("keeps the carriage, every ticket with its words and LEAVE inside the page and off one another", () => {
    for (const c of cases)
      for (const n of [2, 3]) {
        const l = findLayout({ ...c.area, n, head: c.head, aside: c.aside, phone: c.phone });
        const where = `${n} at ${c.at}`;
        expect(l.carriage.x, where).toBeGreaterThanOrEqual(0);
        expect(l.carriage.x + l.carriage.w, where).toBeLessThanOrEqual(c.area.w);
        expect(l.siding.y + l.siding.h, where).toBeLessThanOrEqual(c.area.h);
        if (!c.phone) expect(apart({ x: c.area.w - LEAVE.in - LEAVE.w, y: c.area.h - LEAVE.in - LEAVE.h, w: LEAVE.w, h: LEAVE.h }, l.carriage), where).toBe(true);
        l.things.forEach((t, i) => {
          expect(t.x >= l.carriage.x && t.x + t.w <= l.carriage.x + l.carriage.w, where).toBe(true);
          if (i > 0) expect(l.things[i - 1]!.x + l.things[i - 1]!.w, where).toBeLessThan(t.x);
          // The longest words take a ticket up over the deck, and most of its fitting still stands under the page's own words.
          for (const r of offered) {
            const h = ticketH(r.name, relicText({ game, combat: null }, r), t.w, c.phone);
            const top = Math.min(l.side, c.area.h - 2 - h) - (l.side - l.deck) - l.stand / 2;
            expect(top, `${r.name}, ${where}`).toBeGreaterThanOrEqual(c.head);
          }
        });
      }
  });

  // Regression (a player's look, 2026-12-22): an Ash Pan stood nearly three times as wide as the Spark Arrestor beside it.
  // A tall thin one, as the Salvage Hook, stands as high as any may, and can be no larger.
  it("draws every fitting at about one size, whatever its shape", () => {
    for (const c of cases) {
      const l = findLayout({ ...c.area, n: 2, head: c.head, aside: c.aside, phone: c.phone });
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
