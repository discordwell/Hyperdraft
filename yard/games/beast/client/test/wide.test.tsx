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
    expect(READ * box.scale).toBeGreaterThanOrEqual(16);
    const face = cardFace(Object.keys(game.content.cards)[0]!)!, { w, h } = slotOf(box.size);
    expect(readsAt(face, w, h)).toMatchObject({ name: READ, words: READ });
    const steps = keptNameSteps(false, true, READ, true), under = steps.findIndex((s) => s.px < READ);
    expect(steps.slice(0, under).some((s) => s.wrap)).toBe(true);
    // A hand of ten or eleven draws its cards without their words, and their names are read.
    for (const s of [...l.slots(10), ...l.slots(11)]) expect([s.spine, readsAt({ ...face, text: "" }, s.w, s.h)?.name], `${s.w} by ${s.h}`).toEqual([false, READ]);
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

describe("a trophy in the Shop's machine", () => {
  // As a hatch of six holds it at 1728 by 934.
  const [w, h] = [177, 254];
  it("says every word of every trophy it sells at a size that is read, under a picture", () => {
    for (const r of Object.values(game.content.relics)) {
      if (r.rarity === "boss") continue;
      const t = { name: r.name, text: relicText({ game, combat: null }, r) };
      const s = trophyFace(t, w, h, READ);
      expect(Math.min(s.name, s.text), t.name).toBeGreaterThanOrEqual(READ);
      // The face's lines as it draws them, and its margins.
      const tall = wrap(t.name, s.name, w - 20, "display").lines * s.name * 1.15 + s.pic + wrap(t.text, s.text, w - 20).lines * s.text * 1.3;
      expect(tall, `${t.name}: ${t.text}`).toBeLessThanOrEqual(h - 24);
    }
  });
});
