// The probe pack's slow tests (`pnpm game:soak`; T4 unit pack, round 2). Whole runs on the Site's plan from its first
// row to the run's end, on both difficulties, with Tier 0's deep invariants on every step: by the searching player
// (t2), which wins fights and so walks the plan, its rewards, its Rest, Read and Shop rooms and its Lockers; and by the
// greedy policy. And promise 24 on the probe's eight fights: under a player that plays every loud card it holds (what a
// first-time person does and the reference player does not, LN156), and with a deck of the three kept cards alone,
// every fight ends by its own rules. Dev seeds.
//
// These hold that every run and fight ends and every step is sound, not how far a run goes.

import { describe, expect, it } from "vitest";
import type { Game, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { faceOf, legalAction, observe } from "../../../packages/core/src/index.ts";
import type { Policy } from "../../../packages/sim/src/index.ts";
import { emptyStats, encounterState, greedyPolicy, makeBot, playEncounter, playMeasuredRun, playRun, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHT_KEYS, fightId } from "../content/keys.ts";
import type { FightKey } from "../content/keys.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { CAGE } from "../mechanics/types.ts";

const SEEDS = seedsOf("dev", 6);

/** The searching player with its thought bounded in work: unbounded, one move of a full Act 3 hand took it up to 46 s (2026-12-24). */
const searcher = () => makeBot(game, { bot: "t2", t2: { beam: 4, maxNodes: 24, chanceSamples: 0, habitSamples: 1, maxSteps: 300 } });

describe("whole runs of the probe pack on the Site's plan", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    it(`t2, ${difficulty}: every run ends, past the plan's first rows in some, and every step holds Tier 0's invariants, deep`, () => {
      const stats = emptyStats();
      const fights: number[] = [];
      for (const s of SEEDS) {
        const row = playMeasuredRun(game, s, searcher(), stats, { difficulty, cap: 40_000, tier0: "deep" });
        expect([s, row.result]).not.toEqual([s, "capped"]);
        fights.push(row.encounters);
      }
      expect(Math.max(...fights)).toBeGreaterThan(2);
    });

    it(`greedy, ${difficulty}: every run ends, and every step holds Tier 0's invariants, deep`, () => {
      for (const s of SEEDS) {
        const r = playRun(game, s, difficulty, rand(s), { cap: 40_000, deep: true, policy: greedyPolicy });
        expect([s, r.result]).not.toEqual([s, "capped"]);
      }
    });
  }
});

// ---- promise 24 ----------------------------------------------------------------------------------------------------

/** A card's Loud number at its face: the `n` of its last operation, the cage's `loud` (cage/cards.ts `faceOf`). */
function loudOf(g: Game, s: GameState, l: LegalAction): number {
  if (l.action.t !== "play") return -1;
  const face = faceOf(g, s.run, l.action.card);
  const last = face?.effect[face.effect.length - 1];
  return last?.op === "mech" && last.id === CAGE && last.ev === "loud" && typeof last.n === "number" ? last.n : 0;
}

/**
 * A player that plays every loud card it holds, loudest first, then every quiet one, each aimed card at the loose thing
 * nearest its nerve (the least nerve left), and ends the turn on the payload `hold` takes where it is listed (`hold`
 * names a door held, never a burst) or the first listed. It plays any choice a card asks by the first way offered.
 */
function loudPlayer(hold: boolean): Policy {
  return (_r, legal, state, g) => {
    if (state.screen.screen !== "encounter") return legal[0]!;
    if (state.screen.enc.pending !== null) return legal[0]!;
    const hp = new Map<number, number>(state.screen.enc.enemies.map((e) => [e.uid, e.hp]));
    /** The nerve its target has left, 0 for a card with none. */
    const left = (l: LegalAction): number => (l.action.t === "play" && l.action.target !== null ? (hp.get(l.action.target) ?? 0) : 0);
    const plays = legal.filter((l) => l.action.t === "play").sort((a, b) => loudOf(g, state, b) - loudOf(g, state, a) || left(a) - left(b));
    if (plays.length > 0) return plays[0]!;
    const ends = legal.filter((l) => l.action.t === "endTurn");
    return (hold ? ends.find((l) => l.action.t === "endTurn" && l.action.payload === "hold") : undefined) ?? ends.find((l) => l.action.t === "endTurn" && l.action.payload === "press") ?? ends[0]!;
  };
}

/** The searching player's turn as a policy, where it is asked; a card's choice by the first way offered. */
function botPolicy(): Policy {
  const bot = searcher();
  bot.reset();
  return (_r, legal, state, g) => {
    if (state.screen.screen !== "encounter" || state.screen.enc.pending !== null) return legal[0]!;
    const key = bot.decide(observe(g, state), publicModel(g, state)).key;
    const l = legalAction(g, state, key);
    if (l === null) throw new Error(`t2 chose ${key}, which is not legal`);
    return l;
  };
}

/** The starter's kept cards alone (2.2): three Put Up Bars, two Duck and Hello, Everybody!. */
const KEPT_DECK = STARTER.filter((k) => (["put_up_bars", "duck", "hello"] as readonly KindKey[]).includes(k));

/** Each of the eight fights on a few dev seeds, under a policy, with a deck: the outcomes, and none run to the cap. */
function promise24(policy: () => Policy, deck: readonly KindKey[]): Readonly<Record<FightKey, readonly string[]>> {
  const out = {} as Record<FightKey, string[]>;
  for (const f of FIGHT_KEYS) {
    out[f] = [];
    for (const sd of SEEDS.slice(0, 3)) {
      const start = encounterState(game, { caseId: fightId(f), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, sd);
      const r = playEncounter(game, start, rand(sd), { cap: 3000, deep: false, policy: policy() });
      out[f].push(r.outcome);
    }
  }
  return out;
}

const capped = (o: Readonly<Record<FightKey, readonly string[]>>): string[] => FIGHT_KEYS.flatMap((f) => (o[f].includes("capped") ? [f] : []));

describe("promise 24 on the probe's eight fights", () => {
  it("promise 24: no fight is left that he can neither win nor lose: a player that plays every loud card it holds, the door pressed or held, ends every fight", () => {
    for (const hold of [false, true]) {
      const o = promise24(() => loudPlayer(hold), STARTER);
      expect([hold, capped(o)]).toEqual([hold, []]);
    }
  });

  it("promise 24: a deck of the three kept cards alone ends every fight, for the searching player and the one that plays every loud card", () => {
    expect(KEPT_DECK).toHaveLength(6);
    for (const [name, policy] of [["t2", botPolicy], ["loud", () => loudPlayer(false)]] as const) {
      const o = promise24(policy, KEPT_DECK);
      expect([name, capped(o)]).toEqual([name, []]);
      // It cages the cold open's room of three moths (9: it wins every Act 1 room and loses to the boss).
      if (name === "t2") expect(o.moths).toContain("victory");
    }
  });
});
