// On Hard an ordinary case of Acts 2 and 3 does not close on a man in the middle of his swing (content `CaseDef.lastBlows`,
// core engine/enemy-turn.ts): whoever shows a blow lands it, and then it closes. The page says so before the turn ends.

import { describe, expect, it } from "vitest";
import type { EnemyDef, GameState, LogEntry } from "@yard/core";
import { cardUid, endTurnPlan, enemyId, spendPayload } from "@yard/core";
import { action, attack, block, chosen, cycle, damage, fill, onceFilled } from "../src/dsl.ts";
import { BITER, POST, act, attackCard, caseOf, edit, enc, end, flatEvents, gameWith, play, setHand, skill, start, sym, symbolsGoal } from "./verify/helpers.ts";

const cards = [
  sym("key", "key"), skill("fills", ["lens"], [fill(1)]), skill("guard", ["lens"], [block(2)]), attackCard("heavy", ["lens"], [damage(60)]),
  attackCard("still", ["lens"], [{ op: "changeIntent", target: chosen, to: "hesitate" }]), skill("fills_all", ["lens"], [fill(30)]),
];
const steps = [{ key: "one", goals: [symbolsGoal(1, "key")] as never }];
const room = (enemies: EnemyDef["id"][], more: object = {}) => ({ ...caseOf("lb", { enemies, steps, ...more }), lastBlows: true as const });
const gameOf = (enemies: EnemyDef["id"][], also: EnemyDef[] = [], more: object = {}) => gameWith({ cards, enemies: also, cases: [room(enemies, more)] });
const G = gameOf([BITER, POST]);
type G = typeof G;
/** Uid 1 fills the only step when it is spent, 2 when it is played. */
const begin = (g: G = G, more: { hp?: number; difficulty?: "hard" | "regular"; relics?: string[] } = {}, deck = ["key", "fills", "guard", "heavy", "still", ...Array<string>(6).fill("guard")]): GameState =>
  start(g, { case: "lb", deck, difficulty: "hard", hp: 50, ...more });
const planOf = (g: G, s: GameState, ...spent: number[]) => endTurnPlan(g, s, spendPayload(spent.map(cardUid), false))!;
const ends = (g: G, s: GameState, ...spent: number[]) => act(g, s, { t: "endTurn", payload: spendPayload(spent.map(cardUid), false) });
const closed = (s: GameState): boolean => s.screen.screen !== "encounter";

describe("a last blow on Hard", () => {
  it("lands once as the case closes, Block meets it, and nothing is said or thrown away beyond it", () => {
    const s = begin(), r = ends(G, s, 1), blocked = play(G, s, 3), events = flatEvents(r.events);
    expect([planOf(G, s, 1).closes, planOf(G, s, 1).lost, planOf(G, blocked, 1).lost]).toEqual([true, 3, 1]);
    expect([closed(r.state), r.state.run.lastEncounter?.way, events.filter((e) => e.e === "hit").map((e) => e["amount"])]).toEqual([true, "cracked", [3]]);
    expect(flatEvents(ends(G, blocked, 1).events).filter((e) => e.e === "hp" && (e["delta"] as number) < 0).map((e) => e["delta"])).toEqual([-1]);
    expect(events.filter((e) => e.e === "cardMoved" && e["from"] === "hand" && e["to"] === "discard").map((e) => e["card"])).toEqual([1]);
  });

  it("can be the end of you, and the page says so", () => {
    const s = begin(G, { hp: 3 });
    expect([planOf(G, s, 1).falls, end(G, s, [1]).screen]).toEqual([true, { screen: "over", result: "lost" }]);
  });

  it("is told as his own when the man before him shows none", () => {
    // The page tells who swings by the place of his block in the row (client shared/timeline/actor.ts).
    const swings = (l: readonly LogEntry[]): boolean[] => l.flatMap((e) => (!("block" in e) ? [] : e.block === "enemyAct" ? [flatEvents([e]).some((x) => x.e === "hit")] : swings(e.children)));
    const g = gameOf([POST, BITER]);
    expect(swings(ends(g, begin(g), 1).events)).toEqual([false, true]);
  });

  it("leaves you the rest of the turn when a card fills the last step, and it closes at once when he is down or held still", () => {
    const s = play(G, begin(), 2);
    expect([closed(s), planOf(G, s).closes, planOf(G, s).lost]).toEqual([false, true, 3]);
    expect([closed(play(G, s, 4, 1)), closed(play(G, s, 5, 1))]).toEqual([true, true]);
  });

  it("is Hard's alone", () => {
    const s = begin(G, { difficulty: "regular" });
    expect([planOf(G, s, 1).closes, planOf(G, s, 1).lost, closed(play(G, s, 2))]).toEqual([true, 0, true]);
  });
});

// Regression (a player, 2026-12-23): at the mission door the case closed on two men in the middle of their swings at Old
// Tuesday, since a swing at him was no blow, so the last Block that would have saved him had nothing to do.
describe("a last swing at somebody you keep", () => {
  /** The first turn anybody swings, with every step filled by a card, unless it is Regular; he has `hp` left. */
  const atTheDoor = (hp: number, difficulty: "hard" | "regular" = "hard"): GameState => {
    const s = edit(end(G, start(G, { case: "walk_tuesday_home", deck: ["fills_all", ...Array<string>(20).fill("guard")], difficulty })), (x) => { enc(x).enemies.find((e) => e.enemy === "old_tuesday")!.hp = hp; });
    return play(G, setHand(s, [1, 2]), 1);
  };
  const left = (s: GameState): number => planOf(G, s).foes[enc(s).enemies.find((e) => e.enemy === "old_tuesday")!.uid]!.hp;

  it("comes before it closes, on Hard alone, and Block on him meets it", () => {
    const s = atTheDoor(40);
    expect([closed(s), closed(atTheDoor(40, "regular")), planOf(G, s).closes, planOf(G, s).lost, left(s) < 40]).toEqual([false, true, true, 0, true]);
    expect([left(play(G, s, 2)), end(G, s).run.lastEncounter?.way]).toEqual([left(s) + 2, "cracked"]);
  });

  it("can still take him, and the page does not say then that the case closes", () => {
    const s = atTheDoor(3);
    expect([planOf(G, s).closes, end(G, s).run.lastEncounter?.way]).toEqual([false, "unpaid"]);
  });
});

// Regression (2026-12-23, The Last Rally played by hand): 55 was coming as the last step filled, and Closing Argument
// ("whenever a step fills, deal damage to all enemies"), played for that very moment, did nothing: what happens when a
// step fills was left out at the last one, as if the case were over already.
describe("what happens whenever a step fills, at the last one", () => {
  const calls = action("lb_calls", "Calls", []), signs = action("lb_signs", "Picket Sign", [attack(15)]);
  const caller = (then: ReturnType<typeof cycle>): EnemyDef => ({ id: enemyId("lb_caller"), name: "Caller", acts: [1], role: "test", hp: 50, pattern: then, triggers: [] });

  it("a Habit of yours meets the men who still have a blow: whoever falls to it lands none, and with nobody left it closes at once", () => {
    const g = gameOf([BITER, BITER]), habit = play(g, begin(g, {}, ["key", "closing_argument", "fills"]), 2);
    const s = edit(habit, (x) => { enc(x).enemies[0]!.hp = 1; });
    expect([planOf(g, s, 1).lost, flatEvents(ends(g, s, 1).events).filter((e) => e.e === "hit" && e["amount"] === 3).length]).toEqual([3, 1]);
    expect(closed(play(g, edit(s, (x) => { enc(x).enemies[1]!.hp = 1; }), 3))).toBe(true);
  });

  it("a relic that leaves them Shaken for it makes the blow smaller, and whoever leaves for it lands none", () => {
    const g = gameOf([BITER]), h = gameOf([enemyId("guest_from_below")]), guest = setHand(end(h, begin(h)), [1]);
    expect(planOf(g, begin(g, { relics: ["getaway_car"] }), 1).lost).toBeLessThan(planOf(g, begin(g), 1).lost);
    expect([planOf(h, guest).lost > 0, planOf(h, guest, 1).lost]).toEqual([true, 0]);
  });

  // Regression (2026-12-23, The Last Rally): one pitch read the men's debts to the hall, which turns the Union Men from a
  // call to a Picket Sign, and held the floor, which closes the case. Both Signs landed that very turn, on somebody they had
  // shown nothing. Three more ordinary cases turn somebody so: The Funhouse, Lot Thirty-One and The Client Wants to Go.
  it("hands nobody a blow to land who showed none as your turn began, whichever step of the pitch turned him", () => {
    const own = gameOf([enemyId("lb_caller"), BITER], [caller(cycle([], [calls], [onceFilled("one", calls, signs)]))]);
    expect(planOf(own, begin(own), 1).lost).toBe(3);
    for (const order of [["one", "two"], ["two", "one"]]) {
      const turns = { op: "swapAction", actor: { actor: "enemy", enemy: enemyId("lb_caller") }, from: calls.id, to: signs.id };
      const g = gameOf([enemyId("lb_caller"), BITER], [caller(cycle([], [calls, signs]))], { steps: order.map((key) => ({ ...steps[0]!, key, onFill: key === "one" ? [turns] : [] })) });
      const s = setHand(begin(g, {}, ["key", "key", "guard"]), [1, 2]), both = planOf(g, s, 1, 2);
      expect([both.closes, both.lost], order.join()).toEqual([true, 3]);
      // Where the case goes on, he swings as he now shows.
      if (order[0] === "one") expect(planOf(g, s, 1).lost).toBe(18);
    }
  });
});
