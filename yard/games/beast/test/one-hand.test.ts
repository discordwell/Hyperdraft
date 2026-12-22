// The rooms one hand long (mechanics/cage/one-hand.ts; 2026-12-22): each sign pays what the page showed before the first
// card, walking on costs nothing and pays nothing, and the hand is the whole room, whatever became of the cage.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, finishEncounter, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CASES, ONE_HAND } from "../content/fights.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const ROOMS = ONE_HAND.flat();

/** The room as he walks in on the plan's first row, with a fight already won (so no run's first choice follows it). */
function enter(id: CaseId, n = 1): GameState {
  const state = cloneState(newRun(game, { seed: seed(n), difficulty: "hard" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASES[0]!.id);
  state.run.act = game.content.cases[id]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: { act: state.run.act, day: 1 } });
  return state;
}
const cageOf = (s: GameState): CageView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("the room is over");
  return o.screen.mech![CAGE] as unknown as CageView;
};
const stateOf = (s: GameState): CageState => encSim({ game, state: s, log: createLog(false) }).enc.mech![CAGE] as unknown as CageState;
/** The room won and closed with these of its things shut in, front first. */
function shutIn(s: GameState, at: readonly number[]): GameState {
  const es = encSim({ game, state: s, log: createLog(false) });
  const kinds = at.map((i) => es.enc.enemies[i]!.enemy as string);
  if (kinds.length > 0) stateOf(s).cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }];
  es.enc.outcome = "victory";
  finishEncounter(es);
  return s;
}
/** What the run then has: its prize money more, and each choice it is given, by kind. */
function given(before: number, s: GameState): readonly string[] {
  const { screen } = s;
  const rewards = screen.screen === "reward" ? screen : screen.screen === "study" ? screen.then : undefined;
  const gold = s.run.gold - before;
  const work = (does: string | undefined): string => (does === "remove" ? "off" : "page");
  return [
    ...(gold === 0 ? [] : [`money ${gold}`]),
    ...(screen.screen === "study" ? [work(screen.does)] : []),
    ...[...(rewards?.queue ?? []), ...(rewards?.later ?? [])].map((c) => (c.choice === "eliteRelic" ? `trophy ${("options" in c ? c.options : []).join(" ")}` : c.choice === "relicOf" ? `trophy ${c.relics.join(" ")}` : c.choice === "deck" ? work(c.does) : c.choice)),
  ];
}
const end = (s: GameState): GameState => {
  const r = step(game, s, { t: "endTurn", payload: "press" });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};

describe("a room one hand long", () => {
  it("is in every act, of both kinds, and each asks how many or which of its own things", () => {
    expect(ONE_HAND.map((cases) => cases.map((c) => game.content.cases[c]!.act))).toEqual([[1, 2, 3], [1, 2, 3]]);
    for (const c of ROOMS) {
      const things = game.content.cases[c]!.enemies.map((e) => e.enemy as string);
      const asks = oneHandOf(game, c)!.rungs.map((r) => r.at);
      expect(asks).toEqual(typeof asks[0] === "number" ? things.map((_, i) => i + 1) : things);
    }
  });

  it.each(ROOMS)("%s: walking on costs nothing and pays nothing, and the run goes on", (id) => {
    const s = enter(id);
    const [hp, gold, deck] = [s.run.hp, s.run.gold, Object.keys(s.run.deck)];
    const after = end(s);
    expect([after.run.hp, after.run.gold, Object.keys(after.run.deck)]).toEqual([hp, gold, deck]);
    // Straight on to the plan, or to the next room where the plan goes on by itself.
    const { screen } = after;
    expect(screen.screen === "encounter" ? screen.enc.caseId : screen.screen).not.toBe(id);
    expect(["reward", "study", "over"]).not.toContain(screen.screen);
  });

  it.each(ROOMS)("%s: shows each sign's pay before the first card, and pays just that for what it asks", (id) => {
    for (const [i, sign] of cageOf(enter(id)).oneHand!.rungs.entries()) {
      const s = enter(id);
      const gold = s.run.gold;
      const got = given(gold, shutIn(s, sign.heads === undefined ? [i] : Array.from({ length: sign.heads }, (_, k) => k)));
      const said = cageOf(enter(id)).oneHand!.rungs.slice(sign.heads === undefined ? i : 0, i + 1);
      const want = said.map((r) => (r.pays === "money" ? `money ${r.n}` : r.pays === "trophy" ? `trophy ${r.trophies!.map((t) => t.relic).join(" ")}` : r.pays));
      expect([...got].sort()).toEqual([...want].sort());
    }
  });

  it("is over with its one hand though the cage burst: what got out hits once, what slept does not", () => {
    for (const id of ROOMS) {
      const s = enter(id);
      const e = encSim({ game, state: s, log: createLog(false) });
      const cage = stateOf(s);
      const uid = e.enc.enemies[0]!.uid as number;
      cage.inCage.push(uid);
      const hits = cageOf(s).door.press;
      const after = end(s);
      const { screen } = after;
      expect([id, hits, screen.screen === "encounter" && screen.enc.caseId === id, after.run.hp < s.run.hp, after.run.gold]).toEqual([id, "burst", false, true, s.run.gold]);
    }
  });
});
