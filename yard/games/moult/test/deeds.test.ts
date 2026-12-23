// What beasts of the later rooms do that is no blow in its turn, each set off by what a strong hand does on turns 1 and 2: the
// Barber-Surgeon sews up whoever ends a turn in Shell, the Master Gunner fires as it falls. Of each: the rule, its sign, and that what the page says it costs is what it costs.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { costAfter } from "../mechanics/ends.ts";
import type { MoultView } from "../mechanics/moult.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** A fight, her deck these cards, all in her hand, so much Shell on her and more health than anything here takes. */
function facing(fight: string, cards: readonly string[], shell = 30, n = 4): GameState {
  const state = newRun(game, { seed: seed(n), difficulty: "hard", deck: cards.map((card) => ({ card, upgraded: false })) } as never);
  Object.assign(state.run, { act: Number(fight[1]), relics: [], hp: 200, maxHp: 200 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
  Object.assign(enc(state).player, { energy: 9, block: shell });
  return state;
}
const foe = (state: GameState, kind: string) => enc(state).enemies.find((e) => (e.enemy as string).startsWith(kind))!;
const seen = (state: GameState) => {
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen;
};
/** The signs that stand on it, and what it is about to do. */
const signs = (state: GameState, kind: string): readonly string[] => { const e = seen(state).enemies.find((x) => (x.enemy as string).startsWith(kind))!; return (e.traits ?? []).map((t) => t.id as string); };
const shows = (state: GameState, kind: string): string => foe(state, kind).intent!.action as string;
type Which = (a: ReturnType<typeof legalActions>[number]["action"]) => boolean;
function does(state: GameState, which: Which): GameState {
  const found = legalActions(game, state).find(({ action }) => which(action));
  if (found === undefined) throw new Error("not to be done");
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
}
const card = (state: GameState, name: string, uid?: number): Which => (a) => a.t === "play" && state.run.deck[a.card]!.card === (name as never) && (uid === undefined || a.target === uid);
const play = (state: GameState, name: string, uid?: number): GameState => does(state, card(state, name, uid));
const MOULTS: Which = (a) => a.t === "mech", ENDS: Which = (a) => a.t === "endTurn";
const moult = (state: GameState): GameState => does(state, MOULTS);
const ended = (state: GameState): GameState => does(state, ENDS);
/** What the page says it costs her to do this and end her turn, and what it costs. */
function cost(state: GameState, which: Which): { readonly said: number; readonly is: number } {
  const said = costAfter(game, state, legalActions(game, state).find(({ action }) => which(action))!.key)!;
  expect(said.least).toBe(said.most);
  return { said: said.most, is: state.run.hp - ended(does(state, which)).run.hp };
}

describe("Barber-Surgeon", () => {
  const start = (shell: number) => facing("a3_chair", ["cut", "plate", "plate"], shell);
  const button = (state: GameState) => (seen(state).mech!["moult"] as unknown as MoultView).moult, costs = (state: GameState): number => button(state).health, gives = (state: GameState): number => button(state).might;
  /** She has ended her turn, and has so much Shell on in the next. */
  const next = (state: GameState, shell = 60): GameState => { const after = ended(state); Object.assign(enc(after).player, { energy: 9, block: shell }); return after; };

  it("sews her up as she ends a turn with Shell on, and the next moult costs 1 health for each Might it gives, once", () => {
    const sewn = next(start(60)), torn = moult(sewn);
    expect([shows(start(60), "barber"), signs(sewn, "barber").includes("sewn"), costs(sewn)]).toEqual(["sews", true, 20]);
    expect([sewn.run.hp - torn.run.hp, enc(torn).player.statuses.grit, signs(torn, "barber").includes("sewn")]).toEqual([20, 20, false]);
  });

  it("has nothing to sew on one who ends her turn Soft: a moult on turn 1 answers it", () => {
    const soft = moult(start(60)), after = next(soft);
    // It does not smell the moult either.
    expect([shows(soft, "barber"), costs(after), after.run.hp - moult(after).run.hp]).toEqual(["trims", 0, 0]);
  });

  it("costs nothing once it is dead, and she is sewn up once in a fight", () => {
    const sewn = next(start(60));
    foe(sewn, "barber").hp = 1;
    const freed = play(sewn, "cut", foe(sewn, "barber").uid);
    expect([costs(freed), freed.run.hp - moult(freed).run.hp]).toEqual([0, 0]);
    const twice = next(next(start(60))), after = next(moult(twice));
    expect([costs(twice), twice.run.hp - moult(twice).run.hp]).toEqual([gives(twice), gives(twice)]);
    expect([shows(after, "barber"), costs(after)]).toEqual(["trims", 0]);
  });

  it("is counted in what a moult is said to cost her", () => {
    const sewn = next(start(60)), { said, is } = cost(sewn, MOULTS);
    expect(said).toBe(is);
    expect(is - cost(next(moult(start(60))), MOULTS).is).toBe(20);
  });
});

describe("Master Gunner", () => {
  const gunner = (state: GameState): number => foe(state, "master_gunner").uid;
  /** Before it, so much Shell on her and Might: it has loaded once as she comes in, or twice more with each turn she lets go by. */
  const start = (cards: readonly string[], shell: number, turns = 0): GameState => {
    let state = facing("a3_embrasure", cards, 200, 1);
    for (let i = 0; i < turns; i++) { state = ended(state); }
    foe(state, "doorhead").hp = 0.5;
    enc(state).enemies = enc(state).enemies.filter((e) => (e.enemy as string) === "master_gunner");
    foe(state, "master_gunner").hp = 1;
    Object.assign(enc(state).player, { energy: 9, block: shell });
    return state;
  };
  const loaded = (state: GameState): number => seen(state).enemies[0]!.traits!.find((t) => (t.id as string) === "loaded")!.n!;

  it("fires as it falls in the turn it is to fire, and Shell stops of it what it can", () => {
    const full = start(["cut", "plate"], 45, 2);
    expect([shows(full, "master"), signs(full, "master").includes("primed"), loaded(full)]).toEqual(["fires", true, 60]);
    const dead = step(game, full, legalActions(game, full).find(({ action }) => card(full, "cut", gunner(full))(action))!.action);
    expect(dead.ok && full.run.hp - dead.state.run.hp).toBe(15);
  });

  it("does not on a turn it loads; and does once a moult has made it fire", () => {
    const loads = start(["cut", "plate"], 45);
    expect([shows(loads, "master"), signs(loads, "master").includes("primed")]).toEqual(["loads", false]);
    const shed = moult(loads), n = loaded(shed);
    expect([shows(shed, "master"), signs(shed, "master").includes("primed")]).toEqual(["lunge", true]);
    for (const [state, lost] of [[loads, 0], [shed, n]] as const) {
      const dead = step(game, state, legalActions(game, state).find(({ action }) => card(state, "cut", gunner(state))(action))!.action);
      expect(dead.ok && state.run.hp - dead.state.run.hp).toBe(lost);
    }
  });
});
