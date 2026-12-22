// Dot Pruitt has nobody hurt: the people Augie beats get up, and only the steps of a case close it.

import type { Witness } from "./witness.ts";

export const DOT: Witness = {
  name: "Dot Pruitt",
  called: "Miss Pruitt",
  face: "bust/dot",
  says: "Nobody got hurt. They all got right back up.",
  last: "See? Everybody went home.",
  deal: {
    name: "Dot Pruitt",
    face: "Anybody you beat gets up again. Only the steps close a case. They're longer, and you can spend your whole hand on them.",
    sets: { "tuning.spendLimit": 10 },
    rules: { everybodyGetsUp: { after: 2, healthBps: 5000 }, stepsAsk: 15000 },
  },
};
