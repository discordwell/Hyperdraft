// The mixer's rules (SPEC §8.1, §8.8, §9.7): who gives way when every voice is busy, one moment's sound heard once, how the
// tune sinks and comes back, and the drunk detune.

import { describe, expect, it } from "vitest";
import { LIMITS, VoicePolicy } from "../../src/audio/mixer.ts";

describe("voices", () => {

  // Regression (2026-12-23, a watcher): five cards that went at the turn's end were one short sound, the others falling to
  // a rule against the same sound within 40 ms.
  it("a hand of five that goes one flick after another is heard card by card, over a blow that rings on", () => {
    const p = new VoicePolicy(LIMITS);
    for (const id of ["swing.arm", "blow.fist.2", "hurt.2"] as const) p.admit(id, 0, 0.5);
    const hand = [0, 1, 2, 3, 4].map((i) => p.admit("card.gather", 0.05 + 0.046 * i, 0.15));
    expect(hand.map((a) => a.kind === "play" && a.steal.length)).toEqual([0, 0, 0, 0, 0]);
  });
});
