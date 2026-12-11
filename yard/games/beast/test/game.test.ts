// The whole game: the probe pack with its two modules, through the engine and the sim's players (T4 unit pack). Tier
// 0's invariants on every step of each of the eight fights, by the random and greedy policies, and its event fold as a
// fight starts on the plan; the greedy and searching players finishing each of the eight; and the gate's check,
// `mechanic.contract`, clean on the pack (its faults and its probe) and failing its plants.

import { describe, expect, it } from "vitest";
import type { GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { cloneState, foldEvents, intentHidden, legalAction, legalActions, newRun, observe, projectView, seed, statusTableOf, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, playEncounter, publicModel, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import check from "../../../harness/checks/mechanic/contract.check.ts";
import plant from "../../../harness/plants/mechanic/risk-writes-defining.plant.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { FIGHT_KEYS, fightId, thingId } from "../content/keys.ts";
import type { FightKey } from "../content/keys.ts";
import { STARTER, kindId } from "../mechanics/pen/cards.ts";
import type { PenState } from "../mechanics/types.ts";
import { inHand, play, read } from "./helpers/pen-fixture.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const DECK = STARTER.map((k) => ({ card: kindId(k), upgraded: false }));
const DEV = seedsOf("dev", 40);

function fight(f: FightKey, runSeed = DEV[0]!): GameState {
  return encounterState(game, { caseId: fightId(f), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: 70 }, runSeed);
}

describe("Tier 0 on the probe pack", () => {
  for (const [name, policy] of [["random", randomPolicy], ["greedy", greedyPolicy]] as const)
    it(`${name}: every step of each of the eight fights holds Tier 0's invariants, deep`, () => {
      for (const f of FIGHT_KEYS) {
        const r = playEncounter(game, fight(f), rand(DEV[1]!), { cap: 2000, deep: true, policy });
        expect([f, r.outcome]).not.toEqual([f, "capped"]);
      }
    });
});

// Regression (found by this unit's soak: "events do not add up after upgrade:11", t2 on run seed 2): the pen's opening
// (the first hand's quiet Block card, 2.2) swapped the last card of the first hand with a quiet Block card below it, so the card it put back sat
// deep in the draw pile where the shuffle's event says it is next. Tier 0's fold then read a draw pile in another order
// than the fight's. An opening may order the pile (core mechanic.ts `initEncMech`), and what the events say must be
// what is there: moving the Block card up keeps the order below the hand. Five of 136 fight starts on row 1's stops of
// the first forty dev seeds broke it.
describe("Tier 0's event fold as a fight starts on the Site's plan", () => {
  it("each fight entered from the plan's second row folds from its events to the state it starts in, the opening's order included", () => {
    const broken: string[] = [];
    let fights = 0;
    for (const sd of DEV) {
      const board = cloneState(newRun(game, { seed: seed(sd), difficulty: "regular" }));
      const map = board.run.map!;
      map.at = map.stops.find((s) => s.row === 0)!.id;
      board.screen = { screen: "board" };
      board.run.day = 2;
      for (const l of legalActions(game, board).filter((x) => x.action.t === "travel")) {
        const r = step(game, board, l.action, { events: true });
        if (!r.ok || r.state.screen.screen !== "encounter") continue;
        fights++;
        if (JSON.stringify(foldEvents(projectView(board), r.events, statusTableOf(game))) !== JSON.stringify(projectView(r.state))) broken.push(`seed ${sd} ${l.key}`);
      }
    }
    expect(fights).toBeGreaterThan(100);
    expect(broken).toEqual([]);
  });
});

// Regression (the map and forks units' finding, joined by the integrator, 2026-12-10): the map writes a room's hiders on
// its case (`mech.pen.hides`), and the pen read only a thing's own data, so nothing in the pack hid and fork hidden
// measured fights with no hider. The pen now reads both (pen/data.ts `hidersIn`).
describe("promise 14 on the probe pack", () => {
  it("promise 14: the coat rack's chair, a hider by its case's list, hides its intent until a card is aimed at it", () => {
    const deck = Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false }));
    const s0 = encounterState(game, { caseId: pieceCaseId({ key: "coat_rack" }), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, DEV[0]!);
    const chair = read(s0, game).enc.enemies.find((e) => e.enemy === thingId("chair"))!.uid;
    const moth = read(s0, game).enc.enemies.find((e) => e.enemy === thingId("moth"))!.uid;
    expect([intentHidden(read(s0, game), chair), intentHidden(read(s0, game), moth)]).toEqual([true, false]);
    const s1 = play(s0, inHand(s0, "surprise", game)[0]!, chair, game).state;
    expect(intentHidden(read(s1, game), chair)).toBe(false);
  });
});

describe("the sim's players on the probe pack", () => {
  for (const bot of ["greedy", "t2"] as const)
    it(`${bot} finishes each of the eight fights, and wins most of them with the starter`, () => {
      const won: FightKey[] = [];
      for (const f of FIGHT_KEYS) {
        const player = makeBot(game, { bot });
        player.reset();
        let s = fight(f);
        for (let i = 0; s.screen.screen === "encounter"; i++) {
          if (i > 3000) throw new Error(`${bot} on ${f}: no end`);
          const decision = player.decide(observe(game, s), publicModel(game, s));
          const l = legalAction(game, s, decision.key);
          if (l === null) throw new Error(`${bot} chose ${decision.key} on ${f}, which is not legal`);
          const r = step(game, s, l.action);
          if (!r.ok) throw new Error(`${bot} on ${f}: ${decision.key} rejected: ${r.rejected.reason}`);
          s = r.state;
        }
        const result = s.run.lastEncounter?.result;
        expect([f, result === "victory" || result === "loss"]).toEqual([f, true]);
        if (result === "victory") won.push(f);
      }
      // The starter wins most fights for a player that looks a card ahead (synthesis 14.2: greedy 96%, search 100%). A
      // leaf that reads NaN (a status table without the four keys it reads; statuses.ts) loses every one in a turn.
      expect(won.length).toBeGreaterThan(FIGHT_KEYS.length / 2);
    });
});

describe("the gate's check, mechanic.contract, on the probe pack", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx: Ctx = { gameId: "beast", plan, root: YARD, stamp, workers: 1, plant: null };

  /** A verdict's faults as code and row. */
  const faults = (v: Verdict) => (v.faults ?? []).map((f) => [f.code, f.row] as const);
  /** The faults a broken game adds to the pack's own, so each break below is read on its own whatever the pack's state. */
  const added = async (broken: Verdict) => {
    const base = new Set(faults(await check.run(game, ctx)).map((f) => f.join(" ")));
    return faults(broken).filter((f) => !base.has(f.join(" ")));
  };

  it("passes: the plan's two modules are the pack's, they fit the contract, and the probe runs clean", async () => {
    const v = await check.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  // Synthesis 19.3: "`progress` that falls at a burst", caught by promise 20's example (pen.test.ts) and by the gate's
  // probe. The probe's walks on the pack never hold a thing behind the door (119 fight states, none held), so it does
  // not catch it: this test fails on that alone until the harness answers ask T4-probe-held, and then flips.
  it.fails("break: progress that counts the held and falls at a burst, caught by mechanic.contract's probe (waits on ask T4-probe-held)", async () => {
    const pen = game.rules.mechanics.defining;
    const leaky: Mechanic = {
      ...pen,
      progress: (_es, s) => {
        const p = s as unknown as PenState;
        return Math.min(1, (p.cells.reduce((n, c) => n + c.heads, 0) + p.inside.length) / Math.max(1, p.written));
      },
    };
    const v = await check.run({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: leaky } } }, ctx);
    expect(await added(v)).toEqual([["mechanic.progress", expect.anything()]]);
  });

  it("break: the dare declares a write of the pen's state, caught by mechanic.contract (its plant, L62)", async () => {
    const planted = await plant.make(game, ctx);
    expect(await added(await check.run(planted.game, planted.ctx))).toEqual([["mechanic.risk-writes", "L62"]]);
  });

  it("break: the dare puts a bar on the pen at run time though it declares no write, caught by the gate's probe (L62)", async () => {
    const d = game.rules.mechanics.risk!;
    const hear = d.hooks.turnEnd!;
    const sly = {
      ...d,
      hooks: {
        ...d.hooks,
        turnEnd: (...a: Parameters<typeof hear>) => {
          hear(...a);
          (a[0].enc.mech!["pen"] as unknown as PenState).bars += 1;
        },
      },
    };
    const v = await check.run({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: sly } } }, ctx);
    expect(await added(v)).toEqual([["mechanic.risk-wrote", "L62"]]);
  });
});
