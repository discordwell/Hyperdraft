// The Mason (2026-12-22): before his blow, everything standing on the course moves one block right at once, and what
// would leave it is thrown down.

import type { Foe } from "./foe.ts";

export const maren: Foe = {
  says: () => "Each turn everything standing on your course moves one block right. What is on the last block falls off.",
  more: [
    "It all moves at once, before his blow, whether or not things touch. What lies flat moves too, and a wall keeps its health.",
    "What has fallen off is thrown down like anything else. Things beside the course do not move, and a card that leaves its block after the Work is gone before he pushes.",
    "When he loses his move, nothing moves.",
  ],
  acts: (x) => {
    // From the right, so a thing moves into the block the one before it has left.
    for (const thing of x.c.built.filter((b) => b.at >= 0).sort((a, b) => b.at - a.at)) {
      if (thing.at + thing.width >= x.c.len) x.throwDown(thing.uid);
      else {
        x.sign("pushes", { card: thing.uid });
        thing.at++;
      }
    }
  },
  works: ({ c }, thing) => c.len - thing.at - thing.width + 1,
};
