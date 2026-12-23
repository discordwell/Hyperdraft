// On Hard an ordinary case of Acts 2 and 3 does not close on a man in the middle of his swing (content `CaseDef.lastBlows`,
// core engine/enemy-turn.ts): whoever shows a blow lands it, and then it closes.

import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "@yard/core";
import { cardUid, endTurnPlan, spendPayload } from "@yard/core";
import { block, chosen, damage, fill } from "../src/dsl.ts";
import { BITER, POST, act, attackCard, caseOf, edit, enc, end, flatEvents, gameWith, play, skill, start, sym, symbolsGoal } from "./verify/helpers.ts";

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
  /** Both steps filled on the first turn anybody swings; he has `hp` left. */
  const atTheDoor = (difficulty: "hard" | "regular", hp = 40): GameState => {
    let s = edit(end(g, start(g, { case: "walk_tuesday_home", deck: ["lb_door", "lb_door", "lb_door", "lb_door", "lb_door", ...Array<string>(20).fill("lb_guard")], difficulty })), (x) => { enc(x).enemies.find((e) => e.enemy === "old_tuesday")!.hp = hp; });
    for (let i = 0; i < 2; i++) s = edit(s, (x) => { enc(x).player.energy = 3; const p = enc(x).piles; const at = p.draw.concat(p.discard, p.hand).find((c) => x.run.deck[c.uid]!.card === "lb_door")!; for (const k of ["draw", "discard", "hand"] as const) p[k] = p[k].filter((c) => c.uid !== at.uid) as never; (p.hand as unknown[]).unshift(at); });
    return s;
  };
  const door = (s: GameState): GameState => play(g, play(g, s, enc(s).piles.hand[0]!.uid), enc(s).piles.hand[1]!.uid);
  const ends = (s: GameState) => { const p = endTurnPlan(g, s, spendPayload([], false))!; return [p.closes, p.lost, p.foes[him(s).uid]!.hp]; };

  it("comes before it closes, and Block on him meets it", () => {
    const s = door(atTheDoor("hard"));
    expect(closed(s)).toBe(false);
    const [closes, lost, left] = ends(s) as [boolean, number, number];
    expect([closes, lost, left < 40]).toEqual([true, 0, true]);
    const guard = enc(s).piles.hand.find((c) => s.run.deck[c.uid]!.card === "lb_guard")!.uid;
    expect(ends(play(g, s, guard))[2]).toBe(left + 2);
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
