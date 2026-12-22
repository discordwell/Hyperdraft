// The whole game: the pack with its two modules, through the engine and the sim's players. Tier 0's invariants on every
// step of each fight, by the random and greedy policies; the greedy and searching players finishing each; the gate's check, `mechanic.contract`, clean on the pack (its faults
// and its probe) and failing its plants; and promise 15's scan of the pack for a turn number in an intent or a rule,
// with the break it catches.

import { describe, expect, it } from "vitest";
import type { Condition, Effect, Game, GameState, Mechanic, Op } from "../../../packages/core/src/index.ts";
import { actionText, legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, playEncounter, publicModel, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import check from "../../../harness/checks/mechanic/contract.check.ts";
import riskWrites from "../../../harness/plants/mechanic/risk-writes-defining.plant.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import type { FightKey } from "../content/keys.ts";
import { FIGHT_KEYS, STARTER, card, fight, foe } from "../content/keys.ts";
import type { TrainState } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const DECK = STARTER.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));
const DEV = seedsOf("dev", 4);

/** A fight of the pack with the starter, at full health, on a dev seed. */
function start(f: FightKey, runSeed = DEV[0]!, g: Game = game): GameState {
  return encounterState(g, { caseId: fight(f), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: g.content.economy.maxHp }, runSeed);
}

describe("Tier 0 on the probe pack", () => {
  for (const [name, policy] of [["random", randomPolicy], ["greedy", greedyPolicy]] as const)
    it(`${name}: every step of each fight holds Tier 0's invariants, deep`, () => {
      for (const f of FIGHT_KEYS) {
        const r = playEncounter(game, start(f), rand(DEV[1]!), { cap: 2000, deep: true, policy });
        expect([f, r.outcome]).not.toEqual([f, "capped"]);
      }
    });
});

describe("the sim's players on the probe pack", () => {
  for (const bot of ["greedy", "t2"] as const)
    it(`${bot} finishes each fight with the starter, and wins the first`, () => {
      const won: FightKey[] = [];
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
      expect(won).toContain("a1_heelers");
    });
});

describe("the gate's check, mechanic.contract, on the probe pack", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx: Ctx = { gameId: "last-train", plan, root: YARD, stamp, workers: 1, plant: null };

  /** A verdict's faults as code and row. */
  const faults = (v: Verdict) => (v.faults ?? []).map((f) => [f.code, f.row] as const);
  /** The pack's own verdict, read once. */
  let own: Promise<Verdict> | null = null;
  const ownVerdict = (): Promise<Verdict> => (own ??= check.run(game, ctx));
  /** The faults a broken game adds to the pack's own, so each break below is read on its own whatever the pack's state. */
  const added = async (broken: Verdict) => {
    const base = new Set(faults(await ownVerdict()).map((f) => f.join(" ")));
    return faults(broken).filter((f) => !base.has(f.join(" ")));
  };

  it("passes: the plan's two modules are the pack's, they fit the contract, and every walk of the probe runs clean", async () => {
    const v = await ownVerdict();
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
    // The probe searches whole turns: 40 to 60 seconds of one core, and more on a busy machine.
  }, 240_000);

  it("break: the ash declares a write of the train's state, caught by mechanic.contract (its plant, L62)", async () => {
    const planted = await riskWrites.make(game, ctx);
    expect(await added(await check.run(planted.game, planted.ctx))).toEqual([["mechanic.risk-writes", "L62"]]);
  });

  it("break: the ash takes a Heat from the train at a turn's end though it declares no write, caught by the gate's probe (L62)", async () => {
    const a = game.rules.mechanics.risk!;
    const hear = a.hooks.turnEnd!;
    const sly: Mechanic = {
      ...a,
      hooks: {
        ...a.hooks,
        turnEnd: (...x: Parameters<typeof hear>) => {
          hear(...x);
          (x[0].enc.mech![TRAIN] as unknown as TrainState).heat += 1;
        },
      },
    };
    const v = await check.run({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: sly } } }, ctx);
    expect(await added(v)).toEqual([["mechanic.risk-wrote", "L62"]]);
  });
});

// ---- promise 15: nothing waits for a numbered turn ------------------------------------------------------------------

/** Words that name a turn by its number: what no rule may say. */
const NUMBERED = /\bturn \d+\b|\bon turn\b/i;
/** Those, and words that count turns down: what no foe's move may say. A rule may, of what someone set going (a Flagged foe). */
const TURN_WORDS = /\bturn \d+\b|\bon turn\b|\b\d+ (?:more )?turns?\b|\bturns? (?:left|to go)\b|\bcounts? down\b/i;

/** Where a condition reads the turn's number. */
const readsTurn = (c: Condition | null): boolean => c !== null && c.cond === "turnIs";

/** Every place an effect reads the turn's number or waits for a turn: an `if` on it, a `delay`. */
function effectTurns(where: string, effect: Effect): string[] {
  return effect.flatMap((op: Op): string[] => {
    if (op.op === "if") return [...(readsTurn(op.cond) ? [`${where}: if on turn ${op.cond.cond === "turnIs" ? op.cond.turn : ""}`] : []), ...effectTurns(where, op.then), ...effectTurns(where, op.else)];
    if (op.op === "delay") return [`${where}: a delay`, ...effectTurns(where, op.effect)];
    return [];
  });
}

/**
 * The pack read for a turn number: every foe's moves and triggers, every case's waves, scene and close, every rule the
 * two modules state, and every foe's move as its intent says it (the train's words for its words to the train).
 */
function turnNumbers(g: Game): string[] {
  const out: string[] = [];
  const tc = { game: g, combat: null };
  for (const e of Object.values(g.content.enemies)) {
    for (const a of e.pattern.actions) {
      out.push(...effectTurns(`${e.id} ${a.name}`, a.effect), ...effectTurns(`${e.id} ${a.name} on Hard`, a.hardEffect ?? []));
      const said = actionText(tc, a, "enemy");
      if (TURN_WORDS.test(said)) out.push(`${e.id} ${a.name}: "${said}"`);
    }
    for (const t of e.triggers) {
      if (readsTurn(t.when)) out.push(`${e.id}: a trigger on a turn`);
      out.push(...effectTurns(`${e.id} trigger`, t.effect));
    }
  }
  for (const c of Object.values(g.content.cases)) {
    for (const w of c.waves) if (w.turn !== null) out.push(`${c.id}: a wave on turn ${String(w.turn)}`);
    for (const a of c.scene.pattern?.actions ?? []) out.push(...effectTurns(`${c.id} scene`, a.effect));
    out.push(...effectTurns(`${c.id} close`, c.onClose));
  }
  for (const m of [g.rules.mechanics.defining, g.rules.mechanics.risk]) for (const r of m?.rules ?? []) if (NUMBERED.test(r.text)) out.push(`${m!.id} rule ${r.id}: "${r.text}"`);
  return out;
}

/** The pack with the Rail Gang's Drag laid only on its third turn: a race built on a turn count (LN277's fault). */
function turnRace(g: Game): Game {
  const gang = g.content.enemies[foe("rail_gang")]!;
  const actions = gang.pattern.actions.map((a, i) =>
    i === 0 ? { id: a.id, name: a.name, ...(a.how === undefined ? {} : { how: a.how }), effect: [{ op: "if", cond: { cond: "turnIs", turn: 3 }, then: a.effect, else: [] } as Op] } : a,
  ) as unknown as typeof gang.pattern.actions;
  const enemies = { ...g.content.enemies, [gang.id]: { ...gang, pattern: { ...gang.pattern, actions } } };
  return { ...g, content: { ...g.content, enemies } };
}

describe("promise 15 on the probe pack", () => {
  it("promise 15: no foe's move, wave, close or rule of the pack reads a turn's number, and no intent or rule names one or counts down", () => {
    expect(turnNumbers(game)).toEqual([]);
  });

  it("break: a race built on a turn count, the Rail Gang's Drag on its third turn, caught by promise 15's scan (its move and its intent's words)", () => {
    const found = turnNumbers(turnRace(game));
    expect(found).toHaveLength(2);
    expect(found[0]).toBe(`${foe("rail_gang")} Spike the Line: if on turn 3`);
    expect(found[1]).toMatch(/^rail_gang Spike the Line: ".*turn 3.*"$/);
  });
});
