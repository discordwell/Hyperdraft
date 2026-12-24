// A card's rarity corner (src/ui/card/rarity.tsx) on the phone form: the mark alone, with no words and no press of its
// own, so a press on it is the face's; on the desk it keeps its words.
// Regression (shell-mend, 2026-12-20; beast-phone's second player, the bench's `screen.phone-press-size`): on a phone the
// corner opened its words on a tap with 11 to 14 px of it to press, inside the card's own press (46 press-nested faults
// on the bench), over a wrapped name on a narrow shop face, and under the hand's band where no finger reached it.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { DesignBox } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { faceOf } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};

const corner = (box: DesignBox, rarity: "uncommon" | "rare") => {
  const m = render(testStore().store, createElement(BoxContext.Provider, { value: box }, createElement(Card, { face: { ...faceOf(1, "hit"), rarity }, w: 96, h: 134, zone: "shop" })));
  const [tag] = tagsWith(m, { "data-rarity-mark": rarity });
  expect(tag, rarity).toBeDefined();
  return tag!;
};

describe("a card's rarity corner", () => {
  it("is the face's to press on a phone: no words, no press of its own", () => {
    for (const box of [at(844, 390), at(750, 340)])
      for (const r of ["uncommon", "rare"] as const) {
        const tag = corner(box, r);
        expect(tag, r).not.toContain("data-tip=");
        expect(tag, r).toContain("pointer-events:none");
      }
  });

  it("keeps its words on the desk", () => {
    for (const r of ["uncommon", "rare"] as const) {
      const tag = corner(at(1440, 900), r);
      expect(tag, r).toContain(`data-tip="${r === "rare" ? "Rare" : "Uncommon"}"`);
      expect(tag, r).not.toContain("pointer-events:none");
    }
  });
});
