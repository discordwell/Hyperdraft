// What a run of Everybody Back In is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held, rolls } from "../../../packages/wiki/src/plan/held.ts";
import { oddsAlong } from "../../../packages/wiki/src/plan/odds.ts";
import { planFaults, usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { freeCards } from "../mechanics/cage/bag.ts";
import { cardDataOf } from "../mechanics/cage/data.ts";
import { waiting } from "../wiki/pack.ts";
import { oneHandPays } from "../wiki/parts.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Everybody Back In" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => a.ways.find((w) => w.name === "Most hard fights")!.stops);
/** The plan as the page shows it before he opens a drawer; the cards and what they say stand apart. */
const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });

/** A minute or two on a machine that does nothing else, and over five on a full one. */
const FULL = 900_000;

describe("the plan of a run", () => {
  it("can be drawn, and leaves out no card and no trophy", () => {
    expect(planFaults(plan)).toEqual([]);
    expect(unplanned(source, plan)).toEqual([]);
  });

  it("keeps who waits behind an Unknown, the last act's own rooms, its boss and the boss's second form shut", () => {
    const shut = [...plan.acts.flatMap((a) => a.hidden!.filter((h) => h.title === "What stands behind Unknown")), ...plan.acts.at(-1)!.hidden!.filter((h) => h.title !== "What the last boss does")].flatMap((h) => h.lines);
    expect(shut).toContain("The Front Gate");
    for (const name of [...shut, "Doorman"]) expect(open).not.toContain(name);
  });

  // Regression (2026-12-22, a reader who planned a Hard run from the wiki alone): it stood behind a press, with no count.
  it("says in the open what a Hard fight he goes past does, with how many stand and how many one way passes", () => {
    const sum = (of: (a: (typeof plan.acts)[number]) => number): number => plan.acts.reduce((n, a) => n + of(a), 0);
    const [stand, least, most] = [sum((a) => a.holds["hard"]!.least), sum((a) => a.passes!["hard"]!.least), sum((a) => a.passes!["hard"]!.most)];
    expect(sum((a) => a.holds["hard"]!.most)).toBe(stand);
    const gives = plan.stops.find((s) => s.id === "hard")!.gives!;
    expect(gives.some((g) => g.includes("goes on ahead to the front gate"))).toBe(true);
    expect(gives).toContain(`${stand} Hard fights stand in the three acts and one way passes ${least} to ${most} of them, so at least ${stand - most} go on ahead.`);
    // And at the last boss, where another reader looked for them the same day.
    expect(plan.stops.find((s) => s.id === "boss")!.gives).toContain(`${stand} Hard fights stand before the last boss. The ones you went past, ${stand - most} to ${stand - least} of them, wait at the front gate and join his fight.`);
  });

  // Regressions (2026-12-23), from two Hard runs planned from this page: neither knew of the 25 cards, nor what a card at work is.
  it("tells of the last boss's look into the deck in the open, and of his keys behind the press", () => {
    expect(open).toContain(`The last boss counts your deck, ${game.content.cards[game.content.hardJunk]!.name} too on Hard: for each card over ${freeCards(game)}, each of its hits lands 1 harder.`);
    const powers = Object.values(game.content.cards).filter((c) => cardDataOf(game, c)?.power === true);
    expect(powers.length).toBeGreaterThan(0);
    for (const c of powers) expect(cardTextAt({ game, combat: null }, c, 0), c.name).toMatch(/^This fight, /);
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

  // Regression (2026-12-22): every Unknown was counted as a fight that shows its cards, and most are one hand long and show none.
  it("counts a page of cards at an Unknown as often as the maps have a fight there, and deals none in a room one hand long", () => {
    const hand = new Set(ONE_HAND.flat().map((c) => game.content.cases[c]!.name));
    const cards = plan.stops.find((s) => s.id === "odd")!.offers!.filter((o) => o.draws.some((d) => d.pool === "cards"));
    const at = (act: number): number => cards.find((o) => o.acts === undefined || o.acts.includes(act))!.chance!;
    // The list behind the press says the same. In Acts 2 and 3 more are fights: a run whose last Unknown was one hand long is owed no such room as the act opens.
    // Regression (2026-12-22): the list read each act as a run's first, 25 and 21 fights in 100 there.
    const fights = (act: number): number => plan.acts[act - 1]!.hidden!.find((h) => h.title === "What stands behind Unknown")!.who!.filter((w) => !hand.has(w.name)).reduce((n, w) => n + w.chance, 0);
    for (const act of [1, 2, 3]) expect(Math.abs(at(act) - fights(act)), `Act ${act}`).toBeLessThan(0.08);
    for (const act of [2, 3]) expect(at(act)).toBeGreaterThan(at(1));
    // A run's first Unknown is always one hand long (content/map.ts `PLAN.some`, `apart`).
    const [first, ...rest] = usualRoute(plan);
    const stop = first!.indexOf("odd");
    const pick = rolls(1);
    for (let run = 0; run < 12; run++) {
      const dealt = deal(run, [first!, ...rest], (n) => Math.floor(pick() * n));
      expect(dealt[1 + stop]!.free).toEqual([]);
      expect(dealt[1]!.free.length).toBeGreaterThan(0);
    }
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

  it("says that it counts a trophy that waits for its maker as if he had one", () => {
    for (const { name } of waiting) expect(own.taken).toContain(name);
    expect(plan.pools).toEqual(corePlan(source, {}).pools);
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, FULL);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, FULL);
});
