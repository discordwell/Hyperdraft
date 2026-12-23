// The pages of a window wider than the design's 1440 px (game.ts `GameClient.fillsWindow`), by their rectangles and not by a
// picture. Regression (the owner's window, 1728 by 934, 2026-12-22): the game stood 1494 px wide in the middle of it, and a
// hand of five was read by hovering each card. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/wide.test.tsx

import { nameStepsOver } from "../../../../packages/shell/src/ui/card/name.ts";
import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/layout/screens.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { guidePlace } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { GLYPH_WINDOW, windowWhole } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { bareMarks, packMarks } from "../fight.tsx";
import { DECK_LEAST, deckFit } from "../views.tsx";
import type { FightLayout } from "../table.tsx";
import { HAND_WORDS, INTENT_REACH, INTENT_ROOM, SLOT, cardNumbers, layoutFrom, loudBesideTitle, slotOf } from "../table.tsx";

const boxAt = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
/** The fight's page under the game's own bar and its window's frame, three things in the room. */
const fightAt = (box: DesignBox): FightLayout => {
  const { w, h } = box.size;
  return layoutFrom({ box, framed: { bar: 56, window: { x: 10, y: 66, w: w - 20, h: h - 76 } }, roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] });
};

describe("the hand in a wide window", () => {
  const box = boxAt(1728, 934);
  const l = fightAt(box);

  it("stands five to seven cards at their largest side by side, and more whole, inside its row", () => {
    const large = slotOf(box.size);
    expect(large.w).toBeGreaterThanOrEqual(160);
    for (let n = 1; n <= 10; n++) {
      const slots = l.slots(n);
      for (const [i, s] of slots.entries()) {
        expect(s.spine, `card ${i + 1} of ${n}`).toBe(false);
        expect([s.x >= 0, s.x + s.w <= l.hand.w + 0.5, s.h <= l.hand.h], `card ${i + 1} of ${n} inside the row`).toEqual([true, true, true]);
        if (i > 0) expect(s.x, `card ${i + 1} of ${n} clear of the one before it`).toBeGreaterThanOrEqual(slots[i - 1]!.x + slots[i - 1]!.w);
        if (n <= 7) expect({ w: s.w, h: s.h }).toEqual({ w: large.w, h: large.h });
      }
    }
  });

  it("stands under the lines and inside the window's frame, the buttons beside it", () => {
    const line = Math.max(...[...l.lines.values()].map((r) => r.y + r.h));
    expect(l.hand.y).toBeGreaterThanOrEqual(line);
    expect(l.hand.y + l.hand.h).toBeLessThanOrEqual(box.size.h - 10);
    expect(l.hand.x + l.hand.w).toBeLessThanOrEqual(l.ends.x);
    expect(l.ends.x + l.ends.w).toBeLessThanOrEqual(box.size.w - 10);
  });

  // Asked for so, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, in the hand too.
  it("draws its words no smaller than 16 px of the window, and a name of two words on two lines before it goes under that", () => {
    expect(HAND_WORDS * box.scale).toBeGreaterThanOrEqual(16);
    const steps = nameStepsOver(false, true, HAND_WORDS);
    const two = steps.findIndex((s) => s.wrap);
    expect(steps.slice(0, two + 1).every((s) => s.px >= HAND_WORDS)).toBe(true);
    expect(steps.slice(two + 1).every((s) => s.px < HAND_WORDS), "and all the smaller ones after").toBe(true);
    expect(nameStepsOver(false, false, HAND_WORDS).slice(0, 2).map((s) => s.wrap), "one word stays on its line").toEqual([false, false]);
  });

  it("keeps every card at its size of before up to 1440 px wide", () => {
    for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900]] as const) expect(slotOf(boxAt(w, h).size), `${w}x${h}`).toEqual(SLOT);
  });

  // At 1728 by 934 the Loud chip beside "Everybody Back In" and "Megaphone" stepped their names to 12 px over words of 14.
  it("takes the Loud chip off a title that would go under its words' size beside it", () => {
    const { w } = slotOf(box.size);
    expect([loudBesideTitle("Bump", w), loudBesideTitle("Jump Scare", w)]).toEqual([true, true]);
    expect([loudBesideTitle("Megaphone", w), loudBesideTitle("Everybody Back In", w)]).toEqual([false, false]);
  });

  // Regression (every card laid in the hand at 1280 by 800, 2026-12-22): The Crowd Goes Wild read "The Crowd Goes".
  it("takes it off a title of more lines than a narrow card's top holds beside it", () => {
    const { w } = slotOf(boxAt(1280, 800).size);
    expect(w).toBeLessThanOrEqual(SLOT.w);
    expect([loudBesideTitle("The Crowd Goes Wild", w), loudBesideTitle("Go Viral", w), loudBesideTitle("Go Viral", w, true)]).toEqual([false, true, true]);
  });
});

// Regression (the owner, of his first fight, 2026-12-22): "Click a card, then click a thing to frighten it." stood on the
// numbers of two of the three things. What each step keeps clear, on the page as drawn: test/wiki.test.tsx.
describe("the first fight's words in a wide window", () => {
  it("stand on no thing, no number and no card, whichever card they point at", () => {
    const box = boxAt(1728, 934);
    const l = fightAt(box);
    const cards: Rect[] = l.slots(5).map((s) => ({ x: l.hand.x + s.x, y: l.hand.y + s.y, w: s.w, h: s.h }));
    const intents: Rect[] = l.things.map((t) => l.stands.get(t.figure)!.intent).map((p) => ({ x: p.x - INTENT_REACH, y: p.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM }));
    const fight = [...l.things.map((t) => t.box), ...l.lines.values(), ...intents, l.heroPlate, l.plate, l.piles.draw, l.piles.discard, l.exhausted];
    for (const [i, card] of cards.entries()) {
      const at = { ...guidePlace(card, { w: 260, h: 62 }, { x: 182, y: 16, w: 66, h: 28 }, box.size, cards, fight), w: 260, h: 62 };
      for (const r of [...fight, ...cards]) expect(at.x < r.x + r.w && r.x < at.x + at.w && at.y < r.y + r.h && r.y < at.y + at.h, `from card ${i + 1}, over ${JSON.stringify(r)}`).toBe(false);
    }
  });
});

describe("the deck's list", () => {
  // Regression (the player of whole runs, 2026-12-22): "4" and "5" lay over the pictures of the deck list: over a third of
  // the cards of a deck of sixteen kinds, and half of one of twenty-four.
  it("lays no card's chips over its name or its picture, whichever card and however small its face", () => {
    const kinds = Object.values(game.content.cards).filter((c) => c.type !== "junk");
    expect(kinds.length).toBeGreaterThan(100);
    for (const [w, h] of [[104, 162], [96, 150], [72, 112]] as const)
      for (const lines of [1, 2, 3])
        for (const c of kinds)
          for (const tier of [0, 1]) {
            const nameFoot = 5 + 16 * lines;
            const pic = { top: nameFoot + 2, foot: nameFoot + 2 + windowWhole(w, h) };
            const marks = [...cardNumbers(null, { card: c.id, tier }), { loud: 2 }, { copies: 2 }];
            const m = bareMarks(marks, w, h, nameFoot, pic);
            if (m === null) continue;
            const top = h - 8 - packMarks(m.rows.flat(), w, m.small).tall;
            const what = `${c.id}, tier ${tier}, its name of ${lines} lines, ${w} by ${h}`;
            expect(top, what).toBeGreaterThanOrEqual(Math.max(nameFoot, m.window === 0 ? 0 : pic.top + m.window));
            expect(m.window === 0 || m.window >= GLYPH_WINDOW, what).toBe(true);
          }
  });

  it("keeps a face wide enough to read however many kinds the deck holds, and scrolls past the drawer's foot", () => {
    for (const [, h] of SIZE_GRID) for (const n of [1, 10, 16, 24, 30]) expect(deckFit(n, h).w, `${n} kinds at ${h}`).toBeGreaterThanOrEqual(DECK_LEAST);
  });
});
