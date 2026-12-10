// Who acts in the foes' turn, after the Work felled one of them (ask T7-narrate-felled, the second game's slice,
// 2026-12-09): the live region and the text game read "Salt-Eel 1 is defeated. ... Salt-Eel 1: you take nothing of 12",
// where Salt-Eel 2 bit. The engine opens one act a foe still standing, left to right, labelled with its kind, so the
// k-th act of a kind is the k-th foe of that kind still standing when the foes act.

import { describe, expect, it } from "vitest";
import type { EncounterView, EventBlock, Observation, Words } from "@yard/core";
import { narrate } from "../src/index.ts";
import { copy, encounterObservation, uid } from "./fixtures.ts";

type Enc = Observation & { screen: EncounterView };

/** The hand-written fight (two Sewer Rats, 1 and 2) under words that lead a foe's acts by its name. */
function fight(words: Partial<Words> = { actorLead: "name" }): Enc {
  const o = copy(encounterObservation()) as Enc;
  return { ...o, words: { ...o.words!, ...words } };
}

/** The same fight once the first rat is gone. */
function without(o: Enc, gone: number): Enc {
  const a = copy(o);
  (a.screen as { enemies: EncounterView["enemies"] }).enemies = a.screen.enemies.filter((e) => e.uid !== gone);
  return a;
}

const player = { unit: "player" as const };
const rat = (n: number) => ({ unit: "enemy" as const, uid: n }) as never;

/** The Work fells the first rat; then each foe still standing acts: the second rat bites for 5. */
function feltThenBit(): EventBlock[] {
  return [
    {
      block: "play",
      label: "Jab",
      children: [
        { e: "hit", source: { src: "card", card: uid(1) }, target: rat(1), amount: 6, absorbed: 0, attack: true },
        { e: "defeated", enemy: 1, how: "killed" },
      ],
    },
    {
      block: "enemyTurn",
      label: "Enemy turn 2",
      children: [{ block: "enemyAct", label: "Sewer Rat", children: [{ e: "hit", source: { src: "enemy", enemy: 2 }, target: player, amount: 5, absorbed: 0, attack: true }] }],
    },
  ] as never;
}

describe("the foes' turn after the Work fells one", () => {
  it("names the act of the second of two of a kind, the first felled, as the second's", () => {
    const before = fight();
    const lines = narrate(feltThenBit(), before, without(before, 1));
    expect(lines).toContain("Sewer Rat 1 is defeated.");
    expect(lines).toContain("Sewer Rat 2: you take 5.");
    expect(lines.join(" ")).not.toMatch(/Sewer Rat 1: you take/);
  });

  it("still names each act by its own foe when none was felled", () => {
    const before = fight();
    const bite = (n: number): EventBlock => ({ block: "enemyAct", label: "Sewer Rat", children: [{ e: "hit", source: { src: "enemy", enemy: n }, target: player, amount: n, absorbed: 0, attack: true }] }) as never;
    const lines = narrate([{ block: "enemyTurn", label: "Enemy turn 2", children: [bite(1), bite(2)] }] as never, before, copy(before));
    expect(lines).toEqual(["Sewer Rat 1: you take 1.", "Sewer Rat 2: you take 2."]);
  });
});
