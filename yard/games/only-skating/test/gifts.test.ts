// The owner, 2026-12-22: "it would be nice to be able to avoid taking them if we desire." Whatever a run comes to own, or
// loses for good, came of an answer beside which leaving it was another (players/gifts.ts walks whole runs and says so).
// Its break: a hard fight's part, a boss's (Thin Soles took 25 of her most health) and a Stash's three had no Leave.

import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import { mostHit } from "../mechanics/debt/bailiff.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { MANNER } from "../mechanics/debt/manner.ts";
import { debtPrice, priceWords } from "../mechanics/debt/price.ts";
import { KINDS } from "../mechanics/types.ts";
import { game } from "../content/index.ts";
import type { Came } from "../players/gifts.ts";
import { walk } from "../players/gifts.ts";

const RUNS = Array.from({ length: 12 }, (_, i) => 7000 + i);
const met = (g: Game): Came[] => RUNS.flatMap((n) => [...walk(n, "hard", g).came]);
const forced = (came: readonly Came[]): string[] => came.filter((c) => c.what !== "coin" && c.leaves.length === 0).map((c) => `${c.what} ${c.which} on ${c.on}, act ${c.act}`);

describe("what reaches a run", () => {
  it("could have been left, wherever it came from", { timeout: 60_000 }, () => {
    const came = met(game);
    expect(forced(came)).toEqual([]);
    // The runs stood on every page that gives something.
    const pages = new Set(came.map((c) => c.on));
    for (const page of ["card", "eliteRelic", "bossRelic", "prizeRelic (opening)", "prizeRelic", "thing", "board", "fence"]) expect([...pages], page).toContain(page);
  });
});

describe("a god's offer", () => {
  // Regression (2026-12-23, a fresh player): Act 4's Bailiff had less health than Act 3's and hit for less than half as much.
  it("weighs more in every act than in the last, however many blessings she holds", () => {
    for (const god of KINDS)
      for (const held of [0, 2, 4, 6, 7]) {
        const price = [1, 2, 3, 4].map((act) => debtPrice(game, god, act, held, []).bailiff);
        const more = (of: "hp" | "hit", act: number): boolean => price[act]![of] > price[act - 1]![of];
        for (const act of [1, 2, 3]) {
          expect(more("hp", act), `health, ${god}, ${held} held, act ${act + 1}`).toBe(true);
          // His blow has a top (2026-12-23): with many blessings held he begins at it in two acts running.
          expect(more("hit", act) || price[act]!.hit === mostHit(game, act + 1, god), `his hit, ${god}, ${held} held, act ${act + 1}`).toBe(true);
        }
      }
  });

  it("says before she takes it what his Bailiff will do to her, not in the first fight he comes to", () => {
    expect(DEBT_TUNING.manners.cut).toBeGreaterThan(1);
    for (const god of KINDS) {
      const says = priceWords(debtPrice(game, god, 1, 0, []));
      // The Carver's is the size of his hit, which the price gives as it is and says why.
      if (god === "spin") {
        expect(debtPrice(game, god, 1, 0, []).bailiff.hit).toBeGreaterThan(debtPrice(game, "grind", 1, 0, []).bailiff.hit);
        expect(says).toContain("half as hard again as another god's");
      } else expect(says).toContain(MANNER[god]);
    }
  });
});
