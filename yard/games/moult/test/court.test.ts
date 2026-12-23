// What four of the King's court ask, each on the turn a strong hand would win: the Gentlemen of the Seam take of a moult's Might, the
// Doorhead shuts when it is hit, the Tongue's guards come at once, and the Dowager eats what is left of the shell it climbed out of.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { MoultView } from "../mechanics/moult.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** A fight of the third act, her deck these cards, all in her hand, so much Shell on her. */
function facing(fight: string, cards: readonly string[], shell = 30, n = 4): GameState {
  const state = newRun(game, { seed: seed(n), difficulty: "regular", deck: cards.map((card) => ({ card, upgraded: false })) } as never);
  state.run.act = 3 as never;
  state.run.relics = [];
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
  Object.assign(enc(state).player, { energy: 9, block: shell });
  return state;
}
const foes = (state: GameState, kind: string) => enc(state).enemies.filter((e) => (e.enemy as string).startsWith(kind));
const seen = (state: GameState) => {
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen;
};
const signs = (state: GameState, kind: string): readonly string[] => seen(state).enemies.filter((e) => (e.enemy as string).startsWith(kind)).flatMap((e) => (e.traits ?? []).map((t) => t.id as string));
function does(state: GameState, which: (a: ReturnType<typeof legalActions>[number]["action"]) => boolean): GameState {
  const found = legalActions(game, state).find(({ action }) => which(action));
  if (found === undefined) throw new Error("not to be done");
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
}
const play = (state: GameState, card: string, uid?: number): GameState => does(state, (a) => a.t === "play" && state.run.deck[a.card]!.card === (card as never) && (uid === undefined || a.target === uid));
const moult = (state: GameState): GameState => does(state, (a) => a.t === "mech");
const ended = (state: GameState): GameState => does(state, (a) => a.t === "endTurn");
const canHit = (state: GameState, uid: number): boolean => legalActions(game, state).some(({ action: a }) => a.t === "play" && a.target === uid);

describe("Gentlemen of the Seam", () => {
  const might = (state: GameState) => enc(state).player.statuses.grit;
  const theirs = (state: GameState) => foes(state, "seam_louse").map((e) => e.statuses.grit);
  const foretold = (state: GameState) => (seen(state).mech!["moult"] as unknown as MoultView).moult.might;

  it("take 2 each of a moult's Might, but for those she has hit this turn, as the button says before", () => {
    const state = facing("a3_seam", ["cut", "swing", "cut"]), [first] = foes(state, "seam_louse");
    expect([foretold(state), might(moult(state)), theirs(moult(state))]).toEqual([0, 0, [2, 2, 2]]);
    const one = play(state, "cut", first!.uid);
    expect([foretold(one), might(moult(one)), theirs(moult(one))]).toEqual([2, 2, [0, 2, 2]]);
    const all = play(state, "swing");
    expect([foretold(all), might(moult(all)), theirs(moult(all))]).toEqual([6, 6, [0, 0, 0]]);
    // The next turn is another.
    expect(signs(ended(all), "seam_louse").filter((id) => id === "thirsty")).toHaveLength(3);
  });

  it("take no more than there is", () => {
    const small = facing("a3_seam", ["cut"], 15);
    expect([foretold(small), might(moult(small)), theirs(moult(small))]).toEqual([0, 0, [2, 1, 0]]);
  });
});

describe("Doorhead", () => {
  const start = () => facing("a3_embrasure", ["cut", "swing", "topple", "cut", "cut"], 60);
  const shows = (state: GameState) => foes(state, "doorhead")[0]!.intent!.action;

  it("shuts at the first hit: 25 Shell, no blow, and nobody behind it can be hit until its next move", () => {
    const state = start(), [door] = foes(state, "doorhead"), [gunner] = foes(state, "master_gunner");
    expect([shows(state), canHit(state, gunner!.uid)]).toEqual(["butts", true]);
    const shut = play(state, "cut", door!.uid);
    expect([shows(shut), canHit(shut, gunner!.uid), foes(shut, "doorhead")[0]!.block]).toEqual(["shut", false, 25]);
    // A moult does not open it.
    expect(shows(moult(shut))).toBe("shut");
    const after = ended(shut);
    expect(enc(after).player.block).toBe(60);
    // The blow it was kept from is still to come.
    expect([shows(after), canHit(after, gunner!.uid)]).toEqual(["butts", true]);
  });

  it("stays open for her who hits only what is behind it", () => {
    const state = start(), [gunner] = foes(state, "master_gunner");
    expect(shows(play(state, "cut", gunner!.uid))).toBe("butts");
  });

  it("is shut by a blow at everybody before that reaches the Gunner", () => {
    const state = start(), hp = foes(state, "master_gunner")[0]!.hp;
    expect(foes(play(state, "swing"), "master_gunner")[0]!.hp).toBe(hp);
  });
});

describe("The King's Tongue", () => {
  const order = (state: GameState) => seen(state).enemies[0]!.traits!.find((t) => (t.id as string) === "order")!.name;
  const with_ = (name: string, cards: readonly string[], shell: number) => Array.from({ length: 80 }, (_, i) => facing("a3_tongue", cards, shell, i + 1)).find((s) => order(s) === name)!;

  it("never begins with Nobody strikes", () => {
    const first = new Set(Array.from({ length: 80 }, (_, i) => order(facing("a3_tongue", ["cut"], 0, i + 1))));
    expect(first.has("Nobody strikes")).toBe(false);
    expect(first.size).toBe(4);
  });

  it("has the guards on her at once when she breaks it, once a turn", () => {
    const casts = with_("Nobody casts", ["cut", "cut"], 30), health = casts.run.hp, out = moult(casts);
    expect(health - out.run.hp).toBe(31);
    const wears = with_("Nobody puts anything on", ["plate", "plate"], 20), one = play(wears, "plate");
    // It lands on the Shell just put on.
    expect([wears.run.hp - one.run.hp, enc(one).player.block]).toEqual([31 - 27, 0]);
    expect(enc(play(one, "plate")).player.block).toBe(7);
  });

  it("has them there before the fourth card does anything", () => {
    const three = play(play(play(with_("Three things each", ["cut", "cut", "cut", "cut"], 40), "cut"), "cut"), "cut");
    expect(enc(three).player.block).toBe(40);
    foes(three, "kings_tongue")[0]!.hp = 1;
    const four = step(game, three, legalActions(game, three).find(({ action }) => action.t === "play")!.action);
    // Killed by that very card, it has still had its guards.
    expect(four.ok && four.events.length > 0 && JSON.stringify(four.events)).toContain("disobeys");
  });
});

describe("The Dowager", () => {
  /** Its first size broken, with this much left of the empty one. */
  function broken(left: number): GameState {
    const state = facing("a3_dowager", ["cut", "cut", "cut"], 60);
    foes(state, "dowager_1")[0]!.hp = 1;
    const out = play(state, "cut");
    foes(out, "dowager_empty")[0]!.hp = left;
    return out;
  }
  const says = (state: GameState) => seen(state).enemies.find((e) => (e.enemy as string) === "dowager_2")!.intent!.text;

  it("eats what is left of the empty one: that much Shell, and it is no longer Cracked", () => {
    const state = broken(20), after = ended(state), [now] = foes(after, "dowager_2");
    expect(says(state)).toContain("20 Shell");
    expect([foes(after, "dowager_empty").length, now!.block, now!.statuses.exposed]).toEqual([0, 20, 0]);
  });

  it("has nothing to eat where she has broken that too, and stays Cracked", () => {
    const one = broken(1), state = play(one, "cut", foes(one, "dowager_empty")[0]!.uid), after = ended(state), [now] = foes(after, "dowager_2");
    expect(says(state)).toContain("does nothing");
    expect(now!.block).toBe(0);
    expect(now!.statuses.exposed).toBeGreaterThan(0);
  });
});
