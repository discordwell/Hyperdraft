// A blow is read ahead of its replay's layout: whom it fells, and where it stands in the row of its deed.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, LogEntry } from "@yard/core";
import type { Blow } from "../../src/shared/timeline/blows.ts";
import { blowsIn, neverCome } from "../../src/shared/timeline/blows.ts";
import { eventTiming } from "../../src/shared/timeline/durations.ts";

const foe = (uid: number) => ({ unit: "enemy", uid }) as const;
const hit = (target: object, amount = 6) => ({ e: "hit", target, amount, attack: true, absorbed: 0 }) as unknown as GameEvent;
const hp = (unit: object, after: number) => ({ e: "hp", unit, delta: -6, after, cause: "damage" }) as unknown as GameEvent;
const down = (enemy: number) => ({ e: "defeated", enemy, how: "killed" }) as unknown as GameEvent;
const over = (result: "victory" | "loss") => ({ e: "encounterEnded", result, way: null, turn: 1 }) as unknown as GameEvent;
const deed = (block: string, ...children: readonly LogEntry[]) => ({ block, label: "", children }) as unknown as EventBlock;

describe("what a blow comes to", () => {
  it("fells whoever its hp leaves nothing: a foe, the last of the fight, or Augie", () => {
    const [a, b, c] = [hit(foe(1)), hit(foe(2)), hit({ unit: "player" })];
    const falls = down(1);
    const goesOn = blowsIn([deed("play", a, hp(foe(1), 0), falls), deed("enemyAct", c, hp({ unit: "player" }, 3))]);
    expect(goesOn.get(a)!.fells).toBe("foe");
    expect(goesOn.get(falls)).toBe(goesOn.get(a));
    expect(goesOn.get(c)!.fells).toBeNull();
    const won = blowsIn([deed("play", a, hp(foe(1), 0), down(1), b, hp(foe(2), 0), down(2)), deed("encounterEnd", over("victory"))]);
    expect([won.get(a)!.fells, won.get(b)!.fells]).toEqual(["foe", "last"]);
    const lost = blowsIn([deed("enemyAct", c, hp({ unit: "player" }, 0)), deed("encounterEnd", over("loss"))]);
    expect(lost.get(c)!.fells).toBe("augie");
  });

  it("counts the blows of one deed, not of the next man's", () => {
    const [a, b, c] = [hit({ unit: "player" }), hit({ unit: "player" }), hit({ unit: "player" })];
    const at = blowsIn([deed("enemyTurn", deed("enemyAct", a, b), deed("enemyAct", c))]);
    expect([a, b, c].map((e) => [at.get(e)!.nth, at.get(e)!.of])).toEqual([[0, 2], [1, 2], [0, 1]]);
  });

  it("is yours whatever sets it off and whatever turn it falls in, a foe's in his act, and the room's own is nobody's", () => {
    const spoke = { e: "triggered", by: { src: "relic", relic: "sap_gloves" } } as unknown as GameEvent;
    const struck = (target: object, attack: boolean) => ({ ...hit(target), attack }) as GameEvent;
    const [card, habit, dusk, dawn, owed, back, his, brawl, drain, keepsake] = [struck(foe(1), true), struck(foe(2), false), struck(foe(1), false), struck(foe(1), false), struck(foe(1), true), struck(foe(1), false), struck({ unit: "player" }, true), struck(foe(2), true), struck(foe(1), false), struck(foe(1), false)];
    const at = blowsIn([
      deed("play", card, spoke, habit),
      deed("endTurn", spoke, dusk),
      deed("enemyTurn", deed("enemyAct", his, spoke, back, brawl), deed("sceneAct", drain, spoke, keepsake)),
      deed("turnStart", owed, spoke, dawn),
    ]);
    expect([card, habit, dusk, back, keepsake, owed, dawn].map((e) => at.get(e!)!.by)).toEqual(Array(7).fill("you"));
    expect([his, brawl].map((e) => at.get(e!)!.by)).toEqual(["actor", "actor"]);
    expect(at.get(drain!)!.by).toBeNull();
    expect([card, owed, dawn].map((e) => at.get(e!)!.later === true)).toEqual([false, true, false]);
  });

  // The Mayor's Special, 2026-12-25: his crowd turns on him in your own turn, one after another, and Augie stays where he is.
  it("is whoever's act it is where an act out of the row's turn says whose, attack or not, and never yours", () => {
    const thrown = { ...hit(foe(1), 50), attack: false } as GameEvent;
    const at = blowsIn([deed("endTurn", deed("caseStep", { ...deed("enemyAct", thrown), actor: 2 } as unknown as EventBlock))]);
    expect(at.get(thrown)!.by).toBe("actor");
  });

  it("is the last thing told of a won fight's foes: nobody comes in after it only to go out again", () => {
    const comes = (enemy: number) => ({ e: "arrived", enemy }) as unknown as GameEvent;
    const [last, falls, wave, guest, his, theirs] = [hit(foe(1)), down(1), { e: "waveIn" } as unknown as GameEvent, comes(7), hp(foe(7), 4), hp(foe(2), 0)];
    const early = comes(2);
    const play = deed("play", early, last, hp(foe(1), 0), falls, wave, guest, his, theirs);
    expect([...neverCome([play, deed("encounterEnd", over("victory"))])]).toEqual([wave, guest, his]);
    expect([...neverCome([play, deed("encounterEnd", over("loss"))])]).toEqual([]);
    expect([...neverCome([play])]).toEqual([]);
  });

  it("lets a man fall under the next blow of the same deed, and holds for his fall after the last", () => {
    const ctx = (blow: Blow) => ({ prev: null, afterHit: false, within: ["play"] as const, blow });
    expect(eventTiming(down(1), ctx({ fells: "foe", by: "you", nth: 0, of: 3 })).gap).toBe(60);
    expect(eventTiming(down(1), ctx({ fells: "foe", by: "you", nth: 2, of: 3 })).gap).toBe(340);
  });
});
