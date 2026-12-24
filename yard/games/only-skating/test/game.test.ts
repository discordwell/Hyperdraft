// The whole game: the probe pack with its two modules, through the engine and the sim's players (T4 unit pack, round
// 4). Tier 0's invariants on every step of each of the pack's fights, by the random and greedy policies; the greedy and
// searching players finishing each fight; the gate's check, `mechanic.contract`, clean on the pack and failing its
// plants; promise 41 (a first-turn kill of a boss); and the Wrights' seize, once a fight (LN154).

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, playEncounter, publicModel, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import check from "../../../packages/lint/src/mechanic/contract.ts";
import riskWrites from "../../../packages/lint/src/mechanic/risk-writes-defining.ts";
import type { Ctx, Verdict } from "../../../packages/lint/src/types.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, card, fight, foe } from "../content/keys.ts";
import type { LineState } from "../mechanics/types.ts";
import { LINE, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, lineIn, read } from "./helpers/fight.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const DEV = seedsOf("dev", 4);

/** A fight of the pack with a deck (the starter unless named) at full health, on a dev seed. */
function start(f: string, runSeed = DEV[0]!, g: Game = game, keys: readonly CardKey[] = STARTER): GameState {
  const deck = keys.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));
  return encounterState(g, { caseId: fight(f), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: g.content.economy.maxHp }, runSeed);
}

describe("Tier 0 on the probe pack", () => {
  for (const [name, policy] of [["random", randomPolicy], ["greedy", greedyPolicy]] as const)
    it(`${name}: every step of each of the pack's fights holds Tier 0's invariants, deep`, () => {
      for (const f of FIGHT_KEYS) {
        const r = playEncounter(game, start(f), rand(DEV[1]!), { cap: 2000, deep: true, policy });
        expect([f, r.outcome]).not.toEqual([f, "capped"]);
      }
    });
});

describe("the sim's players on the probe pack", () => {
  for (const bot of ["greedy", "t2"] as const)
    it(`${bot} finishes each of the pack's fights with the starter, and wins Act 1's first fights`, () => {
      const won: string[] = [];
      for (const f of FIGHT_KEYS) {
        // The search looks a little way and guesses at no draw: what is read is that a fight ends, not how well it is played.
        const player = makeBot(game, { bot, t2: { maxNodes: 40, chanceSamples: 0 } });
        player.reset();
        let s = start(f);
        for (let i = 0; s.screen.screen === "encounter"; i++) {
          if (i > 3000) throw new Error(`${bot} on ${f}: no end`);
          const l =
            s.screen.enc.pending !== null
              ? greedyPolicy(rand(i), legalActions(game, s), s, game)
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
      if (bot === "t2") expect(won).toEqual(expect.arrayContaining(["a1-first-boots", "a1-first-shrine", "a1-first-bell"]));
    });
});

// Velvet stood at 1 for ever before a player who only covered up (test/park.test.ts), and this file never finished.
describe("no boss fight goes on for ever", () => {
  /** The starter through a boss, by one who plays each Brace and nothing else, and lands on anyone but the boss while others stand. She tells the crowd of the last fight what it asks before her first turn. */
  function stalled(f: string, difficulty: "regular" | "hard"): number {
    const deck = STARTER.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));
    let s = encounterState(game, { caseId: fight(f), difficulty, soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, DEV[0]!);
    let turn = 0;
    while (s.screen.screen === "encounter" && turn <= 60) {
      turn = read(game, s).enc.turn;
      const legal = legalActions(game, s);
      const es = read(game, s);
      const boss = es.enc.enemies.find((e) => game.content.enemies[e.enemy]!.role === "boss")?.uid as number | undefined;
      const others = es.enc.enemies.filter((e) => (e.uid as number) !== boss).map((e) => `endTurn:land:${e.uid}`);
      const brace = legal.find((l) => l.action.t === "play" && es.run.deck[l.action.card]?.card === card("brace"));
      const trick = others.length === 0 ? undefined : legal.find((l) => l.action.t === "play");
      const call = legal.find((x) => x.action.t === "mech" && x.key.startsWith(`mech:${LINE}:call:`));
      const l = call ?? brace ?? trick ?? legal.find((x) => others.includes(x.key)) ?? legal.find((x) => x.key === "endTurn:ride") ?? legal.find((x) => x.action.t === "endTurn")!;
      const r = step(game, s, l.action);
      if (!r.ok) throw new Error(`a legal action was refused: ${r.rejected.reason}`);
      s = r.state;
    }
    return turn;
  }
  for (const f of FIGHT_KEYS.filter((k) => FIGHTS[k]!.tier === "boss"))
    it(`${f}: a starter deck that only covers up and never lands on the boss is brought to an end`, () => {
      for (const difficulty of ["regular", "hard"] as const) expect(stalled(f, difficulty), difficulty).toBeLessThan(40);
    });
});

describe("the gate's check, mechanic.contract, on the probe pack", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx: Ctx = { gameId: "only-skating", plan, root: YARD, stamp, workers: 1, plant: null };

  /** A verdict's faults as code and row. */
  const faults = (v: Verdict) => (v.faults ?? []).map((f) => [f.code, f.row] as const);
  let own: Promise<Verdict> | null = null;
  const ownVerdict = (): Promise<Verdict> => (own ??= check.run(game, ctx));
  /** The faults a broken game adds to the pack's own, so each break is read on its own whatever the pack's state. */
  const added = async (broken: Verdict) => {
    const base = new Set(faults(await ownVerdict()).map((f) => f.join(" ")));
    return faults(broken).filter((f) => !base.has(f.join(" ")));
  };

  it("passes: the plan's two modules are the pack's, they fit the contract, and every walk of the probe runs clean", async () => {
    const v = await ownVerdict();
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("break: the debt declares a write of the line's state, caught by mechanic.contract (its plant, L62)", async () => {
    const planted = await riskWrites.make(game, ctx);
    expect(await added(await check.run(planted.game, planted.ctx))).toEqual([["mechanic.risk-writes", "L62"]]);
  });

  it("break: the debt gives the line a Grip at a turn's end though it declares no write, caught by the gate's probe (L62)", async () => {
    const d = game.rules.mechanics.risk!;
    const hear = d.hooks.turnEnd!;
    const sly: Mechanic = {
      ...d,
      hooks: {
        ...d.hooks,
        turnEnd: (...x: Parameters<typeof hear>) => {
          hear(...x);
          const s = x[0].enc.mech?.[LINE] as unknown as LineState | undefined;
          if (s !== undefined) s.grip += 1;
        },
      },
    };
    const v = await check.run({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: sly } } }, ctx);
    expect(await added(v)).toEqual([["mechanic.risk-wrote", "L62"]]);
  });
});

// ---- a planted line -----------------------------------------------------------------------------------------------------

/** The state with a line of `n` planted in this fight: one plain card of the hand's, adding `n` (a planted state). */
function withLine(g: Game, s: GameState, n: number): GameState {
  return edit(g, s, (es: EncSim) => {
    const line = es.enc.mech![LINE] as unknown as LineState;
    const uid = es.enc.piles.hand[0]!.uid as number;
    line.cards.push({ uid, key: "ollie", tier: 0, points: n, plain: true, put: emptyBar() });
    line.plainPoints += n;
  });
}

/** The first foe of a kind standing in the state's fight. */
const uidOf = (g: Game, s: GameState, key: FoeKey): number => read(g, s).enc.enemies.find((e) => e.enemy === foe(key))!.uid as number;

// ---- promise 41 -----------------------------------------------------------------------------------------------------------

describe("no rule forbids a first-turn kill (LN601: a very strong line may fell a boss on its first turn)", () => {
  const wagon = FIGHTS["a1-boss"]!;
  const health = (s: GameState): number => read(game, s).enc.enemies.reduce((n, e) => n + e.hp + e.block, 0);
  it("promise 41: a planted line of the health of the Pay Wagon and the two men before it lands on them and wins the fight on its first turn", () => {
    expect(wagon.tier).toBe("boss");
    const s0 = start("a1-boss");
    const s = withLine(game, s0, health(s0));
    expect(read(game, s).enc.turn).toBe(1);
    const after = endTurn(game, s, `land:${uidOf(game, s, "unpaid")}`).state;
    expect(after.run.lastEncounter?.result).toBe("victory");
    expect(after.run.closed).toContain(fight("a1-boss"));
  });

  it("and a line one short of it leaves the wagon standing at 1, the line spent", () => {
    const s0 = start("a1-boss");
    const after = endTurn(game, withLine(game, s0, health(s0) - 1), `land:${uidOf(game, s0, "unpaid")}`).state;
    expect(read(game, after).enc.enemies.find((e) => e.enemy === foe("pay_wagon"))!.hp).toBe(1);
    expect(lineIn(game, after).cards).toEqual([]);
  });
});

// ---- the Wrights' seize (LN154) -----------------------------------------------------------------------------------------

/** The starter and six tricks, so the Wrights have more to seize than there are Wrights. */
const TRICKS: readonly CardKey[] = [...STARTER, "kickflip", "fifty_fifty", "heelflip", "tail_grab", "boardslide", "melon"];

/**
 * The Wrights' Shrine (two Wrights), played by one of two players: `cover` plays only Braces and rides, so the Wrights
 * act until she falls or forty turns pass, and every trick she draws goes to her discard pile for them to seize; `all`
 * plays every card it can and lands what is in the line. The most tricks the Wrights hold at once, and how it ended.
 */
function wrightFight(g: Game, seedN: number, player: "cover" | "all"): { readonly most: number; readonly outcome: string } {
  let s = start("a1-hung", seedN, g, TRICKS);
  let most = 0;
  for (let i = 0; i < 4000 && s.screen.screen === "encounter" && read(g, s).enc.turn <= 40; i++) {
    const legal = legalActions(g, s);
    const es = read(g, s);
    const cover = legal.find((l) => l.action.t === "play" && es.run.deck[l.action.card]?.card === card("brace"));
    const play = player === "cover" ? cover : legal.find((l) => l.action.t === "play");
    const land = player === "all" ? legal.find((l) => l.key.startsWith("endTurn:land")) : undefined;
    const l = play ?? land ?? legal.find((x) => x.key === "endTurn:ride") ?? legal.find((x) => x.action.t === "endTurn") ?? legal[0]!;
    const r = step(g, s, l.action);
    if (!r.ok) throw new Error(`a legal action was refused: ${r.rejected.reason}`);
    s = r.state;
    if (s.screen.screen === "encounter") most = Math.max(most, lineIn(g, s).seized.length);
  }
  return { most, outcome: s.screen.screen === "encounter" ? "going on" : (s.run.lastEncounter?.result ?? s.screen.screen) };
}

/** The pack with the Wright seizing on every act: its seize alone, its whole pattern. */
function seizeEveryAct(g: Game): Game {
  const def = g.content.enemies[foe("wright")]!;
  const seize = def.pattern.actions.find((a) => a.effect.some((op) => op.op === "mech" && op.id === LINE && op.ev === "seize"));
  if (seize === undefined) throw new Error("the Wright has no seize");
  const only = { ...def, pattern: { ...def.pattern, opener: [], then: { kind: "cycle" as const, order: [seize.id] as const }, swaps: [] } };
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [only.id]: only } } };
}

describe("the Wrights' seize on the probe pack (LN154)", () => {
  it("each Wright seizes once a fight: through a fight of cover, the Wrights hold no more of her tricks than there are Wrights", () => {
    for (const sd of DEV.slice(0, 3)) expect(wrightFight(game, sd, "cover").most, `seed ${sd}`).toBeLessThanOrEqual(2);
  });

  it("and a player who lands what it plays ends every Wright fight", () => {
    for (const sd of DEV.slice(0, 3)) expect(wrightFight(game, sd, "all").outcome, `seed ${sd}`).not.toBe("going on");
  });

  it("break: a Wright that seizes on every act holds more of her tricks than there are Wrights, caught by this reading", () => {
    expect(wrightFight(seizeEveryAct(game), DEV[0]!, "cover").most).toBeGreaterThan(2);
  });
});
