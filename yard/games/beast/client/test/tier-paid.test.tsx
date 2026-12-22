// What a Hard fight and a floor's boss pay on top of their cells, on the reward page (A4 r2, the fixer, 2026-12-20;
// LN540: a fight's gold is "more for an elite and more again for a boss"). Regression: the reward page drew what the
// cells paid and nothing else, so once a Hard fight paid its tier, the money rose by more than the page said. Since A5
// (LN540) a tier pays a range, drawn once a fight: the page says the number drawn, not the range's middle.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/tier-paid.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, finishEncounter, goldBounds, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { stepOf } from "../../mechanics/cage/steps.ts";
import type { CageState, DareState } from "../../mechanics/types.ts";
import { CAGE, DARE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { paidAll, paidLine, paidTitle } from "../views.tsx";

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);

/**
 * The room's fight on a run's plan, won with every thing it holds behind one door: its reward page follows. Keyed as the
 * plan keys it (run/map.ts `travel`): an act's boss by its case alone, any other fight by the act and the day.
 */
function wonIn(key: string, day = 1, during: (es: EncSim) => void = () => {}): GameState {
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
  during(es);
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

// Regression (the first player, shot 0087, 2026-12-22): the line said "= +3" while the purse went from 23 to 31. What a
// room's bonus, a trophy or a won dare paid stood nowhere, so the line did not add up to what the purse gained.
describe("the reward page's sum is what the purse gained", () => {
  const gained = (state: GameState): number => state.run.gold - game.content.economy.startGold;
  const total = (markup: string, n: number): boolean => markup.includes(`data-value-of="${VALUE.paidAll}">${n}<`);

  it("with the room's bonus, by its name", () => {
    const state = wonIn("laundry");
    const paid = engine.observe(state).paid!;
    const bonus = stepOf(game, CASE("laundry"))!.name;
    expect(gained(state)).toBeGreaterThan(paid.pay);
    expect(paidAll(paid)).toBe(gained(state));
    const markup = page(state);
    expect(markup).toContain(bonus);
    expect(total(markup, gained(state))).toBe(true);
    expect(paidTitle(paid)).toBe(`${gained(state)} prize money: ${paid.pay} for your cells and ${gained(state) - paid.pay} for ${bonus}`);
  });

  it("with the Donation Box's money and a dare won as the room cleared, each by its name", () => {
    const state = wonIn("guards", 1, (es) => {
      es.run.relics.push(trophyId("donation_box"));
      es.enc.piles.exhausted.push(es.enc.piles.hand.pop()!.uid);
      const s = es.enc.mech![CAGE] as unknown as CageState;
      s.marks = [{ kind: "door", heads: 2 }] as unknown as CageState["marks"];
      (es.enc.mech![DARE] as unknown as DareState).open = [{ bet: 2, forfeit: 5, pays: 4, card: 0, from: 0 }];
    });
    const paid = engine.observe(state).paid!;
    expect(paid.extra).toEqual([{ name: "Dares won", n: 4 }, { name: "Donation Box", n: 2 }]);
    expect(paidAll(paid)).toBe(gained(state));
    const markup = page(state);
    for (const x of paid.extra!) expect(markup).toContain(x.name);
    expect(total(markup, gained(state))).toBe(true);
  });

  it("with a bonus taken in place of the prize money, less what was given up for it", () => {
    const won = wonIn("barricade");
    const before = engine.observe(won).paid!;
    expect(paidAll(before)).toBe(gained(won));
    const offer = engine.legal(engine.observe(won as BeastState)).find((l) => (l.key as string).includes("step:"))!;
    const r = engine.step(won as BeastState, offer.key);
    if (!r.ok) throw new Error(r.reason);
    const paid = engine.observe(r.state).paid!;
    expect(gained(r.state)).toBeLessThan(gained(won));
    expect(paidAll(paid)).toBe(gained(r.state));
    expect(total(page(r.state), gained(r.state))).toBe(true);
  });
});
