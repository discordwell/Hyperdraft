// What a Hard fight and a floor's boss pay on top of their cells, on the reward page (A4 r2, the fixer, 2026-12-20;
// LN540: a fight's gold is "more for an elite and more again for a boss"). Regression: the reward page drew what the
// cells paid and nothing else, so once a Hard fight paid its tier, the money rose by more than the page said. Since A5
// (LN540) a tier pays a range, drawn once a fight: the page says the number drawn, not the range's middle.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/tier-paid.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, caseId, cloneState, createLog, encSim, finishEncounter, goldBounds, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { PLAIN as PLAIN_USES, TROPHIES } from "../../content/relics.ts";
import { runRow } from "../../mechanics/cage/data.ts";
import { oneHandOf } from "../../mechanics/cage/one-hand.ts";
import { cagePort } from "../../mechanics/cage/port.ts";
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
  s.cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: cagePort(es, null).row(), hundred: false }];
  s.cornered = {};
  during(es);
  es.enc.outcome = "victory";
  finishEncounter(es);
  return state;
}

/** A plain fight's room that asks for no optional step, so its cells alone pay. */
const PLAIN = Object.values(game.content.cases).find((c) => c.tier === "normal" && stepOf(game, c.id) === null)!.id.replace(/^beast_/, "");

function page(state: GameState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

describe("the reward page after an act's first fight", () => {
  // Regression (a first-time player, 2026-12-22): three Lab Rats, a cell each, paid 3, and the page said "2x2 + 1x1 + 1x1
  // + 1x1 = +7" over a picture of Act 1's boss, whose cell it had added to theirs.
  it("counts the cells of that fight, and not the boss's of the act before", () => {
    const room = Object.values(game.content.cases).find((c) => c.act === 2 && c.tier === "normal" && stepOf(game, c.id) === null && oneHandOf(game, c.id) === null)!;
    const state = wonIn(room.id.replace(/^beast_/, ""), 1, (es) => {
      const map = es.run.map!;
      const row = runRow(game, { act: 1 as typeof es.run.act, map: { ...map, at: map.stops.find((x) => x.kind === LAST_STOP)!.id } });
      expect(row).toBeLessThan(cagePort(es, null).row());
      es.run.mech = { ...es.run.mech, [CAGE]: { ...(es.run.mech?.[CAGE] as object), cells: [{ heads: 2, kinds: ["beast_grey_man"], classes: ["keter"], row, hundred: false }] } };
    });
    const heads = room.waves[0]!.enemies.length;
    const o = engine.observe(state);
    expect(o.block.map((c) => c.heads)).toEqual([2, heads]);
    expect(o.paid).toMatchObject({ pay: heads * heads, cells: [{ heads, pays: heads * heads }] });
  });
});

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
    const state = wonIn(PLAIN);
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

  // Regression (2026-12-23): the page called every trophy's money the Donation Box's, so a player with the Poker Chip alone
  // read of one he did not have.
  it("with a trophy's money, by the name of the one that paid it, and by no one's where two did", () => {
    const paidWith = (...held: readonly Parameters<typeof trophyId>[0][]) => engine.observe(wonIn(PLAIN, 1, (es) => void es.run.relics.push(...held.map(trophyId)))).paid!.extra;
    expect(paidWith("poker_chip")).toMatchObject([{ name: TROPHIES.poker_chip.name, n: PLAIN_USES.poker_chip.money }]);
    expect(paidWith("poker_chip", "prize_budget")).toMatchObject([{ name: "Trophies", n: PLAIN_USES.poker_chip.money + PLAIN_USES.prize_budget.money }]);
  });

  it("with the Donation Box's money and a dare won as the room cleared, each by its name", () => {
    const state = wonIn(PLAIN, 1, (es) => {
      es.run.relics.push(trophyId("donation_box"));
      es.enc.piles.exhausted.push(es.enc.piles.hand.pop()!.uid);
      const s = es.enc.mech![CAGE] as unknown as CageState;
      s.marks = [{ kind: "door", heads: 2 }] as unknown as CageState["marks"];
      (es.enc.mech![DARE] as unknown as DareState).open = [{ bet: 2, forfeit: 5, pays: 4, card: 0, from: 0 }];
    });
    const paid = engine.observe(state).paid!;
    expect(paid.extra).toMatchObject([{ name: "Dares won", n: 4 }, { name: "Donation Box", n: 4 }]);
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

  // Regression (photographs of a whole run, 2026-12-22): a bonus taken in place of the prize money left its loss on the run
  // until the next fight, so the Stores' trophy, two stops on, stood beside "BONUS -5 = +-5".
  it("stands on the fight's own pages alone: the Stores' trophy after it says nothing of it", () => {
    const won = wonIn("barricade");
    const offer = engine.legal(engine.observe(won as BeastState)).find((l) => (l.key as string).includes("step:"))!;
    const r = engine.step(won as BeastState, offer.key);
    if (!r.ok) throw new Error(r.reason);
    const state = cloneState(r.state as GameState);
    state.run.day += 1;
    state.screen = { screen: "reward", queue: [{ choice: "prizeRelic", options: [trophyId("gift_bag"), trophyId("hard_hat")] }], later: [], followUps: [], bossClosed: false };
    const o = engine.observe(state as BeastState);
    expect([o.wonLast, o.paid]).toEqual([null, undefined]);
    const markup = page(state);
    expect(markup).toContain("The Stores");
    expect(markup).not.toContain("data-paid");
  });

  // Regression (a first-time player, 2026-12-22): Mixed Bag taken on the reward page counted the cells again, "3x3x2 +
  // Hard fight 7 = +25" beside a purse that had gained 16. Every trophy, taken after the fight is paid.
  it("as the fight paid it, whatever trophy he takes on that very page", () => {
    const won = wonIn("eyes", 1, (es) => {
      const s = es.enc.mech![CAGE] as unknown as CageState;
      s.cells = s.cells.map((c) => ({ ...c, classes: ["safe", "keter"] as const }) as (typeof s.cells)[number]);
    });
    const wrong = Object.keys(game.content.relics).flatMap((id) => {
      const state = cloneState(won);
      state.run.relics.push(id as (typeof state.run.relics)[number]);
      const paid = engine.observe(state).paid!;
      return paidAll(paid) === gained(won) && !paid.mixed ? [] : [`${id}: ${paidAll(paid)} said, ${gained(won)} gained`];
    });
    expect(wrong).toEqual([]);
  });

  // Regression (the player of whole runs, 2026-12-22, on an older build): a won dare's 10 and a bonus's 5 reached the purse
  // and stood nowhere, so the Filing Room said +4 for 19. Every room, by every way it pays, before and after its offer.
  it.each([
    ["its cells and its own pay", [], false],
    ["a dare won", [], true],
    ["the Donation Box", ["donation_box"], false],
    ["Mixed Bag", ["mixed_bag"], false],
    ["all of them", ["donation_box", "mixed_bag"], true],
  ] as const)("in every room, with %s", (_, trophies, dare) => {
    const wrong = (Object.keys(game.content.cases) as CaseId[]).flatMap((id) => {
      const won = wonIn(id.replace(/^beast_/, ""), 1, (es) => {
        for (const t of trophies) es.run.relics.push(trophyId(t));
        es.enc.piles.exhausted.push(es.enc.piles.hand.pop()!.uid);
        const s = es.enc.mech![CAGE] as unknown as CageState;
        s.cells = s.cells.map((c) => ({ ...c, classes: c.classes.map((x, i) => (i === 0 ? "keter" : x)) }));
        if (!dare) return;
        s.marks = [{ kind: "door", heads: 1 }] as unknown as CageState["marks"];
        (es.enc.mech![DARE] as unknown as DareState).open = [{ bet: 1, forfeit: 5, pays: 4, card: 0, from: 0 }];
      });
      const taken = engine.legal(engine.observe(won as BeastState)).flatMap((l) => {
        if (!(l.key as string).includes("step:")) return [];
        const r = engine.step(won as BeastState, l.key);
        return r.ok ? [r.state as GameState] : [];
      });
      return [won, ...taken].flatMap((s) => {
        // The run's last fight ends the run, on a page that sums no pay.
        if (s.screen.screen !== "reward") return [];
        const paid = engine.observe(s as BeastState).paid;
        const said = paid === undefined ? 0 : paidAll(paid);
        return said === gained(s) ? [] : [`${id}: ${said} said, ${gained(s)} gained`];
      });
    });
    expect(wrong).toEqual([]);
  });
});
