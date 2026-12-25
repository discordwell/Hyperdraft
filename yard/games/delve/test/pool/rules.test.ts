// Part P-rules's tests (A3 r1): the run's rules the pool sets (synthesis 6, caps 2 and 9, B12), as content/pool/skeleton.ts
// `RUN_POOL` holds them, read on the pack. The contract seat wrote them failing (2026-12-12), but the seeds', which stand
// as built until ask A3-seeds; P-rules makes each pass in content/index.ts, content/map.ts, the course's index.ts and
// forge.ts, and wires each keepsake hook (mechanics/course/keepsakes.ts) at its point.

import { describe, expect, it } from "vitest";
import type { RngKey } from "../../../../packages/core/src/index.ts";
import { cloneState, newRun, rollCardOffer, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";

describe("P-rules: the offers as a run rolls them (LN77, B5.14-rarity-boss)", () => {
  const runOf = (n: number) => cloneState(newRun(game, { seed: seed(n), difficulty: "hard" })).run;

  it("promise 39: LN77: no offer of any fight holds a starter kind, over many rolls", () => {
    const starter = new Set<string>(game.content.starterDeck);
    for (let n = 1; n <= 40; n++)
      for (const tier of ["normal", "elite", "boss"] as const) for (const o of rollCardOffer(game, runOf(n), `offer/p-rules-${n}-${tier}` as RngKey, tier)) expect([n, tier, o.card, starter.has(o.card)]).toEqual([n, tier, o.card, false]);
  });

  it("promise 40: B5.14-rarity-boss: a boss offers rares only", () => {
    for (let n = 1; n <= 20; n++) for (const o of rollCardOffer(game, runOf(n), `offer/p-rules-boss-${n}` as RngKey, "boss")) expect([n, game.content.cards[o.card]!.rarity]).toEqual([n, "rare"]);
  });
});

