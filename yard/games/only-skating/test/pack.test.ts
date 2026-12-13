// The scaffold pack's own test (BUILD.md Y1). `pnpm yard new` copies it to `yard/games/<id>/test/pack.test.ts`, where
// vitest's `game` project runs it in `pnpm game`. It plays whole runs through the text game's own path: the screen
// as text, the actions by number as a person types them, and what happened, until the run is over.

import { describe, expect, it } from "vitest";
import { newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { SCAFFOLD_NAME, SCAFFOLD_PREFIX, game, scaffold } from "../content/index.ts";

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
 * One run in the text game, typed by a seeded player who plays a card when the screen lists one and otherwise picks
 * among the listed actions, by number.
 */
function playInText(runSeed: number, difficulty: "regular" | "hard"): { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string> } {
  let state = newRun(game, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  let commands = 0;
  const screens = new Set<string>();
  while (state.screen.screen !== "over") {
    if (commands > 20_000) throw new Error(`seed ${runSeed}: no end after ${commands} commands`);
    const obs = observe(game, state);
    expect(renderObservation(obs).length).toBeGreaterThan(0);
    screens.add(state.screen.screen);
    const named = actionNames(obs);
    expect(named.length).toBeGreaterThan(0);
    const numbers = named.map((_, i) => i + 1);
    const plays = numbers.filter((n) => named[n - 1]!.legal.action.t !== "endTurn");
    const from = plays.length > 0 ? plays : numbers;
    const parsed = parseCommand(String(from[Math.floor(pick() * from.length)]), named, obs);
    if (!parsed.ok) throw new Error(`seed ${runSeed}: ${parsed.error}`);
    const r = step(game, state, parsed.legal.action);
    if (!r.ok) throw new Error(`seed ${runSeed}: rejected ${parsed.legal.key}: ${r.rejected.reason}`);
    narrate(r.events, obs, observe(game, r.state));
    state = r.state;
    commands++;
  }
  return { result: state.screen.result, commands, screens };
}

describe("the scaffold's pack", () => {
  it("is marked as the scaffold's, every key of its tables included", () => {
    expect(scaffold.by).toBe("yard new");
    expect(game.content.name).toBe(SCAFFOLD_NAME);
    const c = game.content;
    for (const table of [c.cards, c.enemies, c.cases, c.leads]) for (const key of Object.keys(table)) expect(key.startsWith(SCAFFOLD_PREFIX)).toBe(true);
  });

  it("is small: a handful of plain cards and one enemy", () => {
    expect(Object.values(game.content.cards).filter((c) => c.type !== "junk")).toHaveLength(5);
    expect(Object.keys(game.content.enemies)).toHaveLength(1);
  });

  it("plays whole runs in the text game to their end, on both difficulties", () => {
    const results = new Set<string>();
    const screens = new Set<string>();
    for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const run = playInText(s, s % 2 === 0 ? "hard" : "regular");
      results.add(run.result);
      for (const x of run.screens) screens.add(x);
    }
    expect([...results].every((r) => r === "won" || r === "lost")).toBe(true);
    // Past the first fight: its reward, the board between fights, and the days off.
    expect([...screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
});
