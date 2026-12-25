// The pack's own test: what it holds, the fights it deals on the chart of the line (content/map.ts; test/chart.test.ts
// holds the chart itself), what it offers, and whole runs played in the text game through its own path: the screen as
// text, the actions as a person types them (a listed number, or a fight's action typed as its key), and what happened,
// until the run is over, on each difficulty. The soak (game.soak.test.ts) plays whole runs by the sim's players.
//
// It names no number of cards, foes, fights or fittings: a new one is a row in its own file, and what each says and does
// is tested beside its kind (test/cards/, test/foes/, test/fittings.test.ts).

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { newRun, observe, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import * as pack from "../content/index.ts";
import { game } from "../content/index.ts";
import { FITTING_KEYS, card, fitting } from "../content/keys.ts";

const DEV = seedsOf("dev", 4);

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

type TextRun = { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string>; readonly fights: number; readonly acts: number };

/**
 * One run in the text game, typed by a seeded player: on a fight's turn, the action the sim's greedy player would take,
 * typed as its key (a card played at random loses the first fight); everywhere else a listed action by number.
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
    // The greedy player lets a fight that can't hurt it go on for ever: say which, rather than play it to the limit above.
    if (state.screen.screen === "encounter" && state.screen.enc.turn > 100) throw new Error(`seed ${runSeed}: ${state.screen.enc.key} has no end: it is on turn ${state.screen.enc.turn}`);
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
  return { result: state.screen.result, commands, screens, fights, acts: state.run.act };
}

describe("the probe pack", () => {
  const c = game.content;

  // One test a run, so `-t "seed <n>"` plays each in a process of its own: four in one test passed a minute's limit on a slow machine.
  const runs = new Map<number, TextRun>();
  it.each(DEV)("plays a whole run in the text game to its end: seed %i", (s) => {
    const run = playInText(s, s % 2 === 0 ? "hard" : "regular");
    runs.set(s, run);
    expect(run.result === "won" || run.result === "lost").toBe(true);
    // Past the first fight: its reward and the board between fights.
    if (run.fights > 1) expect([...run.screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
});

// Regressions (a player's run, 2026-12-22): after a hard fight both fittings offered would have hurt his train and one had
// to be taken; and his first two shops sold ten cards, none of which hits.
describe("what the road offers", () => {
  it("lets a hard fight's fittings be left", () => {
    const s = structuredClone(newRun(game, { seed: seed(3), difficulty: "hard" }));
    const options = FITTING_KEYS.slice(0, 2).map(fitting);
    const page: GameState = { ...s, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options }], later: [], followUps: [], bossClosed: false } };
    const left = step(game, page, { t: "leaveRelic" });
    expect(left.ok && left.state.run.relics).toEqual(s.run.relics);
  });

  it("sells a card that hits in every shop", () => {
    for (const n of DEV)
      for (const act of [1, 2, 3])
        for (let fenceVisits = 0; fenceVisits < 6; fenceVisits++) {
          const { run } = newRun(game, { seed: seed(n), difficulty: "hard" });
          const stock = rollFenceStock(game, { ...run, act, fenceVisits } as typeof run);
          expect(stock.cards.some((c) => game.content.cards[c.offer.card]?.type === "attack"), `seed ${n}, act ${act}, shop ${fenceVisits + 1}`).toBe(true);
        }
  });
});
