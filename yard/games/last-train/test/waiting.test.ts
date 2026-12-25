// No fight can be sat out. Two that could: where Block carriages gave more Block each turn than the foe hit for, a
// player who never attacked stood at full health for a hundred turns (the Brand Inspector, the Company Town); and a train
// whose every hit met one of the Town's models never reached the Town, which built the next for nothing.

import { describe, expect, it } from "vitest";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { FIGHT_KEYS, card, fight } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { payloadOf } from "../mechanics/train/payload.ts";
import { fightStart, trainOf } from "../players/record.ts";
import { waitOut } from "../players/waiting.ts";

describe("no fight can be sat out", () => {
  it.each(FIGHT_KEYS)("%s: a train of Block carriages that never attacks is beaten by turn 30", (key) => {
    const turns = waitOut(key, { seed: 1, turns: 31, difficulty: "hard" });
    expect(turns.at(-1)!.hp).toBe(0);
    expect(turns.length).toBeLessThanOrEqual(30);
  });

  // The one turn of the pack in which nobody hits and nobody grew: held by Déjà Moo it was a fight with no end.
  it("the Night Riders kept at their Lullaby by Déjà Moo grow with every one: let go after twenty, the two of them end the fight in a turn", () => {
    let s = fightStart(game, { caseId: fight("a3_herd"), deck: Array.from({ length: 10 }, () => ({ card: card("deja_moo"), tier: 0 })), hp: 80, maxHp: 80, flatcars: 1, seed: 1, difficulty: "regular" });
    const act = (key: string): void => {
      const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
      if (!r.ok) throw new Error(r.rejected.reason);
      s = r.state;
    };
    const riders = () => (s.screen.screen !== "encounter" ? [] : s.screen.enc.enemies.filter((e) => String(e.enemy) === "night_rider"));
    act("endTurn:");
    const hp = s.run.hp;
    for (let turn = 0; turn < 20; turn++) {
      for (const r of riders()) act(observe(game, s).legal.find((l) => l.key.startsWith("play:") && l.key.endsWith(`:e${r.uid}`))!.key);
      act("endTurn:");
    }
    expect(s.run.hp).toBe(hp);
    act("endTurn:");
    act("endTurn:");
    expect(s.run.hp).toBe(0);
  });

  it("the Company Town falls to carriages whose every hit meets a model, for it pays for each it builds", () => {
    let s = fightStart(game, { caseId: fight("a2_town"), deck: Array.from({ length: 10 }, () => ({ card: card("rivet_gun"), tier: 0 })), hp: 9999, maxHp: 9999, flatcars: 5, seed: 1, difficulty: "regular" });
    let turns = 0;
    for (; s.screen.screen === "encounter" && turns < 40; turns++) {
      const enc = s.screen.enc;
      const free = [1, 2, 3, 4, 5].filter((f) => trainOf(s)!.cars[String(f)] === undefined);
      const lays = enc.piles.hand.slice(0, Math.min(free.length, enc.player.energy)).map((h, i) => ({ card: h.uid as number, flatcar: free[i]! }));
      const r = step(game, s, legalAction(game, s, `endTurn:${payloadOf({ lays, lever: "end" })}`)!.action, { events: false });
      if (!r.ok) throw new Error(r.rejected.reason);
      s = r.state;
    }
    expect(s.screen.screen).not.toBe("encounter");
    expect(turns).toBeLessThanOrEqual(30);
  });
});
