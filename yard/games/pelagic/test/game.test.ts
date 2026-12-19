// The whole game (T4 unit pack, round 1, 2026-12-19): the pack with its two modules, the fall and the ink, through the
// engine and the sim's players. Tier 0's invariants on every step of each of the twenty fights, by the random and the
// greedy policies; the greedy and the searching players finishing each; the gate's map checks on the pack's map, each
// with a break; the contract's check on the pack; and every fork's arm reaching the number it names.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameState, Json } from "../../../packages/core/src/index.ts";
import { cardId, legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, playEncounter, publicModel, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import boardWays from "../../../harness/checks/content/board-ways.check.ts";
import mapMade from "../../../harness/checks/content/map-made.check.ts";
import contract from "../../../harness/checks/mechanic/contract.check.ts";
import kindNeverMet from "../../../harness/plants/content/map-kind-never-met.plant.ts";
import riskWrites from "../../../harness/plants/mechanic/risk-writes-defining.plant.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { POOL_KEEPSAKES } from "../content/keepsakes.ts";
import { FIGHTS, STARTER, STOP } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { inkTuning } from "../mechanics/ink/tuning.ts";
import { armGame } from "../players/forks.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const DEV = seedsOf("dev", 4);
const DECK = STARTER.map((k) => ({ card: cardId(idOf(k)), upgraded: false }));

/** A fresh fight of the pack with the starter, at full health. */
const fight = (key: string, runSeed = DEV[0]!): GameState =>
  encounterState(game, { caseId: fightId(key), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: game.content.economy.maxHp }, runSeed);

// Regression (T4 unit pack, round 1): a kin that eats grows +1 health in mechanics/fall/foes.ts `huntEats` with no `hp`
// event, so the events of a turn a kin ate in do not fold to the state it leaves (the stragglers' squid "folded 2 vs
// state 4"), and a screen drawn from the events shows the kin smaller than it is. It fails until `huntEats` emits the
// kin's new health (the unit's report; the integrator's to apply, foes.ts is the fall-hunt unit's).
describe("Tier 0 on the pack", () => {
  for (const [name, policy] of [["random", randomPolicy], ["greedy", greedyPolicy]] as const)
    it(`${name}: every step of each of the twenty fights holds Tier 0's invariants, deep`, () => {
      for (const f of FIGHTS) {
        const r = playEncounter(game, fight(f.key), rand(DEV[1]!), { cap: 2000, deep: true, policy });
        expect([f.key, r.outcome]).not.toEqual([f.key, "capped"]);
      }
    });
});

describe("the sim's players on the pack", () => {
  for (const bot of ["greedy", "t2"] as const)
    it(`${bot} finishes each of the twenty fights with the starter`, () => {
      for (const f of FIGHTS) {
        const player = makeBot(game, { bot });
        player.reset();
        let s = fight(f.key);
        for (let i = 0; s.screen.screen === "encounter"; i++) {
          if (i > 3000) throw new Error(`${bot} on ${f.key}: no end`);
          const l =
            s.screen.enc.pending !== null
              ? greedyPolicy(rand(i), legalActions(game, s), s, game)
              : (() => {
                  const key = player.decide(observe(game, s), publicModel(game, s)).key;
                  const x = legalAction(game, s, key);
                  if (x === null) throw new Error(`${bot} chose ${key} on ${f.key}, which is not legal`);
                  return x;
                })();
          const r = step(game, s, l.action);
          if (!r.ok) throw new Error(`${bot} on ${f.key}: ${l.key} rejected: ${r.rejected.reason}`);
          s = r.state;
        }
        const result = s.run.lastEncounter?.result;
        expect([f.key, result === "victory" || result === "loss"]).toEqual([f.key, true]);
      }
    });
});

const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "pelagic", plan, root: YARD, stamp, workers: 1, plant: null };
const codes = (v: Verdict): string[] => (v.faults ?? []).map((f) => f.code);

describe("the gate's map checks on the pack's map", () => {
  it("content.map-made passes: every act's maps are sound, every stop on a way to the boss, every kind met", async () => {
    const v = await mapMade.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("break: a kind the map never places caught by content.map-made (its plant)", async () => {
    const planted = await kindNeverMet.make(game, ctx);
    const v = await mapMade.run(planted.game, planted.ctx);
    expect((v.faults ?? []).map((f) => [f.code, f.path])).toEqual([["content.map-kind-rare", "content map.kinds.vault"]]);
  });

  it("content.board-ways passes: a hard fight stands beside a plain way on the act maps", async () => {
    const v = await boardWays.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("break: a map with no hard fight caught by content.board-ways", async () => {
    const map = game.content.map!;
    const { hard: _hard, ...kinds } = map.kinds;
    void _hard;
    const { hard: _least, ...counts } = map.counts ?? {};
    void _least;
    const notTwice = (map.spacing?.notTwice ?? []).filter((k) => k !== STOP.hard);
    const from = Object.fromEntries(Object.entries(map.spacing?.from ?? {}).filter(([k]) => k !== STOP.hard));
    const planted = { ...game, content: { ...game.content, map: { ...map, kinds, counts, spacing: { ...map.spacing, notTwice, from } } } };
    const v = await boardWays.run(planted, ctx);
    expect(codes(v)).toEqual(["content.harder-unoffered"]);
  });
});

describe("the gate's contract check on the pack", () => {
  // The pack's own faults are its neighbours' until the integrator's join: the pool keepsakes' rules, which the fall's
  // keepsake reader does not know yet (content/keepsakes.ts `PoolKeepsakeRule`), and the turn's words read back
  // (mechanics/fall/payload.ts `endTurn.read`). Nothing else may fail; once both are joined the check passes clean.
  const neighbours = (f: { readonly code: string; readonly path: string }): boolean =>
    (f.code === "mechanic.fall.fall.keepsake" && Object.keys(POOL_KEEPSAKES).some((k) => f.path === `relics.${idOf(k)}.mech.fall`)) ||
    (f.code === "mechanic.read" && f.path === "rules.mechanics.defining.endTurn.read");

  it("fits the contract: the plan's two modules are the pack's, and no fault is the pack's own", async () => {
    const v = await contract.run(game, ctx);
    expect((v.faults ?? []).filter((f) => !neighbours(f))).toEqual([]);
  });

  it("break: the ink declares a write of the fall's state, caught by mechanic.contract (its plant)", async () => {
    const planted = await riskWrites.make(game, ctx);
    expect(codes(await contract.run(planted.game, planted.ctx))).toContain("mechanic.risk-writes");
  });
});

type Fork = { readonly id: string; readonly arms: readonly { readonly name: string; readonly sets: Readonly<Record<string, Json>> }[] };
const FORKS = (JSON.parse(readFileSync(new URL("../bible/forks.json", import.meta.url), "utf8")) as { readonly forks: readonly Fork[] }).forks;

describe("the tuning in full, every fork's path present", () => {
  it("every arm of every fork applies to the pack, and the module reads the number it sets", () => {
    const reached: string[] = [];
    for (const fork of FORKS)
      for (const arm of fork.arms) {
        const g = armGame(fork as never, arm as never, game);
        for (const [path, value] of Object.entries(arm.sets)) {
          const [, mech, module, ...rest] = path.split(".");
          expect([path, mech]).toEqual([path, "mech"]);
          const t = (module === "fall" ? fallTuning(g) : module === "ink" ? inkTuning(g) : null) as unknown as Record<string, Json> | null;
          expect(t, path).not.toBeNull();
          const got = rest.reduce<Json | undefined>((x, k) => (x !== null && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, Json>)[k] : undefined), t as unknown as Json);
          expect([path, got]).toEqual([path, value]);
          reached.push(path);
        }
      }
    expect(reached.length).toBeGreaterThan(0);
  });
});
