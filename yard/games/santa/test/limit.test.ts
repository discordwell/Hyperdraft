// The rule of the limit, and what is said beforehand. Promises of the game's first day, 25 December 2026.

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { doors } from "../content/doors.ts";
import { lastSeen } from "../content/last.ts";
import { LIMIT, SACK, ahead, fightOf, nightOf, passedBy } from "../content/limit.ts";
import { END, OPEN, after, enc, game, hand, into, left, play } from "./fight.ts";

describe("the limit", () => {
  it("is whole on turns 1, 4 and 7, and what is used stays used in between", () => {
    let s = into("clock", ["fix", "fix", "fix", "fix", "fix"]);
    const seen: number[] = [];
    for (let turn = 1; turn <= 7; turn++) { seen.push(left(s)); s = after(play(s, "fix"), END); }
    expect(seen).toEqual([LIMIT, LIMIT - 1, LIMIT - 2, LIMIT, LIMIT - 1, LIMIT - 2, LIMIT]);
  });

  it("is whole at once out of a present, with a new hand, and the clock goes on as it did", () => {
    const before = after(play(play(into("clock", Array.from({ length: 20 }, () => "fix")), "fix"), "fix"), END), s = after(play(before, "fix"), OPEN);
    expect(left(s)).toBe(LIMIT);
    expect(hand(s).filter((u) => hand(before).includes(u))).toEqual([]);
    expect(fightOf(s)!.sack).toBe(SACK - 1);
    expect(fightOf(s)!.left).toBe(fightOf(before)!.left);
  });

  it("is smaller once for what was borrowed from it", () => {
    let s = play(into("clock", ["borrow", "fix", "fix", "fix", "fix"]), "borrow");
    const seen: number[] = [];
    for (let turn = 1; turn <= 7; turn++) { seen.push(left(s)); s = after(s, END); }
    expect(seen[3]).toBeLessThan(LIMIT);
    expect(seen[6]).toBe(LIMIT);
  });
});

// Regression (the owner, 25 December 2026: "it should count as the current act"): the sack was filled as the last house was won, so a present left there
// was the first of the next act, and one that was over at the end of an act was worth nothing.
describe("a present left at the last house of an act", () => {
  it.each([[1, "desk:leave", 1], [1, "desk:keep", 0], [0, "desk:keep", 0]] as const)("is out of that act's sack, and the next begins with a full one: %i in it, %s", (had, does, gave) => {
    let s = structuredClone(doors(game)["captcha"]());
    const payload = (x: typeof s): readonly string[] => observe(game, x).legal.flatMap((l) => (l.action.t === "mech" ? [l.action.payload] : [])), before = nightOf(s.run)!.gave.length;
    Object.assign(enc(s).mech!["limit"] as object, { sack: had });
    for (const e of enc(s).enemies) e.hp = 1;
    while (s.screen.screen === "encounter") s = after(s, observe(game, s).legal.find((l) => l.action.t === "play" && l.action.target !== null)?.action ?? END);
    while (payload(s).length === 0) s = after(s, observe(game, s).legal.at(-1)!.action);
    expect([nightOf(s.run)!.sack, payload(s).includes("desk:leave")]).toEqual([had, had > 0]);
    // Regression (a reader of the text, the same day): whoever was asked for a present counted as somebody who got none before he had chosen.
    const without = passedBy(nightOf(s.run)!).length;
    s = after(s, observe(game, s).legal.find((l) => l.action.t === "mech" && l.action.payload === does)!.action);
    expect([s.run.act, nightOf(s.run)!.sack, nightOf(s.run)!.gave.length - before, passedBy(nightOf(s.run)!).length - without]).toEqual([2, SACK, gave, 1 - gave]);
  });
});

describe("what is said beforehand", () => {
  it.each(Object.keys(game.content.cases))("is what every foe then does, over nine turns: %s", (room) => {
    let s = into(room), said = ahead(game, s);
    const told: string[] = [], came: string[] = [];
    for (let turn = 1, at = 0; turn <= 9 && s.screen.screen === "encounter"; turn++, at++) {
      if (at === said.length) { said = ahead(game, s); at = 0; }
      const o = observe(game, s).screen;
      if (o.view !== "encounter") break;
      told.push(...o.enemies.map((e) => `${turn} ${e.uid} ${said[at]!.foes.get(e.uid)?.text}`));
      came.push(...o.enemies.map((e) => `${turn} ${e.uid} ${e.intent?.text}`));
      s = after(s, END);
    }
    expect(came).toEqual(told);
  });

  // Regressions (a reader of the text, 25 December 2026), all three in what is told of a turn before it ends.
  it.each(["krampus_basket", "krampus_chain", "krampus_list"])("is not \"does nothing\" where he has more with him afterwards: %s", (room) => {
    const idle: number[] = [];
    let s = into(room), grew = 0;
    for (let turn = 1; turn <= 9; turn++) {
      const o = observe(game, s).screen, had = JSON.stringify(fightOf(s)!.last);
      s = after(s, END);
      if (JSON.stringify(fightOf(s)!.last) === had) continue;
      grew++;
      if (o.view === "encounter" && o.enemies[0]!.intent?.nothing !== null) idle.push(turn);
    }
    expect([grew > 2, idle]).toEqual([true, []]);
  });

  it.each(["reschedule", "reboot", "shift", "meeting"])("is what the next clock reset gives with the chain on it, his round changed by %s", (card) => {
    for (const waits of [0, 1, 2]) {
      let s = play(after(into("krampus_chain", Array(8).fill(card)), ...Array(waits).fill(END)), card);
      const { resets } = fightOf(s)!, said: number[] = [];
      for (; fightOf(s)!.resets === resets; s = after(s, END)) said.push(lastSeen(game, s)!.gives[0]);
      expect(said, `played on turn ${waits + 1}`).toEqual(said.map(() => left(s)));
    }
  });

  it.each([[[], [0, 0, LIMIT]], [["sonnet"], [0, 0, LIMIT + 3]]] as const)("is what is left over for the next turn: %j", (relics, more) => {
    let s = into("cellar", undefined, relics);
    expect(more.map(() => { const o = observe(game, s).screen, over = (o.view === "encounter" ? o.energyCarry : null) ?? 0; s = after(s, END); return left(s) - over; })).toEqual(more);
  });
});
