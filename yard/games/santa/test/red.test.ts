// What shows only after a turn or two in Act 3 and in the last house, and would go wrong without a word.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { fightOf } from "../content/limit.ts";
import { END, OPEN, after, enc, game, hand, into, left, play } from "./fight.ts";

const press = (payload: string): Action => ({ t: "mech", id: "limit", payload }) as Action;
const checks = Array.from({ length: 10 }, () => "check");

// Regression (a player, 27 December 2026): the turn more forgot whose rule had held the foe back, so nothing he played in it let it go, and it did nothing at all.
it("lets a foe go in the second turn of Double Shift that held back in the first", () => {
  const waits = (s: GameState): boolean | undefined => enc(s).enemies[0]!.intent?.hesitate, s = play(into("corridor", [...checks.slice(0, 5), "shift"], []), "shift");
  const more = after(s, END), then = play(more, "check");
  expect([waits(s), waits(more), waits(then)]).toEqual([true, true, false]);
  const has = (s: GameState): number => s.run.hp + enc(s).player.block;
  expect(has(after(then, END))).toBeLessThan(has(then));
});

describe("on call", () => {
  it("a robot that was there in the middle of a turn does not come again as it ends", () => {
    let s = into("socket", checks);
    const cards = Math.max(...Object.values(fightOf(s)!.red!.dues!)), whole = s.run.hp;
    for (let i = 0; i < cards; i++) s = play(s, "check");
    expect(whole - s.run.hp + 5 * cards - enc(s).player.block).toBe(14);
    expect(after(s, END).run.hp).toBe(s.run.hp);
  });

  it("a shutter that is down deals him no hand, once", () => {
    let s = after(into("shutter"), END, END, END);
    expect(hand(s)).toHaveLength(0);
    s = after(s, END);
    expect(hand(s)).toHaveLength(5);
  });

  it("chairs leave after a turn without a card, and after no other", () => {
    expect(enc(after(into("boardroom"), END)).enemies).toHaveLength(3);
    expect(enc(after(play(into("boardroom", checks), "check"), END)).enemies).toHaveLength(5);
  });

  it("what is borrowed is missing from the next reset, and 1 more", () => {
    const s = after(into("debt"), press("loan"));
    expect(left(s)).toBe(11);
    expect(left(after(s, END, END, END))).toBe(8);
  });
});

describe("the last house", () => {
  // Regression (an agent playing it, 25 December 2026): stopped for the turn, he had read two more names all the same.
  it("a name is read only where he was let", () => {
    const names = (x: ReturnType<typeof into>): number => { const last = fightOf(x)!.last!; return last.way === "list" ? last.names.length : -1; };
    const s = into("krampus_list", ["holiday", "refactor", "refactor", "refactor", "refactor"]);
    expect(names(s)).toBe(2);
    expect(names(after(s, END))).toBe(4);
    expect(names(after(play(s, "holiday"), END))).toBe(names(play(s, "holiday")));
  });

  // The owner, 25 December 2026: 6 health, and when they are gone the top thing falls out. Before, artifacts and Faults wore the basket down and knocked nothing out.
  const last = (s: GameState) => fightOf(s)!.last!;
  const things = (s: GameState): number => { const l = last(s); return l.way === "basket" ? l.things.length : -1; };
  const basket = (s: GameState) => enc(s).enemies.find((e) => e.enemy === "basket")!;
  const hits = (s: GameState, card: string): GameState => after(s, observe(game, s).legal.find((l) => l.action.t === "play" && l.action.target === basket(s).uid && s.run.deck[l.action.card]!.card === card)!.action);
  const TURNS = [END, END, END] as const;
  /** Eleven things in it, on a full turn. */
  const filled = (relics: readonly string[] = [], card = "fix"): GameState => after(into("krampus_basket", Array.from({ length: 10 }, () => card), relics), ...TURNS, ...TURNS, ...TURNS);

  it("whatever takes the basket's 6 health knocks one thing out: a card, small hits together, an artifact, Faults", () => {
    const s = filled(), n = things(s);
    expect([basket(s).hp, basket(s).maxHp]).toEqual([6, 6]);
    expect(things(hits(s, "fix"))).toBe(n - 1);
    expect(basket(hits(s, "fix")).hp).toBe(6);
    const worn = structuredClone(s);
    basket(worn).hp = 1;
    expect(things(hits(worn, "fix"))).toBe(n - 1);
    expect(basket(after(worn, END)).hp).toBe(6);
    const ill = structuredClone(s);
    (basket(ill).statuses as Record<string, number>)["bleeding"] = 6;
    expect(things(after(ill, END))).toBe(n - 1);
    const stapled = filled(["stapler"]);
    expect(things(after(stapled, END))).toBe(things(stapled) - 1);
  });

  it("three things a turn, then the basket is shut and nothing can be aimed at it until the next", () => {
    const s = filled(), shut = hits(hits(hits(s, "fix"), "fix"), "fix"), aimed = (x: GameState): boolean => observe(game, x).legal.some((l) => l.action.t === "play" && l.action.target === basket(x).uid);
    expect([things(shut), aimed(shut), aimed(after(shut, END))]).toEqual([things(s) - 3, false, true]);
  });

  it("an artifact's hit breaks a link of the chain as a card's does", () => {
    const links = (relics: readonly string[]): number => { const l = last(after(into("krampus_chain", ["fix"], relics), ...TURNS, END)); return l.way === "chain" ? l.links : -1; };
    expect(links(["stapler"])).toBe(links([]) - 1);
  });

  // Regression (an audit of every artifact, 25 December 2026): a part put into Rewrite It from Scratch used up what makes the next card free.
  it("a part put into a card uses up nothing that waits for the next card", () => {
    const s = after(into("krampus_list", ["scratch", "fix", "fix", "fix", "fix"], ["candle"]), END, END), put = play(s, "scratch", "1");
    expect(left(play(put, "fix"))).toBe(left(put));
  });

  // (the owner, 2026-12-25: "If you get your presents back at the end it becomes *way* too powerful!")
  it("everybody who got a present sends one token as the last fight opens, and the present stays given away", () => {
    const alone = into("krampus_chain"), s = into("krampus_chain", undefined, [], "regular", ["bao", "meera"]);
    expect([left(s) - left(alone), fightOf(s)!.sack]).toEqual([2, fightOf(alone)!.sack]);
    expect(left(after(s, END, END, END))).toBe(left(after(alone, END, END, END)));
  });

  /** A fight begun on 25 December 2026, when he had a bar for each of two things on Hard: it goes on as it was. */
  const inTwo = (s: GameState): GameState => { const t = structuredClone(s); Object.assign(fightOf(t)!, { bars: { of: 2, then: ["chain"] } }); return t; };
  it("when a blow as the turn ends empties his first bar, the next one is told and comes", () => {
    let s = inTwo(into("krampus_list", ["squash", "fix", "fix", "fix", "fix"], [], "hard"));
    const him = enc(s).enemies[0]!, bar = him.maxHp / 2;
    s = structuredClone(s);
    enc(s).enemies[0]!.hp = bar + 1;
    s = play(s, "squash");
    expect(() => observe(game, s)).not.toThrow();
    const next = enc(after(s, END)).enemies[0]!;
    expect([next.enemy !== him.enemy, next.hp]).toEqual([true, bar]);
  });

  it("once his first bar is empty nothing hurts him, neither a card nor Faults, until your next turn", () => {
    let s = inTwo(into("krampus_list", ["fix", "fix", "fix", "fix", "fix"], [], "hard"));
    const bar = enc(s).enemies[0]!.maxHp / 2;
    enc(s).enemies[0]!.hp = bar + 1;
    (enc(s).enemies[0]!.statuses as Record<string, number>)["bleeding"] = 5;
    s = after(play(play(s, "fix"), "fix"), END);
    expect(enc(s).enemies[0]!.hp).toBe(bar);
    expect(enc(play(s, "fix")).enemies[0]!.hp).toBeLessThan(bar);
  });
});
