// Act 3's slow test (`pnpm game:soak`): what three of its fights cost the same four decks under the searching player, 24
// whole fights. The act's rules are in act3.test.ts.

import { describe, expect, it } from "vitest";
import { relicId } from "../../../packages/core/src/index.ts";
import { encounterState, makeBot, playFight } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { act3FightId } from "../content/act3/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";

/**
 * Four decks the reference player (T2 on the fitted run policy) brought into act three, at its first fight, on Hard dev
 * seeds 1000003, 1000005, 1000011 and 1000017: each card as `kind:tier`, `xN` for N copies, and the relics it held.
 */
const ACT3_DECKS: readonly (readonly [string, string])[] = [
  ["brace:1x3 chisel:2 drive:1 edgeonedge:1 fold:1 gatepost:1 getbehind:1 glowworm:1 hatchet:1 kit:1 mattock:3 pick:2x3 rubble:0 tailings:1 turf:1 wall:1x2 wall:2", "vest echostone bellows heavyhammer"],
  ["adze:1 auger:1 brace:1x3 chisel:2 featherplug:1x2 findgrain:1 fold:2 hail:1 landslide:1 mattock:3 pick:2 pick:3 prop:1 rubble:0x5 swing:1 tailings:1 turf:1 wall:2", "coldchisel felt heavypack heavyhammer"],
  ["aside:1 brace:1x3 breakguard:1 cavein:1 chisel:3 doubleshift:1x2 fold:2 hail:2 hatchet:1 hone:1 mattock:3 pick:3x3 prop:1 rubble:0 wall:3x2 weakspot:1 wedge:2", "masongloves pocketmirror masonplumb cloth feltboots heavypack"],
  ["brace:1x3 cairn:2 capstone:1 chisel:3 fold:1x2 gap:1 hone:1 hurdle:1 lamp:1 mattock:3 pick:3x3 prop:1x2 rubble:0x6 spit:1 wall:1x2 wall:3", "crackedbell heavypack saddle toll masonplumb"],
];

/** A deck written as ACT3_DECKS writes one. */
const deckOf = (cards: string) =>
  cards.split(" ").flatMap((c) => {
    const [kind, rest] = c.split(":") as [KindKey, string];
    const [tier, copies] = rest.split("x").map(Number) as [number, number | undefined];
    return Array.from({ length: copies ?? 1 }, () => ({ card: kindId(kind), upgraded: tier >= 1, tier }));
  });

/** The health T2 loses at a fight of the act from each of the four decks at 70, on run seeds 1 and 2, all told; a loss is all 70. */
function lostAt(n: number): number {
  const bot = makeBot(game, { bot: "t2" });
  let lost = 0;
  for (const [cards, relics] of ACT3_DECKS)
    for (const runSeed of [1, 2]) {
      const start = encounterState(game, { caseId: act3FightId(n), difficulty: "hard", soured: false, deck: deckOf(cards), relics: relics.split(" ").map((r) => relicId(`delve_${r}`)), flags: [], hp: 70 }, runSeed);
      const r = playFight(game, start, bot);
      lost += r.hpStart - r.hpEnd;
    }
  return lost;
}

describe("act three: a cold open costs less than the act's harder fights (L7)", () => {
  // Lamp-eaters is an ordinary fight a run may meet first, straight after the act's heal. Its two Lamp-eaters stand
  // together, whole, and each strikes half as hard as one alone (mechanics/course/foes/hungry.ts). From these decks they
  // take 220 health in all, against 124 at the Lamp-thief and 183 at the Shield-bearer (2026-12-22), so this is red:
  // at full strength together they took 457, and one after the other 124. The number is advice; how the fight stands is
  // not tuned to it.
  it("from the same decks, T2 loses less health at Lamp-eaters than at the Lamp-thief or at the Shield-bearer", () => {
    const [eaters, thief, bearer] = [17, 306, 19].map(lostAt) as [number, number, number];
    expect(eaters, `Lamp-eaters ${eaters}, the Lamp-thief ${thief}, the Shield-bearer ${bearer}`).toBeLessThan(Math.min(thief, bearer));
  });
});
