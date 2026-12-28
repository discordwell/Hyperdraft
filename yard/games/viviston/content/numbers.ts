// The numbers of the run. The lead tunes them.

import type { Numbers } from "../rules/book.ts";
import { WHOLE } from "../rules/siege.ts";

export const NUMBERS: Numbers = {
  acts: 3,
  start: { blood: 70, racks: 16, containers: 9, lights: WHOLE, arms: 5 },
  rules: { shown: 0, eat: 1, strip: 1, heal: 1, price: 0, grown: 3, feasts: 0, bothWays: 0, foeHits: 1, foeHull: 1 },
  // Act by act. On Regular the first act is the kind one, and of 100 first runs 30 to 45 are to be won there (counted, asked for so by the lead, 2026-12-26). There a ship has the numbers it has on Hard
  // in fewer cases since then, so its blows are multiplied by more.
  foeHits: { hard: [1.3, 1.3, 1.3], regular: [0.6, 1.5, 1.8] },
  // For what the people and parts of that day add in acts 2 and 3; the first act stays as it was (asked for so, 2026-12-23).
  strikes: [1, 1.2, 1.3],
  // A step more hull after the parts were set right: of 60 runs on Hard who goes by looks won 62 and who knows 90 in a hundred (2026-12-24).
  hulls: [1, 1.3, 1.3],
  mend: { hard: 0.5, regular: 0.5 },
  relights: 1,
  stops: { fight: 4, hard: 2, port: 1, quiet: 2, lifeboat: 1, graveyard: 1, signal: 3 },
  more: 1,
  extra: ["fight", "port"],
  shows: { fight: 2, hard: 3, boss: 3 },
  rareAt: { own: 0.2, beside: 0.6 },
  stolen: 0.2,
  // Since a hand stows what it took in the same turn, a run brings home 29 wrecks where it was 26: each feeds her so much less (counted, asked for so by the lead, 2026-12-27).
  eat: [5, 6, 8],
  heal: 22,
  // A way back for a run that has nearly bled out, which costs feed and a light and is not there for one that is well (asked for so, 2026-12-23).
  feed: { blood: 12, containers: 1, days: 1, upTo: 0.5 },
  weight: { common: 10, uncommon: 6, rare: 3 },
  again: 0.3,
  leans: 2,
  leaves: 2,
  // In the last act most parts off ships have grown further already, or hardly any is worth a graft there (asked for so, 2026-12-23).
  furthered: [0, 0.15, 0.7],
  lifeboat: 3,
  port: {
    deals: { part: 3, person: 1, surgery: 1, blood: 1 },
    part: { common: [1, 1], uncommon: [1, 2], rare: [2, 3] },
    commons: 1,
    grown: [0, 0.5, 1],
    furthered: 0,
    person: [2, 3],
    surgery: [1, 1],
    blood: [1, 1],
    each: 18,
    // Sending parts home for nothing was right at every dock, and no choice: each one after the first takes one container more (asked for so, 2026-12-23).
    home: 1,
  },
  graveyard: { parts: 3, salvage: 3, hands: { common: 1, uncommon: 2, rare: 4 } },
  noPerson: 2,
};
