// How Perkin Loy fights is drawn, a way for each run, and every way ends in the same place: on the floor, spared or not.
// Card for card: what Loy does at the end of a turn is counted off the cards she played in it, and stands over Loy's head from the
// first of them on.
// Her squire: a card that comes back to her hand sells Shell for energy, and on turn five Loy has all of it on and hits her with it.

import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { createLog, dealtAct, gainFavor, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { LEFT } from "../content/story.ts";
import { LOYS } from "../mechanics/beasts/loy.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** The fight, with these cards in her hand and energy for all of them. */
function facing(fight: string, hand: string, { flags = [], jars = [], of = game }: { readonly flags?: readonly string[]; readonly jars?: readonly string[]; readonly of?: typeof game } = {}): GameState {
  const state = newRun(of, { seed: seed(5), difficulty: "regular", relics: [], deck: hand.split(" ").map((card) => ({ card, upgraded: false })) } as never);
  Object.assign(state.run, { act: 3, hp: 900, maxHp: 900, flags: [...flags] });
  const sim = { game: of, state, log: createLog(false) };
  for (const jar of jars) gainFavor(sim, jar as never);
  startEncounter(sim, { caseId: fight as never, soured: false, street: null });
  enc(state).player.energy = 20;
  return state;
}
const does = (state: GameState, key: (k: string) => boolean): GameState => {
  const found = legalActions(game, state).find((l) => key(l.key as string));
  if (found === undefined) throw new Error("it cannot be done");
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
};
const plays = (state: GameState, card: string): GameState => {
  const uid = enc(state).piles.hand.find((h) => (state.run.deck[h.uid]?.card as string) === card)?.uid;
  return does(state, (k) => k.startsWith(`play:${uid}`));
};
const moults = (state: GameState): GameState => does(state, (k) => k.startsWith("mech:") && k.includes("moult"));
const ends = (state: GameState): GameState => does(state, (k) => k.startsWith("endTurn"));
/** Every blow that comes at her as she ends the turn now, in its turn. */
function blows(state: GameState): readonly number[] {
  const found = legalActions(game, state).find((l) => l.action.t === "endTurn")!, done = step(game, state, found.action), out: number[] = [];
  const walk = (entries: readonly LogEntry[]): void => { for (const x of entries) if ("block" in x) walk(x.children); else if (x.e === "hit" && x.target.unit === "player") out.push(x.amount); };
  if (done.ok) walk(done.events);
  return out;
}
/** What stands over Loy's head: how hard, how often, and the Shell. */
function over(state: GameState): string {
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("no fight");
  return screen.enemies[0]!.intent!.parts.map((p) => (p.part === "hit" ? `${p.perHit} x${p.hits}` : p.part === "mech" ? `${p.ev} ${p.n}` : p.part)).join(", ");
}

describe("the way Loy fights", () => {
  it.each(LOYS.filter((id) => id !== "a3_loy"))("ends on the floor, and she spares Loy or does not: %s", (fight) => {
    const first = facing(fight, "cut cut cut cut cut");
    enc(first).enemies[0]!.hp = 1;
    const down = plays(ends(first), "cut");
    expect(enc(down).enemies.map((e) => e.enemy)).toEqual(["loy"]);
    expect(plays(down, "cut").run.flags).toContain(LEFT.dead);
    const gone = ends(ends(down));
    expect(gone.run.flags).toContain(LEFT.alive);
    expect(gone.run.flags).not.toContain(LEFT.dead);
  });
});

describe("your squire", () => {
  const begins = (hand = "plate plate plate plate plate"): GameState => facing("a3_loy_squire", hand);
  const offered = (state: GameState): number => enc(state).piles.hand.filter((h) => (state.run.deck[h.uid]?.card as string) === "offer").length;
  const can = (state: GameState): boolean => legalActions(game, state).some((l) => l.action.t === "play" && (state.run.deck[l.action.card]?.card as string) === "offer");
  const hands = (state: GameState): GameState => { enc(state).player.block = TAKES; return plays(state, "offer"); };
  /** What one takes, and each of Loy's own two blows on turn five: the numbers are the game's to change. */
  const TAKES = ((state) => { enc(state).player.block = 500; return 500 - enc(plays(state, "offer")).player.block; })(begins());
  const OWN = Number(/^(\d+) x2$/.exec(over([1, 2, 3, 4].reduce((s) => ends(s), begins())))![1]);

  /** Each of the two with so many handed over. */
  const each = (times: number): number => OWN + (times * TAKES) / 2;

  it.each([[0], [1], [3]])("on turn five Loy hits twice with half of it each, wears it and offers no more: handed over %i times", (times) => {
    let state = begins();
    for (let n = 0; n < times; n++) state = hands(state);
    for (const _ of [2, 3, 4]) state = ends(state);
    const last = ends(state);
    expect(enc(last).turn).toBe(5);
    expect(enc(last).enemies[0]).toMatchObject({ enemy: "loy_dressed", block: times * TAKES });
    expect(over(last)).toBe(`${each(times)} x2`);
    expect(blows(last)).toEqual([each(times), each(times)]);
    // The claw comes in one turn: the turn after it is the next move of the order, and it came again (2026-12-24, filmed).
    expect(observe(game, ends(last)).screen).toMatchObject({ enemies: [{ intent: { action: "cuts" } }] });
    expect([last, ends(last), ends(ends(last))].map(offered)).toEqual([0, 0, 0]);
  });
  const told = (s: GameState) => { const { screen } = observe(game, s); if (screen.view !== "encounter") throw new Error("no fight"); return (screen.enemies[0]!.traits ?? []).find((t) => t.id === "inTurns" || t.id === "next") as unknown as { readonly id: string; readonly n: number; readonly turns?: number }; };
});
