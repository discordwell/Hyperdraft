// SCP-173 and SCP-096 (2026-12-22): what each is known for. The cage's own `aimAt` does it, from their data (content
// `still`, `shy`; rules.ts), and here it is said as every other thing's rule is: on the hover, in the text game, on the page.

import type { Foe } from "./foe.ts";

const NO_LOOK = "A card's Loud alone is not a look.";

export const scp173: Foe = {
  says: () => "It can't move while you look at it: aim a card at it, and it loses its next move.",
  more: [NO_LOOK, "A second look the same turn takes nothing more."],
};

export const scp096: Foe = {
  says: () => "It can't bear to be seen: each card you aim at it makes its hits 2 harder.",
  more: [NO_LOOK, "A card that hits it more than once looks at it once for each hit."],
};
