// The mixer's rules (SPEC §8.1, §8.8, §9.7): 3 effect voices plus 1
// interface voice, 2 copies of one sound, the 40 ms rule, ducking, and the
// drunk detune.

import { describe, expect, it } from "vitest";
import { drunkCents, mergeDuck, VoicePolicy } from "../../src/audio/mixer.ts";

describe("voices", () => {
  it("plays at most 3 effects at once; a fourth takes the oldest of the lowest rank", () => {
    const p = new VoicePolicy();
    expect(p.admit("card.draw", 0, 0.2).kind).toBe("play");
    expect(p.admit("hit.attack", 0.05, 0.2).kind).toBe("play");
    expect(p.admit("card.tap", 0.1, 0.2).kind).toBe("play");
    const fourth = p.admit("block.gain", 0.12, 0.2);
    expect(fourth.kind).toBe("play");
    if (fourth.kind !== "play") return;
    expect(fourth.steal.map((v) => v.id)).toEqual(["card.draw"]);
    expect(p.sounding(0.15).length).toBe(3);
  });

  it("drops paper when every voice holds a sting", () => {
    const p = new VoicePolicy();
    p.admit("case.closed", 0, 0.6);
    p.admit("case.sting", 0.01, 0.4);
    p.admit("run.won", 0.02, 0.9);
    expect(p.admit("card.draw", 0.1, 0.14).kind).toBe("voices");
    expect(p.sounding(0.1).length).toBe(3);
  });

  it("gives the interface its own single voice", () => {
    const p = new VoicePolicy();
    for (let i = 0; i < 3; i++) p.admit("hit.attack", i * 0.05, 0.3);
    const a = p.admit("ui.drawer", 0.1, 0.2);
    expect(a.kind === "play" && a.steal.length === 0).toBe(true);
    const b = p.admit("ui.lock", 0.15, 0.1);
    expect(b.kind === "play" && b.steal.map((v) => v.id)).toEqual(["ui.drawer"]);
  });

  it("holds one sound to 2 copies", () => {
    const p = new VoicePolicy();
    p.admit("card.draw", 0, 0.14);
    p.admit("card.draw", 0.05, 0.14);
    const third = p.admit("card.draw", 0.1, 0.14);
    expect(third.kind === "play" && third.steal.map((v) => v.start)).toEqual([0]);
  });

  it("plays the same sound twice within 40 ms once", () => {
    const p = new VoicePolicy();
    p.admit("card.gather", 1, 0.2);
    expect(p.admit("card.gather", 1.03, 0.2).kind).toBe("deduped");
    expect(p.admit("card.gather", 1.05, 0.2).kind).toBe("play");
  });

  it("counts sounds booked for later: three sounds booked ahead and a hit never make four voices", () => {
    const p = new VoicePolicy();
    for (const [id, at] of [
      ["card.draw", 0],
      ["card.tap", 0.06],
      ["case.place", 0.12],
    ] as const)
      p.admit(id, at, 0.15);
    p.admit("hit.attack", 0.02, 0.18);
    let most = 0;
    for (let t = 0; t < 0.4; t += 0.005) most = Math.max(most, p.sounding(t).filter((v) => v.start <= t).length);
    expect(most).toBeLessThanOrEqual(3);
  });
});

describe("ducking and detune", () => {
  it("keeps the deeper duck until the later release", () => {
    const a = mergeDuck(null, { db: -7, at: 1, until: 1.2 });
    const b = mergeDuck(a, { db: -9, at: 1.1, until: 1.15 });
    expect(b).toEqual({ db: -9, at: 1, until: 1.2 });
    expect(mergeDuck(b, { db: -7, at: 2, until: 2.1 })).toEqual({ db: -7, at: 2, until: 2.1 });
  });

  it("detunes the music 15 cents at Drunk 3 and 30 at Drunk 4", () => {
    expect([0, 2, 3, 4, 5].map(drunkCents)).toEqual([0, 0, 15, 30, 30]);
  });
});
