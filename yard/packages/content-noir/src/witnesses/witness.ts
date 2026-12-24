// Somebody who knew Augie Sloane and tells his story another way: a deal of the game (core deals.ts), told by a person.

import type { DealFile } from "@yard/core";

export type Witness = {
  readonly name: string;
  /** What Lt. Strand calls them across the table. */
  readonly called: string;
  /** The picture their face is cut from. */
  readonly face: string;
  /** What they say as they are called, and again as the run opens. */
  readonly says: string;
  /** The last word, once a run is won their way. */
  readonly last: string;
  /** The rest of it for the wiki's page: the numbers the deal's fields hold, and what they leave alone. */
  readonly exactly: string;
  /** The gift and the catch, and what they change. */
  readonly deal: DealFile;
};
