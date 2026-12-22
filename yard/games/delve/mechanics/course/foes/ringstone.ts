// The Standing Stones (2026-12-22): a hit that leaves one of them standing sends it to the back of the ring at once, so
// the next hit in front meets the next Stone. Hits spread round the ring fell none; the order they fall in is the answer.

import { moveEnemy } from "../../../../../packages/core/src/index.ts";
import type { Foe } from "./foe.ts";

export const ringstone: Foe = {
  says: () => "A stone you strike goes to the back of the ring. The next one faces you.",
  more: [
    "It goes as the hit lands, so a card that hits twice hits two of them. A hit that only takes its Guard sends it too, and so does one from a thing that stands on your course.",
    "One hit on every foe moves none of them. Cracks are no hit, and what you strike back with in the foes' turn moves none.",
    "A hit on the farthest foe finds the Stone at the back, and it stays there. So a hit in front and then one at the back land on the same Stone.",
    "Only the ring turns: any other foe in the line keeps its place.",
  ],
  landed: ({ es, c, foe, me, sign }, hit) => {
    if (hit.sweeps === true) return;
    const back = es.enc.enemies.findLastIndex((e) => c.foes?.[e.uid]?.ask === me.ask);
    if (es.enc.enemies[back]?.uid === foe) return;
    sign("rounds", { foe });
    moveEnemy(es, foe as (typeof es.enc.enemies)[number]["uid"], back);
  },
};
