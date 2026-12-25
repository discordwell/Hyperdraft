// What five of the King's court ask, each on the turn a strong hand would win: the Gentlemen of the Seam take of a moult's Might, a Courser
// looks away from one hard hit, the Doorhead shuts at one, the Tongue's guards come at once, and the Dowager eats what is left of the shell it climbed out of.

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

describe("Courser", () => {
  /** The first turn on which one of the two stops to look: so much Might on her, a Cut being 6 and it, and so much Shell. */
  const looking = (might: number, shell = 0): GameState => {
    let state = facing("a3_coursers", ["cut", "cut", "cut"]);
    Object.assign(state.run, { hp: 900, maxHp: 900 });
    while (!looker(state)) state = ended(state);
    Object.assign(enc(state).player, { energy: 9, block: shell });
    enc(state).player.statuses.grit = might;
    return state;
  };
  const looker = (state: GameState) => enc(state).enemies.find((e) => e.intent!.action === ("looks" as never));
  const cut = (state: GameState) => play(state, "cut", looker(state)!.uid);
  const its = (state: GameState, uid: number) => seen(state).enemies.find((e) => e.uid === uid)!;
  const sees = (state: GameState): boolean => its(state, looker(state)!.uid).traits!.some((t) => (t.id as string) === "sees");
  /** What it runs for when that turn is over. */
  const runs = (state: GameState) => its(ended(state), looker(state)!.uid).intent!.parts.flatMap((p) => (p.part === "hit" ? [[p.perHit, p.hits]] : []));

  // 2026-12-23: where both look at once, the bite of the first took her under 15 as the foes moved, and the second then said 54 for a run of 27.
  it("says of the run it draws back what then comes, when another has bitten into her Shell first", () => {
    const both = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => facing("a3_coursers", ["cut", "cut", "cut"], 15, n)).find((state) => enc(state).enemies.every((e) => e.intent!.action === ("looks" as never)))!;
    const said = seen(both).enemies.map((e) => e.intent!.parts.flatMap((p) => (p.part === "mech" ? [p.n] : [])));
    expect(said).toEqual([[27], [27]]);
    expect(seen(ended(both)).enemies.map((e) => e.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit * p.hits] : [])))).toEqual(said);
  });

});

describe("Doorhead", () => {
  /** It is about to butt, and so much Might is on her: a Cut is 6 and it, a Swing 5 and it. */
  const start = (might: number) => {
    const state = facing("a3_embrasure", ["cut", "swing", "four", "cut", "cut"], 60), door = foes(state, "doorhead")[0]!;
    door.block = 0;
    enc(state).player.statuses.grit = might;
    return state;
  };
  const shows = (state: GameState) => foes(state, "doorhead")[0]!.intent!.action;

  it("and the Master Gunner behind it say a turn before what they strike for next turn, and strike for that", () => {
    // The 39 of the one and the 60 of the other came on turn 2, and turn 1 told of neither (2026-12-23).
    const said = (state: GameState) => seen(state).enemies.map((e) => e.traits!.find((t) => (t.id as string) === "next")?.n ?? 0);
    const strikes = (state: GameState) => seen(state).enemies.map((e) => e.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0));
    // Seed 8: the Gunner has one in the claw already.
    const first = facing("a3_embrasure", ["cut"], 60, 8);
    expect([said(first), strikes(first)]).toEqual([[0, 60], [39, 0]]);
    for (let state = first, turn = 1; turn < 7; turn++) {
      Object.assign(state.run, { hp: 900, maxHp: 900 });
      foes(state, "master_gunner")[0]!.statuses.shaken = turn === 4 ? 2 : 0;
      const before = said(state);
      state = ended(state);
      expect(strikes(state)).toEqual(before);
    }
    const open = start(14);
    expect([said(open)[0], said(play(open, "cut", foes(open, "doorhead")[0]!.uid))[0]]).toEqual([0, 39]);
  });

});
