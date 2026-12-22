// What a Hard fight and a floor's boss pay on top of their cells, on the reward page (A4 r2, the fixer, 2026-12-20;
// LN540: a fight's gold is "more for an elite and more again for a boss"). Regression: the reward page drew what the
// cells paid and nothing else, so once a Hard fight paid its tier, the money rose by more than the page said. Since A5
// (LN540) a tier pays a range, drawn once a fight: the page says the number drawn, not the range's middle.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/tier-paid.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, finishEncounter, goldBounds, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { paidLine, paidTitle } from "../views.tsx";

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);

/**
 * The room's fight on a run's plan, won with every thing it holds behind one door: its reward page follows. Keyed as the
 * plan keys it (run/map.ts `travel`): an act's boss by its case alone, any other fight by the act and the day.
 */
function wonIn(key: string, day = 1): GameState {
  const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASE("lockers"));
  state.run.act = game.content.cases[CASE(key)]!.act;
  state.run.day = day;
  const boss = game.content.cases[CASE(key)]!.tier === "boss";
  startEncounter({ game, state, log: createLog(false) }, { caseId: CASE(key), soured: false, street: boss ? null : { act: state.run.act, day } });
  const es = encSim({ game, state, log: createLog(false) });
  const s = es.enc.mech![CAGE] as unknown as CageState;
  const kinds = es.enc.enemies.map((e) => e.enemy as string);
  s.cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }];
  s.cornered = {};
  es.enc.outcome = "victory";
  finishEncounter(es);
  return state;
}

function page(state: GameState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

describe("the reward page after a Hard fight", () => {
  it("draws what the Hard fight paid on top of its cells, and its hover says both", () => {
    const state = wonIn("eyes");
    const paid = engine.observe(state).paid!;
    const { min, max } = goldBounds(game.content.economy.gold.elite);
    expect(paid.tier).toMatchObject({ of: "elite", lo: min, hi: max });
    expect(paid.pay + paid.tier!.n).toBe(state.run.gold - game.content.economy.startGold);
    const markup = page(state);
    expect(markup).toContain('data-paid-tier="elite"');
    expect(markup).toContain(`data-value-of="${VALUE.paidTier}">${paid.tier!.n}<`);
    expect(paidTitle(paid)).toBe(`${paid.pay + paid.tier!.n} prize money: ${paid.pay} for your cells and ${paid.tier!.n} for the Hard fight`);
    expect(paidLine(paid)).toContain(`A Hard fight pays ${min} to ${max} more, and this one paid ${paid.tier!.n}.`);
  });

  // Regression (A5, LN540): the page said the range's middle, so a Hard fight that drew 7 said 6.
  it("says the number the fight drew from the range, which is what the money rose by", () => {
    const drawn = Array.from({ length: 12 }, (_, i) => {
      const state = wonIn("eyes", i + 1);
      const paid = engine.observe(state).paid!;
      expect(paid.pay + paid.tier!.n, `day ${i + 1}`).toBe(state.run.gold - game.content.economy.startGold);
      return paid.tier!.n;
    });
    expect(new Set(drawn).size).toBeGreaterThan(1);
  });
});

describe("the reward page after a floor's boss", () => {
  it("draws what the boss paid on top of its cells", () => {
    const state = wonIn("boss");
    const paid = engine.observe(state).paid!;
    expect(paid.tier).toMatchObject({ of: "boss", lo: goldBounds(game.content.economy.gold.boss).min, hi: goldBounds(game.content.economy.gold.boss).max });
    expect(paid.pay + paid.tier!.n).toBe(state.run.gold - game.content.economy.startGold);
  });
});

describe("the reward page after a plain fight", () => {
  it("draws the cells' pay alone", () => {
    const state = wonIn("guards");
    const paid = engine.observe(state).paid!;
    expect(paid.tier).toBeUndefined();
    expect(paid.pay).toBe(state.run.gold - game.content.economy.startGold);
    expect(page(state)).not.toContain("data-paid-tier");
  });
});
