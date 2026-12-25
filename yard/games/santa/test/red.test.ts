// What shows only after a turn or two in Act 3 and in the last house, and would go wrong without a word.

import { describe, expect, it } from "vitest";
import type { Action } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { fightOf } from "../content/limit.ts";
import { END, OPEN, after, enc, game, hand, into, left, play } from "./fight.ts";

const press = (payload: string): Action => ({ t: "mech", id: "limit", payload }) as Action;
const checks = Array.from({ length: 10 }, () => "check");

describe("on call", () => {
  it("a robot that was there in the middle of a turn does not come again as it ends", () => {
    let s = into("socket", checks);
    const cards = Math.max(...Object.values(fightOf(s)!.red!.dues!)), whole = s.run.hp;
    for (let i = 0; i < cards; i++) s = play(s, "check");
    expect(whole - s.run.hp + 5 * cards - enc(s).player.block).toBe(16);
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

  // Regression (the owner, 25 December 2026): only a blow made the basket whole again. Faults and artifacts finished it off, and what went on going in could not be knocked out any more.
  it("the basket mends whatever it loses, so a blow of 6 still knocks the top thing out", () => {
    let s = into("krampus_basket", ["fix", "fix", "fix", "fix", "fix"], ["stapler", "emeka", "cracker"]);
    const basket = (x: ReturnType<typeof into>) => enc(x).enemies.find((e) => e.enemy === "basket"), things = (x: ReturnType<typeof into>): number => { const last = fightOf(x)!.last!; return last.way === "basket" ? last.things.length : -1; };
    s = structuredClone(s);
    (basket(s)!.statuses as Record<string, number>)["bleeding"] = 12;
    s = after(s, OPEN, ...Array.from({ length: 12 }, () => END));
    expect(basket(s)?.hp).toBe(basket(s)?.maxHp);
    const blow = observe(game, s).legal.find((l) => l.action.t === "play" && l.action.target === basket(s)!.uid)!;
    expect(things(after(s, blow.action))).toBe(things(s) - 1);
  });

  it("one a turn gives a present back", () => {
    let s = into("krampus_chain");
    s = { ...s, run: { ...s.run, mech: { limit: { ...(s.run.mech!["limit"] as object), gave: ["bao", "meera"] } } } } as typeof s;
    const calls = (): number => observe(game, s).legal.filter((l) => l.key.includes("light:")).length;
    expect(calls()).toBe(2);
    s = after(s, press("light:bao"));
    expect(calls()).toBe(0);
    s = after(s, END);
    expect(calls()).toBe(1);
  });
});
