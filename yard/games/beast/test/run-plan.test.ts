// What a run of Everybody Back In is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { oddsAlong } from "../../../packages/wiki/src/plan/odds.ts";
import { usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { freeCards } from "../mechanics/cage/bag.ts";
import { cardDataOf } from "../mechanics/cage/data.ts";
import { oneHandPays } from "../wiki/parts.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Everybody Back In" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => a.ways.find((w) => w.name === "Most hard fights")!.stops);
/** The plan as the page shows it before he opens a drawer; the cards and what they say stand apart. */
const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });

/** A minute or two on a machine that does nothing else, and past a quarter of an hour on a full one (Delve!'s twin took 1,015 s, 2026-12-23). */
const FULL = 1_800_000;

describe("the plan of a run", () => {

  // Regression (2026-12-22, a reader who planned a Hard run from the wiki alone): it stood behind a press, with no count.
  it("says in the open what a Hard fight he goes past does, with how many stand and how many one way passes", () => {
    const sum = (of: (a: (typeof plan.acts)[number]) => number): number => plan.acts.reduce((n, a) => n + of(a), 0);
    const [stand, least, most] = [sum((a) => a.holds["hard"]!.least), sum((a) => a.passes!["hard"]!.least), sum((a) => a.passes!["hard"]!.most)];
    expect(sum((a) => a.holds["hard"]!.most)).toBe(stand);
    const gives = plan.stops.find((s) => s.id === "hard")!.gives!;
    expect(gives.some((g) => g.includes("waits at the front gate"))).toBe(true);
    expect(gives).toContain(`${stand} Hard fights stand in the three acts and one way passes ${least} to ${most} of them, so at least ${stand - most} get out.`);
    // And at the last boss, where another reader looked for them the same day.
    expect(plan.stops.find((s) => s.id === "boss")!.gives).toContain(`${stand} Hard fights stand before the last boss. The ones you went past, ${stand - most} to ${stand - least} of them, wait at the front gate if you haven't met them since, and join his fight in a run where he opens his door to them.`);
  });

  // Regressions (2026-12-23), from two Hard runs planned from this page: neither knew of the 25 cards, nor what a card at work is.
  it("tells of the last boss's look into the deck in the open, and of the doors in his coat behind the press", () => {
    expect(open).toContain(`The last boss counts your deck, ${game.content.cards[game.content.hardJunk]!.name} too on Hard: for each card over ${freeCards(game)}, each of its hits lands 1 harder.`);
    const powers = Object.values(game.content.cards).filter((c) => cardDataOf(game, c)?.power === true);
    expect(powers.length).toBeGreaterThan(0);
    for (const c of powers) expect(cardTextAt({ game, combat: null }, c, 0), c.name).toMatch(/(?:^|\. )This fight, /);
    expect(plan.acts.at(-1)!.hidden!.flatMap((h) => h.lines).join(" ")).toContain('A card at work is one you played that says "This fight".');
    expect(open).not.toContain("card at work");
  });

  // Regression (the same reader): every Unknown was given a choice of cards, and these rooms' own prizes stood nowhere.
  it("gives each room one hand long its own prizes behind the press, and says in the open that they pay no cards", () => {
    const odd = plan.stops.find((s) => s.id === "odd")!;
    expect(odd.gives!.join(" ")).toMatch(/one hand long.* no other prize money or cards/);
    const shut = odd.hidden!.flatMap((h) => h.lines);
    for (const c of ONE_HAND.flat()) expect(shut).toContain(`${game.content.cases[c]!.name}: one hand long. ${oneHandPays(game, c)}`);
  });

  // Regression (2026-12-23): told by `Pool.leans` that three trophies wait for a maker of their mark, the plan drew for minutes over the odds of any trophy, on a page that works them out as it is read. Counted in draws, for a clock says nothing on a full machine: the most today is 3,805.
  it("has the odds of anything in it after a few thousand draws", () => {
    const route = usualRoute(plan);
    const over = plan.things.filter(({ id }) => {
      let draws = 0;
      const pools = new Proxy(plan.pools, {
        get: (of, pool: string) => {
          if (++draws > 20_000) throw new Error("too many draws");
          return of[pool];
        },
      });
      try {
        oddsAlong({ ...plan, pools }, route, id);
        return false;
      } catch {
        return true;
      }
    });
    expect(over.map((t) => t.id)).toEqual([]);
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, FULL);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, FULL);
});
