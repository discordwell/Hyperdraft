// The pool's contract (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): the skeleton against the
// decided pool and the plan, the registry whole, the split with no shared path, and the pack against the skeleton. The
// tests that read the pack fail by design until the parts have written it; each says what is left. The contract's
// file: no part writes it.

import { describe, expect, it } from "vitest";
import { kindId } from "../../mechanics/cage/cards.ts";
import { ROUTES } from "../../mechanics/types.ts";
import { game } from "../../content/index.ts";
import { CARDS } from "../../content/pool/skeleton.ts";

const cardKeys = Object.keys(CARDS) as (keyof typeof CARDS)[];
const count = <T>(xs: readonly T[], f: (x: T) => boolean): number => xs.filter(f).length;

describe("the skeleton: the decided pool as typed entries (A3 r1 synthesis 5 to 7, the fixer's amendments)", () => {

  // 2026-12-24: easy cards of its own for each way, whatever leaves the pool.
  it("offers each way at least three commons", () => {
    const offered = cardKeys.filter((k) => game.content.cards[kindId(k)]!.rarity === "common" && !game.content.notOffered!.includes(kindId(k)));
    expect(([...ROUTES, "marks", "dare"] as const).filter((way) => count(offered, (k) => CARDS[k].group === way) < 3)).toEqual([]);
  });
});
