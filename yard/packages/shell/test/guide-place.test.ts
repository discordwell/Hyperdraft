// Where the first fight's guide stands (wiki/Tutorial.tsx `guidePlace`): beside what it points at, never over it, and
// over as little of what a finger or the pointer can press now as can be.

import { describe, expect, it } from "vitest";
import { placeTip } from "../src/ui/Tip.tsx";
import { guidePlace, mayStay } from "../src/wiki/Tutorial.tsx";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the guide's place", () => {
  // A phone's box (844 by 390) with the bench's column of UNDO over FIRE at its right edge; the guide points at FIRE.
  const room = { w: 844, h: 390 };
  const fire = { x: 760, y: 300, w: 70, h: 44 };
  const undo = { x: 760, y: 250, w: 70, h: 44 };
  const hand = [0, 1, 2, 3, 4].map((i) => ({ x: 120 + i * 100, y: 270, w: 96, h: 134 }));
  const size = { w: 200, h: 60 };
  const at = (p: { readonly x: number; readonly y: number }): Box => ({ ...p, ...size });

  // Regression (shell-wiki verify, round 3): the guide cleared only its target, so step 2 of bench-wiki's guide ("Then
  // press FIRE.") stood over UNDO.
  it("stands over no live control beside the target where it can", () => {
    expect(meets(at(placeTip(fire, size, room, [fire])), undo), "beside its target alone it is over UNDO").toBe(true);
    const p = guidePlace(fire, size, room, [fire, undo, ...hand]);
    expect(meets(at(p), fire)).toBe(false);
    for (const c of [undo, ...hand]) expect(meets(at(p), c)).toBe(false);
  });

  // Regression (the owner, 2026-12-22): the Beast's first words, "Click a card, then click a thing to frighten it.", stood
  // on the numbers of two of the three things. The page of that fight at 1728 by 934 (1665 by 900): a hand of five under
  // three things, each with its line, its intent over it.
  describe("with what its words speak about on the page", () => {
    const desk = { w: 1665, h: 900 };
    const words = { w: 260, h: 58 };
    const cards = [0, 1, 2, 3, 4].map((i) => ({ x: 102 + i * 178, y: 664, w: 168, h: 200 }));
    const things = [860, 1160, 1460].flatMap((x) => [{ x: x - 140, y: 380, w: 280, h: 196 }, { x: x - 110, y: 580, w: 220, h: 56 }, { x: x - 30, y: 320, w: 60, h: 34 }]);

    it("stands on none of it, from any card of the hand, nor on a card", () => {
      for (const [i, t] of cards.entries()) {
        const p = { ...guidePlace(t, words, desk, cards, things), ...words };
        for (const x of [...things, ...cards]) expect(meets(p, x), `from card ${i + 1}, over ${JSON.stringify(x)}`).toBe(false);
      }
      // Without being told what its words speak about it stood on a thing's line from the last two cards.
      expect(things.some((x) => meets({ ...guidePlace(cards[4]!, words, desk, cards), ...words }, x))).toBe(true);
    });
  });

  // Regression (filmed, 2026-12-23): as a card was taken up the guide stood in up to four places within a second.
  it("stays where it was put for the whole step, unless that is on what it points at now or on more of what it speaks about", () => {
    const put = at({ x: 300, y: 60 }), thing = { x: 520, y: 40, w: 100, h: 120 };
    const stays = (t: Box, about: readonly Box[] = [thing], on = 0): boolean => mayStay(put, t, room, about, on);
    for (const t of [...hand, thing, fire]) expect(stays(t), JSON.stringify(t)).toBe(true);
    expect(stays({ x: 480, y: 40, w: 100, h: 120 })).toBe(false);
    const comes = { x: 460, y: 40, w: 100, h: 120 };
    expect(stays(hand[1]!, [comes])).toBe(false);
    expect(stays(hand[1]!, [comes], 40 * 60), "it lay there from the first").toBe(true);
  });
});
