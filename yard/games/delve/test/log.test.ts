// The battle log and the text game (KEPT.md, bugs 16, 28 and 29): a thing is told after what caused it, a row or a raise typed as
// the screen shows it is taken, and a card that does not fit is told where it does.

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import type { Card, Fight } from "./helpers/asked-fight.ts";
import { FRAIL, fight } from "./helpers/asked-fight.ts";

describe("the battle log", () => {
  // Regression (2026-12-20, LN523): "Drystone Wall takes 6." stood above the wolf's hit that caused it.
  it("tells a foe's hit before what it does to a wall, in every fight", () => {
    const seen = new Set<string>(), wrong: string[] = [];
    for (const c of Object.values(game.content.cases)) {
      const f = fight([["wall", 2], ["hurdle", 2], ["shalewall", 2], ["turf", 2], "brace", "pick"], { room: c.id, hard: true, hp: 500 });
      for (let turn = 1; turn <= 5 && f.s.screen.screen === "encounter"; turn++) {
        let hit: Extract<GameEvent, { e: "hit" }> | null = null, took = 0;
        const close = () => void (hit !== null && took < (hit.taken ?? 0) && wrong.push(`${c.name}, turn ${turn}: walls take ${hit.taken}, and ${took} of it is told by the next hit`));
        for (const e of f.press(f.most()).told) {
          if (e.e === "hit") {
            close();
            [hit, took] = [e, 0];
          } else if (e.e === "mech" && e.by === COURSE && ["walled", "flat", "broke"].includes(e.ev)) {
            seen.add(e.ev);
            if (e.ev === "walled") took += e.n;
            if (hit?.target.unit !== "player" || (hit.taken ?? 0) === 0) wrong.push(`${c.name}, turn ${turn}: "${e.told}" before the hit`);
          }
        }
        close();
      }
    }
    expect(wrong).toEqual([]);
    expect(seen).toEqual(new Set(["walled", "flat", "broke"]));
  });

  // Regression (LN35; 2026-12-22): a Throw Ore with too little ore did nothing, and no line said so.
  it("says so of a card that does nothing for want of ore", () => {
    const f = fight(["paydirt"], { alone: true }), uid = f.uid("paydirt");
    expect(f.work("paydirt@1").told.some((e) => e.e === "mech" && e.ev === "short" && e.about?.card === uid && (e.told ?? "") !== "")).toBe(true);
  });

  // Regression (2026-12-20): "The fight is over, so the 2 cards to the right do not activate. You go down."
  it("tells why a fight ended before what is left undone by it", () => {
    const deck: readonly Card[] = ["pick", "pick"];
    const lost = fight(deck, { hp: 3, foes: [{ snaps: 7 }], alone: true }).work("pick@1 pick2@2");
    const won = fight(deck, { foes: [FRAIL], alone: true }).work("pick@1 pick2@2");
    const woke = fight(["burst", ["mattock", 4]], { foes: [FRAIL], seam: { metal: 0, ore: 90 } }).work("burst@1 mattock@3");
    const at = (f: Fight, is: (e: GameEvent) => boolean): number => f.told.findIndex(is);
    const told = (f: Fight, by: string, ev: string): number => at(f, (e) => e.e === "mech" && e.by === by && e.ev === ev);
    expect(lost.s.screen.screen).toBe("over");
    expect(told(lost, COURSE, "unfired")).toBeGreaterThan(at(lost, (e) => e.e === "encounterEnded"));
    expect(told(won, COURSE, "unfired")).toBeGreaterThan(at(won, (e) => e.e === "defeated"));
    expect(told(woke, NOISE, "waits")).toBeGreaterThan(at(woke, (e) => e.e === "defeated"));
    for (const f of [won, woke]) expect(at(f, (e) => e.e === "defeated")).toBeGreaterThan(-1);
  });
});

describe("the text game", () => {
  const typed = (f: Pick<Fight, "game" | "s">, text: string): string => {
    const obs = observe(f.game, f.s), r = parseCommand(text, actionNames(obs), obs, f.game);
    return r.ok ? r.legal.key : `no: ${r.error}`;
  };

  // Regression (2026-12-09, 2026-12-10): the screen's own example named cards the hand did not hold, "Pick #9" was read as whatever card is
  // number 9, and "raise pick" was an unknown command.
  it("takes the row its screen gives as an example, a card by its name and number, and a raise by the card's name", () => {
    const f = fight(["pick", "mattock", "brace", "wall"], { hard: true }), brace = f.uid("brace");
    const example = /type them left to right with their blocks, counted from 1: "([^"]+)"/.exec(renderObservation(observe(f.game, f.s)))![1]!;
    expect(typed(f, example)).toMatch(/^endTurn:\d/);
    expect(typed(f, `Work: Brace #${brace} on 1`)).toBe(`endTurn:${brace}@0`);
    expect(typed(f, `Work: Pick #${brace} on 1`)).toMatch(/^no: .*not a card in your hand/);
    const won = fight(["pick", "mattock"], { foes: [FRAIL], run: { [COURSE]: { ore: { 2: 9 } } } }).work("pick@1");
    expect(typed(won, "raise mattock")).toBe(`mech:${COURSE}:raise:${won.uid("mattock")}`);
    expect(typed(won, "raise cairn")).toMatch(/^no: .*not offered now/);
  });

  // Regression (2026-12-11): a refusal sent a card to a block it does not fit on.
  it("names, for a card that does not fit, a place that takes it", () => {
    let advice = 0;
    for (const stands of [1, 2, 3, 4])
      for (const before of ["", ...[1, 2, 3, 4].filter((b) => b !== stands).map((b) => `pick@${b} `)])
        for (const at of [1, 2, 3, 4]) {
          const f = fight(["wall", "mattock", "pick"], { alone: true }).work(`wall@${stands}`), row = (n: number) => f.payload(`${before}mattock@${n}`.split(" ").sort((a, b) => Number(a.split("@")[1]) - Number(b.split("@")[1])).join(" "));
          for (const part of / so lay .+? on (.+)$/.exec(f.problem(row(at)) ?? "")?.[1]?.split(/, | or /) ?? []) {
            advice++;
            expect([stands, before, at, part, f.problem(row(Number(/\d+/.exec(part)![0])))]).toEqual([stands, before, at, part, null]);
          }
        }
    expect(advice).toBeGreaterThan(0);
  });
});
