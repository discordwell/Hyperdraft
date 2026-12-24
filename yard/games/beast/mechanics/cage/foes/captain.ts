// Fox Captain (2026-12-24, as asked for: "more like MTF task force"): the squad pushes for him, so he is worth least in the
// cage alone and dearest in a full one. It is this game's own gamble in one man: with two others in there he pushes 6, and
// the three pay 9. Alone he pushes 2 and pays 1.

import type { Foe } from "./foe.ts";

/** What everyone in the cage with him adds to his push. */
export const EACH = 2;

export const captain: Foe = {
  says: () => `In the cage he pushes ${EACH} harder for everyone in there with him.`,
  more: [
    "Everyone counts, soldier or not, another Fox Captain too.",
    `He pushes so from the moment he is in there, whoever ran in first. When one of them gets out, he pushes ${EACH} less.`,
    "Loose, he pushes nothing, as anyone loose does.",
  ],
  pushes: ({ s, uid, inside }) => (inside ? EACH * s.inCage.filter((u) => u !== uid).length : 0),
};
