// The probe pack's own test (T4 unit pack; it replaces the scaffold's): what the pack holds, and whole runs played in
// the text game through its own path: the screen as text, the actions as a person types them (a listed number, or a
// row typed as its key), and what happened, until the run is over: one run on each difficulty. The soak
// (game.soak.test.ts) plays whole runs by the sim's players.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import * as pack from "../content/index.ts";
import { PREFIX, game } from "../content/index.ts";
import { FIGHTS } from "../content/fights.ts";
import { FOE_KEYS } from "../content/foes.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";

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

/**
 * What the typist types on a fight's turn: the row the searching player (the sim's t2) would lay, typed as its key,
 * `endTurn:<row>`, which the text game takes though its list shows only the short rows. A row of the typist's own
 * choosing loses the first fight before the board is ever seen.
 */
function rowTyped(state: GameState, player: Bot): string {
  return player.decide(observe(game, state), publicModel(game, state)).key;
}

type TextRun = { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string>; readonly fights: number };

/** One run in the text game, typed by a seeded player: the searching player's row on a fight's turn, otherwise a listed action by number. */
function playInText(runSeed: number, difficulty: Difficulty): TextRun {
  let state = newRun(game, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  const player = makeBot(game, { bot: "t2" });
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
    const typed = state.screen.screen === "encounter" && state.screen.enc.pending === null ? rowTyped(state, player) : String(1 + Math.floor(pick() * named.length));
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

describe("the probe pack", () => {
  it("is delve's own: named delve-probe, every key of its tables delve's, with no scaffold mark left", () => {
    expect(game.content.name).toBe("delve-probe");
    expect("scaffold" in pack).toBe(false);
    expect(scaffoldIn(game)).toEqual({ named: false, keys: [] });
    const c = game.content;
    for (const table of [c.cards, c.enemies, c.cases, c.leads, c.flags]) for (const key of Object.keys(table)) expect(key.startsWith(PREFIX)).toBe(true);
  });

  it("holds the twenty kinds of section 3 and one junk card, the simulation's seventeen foes and twenty fights, and the starter", () => {
    const cards = Object.values(game.content.cards);
    expect(cards.filter((c) => c.type !== "junk").map((c) => c.id).sort()).toEqual(Object.keys(KINDS).map((k) => kindId(k as keyof typeof KINDS)).sort());
    expect(cards.filter((c) => c.type === "junk")).toHaveLength(1);
    expect(Object.keys(game.content.enemies)).toHaveLength(FOE_KEYS.length);
    expect(FOE_KEYS).toHaveLength(17);
    expect(Object.keys(game.content.cases)).toHaveLength(FIGHTS.length);
    expect(FIGHTS.map((f) => f.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(game.content.starterDeck).toEqual(STARTER.map(kindId));
    expect(game.content.acts.map((a) => a.name)).toEqual(["The Fell", "The Salt", "The Noon Hall"]);
  });

  it("plays whole runs in the text game to their end, on both difficulties, past the first fight to its reward and the board", () => {
    const screens = new Set<string>();
    for (const difficulty of ["regular", "hard"] as const) {
      const run = playInText(2, difficulty);
      expect(["won", "lost"]).toContain(run.result);
      expect(run.fights).toBeGreaterThan(1);
      for (const x of run.screens) screens.add(x);
    }
    expect([...screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
});
