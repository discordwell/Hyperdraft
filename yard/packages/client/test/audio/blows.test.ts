// What strikes is heard (blows.ts): every card that hits is named as what it hits with, every enemy's hit says how it is
// done, and the swing of a blow is over as the blow lands.

import { describe, expect, it } from "vitest";
import type { GameEvent } from "@yard/core";
import { noir } from "@yard/content-noir";
import { CARD_BLOWS, FISTS } from "../../src/audio/blows.ts";
import { SWINGS } from "../../src/audio/sounds/blows.ts";
import { swingsFor } from "../../src/audio/swings.ts";
import type { Striker } from "../../src/audio/swings.ts";
import type { Cue, Delivered, TimedCue } from "../../src/shared/timeline/cue.ts";

/** Whether an effect hits, however deep in it. */
const hits = (x: unknown): boolean => (Array.isArray(x) ? x.some(hits) : typeof x === "object" && x !== null && ((x as { op?: string }).op === "hit" || Object.values(x).some(hits)));

describe("what strikes", () => {
  it("every attack card is a thing in his hand or his fists, and no other card is", () => {
    const attacks = Object.values(noir.content.cards).filter((c) => c.type === "attack").map((c) => c.id as string);
    expect(attacks.filter((id) => !(id in CARD_BLOWS) && !FISTS.has(id)), "name them in src/audio/blows.ts").toEqual([]);
    expect([...Object.keys(CARD_BLOWS), ...FISTS].filter((id) => noir.content.cards[id as keyof typeof noir.content.cards] === undefined)).toEqual([]);
  });

  it("every enemy's action that hits says how", () => {
    const mute = Object.values(noir.content.enemies).flatMap((e) => e.pattern.actions.filter((a) => a.how === undefined && hits(a.effect)).map((a) => `${e.id}.${a.id}`));
    expect(mute).toEqual([]);
  });
});

describe("the swing before it", () => {
  const cue = (c: Cue, at: number, seq: number): TimedCue => ({ cue: c, at, dur: 0, seq, view: {} as TimedCue["view"] });
  const told = (c: TimedCue): Delivered => ({ ...c, snap: false, replay: 1 });
  const act = (edge: "start" | "end", at: number, seq: number) => cue({ t: "block", block: "enemyAct", label: "", edge, within: ["enemyTurn"], actor: 7 as never }, at, seq);
  const hit = (at: number, seq: number, amount = 9) => cue({ t: "event", event: { e: "hit", target: { unit: "player" }, amount, attack: true, absorbed: 0 } as GameEvent, within: ["enemyTurn", "enemyAct"], actor: 7 as never }, at, seq);
  const by = (how: Striker["how"]): Striker => ({ how, kind: () => null, role: () => "bruiser", card: null });

  it("is loudest as the blow lands, wherever the step's timing puts it, at any speed", () => {
    for (const [at, rate] of [[600, 1], [900, 1], [600, 2]] as const) {
      const [s] = swingsFor(told(act("start", 100, 1)), [hit(100 + at, 2), act("end", 1400, 3)], rate, by(() => "club"));
      expect(s!.id).toBe("swing.arm");
      expect(s!.inMs! + SWINGS.arm).toBeCloseTo(at / rate, 6);
      expect(s!.into).toBe(0);
    }
  });

  it("with no time to be swung from its start, comes in on its way", () => {
    const [s] = swingsFor(told(act("start", 0, 1)), [hit(50, 2)], 1, by(() => "club"));
    expect(s).toMatchObject({ inMs: 0, into: SWINGS.arm - 50 });
  });

  it("two blows are two swings, a gun is cocked once, and the next man's blow is not this one's", () => {
    const two = [hit(400, 2), hit(700, 3), act("end", 900, 4), hit(1500, 5)];
    expect(swingsFor(told(act("start", 0, 1)), two, 1, by(() => "fist"))).toHaveLength(2);
    expect(swingsFor(told(act("start", 0, 1)), two, 1, by(() => "gun")).map((s) => s.id)).toEqual(["swing.cock"]);
  });

  it("an act that strikes nobody swings nothing", () => {
    expect(swingsFor(told(act("start", 0, 1)), [act("end", 300, 2), hit(500, 3)], 1, by(() => "fist"))).toEqual([]);
  });
});
