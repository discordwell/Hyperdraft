// The mix every game gets with nothing asked for (audio/pick.ts `MIX`, audio/player.ts, audio/ceiling.ts): the beds give
// way to a blow, a sound does not pile up on itself, one cut short does not click, and nothing passes the ceiling.

import { describe, expect, it } from "vitest";
import type { AudioMix, AudioSound, Beat, GameAudio, GameClient, SoundAsk } from "../src/game.ts";
import { installAudio } from "../src/audio/install.ts";
import { ceilingCurve, evenGain, REACH } from "../src/audio/ceiling.ts";
import { RATE, evened, levelled } from "../src/audio/level.ts";
import type { Asked } from "../src/audio/pick.ts";
import { MIX, givingWay, mixOf, wayGiven } from "../src/audio/pick.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const dB = (gain: number): number => 20 * Math.log10(gain);
const hit = (amount: number, more: Partial<Extract<Beat, { readonly beat: "hit" }>> = {}): Beat => ({ beat: "hit", who: "e1", amount, blocked: false, by: null, ...more });

describe("the beds give way to a blow", () => {
  it("by what it takes, whole for a heavy one and for a boss's fall, and not for one that is stopped", () => {
    expect(wayGiven([hit(3)])).toBeLessThan(wayGiven([hit(12)]));
    expect(wayGiven([hit(12)])).toBeLessThan(wayGiven([hit(30)]));
    expect([wayGiven([hit(30)]), wayGiven([{ beat: "defeat", who: "e1", how: "fall", weight: "boss" }])]).toEqual([1, 1]);
    expect([wayGiven([hit(9, { blocked: true })]), wayGiven([hit(0)]), wayGiven([{ beat: "defeat", who: "e1", how: "flee", weight: "boss" }]), wayGiven([])]).toEqual([0, 0, 0, 0]);
    expect(wayGiven([hit(4, { by: "boss" })])).toBeGreaterThan(wayGiven([hit(4)]));
  });

  it("on the blow's own sound, and never over what a game says itself", () => {
    const asked: readonly Asked[] = [{ sound: "tick", from: "beat" }, { sound: "blow", from: "event" }, { sound: "ring", from: "beat" }];
    const effect = (s: string) => s !== "tick";
    expect(givingWay(asked, [hit(30)], MIX, effect).map((a) => a.dip)).toEqual([undefined, MIX.giveWay, undefined]);
    expect(givingWay(asked, [], MIX, effect)).toBe(asked);
    expect(givingWay(asked, [hit(30)], { giveWay: 0 }, effect)).toBe(asked);
    const own: readonly Asked[] = [...asked, { sound: "blow", from: "beat", dip: 0 }];
    expect(givingWay(own, [hit(30)], MIX, effect)).toBe(own);
  });

  it("unless its mix says how far, or that they never do", () => {
    expect([mixOf(undefined).giveWay, mixOf({}).giveWay, mixOf({ giveWay: 0 }).giveWay, mixOf({ giveWay: 9 }).giveWay]).toEqual([6, 6, 0, 9]);
  });
});

/** A page that asks for sounds by hand, and the sounds it started, in order. */
async function page(mix?: AudioMix) {
  const tone: AudioSound = { bus: "effects", variants: 2, ms: 900, level: 0, draw: () => undefined };
  const audio: GameAudio<TinyShape> = { sounds: { blow: tone, coin: { ...tone } }, beds: {}, bed: () => null, ...(mix === undefined ? {} : { mix }) };
  const world = new RecordingWorld();
  let press: (() => void) | null = null;
  const player = installAudio(testStore({ game: { ...tiny, audio } as GameClient<TinyShape> }).store, world, (fn) => ((press = fn), () => undefined))!;
  press!();
  for (let i = 0; i < 40; i++) await Promise.resolve();
  const ask = (at: number, a: SoundAsk) => ((world.now = at), player.onTouch(a));
  return { world, player, ask };
}

describe("one sound", () => {
  it("asked for in a burst is softer each time, down to a floor, and one of another pitch is not", async () => {
    const { world, ask } = await page();
    for (let i = 0; i < 6; i++) ask(1 + i * 0.05, { sound: "coin" });
    const whole = world.started[0]!.level;
    expect(world.started.map((s) => Math.round(dB(s.level / whole)))).toEqual([0, -3, -6, -6, -6, -6]);
    ask(1.3, { sound: "coin", rate: 1.5 });
    expect(world.started.at(-1)!.level).toBeCloseTo(whole, 5);
  });

  it("struck again as its last blow dies away is as loud as the first", async () => {
    const { world, ask } = await page();
    for (let i = 0; i < 4; i++) ask(1 + i * 0.3, { sound: "blow" });
    expect(new Set(world.started.map((s) => s.level)).size).toBe(1);
  });

  it("never plays more than so many times over itself: the oldest dies away for the next", async () => {
    for (const [mix, most] of [[undefined, 6], [{ voices: 2 }, 2]] as const) {
      const { world, ask } = await page(mix);
      for (let i = 0; i < 20; i++) ask(1 + i * 0.045, { sound: "coin", rate: 1 + i / 20 });
      expect(world.started).toHaveLength(20);
      expect(world.started.filter((s) => s.cut === null)).toHaveLength(most);
      // Each fades before it stops, so its wave is never cut dead.
      expect(world.started.every((s) => s.cut === null || s.cut.at - s.cut.from >= 0.05)).toBe(true);
    }
  });
});

describe("the takes of one sound", () => {
  /** Clicks, `n` of them, one behind the other: more of them are louder at the same peak. */
  const clicks = (n: number): Float32Array => {
    const x = new Float32Array(RATE / 2);
    for (let k = 0; k < n; k++) for (let i = 0; i < 800; i++) x[k * 2400 + i]! += Math.sin(i / 3) * Math.exp(-i / 120);
    return x;
  };
  const apart = (loud: readonly number[]) => Math.max(...loud) - Math.min(...loud);
  const heard = (loud: readonly number[]) => loud.map((l) => l + evened(l, loud));

  // Regression (Last Train, 2026-12-23): levelled each by its own peak, one take in three came 5 dB softer.
  it("are as loud as each other, but for what two blows of one hand differ by, whatever their peaks", () => {
    const loud = [1, 1, 6].map((n) => levelled(clicks(n), -10, 12)!);
    expect(apart(loud)).toBeGreaterThan(3);
    expect(apart(heard(loud))).toBeCloseTo(1.5, 5);
    const mean = loud.reduce((a, b) => a + b, 0) / 3;
    for (const l of heard(loud)) expect(Math.abs(l - mean)).toBeLessThan(1.5);
  });

  it("are left as they are where they differ by no more than that", () => {
    for (const loud of [[-20], [-20, -20, -20, -21.4], [-21.4, -20, -21], [-30, -28.5]]) expect(heard(loud)).toEqual(loud);
  });

  it("are brought up no more than 3 dB", () => {
    expect(evened(-40, [-20, -20, -20, -40])).toBe(3);
  });
});

describe("a skip", () => {
  it("lets what sounds die away, and nothing goes on", async () => {
    const { world, player, ask } = await page();
    ask(1, { sound: "blow" });
    ask(1.2, { sound: "coin" });
    world.now = 1.25;
    player.skip();
    expect(world.started.map((s) => s.cut?.from)).toEqual([1.25, 1.25]);
  });
});

describe("the ceiling", () => {
  const curve = ceilingCurve(-1);
  const at = (x: number): number => curve[Math.round(((x / REACH + 1) / 2) * (curve.length - 1))]!;

  it("leaves what stands under it as it is, and bends the rest under it", () => {
    for (const x of [-0.7, -0.2, 0, 0.1, 0.5, 0.7]) expect(at(x)).toBeCloseTo(x, 3);
    expect(Math.max(...curve)).toBeLessThanOrEqual(10 ** (-1 / 20) + 1e-6);
    expect(at(1.2)).toBeGreaterThan(at(0.9));
    expect(curve.every((y, i) => i === 0 || y >= curve[i - 1]!)).toBe(true);
  });

  it("takes off what the browser's limiter adds of its own", () => {
    // 0.57 dB at a threshold of -1 and a ratio of 20, measured in Chromium and WebKit (2026-12-23).
    expect(dB(evenGain(-1, 20))).toBeCloseTo(-0.57, 2);
  });
});
