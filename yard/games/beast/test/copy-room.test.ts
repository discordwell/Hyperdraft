// Two of Everything (content/copy-room.ts; 2026-12-22): the Wrong Copy shut in pays a second one of the last card he played
// here, which the page names from the moment he plays it, and which he may still leave.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { CASES, ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const [ROOM] = ONE_HAND.flat().filter((c) => oneHandOf(game, c)!.rungs.some((r) => r.pays.pays === "copy")) as [CaseId];

function enter(n = 1): GameState {
  const state = cloneState(newRun(game, { seed: seed(n), difficulty: "hard" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASES[0]!.id);
  state.run.act = 2;
  startEncounter({ game, state, log: createLog(false) }, { caseId: ROOM, soured: false, street: { act: 2, day: 1 } });
  return state;
}
const cageOf = (s: GameState): CageView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("the room is over");
  return o.screen.mech![CAGE] as unknown as CageView;
};
const copyOf = (s: GameState) => cageOf(s).oneHand!.rungs.find((r) => r.pays === "copy")!;
const act = (s: GameState, action: LegalAction["action"]): GameState => {
  const r = step(game, s, action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
/** The nth card he can play in this hand that is one of his deck's, played on nobody or on the first thing it can. */
const playSome = (s: GameState): { readonly s: GameState; readonly uid: number } => {
  const l = observe(game, s).legal.find((x) => x.action.t === "play" && s.run.deck[x.action.card] !== undefined)!;
  return { s: act(s, l.action), uid: (l.action as { card: number }).card };
};
/** The Copy in the cage with bars to spare, and the turn ended. */
function shutCopy(s: GameState): GameState {
  const now = cloneState(s);
  const es = encSim({ game, state: now, log: createLog(false) });
  const cage = es.enc.mech![CAGE] as unknown as CageState;
  const copy = es.enc.enemies.at(-1)!;
  copy.hp = 0;
  if (!cage.inCage.includes(copy.uid)) cage.inCage.push(copy.uid);
  cage.bars = 99;
  return act(now, { t: "endTurn", payload: "press" });
}
const kinds = (s: GameState): readonly string[] => Object.values(s.run.deck).map((c) => `${c.card}/${c.tier}`).sort();

describe("the Copy Room", () => {
  it("names the last card he played as the one he would have two of, and nothing before the first", () => {
    const s0 = enter();
    expect(copyOf(s0).card).toBeNull();
    const one = playSome(s0);
    expect(copyOf(one.s).card!.uid).toBe(one.uid);
    const two = playSome(one.s);
    expect([copyOf(two.s).card!.uid, two.uid === one.uid]).toEqual([two.uid, false]);
  });

  it("offers that card alone once the Copy is shut in, and a second one joins his deck if he takes it", () => {
    const { s, uid } = playSome(playSome(enter()).s);
    const paid = shutCopy(s);
    const offers = observe(game, paid).legal.map((l) => l.action);
    expect(offers).toEqual([{ t: "copyCard", card: uid }, { t: "finishStudy" }]);
    const own = s.run.deck[uid as never]!;
    expect(kinds(act(paid, offers[0]!))).toEqual([...kinds(s), `${own.card}/${own.tier}`].sort());
    expect(kinds(act(paid, offers[1]!))).toEqual(kinds(s));
  });

  it("pays no second card where the Copy is left out, or where he played nothing", () => {
    expect(act(playSome(enter()).s, { t: "endTurn", payload: "press" }).screen.screen).not.toBe("study");
    expect(shutCopy(enter()).screen.screen).not.toBe("study");
  });
});
