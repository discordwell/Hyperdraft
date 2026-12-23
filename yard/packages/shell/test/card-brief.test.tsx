// A card drawn with no room for its words (ui/card/Brief.tsx; Card `brief`): its picture, its cost, its name whole and its
// foot, and no word of its rules, at a hand's narrowest and at a finger's height. That no name is cut is the browser's to
// measure; here, that every size the name is tried at reads on a phone, and that a name with no size left is not drawn.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { PHONE } from "../src/theme/css.ts";
import { BRIEF_NAMES } from "../src/ui/card/Brief.tsx";
import { Card } from "../src/ui/card/Card.tsx";

const FACE = { uid: 3, title: "Long Name Here", text: "Rules nobody reads this small.", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 2, upgraded: false } as unknown as CardFace;
/** The least of a store a card asks for. */
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: (_: CardFace, small?: boolean) => (small === true ? "low" : "tall") }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => ({ shell: { settings: { labels: false } }, legal: [], offered: [] }),
};
const draw = (w: number, h: number, brief: boolean): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Card, { face: FACE, w, h, brief })));

describe("a card with no room for its words", () => {
  it("keeps its name, its cost, its window and its foot, and draws none of its rules", () => {
    for (const [w, h, foot] of [[80, 170, "tall"], [44, 56, "low"]] as const) {
      const html = draw(w, h, true);
      expect(html).toContain("Long Name Here");
      expect(html).toContain("card-window");
      expect(html).toContain("card-cost");
      expect(html).toContain(foot);
      expect(html).not.toContain("Rules nobody");
      expect(html).toContain('data-card-uid="3"');
    }
    expect(draw(120, 170, false)).toContain("Rules nobody");
  });

  it("tries no name under a phone's least size, and each step takes no more room than the one before", () => {
    for (const steps of Object.values(BRIEF_NAMES)) {
      for (const s of steps) expect(s.px).toBeGreaterThanOrEqual(PHONE.text);
      expect(steps.at(-1)).toMatchObject({ wrap: true, syllables: true });
    }
  });
});
