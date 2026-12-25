// An enemy whose move a module has it make in your turn (engine/enemy-turn.ts `movesNow`), on the contract's fixture: all of
// its part of the enemy turn comes then and none of it again, and the others keep theirs.

import { describe, expect, it } from "vitest";
import type { EnemyUid, Game, GameEvent, GameState, LogEntry, Mechanic } from "../src/index.ts";
import { caseId, cloneState, createLog, legalAction, legalActions, movesNow, newRun, observe, seed, startEncounter, step } from "../src/index.ts";
import { cairn, fixture } from "../../sim/test/contract/fixture.ts";

/** The fixture with the first of its two foes moving as any card is played. */
const answers: Game = (() => {
  const { canPlay: _never, cardText: _stacked, ...defining } = cairn;
  const seams: Mechanic = { id: "seams", role: "risk", secondWay: false, writes: ["seams"], tuning: {}, rules: [], check: () => [], hooks: { cardDone: (es) => { const [first] = es.enc.enemies; if (first !== undefined) movesNow(es, first.uid); } } };
  return { ...fixture, content: { ...fixture.content, economy: { ...fixture.content.economy, energy: 9 } }, rules: { ...fixture.rules, mechanics: { defining: { ...defining, intentHidden: () => false }, risk: seams } } };
})();

/** The Toppler, which hits for 4, and the Lobber, which hits for 3. */
function opened(change: (enc: Extract<GameState["screen"], { screen: "encounter" }>["enc"]) => void = () => {}): GameState {
  const s: GameState = { ...cloneState(newRun(answers, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
  startEncounter({ game: answers, state: s, log: createLog(false) }, { caseId: caseId("scaffold_flags"), soured: false, street: null });
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  change(s.screen.enc);
  return s;
}
const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const fight = (s: GameState) => {
  const o = observe(answers, s);
  if (o.screen.view !== "encounter") throw new Error("not a fight");
  return o.screen;
};
function does(s: GameState, key: string): { readonly s: GameState; readonly lost: number; readonly events: readonly GameEvent[] } {
  const r = step(answers, s, legalAction(answers, s, key)!.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return { s: r.state, lost: s.run.hp - r.state.run.hp, events: flat(r.events) };
}
/** An attack played at the foe of this place, and a card played that is none. */
const strike = (s: GameState, at: number) => does(s, `play:${fight(s).hand.find((c) => c.type === "attack")!.uid}:e${fight(s).enemies[at]!.uid}`);
const guard = (s: GameState) => does(s, legalActions(answers, s).find((l) => /^play:\d+$/.test(l.key))!.key);
const end = (s: GameState) => does(s, "endTurn:");

describe("an enemy that makes its move in your turn", () => {
  it("lands it at once, shows none after it, and takes no part in the enemy turn; the others do", () => {
    const played = strike(opened(), 1);
    expect([played.lost, fight(played.s).enemies.map((e) => e.intent !== null)]).toEqual([4, [false, true]]);
    expect(end(played.s).lost).toBe(3);
  });

  it("makes it once a turn, however often it is asked", () => {
    const blows = (events: readonly GameEvent[]) => events.filter((e) => e.e === "hit" && e.target.unit === "player").length;
    expect([blows(guard(opened()).events), blows(guard(strike(opened(), 1).s).events)]).toEqual([1, 0]);
  });

  it("shows its next as your next turn starts, and makes that one then", () => {
    const next = end(strike(opened(), 1).s).s;
    expect(fight(next).enemies.map((e) => e.intent !== null)).toEqual([true, true]);
    expect(end(next).lost).toBe(7);
    expect(strike(next, 1).lost).toBe(4);
  });

  it("bleeds and loses its Block as it moves, and not once more in the enemy turn", () => {
    const s = opened((enc) => { enc.enemies[0]!.block = 5; enc.enemies[0]!.statuses.bleeding = 3; });
    const of = (events: readonly GameEvent[], first: EnemyUid) => events.flatMap((e) => ((e.e === "block" || e.e === "hp") && e.unit.unit === "enemy" && e.unit.uid === first ? [`${e.e} ${e.delta}`] : []));
    const uid = fight(s).enemies[0]!.uid;
    const played = strike(s, 1);
    expect(of(played.events, uid)).toEqual(["block -5", "hp -3"]);
    expect(of(end(played.s).events, uid)).toEqual([]);
  });

  it("waits, just in: nothing of it comes before the turn after", () => {
    const s = opened((enc) => { enc.enemies[0]!.justIn = true; });
    const played = strike(s, 1);
    expect([played.lost, end(played.s).lost]).toEqual([0, 3]);
  });
});
