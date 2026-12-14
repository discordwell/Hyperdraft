// The whole game: the probe pack with its two modules, through the engine and the sim's players (T4 unit pack, round
// 1). Tier 0's invariants on every step of each of the 44 fights, by the random and greedy policies; the greedy and
// searching players finishing each fight; the gate's check, `mechanic.contract`, clean on the pack and failing its
// plants; promise 20 (a fight pays the same however long it ran, and its line ends with it) and promise 24 (a first-turn
// kill of a boss), each with the break it catches; and the Wrights' seize, once a fight (LN154).

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { gainGold, legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, playEncounter, publicModel, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import check from "../../../harness/checks/mechanic/contract.check.ts";
import riskWrites from "../../../harness/plants/mechanic/risk-writes-defining.plant.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, card, fight, foe } from "../content/keys.ts";
import type { LineState } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { foeDefOf, hit, line, move } from "../content/act1.ts";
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
    it(`${name}: every step of each of the 44 fights holds Tier 0's invariants, deep`, () => {
      for (const f of FIGHT_KEYS) {
        const r = playEncounter(game, start(f), rand(DEV[1]!), { cap: 2000, deep: true, policy });
        expect([f, r.outcome]).not.toEqual([f, "capped"]);
      }
    });
});

describe("the sim's players on the probe pack", () => {
  for (const bot of ["greedy", "t2"] as const)
    it(`${bot} finishes each of the 44 fights with the starter, and wins Act 1's first fights`, () => {
      const won: string[] = [];
      for (const f of FIGHT_KEYS) {
        const player = makeBot(game, { bot });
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

  it("break: the debt gives the line a Hold at a turn's end though it declares no write, caught by the gate's probe (L62)", async () => {
    const d = game.rules.mechanics.risk!;
    const hear = d.hooks.turnEnd!;
    const sly: Mechanic = {
      ...d,
      hooks: {
        ...d.hooks,
        turnEnd: (...x: Parameters<typeof hear>) => {
          hear(...x);
          const s = x[0].enc.mech?.[LINE] as unknown as LineState | undefined;
          if (s !== undefined) s.hold += 1;
        },
      },
    };
    const v = await check.run({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: sly } } }, ctx);
    expect(await added(v)).toEqual([["mechanic.risk-wrote", "L62"]]);
  });
});

// ---- a planted line -----------------------------------------------------------------------------------------------------

/** The state with a line of `n` planted in this fight: one plain trick of a hand card's, adding `n` (a planted state). */
function withLine(g: Game, s: GameState, n: number): GameState {
  return edit(g, s, (es: EncSim) => {
    const line = es.enc.mech![LINE] as unknown as LineState;
    const uid = es.enc.piles.hand[0]!.uid as number;
    line.tricks.push({ uid, key: "ollie", tier: 0, kind: null, adds: n });
  });
}

/** The first foe of a kind standing in the state's fight. */
const uidOf = (g: Game, s: GameState, key: Parameters<typeof foe>[0]): number => read(g, s).enc.enemies.find((e) => e.enemy === foe(key))!.uid as number;

// ---- promise 20 -----------------------------------------------------------------------------------------------------------

/**
 * What a fight pays when it is won, read off the run: the coin it brought, and the choices its reward screen holds (a
 * card, a part). The fight is The Closed Bridge, one Unbending Sentry of 40 health; the line is planted at 60, and is
 * landed on the first turn, or ridden `rides` turns first (the Sentry's Plate Wall takes 12 of it; its Hammer hits a
 * line that rode into it, so the planted line holds three Hold).
 */
export function payOf(g: Game, rides: number): { readonly gold: number; readonly choices: readonly string[]; readonly turn: number; readonly lineAfter: boolean } {
  const before = start("a1-bridge", DEV[0]!, g);
  let s = edit(g, withLine(g, before, 60), (es) => {
    (es.enc.mech![LINE] as unknown as LineState).hold = 3;
  });
  for (let i = 0; i < rides; i++) s = endTurn(g, s, "ride").state;
  const knight = uidOf(g, s, "knight");
  const turn = read(g, s).enc.turn;
  s = endTurn(g, s, `land:${knight}`).state;
  if (s.screen.screen !== "reward") throw new Error(`the fight did not end on its landing (${s.screen.screen})`);
  const screen = s.screen;
  return {
    gold: s.run.gold - before.run.gold,
    choices: [...screen.queue.map((q) => q.choice), ...screen.later.map((q) => q.choice)],
    turn,
    lineAfter: s.run.mech?.[LINE] !== undefined,
  };
}

describe("promise 20 on the probe pack", () => {
  it("promise 20: a fight won after the line rode two turns pays what the same fight pays won on the first turn, and its line ends with it", () => {
    const now = payOf(game, 0);
    const later = payOf(game, 2);
    expect([now.turn, later.turn]).toEqual([1, 3]);
    expect(later.gold).toBe(now.gold);
    expect(later.choices).toEqual(now.choices);
    expect(now.gold).toBe(game.content.economy.gold.normal);
    expect([now.lineAfter, later.lineAfter]).toEqual([false, false]);
  });

  it("break: a fight's pay that grows with its length (a coin each turn the line comes through), caught by promise 20's example", () => {
    const line = game.rules.mechanics.defining;
    const start0 = line.hooks.turnStart!;
    const paid: Mechanic = { ...line, hooks: { ...line.hooks, turnStart: (es, s) => (start0(es, s), gainGold(es, 1)) } };
    const g: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: paid } } };
    expect(payOf(g, 2).gold).toBeGreaterThan(payOf(g, 0).gold);
  });
});

// ---- promise 24 -----------------------------------------------------------------------------------------------------------

describe("promise 24 on the probe pack", () => {
  const wagon = FIGHTS["a1-boss"]!;
  it("promise 24: a planted line of the Pay Wagon's health lands and wins the fight on its first turn", () => {
    expect(wagon.tier).toBe("boss");
    const s0 = start("a1-boss");
    const hp = read(game, s0).enc.enemies.find((e) => e.enemy === foe("pay_wagon"))!.hp;
    const s = withLine(game, s0, hp);
    expect(read(game, s).enc.turn).toBe(1);
    const after = endTurn(game, s, `land:${uidOf(game, s, "pay_wagon")}`).state;
    expect(after.run.lastEncounter?.result).toBe("victory");
    expect(after.run.closed).toContain(fight("a1-boss"));
  });

  it("and a line one short of it leaves the wagon standing at 1", () => {
    const s0 = start("a1-boss");
    const hp = read(game, s0).enc.enemies.find((e) => e.enemy === foe("pay_wagon"))!.hp;
    const after = endTurn(game, withLine(game, s0, hp - 1), `land:${uidOf(game, s0, "pay_wagon")}`).state;
    expect(read(game, after).enc.enemies.find((e) => e.enemy === foe("pay_wagon"))!.hp).toBe(1);
    expect(lineIn(game, after).tricks).toEqual([]);
  });
});

// ---- the Wrights' seize (LN154) -----------------------------------------------------------------------------------------

/**
 * The Wrights' Shrine (two Wrights), played by one of two players: `cover` plays only cover and never lands, so the
 * Wrights act forty turns and every trick she draws goes to her discard pile for them to seize; `all` plays every card
 * it can and lands what is in the line. The most tricks the Wrights hold at once, and how the fight ended.
 */
export function wrightFight(g: Game, seedN: number, player: "cover" | "all"): { readonly most: number; readonly outcome: string } {
  let s = start("a1-hung", seedN, g, [...STARTER, "kickflip", "fifty_fifty"]);
  let most = 0;
  for (let i = 0; i < 4000 && s.screen.screen === "encounter" && read(g, s).enc.turn <= 40; i++) {
    const legal = legalActions(g, s);
    const es = read(g, s);
    const cover = legal.find((l) => l.action.t === "play" && es.run.deck[l.action.card]?.card === card("brace"));
    const play = player === "cover" ? cover : legal.find((l) => l.action.t === "play");
    const land = player === "all" ? legal.find((l) => l.key.startsWith("endTurn:land")) : undefined;
    const l = play ?? land ?? legal.find((x) => x.key === "endTurn:" || x.key === "endTurn:ride") ?? legal.find((x) => x.action.t === "endTurn") ?? legal[0]!;
    const r = step(g, s, l.action);
    if (!r.ok) throw new Error(`a legal action was refused: ${r.rejected.reason}`);
    s = r.state;
    if (s.screen.screen === "encounter") most = Math.max(most, lineIn(g, s).seized.length);
  }
  return { most, outcome: s.screen.screen === "encounter" ? "going on" : (s.run.lastEncounter?.result ?? s.screen.screen) };
}

/** The pack with the Wright as T3 played it: a seize every third act. */
function seizeEveryCycle(g: Game): Game {
  const old = foeDefOf("wright", { name: "Wright", hp: 22, cycle: [move("Seize", "fist", hit(5), line("seize")), move("Bless the Wheels", null, { mend: 5, all: "wright" }), move("Censer", "club", hit(6))] });
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [old.id]: old } } };
}

describe("the Wrights' seize on the probe pack (LN154)", () => {
  it("each Wright seizes once a fight: over forty turns of cover, the Wrights hold no more of her tricks than there are Wrights", () => {
    for (const sd of DEV.slice(0, 3)) expect(wrightFight(game, sd, "cover").most, `seed ${sd}`).toBeLessThanOrEqual(2);
  });

  it("and a player who lands what it plays ends every Wright fight", () => {
    for (const sd of DEV.slice(0, 3)) expect(wrightFight(game, sd, "all").outcome, `seed ${sd}`).not.toBe("going on");
  });

  it("break: a Wright that seizes every third act holds every trick of her deck in time, caught by this reading", () => {
    expect(wrightFight(seizeEveryCycle(game), DEV[0]!, "cover").most).toBeGreaterThan(2);
  });
});
