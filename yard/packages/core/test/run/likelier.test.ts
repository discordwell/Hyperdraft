// How likely a relic, or a card of a shop, is for the run as it stands (Mechanic.likelier; pelagic, 2026-12-23: nobody ever
// met both halves of a pair, for the second was one of forty).

import { describe, expect, it } from "vitest";
import type { Game, Mechanic, RunState } from "../../src/index.ts";
import { newRun, seed } from "../../src/index.ts";
import { rollFenceStock } from "../../src/run/fence.ts";
import { rollRelics } from "../../src/run/rewards.ts";
import { rngKeys } from "../../src/rng-keys.ts";
import type { RelicId } from "../../src/ids.ts";
import { noir } from "../../../content-noir/src/index.ts";

const plain = noir as unknown as Game;
const leaning = (likelier: Mechanic["likelier"]): Game => ({ ...plain, rules: { ...plain.rules, mechanics: { ...plain.rules.mechanics, defining: { ...plain.rules.mechanics.defining, likelier } } } }) as Game;
const runOf = (g: Game, n: number): RunState => newRun(g, { seed: seed(n), difficulty: "regular" }).run;
const relics = Object.keys(plain.content.relics) as RelicId[];

describe("a thing made likelier for this run", () => {
  it("comes that many times as often, a relic anywhere and a card on a shop's shelf", () => {
    const half = relics[3]!, shelf = rollFenceStock(plain, runOf(plain, 1)).cards[0]!.offer.card;
    const met = (g: Game) => {
      let relic = 0, card = 0;
      for (let n = 1; n <= 600; n++) {
        const run = runOf(g, n);
        if (rollRelics(g, run, rngKeys.bossRelics(1), relics.slice(0, 20), 1, 0)[0] === half) relic++;
        if (rollFenceStock(g, run).cards.some((c) => c.offer.card === shelf)) card++;
      }
      return { relic, card };
    };
    const even = met(plain), lean = met(leaning((_g, _run, thing) => (thing === half || thing === shelf ? 5 : 1)));
    // One of twenty is drawn once in twenty; at five times that, 5 in 24.
    expect(even.relic / 600).toBeCloseTo(1 / 20, 1);
    expect(lean.relic / 600).toBeCloseTo(5 / 24, 1);
    expect(lean.card).toBeGreaterThan(even.card * 1.5);
  });

  it("changes no draw where every weight is 1", () => {
    const g = leaning(() => 1);
    for (let n = 1; n <= 40; n++) expect(rollFenceStock(g, runOf(g, n))).toEqual(rollFenceStock(plain, runOf(plain, n)));
  });
});
