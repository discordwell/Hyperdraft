// What a card says is what happens, for the words only this game's cards have (content/deeds.ts). A promise of the game, 25 December 2026.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { EVENTS } from "../content/events.ts";
import { ahead, away } from "../content/limit.ts";
import { END, OPEN, after, enc, game, hand, held, into, left, play } from "./fight.ts";

const fill = (n: number, ...cards: readonly string[]): readonly string[] => [...cards, ...Array.from({ length: n - cards.length }, () => "fix")];
/** On to the first turn that has these cards in the hand. */
const until = (s: GameState, ...cards: readonly string[]): GameState => (cards.every((c) => held(s, c) !== undefined) ? s : until(after(s, END), ...cards));
const health = (s: GameState): number => enc(s).enemies.reduce((n, e) => n + e.hp, 0);
const choose = (s: GameState, card: string): GameState => after(s, { t: "chooseCard", card: held(s, card) } as Action);

describe("whoever is sent", () => {
  it.each(["1", "2"])("is home on the turn that was told, and only then: %s", (how) => {
    let s = play(into("legacy", fill(5, "delegate")), "delegate", how);
    const [told] = away(game, s), was = health(s);
    for (let turn = 1; turn < told!.turns; turn++) s = after(s, END);
    expect(health(s)).toBe(was);
    expect(health(after(s, END))).toBeLessThan(was);
    expect(away(game, after(s, END))).toEqual([]);
  });

  it("is home at once at a stand-up, and not once more", () => {
    let s = play(into("legacy", fill(5, "delegate", "standup")), "delegate", "2");
    const was = health(s);
    s = play(s, "standup");
    expect(health(s)).toBeLessThan(was);
    expect(health(after(s, END, END))).toBe(health(s));
  });

  it("brings the card back played, for nothing", () => {
    const s = choose(play(into("clock", fill(5, "fan", "think")), "fan"), "think"), home = after(s, { t: "doneChoosing" } as Action, END);
    expect(health(home)).toBeLessThan(health(s));
    expect(left(home)).toBe(left(s));
  });

  // Regression (an agent's random fights, 25 December 2026): with the first card chosen the page could not be drawn.
  it("can be chosen one after the other, with the next turn told in between", () => {
    const s = choose(play(into("clock", fill(5, "fan", "think", "check")), "fan"), "think");
    expect(observe(game, s).legal.some((l) => l.action.t === "chooseCard" && l.action.card === held(s, "check"))).toBe(true);
    expect(ahead(game, s)).toHaveLength(3);
  });
});

describe("a card at cost 0 until the reset", () => {
  it("costs nothing with every copy of it, comes round again, and costs something after any reset", () => {
    const cost = (s: GameState): number => { const was = left(s); return was - left(play(s, "seen")); };
    let s = play(into("legacy", ["seen", "seen", "seen", "fix"]), "seen");
    expect(cost(s)).toBe(0);
    s = after(play(s, "seen"), END);
    expect(cost(s)).toBe(0);
    expect(cost(after(s, OPEN))).toBeGreaterThan(0);
    expect(cost(after(s, END, END))).toBeGreaterThan(0);
  });
});

describe("what waits for the reset", () => {
  const waits = play(into("legacy", fill(5, "build")), "build");
  it("comes down at a present as it does by the clock", () => {
    expect(health(after(waits, OPEN))).toBeLessThan(health(waits));
    expect(health(after(waits, END, END))).toBe(health(waits));
    expect(health(after(waits, END, END, END))).toBeLessThan(health(waits));
  });

  it("is on top of the five, and cheaper", () => {
    const s = choose(play(until(into("clock", fill(12, "stash", "think")), "stash", "think"), "stash"), "think");
    expect(held(s, "think")).toBeUndefined();
    const back = after(s, OPEN);
    expect(hand(back).length).toBe(6);
    expect(left(back) - left(play(back, "think"))).toBeLessThan((game.content.cards["think" as never] as { base: { cost: number } }).base.cost);
  });
});

describe("the limit", () => {
  it("is never above what a reset makes it by a card, and nothing is borrowed that is not there", () => {
    const s = play(into("legacy", fill(5, "borrow", "borrow", "borrow")), "borrow");
    expect(left(s)).toBe(left(into("legacy")));
    expect(() => play(play(s, "borrow"), "borrow")).toThrow("no borrow to play");
  });
});

describe("a hand", () => {
  it("holds a card that stays as one of its five", () => {
    const s = until(into("legacy", fill(15, "workaround")), "workaround"), next = after(s, END);
    expect(held(next, "workaround")).toBe(held(s, "workaround"));
    expect(hand(next).length).toBe(hand(s).length);
    expect(hand(after(s, OPEN)).length).toBe(hand(s).length);
  });
});

describe("a foe", () => {
  it("that is put off does nothing, then both, and is put off once until the reset", () => {
    // The other of the two cannot be put off by this one: it does what it does on both turns.
    const s = play(into("cellar", fill(5, "reschedule", "reschedule")), "reschedule"), plain = into("cellar", fill(5, "reschedule"));
    const lost = (a: GameState, ...b: readonly Action[]): number => a.run.hp - after(a, ...b).run.hp;
    expect(lost(s, END)).toBeLessThan(lost(plain, END));
    expect(lost(s, END, END)).toBe(lost(plain, END, END));
    expect(() => play(after(s, END), "reschedule")).toThrow("no reschedule");
  });

  it("pays for a closed ticket once, whether or not it gets up again", () => {
    let s = into("cellar", fill(5, "ticket", "ticket", "refactor", "refactor"));
    const alone = enc(s).enemies.length;
    let paid = 0;
    for (let n = 0; n < 14 && s.screen.screen === "encounter"; n++) {
      s = held(s, "ticket") === undefined ? after(s, END) : s;
      const was = left(s), next = was < 2 ? after(s, OPEN) : play(s, "ticket");
      if (was >= 2 && next.screen.screen === "encounter" && left(next) > was - 2) paid++;
      s = next;
    }
    expect(paid).toBeLessThanOrEqual(alone);
  });

  it("that a Force Quit finishes leaves nothing behind", () => {
    const lies = (by: string): boolean => enc(play(play(into("cellar", fill(5, "refactor", "refactor", "quit")), "refactor"), by)).enemies.some((e) => e.enemy === "body");
    expect(lies("refactor")).toBe(true);
    expect(lies("quit")).toBe(false);
  });
});

// Regression (an agent's walk through whole nights, 25 December 2026): the whiteboard gave a card that had another name by then.
it("what lies on the road names cards that there are", () => {
  const named = EVENTS.flatMap((e) => e.choices.flatMap((c) => [...c.pays, ...c.gets])).flatMap((x) => ("card" in x ? [x.card] : "curse" in x ? [x.curse] : []));
  expect(named.filter((id) => game.content.cards[id as never] === undefined)).toEqual([]);
});
