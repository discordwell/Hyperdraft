// The whole game: the probe pack with its two modules, through the engine and the sim's players (T4 unit pack, round
// 2). Tier 0's invariants on every step of each of the eight fights, by the random and greedy policies, and its event
// fold as a fight starts on the plan; the greedy and searching players finishing each of the eight; a hider by its
// case's list; and the gate's check, `mechanic.contract`, clean on the pack (its faults and its probe) and failing its
// plants.

import { describe, expect, it } from "vitest";
import type { Action, EncSim, EnemyUid, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, foldEvents, intentHidden, legalAction, legalActions, newRun, nextStops, observe, projectView, seed, statusTableOf, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, playEncounter, publicModel, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import check from "../../../packages/lint/src/mechanic/contract.ts";
import riskWrites from "../../../packages/lint/src/mechanic/risk-writes-defining.ts";
import heldFalls from "../../../packages/lint/src/mechanic/held-falls.ts";
import type { Ctx, Verdict } from "../../../packages/lint/src/types.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import { foeId } from "../content/act1/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { FIGHT_KEYS, fightId } from "../content/keys.ts";
import type { FightKey } from "../content/keys.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const DECK = STARTER.map((k) => ({ card: kindId(k), upgraded: false }));
const DEV = seedsOf("dev", 40);

function fight(f: FightKey, runSeed = DEV[0]!): GameState {
  return encounterState(game, { caseId: fightId(f), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: 70 }, runSeed);
}

/** The fight of a state, as the engine's members read it. */
const fightOf = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });

describe("Tier 0 on the probe pack", () => {
  for (const [name, policy] of [["random", randomPolicy], ["greedy", greedyPolicy]] as const)
    it(`${name}: every step of each of the eight fights holds Tier 0's invariants, deep`, () => {
      for (const f of FIGHT_KEYS) {
        const r = playEncounter(game, fight(f), rand(DEV[1]!), { cap: 2000, deep: true, policy });
        expect([f, r.outcome]).not.toEqual([f, "capped"]);
      }
    });
});

// Regression (round 1's soak: "events do not add up after upgrade:11", t2 on run seed 2): an opening that puts the
// first hand's quiet Block card in the hand (2.2) must order the draw pile so that what the shuffle's event
// says is what is there (core mechanic.ts `initEncMech`). Five of 136 fight starts on row 1's stops of the first forty dev
// seeds broke it under round 1's pen; the cage orders its first hand the same way.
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

  // Regression (2026-12-22): Room for One More opens with three in the cage, their nerve gone, and no event said so. The page
  // showed them with all of it until the first turn ended, and its check on the replay failed in both whole runs that met it.
  it("every room of the three acts, on Hard, folds from its events to the state it starts in", () => {
    const broken: string[] = [];
    const rooms = Object.values(game.content.cases).filter((c) => c.enemies.length > 0);
    for (const room of rooms) {
      const board = cloneState(newRun(game, { seed: seed(DEV[0]!), difficulty: "hard" }));
      const map = board.run.map!;
      map.at = map.stops.find((s) => s.row === 0)!.id;
      map.taken.push(map.at);
      board.run.act = room.act;
      board.run.day = 2;
      board.screen = { screen: "board" };
      const stop = nextStops(map)[0]! as { id: string; kind: string; case?: string };
      stop.kind = "odd";
      stop.case = room.id;
      const r = step(game, board, { t: "travel", stop: stop.id } as Action, { events: true });
      if (!r.ok || r.state.screen.screen !== "encounter" || r.state.screen.enc.caseId !== room.id) broken.push(`${room.id}: not entered`);
      else if (JSON.stringify(foldEvents(projectView(board), r.events, statusTableOf(game))) !== JSON.stringify(projectView(r.state))) broken.push(room.id);
    }
    expect(rooms.length).toBeGreaterThan(60);
    expect(broken).toEqual([]);
  });
});

// Regression (round 1's map and forks units, joined by the integrator, 2026-12-10): the map writes a room's hiders on its
// case (`mech.cage.hides`), and a module that read only a thing's own data found no hider in the pack, so fork hidden
// measured fights with none. The cage reads both (cage/data.ts `hidersIn`).
describe("promise 15 on the probe pack", () => {
  it("promise 15: SCP-966 among the crates, a hider by its case's list, hides its intent until a card is aimed at it, and the penguin on top of one never does", () => {
    const deck = Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false }));
    const s0 = encounterState(game, { caseId: pieceCaseId({ key: "crates" }), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, DEV[0]!);
    const es0 = fightOf(s0);
    const uid = (k: "shoes" | "penguin"): EnemyUid => es0.enc.enemies.find((e) => e.enemy === foeId(k))!.uid;
    expect([intentHidden(es0, uid("shoes")), intentHidden(es0, uid("penguin"))]).toEqual([true, false]);
    const aim = legalActions(game, s0).find((l) => l.action.t === "play" && l.action.target === uid("shoes"));
    expect(aim).toBeDefined();
    const s1 = step(game, s0, aim!.action);
    if (!s1.ok) throw new Error(s1.rejected.reason);
    const es1 = fightOf(s1.state);
    // Its Fright may have sent it into the cage; still on the board, its intent shows.
    if (es1.enc.enemies.some((e) => e.uid === uid("shoes"))) expect(intentHidden(es1, uid("shoes"))).toBe(false);
    expect((es1.enc.mech?.[CAGE] as unknown as CageState).found).toContain(uid("shoes"));
  });
});

describe("the sim's players on the probe pack", () => {
  for (const bot of ["greedy", "t2"] as const)
    it(`${bot} finishes each of the eight fights with the starter, and wins most of them`, () => {
      const won: FightKey[] = [];
      for (const f of FIGHT_KEYS) {
        const player = makeBot(game, { bot });
        player.reset();
        let s = fight(f);
        for (let i = 0; s.screen.screen === "encounter"; i++) {
          if (i > 3000) throw new Error(`${bot} on ${f}: no end`);
          const r0 = rand(i);
          const l =
            s.screen.enc.pending !== null
              ? greedyPolicy(r0, legalActions(game, s), s, game)
              : (() => {
                  const key = player.decide(observe(game, s), publicModel(game, s)).key;
                  const x = legalAction(game, s, key);
                  if (x === null) throw new Error(`${bot} chose ${key} on ${f}, which is not legal`);
                  return x;
                })();
          const r = step(game, s, l.action);
          if (!r.ok) throw new Error(`${bot} on ${f}: ${l.key} rejected: ${r.rejected.reason}`);
          s = r.state;
        }
        const result = s.run.lastEncounter?.result;
        expect([f, result === "victory" || result === "loss"]).toEqual([f, true]);
        if (result === "victory") won.push(f);
      }
      // A player that looks a card ahead wins every Act 1 fight with the starter from full health (16.2: greedy and search
      // win all 160; both win all eight here). A leaf that reads NaN loses every fight in a turn.
      expect(won.length).toBeGreaterThan(FIGHT_KEYS.length / 2);
    });
});

describe("the gate's check, mechanic.contract, on the probe pack", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx: Ctx = { gameId: "beast", plan, root: YARD, stamp, workers: 1, plant: null };

  /** A verdict's faults as code and row. */
  const faults = (v: Verdict) => (v.faults ?? []).map((f) => [f.code, f.row] as const);
  /** The pack's own verdict, walked once for every test here: the probe's walks are most of this file's time. */
  let own: Promise<Verdict> | undefined;
  const ownVerdict = (): Promise<Verdict> => (own ??= Promise.resolve(check.run(game, ctx)));
  /** The faults a broken game adds to the pack's own, so each break below is read on its own whatever the pack's state. */
  const added = async (broken: Verdict) => {
    const base = new Set(faults(await ownVerdict()).map((f) => f.join(" ")));
    return faults(broken).filter((f) => !base.has(f.join(" ")));
  };
  /** The walks take a minute on a machine that does nothing else, and three or more on a full one. */
  const WALKS = 300_000;

  // Regression (T4 r2 verifier, finding 1): the dare stated a `cleared` say that brought no one in, and the probe, which
  // fells a room by setting health to 0, never clears a room under `atZero: "stays"` (ask T4-cleared-stays), so the
  // gate failed on `mechanic.cleared` and none of the probe's walks ran. The dare judges a room cleared in the middle of
  // a turn in its `run.close` (dare.test.ts, promise 19's ninth fight), and states no say.
  it("passes: the plan's two modules are the pack's, they fit the contract, and every walk of the probe runs clean", { timeout: WALKS }, async () => {
    const v = await ownVerdict();
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("break: the dare declares a write of the cage's state, caught by mechanic.contract (its plant, L62)", { timeout: WALKS }, async () => {
    const planted = await riskWrites.make(game, ctx);
    expect(await added(await check.run(planted.game, planted.ctx))).toEqual([["mechanic.risk-writes", "L62"]]);
  });

  it("break: the dare puts a bar on the cage at run time though it declares no write, caught by the gate's probe (L62)", { timeout: WALKS }, async () => {
    const d = game.rules.mechanics.risk!;
    const hear = d.hooks.turnEnd!;
    const sly: Mechanic = {
      ...d,
      hooks: {
        ...d.hooks,
        turnEnd: (...a: Parameters<typeof hear>) => {
          hear(...a);
          (a[0].enc.mech![CAGE] as unknown as CageState).bars += 1;
        },
      },
    };
    const v = await check.run({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: sly } } }, ctx);
    expect(await added(v)).toEqual([["mechanic.risk-wrote", "L62"]]);
  });

  // Flips when ask T4-held-falls-masked is answered: then make it a plain `it`. The probe's walks end turns on a held
  // door after two pressed ones (31 times on this pack), but the plant's progress is the larger of the cage's own and
  // its count, and the cage's own has risen past the count at each such turn (each press shuts a door), so it never
  // falls. The cage's own progress never falls (promise 23, cage.test.ts).
  // A3 r2: the harness's answer (its `heldThenLet` walks, seeds 8 to 13) met a fight it could let go of with a foe still
  // standing in one run of three on A3 r1's pool, and in none on this round's (the opening draws its trophies, Slam the
  // Door frightens what is loose, Starstruck lightens the push): the probe's power rests on its seeds. Flips back to a
  // plain `it` when ask A3-held-falls-walks gives the probe a walk that seeks that state.
  // A4 r1 (the integrator, 2026-12-19): on the three acts' pack the probe's walks meet that state again (Act 1's rooms as
  // the act writes them), so it is caught and the test is a plain `it`; its power still rests on its seeds until that ask.
  it("break: a progress that counts what the dare holds and falls when a turn lets it go, caught by the gate's probe (its plant; its seeds, ask A3-held-falls-walks)", { timeout: WALKS }, async () => {
    const planted = await heldFalls.make(game, ctx);
    expect((await added(await check.run(planted.game, planted.ctx))).map(([code]) => code)).toContain("mechanic.progress");
  });
});
