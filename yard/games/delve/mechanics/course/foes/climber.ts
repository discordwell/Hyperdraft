// The Ravine Climber (2026-12-22): it Grabs past her walls, and in a turn something of hers has hit it, it Scratches.

import type { Foe } from "./foe.ts";

export const climber: Foe = {
  says: () => "Hit it every Work, or it grabs you past your walls.",
  more: [
    "When anything of yours has hit it this Work, its Guard included, it Scratches, and your walls meet that. When nothing has, it Grabs.",
    "Cracks are no hit.",
  ],
  turns: true,
  // One hit as it climbed in owes it nothing: each of her turns starts with its arm out.
  readies: (x) => x.show("Grab"),
  landed: (x) => x.show("Scratch"),
};
