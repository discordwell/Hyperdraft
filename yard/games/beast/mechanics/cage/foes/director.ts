// O5 (2026-12-22): her blows ask to be blocked whole. Until later the same day she counted every move she made, so her
// hits rose whatever he did: over 143 fights on players' boards the two hits of Stand Aside took the most, and nothing
// in a hand answered the rise.

import type { Foe } from "./foe.ts";

/** How much harder each of her hits is for each move of hers that got past his Block. */
export const HARDER = 2;

/** Her big blow, which nobody else hits beside: her own man is behind the shutters too. */
const ALONE = "Shutters Down";

export const director: Foe = {
  says: () => `Each time she gets past your Block, every hit she makes after that is ${HARDER} harder.`,
  more: [
    "Block all of her move, or take the move with a prize, and her hits stay as they are.",
    "A move that hits twice counts once.",
    "Only her own moves count, not her guard's.",
    `${ALONE} shuts her guard out too: he makes no move that turn.`,
  ],
  raises: `Each move of hers that gets past your Block adds ${HARDER}.`,
  starts: (x) => {
    if (x.move === ALONE) for (const th of x.kit.loose()) if (th.uid !== x.uid) x.port.hesitate(th.uid);
  },
  acts: (x) => void (x.me.own = { health: x.port.health() }),
  after: (x) => {
    if (x.port.health() < (x.me.own?.["health"] ?? 0)) {
      x.port.count(x.uid, HARDER);
      x.sign("harder", { thing: x.uid }, HARDER);
    }
    delete x.me.own;
  },
};
