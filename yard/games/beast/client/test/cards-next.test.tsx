// Every card wears its picture the first time it is seen (skin/queue.ts, cards-next.ts; a first-time player, 2026-12-22:
// a reward and a card just drawn stood as bare signs for some seconds). Which cards' pictures are drawn first, and that
// one on its way back from the graphics card holds up no other; the drawing itself is looked at on the page.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cards-next.test.tsx

import { describe, expect, it } from "vitest";
import { pictureQueue } from "../skin/queue.ts";

const settled = async (): Promise<void> => { for (let k = 0; k < 50; k++) await Promise.resolve(); };

/** A queue whose pictures come back only when told, on a page with `idle` ms to spare in every moment. */
function desk(idle: number) {
  const begun: string[] = [], back = new Map<string, () => void>();
  let moments = 0, dones = 0;
  const queue = pictureQueue(
    async (card, pause) => {
      await pause();
      begun.push(card);
      await new Promise<void>((then) => back.set(card, then));
      return { url: card };
    },
    // A page that is never idle is looked at for a while and no longer, so that a test of it ends.
    async () => (++moments > 200 ? new Promise<number>(() => {}) : idle),
    () => void dones++,
  );
  return { queue, begun, back, dones: () => dones };
}

describe("which picture is drawn next", () => {
  // Regression (2026-12-22): on a page busy with a fight a picture came back after 2 to 7 s, and the next was begun only then.
  it("has several on their way back at once, and on a page never idle still draws those that come next", async () => {
    const { queue, begun } = desk(0);
    queue.soon(["a", "b", "c", "d"], ["rest"]);
    await settled();
    expect(begun).toEqual(["a", "b", "c", "d"]);
  });
});

