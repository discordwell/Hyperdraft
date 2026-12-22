// A card's small picture on a phone's hand (src/ui/card/Card.tsx `spineLay`): beside what the card gives, where a hand of
// five or fewer leaves each spine its width. The lead of Only Skating asked for it (2026-12-22): on a phone no card of the
// hand showed its picture until it was picked up. As it draws in a browser: the page suites of the phone, at each size.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardMark, DesignBox } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import { Card, spineLay } from "../src/ui/card/Card.tsx";
import { faceOf } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};

const POINTS: readonly (readonly CardMark[])[] = [[{ glyph: "hit" }, { text: "+6" }]];
const TWO_ROWS: readonly (readonly CardMark[])[] = [[{ glyph: "hit" }, { text: "+4" }], [{ glyph: "hit", text: "4" }]];
const FOUR_ACROSS: readonly (readonly CardMark[])[] = [[{ glyph: "hit" }, { glyph: "hit" }, { glyph: "hit" }, { text: "+6" }], [{ text: "…" }]];

/** What a spine has at 750 by 340: 88 px of each of five cards in sight, 71 of each of six, less 5 a side; 58 px under the name. */
const FIVE = 78;
const SIX = 61;
const TALL = 58;

describe("a spine's small picture", () => {
  it("stands beside the marks of a hand of five on the narrowest phone, the marks one over another where the height holds them", () => {
    expect(spineLay(POINTS, FIVE, TALL)).toEqual({ picture: 51, stacked: true, icon: 22 });
    expect(spineLay(TWO_ROWS, FIVE, TALL)).toMatchObject({ picture: 32, stacked: false });
  });

  it("gives way to marks that need the width, and to a hand of six", () => {
    expect(spineLay(FOUR_ACROSS, FIVE, TALL)).toBeNull();
    for (const rows of [POINTS, TWO_ROWS, FOUR_ACROSS]) expect(spineLay(rows, SIX, TALL)).toBeNull();
  });

  it("is upright and leaves the marks their width, at every room and height a phone's spine has", () => {
    for (const rows of [POINTS, TWO_ROWS, FOUR_ACROSS])
      for (let room = 40; room <= 110; room++)
        for (let tall = 40; tall <= 90; tall++) {
          const lay = spineLay(rows, room, tall);
          if (lay === null) continue;
          const where = `${room} by ${tall}`;
          expect(lay.picture, where).toBeGreaterThanOrEqual(32);
          expect(lay.picture, where).toBeLessThan(tall);
          expect(lay.icon, where).toBeGreaterThanOrEqual(16);
          // A number of two letters at 19 px is about 23 px wide.
          expect(room - lay.picture, where).toBeGreaterThanOrEqual(23);
        }
  });

  const spine = (box: DesignBox, art: string | null, marksIn: number) => render(testStore().store, createElement(BoxContext.Provider, { value: box }, createElement(Card, { face: { ...faceOf(1, "hit"), art, marks: POINTS }, w: 106, h: 102, zone: "hand", spine: true, inSight: marksIn, marksIn })));
  const drawn = (m: string) => tagsWith(m, { "data-spine-picture": "" }).length;

  it("is drawn on a phone for a card with a picture, and with no width for it the spine is as it was", () => {
    const phone = at(750, 340);
    expect(drawn(spine(phone, "card/hit", 88))).toBe(1);
    expect(drawn(spine(phone, "card/hit", 71))).toBe(0);
    expect(drawn(spine(phone, null, 88))).toBe(0);
    expect(tagsWith(spine(phone, null, 88), { "data-card-marks": "" })).toHaveLength(1);
  });

  it("is not drawn on the desk, whose fan leaves a card's name and marks as they were", () => {
    expect(drawn(spine(at(1440, 900), "card/hit", 104))).toBe(0);
  });
});
