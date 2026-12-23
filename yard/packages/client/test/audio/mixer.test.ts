// The mixer's rules (SPEC §8.1, §8.8, §9.7): who gives way when every voice is busy, one moment's sound heard once, how the
// tune sinks and comes back, and the drunk detune.

import { describe, expect, it } from "vitest";
import { LIMITS, drunkCents, mergeDip, VoicePolicy } from "../../src/audio/mixer.ts";

const FEW = { effects: 3, ui: 1, copies: 2, dedupe: 0.014 };

describe("voices", () => {
  it("with every voice busy, a new sound takes the oldest of the lowest rank", () => {
    const p = new VoicePolicy(FEW);
    expect(p.admit("card.draw", 0, 0.2).kind).toBe("play");
    expect(p.admit("blow.fist.1", 0.05, 0.2).kind).toBe("play");
    expect(p.admit("card.tap", 0.1, 0.2).kind).toBe("play");
    const fourth = p.admit("block.gain", 0.12, 0.2);
    expect(fourth.kind === "play" && fourth.steal.map((v) => v.id)).toEqual(["card.draw"]);
    expect(p.sounding(0.15).length).toBe(3);
  });

  it("drops paper when every voice holds what the fight turns on", () => {
    const p = new VoicePolicy(FEW);
    p.admit("case.closed", 0, 0.6);
    p.admit("case.sting", 0.01, 0.4);
    p.admit("run.won", 0.02, 0.9);
    expect(p.admit("card.draw", 0.1, 0.14).kind).toBe("voices");
  });

  it("gives the interface voices of its own", () => {
    const p = new VoicePolicy(FEW);
    for (let i = 0; i < 3; i++) p.admit("blow.fist.1", i * 0.05, 0.3);
    const a = p.admit("ui.drawer", 0.1, 0.2);
    expect(a.kind === "play" && a.steal.length === 0).toBe(true);
    const b = p.admit("ui.lock", 0.15, 0.1);
    expect(b.kind === "play" && b.steal.map((v) => v.id)).toEqual(["ui.drawer"]);
  });

  // Regression (2026-12-23, a watcher): five cards that went at the turn's end were one short sound, the others falling to
  // a rule against the same sound within 40 ms.
  it("a hand of five that goes one flick after another is heard card by card, over a blow that rings on", () => {
    const p = new VoicePolicy(LIMITS);
    for (const id of ["swing.arm", "blow.fist.2", "hurt.2"] as const) p.admit(id, 0, 0.5);
    const hand = [0, 1, 2, 3, 4].map((i) => p.admit("card.gather", 0.05 + 0.046 * i, 0.15));
    expect(hand.map((a) => a.kind === "play" && a.steal.length)).toEqual([0, 0, 0, 0, 0]);
  });

  // Regression (2026-12-23, filmed on a slow machine): of five cards drawn, two came in a frame with another and were dropped.
  it("cards that one frame tells together are still one flick each", () => {
    const p = new VoicePolicy(LIMITS);
    const at = [1, 1, 1.02, 1.08].map((t) => {
      const turn = p.turn("card.draw", t);
      expect(p.admit("card.draw", turn, 0.15).kind).toBe("play");
      return turn;
    });
    expect(at.slice(1).map((t, i) => t - at[i]! >= 0.0339)).toEqual([true, true, true]);
    expect(p.turn("blow.fist.1", 1)).toBe(1);
  });

  it("one moment told twice is heard once", () => {
    const p = new VoicePolicy(LIMITS);
    p.admit("card.gather", 1, 0.2);
    expect(p.admit("card.gather", 1.005, 0.2).kind).toBe("deduped");
  });
});

describe("ducking and detune", () => {
  it("keeps the deeper dip until the later release", () => {
    const a = mergeDip(null, { db: -7, at: 1, until: 1.2, up: 0.4 });
    const b = mergeDip(a, { db: -9, at: 1.1, until: 1.15, up: 0.9 });
    expect(b).toEqual({ db: -9, at: 1, until: 1.2, up: 0.9 });
    expect(mergeDip(b, { db: -7, at: 2, until: 2.1, up: 0.4 })).toEqual({ db: -7, at: 2, until: 2.1, up: 0.4 });
  });

  it("detunes the music 15 cents at Drunk 3 and 30 at Drunk 4", () => {
    expect([0, 2, 3, 4, 5].map(drunkCents)).toEqual([0, 0, 15, 30, 30]);
  });
});
