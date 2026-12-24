// The King's Tongue says "Three things each: play a fourth card and the guards come". They came with the third: a card had been
// counted by the time it was asked. A player had played three and then drunk from a jar, and took it for the jar (2026-12-23).
// A jar is drunk and not played: it counts for no foe.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { createLog, gainFavor, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
const does = (state: GameState, wants: (a: Action) => boolean): GameState => {
  const found = legalActions(game, state).find(({ action }) => wants(action));
  if (found === undefined) throw new Error("not to be had");
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
};
const isJar = (state: GameState, a: Action): boolean => a.t === "play" && (state.run.deck[a.card]!.card as string).startsWith("jar_");
const plays = (state: GameState): GameState => does(state, (a) => a.t === "play" && !isJar(state, a));
const drinks = (state: GameState): GameState => does(state, (a) => isJar(state, a));

/** A fight, her hand all Cuts, energy enough, and Strong Drink on her, which does nothing to anybody. */
function facing(caseId: string, at: number): GameState {
  const state = newRun(game, { seed: seed(at), difficulty: "hard", deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never), log = createLog(false);
  state.run.act = Number(caseId.slice(1, 2)) as never;
  gainFavor({ game, state, log } as never, "spirit" as never);
  startEncounter({ game, state, log }, { caseId: caseId as never, soured: false, street: null });
  enc(state).player.energy = 9;
  return state;
}
const marks = (state: GameState): string => {
  const { screen } = observe(game, state);
  return screen.view === "encounter" ? JSON.stringify(screen.enemies.map((e) => [e.intent?.action, e.traits])) : "over";
};

describe("three things each", () => {
  const told = Array.from({ length: 40 }, (_, i) => facing("a3_tongue", i + 1)).find((s) => marks(s).includes("Three things each"))!;
  it("lets her play three cards and drink, and has the guards in with the fourth card", () => {
    const three = plays(plays(plays(told)));
    expect(marks(three)).not.toContain("Broken");
    const drunk = drinks(three);
    expect(marks(drunk)).not.toContain("Broken");
    expect(marks(plays(drunk))).toContain("Broken");
  });
});

describe("a jar", () => {
  it.each(Object.keys(game.content.cases))("is no card to anybody in %s", (id) => {
    const one = facing(id, 1), two = plays(one);
    expect(marks(drinks(one))).toBe(marks(one));
    if (two.screen.screen === "encounter") expect(marks(drinks(two))).toBe(marks(two));
  });
});
