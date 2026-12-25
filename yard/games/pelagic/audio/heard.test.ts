// What of the sound protects a player: test/kept.md has the bug or the ruling of each. How a thing sounds has no test.

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { OfflineAudioContext, renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import { RATE } from "../../../packages/shell/src/audio/level.ts";
import type { AudioWorld } from "../../../packages/shell/src/audio/player.ts";
import { AudioPlayer } from "../../../packages/shell/src/audio/player.ts";
import type { AudioSound, GameShape, SoundAsk } from "../../../packages/shell/src/game.ts";
import { DEFAULT_SETTINGS } from "../../../packages/shell/src/game.ts";
import { force, heardComing, heardGoing, heardLanding, heardOnGuard, heardOnHer, heardUnder, heft, weighs } from "../client/blow.ts";
import { comingOf, loomsHeard } from "../client/looms.ts";
import { sequence } from "../skin/palette.ts";
import { BEDS, TAPE_RATE } from "./beds.ts";
import { play } from "./build.ts";
import type { PelagicSound } from "./cues.ts";
import { BLOWS, busOf } from "./cues.ts";
import { MIX } from "./mix.ts";
import { PACE, type Heard, utter } from "./murmurs.ts";
import { PATCHES } from "./patches.ts";
import { hand } from "./touch.ts";

const drawn = new Map<string, Promise<Float32Array>>();
const take = (id: PelagicSound, v = 0): Promise<Float32Array> => {
  const key = `${id}.${v}`;
  if (!drawn.has(key)) drawn.set(key, renderPatch(id, PATCHES[id], v, MIX.busPeak[busOf(id)]));
  return drawn.get(key)!;
};

type Filter = readonly [b0: number, b1: number, b2: number, a1: number, a2: number];
/** How the ear weighs it (ITU-R BS.1770, at 48 kHz). */
const EAR: readonly Filter[] = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], [1, -2, 1, -1.99004745483398, 0.99007225036621]];
/** All of it under `hz`, or all over it, 12 dB an octave. */
function half(hz: number, side: "under" | "over"): Filter {
  const w = (2 * Math.PI * hz) / RATE;
  const c = Math.cos(w);
  const k = 1 + Math.sin(w) / Math.SQRT2;
  const b = side === "under" ? 1 - c : 1 + c;
  return [b / 2 / k, (side === "under" ? b : -b) / k, b / 2 / k, (-2 * c) / k, (2 - k) / k];
}
function through(x: Float32Array, ...filters: readonly Filter[]): Float32Array {
  return filters.reduce((from, [b0, b1, b2, a1, a2]) => {
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    return from.map((v) => {
      const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      [x2, x1, y2, y1] = [x1, v, y1, y];
      return y;
    });
  }, x);
}
/** The most of its strength over `ms`, dB, and when that is over, ms. */
function strongest(x: Float32Array, ms: number): { readonly db: number; readonly at: number } {
  const n = Math.round((ms / 1000) * RATE);
  let sum = 0;
  let most = 0;
  let at = 0;
  for (let i = 0; i < x.length + n; i++) {
    sum += (x[i] ?? 0) ** 2 - (x[i - n] ?? 0) ** 2;
    if (sum > most) [most, at] = [sum, i];
  }
  return { db: 10 * Math.log10(most / n), at: (at / RATE) * 1000 };
}
/** How loud a sound that is asked for is over 125 ms, as it goes into the page's limiter. */
const asked = async (a: SoundAsk): Promise<number> => strongest(through(await take(a.sound as PelagicSound), ...EAR), 125).db + (a.gain ?? 0);

// The owner, 2026-12-23: "A blow has a wind-up, a contact and a consequence, in picture and in sound."
describe("a blow", () => {
  // What moves in the water under a blow has no contact of its own.
  const CONTACTS = [...BLOWS.filter((id) => !["hunt.winds", "hunt.comes", "strike.goes", "blow.deep"].includes(id)), "hit.0", "hit.heavy", "stung", "works.snap", "works.slap", "works.hiss", "end.blow"] as const satisfies readonly PelagicSound[];

  // The shell starts a sound 25 ms after its cue at the latest, and the picture's contact is held for longer than that.
  test("begins with its contact", async () => {
    for (const id of CONTACTS) {
      const x = through(await take(id), half(180, "over"));
      expect(strongest(x.subarray(0, Math.round(0.012 * RATE)), 3).db - strongest(x, 3).db, id).toBeGreaterThan(-4.5);
    }
  });
  test("is louder than its own wind-up, whatever it takes", async () => {
    for (const n of [2, 9, 40]) {
      const blow = heft(n, weighs(n, 56));
      for (const [on, w] of [[heardOnHer, blow.w], [heardOnGuard, force(n)]] as const) expect(await asked(on(w, 1)), `theirs, ${n}`).toBeGreaterThan(await asked(heardComing(w, "first", 400)));
      expect(await asked(heardLanding([blow])[0]![0]!), `hers, ${n}`).toBeGreaterThan(await asked(heardGoing(blow.w, 330)));
    }
  });
  test("that takes most of what she has is heavier than one that does not (2026-12-23: 17 of her 60 and 32 of her 43 were one sound)", () => {
    const [some, most] = [weighs(17, 60), weighs(32, 43)];
    expect(heardOnHer(most, 0).rate!).toBeLessThan(0.85 * heardOnHer(some, 0).rate!);
    expect(heardUnder(most)[0]!.rate!).toBeLessThan(0.85 * heardUnder(some)[0]!.rate!);
  });
});

// The critic, 2026-12-23: six games had one silence before a boss. Here something goes by over her, and is heard from the first of it.
test("nothing is empty while a boss comes: the water it pushes, till it is there itself", async () => {
  for (const foe of ["hunter_boss_1", "hunter_boss_1b", "hunter_boss_2", "hunter_boss_2b", "hunter_boss_3"]) {
    const how = comingOf(foe);
    const all = new Float32Array(Math.ceil(RATE * (how.comes + how.secs + 3)));
    for (const { at, sound } of loomsHeard(how)) {
      if (sound.endsWith("@ready")) continue;
      const x = through(await take(sound as PelagicSound), ...EAR);
      const from = Math.round(at * RATE);
      for (let i = 0; i < x.length && from + i < all.length; i++) all[from + i]! += x[i]!;
    }
    for (let t = 0.1; t < how.comes + how.secs; t += 0.1) {
      const now = strongest(all.subarray(Math.round(t * RATE), Math.round((t + 0.1) * RATE)), 100).db - 0.691 + 3.01 + MIX.gain.master;
      expect(now, `${foe}, ${t.toFixed(1)} s`).toBeGreaterThan(-32);
    }
  }
});

test("a hunt's music is under way as its page is there (2026-12-23: each took 5 s and more to be heard)", () => {
  const x = play(BEDS.find((b) => b.id === "blue-fight")!);
  const power = (y: Float32Array): number => 10 * Math.log10(y.reduce((sum, v) => sum + v * v, 0) / y.length);
  expect(power(x.subarray(0, 3 * 2 * TAPE_RATE))).toBeGreaterThan(power(x) - 4);
});

test("a button is heard as it goes down, more softly than it answers, and nothing where a thing is taken up (2026-12-23)", () => {
  const h = hand(() => 0);
  const on = (id: string) => ({ kind: "control", id }) as const;
  for (const id of ["endTurn:3:s", "undo", "settings"]) expect(h.touch("down", on(id))!.gain!, id).toBeLessThan(h.touch("press", on(id))!.gain ?? 0);
  for (const t of [{ kind: "card", id: "4", zone: "hand" }, on("follower:3"), on("order:3:s")] as const) expect(h.touch("down", t), t.id).toBeNull();
});

/** What leaves the page when these sounds are asked for, each at its time in ms: the shell's own player, its buses, its limiter and its ceiling. */
async function played(sounds: Readonly<Record<string, AudioSound>>, asks: readonly SoundAsk[], seconds: number): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, seconds * RATE, RATE);
  const page = new Proxy(ctx, {
    get: (t, key) => {
      if (key === "state") return "running";
      if (key === "resume") return () => Promise.resolve();
      const v = Reflect.get(t, key, t) as unknown;
      return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(t) : v;
    },
  }) as unknown as AudioContext;
  const world: AudioWorld = {
    context: () => page,
    take: async (s, v, rate) => {
      const c = new OfflineAudioContext(1, Math.ceil((rate * s.ms) / 1000), rate);
      s.draw(c as unknown as BaseAudioContext, v);
      return c.startRendering() as unknown as Promise<AudioBuffer>;
    },
    loop: () => Promise.reject(new Error("no bed")),
    element: () => null,
  };
  const player = new AudioPlayer<GameShape>({ sounds, beds: {}, bed: () => null, mix: MIX }, world, DEFAULT_SETTINGS);
  player.unlock();
  for (const a of asks) player.onTouch(a);
  await expect.poll(() => player.probe(false).log.map((l) => l.outcome), { timeout: 20_000 }).toEqual(asks.map(() => "played"));
  return new Float32Array((await ctx.startRendering()).getChannelData(0));
}

const rms = (x: Float32Array, from: number, to: number): number => {
  const part = x.subarray(Math.round(from * RATE), Math.round(to * RATE));
  return 10 * Math.log10(part.reduce((e, v) => e + v * v, 0) / part.length);
};
/** A note that is held, standing for the music. */
const note = (hz: number, level: number): AudioSound => ({ bus: "effects", variants: 1, ms: 2500, level, draw: (ctx) => { const o = ctx.createOscillator(); o.frequency.value = hz; o.connect(ctx.destination); o.start(); } });

// The shell took the limiter's own gain off the page (2026-12-23): everything came out 15 dB softer, and a blow was bent flat.
test("a sound that is not loud leaves the page as loud as the mix says", async () => {
  const x = await played({ soft: note(500, -20) }, [{ sound: "soft" }], 1);
  const says = MIX.busPeak.effects - 20 - MIX.momentaryUnderPeak + MIX.gain.master;
  expect(Math.abs(rms(x, 0.4, 0.8) - says)).toBeLessThan(1.5);
});

describe("the page out of sight", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  test("is silent, and heard again once it is seen", () => {
    const said: Heard[] = [];
    const hears = new Set<() => void>();
    const page = { visibilityState: "visible" as DocumentVisibilityState, addEventListener: (_: string, f: () => void) => hears.add(f), removeEventListener: (_: string, f: () => void) => hears.delete(f) };
    const seen = (is: boolean): void => { page.visibilityState = is ? "visible" : "hidden"; for (const f of hears) f(); };
    utter("shop", page as unknown as Document, (it) => said.push(it), sequence(9));
    const heard = (ms: number): number => { const n = said.length; vi.advanceTimersByTime(ms); return said.length - n; };
    expect(heard(60_000)).toBeGreaterThan(0);
    seen(false);
    expect(heard(60_000)).toBe(0);
    seen(true);
    expect(heard(PACE.shop.first[1])).toBe(1);
  });
});
