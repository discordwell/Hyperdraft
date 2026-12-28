// SCP-3586 (2026-12-24): a gull out of which gulls come. In the cage it answers every card with one more of itself, each a
// head for the prize money and a push at the bars, so with it in there he counts the cards he still plays.

import type { Foe } from "./foe.ts";

/** How many more come out of it in a fight: four with itself. */
export const BROOD = 3;

export const gull: Foe = {
  about: "The worse its meal, the more gulls come out of it. Its cell is built for five atmospheres.",
  // Regression (a player, 2026-12-28): with no limit in it he counted on six of them.
  says: () => `In the cage, every card you play brings one more gull, ${BROOD} at most.`,
  spent: "It came out of the other gull. It's a plain gull, and brings nobody.",
  more: [
    `The card that runs it in brings none. Each card after that brings one, straight into the cage, ${BROOD} in a fight at most.`,
    "Those that come are plain gulls: they push as hard as it does and count as one each, and bring nobody.",
    "The first one has a tag round its ankle.",
  ],
  // The one with the tag was here first.
  enters: (x) => {
    if (x.port.things().some((th) => th.uid < x.uid && th.enemy === x.th.enemy)) x.me.spent = true;
  },
  done: (x, { card, in: was }) => {
    const brought = x.me.brought ?? 0;
    if (card === null || x.me.spent === true || !x.inside || !was.includes(x.uid) || brought >= BROOD) return;
    x.me.brought = brought + 1;
    const uid = x.port.bring(x.th.enemy);
    x.sign("brings", { thing: uid });
    x.kit.goIn(uid);
  },
};
