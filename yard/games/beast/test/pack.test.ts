// The probe pack's own test (T4 unit pack; it replaces the scaffold's): what the pack holds, and whole runs played in
// the text game through its own path, on the Site's plan: the screen as text, the actions as a person types them (a
// listed number, or a fight's action typed as its key), and what happened, until the run is over, on each difficulty.
// The soak (game.soak.test.ts) plays whole runs by the sim's players.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState, Op } from "../../../packages/core/src/index.ts";
import { newRun, observe, seed, statusTableFaults, step, unusedParts } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import * as pack from "../content/index.ts";
import { PREFIX, game } from "../content/index.ts";
import { COUNTED, FIGHT_KEYS, THING_KEYS, fightId, thingId, trophyId } from "../content/keys.ts";
import type { ThingKey } from "../content/keys.ts";
import { PLAN } from "../content/map.ts";
import { TROPHIES } from "../content/relics.ts";
import { DARE_TUNING } from "../mechanics/dare/tuning.ts";
import { KINDS, STARTER, kindId } from "../mechanics/pen/cards.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { PEN_TUNING } from "../mechanics/pen/tuning.ts";
import type { BeastTuning, ThingData } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";

/** A small seeded generator: the same seed types the same commands. */
function typist(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type TextRun = { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string>; readonly fights: number };

/**
 * One run in the text game, typed by a seeded player: on a fight's turn, the action the sim's greedy player would take,
 * typed as its key (a card played at random loses the first fight before the plan's second row: the player who plays
 * every card wins about one fight in twenty, synthesis 14.2); everywhere else a listed action by number.
 */
function playInText(runSeed: number, difficulty: Difficulty): TextRun {
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  const player: Bot = makeBot(game, { bot: "greedy" });
  player.reset();
  let commands = 0;
  let fights = state.screen.screen === "encounter" ? 1 : 0;
  const screens = new Set<string>();
  while (state.screen.screen !== "over") {
    if (commands > 20_000) throw new Error(`seed ${runSeed}: no end after ${commands} commands`);
    const obs = observe(game, state);
    expect(renderObservation(obs).length).toBeGreaterThan(0);
    screens.add(state.screen.screen);
    const named = actionNames(obs);
    expect(named.length).toBeGreaterThan(0);
    const fighting = state.screen.screen === "encounter" && state.screen.enc.pending === null;
    const typed = fighting ? player.decide(obs, publicModel(game, state)).key : String(1 + Math.floor(pick() * named.length));
    const parsed = parseCommand(typed, named, obs);
    if (!parsed.ok) throw new Error(`seed ${runSeed}: ${typed}: ${parsed.error}`);
    const r = step(game, state, parsed.legal.action, { events: true });
    if (!r.ok) throw new Error(`seed ${runSeed}: rejected ${parsed.legal.key}: ${r.rejected.reason}`);
    narrate(r.events, obs, observe(game, r.state));
    if (state.screen.screen !== "encounter" && r.state.screen.screen === "encounter") fights++;
    state = r.state;
    commands++;
  }
  return { result: state.screen.result, commands, screens, fights };
}

// The simulation's things as the pack ports them (docs/yard/beast/mechanic/synthesis/sim.py `FOES`, round 3), written
// out here so a pack that drifts from them fails: nerve, strain, class, and each move's hit and times, in order.
const SIM_FOES: Readonly<Record<ThingKey, readonly [number, number, ThingData["cls"], readonly (readonly [number, number])[]]>> = {
  moth: [8, 6, "safe", [[5, 1], [7, 1]]],
  chair: [8, 5, "safe", [[6, 1], [6, 1]]],
  guard: [14, 8, "euclid", [[8, 1], [11, 1]]],
  hands: [10, 7, "euclid", [[3, 2], [9, 1]]],
  rats: [19, 11, "euclid", [[4, 3], [6, 1]]],
  eyes: [29, 18, "keter", [[10, 1], [6, 1], [14, 1]]],
  monitor: [34, 21, "keter", [[14, 1], [8, 1], [18, 1]]],
  // T5 r1, F3 (LN74): he starts at once with Ready or Not, then Seek, Peek and One, Two, where he counts on by 3, so
  // each turn round he hits harder. The simulation's were 8, 10, 6 twice and 24, and he landed nothing.
  counting: [68, 38, "keter", [[18, 1], [21, 1], [12, 2], [16, 1]]],
};
/** What each move counts on by (content/keys.ts `COUNTED` on himself): every move of the Counting Man's (T5 r2, L2). */
const COUNTS: readonly (readonly [ThingKey, number, number])[] = [["counting", 0, 3], ["counting", 1, 3], ["counting", 2, 3], ["counting", 3, 3]];
/** The probe's two additions to the simulation's things (the T4 architect): the guard's second move cuts 2 bars, the Hall Monitor's third shuts the door. */
const PEN_MOVES: readonly (readonly [ThingKey, number, string, number])[] = [
  ["guard", 1, "cut", 2],
  ["monitor", 2, "shut", 0],
];
/** sim.py `FIGHTS`: the eight fights and their things, by keys.ts's keys. */
const SIM_FIGHTS: Readonly<Record<(typeof FIGHT_KEYS)[number], readonly ThingKey[]>> = {
  moths: ["moth", "moth", "moth"],
  guards: ["guard", "guard"],
  drain: ["hands", "hands", "moth"],
  chairs: ["chair", "chair", "guard"],
  drains: ["rats", "moth"],
  eyes: ["eyes", "moth"],
  monitor: ["monitor", "guard"],
  boss: ["counting", "moth", "moth"],
};

const thing = (k: ThingKey) => game.content.enemies[thingId(k)]!;
const penOps = (effect: readonly Op[]) => effect.flatMap((op) => (op.op === "mech" && op.id === "pen" ? [[op.ev, op.n] as const] : []));

describe("the probe pack", () => {
  it("is beast's own: named beast-probe, every key of its tables beast's, with no scaffold mark left", () => {
    expect(game.content.name).toBe("beast-probe");
    expect("scaffold" in pack).toBe(false);
    expect(scaffoldIn(game)).toEqual({ named: false, keys: [] });
    const c = game.content;
    for (const table of [c.cards, c.relics, c.enemies, c.cases, c.leads, c.flags, c.people]) for (const key of Object.keys(table)) expect(key.startsWith(PREFIX)).toBe(true);
  });

  it("holds section 3's 32 kinds and one junk card, the starter, the eight things and the ten trophies", () => {
    const cards = Object.values(game.content.cards);
    expect(cards.filter((c) => c.type !== "junk").map((c) => c.id).sort()).toEqual((Object.keys(KINDS) as KindKey[]).map(kindId).sort());
    expect(Object.keys(KINDS)).toHaveLength(32);
    expect(cards.filter((c) => c.type === "junk").map((c) => c.id)).toEqual([game.content.hardJunk]);
    expect(game.content.starterDeck).toEqual(STARTER.map(kindId));
    expect(Object.keys(game.content.enemies).sort()).toEqual(THING_KEYS.map(thingId).sort());
    expect(Object.keys(game.content.relics).sort()).toEqual(TROPHY_KEYS.map(trophyId).sort());
  });

  it("each thing at the simulation's nerve, strain, class and hits, with the pen's two words the probe adds", () => {
    for (const k of THING_KEYS) {
      const e = thing(k);
      const [nerve, strain, cls, hits] = SIM_FOES[k];
      const data = e.mech?.["pen"] as ThingData | undefined;
      const moves = e.pattern.actions.map((a) => a.effect.flatMap((op) => (op.op === "attack" ? [[op.amount, op.times]] : [])));
      expect([k, e.hp, data?.strain, data?.cls, moves]).toEqual([k, nerve, strain, cls, hits.map((h) => [h])]);
      expect([k, e.pattern.then.kind, e.pattern.opener]).toEqual([k, "cycle", []]);
    }
    const said = THING_KEYS.flatMap((k) => thing(k).pattern.actions.flatMap((a, i) => penOps(a.effect).map(([ev, n]) => [k, i, ev, n] as const)));
    expect(said).toEqual(PEN_MOVES);
    const counted = THING_KEYS.flatMap((k) =>
      thing(k).pattern.actions.flatMap((a, i) => a.effect.flatMap((op) => (op.op === "applyStatus" && op.status === COUNTED && op.target.sel === "self" ? [[k, i, op.stacks] as const] : []))),
    );
    expect(counted).toEqual(COUNTS);
  });

  it("each of the eight fights holds the simulation's things, at its tier, and is won by clearing its room", () => {
    for (const f of FIGHT_KEYS) {
      const c = game.content.cases[fightId(f)];
      expect([f, c?.enemies.map((s) => s.enemy), c?.beats]).toEqual([f, SIM_FIGHTS[f].map(thingId), []]);
    }
    const opens = [fightId("moths"), fightId("guards"), fightId("drain")];
    expect(game.content.acts.map((a) => [a.coldOpens, a.boss.fallback])).toEqual([[opens, fightId("boss")]]);
    // The plan's first row deals the act's cold opens, and no other.
    const first = PLAN.kinds[PLAN.spacing!.through![0]!]!.does;
    expect(first.does === "fight" ? first.cases : null).toEqual(opens);
  });

  it("each trophy is a relic of its name, with its words, and no passives: the modules read it by id", () => {
    for (const k of TROPHY_KEYS) {
      const r = game.content.relics[trophyId(k)]!;
      expect([k, r.name, r.passives]).toEqual([k, TROPHIES[k].name, { triggers: [], statics: [] }]);
      expect(TROPHIES[k].says).toMatch(/^[A-Z].*\.$/);
    }
  });

  it("has no energy, health that carries, a hand cap above the biggest hand of a deck of every kind, and the cards' numbers", () => {
    const { economy } = game.content;
    expect([economy.energy, economy.maxHp, economy.healAfterCase]).toEqual([0, 70, { regular: 0, hard: 0 }]);
    expect(unusedParts(game)).toEqual(expect.arrayContaining(["energy", "drunk", "spendLimit"]));
    // A deck of one of every kind draws half of it, and every card in it that draws adds its most (2.2).
    const all = Object.keys(KINDS) as KindKey[];
    const draws = all.reduce((n, k) => n + KINDS[k].upgraded.ops.reduce((d, o) => d + ("draw" in o ? o.draw : "pen" in o && o.pen === "drawByHeld" ? o.n : 0), 0), 0);
    expect(economy.handCap).toBeGreaterThanOrEqual(Math.ceil(all.length / 2) + draws);
    expect(economy.playsPerTurn.limit).toBeGreaterThanOrEqual(economy.handCap);
    expect(economy.gold).toEqual({ normal: 0, elite: 0, boss: 0 });
  });

  it("states the chassis's fields off, the better face as tier 1, a played card kept out, Shaken a quarter, and both modules' tunings", () => {
    const t = game.content.tuning as BeastTuning;
    expect([t.spendLimit, t.topTier, t.starterTier, t.playedStaysOut, t.shakenBps]).toEqual([0, 1, 0, true, 7500]);
    expect(t.mech).toEqual({ pen: PEN_TUNING, dare: DARE_TUNING });
  });

  it("plays the pen and the dare on the Site's plan, in the game's words and statuses", () => {
    expect([game.rules.mechanics.defining.id, game.rules.mechanics.risk?.id]).toEqual(["pen", "dare"]);
    expect(game.content.map).toBe(PLAN);
    expect(game.words).toMatchObject({ hero: "the Beast", health: "nerve left", heroHealth: "health", caged: "is shut in", beat: "cage", pass: "win", passed: "won" });
    expect(statusTableFaults(game.statuses!)).toEqual([]);
    const shaken = game.statuses!.find((s) => s.id === "shaken");
    const riled = game.statuses!.find((s) => s.id === "riled");
    expect([shaken?.behaviour, shaken?.ticks, riled?.behaviour, riled?.ticks]).toEqual(["dealsLess", "never", "hitBonus", "sideEnd"]);
    // The turn search's leaf reads a unit's statuses by the classic four's keys (ask T4-leaf-statuses).
    expect(game.statuses!.map((s) => s.id)).toEqual(expect.arrayContaining(["grit", "exposed", "shaken", "bleeding"]));
  });

  it("plays whole runs in the text game on the Site's plan to their end, on both difficulties, past a fight to its reward and the plan", () => {
    const screens = new Set<string>();
    let fights = 0;
    for (const difficulty of ["regular", "hard"] as const) {
      const run = playInText(seedsOf("dev", 1)[0]!, difficulty);
      expect(["won", "lost"]).toContain(run.result);
      fights = Math.max(fights, run.fights);
      for (const x of run.screens) screens.add(x);
    }
    expect(fights).toBeGreaterThan(1);
    expect([...screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
});
