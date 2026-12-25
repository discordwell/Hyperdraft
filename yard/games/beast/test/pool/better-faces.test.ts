// The better faces (2026-12-22, the cards round; LN731 to LN735). The owner: "sometimes causing more noise is an upgrade.
// And sometimes causing less noise is an upgrade." So a card is as loud on its better face as on its plain one, and a
// better face keeps the plain one and changes what multiplies. The noise rule is held over every card of the pack; then
// each face the round changed by number is played in a fight at both tiers, from one opening, and the board is read.

import { describe, expect, it } from "vitest";
import type { Kind, KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS } from "../../mechanics/cage/cards.ts";
import { key } from "../../mechanics/types.ts";

// ---- the noise rule --------------------------------------------------------------------------------------------------

/** The cards that are their noise, or multiply it: the only ones whose better face may be louder. */
const LOUDER: readonly KindKey[] = ["lights_out", "mic_drop"];
const all = Object.entries(KINDS) as unknown as readonly (readonly [KindKey, Kind])[];
const sameActs = (k: Kind): boolean => JSON.stringify(k.base.ops) === JSON.stringify(k.upgraded.ops);

/** The cards that break the rule, each as "key: plain Loud/better Loud". */
const noiseFaults = (cards: readonly (readonly [KindKey, Kind])[]): string[] =>
  cards
    .filter(([key, k]) => k.upgraded.loud < k.base.loud || (k.upgraded.loud > k.base.loud && !LOUDER.includes(key)))
    .map(([key, k]) => `${key}: Loud ${k.base.loud}/${k.upgraded.loud}`);

describe("a card is as loud on its better face as on its plain one", () => {
  it("no better face is quieter, and only the cards that are their noise are louder", () => {
    expect(noiseFaults(all)).toEqual([]);
  });

  it("no better face is its plain face over again", () => {
    expect(all.filter(([, k]) => sameActs(k) && k.base.loud === k.upgraded.loud).map(([key]) => key)).toEqual([]);
  });
});

// ---- each face played ------------------------------------------------------------------------------------------------

