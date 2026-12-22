// Act 3's fights (docs/yard/four-dollars/fights.md): the act's own rule, people who get up again, as a player meets it.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, GameState } from "@yard/core";
import { buildExampleState, cardId, caseId, legalAction, observe, step } from "@yard/core";
import { noir } from "../src/index.ts";

const face = (amount: number, target: "allEnemies" | "chosen") => ({ cost: 0, keywords: [], effect: [{ op: "damage", amount, times: 1, target: { sel: target } }] });
const card = (id: string, symbols: string[], f: ReturnType<typeof face>) => ({ id: cardId(id), name: id, rarity: "common", archetype: "neutral", type: "attack", symbols, base: f, upgraded: f }) as unknown as CardDef;
const SWEEP = card("test_sweep", ["key", "lens"], face(400, "allEnemies"));
const game: Game = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [SWEEP.id]: SWEEP } } };

const start = (id: string): GameState =>
  buildExampleState(game, { case: caseId(id), difficulty: "regular", hp: 70, gold: 0, deck: Array.from({ length: 12 }, (_, i) => ({ label: `c${i}`, card: SWEEP.id, upgraded: false })), relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
const act = (s: GameState, key: string): GameState => {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(key);
  return r.state;
};
const sweep = (s: GameState): GameState => act(s, `play:${seen(s).hand[0]!.uid}`);
const seen = (s: GameState) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("the fight is over");
  return v;
};

describe("people who get up again", () => {
  it("lie still for your next two turns, then stand at their old places with half their health, and swing at the end of that turn", () => {
    let s = sweep(start("stop_press"));
    const before = seen(s);
    expect(before.enemies).toEqual([]);
    expect(before.down?.map((d) => [d.name, d.up, d.hp])).toEqual([["Usher", 4, 23], ["Usher", 4, 23]]);
    for (let t = 2; t <= 3; t++) {
      s = act(s, "endTurn:");
      expect(seen(s).turn).toBe(t);
      expect(seen(s).enemies.filter((e) => e.name === "Usher")).toEqual([]);
    }
    const hp = s.run.hp;
    s = act(s, "endTurn:");
    const ushers = seen(s).enemies.filter((e) => e.name === "Usher");
    expect(ushers.map((e) => [e.uid, e.hp])).toEqual(before.down!.map((d) => [d.uid, 23]));
    expect(ushers.every((e) => e.intent !== null)).toBe(true);
    expect(seen(s).down).toBeUndefined();
    expect(hp).toBeGreaterThan(0);
  });

  it("an ordinary case closes the moment everybody is down at once with nobody left to come", () => {
    let s = start("stop_press");
    // Every room he meets goes down in a card; the case still waits for the last people to have come.
    let turns = 0;
    while (s.screen.screen === "encounter") {
      turns = seen(s).turn;
      s = seen(s).enemies.length > 0 ? sweep(s) : act(s, "endTurn:");
    }
    expect(turns).toBe(5);
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "passed" });
  });

  it("an elite beaten with steps still open gets up; once the steps are filled he stays down where he lies, and the case is done", () => {
    let s = sweep(start("every_death_in_harrow"));
    expect(s.screen.screen).toBe("encounter");
    expect(seen(s).down?.map((d) => d.name)).toContain("The County Recorder");
    if (s.screen.screen !== "encounter") throw new Error("over");
    // One symbol short on every step but his, as spends would leave them.
    s = structuredClone(s);
    if (s.screen.screen !== "encounter") throw new Error("over");
    const [ledgers, signature] = s.screen.enc.progress.beats.flatMap((b) => b.steps);
    ledgers!.filled = true;
    signature!.placed = 4;
    s = act(s, `endTurn:${seen(s).hand[0]!.uid}`);
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
  });
});
