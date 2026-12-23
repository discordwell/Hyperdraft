// The probe pack's slow tests (`pnpm game:soak`; T4 unit pack). Promise 18: each state a foe drives the train into,
// planted through the foe's own word to the train, and a player that takes the state's answer wins from it; no fight
// is left at the cap (by the greedy player on 40 dev seeds, the searching player on 20), and a planted
// foe that undoes the train every turn with nothing to answer it is (the break). Whole runs on the chart of the line
// (content/map.ts), on both difficulties, with Tier 0's deep invariants on every step, by the searching player (t2) and
// by the greedy policy.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, observe } from "../../../packages/core/src/index.ts";
import type { Policy } from "../../../packages/sim/src/index.ts";
import type { BotSpec } from "../../../packages/sim/src/index.ts";
import { emptyStats, encounterState, greedyPolicy, makeBot, playEncounter, playMeasuredRun, playRun, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FightKey, FoeKey } from "../content/keys.ts";
import { EXAMPLE, FIGHT_KEYS, card, fight, foe } from "../content/keys.ts";
import { enemyOpApply } from "../mechanics/train/foes.ts";
import { carHit } from "../mechanics/train/hits.ts";
import { ctxOf } from "../mechanics/train/port.ts";
import { couple } from "../mechanics/train/couple.ts";
import type { TrainCtx, TrainState } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

const SEEDS = seedsOf("dev", 40);
/** The searching player, bounded as the measuring tools bound theirs (players/matchups.ts): a hand that can be laid over loaded carriages, with energy to do it, has more ways to end a turn than a search should walk. */
const T2: BotSpec = { bot: "t2", t2: { maxSteps: 1000 } };
/** Section 9's deck: the starter and the owner's three (LN216). */
const DECK: readonly CardKey[] = EXAMPLE.deck;

/** A fight with a deck (section 9's unless named) at full health, on a dev seed. */
function start(f: FightKey, runSeed: number, g: Game = game, keys: readonly CardKey[] = DECK): GameState {
  const deck = keys.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));
  return encounterState(g, { caseId: fight(f), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: g.content.economy.maxHp }, runSeed);
}

const read = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });

/** The searching player's turn as a policy; a card's choice by the first way offered. */
function searcher(): Policy {
  const bot = makeBot(game, T2);
  bot.reset();
  return (_r, legal, state, g) => {
    if (state.screen.screen !== "encounter" || state.screen.enc.pending !== null) return legal[0]!;
    const key = bot.decide(observe(g, state), publicModel(g, state)).key;
    const l = legalAction(g, state, key);
    if (l === null) throw new Error(`t2 chose ${key}, which is not legal`);
    return l;
  };
}

// ---- promise 18 ----------------------------------------------------------------------------------------------------

/** A foe of the fight by its kind: the first standing. */
const uidOf = (es: EncSim, k: FoeKey): number => es.enc.enemies.find((e) => e.enemy === foe(k))!.uid;

/** A deck an Act 1 boss meets: section 9's and two cards more. */
const ACT1: readonly CardKey[] = [...DECK, "rivet_gun", "bellows"];
/** A deck the Act 2 boss meets: five more. */
const ACT2: readonly CardKey[] = [...ACT1, "semaphore", "firebox_blast", "cowcatcher", "double_shift", "mail_car"];

/**
 * A fight's first turn with a train of three cars (the first three cards of the hand coupled on flatcars 1 to 3, as the
 * whistle couples them), then what the foes do to it, each through its own word to the train; `worn` brings a foe down
 * to a health first.
 */
function planted(p: State, runSeed: number): GameState {
  const s = cloneState(start(p.fight, runSeed, game, p.deck));
  const es = read(s);
  if (p.worn !== undefined) {
    const e = es.enc.enemies.find((x) => x.enemy === foe(p.worn!.foe))!;
    e.hp = p.worn.hp;
  }
  const ctx = ctxOf(es, es.enc.mech![TRAIN] as unknown as TrainState);
  es.enc.piles.hand.slice(0, 3).forEach((h, i) => couple(ctx, { card: h.uid, flatcar: i + 1 }));
  p.does(ctx, es);
  return s;
}

/**
 * The searching player that takes a state's answer first: while an attack in hand can be played at the answer's foe,
 * it plays it there; otherwise the searching player's own choice.
 */
function answering(at: FoeKey): Policy {
  const t2 = searcher();
  return (r, legal, state, g) => {
    if (state.screen.screen === "encounter" && state.screen.enc.pending === null) {
      const target = state.screen.enc.enemies.find((e) => e.enemy === foe(at));
      const hit = legal.find((l) => l.action.t === "play" && target !== undefined && l.action.target === target.uid && g.content.cards[state.run.deck[l.action.card]!.card]?.type === "attack");
      if (hit !== undefined) return hit;
    }
    return t2(r, legal, state, g);
  };
}

type State = {
  readonly name: string;
  readonly fight: FightKey;
  readonly deck: readonly CardKey[];
  readonly worn?: { readonly foe: FoeKey; readonly hp: number };
  readonly does: (ctx: TrainCtx, es: EncSim) => void;
  readonly holds: (t: TrainState, es: EncSim) => boolean;
  /** The foe the answer plays attacks at, where the searching player alone does not take it (the header). */
  readonly answer?: FoeKey;
};

/**
 * Each state a foe can drive the train into (promise 18's list), planted on a fight whose foe makes it, with its answer:
 * Drag, a highball; a boarder, the train's hits; a car lost, its card comes round; the hook, its car's fall; the
 * Town's models, attacks played at the Town.
 *
 * The searching player takes the first three answers itself. It does not take the last two: from three cards on the
 * hook it wins none of six dev seeds, and played at the hook car first it wins all six; with two models standing it
 * aims at the models. So those two are played by the searching player that takes the answer first (`answering`), and
 * the searching player alone is held to ending the fight. The two bosses are worn first, for it is the state that is
 * asked about and not their size: at full health neither player beats them so on most dev seeds.
 */
const STATES: readonly State[] = [
  {
    name: "Drag 3 on a train of three: the Yard Bull's word",
    fight: "a1_gate",
    deck: DECK,
    does: (ctx, es) => enemyOpApply(ctx, "drag", 3, uidOf(es, "yard_bull")),
    holds: (t) => t.drag === 3,
  },
  {
    name: "a boarder on the front car: the Brand Inspector's word",
    fight: "a1_inspector",
    deck: DECK,
    does: (ctx, es) => enemyOpApply(ctx, "board:front", 0, uidOf(es, "brand_inspector")),
    holds: (t) => Object.keys(t.boarders).length === 1,
  },
  {
    name: "every carriage knocked loose: the Heelers' hits on the back carriage past Block",
    fight: "a1_heelers",
    deck: DECK,
    does: (ctx, es) => {
      for (let i = 0; i < 3; i++) carHit(ctx, { amount: 20, flags: ["car:rear"], source: uidOf(es, "heeler") }, 0);
    },
    holds: (t) => Object.keys(t.cars).length === 0,
  },
  {
    name: "three cards on the Hangman's hook, his engine stronger for each and worn to 75",
    fight: "a1_hangman",
    deck: ACT1,
    worn: { foe: "hangman", hp: 75 },
    does: (ctx, es) => {
      for (let i = 0; i < 3; i++) enemyOpApply(ctx, "hook:rear", 0, uidOf(es, "hook_car"));
    },
    holds: (t) => t.hook.length === 3,
    answer: "hook_car",
  },
  {
    name: "two of the Company Town's models standing, the Town worn to 30",
    fight: "a2_town",
    deck: ACT2,
    // It pays for its models with its own health: 23 for the first and 33 for the second, and stands at 30 once both do.
    worn: { foe: "company_town", hp: 86 },
    does: (ctx, es) => {
      for (let i = 0; i < 2; i++) enemyOpApply(ctx, "town", 8, uidOf(es, "company_town"));
    },
    holds: (t, es) => t.built === 2 && es.enc.enemies.filter((e) => e.enemy === foe("town_model")).length === 2,
    answer: "company_town",
  },
];

describe("promise 18 on the probe pack", () => {
  for (const p of STATES)
    it(`promise 18: ${p.name}, planted: ${p.answer === undefined ? "the searching player wins from it" : "the searching player taking its answer wins from it, and alone ends the fight"} on three dev seeds`, () => {
      const won: string[] = [];
      const alone: string[] = [];
      for (const sd of SEEDS.slice(0, 3)) {
        const s = planted(p, sd);
        const es = read(s);
        expect(p.holds(es.enc.mech![TRAIN] as unknown as TrainState, es)).toBe(true);
        won.push(playEncounter(game, s, rand(sd), { cap: 3000, deep: false, policy: p.answer === undefined ? searcher() : answering(p.answer) }).outcome);
        if (p.answer !== undefined) alone.push(playEncounter(game, s, rand(sd), { cap: 3000, deep: false, policy: searcher() }).outcome);
      }
      expect(won).toEqual(["victory", "victory", "victory"]);
      expect(alone.filter((o) => o === "capped")).toEqual([]);
    });
});

// ---- every fight ends ----------------------------------------------------------------------------------------------

/** Each fight on each seed, by a player: the fights left at the cap. */
function capped(g: Game, fights: readonly FightKey[], seeds: readonly number[], policy: () => Policy): string[] {
  const out: string[] = [];
  for (const f of fights) for (const sd of seeds) if (playEncounter(g, start(f, sd, g), rand(sd), { cap: 3000, deep: false, policy: policy() }).outcome === "capped") out.push(`${f} on ${sd}`);
  return out;
}

/** The pack with the Yard Bull undoing the train every turn and answering nothing: Drag past any train, all its health back, and Block no hand reaches, and no hit on Daisy, so nothing ends the fight. */
function undoer(g: Game): Game {
  const bull = g.content.enemies[foe("yard_bull")]!;
  const hold: Op[] = [
    { op: "mech", id: TRAIN, ev: "drag", n: 9 },
    { op: "mend", amount: 999, target: { sel: "self" } },
    { op: "gainBlock", amount: 999, target: { sel: "self" } },
  ];
  const actions = bull.pattern.actions.map((a) => ({ id: a.id, name: "Hold the Gate", effect: hold })) as unknown as typeof bull.pattern.actions;
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [bull.id]: { ...bull, pattern: { ...bull.pattern, actions } } } } };
}

describe("every fight of the probe ends", () => {
  it("promise 18: no fight is left at the cap: by the greedy player on 40 dev seeds, by the searching player on 20", () => {
    expect(capped(game, FIGHT_KEYS, SEEDS, () => greedyPolicy)).toEqual([]);
    expect(capped(game, FIGHT_KEYS, SEEDS.slice(0, 20), searcher)).toEqual([]);
  }, 1_200_000);

  it("break: a foe whose state undoes the train every turn with no answer, caught by promise 18's reading (and fights.every-fight-ends)", () => {
    expect(capped(undoer(game), ["a1_gate"], SEEDS.slice(0, 1), () => greedyPolicy)).toEqual([`a1_gate on ${SEEDS[0]!}`]);
  });
});

// ---- whole runs ----------------------------------------------------------------------------------------------------

describe("whole runs of the probe pack on the chart", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    it(`t2, ${difficulty}: every run ends, past its first fights in some, and every step holds Tier 0's invariants, deep`, () => {
      const stats = emptyStats();
      const fights: number[] = [];
      // Two: a run she wins is some twenty fights, each turn searched.
      for (const s of SEEDS.slice(0, 2)) {
        const row = playMeasuredRun(game, s, makeBot(game, T2), stats, { difficulty, cap: 40_000, tier0: "deep" });
        expect([s, row.result]).not.toEqual([s, "capped"]);
        fights.push(row.encounters);
      }
      expect(Math.max(...fights)).toBeGreaterThan(2);
    });

    it(`greedy, ${difficulty}: every run ends, and every step holds Tier 0's invariants, deep`, () => {
      for (const s of SEEDS.slice(0, 6)) {
        const r = playRun(game, s, difficulty, rand(s), { cap: 40_000, deep: true, policy: greedyPolicy });
        expect([s, r.result]).not.toEqual([s, "capped"]);
      }
    });
  }
});
