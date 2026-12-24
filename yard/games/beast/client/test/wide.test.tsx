// The pages of a window wider than the design's 1440 px (game.ts `GameClient.fillsWindow`), by their rectangles and not by a
// picture. Regression (the owner's window, 1728 by 934, 2026-12-22): the game stood 1494 px wide in the middle of it, and a
// hand of five was read by hovering each card. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/wide.test.tsx

import { keptNameSteps } from "../../../../packages/shell/src/ui/card/name.ts";
import { describe, expect, it } from "vitest";
import { relicText } from "../../../../packages/core/src/index.ts";
import type { DesignBox } from "../../../../packages/shell/src/layout/screens.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { guidePlace } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { corners } from "../corners.ts";
import { wrap } from "../phone/rect.tsx";
import { READ, readsAt } from "../skin.tsx";
import { trophyFace } from "../trays.tsx";
import { cardFace } from "../wiki.tsx";
import type { FightLayout } from "../table.tsx";
import { INTENT_REACH, INTENT_ROOM, SLOT, layoutFrom, slotOf } from "../table.tsx";

const boxAt = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
/** The fight's page in his camera's picture, which fills the window, three things in the room. */
const fightAt = (box: DesignBox): FightLayout => {
  const { w, h } = box.size;
  return layoutFrom({ box, framed: { bar: 0, window: { x: 0, y: 0, w, h } }, roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] });
};

describe("the hand in a wide window", () => {
  const box = boxAt(1728, 934);
  const l = fightAt(box);

  it("draws every card at its largest, five or twelve, seven of them side by side, inside its row", () => {
    const large = slotOf(box.size);
    expect(large.w).toBeGreaterThanOrEqual(160);
    for (let n = 1; n <= 12; n++) {
      const slots = l.slots(n);
      for (const [i, s] of slots.entries()) {
        expect([s.x >= 0, s.x + s.w <= l.hand.w + 0.5, s.h <= l.hand.h], `card ${i + 1} of ${n} inside the row`).toEqual([true, true, true]);
        if (i > 0 && n <= 7) expect(s.x, `card ${i + 1} of ${n} clear of the one before it`).toBeGreaterThanOrEqual(slots[i - 1]!.x + slots[i - 1]!.w);
        // Seven side by side give a few px each, so that the one that is up has its room beside the others.
        expect(s.w, `card ${i + 1} of ${n}`).toBeGreaterThanOrEqual(n === 7 ? large.w - 6 : large.w);
        expect(s.h).toBe(large.h);
      }
    }
  });

  it("stands under the lines and over the tape's running line, the buttons beside it", () => {
    const line = Math.max(...[...l.lines.values()].map((r) => r.y + r.h));
    expect(l.hand.y).toBeGreaterThanOrEqual(line);
    expect(l.hand.y + slotOf(box.size).h).toBeLessThan(corners(box.size).route.y);
    expect(l.hand.x + l.hand.w).toBeLessThanOrEqual(l.ends.x);
    expect(l.ends.x + l.ends.w).toBeLessThanOrEqual(box.size.w - 10);
  });

  // Asked for so, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, in the hand too.
  it("draws its words no smaller than 16 px of the window, and a name of two words on two lines before it goes under that", () => {
    expect(READ * box.scale).toBeGreaterThanOrEqual(16);
    const face = cardFace(Object.keys(game.content.cards)[0]!)!, { w, h } = slotOf(box.size);
    expect(readsAt(face, w, h)).toMatchObject({ name: READ, words: READ });
    const steps = keptNameSteps(false, true, READ, true), under = steps.findIndex((s) => s.px < READ);
    expect(steps.slice(0, under).some((s) => s.wrap)).toBe(true);
    // A face too small to be read there keeps the shell's own sizes.
    expect(readsAt(face, 50, 62)).toBeNull();
  });

  it("keeps every card at its size of before up to 1440 px wide", () => {
    for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900]] as const) expect(slotOf(boxAt(w, h).size), `${w}x${h}`).toEqual(SLOT);
  });
});

// Regression (the owner, of his first fight, 2026-12-22): "Click a card, then click a thing to frighten it." stood on the
// numbers of two of the three things. What each step keeps clear, on the page as drawn: test/wiki.test.tsx.
describe("the first fight's words in a wide window", () => {
  it("stand on no thing, no number, no card and not on the cage, whichever card they point at", () => {
    const box = boxAt(1728, 934);
    const l = fightAt(box);
    const cards: Rect[] = l.slots(5).map((s) => ({ x: l.hand.x + s.x, y: l.hand.y + s.y, w: s.w, h: s.h }));
    const intents: Rect[] = l.things.map((t) => l.stands.get(t.figure)!.intent).map((p) => ({ x: p.x - INTENT_REACH, y: p.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM }));
    const fight = [l.cage, ...l.things.map((t) => t.box), ...l.lines.values(), ...intents, l.heroPlate, l.plate, l.piles.draw, l.piles.discard, l.exhausted];
    for (const [i, card] of cards.entries()) {
      const at = { ...guidePlace(card, { w: 270, h: 86 }, { x: 181, y: 27, w: 76, h: 30 }, box.size, cards, fight), w: 270, h: 86 };
      for (const r of [...fight, ...cards]) expect(at.x < r.x + r.w && r.x < at.x + at.w && at.y < r.y + r.h && r.y < at.y + at.h, `from card ${i + 1}, over ${JSON.stringify(r)}`).toBe(false);
    }
  });
});

describe("a trophy in the Shop's machine", () => {
  const sold = Object.values(game.content.relics).filter((r) => r.rarity !== "boss").map((r) => ({ name: r.name, text: relicText({ game, combat: null }, r) }));
  /** The face's lines as it draws them. */
  const tall = (t: (typeof sold)[number], w: number, s: ReturnType<typeof trophyFace>): number =>
    wrap(t.name, s.name, w - 20, "display").lines * s.name * 1.15 + s.pic + (s.text === null ? 0 : wrap(t.text, s.text, w - 20).lines * s.text * 1.3);

  it("says every word of every trophy it sells at a size that is read, under a picture, at 1728 by 934", () => {
    for (const t of sold) {
      const s = trophyFace(t, 177, 254, READ);
      expect(Math.min(s.name, s.text ?? 0), t.name).toBeGreaterThanOrEqual(READ);
    }
  });

  // Regression (seen 2026-12-23): at 1024 by 768 the words of all, and at 1366 by 768 of two in three, were taller than
  // the face, and the name lay over them.
  it.each([[1024, 768, 105, 151], [1366, 768, 141, 203], [1440, 900, 160, 230], [1728, 934, 177, 254]])("lays no name over its words at %i by %i", (_w, _h, w, h) => {
    // What its margins and the gaps between its three parts leave.
    for (const t of sold) expect(tall(t, w, trophyFace(t, w, h, READ)), `${t.name}: ${t.text}`).toBeLessThanOrEqual(h - 24);
  });
});
