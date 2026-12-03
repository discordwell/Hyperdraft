// Drinking (rules 13, 80-83, 143; Hip Flask, Gin Mill, Breath Mints' negative addDrunk, Hair of the Dog's endReeling).
// Unit: drink, scry and pairs (U4).
//
// The engine's staticsOf (U1) is faked: it reads the statics of the relics a
// test lists, which is all drinking asks of it. Rule 83 (Drunk resets when an
// encounter ends) and rule 10 (a spent Drink adds nothing) belong to the
// engine and the case track.

import { describe, expect, it, vi } from "vitest";
import type { CardFace, EncSim, GameEvent, Op, StaticMod, TextCtx } from "@yard/core";
import { canPlayDrink, drinkOf, drunkTurnStart } from "../src/drink/drunk.ts";
import { drink } from "../src/drink/ops/drink.ts";
import { setDrunk } from "../src/drink/ops/setDrunk.ts";
import { addDrunk } from "../src/drink/ops/addDrunk.ts";
import { endReeling } from "../src/drink/ops/endReeling.ts";

const fake = vi.hoisted(() => {
  const statics: Record<string, StaticMod[]> = {
    hip_flask: [{ mod: "firstDrinkFree" }],
    gin_mill: [{ mod: "energyPerTurn", delta: 1 }],
  };
  return {
    staticsOf(es: EncSim, kind: string): StaticMod[] {
      return es.run.relics.flatMap((r) => statics[r] ?? []).filter((m) => m.mod === kind);
    },
  };
});

vi.mock("@yard/core", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  staticsOf: fake.staticsOf,
  hasStatic: (es: EncSim, kind: string) => fake.staticsOf(es, kind).length > 0,
}));

type Sim = { es: EncSim; events: GameEvent[] };

function sim(drunk: number, relics: string[] = []): Sim {
  const events: GameEvent[] = [];
  const es = {
    game: { content: { tuning: { drunkFree: 2, drunkCap: 4 } } },
    run: { relics },
    enc: { player: { energy: 3, block: 0, drunk, firstDrinkUsed: false }, piles: { habits: [] }, turnState: { reeling: false } },
    log: { enabled: true, emit: (e: GameEvent) => void events.push(e), open() {}, close() {}, take: () => [] },
    stack: [],
  } as unknown as EncSim;
  return { es, events };
}

const face = (...effect: Op[]): CardFace => ({ cost: 0, keywords: [], effect });
const SHOT = face({ op: "gainEnergy", n: 1 }, { op: "drink", n: 1 });
const GIN = face({ op: "gainEnergy", n: 3 }, { op: "drink", n: 2 });
const JAB = face({ op: "damage", amount: 6, times: 1, target: { sel: "chosen" } });
const CTX = { source: { src: "case" }, target: null, subject: null, paired: false } as const;
const TC = { game: {}, combat: null } as unknown as TextCtx;
const INTENT = { ...TC, voice: "it" } as TextCtx;

/** Plays the face's drink operations as the interpreter would. */
function playDrink(s: Sim, f: CardFace): void {
  for (const op of f.effect) if (op.op === "drink") drink.execute(op, CTX, s.es);
}

describe("Drink (rules 80-81)", () => {
  it("rule 80: Drink adds 1 Drunk and Drink 2 adds 2", () => {
    const s = sim(0);
    playDrink(s, SHOT);
    expect(s.es.enc.player.drunk).toBe(1);
    playDrink(s, GIN);
    expect(s.es.enc.player.drunk).toBe(3);
    expect(s.events).toEqual([
      { e: "drunk", delta: 1, after: 1 },
      { e: "drunk", delta: 2, after: 3 },
    ]);
  });

  it("rule 80: drinkOf reads a face's Drink, 0 for a card without one", () => {
    expect(drinkOf(SHOT)).toBe(1);
    expect(drinkOf(GIN)).toBe(2);
    expect(drinkOf(JAB)).toBe(0);
  });

  it.each([
    [0, "Drink", SHOT, true],
    [3, "Drink", SHOT, true],
    [4, "Drink", SHOT, false],
    [2, "Drink 2", GIN, true],
    [3, "Drink 2", GIN, false],
    [4, "no Drink", JAB, true],
  ] as const)("rule 81: at Drunk %i a card with %s can be played: %s", (drunk, _name, f, expected) => {
    expect(canPlayDrink(sim(drunk).es, f)).toBe(expected);
  });

  it("rule 82 / 13: Drunk drops by 1 at the start of the turn, never below 0, whatever relics are held", () => {
    const s = sim(2, ["hip_flask", "gin_mill"]);
    drunkTurnStart(s.es);
    drunkTurnStart(s.es);
    drunkTurnStart(s.es);
    expect(s.es.enc.player.drunk).toBe(0);
    expect(s.events).toEqual([
      { e: "drunk", delta: -1, after: 1 },
      { e: "drunk", delta: -1, after: 0 },
    ]);
  });
});

describe("Hip Flask: the first Drink card you play in each encounter adds no Drunk", () => {
  it("the first Drink adds nothing, the second adds as usual", () => {
    const s = sim(0, ["hip_flask"]);
    playDrink(s, GIN);
    expect(s.es.enc.player.drunk).toBe(0);
    playDrink(s, SHOT);
    expect(s.es.enc.player.drunk).toBe(1);
    expect(s.events).toEqual([{ e: "drunk", delta: 1, after: 1 }]);
  });

  it("rule 81 counts the free first Drink: at Drunk 4 the first Drink card can be played, the next cannot", () => {
    const s = sim(4, ["hip_flask"]);
    expect(canPlayDrink(s.es, GIN)).toBe(true);
    playDrink(s, GIN);
    expect(s.es.enc.player.drunk).toBe(4);
    expect(canPlayDrink(s.es, SHOT)).toBe(false);
  });

  it("without Hip Flask the first Drink is not free", () => {
    const s = sim(0);
    playDrink(s, SHOT);
    expect(s.es.enc.player.drunk).toBe(1);
    expect(s.es.enc.player.firstDrinkUsed).toBe(true);
  });
});

describe("enemy Drunk and Gin Mill (rules 143, 13)", () => {
  it("rule 143: an intent adds Drunk but never takes it above 4", () => {
    const s = sim(3);
    addDrunk.execute({ op: "addDrunk", n: 2 }, CTX, s.es);
    expect(s.es.enc.player.drunk).toBe(4);
    addDrunk.execute({ op: "addDrunk", n: 1 }, CTX, s.es);
    expect(s.es.enc.player.drunk).toBe(4);
    expect(s.events).toEqual([{ e: "drunk", delta: 1, after: 4 }]);
  });

  it("Gin Mill (rule 13): Drunk becomes 4 at the start of the encounter and drops to 3 as turn 1 starts", () => {
    const s = sim(0, ["gin_mill"]);
    setDrunk.execute({ op: "setDrunk", n: 4 }, CTX, s.es);
    expect(s.es.enc.player.drunk).toBe(4);
    drunkTurnStart(s.es);
    expect(s.es.enc.player.drunk).toBe(3);
    expect(s.events).toEqual([
      { e: "drunk", delta: 4, after: 4 },
      { e: "drunk", delta: -1, after: 3 },
    ]);
  });

  it("Breath Mints: a negative addDrunk in a passive drops Drunk, never below 0", () => {
    const s = sim(1);
    addDrunk.execute({ op: "addDrunk", n: -1 }, CTX, s.es);
    addDrunk.execute({ op: "addDrunk", n: -1 }, CTX, s.es);
    expect(s.es.enc.player.drunk).toBe(0);
    expect(s.events).toEqual([{ e: "drunk", delta: -1, after: 0 }]);
  });
});

describe("endReeling (V36, Hair of the Dog)", () => {
  it("ends Reeling, and does nothing without it", () => {
    const s = sim(3);
    s.es.enc.turnState.reeling = true;
    endReeling.execute({ op: "endReeling" }, CTX, s.es);
    expect(s.es.enc.turnState.reeling).toBe(false);
    endReeling.execute({ op: "endReeling" }, CTX, s.es);
    expect(s.es.enc.turnState.reeling).toBe(false);
    expect(s.events).toEqual([]);
  });
});

describe("text (rendered from the operations)", () => {
  it.each([
    [drink.text({ op: "drink", n: 1 }, TC), "drink"],
    [drink.text({ op: "drink", n: 2 }, TC), "drink 2"],
    [setDrunk.text({ op: "setDrunk", n: 3 }, TC), "your Drunk becomes 3"],
    [addDrunk.text({ op: "addDrunk", n: 1 }, INTENT), "adds 1 Drunk"],
    [addDrunk.text({ op: "addDrunk", n: -1 }, TC), "your Drunk drops by 1"],
    [endReeling.text({ op: "endReeling" }, TC), "you are no longer Reeling"],
  ])("%s", (text, expected) => {
    expect(text).toBe(expected);
  });
});
