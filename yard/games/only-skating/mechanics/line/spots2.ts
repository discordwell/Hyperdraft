// Act 2's spots: what skating can do to each (spots.ts, spot-verbs.ts). The fights' numbers are Hard's, and Regular's
// where the foes' health sets them.

import type { SpotRow } from "./spot-verbs.ts";
import { isHard, walkOff } from "./spot-verbs.ts";

/** The Flyover's gap: from one lip to the other, by what a landing deals. */
const GAP = { hard: [90, 120], regular: [60, 80] } as const;
const gap = (hard: boolean): readonly [number, number] => (hard ? GAP.hard : GAP.regular);

export const SPOTS2: Readonly<Record<string, SpotRow>> = {
  "a2-trench": {
    says: "Ride on two turns running and you're away: the fight is over.",
    map: "Ride on two turns running: it's over, with a second card.",
    rule: "Ride on two turns running with a line up, and the fight is over before they act. Nobody else comes.",
    name: "Out of the far end",
    thing: "daylight",
    pays: [{ pays: "card" }],
    allFight: true,
    does: ({ s }, end) => (end.t === "ride" && s.cards.length > 0 && s.ridden > 0 ? { n: 2, says: "You're away: the fight is over." } : null),
    did: ({ es }) => walkOff(es),
    at: ({ s }) => (s.ridden > 0 ? 0.5 : 0),
    note: ({ s }) => (s.ridden > 0 ? "one more ride" : null),
    worth: ({ s }) => (s.ridden > 0 ? 0.5 : 0),
  },
  "a2-pots": {
    says: "Land on the pots: half on each of them, and nobody else comes.",
    map: "Land on the pots: half on each, nobody else comes, a tip.",
    rule: "Land on the pots until one of them falls: each of them takes half the landing, and nobody else comes.",
    name: "Over go the pots",
    thing: "pots",
    pays: [{ pays: "fewer", n: 1 }, { pays: "tip" }],
    target: { name: "the pots", share: 1 / 2 },
    does: (_, end) => (end.t === "thing" ? { n: end.landing.deals, says: "Over go the pots: nobody else comes." } : null),
  },
  "a2-gap": {
    says: (h) => `Land for ${gap(h)[0]} to ${gap(h)[1]} and you're over the gap. More is too far.`,
    map: (h) => `Land for ${gap(h)[0]} to ${gap(h)[1]}: 30 coin, two fewer.`,
    rule: (h) => `Land for ${gap(h)[0]} to ${gap(h)[1]} in all, until one of them falls: 30 coin at once, and the two still to come stay on their side.`,
    name: "Over the gap",
    thing: "gap",
    pays: [{ pays: "coin", n: 30 }, { pays: "fewer", n: 2 }],
    does: ({ es }, end) => {
      const [from, to] = gap(isHard(es));
      return end.t === "land" && end.landing.deals >= from && end.landing.deals <= to ? { n: end.landing.deals, says: "Over the gap: nobody else comes." } : null;
    },
  },
};
