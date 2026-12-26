// Somebody who knew Augie Sloane and tells his story another way: a deal of the game (core deals.ts), told by a person.

import type { DealFile } from "@yard/core";

export type Witness = {
  readonly name: string;
  /** What Lt. Strand calls them across the table. */
  readonly called: string;
  /** The picture their face is cut from. */
  readonly face: string;
  /**
   * Where it changes what one does with the cards in one's hand: that, in one sentence, from the deal's own numbers. The
   * run's first fight says it before the first card, as a fight says its odd rule (client encounter/Says.tsx).
   */
  readonly first?: string;
  /** The rest of it for the wiki's page: the numbers the deal's fields hold, and what they leave alone. */
  readonly exactly: string;
  /** The gift and the catch, and what they change. */
  readonly deal: DealFile;
};
