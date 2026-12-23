// What a run's end is remembered by (src/ended.ts): the foe that took the last of the hero's health, and how far he got.

import { describe, expect, it } from "vitest";
import type { EncounterView, EventBlock, Observation } from "@yard/core";
import { howFar, whatBeat } from "../src/index.ts";
import { copy, encounterObservation } from "./fixtures.ts";

const fight = () => copy(encounterObservation()) as Observation & { screen: EncounterView };
const lost = (n: number) => ({ e: "hp", unit: { unit: "player" }, delta: -n, after: 0, cause: "hit" });
const act = (label: string, ...children: unknown[]) => ({ block: "enemyAct", label, children });
const turn = (...children: unknown[]) => [{ block: "enemyTurn", label: "Enemy turn 2", children }] as unknown as EventBlock[];

describe("what beat the hero", () => {
  it("is the foe whose act took the last of his health, and not one that acted after or hit another", () => {
    const o = fight();
    const rat = o.screen.enemies[0]!;
    expect(whatBeat(turn(act("Somebody Else", lost(3)), act(rat.name, lost(4)), act("A Bystander", { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -9, after: 1, cause: "hit" })), o)).toEqual({ name: rat.name, foe: rat.enemy });
  });

  it("goes by the name the screen gives it, where it stands alone of its kind", () => {
    const o = fight();
    const [rat] = o.screen.enemies;
    (o.screen as { enemies: EncounterView["enemies"] }).enemies = [{ ...rat!, cast: "Fritz Haller" }];
    expect(whatBeat(turn(act(rat!.name, lost(4))), o)).toEqual({ name: "Fritz Haller", foe: rat!.enemy });
  });

  it("is the fight, where no foe's act did it, and nothing off a fight", () => {
    const o = fight();
    expect(whatBeat([{ block: "play", label: "Jab", children: [lost(2)] }] as unknown as EventBlock[], o)).toEqual({ name: o.screen.case.name, foe: null });
    expect(whatBeat([], { ...o, screen: { view: "over", result: "lost" } } as unknown as Observation)).toBeNull();
  });
});

describe("how far a run got", () => {
  it("counts the stops into its act, and says the act alone before the first", () => {
    const at = (act: number, stop: string | null) => ({ run: { act, map: { at: stop, stops: [{ id: "a", row: 0 }, { id: "b", row: 4 }] } } }) as never;
    const room = { one: "room", many: "rooms" };
    expect([howFar(at(1, null), room), howFar(at(1, "a"), room), howFar(at(2, "b"), room)]).toEqual(["in act one", "1 room into act one", "5 rooms into act two"]);
  });
});
