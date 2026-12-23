// The Vinegaroon's question is whether to hit it this turn: whatever of hers hits it, the Shell she wears as that turn ends
// does not count double in the next, and what its sign says as she ends the turn is what she then has.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { MoultView } from "../mechanics/moult.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** Courser and Vinegaroon (seed 6: it claws on turn 1), her deck this one card, or as many of the other, and so much Shell on her. */
function facing(card: string, shell = 60, other = card): GameState {
  const state = newRun(game, { seed: seed(6), difficulty: "regular", deck: Array.from({ length: 10 }, (_, i) => ({ card: i % 2 === 0 ? card : other, upgraded: false })) } as never);
  state.run.act = 3 as never;
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_kennels" as never, soured: false, street: null });
  Object.assign(enc(state).player, { energy: 9, block: shell });
  return state;
}
/** One card, or one of that name, at that foe where it wants one. */
function play(state: GameState, at: string, card?: string): GameState {
  const uid = enc(state).enemies.find((e) => e.enemy === (at as never))!.uid;
  const found = legalActions(game, state).find(({ action: a }) => a.t === "play" && (card === undefined || state.run.deck[a.card]!.card === (card as never)) && (a.target === null || a.target === undefined || JSON.stringify(a.target).includes(String(uid))));
  if (found === undefined) throw new Error("not to be played");
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
}
const sign = (state: GameState): string => {
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen.enemies.find((e) => e.enemy === ("vinegaroon" as never))!.traits!.map((t) => t.id as string).find((id) => id === "unhit" || id === "sprayed")!;
};
const ended = (state: GameState): GameState => {
  const done = step(game, state, legalActions(game, state).find(({ action }) => action.t === "endTurn")!.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
};
/** Her next turn: what the sign said as she ended this one, and whether what she still wears counts double. */
function next(state: GameState) {
  const after = ended(state), { screen } = observe(game, after), v = (screen as Extract<typeof screen, { readonly view: "encounter" }>).mech!["moult"] as unknown as MoultView;
  expect(v.shell).toBeGreaterThan(0);
  return { said: sign(state), double: v.old === v.shell ? true : v.old === 0 ? false : v.old, state: after };
}

/** She climbs out, and is given a new shell as thick, so that there is one to look at next turn. */
function climbs(state: GameState): GameState {
  const done = step(game, state, legalActions(game, state).find(({ action }) => action.t === "mech")!.action);
  if (!done.ok) throw new Error("refused");
  Object.assign(enc(done.state).player, { block: 60 });
  return done.state;
}

describe("The Vinegaroon", () => {
  it("lets her shell be while it is not hit, whoever else is", () => {
    expect(next(facing("cut"))).toMatchObject({ said: "unhit", double: true });
    expect(next(play(facing("cut"), "courser"))).toMatchObject({ said: "unhit", double: true });
  });

  it("sprays at a hit, at a card that hits every foe, and at a cast that falls on it", () => {
    for (const card of ["cut", "swing"]) expect(next(play(facing(card), "vinegaroon")), card).toMatchObject({ said: "sprayed", double: false });
    expect(next(play(climbs(facing("topple")), "vinegaroon"))).toMatchObject({ said: "sprayed", double: false });
  });

  it("does not answer what lands once she has ended her turn", () => {
    // Hold of a Leg hits as it is played, and takes 6 more as every turn ends.
    const held = next(play(facing("grip"), "vinegaroon")).state, before = enc(held).enemies.find((e) => e.enemy === ("vinegaroon" as never))!.hp;
    enc(held).player.block = 60;
    const after = next(held);
    expect(enc(after.state).enemies.find((e) => e.enemy === ("vinegaroon" as never))!.hp).toBeLessThan(before);
    expect(after).toMatchObject({ said: "unhit", double: true });
  });

  it("has it so for a moult as their turn ends", () => {
    // When You've Finished moults her before anything else of her next turn.
    const shed = (state: GameState) => enc(ended(play(state, "vinegaroon", "halfway"))).mech!["moult"] as unknown as { shedNow: number; oldShed: number };
    const dry = shed(facing("cut", 90, "halfway")), wet = shed(play(facing("cut", 90, "halfway"), "vinegaroon", "cut"));
    expect([dry.shedNow > 0, dry.oldShed > 0, wet.shedNow === dry.shedNow, wet.oldShed]).toEqual([true, true, true, 0]);
  });

  it("begins again each turn, and takes nothing from the moult of the turn it is hit in", () => {
    const ripe = next(facing("cut", 90)).state;
    const view = (s: GameState) => (observe(game, s).screen as unknown as { mech: { moult: MoultView } }).mech.moult;
    enc(ripe).player.energy = 9;
    const hit = play(ripe, "vinegaroon");
    expect([sign(ripe), sign(hit), view(hit).old]).toEqual(["unhit", "sprayed", view(ripe).old]);
    const pale = next(hit);
    expect([pale.double, sign(pale.state)]).toEqual([false, "unhit"]);
  });
});
