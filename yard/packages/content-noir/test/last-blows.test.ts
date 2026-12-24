// On Hard an ordinary case of Acts 2 and 3 does not close on a man in the middle of his swing (content `CaseDef.lastBlows`,
// core engine/enemy-turn.ts): whoever shows a blow lands it, and then it closes.

import { describe, expect, it } from "vitest";
import type { EnemyDef, GameState, LogEntry } from "@yard/core";
import { cardUid, endTurnPlan, enemyId, spendPayload } from "@yard/core";
import { action, attack, block, chosen, cycle, damage, fill, onceFilled } from "../src/dsl.ts";
import { BITER, POST, act, attackCard, caseOf, edit, enc, end, flatEvents, gameWith, play, setHand, skill, start, sym, symbolsGoal } from "./verify/helpers.ts";

const KEY = sym("lb_key", "key");
const FILL = skill("lb_fill", ["lens"], [fill(1)]);
const GUARD = skill("lb_guard", ["lens"], [block(2)]);
const HEAVY = attackCard("lb_heavy", ["lens"], [damage(60)]);
const STILL = attackCard("lb_still", ["lens"], [{ op: "changeIntent", target: chosen, to: "hesitate" }]);
const G = gameWith({
  cards: [KEY, FILL, GUARD, HEAVY, STILL],
  cases: [{ ...caseOf("lb", { enemies: [BITER, POST], steps: [{ key: "one", goals: [symbolsGoal(1, "key")] as never }] }), lastBlows: true }],
});
const DECK = ["lb_key", "lb_fill", "lb_guard", "lb_heavy", "lb_still", ...Array<string>(6).fill("lb_guard")];
const begin = (difficulty: "hard" | "regular" = "hard", hp = 50): GameState => edit(start(G, { case: "lb", deck: DECK, difficulty }), (s) => { s.run.hp = hp; });
const planOf = (s: GameState, ...cards: number[]) => endTurnPlan(G, s, spendPayload(cards.map(cardUid), false))!;
const closed = (s: GameState): boolean => s.screen.screen !== "encounter";

describe("a last blow on Hard", () => {
  it("lands as the case closes, once, and Block meets it", () => {
    const s = begin();
    const r = act(G, s, { t: "endTurn", payload: spendPayload([cardUid(1)], false) });
    expect([closed(r.state), r.state.run.lastEncounter?.way]).toEqual([true, "cracked"]);
    expect(flatEvents(r.events).filter((e) => e.e === "hit").map((e) => e["amount"])).toEqual([3]);
    const heals = flatEvents(r.events).filter((e) => e.e === "hp" && (e["delta"] as number) > 0).reduce((n, e) => n + (e["delta"] as number), 0);
    expect(r.state.run.hp).toBe(50 - 3 + heals);
    const blocked = act(G, play(G, s, 3), { t: "endTurn", payload: spendPayload([cardUid(1)], false) });
    expect(flatEvents(blocked.events).filter((e) => e.e === "hp" && (e["delta"] as number) < 0).map((e) => e["delta"])).toEqual([-1]);
  });

  it("is in what the page says before the turn ends: that the case closes, who swings, and what it costs", () => {
    const p = planOf(begin(), 1);
    expect([p.closes, p.lost, p.falls, p.actors.map((a) => [a.acts, a.hits])]).toEqual([true, 3, false, [[true, 3], [false, 0], [false, 0]]]);
    expect([planOf(begin("hard", 3), 1).falls, end(G, begin("hard", 3), [1]).screen]).toEqual([true, { screen: "over", result: "lost" }]);
  });

  it("is told as his own when the man before him shows none", () => {
    const g = gameWith({ cards: [KEY], cases: [{ ...caseOf("lb", { enemies: [POST, BITER], steps: [{ key: "one", goals: [symbolsGoal(1, "key")] as never }] }), lastBlows: true }] });
    const s = start(g, { case: "lb", deck: ["lb_key"], difficulty: "hard" });
    // The page tells who swings by the place of his block in the row (client shared/timeline/actor.ts).
    const acts = (l: readonly LogEntry[]): boolean[] => l.flatMap((e) => (!("block" in e) ? [] : e.block === "enemyAct" ? [flatEvents([e]).some((x) => x.e === "hit")] : acts(e.children)));
    expect(acts(act(g, s, { t: "endTurn", payload: spendPayload([cardUid(1)], false) }).events)).toEqual([false, true]);
  });

  it("throws nothing of the hand away", () => {
    const r = act(G, begin(), { t: "endTurn", payload: spendPayload([cardUid(1)], false) });
    expect(flatEvents(r.events).filter((e) => e.e === "cardMoved" && e["from"] === "hand" && e["to"] === "discard").map((e) => e["card"])).toEqual([1]);
  });

  it("leaves you the rest of the turn when a card fills the last step, and it closes at once when he is down or held still", () => {
    const s = play(G, begin(), 2);
    expect([closed(s), enc(s).progress.beats[0]!.steps[0]!.filled]).toEqual([false, true]);
    expect([planOf(s).closes, planOf(s).lost, planOf(play(G, s, 3)).lost]).toEqual([true, 3, 1]);
    expect([closed(play(G, s, 4, 1)), closed(play(G, s, 5, 1))]).toEqual([true, true]);
  });

  it("is Hard's alone", () => {
    expect([planOf(begin("regular"), 1).closes, planOf(begin("regular"), 1).lost, closed(play(G, begin("regular"), 2))]).toEqual([true, 0, true]);
  });
});

// Regression (a player, 2026-12-23): at the mission door the case closed on two men in the middle of their swings at Old
// Tuesday, since a swing at him was no blow, so the last Block that would have saved him had nothing to do.
describe("a last swing at somebody you keep, on Hard", () => {
  const DOOR = skill("lb_door", ["lens"], [fill(30)]);
  const g = gameWith({ cards: [DOOR, GUARD] });
  const him = (s: GameState) => enc(s).enemies.find((e) => e.enemy === "old_tuesday")!;
  /** The first turn anybody swings, with a card in hand that fills both steps; he has `hp` left. */
  const atTheDoor = (difficulty: "hard" | "regular", hp = 40): GameState =>
    setHand(edit(end(g, start(g, { case: "walk_tuesday_home", deck: ["lb_door", ...Array<string>(20).fill("lb_guard")], difficulty })), (x) => { enc(x).enemies.find((e) => e.enemy === "old_tuesday")!.hp = hp; }), [1, 2]);
  const door = (s: GameState): GameState => play(g, s, 1);
  const ends = (s: GameState) => { const p = endTurnPlan(g, s, spendPayload([], false))!; return [p.closes, p.lost, p.foes[him(s).uid]!.hp]; };

  it("comes before it closes, and Block on him meets it", () => {
    const s = door(atTheDoor("hard"));
    expect(closed(s)).toBe(false);
    const [closes, lost, left] = ends(s) as [boolean, number, number];
    expect([closes, lost, left < 40]).toEqual([true, 0, true]);
    expect(ends(play(g, s, 2))[2]).toBe(left + 2);
    const after = end(g, s);
    expect([closed(after), after.run.lastEncounter?.way]).toEqual([true, "cracked"]);
  });

  it("can still take him, and the page does not say then that the case closes", () => {
    const s = door(atTheDoor("hard", 3));
    expect(ends(s)[0]).toBe(false);
    expect(end(g, s).run.lastEncounter?.way).toBe("unpaid");
  });

  it("is Hard's alone", () => {
    expect(closed(door(atTheDoor("regular")))).toBe(true);
  });
});

// Regression (2026-12-23, The Last Rally played by hand): 55 was coming as the last step filled, and Closing Argument
// ("whenever a step fills, deal 14 damage to all enemies"), played for that very moment, did nothing: what happens when a
// step fills was left out at the last one, as if the case were over already.
describe("what happens whenever a step fills, at the last one, on Hard", () => {
  const steps = [{ key: "one", goals: [symbolsGoal(1, "key")] as never }];
  const room = (enemies: NonNullable<Parameters<typeof caseOf>[1]["enemies"]>) => ({ ...caseOf("lb", { enemies, steps }), lastBlows: true as const });
  const beginIn = (g: ReturnType<typeof gameWith>, relics: string[] = [], difficulty: "hard" | "regular" = "hard"): GameState => edit(start(g, { case: "lb", deck: ["lb_key", "closing_argument", "lb_fill"], relics, difficulty }), (s) => { s.run.hp = 50; });
  const lost = (g: ReturnType<typeof gameWith>, s: GameState): number => endTurnPlan(g, s, spendPayload([cardUid(1)], false))!.lost;

  it("a Habit of yours that hits for it meets the men who still have a blow: whoever falls to it lands none", () => {
    const g = gameWith({ cards: [KEY, FILL], cases: [room([BITER, BITER])] });
    const s = edit(play(g, beginIn(g), 2), (x) => { enc(x).enemies[0]!.hp = 14; });
    expect(lost(g, s)).toBe(3);
    expect(flatEvents(act(g, s, { t: "endTurn", payload: spendPayload([cardUid(1)], false) }).events).filter((e) => e.e === "hit" && e["amount"] === 3).length).toBe(1);
    // Nobody left to swing: closed at once.
    expect(closed(play(g, edit(s, (x) => { enc(x).enemies[1]!.hp = 14; }), 3))).toBe(true);
  });

  it("a relic of yours that leaves them Shaken for it makes the blow smaller", () => {
    const g = gameWith({ cards: [KEY, FILL], cases: [room([BITER])] });
    expect([lost(g, beginIn(g)), lost(g, beginIn(g, ["getaway_car"]))]).toEqual([3, 2]);
  });

  it("whoever leaves when a step fills leaves, and lands nothing", () => {
    const g = gameWith({ cards: [KEY, FILL], cases: [room([enemyId("guest_from_below")])] });
    const s = setHand(end(g, beginIn(g)), [1]);
    expect([endTurnPlan(g, s, spendPayload([], false))!.lost > 0, lost(g, s)]).toEqual([true, 0]);
  });

  it("nobody turns to another move for it: he has no other turn", () => {
    const calls = action("lb_calls", "Calls", []); const signs = action("lb_signs", "Picket Sign", [attack(15)]);
    const caller: EnemyDef = { id: enemyId("lb_caller"), name: "Caller", acts: [1], role: "test", hp: 50, pattern: cycle([], [calls], [onceFilled("one", calls, signs)]), triggers: [] };
    const g = gameWith({ cards: [KEY, FILL], enemies: [caller], cases: [room([caller.id, BITER])] });
    expect(lost(g, beginIn(g))).toBe(3);
  });

  // Regression (2026-12-23, The Last Rally): one pitch read the men's debts to the hall, which turns the Union Men from a
  // call to a Picket Sign, and held the floor, which closes the case. Both Signs landed that very turn, on somebody they had
  // shown nothing. Three more ordinary cases turn somebody so: The Funhouse, Lot Thirty-One and The Client Wants to Go.
  it.each([["in one pitch with the last step", ["one", "two"]], ["as the last step", ["two", "one"]]])("nor does a step filled %s hand anybody a blow to land: he showed none as your turn began", (_, order) => {
    const calls = action("lb_calls", "Calls", []); const signs = action("lb_signs", "Picket Sign", [attack(15)]);
    const caller: EnemyDef = { id: enemyId("lb_caller"), name: "Caller", acts: [1], role: "test", hp: 50, pattern: cycle([], [calls, signs]), triggers: [] };
    const told = { one: [{ op: "swapAction", actor: { actor: "enemy", enemy: caller.id }, from: calls.id, to: signs.id }], two: [] } as const;
    const hall = { ...caseOf("lb", { enemies: [caller.id, BITER], steps: order.map((key) => ({ key, goals: [symbolsGoal(1, "key")] as never, onFill: [...told[key as "one" | "two"]] })) }), lastBlows: true as const };
    const g = gameWith({ cards: [KEY, FILL], enemies: [caller], cases: [hall] });
    const s = setHand(start(g, { case: "lb", deck: ["lb_key", "lb_key", "lb_fill"], difficulty: "hard" }), [1, 2]);
    const both = endTurnPlan(g, s, spendPayload([cardUid(1), cardUid(2)], false))!;
    expect([both.closes, both.lost]).toEqual([true, 3]);
    // Where the case goes on, he swings as he now shows.
    if (order[0] === "one") expect(endTurnPlan(g, s, spendPayload([cardUid(1)], false))!.lost).toBe(18);
  });
});
