// The pages of a window wider than the design's 1440 px (game.ts `GameClient.fillsWindow`), by their rectangles and not by a
// picture. Regression (the owner's window, 1728 by 934, 2026-12-22): the game stood 1494 px wide in the middle of it, and a
// hand of five was read by hovering each card. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/wide.test.tsx

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/layout/screens.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { wordsSize } from "../reads.ts";
import { READ, readsAt } from "../skin.tsx";
import { cardFace } from "../wiki.tsx";
import type { FightLayout } from "../table.tsx";
import { layoutFrom, slotOf } from "../table.tsx";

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

  // Asked for so, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, in the hand too.
  it("draws nothing one reads smaller than 16 px of the window, a card's words at 16.6 and more", () => {
    expect(READ * box.scale).toBeGreaterThanOrEqual(16);
    const face = cardFace(Object.keys(game.content.cards)[0]!)!, { w, h } = slotOf(box.size);
    expect(wordsSize(w, h, 7) * box.scale).toBeGreaterThanOrEqual(16.6);
    expect(wordsSize(w, h, 5)).toBeGreaterThanOrEqual(wordsSize(w, h, 7) + 1);
    expect(readsAt(face, w, h)!.name).toBeGreaterThan(READ);
    // A face too small to be read there keeps the shell's own sizes.
    expect(readsAt(face, 50, 62)).toBeNull();
  });
});

