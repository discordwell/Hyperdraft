// SCP-3092 (2026-12-24): stuffed gorillas at war, who are sorry as soon as they have really hurt somebody. A hit he does not
// block is not all loss: the gorilla walks in for it. It is the gentlest first room, and says that a blow can be a choice.

import type { Foe } from "./foe.ts";

export const gorilla: Foe = {
  about: "A toy gorilla that thinks it's at war. When a trap really hurt a doctor, it made him a card.",
  says: () => "If it takes any health off you, it's sorry and walks into the cage by itself, too late for that turn's door.",
  more: [
    "It walks in right after its move, with the Fright it has and no extra push, and its push counts at your next door.",
    "Block all of the hit, and it isn't sorry.",
    "Health you pay to hold a door is not its doing.",
  ],
  acts: (x) => void (x.me.own = { health: x.port.health() }),
  after: (x) => {
    const hurt = x.port.health() < (x.me.own?.["health"] ?? 0);
    delete x.me.own;
    if (hurt && !x.inside && x.kit.goIn(x.uid)) x.sign("sorry", { thing: x.uid });
  },
};
