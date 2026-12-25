// What beasts of the later rooms do that is no blow in its turn, each set off by what a strong hand does on turns 1 and 2: the
// Barber-Surgeon sews up whoever ends a turn in Shell, the Master Gunner fires as it falls, the Thumb-splitter's arm comes down at her
// first card, the Headsman cuts whoever is hurt the worst, the Petitioner fastens on a thick shell. Of each: the rule, its sign, and that what the page says it costs is what it costs.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { actionId, createLog, encSim, legalActions, newRun, observe, seed, showMove, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { costAfter, endCost } from "../mechanics/ends.ts";
import { beastsIn } from "../mechanics/beasts.ts";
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
  // The foes have the health of Hard, and nobody comes in or hits once more: a rule is the same on both.
  Object.assign(state.run, { difficulty: "regular" });
  Object.assign(enc(state).player, { energy: 9, block: shell });
  Object.assign(enc(state), { waves: [] });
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

describe("The Stag", () => {
  /** In the turn it throws her, with so much Shell on. */
  const thrown = (shell: number): GameState => {
    const state = facing("a1_stag", ["plate", "plate", "plate", "plate"], shell);
    const stag = foe(state, "stag");
    // Its third move, as its order has it.
    stag.cursor.taken = 3;
    showMove(encSim({ game, state, log: createLog(false) }), stag.uid, actionId("throws"));
    return state;
  };
  const cast = (state: GameState): number => (enc(state).mech!["moult"] as unknown as { cast: number }).cast;

  it("throws at her the shell she has moulted out of, and it hits for what is in it", () => {
    const worn = thrown(20), out = moult(worn);
    expect([shows(worn, "stag"), shows(out, "stag"), cast(out)]).toEqual(["throws", "tosses", 20]);
    expect(cost(worn, MOULTS)).toEqual({ said: 20, is: 20 });
    // New Shell stops it as it stops any blow, and the old one is gone.
    const least = cost(out, card(out, "plate"));
    expect([least.is, least.said]).toEqual([20 - enc(play(out, "plate")).player.block, least.is]);
    expect(cast(ended(out))).toBe(0);
  });

  it("throws her when she wears as much as lies there", () => {
    const out = moult(thrown(12)), dressed = play(play(out, "plate"), "plate"), on = enc(dressed).player.block;
    expect([on >= 12, shows(dressed, "stag"), dressed.run.hp - ended(dressed).run.hp]).toEqual([true, "throws", on]);
  });
});

/** The owner, 2026-12-24: the best play has to be fun. Nothing that is kept past a fight is worth more to whoever stays in one that is won. */
describe("Staying in a fight that is won", () => {
  const held = (state: GameState): Record<string, number> => (enc(state).mech as unknown as Record<string, Record<string, number>>)["moult"]!;
  it("heals nothing by Eat the Old Shell but what the last blows took", () => {
    const whole = facing("a2_men", ["eat"], 0);
    whole.run.hp = 100;
    Object.assign(held(whole), { cast: 60, dusk: 100 });
    expect(play(whole, "eat").run.hp).toBe(100);
    for (const [hurt, cast, back] of [[14, 60, 14], [14, 9, 9]] as const) {
      const bitten = facing("a2_men", ["eat"], 0);
      bitten.run.hp = 100;
      Object.assign(held(bitten), { cast, dusk: 100 + hurt });
      expect(play(bitten, "eat").run.hp).toBe(100 + back);
    }
  });

  it("heals nothing by the Barber-Surgeon, however many limbs he takes", () => {
    let state = facing("a3_stall", ["plate"], 200);
    state.run.hp = 100;
    for (let i = 0; i < 2; i++) { state = ended(state); Object.assign(enc(state).player, { block: 200 }); }
    expect(state.run.hp).toBeLessThanOrEqual(100);
  });

  it("is paid by the Shell Buyer's Token for the first moult, and for no greater one after it", () => {
    const paid = (after: number): number => {
      const state = facing("a1_watchman", ["cut", "plate"], 20);
      state.run.relics = ["token"] as never;
      const out = moult(state), gold = out.run.gold;
      if (after > 0) Object.assign(held(out), { shedMost: after });
      enc(out).enemies.forEach((e) => { e.hp = 1; });
      const foes = enc(out).enemies;
      expect(foes).toHaveLength(1);
      return does(out, card(out, "cut", foes[0]!.uid)).run.gold - gold;
    };
    expect(paid(60)).toBe(paid(0));
  });
});

describe("Thumb-splitter", () => {
  /** Its arm is back, and she has so much Shell on. */
  const back = (shell: number, cards: readonly string[] = ["cut", "plate", "plate"]): GameState => {
    const state = ended(facing("a2_thumb", cards, 0));
    Object.assign(enc(state).player, { energy: 9, block: shell });
    Object.assign(state.run, { hp: 200 });
    return state;
  };
  const thumb = (state: GameState): number => foe(state, "thumb_splitter").uid;

  // Hand players, 2026-12-24: fed, it was given two more cards and then a moult, and the arm came down at once where the page had said that the other fist would come.
  it("is not set off by what she plays while it eats: a moult that calls the meal off brings nothing down but what the page says", () => {
    const state = back(25, ["chew", "cut", "plate", "plate"]), fed = play(play(play(state, "chew", thumb(state)), "cut", thumb(state)), "plate");
    expect(fed.run.hp).toBe(200);
    expect(seen(fed).enemies[0]!.traits!.find((t) => t.id === "smells_moult")!.says).toBe("If you moult this turn, it stops eating and makes its move after all: Fist, bang, 52 damage.");
    const shed = moult(fed);
    expect([shed.run.hp, shows(shed, "thumb"), ended(shed).run.hp]).toEqual([200, "blow", 148]);
    const { said, is } = cost(fed, MOULTS);
    expect(said).toBe(is);
  });

});
